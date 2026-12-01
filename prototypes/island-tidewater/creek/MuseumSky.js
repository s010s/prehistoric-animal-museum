// Museum-owned Sky adapter (extends Tidewater Sky, MIT, zero vendor edits).
// Splits shader modules cleanly so WaterMaterial, Breakers, Environment IBL,
// and AirHaze link only the lean atmosphere/cloud/moonlight reflection path
// (zero 3D FBM, zero star catalog), while the main sky background pass renders
// crisp dual-layer anti-aliased stars, texture-accelerated Milky Way + Great
// Rift, detailed procedural lunar maria/phase, and true cloud occlusion.
import { Sky } from '../vendor/tidewater/src/sky/Sky.js';
import { ShaderModule } from '../vendor/tidewater/src/engine/gpu/Shader.js';
import { FullscreenPass } from '../vendor/tidewater/src/engine/render/FullscreenPass.js';
import { SCENE_FORMATS, DEPTH_FORMAT } from '../vendor/tidewater/src/engine/render/SceneRenderer.js';
import { Texture } from '../vendor/tidewater/src/engine/webgpu.js';
import { commonModule } from '../vendor/tidewater/src/engine/render/wgsl/common.js';
import { Vector3 } from '../vendor/tidewater/src/engine/math/index.js';
import { SUN_ANGULAR_RADIUS } from '../vendor/tidewater/src/sky/Atmosphere.js';
import { worldEnvModule } from './WorldEnvironment.js';

const STAR_CELLS_PRIMARY = 152;
const STAR_SIGMA_PRIMARY = 0.112; // crisp ~1.35 px anti-aliased PSF under SMAA + TAAU (zero RCAS ringing)
const STAR_CELLS_FAINT = 240;
const STAR_SIGMA_FAINT = 0.165;
const MOON_ANGULAR_RADIUS = 0.0132; // ~1.51 deg diameter: natural poetic lunar disc with readable maria
const MW = new Vector3(0.42, 0.52, -0.74).normalize();
const MW_U = new Vector3(0, 1, 0).cross(MW).normalize();
const MW_V = MW.clone().cross(MW_U).normalize();

const f = (x) => {
  const s = String(x);
  return s.includes('.') || s.includes('e') ? s : s + '.0';
};

