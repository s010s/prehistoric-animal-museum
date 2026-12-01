import { RenderTarget } from '../vendor/tidewater/src/engine/gpu/Texture.js';
import { ShaderModule } from '../vendor/tidewater/src/engine/gpu/Shader.js';
import { FullscreenPass } from '../vendor/tidewater/src/engine/render/FullscreenPass.js';
import { G } from '../vendor/tidewater/src/core/Globals.js';

const BAND_ENDS = [10, 30, 60, 156]; // metres along the view ray
const STEPS_PER_BAND = 16;
const MIN_SUN_COSINE = 0.45;
const MIN_LIT_TAU = 0.007;
const ends = 'vec4f(' + BAND_ENDS.map(x => x.toFixed(1)).join(', ') + ')';

// Integrate sunlight through free air independently of the visible surface.
// Each channel holds the lit optical depth of one distance interval. Only
// the final composite knows where this particular leaf, trunk or sky ray ends.
export class CanopySunlight {
  constructor(haze) {
    this.target = new RenderTarget(1, 1, { colors: ['rgba16float'], label: 'canopy sunlight' });
    this.enabled = haze.localAir.fields.canopyLight;
    this.shadows = haze.csm;
    this.view = haze.uw;
    this.filter = new FullscreenPass({
      label: 'filter canopy sunlight',
      modules: [haze.module],
      defines: haze._defines(),
      colorFormats: ['rgba16float'],
      code: `
fn fragment(in: FSIn) -> vec4f {
  let cam = underwaterParams.camPos;
  let ray = underwaterWorldDir(in.uv);
  if (dot(ray, frame.sunDir) <= ${MIN_SUN_COSINE}) { return vec4f(0.0); }
  let integral = groveAirIntegral(cam, ray);
  if (integral.x <= 0.0) { return vec4f(0.0); }
  let sigma = integral.x * integral.y / 0.886226925;
  let ends = ${ends};
  let starts = vec4f(0.0, ends.xyz);
  // At three Gaussian radii the density is under 0.013% of its peak.
  let support = (vec2f(-3.0, 3.0) - integral.z) / integral.y;
  var bands = vec4f(0.0);
  for (var b = 0; b < 4; b++) {
    let begin = starts[b];
    let end = ends[b];
    if (begin >= support.y) { break; }
    if (end <= support.x) { continue; }
    let cascade = shadowCascadeOf(end - 0.01);
    if (cascade < 0) { continue; }
    let matrix = shadowParams.matrices[cascade];
    let origin = matrix * vec4f(cam, 1.0);
    let delta = matrix * vec4f(ray, 0.0);
    let step = (end - begin) / ${STEPS_PER_BAND}.0;
    let mid = (begin + end) * 0.5;
    let sky = hazeVisibilityRest(cam + ray * mid, 1.0);
    if (sky <= 0.0) { continue; }
    // Integrate both halves of each step with a small fixed penumbra. Nearby
    // needles keep their narrow shadows without turning into isolated dots.
    let quarter = delta * (0.25 * step);
    let radius = max(0.065, mid * 0.0015) / (shadowParams.cascades[cascade].y * shadowParams.mapSize);
    // Keep the sample spacing fixed as the view crosses the edge of the mist.
    let samples = clamp(ceil((support - begin) / step - 0.5), vec2f(0.0), vec2f(${STEPS_PER_BAND}.0));
    for (var i = i32(samples.x); i < i32(samples.y); i++) {
      let t = begin + (f32(i) + 0.5) * step;
      let sc = origin + delta * t;
      let uv = sc.xy * vec2f(0.5, -0.5) + 0.5;
      let z = sc.z - shadowParams.bias;
      let offset = quarter.xy * vec2f(0.5, -0.5) + vec2f(radius, select(radius, -radius, (i & 1) == 0));
      let visibility = 0.5 * (_shadowTap(uv - offset, cascade, z - quarter.z) +
                              _shadowTap(uv + offset, cascade, z + quarter.z));
      let along = integral.y * t + integral.z;
      bands[b] += visibility * exp(-along * along);
    }
    bands[b] *= step * sky * sigma;
  }
  return bands;
}`,
    });
    this.module = new ShaderModule({
      name: 'canopySunlight',
      deps: [haze.module],
      bindings: { canopySunlightTex: { texture: () => this.target.texture } },
      code: `
fn canopySunScatter(uv: vec2f, dir: vec3f, dist: f32, integral: vec4f, tau: f32) -> f32 {
  let angle = dot(dir, frame.sunDir);
  if (forestAir.canopyLight < 0.5 || angle <= ${MIN_SUN_COSINE} || tau <= ${MIN_LIT_TAU}) { return 0.0; }
  let lit = textureSampleLevel(canopySunlightTex, smpLinearClamp, uv, 0.0);
  let ends = ${ends};
  let complete = step(ends, vec4f(dist));
  var litTau = dot(lit, complete);
  if (dist < ends.w) {
    // A trunk can cut through a band. Count only the light that could not
    // have come from the air behind its surface.
    let band = u32(dot(complete, vec4f(1.0)));
    let behindSurface = max(0.0, groveAirRayTau(integral, ends[band]) - tau);
    litTau += max(0.0, lit[band] - behindSurface);
  }
  litTau = min(litTau, tau);
  // Fade short gaps into the diffuse skylight. Long sunlit paths through
  // the local mist have enough optical depth to form a distinct shaft.
  let opacity = (1.0 - exp(-litTau)) * smoothstep(${MIN_LIT_TAU}, 0.032, litTau);
  return 0.72 * opacity * smoothstep(${MIN_SUN_COSINE}, 0.90, angle);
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
      stepsPerRay: this.enabled.value ? STEPS_PER_BAND * BAND_ENDS.length : 0, // upper bound inside the mist
    };
  }
}
