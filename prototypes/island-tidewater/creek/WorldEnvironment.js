// Single authoritative museum time, weather, microclimate, and shared GPU
// environment uniform controller. Decouples global atmosphere/precipitation
// state from terrain coordinates and exposes a zero-texture WGSL module so
// terrain, water, sky, rain, foliage, rocks, and fauna stay physically coherent
// without adding sampled texture or sampler bindings.
import { Color, MathUtils, Vector3, Vector4 } from '../vendor/tidewater/src/engine/index.js';
import { ShaderModule, UniformBlock } from '../vendor/tidewater/src/engine/gpu/Shader.js';
import { Texture } from '../vendor/tidewater/src/engine/webgpu.js';
import { commonModule } from '../vendor/tidewater/src/engine/render/wgsl/common.js';
import { G } from '../vendor/tidewater/src/core/Globals.js';
import { SUN_ILLUMINANCE } from '../vendor/tidewater/src/sky/Atmosphere.js';
import { sunDirectionFromTime } from '../vendor/tidewater/src/sky/Sky.js';
import { createIslandClimateRegistry } from './BiomeClimate.js';

const _up = new Vector3(0, 1, 0);
const _sun = new Vector3();
const _moon = new Vector3();
const _color = new Color();

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

// Shared GPU uniform block (0 sampled textures, 0 samplers, 80 bytes).
// Safe dry daytime defaults allow non-creek entrypoints (e.g. museum/) to
// compile and run on the dry fast path even without instantiating WorldEnvironment.
export const worldEnvUniforms = new UniformBlock('WorldEnvParams', {
  // x = rainIntensity (0..1), y = surfaceWetness (0..1), z = cloudCover01 (0..1), w = overcastFactor (0..1)
  weather: ['vec4f', new Vector4(0, 0, 0.49, 0.25)],
  // x = wetnessAbsorption (biome), y = snowFraction (0..1), z = aridityFactor (0..1), w = waterRippleStrength (0..1)
  climate: ['vec4f', new Vector4(1, 0, 0, 0)],
  // x = moonPhase (0..1, ~0.84 gibbous), y = moonElevation (sin), z = skyClarity (0..1), w = nightReadability
  night: ['vec4f', new Vector4(0.84, 0.55, 0.55, 1.0)],
  // x = mistBlend (0..1), y = starVisibility (0..1), z = duskWarmth (0..1), w = windFactor
  skyAux: ['vec4f', new Vector4(0.08, 0, 0, 1.0)],
  // Per-pixel distant elevation snowline hook for cross-landform vistas:
  // x = effective snowLineElevation (m), y = transition half-band (m), z = storm fresh-snow accumulation (0..1), w = persistent alpine snowline weight (0..1)
  alpine: ['vec4f', new Vector4(615, 45, 0, 0)],
}, { label: 'worldEnv' });

// Lean shared WGSL uniform module (0 textures, 0 loops) safe to link into
// terrain, foliage, fauna, sky, rain, and post passes with minimal VGPR overhead.
export const worldEnvModule = new ShaderModule({
  name: 'worldEnv',
  deps: [commonModule],
  uniforms: worldEnvUniforms,
  uniformName: 'worldEnv',
  code: '',
});

// Startup-baked 512x512 seamless toroidal Poisson-disc raindrop atlas (RGBA8):
//   R, G = radial outward direction * 0.5 + 0.5 (smooth zero at center)
//   B    = normalized radius d / R_k in [0..1] (1.0 outside all drops)
//   A    = per-drop random phase seed (flood-filled +3 texels into guard margin so
//          bilinear sampling inside B < 0.96 never mixes phases between adjacent drops)
let _rainRippleTex = null;
function getRainRippleTexture() {
  if (_rainRippleTex) return _rainRippleTex;
  const N = 512;
  const data = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) {
    const k = i * 4;
    data[k] = 128;
    data[k + 1] = 128;
    data[k + 2] = 255;
    data[k + 3] = 0;
  }
  let seed = 0x51a7c3d1;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const drops = [];
  const GUARD = 8.4; // >= 8 texels separation guarantees zero bilinear bleed between drops
  for (let attempt = 0; attempt < 2400 && drops.length < 54; attempt++) {
    const cx = rnd() * N;
    const cy = rnd() * N;
    const r = 12.4 + Math.pow(rnd(), 0.85) * 10.4; // 12.4..22.8 texels -> 12..22 cm at 2.5m tile, 9..16.5 cm at 1.85m tile
    let ok = true;
    for (let j = 0; j < drops.length; j++) {
      const o = drops[j];
      let dx = cx - o.cx;
      let dy = cy - o.cy;
      if (dx > N * 0.5) dx -= N; else if (dx < -N * 0.5) dx += N;
      if (dy > N * 0.5) dy -= N; else if (dy < -N * 0.5) dy += N;
      const minD = r + o.r + GUARD;
      if (dx * dx + dy * dy < minD * minD) { ok = false; break; }
    }
    if (ok) drops.push({ cx, cy, r, phase: 0.02 + rnd() * 0.96 });
  }
  const PAD = 3.0; // flood-fill phase outside disc so edge bilinear reads exact drop phase
  for (const d of drops) {
    const span = Math.ceil(d.r + PAD + 1);
    const ix0 = Math.floor(d.cx);
    const iy0 = Math.floor(d.cy);
    const aByte = Math.round(d.phase * 255);
    for (let oy = -span; oy <= span; oy++) {
      const y = ((iy0 + oy) % N + N) % N;
      const dy = (iy0 + oy + 0.5) - d.cy;
      for (let ox = -span; ox <= span; ox++) {
        const x = ((ix0 + ox) % N + N) % N;
        const dx = (ix0 + ox + 0.5) - d.cx;
        const dist = Math.hypot(dx, dy);
        if (dist > d.r + PAD) continue;
        const k = (y * N + x) * 4;
        const normR = Math.min(1, dist / d.r);
        const curR = data[k + 2] / 255;
        if (normR < curR || (normR >= 1 && curR >= 1 && data[k + 3] === 0)) {
          if (dist < d.r) {
            const centerSoft = Math.min(1, dist / 2.2);
            const inv = dist > 1e-4 ? centerSoft / dist : 0;
            data[k] = Math.round(clamp(dx * inv * 0.5 + 0.5, 0, 1) * 255);
            data[k + 1] = Math.round(clamp(dy * inv * 0.5 + 0.5, 0, 1) * 255);
            data[k + 2] = Math.round(normR * 255);
          }
          data[k + 3] = aByte;
        }
      }
    }
  }
  _rainRippleTex = new Texture({
    label: 'museumRainRipples',
    width: N,
    height: N,
    format: 'rgba8unorm',
    usage: ['sample', 'copyDst'],
    data,
    sampler: 'linearRepeat',
  });
  return _rainRippleTex;
}

