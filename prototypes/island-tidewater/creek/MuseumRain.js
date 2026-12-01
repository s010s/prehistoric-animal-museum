// GPU-driven camera-local world-space precipitation system (soft translucent
// rain filaments with future biome-driven snow morph via worldEnv.climate.y).
// Zero CPU particle loops, zero extra textures/samplers, zero GPU cost when dry
// or underwater, Early-Z friendly (depthWrite: false, zero fragment discard),
// and velocityWeight: 0 so background depth & camera velocity stay intact with
// zero TAAU background smearing and zero depth-buffer holes in distant fog.
import { Material } from '../vendor/tidewater/src/engine/render/Material.js';
import { Mesh } from '../vendor/tidewater/src/engine/scene/Mesh.js';
import { PlaneGeometry } from '../vendor/tidewater/src/engine/geometry/index.js';
import { ShaderModule, UniformBlock } from '../vendor/tidewater/src/engine/gpu/Shader.js';
import { LAYERS } from '../vendor/tidewater/src/engine/render/SceneRenderer.js';
import { G } from '../vendor/tidewater/src/core/Globals.js';
import { Vector3 } from '../vendor/tidewater/src/engine/math/index.js';
import { worldEnvModule, worldEnvUniforms } from './WorldEnvironment.js';

const NEAR_COUNT = 1600;
const MID_COUNT = 2200;
const TOTAL_COUNT = NEAR_COUNT + MID_COUNT;
const NEAR_BOX_XZ = 22.0;
const NEAR_BOX_Y = 16.0;
const MID_BOX_XZ = 56.0;
const MID_BOX_Y = 28.0;

