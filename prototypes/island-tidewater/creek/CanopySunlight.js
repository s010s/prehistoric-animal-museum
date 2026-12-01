import { RenderTarget } from '../vendor/tidewater/src/engine/gpu/Texture.js';
import { ShaderModule } from '../vendor/tidewater/src/engine/gpu/Shader.js';
import { FullscreenPass } from '../vendor/tidewater/src/engine/render/FullscreenPass.js';
import { G } from '../vendor/tidewater/src/core/Globals.js';

const BOUNDS = [0, 10, 30, 60, 156]; // metres along the view ray
const STEPS_PER_BAND = 16;
const MIN_SUN_COSINE = 0.45;
const vec4 = values => 'vec4f(' + values.map(x => x.toFixed(1)).join(', ') + ')';
const starts = vec4(BOUNDS.slice(0, -1));
const ends = vec4(BOUNDS.slice(1));

// Integrate sunlight through free air independently of the visible surface.
// Each channel holds the lit optical depth of one distance interval. Only
// the final composite knows where this particular leaf, trunk or sky ray ends.
export class CanopySunlight {
  constructor(haze) {
    this.target = new RenderTarget(1, 1, { colors: ['rgba16float'], label: 'canopy sunlight' });
    this.enabled = haze.localAir.fields.canopyLight;
    this.shadows = haze.csm;
    this.view = haze.uw;
    const air = new ShaderModule({
      name: 'canopyAirDensity',
      deps: [haze.module],
      code: `
fn canopyBackgroundSigma() -> f32 {
  let h = max(underwaterParams.camPos.y - frame.seaLevel, 0.0);
  return hazeParams.density * (HZ_MARINE_SIGMA * exp(-h / HZ_MARINE_H) + HZ_AEROSOL_SIGMA * exp(-h / HZ_AEROSOL_H));
}`,
    });
    this.filter = new FullscreenPass({
      label: 'filter canopy sunlight',
      modules: [air],
      defines: haze._defines(),
      colorFormats: ['rgba16float'],
      code: `
fn fragment(in: FSIn) -> vec4f {
  let cam = underwaterParams.camPos;
  let ray = underwaterWorldDir(in.uv);
  if (dot(ray, frame.sunDir) <= ${MIN_SUN_COSINE}) { return vec4f(0.0); }
  let integral = groveAirIntegral(cam, ray);
  let sigma = integral.x * integral.y / 0.886226925;
  let background = canopyBackgroundSigma();
  let starts = ${starts};
  let ends = ${ends};
  var bands = vec4f(0.0);
  for (var b = 0; b < 4; b++) {
    let begin = starts[b];
    let end = ends[b];
    let cascade = shadowCascadeOf(end - 0.01);
    if (cascade < 0) { continue; }
    let matrix = shadowParams.matrices[cascade];
    let origin = matrix * vec4f(cam, 1.0);
    let delta = matrix * vec4f(ray, 0.0);
    let step = (end - begin) / ${STEPS_PER_BAND}.0;
    let mid = (begin + end) * 0.5;
    let sky = hazeVisibilityRest(cam + ray * mid, 1.0);
    // Integrate both halves of each step with a small fixed penumbra. Nearby
    // needles keep their narrow shadows without turning into isolated dots.
    let quarter = delta * (0.25 * step);
    let radius = max(0.065, mid * 0.0015) / (shadowParams.cascades[cascade].y * shadowParams.mapSize);
    for (var i = 0; i < ${STEPS_PER_BAND}; i++) {
      let t = begin + (f32(i) + 0.5) * step;
      let sc = origin + delta * t;
      let uv = sc.xy * vec2f(0.5, -0.5) + 0.5;
      let z = sc.z - shadowParams.bias;
      let offset = quarter.xy * vec2f(0.5, -0.5) + vec2f(radius, select(radius, -radius, (i & 1) == 0));
      let visibility = 0.5 * (_shadowTap(uv - offset, cascade, z - quarter.z) +
                              _shadowTap(uv + offset, cascade, z + quarter.z));
      let along = integral.y * t + integral.z;
      bands[b] += visibility * (background + sigma * exp(-along * along));
    }
    bands[b] *= step * sky;
  }
  return bands;
}`,
    });
    this.module = new ShaderModule({
      name: 'canopySunlight',
      deps: [air],
      bindings: { canopySunlightTex: { texture: () => this.target.texture } },
      code: `
fn canopySunScatter(uv: vec2f, dir: vec3f, dist: f32, integral: vec4f, tau: f32) -> f32 {
  let angle = dot(dir, frame.sunDir);
  if (forestAir.canopyLight < 0.5 || angle <= ${MIN_SUN_COSINE}) { return 0.0; }
  let lit = textureSampleLevel(canopySunlightTex, smpLinearClamp, uv, 0.0);
  let fraction = clamp((dist - ${starts}) / (${ends} - ${starts}), vec4f(0.0), vec4f(1.0));
  let reach = min(dist, ${BOUNDS.at(-1)}.0);
  var local = tau;
  if (dist > reach) { local = groveAirRayTau(integral, reach); }
  let available = local + reach * canopyBackgroundSigma();
  let through = smoothstep(0.03, 0.94, dot(lit, fraction) / max(available, 1e-6));
  // Replace the direct part of the uniform mist with light that actually
  // passed through the crowns. Sky fill remains in the dark gaps.
  let direct = (1.0 - exp(-available)) * through;
  return (0.92 * direct - 0.18 * (1.0 - exp(-local))) * smoothstep(${MIN_SUN_COSINE}, 0.90, angle);
}`,
    });
  }

  setSize(width, height) {
    const scale = Math.max(7, width / 288, height / 180);
    this.target.setSize(Math.ceil(width / scale), Math.ceil(height / scale));
  }

  update(active) {
    this.enabled.value = 0;
    if (!active || !this.shadows.enabled) return;
    const m = this.view.camWorld.value.elements;
    const { x, y, z } = G.sunDir.value;
    const projection = this.view.proj.value;
    const right = x * m[0] + y * m[1] + z * m[2];
    const up = x * m[4] + y * m[5] + z * m[6];
    const forward = -(x * m[8] + y * m[9] + z * m[10]);
    // Upper bound on alignment with any ray through the view rectangle.
    if (forward + Math.abs(right / projection.x) + Math.abs(up / projection.y) <= MIN_SUN_COSINE) return;
    this.enabled.value = 1;
    this.filter.render({ colorViews: [this.target.texture], clear: [0, 0, 0, 0] });
  }

  stats() {
    return {
      active: Boolean(this.enabled.value),
      resolution: [this.target.width, this.target.height],
      stepsPerRay: this.enabled.value ? STEPS_PER_BAND * (BOUNDS.length - 1) : 0,
    };
  }
}