// Startup-baked 256x256 seamless periodic multi-octave noise texture (RGBA8),
// bound ONLY to the main sky background pass (never WaterMaterial/Terrain/Post).
//   R = 5-octave smooth FBM (Milky Way star clouds & lunar maria)
//   G = 3-octave high-freq FBM (fine star clumps & lunar crater mottling)
//   B = 4-octave ridged FBM (Great Rift dark dust lanes)
let _skyNoiseTex = null;
function getSkyNoiseTexture() {
  if (_skyNoiseTex) return _skyNoiseTex;
  const N = 256;
  const data = new Uint8Array(N * N * 4);
  const hash = (ix, iy, p, seed) => {
    const x = ((ix % p) + p) % p;
    const y = ((iy % p) + p) % p;
    let h = Math.imul(x + 374761393, 668265263) ^ Math.imul(y + 1274126177, 2246822519) ^ Math.imul(seed, 3266489917);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const vnoise = (u, v, p, seed) => {
    const x = u * p, y = v * p;
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy, p, seed);
    const b = hash(ix + 1, iy, p, seed);
    const c = hash(ix, iy + 1, p, seed);
    const d = hash(ix + 1, iy + 1, p, seed);
    return (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy;
  };
  for (let j = 0; j < N; j++) {
    const v = j / N;
    for (let i = 0; i < N; i++) {
      const u = i / N;
      // R: 5-octave smooth FBM
      let r = 0, rNorm = 0, amp = 0.5;
      for (let o = 0; o < 5; o++) {
        r += vnoise(u, v, 4 << o, 11 + o * 17) * amp;
        rNorm += amp;
        amp *= 0.52;
      }
      r /= rNorm;
      // G: 3-octave fine FBM
      let g = 0, gNorm = 0;
      amp = 0.55;
      for (let o = 0; o < 3; o++) {
        g += vnoise(u, v, 12 << o, 97 + o * 29) * amp;
        gNorm += amp;
        amp *= 0.5;
      }
      g /= gNorm;
      // B: 4-octave ridged dust-lane modulation
      let b = 0, bNorm = 0;
      amp = 0.52;
      for (let o = 0; o < 4; o++) {
        const n = vnoise(u, v, 6 << o, 211 + o * 31);
        const ridge = 1 - Math.abs(n * 2 - 1);
        b += ridge * ridge * amp;
        bNorm += amp;
        amp *= 0.5;
      }
      b /= bNorm;
      const k = (j * N + i) * 4;
      data[k] = Math.round(Math.max(0, Math.min(1, r)) * 255);
      data[k + 1] = Math.round(Math.max(0, Math.min(1, g)) * 255);
      data[k + 2] = Math.round(Math.max(0, Math.min(1, b)) * 255);
      data[k + 3] = 255;
    }
  }
  _skyNoiseTex = new Texture({
    label: 'museumSkyNoise',
    width: N,
    height: N,
    format: 'rgba8unorm',
    usage: ['sample', 'copyDst'],
    data,
    sampler: 'linearRepeat',
  });
  return _skyNoiseTex;
}

export class MuseumSky extends Sky {
  // Lean reflection / IBL / haze sky module (zero 3D FBM, zero star catalog,
  // zero extra textures) so WaterMaterial, Breakers, Environment, and AirHaze
  // stay fast with high GPU occupancy at 4K.
  _buildModule() {
    const clouds = this.clouds;
    const deps = [commonModule, this.atmosphere.module, worldEnvModule];
    if (clouds) deps.push(clouds.module);

    return new ShaderModule({
      name: 'sky',
      deps,
      uniforms: this.params,
      uniformName: 'skyParams',
      code: /* wgsl */`
// Sun disk radiance along dir (already includes atmospheric transmittance).
fn skySunDisk( dir: vec3f ) -> vec3f {
	let cosA = dot( dir, atmosphereParams.sunDir );
	let ang = acos( clamp( cosA, -1.0, 1.0 ) );
	let r = ang / ${f(SUN_ANGULAR_RADIUS)};
	let mask = smoothstep( 1.0, 0.9, r );
	let mu = sqrt( max( 1.0 - r * r, 0.0 ) );
	let limb = 1.0 - 0.6 * ( 1.0 - mu );
	let T = atmosphereTransmittanceToSpace( dir );
	return T * mask * limb * 2500.0 * skyParams.sunDiskIntensity * smoothstep( -0.02, 0.0, dir.y );
}

// Lightweight analytic moon glow for Snell's window (zero noise/FBM).
fn skyMoonSoft( dir: vec3f ) -> vec3f {
	let mDir = skyParams.moonDir;
	let cosA = dot( dir, mDir );
	if ( cosA < 0.997 || mDir.y < -0.05 || frame.night <= 0.02 ) { return vec3f( 0.0 ); }
	let ang = acos( clamp( cosA, -1.0, 1.0 ) );
	let r = ang / ${f(MOON_ANGULAR_RADIUS)};
	let mask = smoothstep( 1.12, 0.85, r );
	return vec3f( 0.82, 0.86, 0.94 ) * ( mask * 0.92 * frame.night * smoothstep( -0.02, 0.035, dir.y ) );
}

// Overcast-aware atmosphere luminance shared identically by sky background,
// water reflections, and ForestAir aerial fog. Near-horizon overcast rays clamp
// smoothly to dir.y >= 0.02 so high-altitude (920 m) far sea melts seamlessly
// into the horizon sky with zero brightness seam.
fn skyAtmoWeather( dir: vec3f ) -> vec3f {
	let oc = worldEnv.weather.w;
	if ( oc > 0.25 && frame.night < 0.99 ) {
		let k = smoothstep( 0.25, 0.96, oc ) * ( 1.0 - frame.night );
		let sampleY = max( dir.y, mix( dir.y, 0.02, k ) );
		let sampleDir = normalize( vec3f( dir.x, sampleY, dir.z ) );
		let L = atmosphereSkyLuminance( sampleDir );
		let lum = L.r * 0.2126 + L.g * 0.7152 + L.b * 0.0722;
		// Keep elevation factor flat (1.0) across the horizon band (dir.y <= 0.04)
		// to match ForestAir's fog sample identically, then brighten gently overhead
		// (CIE overcast luminance curve) so daytime overcast/rain skies read luminous
		// overhead rather than sagging dark like storm clouds.
		let elevGrad = mix( 1.0, mix( 1.65, 1.25, worldEnv.weather.x ), smoothstep( 0.04, 0.58, max( dir.y, 0.0 ) ) );
		let overcastTint = vec3f( lum * 0.94, lum * 0.97, lum * 1.00 ) * mix( 0.86, 0.65, worldEnv.weather.x ) * elevGrad;
		return mix( L, overcastTint, k * 0.94 );
	}
	return atmosphereSkyLuminance( dir );
}

// Harmonizes SkyProClouds' in-scattered radiance with skyAtmoWeather so daytime
// overcast & rain decks follow a natural CIE-like upward brightening (airy pale
// silver in overcast, soft misty grey in drizzle, cool rain-grey in moderate rain)
// while meeting the horizon smoothly at every altitude.
fn skyHarmonizeCloud( cRgb: vec3f, cAlpha: f32, dirY: f32 ) -> vec3f {
	let oc = worldEnv.weather.w;
	if ( oc <= 0.25 || frame.night >= 0.99 || cAlpha >= 0.998 ) { return cRgb; }
	let k = smoothstep( 0.25, 0.96, oc ) * ( 1.0 - frame.night );
	let lum = cRgb.r * 0.2126 + cRgb.g * 0.7152 + cRgb.b * 0.0722;
	let horGain = mix( 0.86, 0.65, worldEnv.weather.x );
	let highGain = mix( 1.75, 1.16, worldEnv.weather.x );
	let rainSoft = mix( horGain, highGain, smoothstep( 0.04, 0.45, max( dirY, 0.0 ) ) );
	let greyCloud = vec3f( lum * 0.94, lum * 0.97, lum * 1.00 ) * rainSoft;
	return mix( cRgb, greyCloud, k * 0.94 );
}

// Calm midnight-blue sky gradient + moon aureole + readable overcast night veil.
fn skyMoonSky( dir: vec3f ) -> vec3f {
	let cosA = dot( dir, skyParams.moonDir );
	let ang = acos( clamp( cosA, -1.0, 1.0 ) );
	let clarity = worldEnv.night.z;
	let overcast = worldEnv.weather.w;
	let aureole = ( exp( ang * -15.0 ) * 1.9 + exp( ang * -3.0 ) * 0.72 ) * mix( 0.25, 1.0, clarity );
	let grad = mix( 1.75, 0.92, sat( dir.y * 2.5 ) );
	let up = smoothstep( -0.05, 0.14, skyParams.moonDir.y );
	let clearNight = vec3f( 0.0062, 0.0096, 0.0175 ) * ( grad + aureole ) * up;
	let cloudVeil = vec3f( 0.0112, 0.0150, 0.0225 ) * mix( 1.22, 0.88, sat( dir.y * 2.4 ) ) * overcast;
	return ( clearNight * mix( 1.0, 0.46, overcast ) + cloudVeil ) * frame.night;
}

// Soft forward-scattered lunar silver-lining glow strictly near the moon.
fn skyMoonSilverLining( dir: vec3f, cloudTrans: f32 ) -> vec3f {
	if ( frame.night <= 0.02 || cloudTrans >= 0.995 ) { return vec3f( 0.0 ); }
	let mDir = skyParams.moonDir;
	if ( mDir.y <= -0.02 ) { return vec3f( 0.0 ); }
	let cosA = dot( dir, mDir );
	if ( cosA < 0.72 ) { return vec3f( 0.0 ); }
	let ang = acos( clamp( cosA, -1.0, 1.0 ) );
	let thinEdge = ( 1.0 - cloudTrans ) * pow( sat( cloudTrans ), 0.75 );
	let fwd = exp( -ang * 13.5 ) * 0.12 + exp( -ang * 5.2 ) * 0.018;
	let up = smoothstep( -0.02, 0.15, mDir.y );
	return vec3f( 0.72, 0.82, 1.0 ) * thinEdge * fwd * frame.night * up * mix( 1.0, 0.35, worldEnv.weather.w );
}

// Subtle diffused night moonlight scatter through thick overcast/rain cloud decks.
fn skyNightCloudFill( cloudTrans: f32 ) -> vec3f {
	if ( frame.night <= 0.02 || cloudTrans >= 0.995 ) { return vec3f( 0.0 ); }
	let oc = smoothstep( 0.30, 0.95, worldEnv.weather.w );
	if ( oc <= 0.001 ) { return vec3f( 0.0 ); }
	return vec3f( 0.0052, 0.0078, 0.0126 ) * ( ( 1.0 - cloudTrans ) * frame.night * oc );
}

fn skyBackground( dir: vec3f, starK: f32 ) -> vec3f {
	var L = skyAtmoWeather( dir );
	if ( frame.night > 0.001 ) { L += skyMoonSky( dir ); }
	return L;
}

fn skyRadiance( dir: vec3f, withSun: bool ) -> vec3f {
	var L = skyBackground( dir, 1.0 ) + skyMoonSoft( dir );
	if ( withSun ) { L += skySunDisk( dir ); }
	return L;
}

// Used by Environment IBL (withSun=false) and WaterMaterial Snell's window (withSun=true).
// Deliberately omits 3D FBM Milky Way & star catalog to keep WaterMaterial fast at 4K.
fn skyRadianceWithClouds( dir: vec3f, withSun: bool ) -> vec3f {
	var atmo = skyAtmoWeather( dir );
	var disc = vec3f( 0.0 );
	if ( frame.night > 0.001 ) {
		atmo += skyMoonSky( dir );
		if ( withSun ) { disc = skyMoonSoft( dir ); }
	}
	if ( withSun ) { disc += skySunDisk( dir ); }
	${clouds ? `let c = cloudsSample( dir );
	let cRgb = skyHarmonizeCloud( c.rgb, c.a, dir.y );
	var extra = vec3f( 0.0 );
	if ( frame.night > 0.02 && c.a < 0.995 ) {
		extra = skyMoonSilverLining( dir, c.a ) + skyNightCloudFill( c.a );
	}
	return atmo * c.a + disc * cloudsSunTransmittance( c.a ) + cRgb + extra;` : 'return atmo + disc;'}
}

// Lean water & breaker-lip reflection radiance: atmosphere + moon aureole + clouds.
// Zero star catalog, zero 3D FBM, minimal register footprint for 4K water fill-rate.
fn skyReflectionRadiance( dir: vec3f ) -> vec3f {
	var atmo = skyAtmoWeather( dir );
	if ( frame.night > 0.001 ) { atmo += skyMoonSky( dir ); }
	${clouds ? `let c = cloudsSample( dir );
	let cRgb = skyHarmonizeCloud( c.rgb, c.a, dir.y );
	var extra = vec3f( 0.0 );
	if ( frame.night > 0.02 && c.a < 0.995 ) {
		extra = skyMoonSilverLining( dir, c.a ) + skyNightCloudFill( c.a );
	}
	return atmo * c.a + cRgb + extra;` : 'return atmo;'}
}
`,
    });
  }

  // Full-detail main sky backdrop module (ONLY linked by skyBackground pass).
  // Uses a startup-baked seamless 256x256 periodic noise texture + band gating
  // to render Milky Way star clouds, Great Rift dust lanes, dual-layer stars,
  // and lunar maria/craters with ~15x less night ALU cost than 3D FBM hashes.
  get viewModule() {
    if (this._viewModule) return this._viewModule;
    const clouds = this.clouds;
    this._viewModule = new ShaderModule({
      name: 'skyView',
      deps: [this.module],
      bindings: {
        skyNoiseTex: { texture: () => getSkyNoiseTexture() },
      },
      code: /* wgsl */`
fn skyHash13( p: vec3f ) -> f32 {
	var p3 = fract( p * vec3f( 0.1031, 0.1030, 0.0973 ) );
	p3 += dot( p3, p3.yzx + 33.33 );
	return fract( ( p3.x + p3.y ) * p3.z );
}

// Single anti-aliased cube-face star catalog layer (wide smooth Gaussian PSF to prevent TAAU/RCAS flicker).
fn skyStarLayer( dir: vec3f, cells: f32, invTwoSig2: f32, seedOff: f32, probBase: f32, probBand: f32, band: f32, dark: f32, fluxScale: f32 ) -> vec3f {
	let a = abs( dir );
	let onX = a.x > a.y && a.x > a.z;
	let onY = a.y > a.z;
	let face = select( select( sign( dir.z ) + 8.0, sign( dir.y ) + 5.0, onY ), sign( dir.x ) + 2.0, onX );
	let uv = select( select( dir.xy / a.z, dir.xz / a.y, onY ), dir.yz / a.x, onX ) * cells;
	let cell = vec3f( floor( uv ), face + seedOff );
	let h = skyHash13( cell );
	if ( h >= band * probBand + probBase ) { return vec3f( 0.0 ); }
	let uc = max( skyHash13( cell + 7.7 ), 4e-4 );
	let m = log2( uc ) * 0.602 + 6.4;
	let vis = smoothstep( m - 0.75, m + 0.75, dark * 7.6 - 0.8 );
	if ( vis <= 0.001 ) { return vec3f( 0.0 ); }
	let sp = ( floor( uv ) + vec2f( skyHash13( cell + 3.1 ), skyHash13( cell + 5.7 ) ) * 0.44 + 0.28 ) / cells;
	let sdir = normalize( select( select( vec3f( sp, sign( dir.z ) ), vec3f( sp.x, sign( dir.y ), sp.y ), onY ), vec3f( sign( dir.x ), sp ), onX ) );
	let d = length( dir - sdir ) * cells;
	let flux = pow( uc, -0.74 );
	let size = clamp( log2( flux ) * 0.065 + 1.0, 1.0, 1.65 );
	let psf = exp( -d * d / ( size * size ) * invTwoSig2 ) / ( size * size );
	let twFreq = skyHash13( cell + 13.3 ) * 3.4 + 2.2;
	let tw = sin( frame.time * twFreq + h * 60.0 ) * mix( 0.14, 0.035, sat( dir.y * 2.2 ) ) + 1.0;
	let temp = skyHash13( cell + 17.0 );
	let warmCol = vec3f( 1.0, 0.80, 0.58 );
	let midCol = vec3f( 0.96, 0.97, 1.0 );
	let coolCol = vec3f( 0.72, 0.85, 1.0 );
	let col = select( mix( midCol, coolCol, ( temp - 0.45 ) / 0.55 ), mix( warmCol, midCol, temp / 0.45 ), temp < 0.45 );
	return col * ( psf * flux * vis * tw * fluxScale );
}

// Stars + Milky Way band with star clouds, Great Rift dark dust lane, moon glare
// suppression, and atmospheric extinction. Skips Milky Way sampling 100% outside
// the galactic band and uses 2 hardware bilinear fetches inside the band.
fn skyStars( dir: vec3f ) -> vec3f {
	if ( dir.y <= -0.01 ) { return vec3f( 0.0 ); }
	let dark = 1.0 - smoothstep( -0.24, -0.06, atmosphereParams.sunDir.y );
	if ( dark <= 0.001 ) { return vec3f( 0.0 ); }

	let mwPole = vec3f( ${f(MW.x)}, ${f(MW.y)}, ${f(MW.z)} );
	let lat = dot( dir, mwPole );
	let band = exp( -( lat * 4.2 ) * ( lat * 4.2 ) );

	let primary = skyStarLayer( dir, ${f(STAR_CELLS_PRIMARY)}, ${f(0.5 / (STAR_SIGMA_PRIMARY * STAR_SIGMA_PRIMARY))}, 0.0, 0.036, 0.052, band, dark, 0.0068 );
	let faint = skyStarLayer( dir, ${f(STAR_CELLS_FAINT)}, ${f(0.5 / (STAR_SIGMA_FAINT * STAR_SIGMA_FAINT))}, 31.0, 0.022, 0.105, band, dark, 0.0020 );

	var milkyWay = vec3f( 0.0 );
	if ( band > 0.012 ) {
		let mwU = vec3f( ${f(MW_U.x)}, ${f(MW_U.y)}, ${f(MW_U.z)} );
		let mwV = vec3f( ${f(MW_V.x)}, ${f(MW_V.y)}, ${f(MW_V.z)} );
		let lon = atan2( dot( dir, mwV ), dot( dir, mwU ) );
		let coreBand = exp( -( lat * 8.5 ) * ( lat * 8.5 ) );
		// Isotropic spherical coordinates (equal angular frequency in lon & lat)
		// with integer lon cycles so the 2D noise wraps seamlessly across lon = +/-PI
		// without anisotropic diagonal striping.
		let gUV = vec2f( lon * ( 1.0 / TWO_PI ) + 0.5, lat * ( 1.0 / TWO_PI ) + 0.5 );
		let n1 = textureSampleLevel( skyNoiseTex, smpLinearRepeat, gUV * 6.0, 0.0 );
		let warp = vec2f( n1.g - 0.5, n1.r - 0.5 ) * 0.18;
		let n2 = textureSampleLevel( skyNoiseTex, smpLinearRepeat, gUV * 12.0 + warp + vec2f( 0.37, 0.19 ), 0.0 );
		let cloudN = n1.r * 0.55 + n2.r * 0.30 + n2.g * 0.15;
		let fineN = n2.g;
		let riftOffset = ( n1.r - 0.5 ) * 0.11 + ( n2.g - 0.5 ) * 0.04;
		let rift = exp( -( ( lat - riftOffset ) * 22.0 ) * ( ( lat - riftOffset ) * 22.0 ) ) * smoothstep( 0.24, 0.74, n1.b * 0.55 + n2.b * 0.45 );
		let galacticCore = 0.70 + 0.55 * cos( lon - 0.8 );
		let mwDensity = ( band * ( 0.42 + 0.96 * cloudN ) + coreBand * ( 0.42 + 0.68 * fineN ) ) * galacticCore * ( 1.0 - rift * 0.70 );
		let mwColor = mix( vec3f( 0.48, 0.60, 0.86 ), vec3f( 0.94, 0.87, 0.76 ), coreBand * cloudN );
		milkyWay = mwColor * ( mwDensity * dark * 0.0092 );
	}

	let cosM = dot( dir, skyParams.moonDir );
	let angM = acos( clamp( cosM, -1.0, 1.0 ) );
	let moonGlare = 1.0 - exp( -angM * 6.5 ) * 0.62 * smoothstep( -0.02, 0.12, skyParams.moonDir.y );
	let horizonExt = smoothstep( 0.0, 0.20, dir.y );
	return ( primary * mix( 0.55, 1.0, moonGlare ) + ( faint + milkyWay ) * moonGlare ) * skyParams.starIntensity * horizonExt;
}

// Detailed procedural Moon (maria, highland crater grain, waxing gibbous phase,
// subtle earthshine, low-horizon atmospheric warming, and tight inner corona)
// accelerated via 2 bilinear texture fetches on skyNoiseTex.
fn skyMoon( dir: vec3f ) -> vec3f {
	let mDir = skyParams.moonDir;
	let cosA = dot( dir, mDir );
	if ( cosA < 0.996 || mDir.y < -0.05 ) { return vec3f( 0.0 ); }
	let ang = acos( clamp( cosA, -1.0, 1.0 ) );
	let r = ang / ${f(MOON_ANGULAR_RADIUS)};
	let up = smoothstep( -0.02, 0.035, dir.y );
	let nightOn = smoothstep( 0.04, 0.35, frame.night ) * max( skyParams.starIntensity, frame.night * 0.75 );
	if ( nightOn <= 0.001 || up <= 0.001 ) { return vec3f( 0.0 ); }

	let T = atmosphereTransmittanceToSpace( normalize( vec3f( dir.x, max( dir.y, 0.02 ), dir.z ) ) );
	let tPeak = max( max( T.r, T.g ), max( T.b, 0.05 ) );
	let warmTint = clamp( T / tPeak, vec3f( 0.55, 0.42, 0.28 ), vec3f( 1.0 ) );
	let atmoTint = mix( vec3f( 0.95, 0.97, 1.0 ), warmTint, ( 1.0 - smoothstep( 0.06, 0.38, dir.y ) ) * 0.72 );

	let corona = exp( -max( r - 0.96, 0.0 ) * 2.9 ) * 0.22 * smoothstep( 4.2, 1.0, r );
	if ( r >= 1.03 ) {
		return atmoTint * vec3f( 0.78, 0.85, 0.98 ) * corona * nightOn * up * mix( 0.4, 1.0, worldEnv.night.z );
	}

	let mRight = normalize( cross( vec3f( 0.0, 1.0, 0.0 ), mDir ) + vec3f( 1e-5, 0.0, 0.0 ) );
	let mUp = cross( mDir, mRight );
	let offset = dir - mDir * cosA;
	let uv = vec2f( dot( offset, mRight ), dot( offset, mUp ) ) / ${f(MOON_ANGULAR_RADIUS)};
	let r2 = dot( uv, uv );
	let z = sqrt( max( 1.0 - r2, 0.0 ) );
	let sN = vec3f( uv, z );

	let sphereUV = uv * ( 0.42 + 0.16 * ( 1.0 - z ) );
	let mSample = textureSampleLevel( skyNoiseTex, smpLinearRepeat, sphereUV + vec2f( 0.21, 0.63 ), 0.0 );
	let dSample = textureSampleLevel( skyNoiseTex, smpLinearRepeat, sphereUV * 2.6 + vec2f( 0.71, 0.14 ), 0.0 );
	let mareMask = smoothstep( 0.43, 0.63, mSample.r * 0.75 + dSample.r * 0.25 );
	let craterGrain = mix( 0.82, 1.14, dSample.g * 0.65 + mSample.g * 0.35 );
	let mariaAlbedo = mix( vec3f( 0.96, 0.94, 0.90 ), vec3f( 0.24, 0.27, 0.34 ), mareMask * 0.88 ) * craterGrain;

	let phaseL = normalize( vec3f( 0.58, 0.20, 0.79 ) );
	let ndl = dot( sN, phaseL );
	let lit = smoothstep( -0.08, 0.24, ndl ) * mix( 0.68, 1.0, sat( ndl ) );
	let limbSoft = mix( 0.80, 1.0, smoothstep( 0.0, 0.42, z ) );
	let earthshine = vec3f( 0.022, 0.032, 0.052 ) * ( 1.0 - smoothstep( -0.06, 0.18, ndl ) );
	let discMask = smoothstep( 1.01, 0.92, r );

	let discCol = ( mariaAlbedo * lit * limbSoft * 1.15 + earthshine ) * atmoTint;
	let limbHalo = atmoTint * vec3f( 0.76, 0.84, 0.98 ) * corona * 0.68 * ( 1.0 - discMask );
	return ( discCol * discMask + limbHalo ) * nightOn * up;
}

fn skyViewRadiance( dir: vec3f ) -> vec3f {
	var atmo = skyAtmoWeather( dir );
	var stars = vec3f( 0.0 );
	var moon = vec3f( 0.0 );
	if ( frame.night > 0.001 || skyParams.starIntensity > 0.001 ) {
		atmo += skyMoonSky( dir );
		if ( skyParams.starIntensity > 0.001 ) { stars = skyStars( dir ); }
		if ( frame.night > 0.02 ) { moon = skyMoon( dir ); }
	}
	let sun = skySunDisk( dir );
	${clouds ? `let c = cloudsSampleView( dir );
	let cRgb = skyHarmonizeCloud( c.rgb, c.a, dir.y );
	let starTrans = c.a * smoothstep( 0.12, 0.78, c.a );
	let discTrans = cloudsSunTransmittance( c.a );
	var extra = vec3f( 0.0 );
	if ( frame.night > 0.02 && c.a < 0.995 ) {
		extra = skyMoonSilverLining( dir, c.a ) + skyNightCloudFill( c.a );
	}
	return atmo * c.a + stars * starTrans + ( moon + sun ) * discTrans + cRgb + extra;` : 'return atmo + stars + moon + sun;'}
}
`,
    });
    return this._viewModule;
  }

  get background() {
    if (this._background) return this._background;
    const pass = new FullscreenPass({
      label: 'sky background',
      modules: [this.viewModule],
      colorFormats: SCENE_FORMATS,
      depthFormat: DEPTH_FORMAT,
      depthCompare: 'equal',
      depthWrite: false,
      depth: 0,
      code: /* wgsl */`
fn museumSkyViewRay( uv: vec2f ) -> vec3f {
	let ndc = ndcFromUv( uv, 0.5 ) - vec4f( frame.jitter, 0.0, 0.0 );
	let view = frame.invProj * ndc;
	return normalize( ( frame.invView * vec4f( view.xyz, 0.0 ) ).xyz );
}
struct SkyOut {
	@location( 0 ) color: vec4f,
	@location( 1 ) velocity: vec4f,
	@location( 2 ) mask: vec4f,
};
@fragment fn fs( in: FSIn ) -> SkyOut {
	let uv = in.pos.xy * frame.invResolution;
	let dir = museumSkyViewRay( uv );
	var o: SkyOut;
	o.color = vec4f( skyViewRadiance( dir ), 1.0 );
	let c = frame.viewProjNoJitter * vec4f( dir, 0.0 );
	let p = frame.prevViewProjNoJitter * vec4f( dir, 0.0 );
	let cur = c.xy / max( abs( c.w ), 1e-6 ) * sign( c.w );
	let prev = p.xy / max( abs( p.w ), 1e-6 ) * sign( p.w );
	o.velocity = vec4f( select( vec2f( 0.0 ), ( cur - prev ) * vec2f( 0.5, -0.5 ), c.w > 1e-6 && p.w > 1e-6 ), 0.0, 1.0 );
	o.mask = vec4f( 0.0 );
	return o;
}
`,
    });
    this._background = { pass, draw: (rp) => pass.draw(rp) };
    return this._background;
  }
}
