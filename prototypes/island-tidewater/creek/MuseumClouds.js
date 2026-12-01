// Application-side policy for the pinned Tidewater SkyProClouds implementation
// (MIT, DRG Software Solutions LLC). Keep its march, light and temporal pipeline,
// while adding smooth multi-weather cloud presets, scrub-safe light throttling,
// and a true zero-dispatch clear-sky fast path.
import { SkyProClouds } from '../vendor/tidewater/src/sky/SkyProClouds.js';
import { Vector3 } from '../vendor/tidewater/src/engine/index.js';
import { G } from '../vendor/tidewater/src/core/Globals.js';

// Bound every direction in the cloud view, including rolled cameras. Below
// -.07 both native cloud samplers return transparent black. The panorama
// still supplies reflections and every direction outside this view.
export function cloudViewHidden(camera) {
  if (!camera.isPerspectiveCamera || !Number.isFinite(camera.fov) || camera.fov <= 0 || camera.fov >= 180 ||
    !Number.isFinite(camera.zoom) || camera.zoom <= 0 || !Number.isFinite(camera.aspect) || camera.aspect <= 0) return false;
  const e = camera.matrixWorld.elements;
  const unit = v => { const n = Math.hypot(...v); return v.map(x => x / n); };
  const R = unit([e[0], e[1], e[2]]), U = unit([e[4], e[5], e[6]]), F = unit([-e[8], -e[9], -e[10]]);
  const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const ty = Math.tan(camera.fov * Math.PI / 360) / camera.zoom, tx = ty * camera.aspect;
  const x = tx * 1.002, y = ty * 1.002;
  const orthogonal = Math.max(Math.abs(dot(R, U)), Math.abs(dot(R, F)), Math.abs(dot(U, F))) < 1e-6;
  const numerator = F[1] + Math.abs(R[1]) * x + Math.abs(U[1]) * y;
  const lengthBound = Math.sqrt(1 + x * x + y * y + 2e-6 * (x + y + x * y));
  const upperY = numerator < 0 ? numerator / lengthBound : 1;
  return orthogonal && tx > 0 && ty > 0 && Number.isFinite(upperY) && upperY <= -0.071;
}

export class MuseumClouds extends SkyProClouds {
  constructor(...args) {
    super(...args);
    this.legacyShadowRecentre = false;
    this._museumPosition = new Vector3();
    this.shadowAudit = {
      recentres: 0,
      fullUpdates: 0,
      partialUpdates: 0,
      staleRecentres: 0,
      clearSkipped: 0,
      lastMode: 'initial',
      events: [],
    };
    this._museumSpan = this.shadowSize.value;
    this._clearFlushed = false;
    this._scrubbing = false;
    this._transitioning = false;
    this._lastScrubPanoAt = -Infinity;
    this._userShadowEnabled = true;
    this._weatherShadowStrength = this.shadowStrength.value;
    this._lastImmediateCov = this.coverage.value;
    this._targetOvercast = 0.25;
  }

  isViewHidden(camera) {
    return cloudViewHidden(camera);
  }

  // Smoothly applies WorldEnvironment cloud morphology & optical parameters without
  // invalidating temporal history or triggering 128-step panorama stalls every frame.
  applyWeatherState(state, { immediate = false, scrubbing = false, transitioning = false, userShadowEnabled = true, targetOvercast = null } = {}) {
    this._scrubbing = !!scrubbing;
    this._transitioning = !!transitioning;
    this._userShadowEnabled = !!userShadowEnabled;
    if (Number.isFinite(targetOvercast)) this._targetOvercast = targetOvercast;
    else this._targetOvercast = Math.max(0, Math.min(1, state.overcastFactor ?? 0));

    const S = this.S;
    const cov = Math.max(0, state.cloudCoverage);
    S.shell.value[0] = state.cloudAltitude;
    S.shell.value[1] = state.cloudThickness;
    S.shell.value[2] = state.cloudDensity;
    S.shell.value[3] = cov;
    S.base.value[0] = state.cloudBaseWeather;
    S.base.value[1] = state.cloudEdgeSoftness;
    S.horizon.value[2] = state.cloudHorizonAmount;
    S.cloudLight.value[0] = state.cloudAlbedo;
    S.cloudLight.value[1] = state.cloudPowder;
    S.cloudLight.value[2] = state.cloudAmbient;
    S.shadow.value[0] = state.cloudBaseShadow;
    // Slightly boost lunar scattering gain in clear/partly moonlit skies for poetic cloud rims
    S.shadow.value[2] = 0.72 + (1 - Math.min(1, state.overcastFactor)) * 0.22;
    // Keep horizon melt disciplined on heavy overcast/rain decks (31–57 km instead of 83 km)
    // so thick stratus stays structured without burning 4K ray-march steps into flat horizon fog.
    const oc = Math.max(0, Math.min(1, state.overcastFactor ?? 0));
    S.fade.value[1] = 25000 + oc * 6000;
    S.fade.value[2] = 45000 + oc * 12000;

    const nightVal = G.night?.value ?? 0;
    const nightShadowCap = state.cloudShadowStrength * (1 - nightVal) + Math.min(state.cloudShadowStrength, 0.48) * nightVal;
    this._weatherShadowStrength = cov <= 0.001 ? 0 : nightShadowCap;
    this.shadowStrength.value = this._userShadowEnabled ? this._weatherShadowStrength : 0;

    // Sync SkyProClouds coverage mirrors directly so smooth morphing doesn't reset history each frame
    this.coverage.value = cov;
    this._lastCoverage = cov;

    if (cov > 0.001 && this._clearFlushed) {
      this._clearFlushed = false;
      this._shadowInit = false;
      this.historyValid = false;
      this.panoWarm = true;
    }

    if (immediate) {
      this._lastImmediateCov = cov;
      if (cov <= 0.001) {
        this._clearFlushed = false; // trigger 1 clean clear-panorama flush on next update
      } else {
        this._clearFlushed = false;
        this._shadowInit = false;
        this.historyValid = false;
        this.panoWarm = true;
      }
    }
  }