export class MuseumRain {
  constructor({ terrain, field, clouds = null }) {
    this.terrain = terrain;
    this.field = field;
    this.clouds = clouds;

    this.uniforms = new UniformBlock('MuseumRainParams', {
      camPos: ['vec3f', new Vector3()],
      intensity: ['f32', 0],
      // Normalized [0, 1) wrap phases per shell (integrated with exact fall/wind factors -> zero periodic teleport pops)
      fallNearFrac: ['f32', 0],
      fallMidFrac: ['f32', 0],
      driftNearX: ['f32', 0],
      driftNearZ: ['f32', 0],
      driftMidX: ['f32', 0],
      driftMidZ: ['f32', 0],
    }, { label: 'museumRain' });

    const F = this.uniforms.fields;
    this.camPos = F.camPos;
    this.intensity = F.intensity;
    this.fallNearFrac = F.fallNearFrac;
    this.fallMidFrac = F.fallMidFrac;
    this.driftNearX = F.driftNearX;
    this.driftNearZ = F.driftNearZ;
    this.driftMidX = F.driftMidX;
    this.driftMidZ = F.driftMidZ;

    const paramsMod = new ShaderModule({
      name: 'museumRainParams',
      uniforms: this.uniforms,
      uniformName: 'rainP',
      code: /* wgsl */`
fn rainHash3(n: f32) -> vec3f {
  var p3 = fract(vec3f(n, n + 17.31, n + 43.19) * vec3f(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xxy + p3.yzz) * p3.zyx);
}
`,
    });

    const hasTerrain = !!(terrain && terrain.module);
    const hasField = !!(field && field.module);
    const modules = [paramsMod, worldEnvModule, hasTerrain && terrain.module, hasField && field.module].filter(Boolean);

    const mat = new Material({
      name: 'MuseumRain',
      modules,
      lit: false,
      transparent: true,
      blending: 'premultiplied',
      // Soft translucent filaments: depthWrite false + no discard preserves GPU Early-Z,
      // eliminates depth holes in distant fog/sea, and velocityWeight 0 keeps background
      // motion vectors untouched so TAAU never smears behind falling rain.
      depthWrite: false,
      depthTest: true,
      velocityWeight: 0,
      side: 'double',
      userData: { creekClip: true },
      varyings: { vRainCol: 'vec4f', vRainUV: 'vec2f', vSnow: 'f32' },
      vertex: /* wgsl */`
  let id = f32(v.instance);
  let isMid = id >= ${NEAR_COUNT}.0;
  let localId = select(id, id - ${NEAR_COUNT}.0, isMid);
  let layerFrac = localId / select(${NEAR_COUNT}.0, ${MID_COUNT}.0, isMid);
  let h = rainHash3(id * 0.7317 + 1.17);
  let h2 = rainHash3(id * 1.4913 + 9.31);
  let rainAmt = rainP.intensity;
  let snowAmt = worldEnv.climate.y;

  // Spatial wrapping boxes around camera: near fine streaks + mid misty rain curtain
  let boxXZ = select(${NEAR_BOX_XZ.toFixed(1)}, ${MID_BOX_XZ.toFixed(1)}, isMid);
  let boxY = select(${NEAR_BOX_Y.toFixed(1)}, ${MID_BOX_Y.toFixed(1)}, isMid);

  // Continuous wind-slanted fall vector using exact box-period wrapped fractional phases
  let windHoriz = vec2f(frame.windDir.x, frame.windDir.y) * frame.windSpeed;
  let fallSpeed = mix(select(13.2, 11.8, isMid), select(1.45, 1.25, isMid), snowAmt);
  let windFactor = mix(0.32, 0.45, snowAmt);
  let driftFrac = select(vec2f(rainP.driftNearX, rainP.driftNearZ), vec2f(rainP.driftMidX, rainP.driftMidZ), isMid);
  let fallFrac = select(rainP.fallNearFrac, rainP.fallMidFrac, isMid);

  // Gentle snowflake flutter (zero for liquid rain)
  let fAngX = frame.time * (1.35 + h.x * 1.25) + h2.z * 6.283;
  let fAngZ = frame.time * (1.15 + h.z * 1.05) + h.y * 6.283;
  let flutter = vec2f(sin(fAngX), cos(fAngZ)) * (0.55 * snowAmt);

  let wrappedXZ = (fract(h.xz + driftFrac + (flutter - rainP.camPos.xz) / boxXZ) - 0.5) * boxXZ;
  let wrappedY = (fract(h.y - fallFrac - rainP.camPos.y / boxY) - 0.5) * boxY;
  let p = vec3f(rainP.camPos.x + wrappedXZ.x, rainP.camPos.y + wrappedY + 1.5, rainP.camPos.z + wrappedXZ.y);

  // Strict terrain, sea-level, and inland freshwater surface culling (terrain-agnostic)
  let groundY = ${hasTerrain ? 'terrainHeightAt(p.xz)' : '-90.0'};
  ${hasField ? 'let inlandField = creekFieldAt(p.xz);\n  let inlandH = select(-1e4, inlandField.x, inlandField.y < 0.08);' : 'let inlandH = -1e4;'}
  let surfaceFloor = max(max(groundY, frame.seaLevel), inlandH);

  let streakDir = normalize(vec3f(windHoriz.x * windFactor, -fallSpeed, windHoriz.y * windFactor));
  let toCam = frame.cameraPos - p;
  let dist = max(length(toCam), 0.1);
  let Vd = toCam / dist;

  // Camera-facing streak basis aligned to slanted velocity (foreshortens cleanly when looking up)
  var sideAxis = cross(Vd, streakDir);
  let sideLen = length(sideAxis);
  let right = select(normalize(cross(Vd, vec3f(0.0, 1.0, 0.0) + vec3f(1e-4, 0.0, 0.0))), sideAxis / max(sideLen, 1e-5), sideLen > 1e-4);
  let upAxis = normalize(cross(right, Vd));

  // Slender physical dimensions with genuine sub-pixel coverage attenuation (no white-needle clamp)
  let p11 = frame.proj[1][1];
  let pixel = dist * 2.0 / (p11 * frame.resolution.y);
  let physWidth = mix(select(0.0028, 0.0046, isMid) * (0.72 + 0.55 * h2.z), select(0.015, 0.023, isMid) * (0.75 + 0.5 * h2.z), snowAmt);
  let slantProj = mix(max(sideLen, 0.16), 1.0, snowAmt);
  let physHalfLen = mix(select(0.36, 0.58, isMid) * (0.72 + 0.56 * h2.x) * slantProj, physWidth * 1.15, snowAmt);
  let drawWidth = max(physWidth, pixel * select(0.95, 1.15, isMid));
  let drawHalfLen = max(physHalfLen, drawWidth * 1.45);
  let widthCoverage = clamp(physWidth / drawWidth, mix(0.16, 0.28, snowAmt), 1.0);

  let corner = v.position.xy;
  let world = p + right * (corner.x * drawWidth) + upAxis * (corner.y * drawHalfLen);

  // Density ramp, edge fades, distance softening, organic per-drop variance, and floor/underwater exclusion
  let activeDensity = smoothstep(layerFrac - 0.06, layerFrac + 0.08, pow(rainAmt, 0.72));
  let edgeXZ = smoothstep(boxXZ * 0.5, boxXZ * 0.34, max(abs(wrappedXZ.x), abs(wrappedXZ.y)));
  let edgeY = smoothstep(boxY * 0.5, boxY * 0.32, abs(wrappedY));
  let nearFade = select(smoothstep(0.65, 2.0, dist), smoothstep(4.5, 10.0, dist), isMid);
  let farFade = 1.0 - smoothstep(boxXZ * 0.32, boxXZ * 0.50, dist);
  let aboveFloor = smoothstep(surfaceFloor + 0.05, surfaceFloor + 0.65, p.y - physHalfLen);
  let notUnder = select(1.0, 0.0, frame.cameraUnderwater > 0.5);
  let dropVar = mix(0.55, 1.18, h2.y);

  let baseAlpha = select(0.62, 0.44, isMid) * dropVar * mix(1.0, 1.75, snowAmt);
  let maxAlpha = mix(0.48, 0.78, snowAmt);
  let a = clamp(widthCoverage * baseAlpha * activeDensity * edgeXZ * edgeY * nearFade * farFade * aboveFloor * notUnder, 0.0, maxAlpha);

  // Physically restrained rainwater optics: catches overcast sky & horizon softly
  // without harsh white glow, while preserving cool silver moonlight glints at night.
  let cosT = -dot(Vd, frame.sunDir);
  let forwardGlint = pow(max(cosT * 0.5 + 0.5, 0.0), 4.0) * 0.45 + 0.14;
  let daySky = (frame.skyIrradiance * mix(1.08, 2.25, snowAmt) + frame.horizonColor * mix(0.45, 1.05, snowAmt)) * (1.0 - frame.night);
  let directLight = frame.sunColor * forwardGlint * mix(0.32, 0.58, snowAmt);
  let nightSilver = vec3f(0.052, 0.074, 0.115) * frame.night * mix(1.0, 1.45, snowAmt);
  let col = (daySky + directLight + nightSilver) * mix(vec3f(0.90, 0.94, 0.98), vec3f(0.97, 0.98, 1.0), snowAmt);

  o.vRainCol = vec4f(col, a);
  o.vRainUV = corner;
  o.vSnow = snowAmt;
  v.useWorld = true;
  v.worldPos = select(vec3f(0.0, -1e5, 0.0), world, a > 0.004);
  v.worldNormal = Vd;
`,
      surface: /* wgsl */`
  let uvq = in.vs.vRainUV;
  let snow = in.vs.vSnow;
  // Soft feathered Gaussian rain filament / snowflake (zero discard -> full Early-Z)
  let streakProfile = exp(-uvq.x * uvq.x * 3.8) * pow(smoothstep(1.0, 0.06, abs(uvq.y)), 1.25);
  let r2 = dot(uvq, uvq);
  let flakeProfile = exp(-r2 * 3.4) * smoothstep(1.0, 0.25, r2);
  let a = in.vs.vRainCol.w * mix(streakProfile, flakeProfile, snow);
  s.albedo = in.vs.vRainCol.rgb * a;
  s.emissive = vec3f(0.0);
  s.alpha = a;
`,
      output: 'r.color = vec4f(s.albedo, s.alpha); r.mask = vec4f(0.0);',
    });

    const geo = new PlaneGeometry(2, 2);
    geo.instanceCount = TOTAL_COUNT;
    this.material = mat;
    this.mesh = new Mesh(geo, mat);
    this.mesh.name = 'Museum GPU precipitation';
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;
    this.mesh.renderOrder = 22;
    this.mesh.layers.set(LAYERS.TRANSPARENT);
    this.mesh.visible = false;

    this._fallNear = 0;
    this._fallMid = 0;
    this._driftNearX = 0;
    this._driftNearZ = 0;
    this._driftMidX = 0;
    this._driftMidZ = 0;
  }