// Dedicated zero-loop water raindrop ripple module (2 texture fetches when raining,
// 0 fetches when dry; bound ONLY on Ocean & Creek water materials, never Terrain/Post).
export const waterRainRippleModule = new ShaderModule({
  name: 'waterRainRipples',
  deps: [commonModule, worldEnvModule],
  bindings: {
    rainRippleTex: { texture: () => getRainRippleTexture() },
  },
  code: /* wgsl */`
fn waterRainRippleTap(uv: vec2f, time: f32, speed: f32, duty: f32, phaseOff: f32) -> vec2f {
  let s = textureSampleLevel(rainRippleTex, smpLinearRepeat, uv, 0.0);
  let r = s.b;
  if (r >= 0.96) { return vec2f(0.0); }
  let t = time * speed + s.a * 17.31 + phaseOff;
  let epoch = floor(t);
  let rawCyc = t - epoch;
  let dropRand = fract(sin(s.a * 127.1 + epoch * 311.7) * 43758.5453);
  if (dropRand > duty) { return vec2f(0.0); }
  let u = rawCyc / 0.78;
  if (u >= 1.0) { return vec2f(0.0); }
  let maxR = mix(0.66, 0.95, fract(dropRand * 13.7));
  let radius = u * maxR;
  let band = r - radius;
  let width = 0.145 + u * 0.105;
  if (abs(band) > width * 2.5) { return vec2f(0.0); }
  let uRem = max(1.0 - u, 0.0);
  let env = smoothstep(0.0, 0.11, u) * uRem * sqrt(uRem) * (1.0 - smoothstep(0.76, 0.96, r)) * smoothstep(0.03, 0.14, r);
  let wave = sin(band * 16.5) * exp(-(band * band) / (width * width)) * env * mix(0.68, 1.22, fract(dropRand * 29.3));
  return (s.rg * 2.0 - 1.0) * wave;
}

// Fast 10-22 cm randomized expanding raindrop slopes for inland & coastal water.
// Dual rotated Poisson-disc layers with Nyquist attenuation; 0 texture reads when dry.
fn worldEnvRainRipples(xz: vec2f, footprint: f32, time: f32, strength: f32) -> vec2f {
  if (strength <= 0.002) { return vec2f(0.0); }
  let nyqA = 1.0 - smoothstep(0.045, 0.22, footprint);
  if (nyqA <= 0.001) { return vec2f(0.0); }
  let duty = mix(0.32, 0.90, strength);
  var slope = waterRainRippleTap(xz * (1.0 / 2.50), time, 1.28, duty, 0.13) * (1.15 * nyqA);
  let nyqB = 1.0 - smoothstep(0.032, 0.155, footprint);
  if (nyqB > 0.001) {
    // Rotate 37 deg and use incommensurate 1.85 m tile so layers never align into a grid
    let rx = xz.x * 0.7986355 - xz.y * 0.6018150;
    let ry = xz.x * 0.6018150 + xz.y * 0.7986355;
    let sB = waterRainRippleTap(vec2f(rx, ry) * (1.0 / 1.85) + vec2f(0.37, 0.61), time, 1.62, duty * 0.92, 5.71);
    let wB = vec2f(sB.x * 0.7986355 + sB.y * 0.6018150, -sB.x * 0.6018150 + sB.y * 0.7986355);
    slope += wB * (0.90 * nyqB);
  }
  return slope * strength;
}
`,
});

export const WEATHER_PRESETS = Object.freeze({
  clear: Object.freeze({
    id: 'clear',
    label: '晴朗',
    cloudCoverage: 0.0,
    cloudAltitude: 4200,
    cloudThickness: 4200,
    cloudDensity: 0.0,
    cloudBaseWeather: 0.65,
    cloudEdgeSoftness: 0.095,
    cloudHorizonAmount: 0.0,
    cloudAlbedo: 1.0,
    cloudPowder: 0.7,
    cloudAmbient: 0.72,
    cloudBaseShadow: 0.75,
    cloudShadowStrength: 0.0,
    hazeDensity: 0.82,
    shaftScale: 0.85,
    sunDirectFactor: 1.04,
    rainIntensity: 0.0,
    windSpeed: 2.3,
    oceanAmp: 0.88,
    oceanSlope: 0.88,
    shoreAmpScale: 0.9,
    overcastFactor: 0.0,
    mistBlend: 0.0,
    wetnessTarget: 0.0,
    rippleStrength: 0.0,
    lensRainTarget: 0.0,
    skyClarity: 1.0,
  }),
  few: Object.freeze({
    id: 'few',
    label: '少云',
    cloudCoverage: 0.34,
    cloudAltitude: 4300,
    cloudThickness: 4500,
    cloudDensity: 0.0175,
    cloudBaseWeather: 0.60,
    cloudEdgeSoftness: 0.095,
    cloudHorizonAmount: 0.07,
    cloudAlbedo: 1.0,
    cloudPowder: 0.72,
    cloudAmbient: 0.74,
    cloudBaseShadow: 0.76,
    cloudShadowStrength: 0.58,
    hazeDensity: 1.15,
    shaftScale: 1.0,
    sunDirectFactor: 1.0,
    rainIntensity: 0.0,
    windSpeed: 2.9,
    oceanAmp: 0.94,
    oceanSlope: 0.94,
    shoreAmpScale: 0.95,
    overcastFactor: 0.12,
    mistBlend: 0.04,
    wetnessTarget: 0.0,
    rippleStrength: 0.0,
    lensRainTarget: 0.0,
    skyClarity: 0.80,
  }),
  partly: Object.freeze({
    id: 'partly',
    label: '多云',
    cloudCoverage: 0.49,
    cloudAltitude: 4000,
    cloudThickness: 5200,
    cloudDensity: 0.019,
    cloudBaseWeather: 0.54,
    cloudEdgeSoftness: 0.095,
    cloudHorizonAmount: 0.12,
    cloudAlbedo: 1.0,
    cloudPowder: 0.70,
    cloudAmbient: 0.70,
    cloudBaseShadow: 0.88,
    cloudShadowStrength: 0.85,
    hazeDensity: 1.60,
    shaftScale: 1.0,
    sunDirectFactor: 0.96,
    rainIntensity: 0.0,
    windSpeed: 3.2,
    oceanAmp: 1.0,
    oceanSlope: 1.0,
    shoreAmpScale: 1.0,
    overcastFactor: 0.25,
    mistBlend: 0.08,
    wetnessTarget: 0.0,
    rippleStrength: 0.0,
    lensRainTarget: 0.0,
    skyClarity: 0.56,
  }),
  overcast: Object.freeze({
    id: 'overcast',
    label: '阴天',
    cloudCoverage: 0.84,
    cloudAltitude: 2400,
    cloudThickness: 4500,
    cloudDensity: 0.0165,
    cloudBaseWeather: 0.46,
    cloudEdgeSoftness: 0.115,
    cloudHorizonAmount: 0.28,
    cloudAlbedo: 1.0,
    cloudPowder: 0.36,
    cloudAmbient: 1.05,
    cloudBaseShadow: 0.42,
    cloudShadowStrength: 0.84,
    hazeDensity: 2.35,
    shaftScale: 0.0,
    sunDirectFactor: 0.34,
    rainIntensity: 0.0,
    windSpeed: 4.6,
    oceanAmp: 1.10,
    oceanSlope: 1.12,
    shoreAmpScale: 1.06,
    overcastFactor: 0.88,
    mistBlend: 0.76,
    wetnessTarget: 0.08,
    rippleStrength: 0.0,
    lensRainTarget: 0.0,
    skyClarity: 0.05,
  }),
  drizzle: Object.freeze({
    id: 'drizzle',
    label: '细雨',
    cloudCoverage: 0.86,
    cloudAltitude: 2150,
    cloudThickness: 4300,
    cloudDensity: 0.020,
    cloudBaseWeather: 0.38,
    cloudEdgeSoftness: 0.125,
    cloudHorizonAmount: 0.29,
    cloudAlbedo: 0.96,
    cloudPowder: 0.40,
    cloudAmbient: 0.80,
    cloudBaseShadow: 0.66,
    cloudShadowStrength: 0.88,
    hazeDensity: 3.05,
    shaftScale: 0.0,
    sunDirectFactor: 0.25,
    rainIntensity: 0.44,
    windSpeed: 5.2,
    oceanAmp: 1.16,
    oceanSlope: 1.18,
    shoreAmpScale: 1.10,
    overcastFactor: 0.94,
    mistBlend: 0.88,
    wetnessTarget: 0.78,
    rippleStrength: 0.62,
    lensRainTarget: 0.26,
    skyClarity: 0.02,
  }),
  rain: Object.freeze({
    id: 'rain',
    label: '中雨',
    cloudCoverage: 0.89,
    cloudAltitude: 1900,
    cloudThickness: 4400,
    cloudDensity: 0.023,
    cloudBaseWeather: 0.32,
    cloudEdgeSoftness: 0.135,
    cloudHorizonAmount: 0.32,
    cloudAlbedo: 0.91,
    cloudPowder: 0.38,
    cloudAmbient: 0.68,
    cloudBaseShadow: 0.76,
    cloudShadowStrength: 0.92,
    hazeDensity: 3.85,
    shaftScale: 0.0,
    sunDirectFactor: 0.19,
    rainIntensity: 0.92,
    windSpeed: 6.8,
    oceanAmp: 1.28,
    oceanSlope: 1.28,
    shoreAmpScale: 1.16,
    overcastFactor: 1.0,
    mistBlend: 0.96,
    wetnessTarget: 1.0,
    rippleStrength: 1.0,
    lensRainTarget: 0.48,
    skyClarity: 0.0,
  }),
});