  // Called when time scrubbing or a weather transition finishes: performs one clean panorama
  // & shadow settle so distant reflections and ground cloud shadows match exact final state.
  settle() {
    this._scrubbing = false;
    this._transitioning = false;
    if (this.coverage.value <= 0.001) return;
    this.panoWarm = true;
    this._shadowInit = false;
  }

  _flushClearPanorama() {
    if (this.weatherDirty) {
      const W = this.weatherMap.width;
      this.weatherKernel.dispatch([W / 8, W / 8, 1]);
      this.boundsKernel.dispatch([8, 8, 1]);
      this.weatherDirty = false;
    }
    this.S.shell.value[2] = 0;
    this.S.shell.value[3] = 0;
    this.shadowStrength.value = 0;
    this.viewValid.value = 0;
    this.historyValid = false;
    this.panoWarm = false;
    // One empty panorama dispatch writes vec4f(0, 0, 0, 1.0) in 0 march steps.
    this.F.pano.value = [0, 0, 1, 0];
    this.panoKernel.dispatch([this.panorama.width / 8, this.panorama.height / 8, 1]);
    this._clearFlushed = true;
    this.shadowAudit.lastMode = 'clear-flushed';
  }

  update(dt, camera) {
    // True zero-dispatch clear-sky fast path: once panorama is flushed transparent
    // and viewValid = 0, shadowStrength = 0, skip all 4 cloud compute passes.
    if (this.coverage.value <= 0.001) {
      this.resolutionScale = 1.0;
      this.shadowStrength.value = 0;
      this.viewValid.value = 0;
      if (!this._clearFlushed) {
        this._flushClearPanorama();
      } else {
        this.shadowAudit.clearSkipped++;
        this.shadowAudit.lastMode = 'clear-skipped';
      }
      return;
    }

    // Native map is 256² and snapped by four texels. Old rows cannot be
    // interpreted in a new coordinate frame, even for just three frames.
    camera.updateMatrixWorld();
    const p = camera.getWorldPosition(this._museumPosition), span = this.shadowSize.value, cell = span / 256 * 4;
    const phase = this.frameIndex % 4, initial = !this._shadowInit;
    const x = Math.round(p.x / cell) * cell, z = Math.round(p.z / cell) * cell;
    const changed = (phase === 0 || initial) && (x !== this.shadowCenter.value.x || z !== this.shadowCenter.value.y) || span !== this._museumSpan;
    if (changed && !this.legacyShadowRecentre) this._shadowInit = false;

    // During continuous time-slider scrubbing or across the zero-intensity sun<->moon
    // handover, avoid firing full 512x160 panorama resets every frame or flashing
    // quarter-res clouds when direct key light is zero.
    const L = G.sunDir.value;
    const sc = G.sunColor.value;
    const directLum = sc.r * 0.2126 + sc.g * 0.7152 + sc.b * 0.0722;
    if (this._scrubbing || directLum < 0.01) {
      const now = performance.now();
      const dotL = L.dot(this._prevLight);
      if (dotL < 0.999) {
        if (this._scrubbing && now - this._lastScrubPanoAt >= 165) {
          this._lastScrubPanoAt = now;
          this.panoWarm = true;
        }
        this._prevLight.copy(L);
      }
    }

    // Balance 4K ray-march budget for thick uniform overcast/rain stratus decks
    // (soft stratus lacks sharp cumulus rims, so 0.78 trace scale above 1440p
    // saves ~40% trace work with zero visible softening or flicker; partly/few stay 1.0).
    const sz = this._drawingBufferSize();
    const is4K = sz.x * sz.y > 2560 * 1440;
    this.resolutionScale = is4K && this._targetOvercast >= 0.75 ? 0.78 : 1.0;

    // Scale cloud drift subtly with global wind speed (default 3.2 m/s -> 1.0x)
    const windDriftScale = Math.max(0.65, Math.min(1.9, (G.windSpeed?.value ?? 3.2) / 3.2));
    const full = !this._shadowInit;
    super.update(dt * windDriftScale, camera);

    const s = this.shadowAudit;
    s[full ? 'fullUpdates' : 'partialUpdates']++;
    s.lastMode = full ? 'full' : 'quarter';
    s.center = this.shadowCenter.value.toArray();
    s.span = span;
    s.phase = phase;
    if (changed) {
      s.recentres++;
      if (!full) s.staleRecentres++;
      s.events.push({ frame: this.frameIndex - 1, center: s.center.slice(), mode: s.lastMode, initial });
      if (s.events.length > 16) s.events.shift();
    }
    this._museumSpan = span;
  }

  setLegacyShadowRecentre(on) {
    this.legacyShadowRecentre = !!on;
    this._shadowInit = false;
    this.shadowAudit.staleRecentres = 0;
  }

  stabilityStats() {
    return {
      ...this.shadowAudit,
      legacy: this.legacyShadowRecentre,
      clearFastPath: this._clearFlushed,
      coverage: this.coverage.value,
      shadowStrength: this.shadowStrength.value,
      policy: 'full native map on coordinate-frame change; quarter rows otherwise; zero-dispatch clear fast path',
      resolution: 256,
      snapMetres: this.shadowSize.value / 256 * 4,
    };
  }
}