  update(dt, camera, cameraWaterHeight = -90, rainIntensity = 0, precompiling = false) {
    const safeDt = Math.min(0.1, Math.max(0, dt));
    const aboveWater = camera.position.y > cameraWaterHeight + 0.04 && (G.cameraUnderwater?.value ?? 0) < 0.5;
    const active = rainIntensity > 0.002 && aboveWater;
    this.mesh.visible = active || precompiling;
    this.intensity.value = active ? rainIntensity : 0;
    if (!active) return;

    this.camPos.value.copy(camera.position);
    // Integrate effective fall and wind-drift speeds directly into [0, 1) shell fractions
    // so wrapping 1 -> 0 is an exact integer period inside WGSL fract() for all wind speeds & snow fractions.
    const snowAmt = worldEnvUniforms.fields.climate.value.y;
    const fallSpeedNear = 13.2 + (1.45 - 13.2) * snowAmt;
    const fallSpeedMid = 11.8 + (1.25 - 11.8) * snowAmt;
    const windFactor = 0.32 + (0.45 - 0.32) * snowAmt;
    const wrap01 = v => ((v % 1) + 1) % 1;
    this._fallNear = wrap01(this._fallNear + safeDt * (fallSpeedNear / NEAR_BOX_Y));
    this._fallMid = wrap01(this._fallMid + safeDt * (fallSpeedMid / MID_BOX_Y));
    const ws = G.windSpeed.value * windFactor;
    const wd = G.windDir.value;
    this._driftNearX = wrap01(this._driftNearX + wd.x * ws * safeDt / NEAR_BOX_XZ);
    this._driftNearZ = wrap01(this._driftNearZ + wd.y * ws * safeDt / NEAR_BOX_XZ);
    this._driftMidX = wrap01(this._driftMidX + wd.x * ws * safeDt / MID_BOX_XZ);
    this._driftMidZ = wrap01(this._driftMidZ + wd.y * ws * safeDt / MID_BOX_XZ);

    this.fallNearFrac.value = this._fallNear;
    this.fallMidFrac.value = this._fallMid;
    this.driftNearX.value = this._driftNearX;
    this.driftNearZ.value = this._driftNearZ;
    this.driftMidX.value = this._driftMidX;
    this.driftMidZ.value = this._driftMidZ;
  }

  stats() {
    return {
      visible: this.mesh.visible,
      intensity: this.intensity.value,
      instances: TOTAL_COUNT,
      layers: { near: NEAR_COUNT, mid: MID_COUNT },
      velocityMode: 'depthWrite:false + velocityWeight:0 (Early-Z preserved, zero background smear)',
      underwaterCulled: (G.cameraUnderwater?.value ?? 0) > 0.5,
      gpuCostWhenDry: 'zero (mesh.visible = false)',
    };
  }
}