export const WEATHER_IDS = Object.keys(WEATHER_PRESETS);

const NUMERIC_WEATHER_KEYS = [
  'cloudCoverage', 'cloudAltitude', 'cloudThickness', 'cloudDensity', 'cloudBaseWeather',
  'cloudEdgeSoftness', 'cloudHorizonAmount', 'cloudAlbedo', 'cloudPowder', 'cloudAmbient',
  'cloudBaseShadow', 'cloudShadowStrength', 'hazeDensity', 'shaftScale', 'sunDirectFactor',
  'rainIntensity', 'windSpeed', 'oceanAmp', 'oceanSlope', 'shoreAmpScale', 'overcastFactor',
  'mistBlend', 'wetnessTarget', 'rippleStrength', 'lensRainTarget', 'skyClarity',
];

// Normalization scales so multi-kilometre cloudAltitude/cloudThickness never
// dominate convergence checks against 0..1 optical parameters.
const WEATHER_KEY_SCALES = Object.freeze({
  cloudAltitude: 2500,
  cloudThickness: 1500,
  windSpeed: 5,
  hazeDensity: 3,
});

export function formatTimeOfDay(hours) {
  const hNorm = ((Number(hours) || 0) % 24 + 24) % 24;
  const totalMinutes = Math.round(hNorm * 60) % (24 * 60);
  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function timePeriodLabel(hours) {
  const h = ((Number(hours) || 0) % 24 + 24) % 24;
  if (h >= 5.0 && h < 6.7) return '黎明';
  if (h >= 6.7 && h < 10.5) return '晨间';
  if (h >= 10.5 && h < 14.5) return '午间';
  if (h >= 14.5 && h < 16.8) return '午后';
  if (h >= 16.8 && h < 18.0) return '黄昏';
  if (h >= 18.0 && h < 19.3) return '蓝调';
  return '月夜';
}

// Fast analytic physical solar transmittance matching Hillaire's sea-level
// optical depths (used for smooth scrubbing & instant time jumps between GPU readbacks).
function analyticTransmittance(sinElev, out) {
  if (sinElev <= -0.025) {
    out[0] = out[1] = out[2] = 0;
    return out;
  }
  const deg = Math.max(-1.0, Math.asin(clamp(sinElev, -1, 1)) * 180 / Math.PI);
  const m = 1 / (Math.max(sinElev, 0.015) + 0.50572 * Math.pow(deg + 6.07995, -1.6364));
  // Rayleigh (8 km) + Mie (1.2 km) + Ozone (15 km) sea-level vertical optical depths
  const tauR = 0.0464 * m + 0.0053 * m + 0.0098 * m;
  const tauG = 0.1085 * m + 0.0053 * m + 0.0282 * m;
  const tauB = 0.2648 * m + 0.0053 * m + 0.0013 * m;
  out[0] = Math.exp(-tauR);
  out[1] = Math.exp(-tauG);
  out[2] = Math.exp(-tauB);
  return out;
}

// Hillaire sea-level sky irradiance & horizon LUT checkpoints [sinElev, irrR, irrG, irrB, horR, horG, horB]
// used strictly while async GPU readbacks are catching up after an instant time jump or fast scrub.
const HILLAIRE_SKY_KNOTS = [
  [-0.17, 0.000, 0.000, 0.000, 0.000, 0.000, 0.000],
  [-0.10, 0.003, 0.005, 0.011, 0.014, 0.018, 0.032],
  [-0.04, 0.021, 0.027, 0.042, 0.090, 0.080, 0.100],
  [ 0.00, 0.045, 0.056, 0.084, 0.330, 0.250, 0.180],
  [ 0.08, 0.064, 0.088, 0.140, 0.460, 0.410, 0.340],
  [ 0.16, 0.073, 0.118, 0.215, 0.470, 0.560, 0.620],
  [ 0.45, 0.088, 0.168, 0.355, 0.450, 0.660, 0.860],
  [ 0.75, 0.095, 0.195, 0.435, 0.440, 0.690, 0.940],
  [ 1.00, 0.103, 0.214, 0.482, 0.455, 0.745, 1.030],
];

function analyticSkyApprox(sinElev, outIrr, outHor) {
  const K = HILLAIRE_SKY_KNOTS;
  if (sinElev <= K[0][0]) {
    outIrr[0] = outIrr[1] = outIrr[2] = 0;
    outHor[0] = outHor[1] = outHor[2] = 0;
    return;
  }
  const last = K[K.length - 1];
  if (sinElev >= last[0]) {
    outIrr[0] = last[1]; outIrr[1] = last[2]; outIrr[2] = last[3];
    outHor[0] = last[4]; outHor[1] = last[5]; outHor[2] = last[6];
    return;
  }
  for (let i = 0; i < K.length - 1; i++) {
    const a = K[i], b = K[i + 1];
    if (sinElev <= b[0]) {
      const t = (sinElev - a[0]) / (b[0] - a[0]);
      outIrr[0] = lerp(a[1], b[1], t);
      outIrr[1] = lerp(a[2], b[2], t);
      outIrr[2] = lerp(a[3], b[3], t);
      outHor[0] = lerp(a[4], b[4], t);
      outHor[1] = lerp(a[5], b[5], t);
      outHor[2] = lerp(a[6], b[6], t);
      return;
    }
  }
}

export class WorldEnvironment {
  constructor(app, { climateRegistry = null } = {}) {
    this.app = app;
    this.module = worldEnvModule;
    this.uniforms = worldEnvUniforms;
    this.climateRegistry = climateRegistry ?? createIslandClimateRegistry(app.terrainData);

    this.timeMode = 'auto'; // 'auto' | 'manual'
    this.weatherMode = 'auto'; // 'auto' | key of WEATHER_PRESETS
    this.resolvedWeatherId = 'partly';
    this.timePlaying = false;
    this.playSpeed = 0.06; // calm ~6.6 min full day when explicitly enabled
    this.timeScrubbing = false;
    this._scrubJustSettled = false;
    this._scrubBlend = 0;

    this.current = { ...WEATHER_PRESETS.partly };
    this.target = WEATHER_PRESETS.partly;
    this.surfaceWetness = 0;
    this.transitionTau = 2.6; // seconds for smooth weather morph

    this.cloudShadowUserEnabled = true;
    this.baseShoreAmplitude = app.shore?.amplitude?.value ?? 0.35;
    this.baseOceanAmplitude = app.oceanSurface?.amplitude?.value ?? 1.0;
    this.baseOceanSlope = app.oceanSurface?.slopeScale?.value ?? 1.0;
    this.baseFlareStrength = app.post?.flare?.strength?.value ?? 1.0;

    this._lastSunDir = new Vector3(0, 1, 0);
    this._lastKeyLightIsMoon = false;
    this._lastHillBakeAt = -Infinity;
    this._lastPanoRefreshAt = -Infinity;
    this._pendingHillSettle = false;
    this._pendingEnvFastSteps = 0;
    this._envDirty = true;
    this._envRestart = false;
    this._envWaitReadback = false;
    this._wasIrrPending = false;
    this._readbackValid = false;
    this._readbackDispatchedSun = new Vector3(0, -2, 0);
    this._readbackSunDir = new Vector3(0, -2, 0);
    this._analyticT = [1, 1, 1];
    this._analyticIrr = [0.095, 0.195, 0.435];
    this._analyticHor = [0.44, 0.69, 0.94];
    this._climateScratch = {
      fogCenter: new Vector3(),
      fogRadius: new Vector3(400, 32, 400),
      fogTint: new Vector3(1, 1, 0.98),
    };
    this._climate = null;
    this._lastTime = app.settings?.timeOfDay ?? 9.4;
    this._weatherChangedDuringTransition = false;
    this._transitionSettlePending = false;
    this._taauDynamicFrames = 0;

    // Track exact sun direction of each completed async Atmosphere GPU readback
    // so instant time jumps never flash stale midnight/noon values or lock stale IBL.
    if (app.atmosphere) {
      const prevCb = app.atmosphere.onIrradiance;
      app.atmosphere.onIrradiance = (atmo) => {
        this._readbackSunDir.copy(this._readbackDispatchedSun);
        this._readbackValid = true;
        if (this._envWaitReadback) {
          this._envWaitReadback = false;
          this._markEnvDirty({ restart: true, fastSteps: 16 });
        }
        prevCb?.(atmo);
      };
    }
  }

  _markEnvDirty({ restart = false, fastSteps = 16 } = {}) {
    this._envDirty = true;
    if (restart) this._envRestart = true;
    this._pendingEnvFastSteps = Math.max(this._pendingEnvFastSteps, fastSteps);
  }

  _refreshClimate(landmarkId = this.app.currentLandmark, visit = this.app.islandVisits?.[landmarkId]) {
    const pos = this.app.camera?.position;
    if (!pos) return this._climate;
    this._climate = this.climateRegistry.queryInto(this._climateScratch, pos.x, pos.y, pos.z, {
      terrainData: this.app.terrainData,
      waterQuery: this.app.query,
      hour: this.app.settings.timeOfDay,
      landmarkId,
      visitTime: visit?.time ?? null,
    });
    return this._climate;
  }

  registerBiome(descriptor) {
    this.climateRegistry.register(descriptor);
    this._refreshClimate();
    return this;
  }

  setTimeMode(mode, hour = null, { immediate = false } = {}) {
    if (mode === 'auto') {
      this.timeMode = 'auto';
      const recommended = this._recommendedTimeForCurrentPlace();
      this.app.settings.timeOfDay = recommended;
    } else {
      this.timeMode = 'manual';
      if (Number.isFinite(hour)) this.app.settings.timeOfDay = ((hour % 24) + 24) % 24;
    }
    this._markEnvDirty({ restart: immediate, fastSteps: immediate ? 16 : 8 });
    if (immediate) {
      this._pendingHillSettle = true;
      this._scrubJustSettled = true;
      this._envWaitReadback = true;
      this._taauDynamicFrames = Math.max(this._taauDynamicFrames, 10);
      if (this.app.atmosphere) this.app.atmosphere._irrTimer = 0;
      this.app.clouds?.invalidate?.();
    }
    this.syncCelestialState();
  }

  setTimeOfDay(hour, { scrubbing = false, immediate = false } = {}) {
    if (!Number.isFinite(hour)) return;
    this.timeMode = 'manual';
    this.app.settings.timeOfDay = ((hour % 24) + 24) % 24;
    this.timeScrubbing = scrubbing;
    if (immediate) {
      this.timeScrubbing = false;
      this._scrubJustSettled = true;
      this._pendingHillSettle = true;
      this._envWaitReadback = true;
      this._taauDynamicFrames = Math.max(this._taauDynamicFrames, 10);
      this._markEnvDirty({ restart: true, fastSteps: 16 });
      if (this.app.atmosphere) this.app.atmosphere._irrTimer = 0;
      this.app.clouds?.invalidate?.();
    } else if (scrubbing) {
      this._pendingHillSettle = true;
      this._taauDynamicFrames = Math.max(this._taauDynamicFrames, 10);
      this._markEnvDirty({ restart: false, fastSteps: 4 });
    }
    this.syncCelestialState();
  }

  beginTimeScrub() {
    this.timeScrubbing = true;
    this._scrubJustSettled = false;
    this._taauDynamicFrames = Math.max(this._taauDynamicFrames, 10);
  }

  endTimeScrub() {
    if (!this.timeScrubbing && !this._pendingHillSettle) return;
    this.timeScrubbing = false;
    this._scrubJustSettled = true;
    this._pendingHillSettle = true;
    this._taauDynamicFrames = Math.max(this._taauDynamicFrames, 12);
    this._markEnvDirty({ restart: true, fastSteps: 16 });
    if (this.app.atmosphere) this.app.atmosphere._irrTimer = 0;
    this.app.clouds?.settle?.();
  }

  setTimePlaying(playing) {
    this.timePlaying = !!playing;
    this.app.settings.timeSpeed = this.timePlaying ? this.playSpeed : 0;
    return this.timePlaying;
  }

  toggleTimePlaying() {
    return this.setTimePlaying(!this.timePlaying);
  }

  _wetnessTargetForClimate(baseWetTarget) {
    const dust = this._climate?.dustFraction ?? 0;
    const aridity = this._climate?.aridityFactor ?? 0;
    return baseWetTarget * (1 - dust) * (1 - aridity * 0.55);
  }

  // Liquid rain intensity after biome dust/aridity/snow phase modulation.
  effectiveRainIntensity() {
    const dust = this._climate?.dustFraction ?? 0;
    const aridity = this._climate?.aridityFactor ?? 0;
    const snow = this._climate?.snowFraction ?? 0;
    return this.current.rainIntensity * (1 - dust) * (1 - aridity * 0.65) * (1 - snow);
  }

  // Visual precipitation particle intensity (liquid rain or snow; suppressed in pure arid dust biomes).
  effectivePrecipIntensity() {
    const dust = this._climate?.dustFraction ?? 0;
    const aridity = this._climate?.aridityFactor ?? 0;
    const snow = this._climate?.snowFraction ?? 0;
    const rainPart = (1 - snow) * (1 - aridity * 0.65);
    return this.current.rainIntensity * (1 - dust) * (snow + rainPart);
  }

  setWeather(mode, { immediate = false, wetness = null } = {}) {
    if (immediate || mode === 'auto') this._refreshClimate();
    if (mode === 'auto') {
      this.weatherMode = 'auto';
      const id = this._climate?.recommendedWeather ?? 'partly';
      this.resolvedWeatherId = WEATHER_PRESETS[id] ? id : 'partly';
    } else if (WEATHER_PRESETS[mode]) {
      this.weatherMode = mode;
      this.resolvedWeatherId = mode;
    } else {
      return;
    }
    this.target = WEATHER_PRESETS[this.resolvedWeatherId];
    this._taauDynamicFrames = Math.max(this._taauDynamicFrames, immediate ? 10 : 12);
    this._markEnvDirty({ restart: immediate, fastSteps: immediate ? 16 : 6 });
    if (immediate) {
      for (const k of NUMERIC_WEATHER_KEYS) this.current[k] = this.target[k];
      this.current.id = this.target.id;
      this.current.label = this.target.label;
      this.surfaceWetness = Number.isFinite(wetness)
        ? clamp(wetness, 0, 1)
        : this._wetnessTargetForClimate(this.target.wetnessTarget);
      this._weatherChangedDuringTransition = false;
      this._transitionSettlePending = false;
      this.app.clouds?.applyWeatherState?.(this.current, { immediate: true, userShadowEnabled: this.cloudShadowUserEnabled });
      this.syncCelestialState();
      this._writeSharedUniforms();
    } else {
      this._weatherChangedDuringTransition = true;
      this._transitionSettlePending = true;
    }
  }

  setCloudShadowUserEnabled(on) {
    this.cloudShadowUserEnabled = !!on;
    this.app.clouds?.applyWeatherState?.(this.current, { immediate: true, userShadowEnabled: this.cloudShadowUserEnabled });
  }

  onLandmarkChanged(landmarkId, visit) {
    const pos = this.app.camera?.position;
    if (pos) {
      this._climate = this.climateRegistry.queryInto(this._climateScratch, pos.x, pos.y, pos.z, {
        terrainData: this.app.terrainData,
        waterQuery: this.app.query,
        hour: this.app.settings.timeOfDay,
        landmarkId,
        visitTime: visit?.time ?? null,
      });
    }
    if (this.timeMode === 'auto') {
      const landmarkTime = this.climateRegistry.recommendedTimeForLandmark(landmarkId);
      const nextTime = visit?.time ?? landmarkTime ?? this._climate?.recommendedTime ?? 9.4;
      const changed = Math.abs(nextTime - this.app.settings.timeOfDay) > 1e-3;
      this.app.settings.timeOfDay = nextTime;
      if (changed) {
        this._markEnvDirty({ restart: true, fastSteps: 16 });
        this._pendingHillSettle = true;
        this._envWaitReadback = true;
        if (this.app.atmosphere) this.app.atmosphere._irrTimer = 0;
      }
    }
    if (this.weatherMode === 'auto') {
      const nextId = visit?.weather ?? this._climate?.recommendedWeather ?? 'partly';
      if (WEATHER_PRESETS[nextId] && nextId !== this.resolvedWeatherId) {
        this.resolvedWeatherId = nextId;
        this.target = WEATHER_PRESETS[nextId];
        this._transitionSettlePending = true;
        this._markEnvDirty({ restart: false, fastSteps: 8 });
      }
    }
    this.syncCelestialState();
  }

  _recommendedTimeForCurrentPlace() {
    const id = this.app.currentLandmark;
    const visit = this.app.islandVisits?.[id];
    const landmarkTime = this.climateRegistry.recommendedTimeForLandmark(id);
    return visit?.time ?? landmarkTime ?? this._climate?.recommendedTime ?? 9.4;
  }

  // Computes sunDir, moonDir, night blend, and zero-jump key-light handover.
  syncCelestialState() {
    const app = this.app;
    const s = app.settings;
    const hour = ((s.timeOfDay % 24) + 24) % 24;

    // 1. Physical solar trajectory
    sunDirectionFromTime(hour, 24, 6, _sun).applyAxisAngle(_up, MathUtils.degToRad(s.sunAzimuth || 0));
    app.atmosphere.sunDir.value.copy(_sun);

    // 2. Scenic continuous lunar arc across the night sky (20°..35° elevation, WSW at 22:30)
    const nightAngle = (((hour - 23.5) % 24) + 36) % 24 - 12; // -12..+12 hrs, 0 at 23:30
    const nightRad = nightAngle * (Math.PI / 12);
    const moonAz = MathUtils.degToRad(s.sunAzimuth || 0) + 2.18 + nightRad * 0.72;
    const moonElev = 0.17 + 0.43 * Math.max(0, Math.cos(nightRad * 0.85));
    const ce = Math.cos(moonElev);
    _moon.set(-Math.sin(moonAz) * ce, Math.sin(moonElev), -Math.cos(moonAz) * ce).normalize();
    app.sky.moonDir.value.copy(_moon);

    // 3. Night progress & twilight curve
    const night = smoothstep(0.03, -0.15, _sun.y);
    G.night.value = night;
    const starVis = smoothstep(-0.04, -0.18, _sun.y);
    app.sky.starIntensity.value = starVis;
    // Fade physical sun disc softly in heavy overcast/rain
    app.sky.sunDiskIntensity.value = lerp(1.0, 0.12, smoothstep(0.35, 0.95, this.current.overcastFactor));

    // 4. Seamless zero-intensity key-light handover:
    //    - surface sun direct fades to 0 by sun.y = -0.015;
    //    - upper-cloud solar transmittance at 4 km altitude fades physically to 0 by sun.y ~ -0.065;
    //    - key light switches direction silently at sun.y <= -0.068 (zero surface & cloud jump);
    //    - moonlight direct ramps in smoothly from sun.y = -0.072 .. -0.155.
    const useMoon = _sun.y <= -0.068;
    if (useMoon !== this._lastKeyLightIsMoon) {
      this._lastKeyLightIsMoon = useMoon;
      this._pendingHillSettle = true;
    }
    G.sunDir.value.copy(useMoon ? _moon : _sun);

    this._sunVis = smoothstep(-0.015, 0.048, _sun.y);
    this._moonVis = smoothstep(-0.072, -0.155, _sun.y) * smoothstep(-0.02, 0.14, _moon.y);
    this._duskWarmth = smoothstep(-0.09, 0.04, _sun.y) * (1 - smoothstep(0.08, 0.28, _sun.y));
    this._starVis = starVis;
  }

  // Updates G.sunColor, G.skyIrradiance, G.horizonColor smoothly without 4 Hz steps
  // or stale-readback flashes on instant time jumps.
  applyLightingReadback() {
    const a = this.app.atmosphere;
    const sunTrue = a.sunDir.value;
    if (!this._wasIrrPending && a._irrPending) {
      this._readbackDispatchedSun.copy(sunTrue);
    }
    const useMoon = sunTrue.y <= -0.068;
    const overcast = this.current.overcastFactor;
    const directScale = this.current.sunDirectFactor;

    // Analytic solar transmittance & Hillaire-calibrated sky LUT fill async GPU readback
    // latency cleanly during both instant time jumps and continuous slider scrubbing.
    const T_ana = analyticTransmittance(sunTrue.y, this._analyticT);
    analyticSkyApprox(sunTrue.y, this._analyticIrr, this._analyticHor);
    const hasGpu = Array.isArray(a.sunTransmittance) && Array.isArray(a.skyIrradiance) && Array.isArray(a.horizon);
    const readbackAngle = this._readbackValid ? sunTrue.angleTo(this._readbackSunDir) : Infinity;
    if (readbackAngle > 0.03 && !a._irrPending && a._irrTimer > 0.02) a._irrTimer = 0;
    const readbackFreshness = hasGpu && this._readbackValid ? (1 - smoothstep(0.015, 0.085, readbackAngle)) : 0.0;
    const gpuWeight = readbackFreshness * lerp(1.0, 0.35, this._scrubBlend);

    if (!useMoon) {
      const tr = lerp(T_ana[0], hasGpu ? a.sunTransmittance[0] : T_ana[0], gpuWeight);
      const tg = lerp(T_ana[1], hasGpu ? a.sunTransmittance[1] : T_ana[1], gpuWeight);
      const tb = lerp(T_ana[2], hasGpu ? a.sunTransmittance[2] : T_ana[2], gpuWeight);
      _color.setRGB(tr, tg, tb).multiplyScalar(SUN_ILLUMINANCE * this._sunVis * directScale);
    } else {
      // Balanced silvery-ivory moonlight: restrained enough to prevent blown-out
      // wet sand or neon-cyan wave lips, while keeping overcast/rainy nights gently modeled.
      const moonY = this.app.sky?.moonDir?.value?.y ?? 0;
      const moonLowWarm = 1 - smoothstep(0.08, 0.38, moonY);
      const mr = lerp(0.78, 0.94, moonLowWarm);
      const mg = lerp(0.84, 0.86, moonLowWarm);
      const mb = lerp(1.0, 0.74, moonLowWarm);
      const moonCloudAtten = lerp(1.0, 0.26, smoothstep(0.25, 1.0, overcast));
      const moonStrength = 0.21 * this._moonVis * moonCloudAtten;
      _color.setRGB(mr * moonStrength, mg * moonStrength, mb * moonStrength);
    }
    G.sunColor.value.copy(_color);

    // Sky irradiance + physically matched night sky luminance (so SkyProClouds' scSky
    // matches the dark midnight horizon without glowing pale-gray cloud bands).
    const night = G.night.value;
    // Gate stale daytime async GPU readbacks during instant day->night jumps (zero flash).
    const dayGate = smoothstep(-0.19, -0.03, sunTrue.y);
    const dayScale = lerp(1.0, 0.76, overcast) * lerp(1.0, 0.86, this.current.rainIntensity) * dayGate;
    const skyGpuW = readbackFreshness * lerp(1.0, 0.55, this._scrubBlend);
    const bIrrR = hasGpu ? lerp(this._analyticIrr[0], a.skyIrradiance[0], skyGpuW) : this._analyticIrr[0];
    const bIrrG = hasGpu ? lerp(this._analyticIrr[1], a.skyIrradiance[1], skyGpuW) : this._analyticIrr[1];
    const bIrrB = hasGpu ? lerp(this._analyticIrr[2], a.skyIrradiance[2], skyGpuW) : this._analyticIrr[2];
    const bHorR = hasGpu ? lerp(this._analyticHor[0], a.horizon[0], skyGpuW) : this._analyticHor[0];
    const bHorG = hasGpu ? lerp(this._analyticHor[1], a.horizon[1], skyGpuW) : this._analyticHor[1];
    const bHorB = hasGpu ? lerp(this._analyticHor[2], a.horizon[2], skyGpuW) : this._analyticHor[2];

    const twilightLift = this._scrubBlend * smoothstep(-0.14, 0.04, sunTrue.y) * (1 - smoothstep(0.04, 0.16, sunTrue.y)) * 0.025;

    // Physically ordered midnight sky ambient (clear moonlit sky slightly brighter than
    // overcast storm clouds, cool nocturnal slate-blue so neither clear woods go black
    // nor rainy beaches glow olive-yellow).
    const nightClear = 0.017;
    const nightOvercast = 0.0155;
    const nightAmb = lerp(nightClear, nightOvercast, overcast) * night;
    const nr = nightAmb * lerp(0.56, 0.60, overcast);
    const ng = nightAmb * lerp(0.73, 0.73, overcast);
    const nb = nightAmb * lerp(1.0, 0.92, overcast);

    // Desaturate daytime overcast sky irradiance toward neutral silvery cloud-diffuse light
    const irrLum = bIrrR * 0.2126 + bIrrG * 0.7152 + bIrrB * 0.0722;
    const irrR = lerp(bIrrR, irrLum * 0.93, overcast * 0.85) * dayScale + nr + twilightLift * 0.9;
    const irrG = lerp(bIrrG, irrLum * 0.96, overcast * 0.85) * dayScale + ng + twilightLift * 0.7;
    const irrB = lerp(bIrrB, irrLum * 1.01, overcast * 0.85) * dayScale + nb + twilightLift * 0.9;
    G.skyIrradiance.value.setRGB(irrR, irrG, irrB);

    const horLum = bHorR * 0.2126 + bHorG * 0.7152 + bHorB * 0.0722;
    const horR = lerp(bHorR, horLum * 0.92, overcast * 0.90) * dayScale + nr * 1.15;
    const horG = lerp(bHorG, horLum * 0.96, overcast * 0.90) * dayScale + ng * 1.15;
    const horB = lerp(bHorB, horLum * 1.01, overcast * 0.90) * dayScale + nb * 1.15;
    G.horizonColor.value.setRGB(horR, horG, horB);

    // Keep diagnostic mistColor synchronized with the exact same-frame lighting
    const mistField = this.app.haze?.localAir?.fields?.mistColor;
    if (mistField) {
      const nightMistR = lerp(0.010, 0.015, overcast);
      const nightMistG = lerp(0.014, 0.019, overcast);
      const nightMistB = lerp(0.023, 0.028, overcast);
      const dayMistLum = (horR * 0.76 + irrR * 0.34) * 0.2126 + (horG * 0.76 + irrG * 0.34) * 0.7152 + (horB * 0.76 + irrB * 0.34) * 0.0722;
      const dayMistR = lerp(horR * 0.78 + irrR * 0.36, dayMistLum * 0.93, overcast * 0.75);
      const dayMistG = lerp(horG * 0.80 + irrG * 0.38, dayMistLum * 0.96, overcast * 0.75);
      const dayMistB = lerp(horB * 0.82 + irrB * 0.40, dayMistLum * 1.00, overcast * 0.75);
      const mistR = lerp(dayMistR, nightMistR, night * 0.92);
      const mistG = lerp(dayMistG, nightMistG, night * 0.92);
      const mistB = lerp(dayMistB, nightMistB, night * 0.92);
      mistField.value.set(mistR, mistG, mistB);
    }
  }

  _writeSharedUniforms() {
    const F = this.uniforms.fields;
    const c = this.current;
    const cl = this._climate;
    const aridity = cl?.aridityFactor ?? 0;
    const wetAbs = cl?.wetnessAbsorption ?? 1;
    const snowFrac = cl?.snowFraction ?? 0;
    const dustFrac = cl?.dustFraction ?? 0;
    // weather.x drives storm sky & cloud darkening across both rain and alpine snowstorms
    // (liquid-only rain subsystems use effectiveRainIntensity() and climate.w).
    const stormDarkness = c.rainIntensity * (1 - dustFrac);

    F.weather.value.set(
      stormDarkness,
      this.surfaceWetness * (1 - dustFrac),
      clamp(c.cloudCoverage, 0, 1),
      c.overcastFactor,
    );
    F.climate.value.set(
      wetAbs,
      snowFrac,
      aridity,
      c.rippleStrength * (1 - snowFrac) * (1 - dustFrac) * (1 - aridity * 0.7),
    );
    F.night.value.set(
      0.84,
      clamp(this.app.sky?.moonDir?.value?.y ?? 0, 0, 1),
      c.skyClarity,
      1.0,
    );
    const snowLineElev = cl?.globalSnowLineElevation ?? cl?.snowLineElevation ?? 615;
    // Keep distant high-altitude snow independent of camera-local dust/aridity so
    // looking out from an arid valley toward alpine peaks preserves mountain snow.
    const alpineFreshSnow = clamp(this.surfaceWetness * 0.85 + c.rainIntensity * 0.35, 0, 1);
    const alpinePersistentSnow = cl?.persistentSnow ?? 0;

    F.skyAux.value.set(
      c.mistBlend,
      this._starVis * lerp(1.0, 0.08, c.overcastFactor),
      this._duskWarmth,
      clamp(G.windSpeed.value / 3.2, 0.4, 3.0),
    );
    F.alpine.value.set(
      snowLineElev,
      45.0,
      alpineFreshSnow,
      alpinePersistentSnow,
    );
  }

  // Main per-frame update called before Atmosphere / Clouds / Terrain / Rain / Haze.
  update(dt, camera) {
    const app = this.app;
    const stepDt = clamp(dt, 0, 0.1);

    // Smoothly ease scrub-blend so releasing the time slider never pops brightness
    const targetScrub = this.timeScrubbing ? 1 : 0;
    if (stepDt > 0) {
      const ks = 1 - Math.exp(-stepDt / 0.14);
      this._scrubBlend = Math.abs(targetScrub - this._scrubBlend) < 0.005
        ? targetScrub
        : lerp(this._scrubBlend, targetScrub, ks);
    } else {
      this._scrubBlend = targetScrub;
    }

    // 1. Optional slow time lapse (default off)
    if (this.timePlaying && !this.timeScrubbing && stepDt > 0) {
      app.settings.timeOfDay = (app.settings.timeOfDay + stepDt * this.playSpeed + 24) % 24;
    }

    // 2. Query declarative biome microclimate at camera position (zero-GC scratch)
    const p = camera.position;
    const visit = app.islandVisits?.[app.currentLandmark];
    this._climate = this.climateRegistry.queryInto(this._climateScratch, p.x, p.y, p.z, {
      terrainData: app.terrainData,
      waterQuery: app.query,
      hour: app.settings.timeOfDay,
      landmarkId: app.currentLandmark,
      visitTime: visit?.time ?? null,
    });

    // If weather mode is 'auto', softly follow biome recommended weather
    if (this.weatherMode === 'auto') {
      const rec = visit?.weather ?? this._climate.recommendedWeather ?? 'partly';
      if (WEATHER_PRESETS[rec] && rec !== this.resolvedWeatherId) {
        this.resolvedWeatherId = rec;
        this.target = WEATHER_PRESETS[rec];
        this._transitionSettlePending = true;
        this._markEnvDirty({ restart: false, fastSteps: 8 });
      }
    }

    // 3. Smooth weather state interpolation with fast precipitation cut-off
    //    (prevents "sunshower" lag when switching rain -> clear/partly while
    //    keeping clouds and ground drying natural and smooth).
    const kBase = stepDt > 0 ? 1 - Math.exp(-stepDt / this.transitionTau) : 0;
    const kRainStop = stepDt > 0 ? 1 - Math.exp(-stepDt / 0.85) : 0;
    let maxNormDiff = 0;
    for (const key of NUMERIC_WEATHER_KEYS) {
      const scale = WEATHER_KEY_SCALES[key] ?? 1;
      const diff = Math.abs(this.target[key] - this.current[key]);
      const normDiff = diff / scale;
      if (normDiff > maxNormDiff) maxNormDiff = normDiff;
      const isStoppingPrecip = (key === 'rainIntensity' || key === 'rippleStrength' || key === 'lensRainTarget')
        && this.target[key] < this.current[key];
      const k = isStoppingPrecip ? kRainStop : kBase;
      if (normDiff < 1e-4) this.current[key] = this.target[key];
      else this.current[key] = lerp(this.current[key], this.target[key], k);
    }
    // Snap residual rain/ripples cleanly to 0 before sun breaks through thinning clouds
    if (this.target.rainIntensity <= 0.001) {
      const cloudCap = smoothstep(0.45, 0.78, this.current.cloudCoverage);
      this.current.rainIntensity = Math.min(this.current.rainIntensity, cloudCap);
      this.current.rippleStrength = Math.min(this.current.rippleStrength, cloudCap);
      if (this.current.rainIntensity < 0.015) this.current.rainIntensity = 0;
      if (this.current.rippleStrength < 0.015) this.current.rippleStrength = 0;
      if (this.current.lensRainTarget < 0.015) this.current.lensRainTarget = 0;
    }
    // Once fading clouds into 'clear' reach visually imperceptible wisps, snap cleanly to 0
    // so the zero-dispatch clear-sky fast path activates promptly (~6-7s instead of ~18s).
    if (this.target.cloudCoverage <= 0.001 && this.current.cloudCoverage < 0.015) {
      this.current.cloudCoverage = 0;
      this.current.cloudDensity = 0;
      this.current.cloudShadowStrength = 0;
    }
    this.current.id = this.target.id;
    this.current.label = this.target.label;

    const transitioning = maxNormDiff > 0.012;
    if (this._transitionSettlePending && !transitioning) {
      this._transitionSettlePending = false;
      this._markEnvDirty({ restart: true, fastSteps: 16 });
      app.clouds?.settle?.();
    }

    // 4. Asymmetric surface wetness inertia (gets wet faster in rain, dries slower after rain stops)
    const wetTarget = this._wetnessTargetForClimate(this.target.wetnessTarget);
    const wetTau = wetTarget > this.surfaceWetness ? 9.0 : 20.0;
    if (stepDt > 0) {
      const kw = 1 - Math.exp(-stepDt / wetTau);
      const dw = wetTarget - this.surfaceWetness;
      this.surfaceWetness = Math.abs(dw) < 5e-4 ? wetTarget : this.surfaceWetness + dw * kw;
    }

    // 5. Coordinate wind, sea swell, sky, and atmosphere
    const shelteredWind = this.current.windSpeed * lerp(1.0, this._climate.windShelter, 0.55);
    G.windSpeed.value = clamp(shelteredWind, 1.2, 11.5);
    if (app.oceanSurface?.amplitude && app.oceanSurface?.slopeScale) {
      app.oceanSurface.amplitude.value = this.baseOceanAmplitude * this.current.oceanAmp;
      app.oceanSurface.slopeScale.value = this.baseOceanSlope * this.current.oceanSlope;
    }
    if (app.shore?.amplitude) {
      app.shore.amplitude.value = this.baseShoreAmplitude * this.current.shoreAmpScale;
    }

    this.syncCelestialState();

    // Speed up atmosphere irradiance readback while scrubbing or right after a time change
    const timeDelta = Math.abs(app.settings.timeOfDay - this._lastTime);
    if (this.timeScrubbing || timeDelta > 0.01) {
      if (app.atmosphere && app.atmosphere._irrTimer > 0.03) app.atmosphere._irrTimer = 0.03;
      this._lastTime = app.settings.timeOfDay;
    }

    this._writeSharedUniforms();

    // 6. Push weather state to clouds, haze, motes, flare, lens
    if (app.clouds?.applyWeatherState) {
      app.clouds.applyWeatherState(this.current, {
        scrubbing: this.timeScrubbing,
        transitioning,
        userShadowEnabled: this.cloudShadowUserEnabled,
        targetOvercast: this.target.overcastFactor,
      });
    }

    if (app.haze?.applyEnvironment) {
      const overcastMist = this.current.mistBlend;
      const night = G.night.value;
      // Preserve golden/blue-hour volumetric shafts, but skip the 16-step CSM
      // ray-march at full night where faint moonlight shafts are visually negligible
      // yet cost 3–6 ms at 4K (exponential night aerial haze still runs in beauty).
      const shaftNight = 1 - smoothstep(0.45, 0.88, night);
      const dustBoost = 1 + (this._climate?.aridityFactor ?? 0) * (0.18 + this.current.rainIntensity * 0.45);
      app.haze.applyEnvironment({
        density: this.current.hazeDensity * dustBoost,
        shafts: this.current.shaftScale * shaftNight,
        climate: this._climate,
        overcastMist,
        dt: stepDt,
      });
    }

    if (app.airMotes) {
      // Rain and heavy overcast suppress floating woodland dust motes
      const rainQuiet = 1 - smoothstep(0.02, 0.25, this.effectivePrecipIntensity());
      const cloudQuiet = 1 - smoothstep(0.62, 0.94, this.current.overcastFactor);
      app.airMotes.weatherScale = rainQuiet * cloudQuiet;
    }

    if (app.post?.flare?.strength) {
      const flareClear = (1 - smoothstep(0.30, 0.82, this.current.overcastFactor)) * (1 - G.night.value);
      app.post.flare.strength.value = this.baseFlareStrength * flareClear;
    }
    // Prevent Tidewater TAAU's staticKeep history lock from freezing stale sky/land
    // radiance during smooth time scrubbing, time-lapse playback, weather morphs,
    // or active precipitation (prevents slow snowflakes / rain streaks from leaving
    // static-frame dotted trails while retaining full FSR2 temporal AA).
    if (app.post?.taau?.settings?.staticKeep) {
      const precipActive = this.effectivePrecipIntensity() > 0.02;
      const lightingDynamic = this.timeScrubbing || this.timePlaying || transitioning || precipActive || this._scrubBlend > 0.01 || this._taauDynamicFrames > 0;
      app.post.taau.settings.staticKeep.value = lightingDynamic ? 0 : 1;
      if (this._taauDynamicFrames > 0) this._taauDynamicFrames--;
    }
    this._wasIrrPending = !!app.atmosphere?._irrPending;
  }

  // Called in place of raw environment.update(dt) so IBL stays responsive during
  // time scrubbing/presets, never locks stale daytime cubes at clear night, and
  // avoids unnecessary 3s periodic rebakes on clear static skies.
  updateEnvironment(dt) {
    const env = this.app.environment;
    if (!env) return;
    const sun = this.app.atmosphere.sunDir.value;

    // Prime synchronously on very first frame (behind loading/precompile screen)
    // so frame 0 has a valid lit cube map and env.primed is immediately true.
    if (!env.primed) {
      env.update(dt, true);
      this._envDirty = false;
      this._envRestart = false;
      this._pendingEnvFastSteps = 0;
      return;
    }

    const sunMoved = sun.angleTo(env.lastSun) > 0.004;
    if (sunMoved) {
      this._envDirty = true;
      if (this._pendingEnvFastSteps <= 0) this._pendingEnvFastSteps = this.timeScrubbing ? 6 : 16;
    }

    const isClear = this.current.cloudCoverage <= 0.002;
    const sunStatic = !this.timeScrubbing && !this.timePlaying && !this._envDirty && this._pendingEnvFastSteps <= 0;

    // On crystal-clear static skies whose IBL already matches the current sun,
    // skip needless 3s periodic rebakes.
    if (isClear && sunStatic && !sunMoved && env.step < 0) {
      env.timer = env.interval;
      return;
    }

    if (this._envDirty || this._pendingEnvFastSteps > 0) {
      if (env.step < 0 || this._envRestart) {
        env.lastSun.copy(sun);
        env.timer = env.interval;
        env.step = 0;
        this._envRestart = false;
      }
      // Weight-budgeted IBL stepping: Environment.steps has 6 fast cube-face renders (0..5),
      // 1 compute-mip pass (6), 1 mip-0 copy (7), 5 heavy 96-sample GGX filters (8..12, with
      // steps 8 & 9 being large 64²/32² x 6 faces), 1 SH pass (13), and 1 buffer swap (14).
      // Run at most ONE heavy GGX mip pass per frame so preset switches & scrubbing never
      // trigger +15ms frame-time spikes.
      const budget = this.timeScrubbing ? 2 : 3;
      let spent = 0;
      let executed = 0;
      while (env.step >= 0 && (spent < budget || executed === 0)) {
        const s = env.step;
        const isHeavyGGX = s === 8 || s === 9 || s === 10;
        const cost = isHeavyGGX ? budget : 1;
        if (executed > 0 && spent + cost > budget) break;
        env.steps[env.step++]();
        spent += cost;
        executed++;
        if (env.step === env.steps.length) {
          env.step = -1;
          env.primed = true;
          this._envDirty = false;
          this._pendingEnvFastSteps = 0;
          break;
        }
      }
      if (this._pendingEnvFastSteps > 0) {
        this._pendingEnvFastSteps = Math.max(0, this._pendingEnvFastSteps - executed);
      }
      return;
    }

    env.update(dt);
  }

  // Configures hill-shadow & ground-bounce throttle policy for this frame.
  hillShadowOptions() {
    const now = performance.now();
    if (this._scrubJustSettled) {
      this._scrubJustSettled = false;
      this._pendingHillSettle = false;
      this._lastHillBakeAt = now;
      return { force: true, minAngle: 0.0015 };
    }
    if (this.timeScrubbing) {
      // During continuous slider dragging: coarse angle threshold + 95ms cadence
      const ready = now - this._lastHillBakeAt >= 95;
      return { force: false, minAngle: ready ? 0.042 : Infinity, onBaked: () => { this._lastHillBakeAt = now; } };
    }
    if (this._pendingHillSettle) {
      this._pendingHillSettle = false;
      this._lastHillBakeAt = now;
      return { force: true, minAngle: 0.0015 };
    }
    return { force: false, minAngle: this.timePlaying ? 0.008 : 0.0015 };
  }

  lensRainOptions(camera) {
    const effRain = this.effectiveRainIntensity();
    if (effRain <= 0.03) return { rain: 0, shelter: 1, pitchUp: 0 };
    const e = camera.matrixWorld.elements;
    // Forward direction is -Z column (-e[8], -e[9], -e[10]); -e[9] is sin(pitch)
    const sinPitch = clamp(-e[9], -1, 1);
    const pitchUp = smoothstep(-0.18, 0.42, sinPitch);
    const shelter = clamp(this._climate?.windShelter ?? 1.0, 0.35, 1.35);
    const ratio = this.current.rainIntensity > 1e-4 ? effRain / this.current.rainIntensity : 0;
    return {
      rain: this.current.lensRainTarget * ratio,
      shelter,
      pitchUp,
    };
  }

  audioState() {
    const dustFrac = this._climate?.dustFraction ?? 0;
    return {
      rainIntensity: this.effectiveRainIntensity(),
      precipIntensity: this.effectivePrecipIntensity(),
      snowFraction: this._climate?.snowFraction ?? 0,
      dustFraction: dustFrac,
      dustStorm: this.current.rainIntensity * dustFrac,
      windSpeed: G.windSpeed.value,
      overcast: this.current.overcastFactor,
      daylight: 1 - G.night.value,
      timeOfDay: this.app.settings.timeOfDay,
      weatherId: this.resolvedWeatherId,
      windShelter: this._climate?.windShelter ?? 1.0,
    };
  }

  serialize() {
    return {
      timeMode: this.timeMode,
      timeOfDay: this.app.settings.timeOfDay,
      timePlaying: this.timePlaying,
      weatherMode: this.weatherMode,
      weatherResolved: this.resolvedWeatherId,
      rainIntensity: Number(this.current.rainIntensity.toFixed(4)),
      surfaceWetness: Number(this.surfaceWetness.toFixed(4)),
      cloudCoverage: Number(this.current.cloudCoverage.toFixed(4)),
      biomeClimate: this._climate?.id ?? null,
    };
  }

  restore(env) {
    if (!env) return;
    this._refreshClimate();
    if (Number.isFinite(env.timeOfDay) && env.timeOfDay >= 0 && env.timeOfDay <= 24) {
      this.setTimeOfDay(env.timeOfDay, { immediate: true });
      if (env.timeMode === 'auto') this.timeMode = 'auto';
    }
    if (typeof env.timePlaying === 'boolean') this.setTimePlaying(env.timePlaying);
    const wMode = env.weatherMode && (env.weatherMode === 'auto' || WEATHER_PRESETS[env.weatherMode])
      ? env.weatherMode
      : (env.weatherResolved && WEATHER_PRESETS[env.weatherResolved] ? env.weatherResolved : null);
    if (wMode) {
      if (wMode === 'auto' && env.weatherResolved && WEATHER_PRESETS[env.weatherResolved]) {
        this.weatherMode = 'auto';
        this.resolvedWeatherId = env.weatherResolved;
        this.target = WEATHER_PRESETS[env.weatherResolved];
        for (const k of NUMERIC_WEATHER_KEYS) this.current[k] = this.target[k];
        this.current.id = this.target.id;
        this.current.label = this.target.label;
        this.surfaceWetness = Number.isFinite(env.surfaceWetness)
          ? clamp(env.surfaceWetness, 0, 1)
          : this._wetnessTargetForClimate(this.target.wetnessTarget);
        this._markEnvDirty({ restart: true, fastSteps: 16 });
        this.app.clouds?.applyWeatherState?.(this.current, { immediate: true, userShadowEnabled: this.cloudShadowUserEnabled, targetOvercast: this.target.overcastFactor });
        this.syncCelestialState();
        this._writeSharedUniforms();
      } else {
        this.setWeather(wMode, { immediate: true, wetness: env.surfaceWetness });
      }
    }
  }

  stats() {
    return {
      timeMode: this.timeMode,
      timeOfDay: this.app.settings.timeOfDay,
      timeFormatted: formatTimeOfDay(this.app.settings.timeOfDay),
      timePeriod: timePeriodLabel(this.app.settings.timeOfDay),
      timePlaying: this.timePlaying,
      timeScrubbing: this.timeScrubbing,
      weatherMode: this.weatherMode,
      weatherResolved: this.resolvedWeatherId,
      weatherLabel: this.current.label,
      cloudCoverage: this.current.cloudCoverage,
      overcastFactor: this.current.overcastFactor,
      rainIntensity: this.current.rainIntensity,
      effectiveRainIntensity: this.effectiveRainIntensity(),
      effectivePrecipIntensity: this.effectivePrecipIntensity(),
      surfaceWetness: this.surfaceWetness,
      windSpeed: G.windSpeed.value,
      night: G.night.value,
      keyLight: this._lastKeyLightIsMoon ? 'moon' : 'sun',
      moonDir: this.app.sky?.moonDir?.value?.toArray?.() ?? null,
      sunDir: this.app.atmosphere?.sunDir?.value?.toArray?.() ?? null,
      biomeClimate: this._climate ? {
        id: this._climate.id,
        label: this._climate.label,
        elevation: this._climate.elevation,
        wetnessAbsorption: this._climate.wetnessAbsorption,
        windShelter: this._climate.windShelter,
        snowFraction: this._climate.snowFraction,
        snowLineElevation: this._climate.snowLineElevation,
        globalSnowLineElevation: this._climate.globalSnowLineElevation,
        dustFraction: this._climate.dustFraction,
        aridityFactor: this._climate.aridityFactor,
        recommendedTime: this._climate.recommendedTime,
        recommendedWeather: this._climate.recommendedWeather,
      } : null,
      registeredBiomes: this.climateRegistry.list().length,
    };
  }
}
