// Declarative biome / landform microclimate registry.
// Decouples local fog, recommended time/weather, wind sheltering, wetness
// absorption, and future precipitation phase (rain/snow/dust) from core
// rendering passes so future island landform redesigns or new biomes only
// register climate descriptors here.
import { Vector3 } from '../vendor/tidewater/src/engine/index.js';

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

// Default global fallback used anywhere outside registered microclimate zones,
// or on newly authored terrain before regional descriptors are registered.
// Open coastal/general areas rely on global AirHaze (fogSigma = 0 avoids a
// redundant 8-step local shadow-march ellipsoid around every lowland camera).
export const DEFAULT_BIOME_CLIMATE = Object.freeze({
  id: 'island-default',
  label: '岛屿默认',
  recommendedTime: 9.4,
  recommendedWeather: 'partly',
  fogSigma: 0.0,
  fogTint: [1.0, 1.0, 0.98],
  wetnessAbsorption: 1.0,
  windShelter: 1.0,
  precipitationKind: 'auto-altitude', // 'rain' | 'snow' | 'dust' | 'auto-altitude'
  snowLineElevation: 620,
  dustHazeFactor: 0.0,
});

function diurnalCurve(kind, hour) {
  const h = ((hour % 24) + 24) % 24;
  if (kind === 'wetland') {
    if (h < 10 || h >= 21) return 1.24;
    if (h > 15.5) return 1.12;
    return 0.76;
  }
  if (kind === 'dry-upland') return h > 14.5 && h < 19.5 ? 1.15 : 0.84;
  if (kind === 'creek') return h < 10.5 || h >= 20 ? 1.15 : 0.78;
  if (kind === 'highland') return h < 9 || h >= 18.5 ? 1.18 : 0.92;
  if (kind === 'forest') return h < 10.5 ? 1.12 : h >= 19 ? 1.06 : 0.96;
  return 1.0;
}

export class BiomeClimateRegistry {
  constructor(defaults = DEFAULT_BIOME_CLIMATE, { landmarkTimes = {} } = {}) {
    this.defaults = { ...DEFAULT_BIOME_CLIMATE, ...defaults };
    this.landmarkTimes = { ...landmarkTimes };
    this.biomes = new Map();
    this._snowLineOverride = null;
    this._globalSnowLine = this.defaults.snowLineElevation;
    this._hasPersistentSnow = this.defaults.precipitationKind === 'snow' || !!this.defaults.persistentSnowLine;
    this._hits = [];
    this._queryResult = {
      id: this.defaults.id,
      label: this.defaults.label,
      weight: 0,
      fogCenter: new Vector3(),
      fogFollowsVisitor: false,
      fogRadius: new Vector3(400, 32, 400),
      fogSigma: this.defaults.fogSigma,
      fogTint: new Vector3(...this.defaults.fogTint),
      recommendedTime: this.defaults.recommendedTime,
      recommendedWeather: this.defaults.recommendedWeather,
      wetnessAbsorption: this.defaults.wetnessAbsorption,
      windShelter: this.defaults.windShelter,
      precipitationKind: this.defaults.precipitationKind,
      snowLineElevation: this.defaults.snowLineElevation,
      globalSnowLineElevation: this.defaults.snowLineElevation,
      persistentSnow: 0,
      snowFraction: 0,
      dustFraction: 0,
      aridityFactor: 0,
      elevation: 0,
      nearWater: false,
    };
  }

  _recomputeGlobalSnowLine() {
    if (Number.isFinite(this._snowLineOverride)) {
      this._globalSnowLine = this._snowLineOverride;
      this._hasPersistentSnow = true;
      return;
    }
    let lowest = this.defaults.snowLineElevation;
    let persistent = this.defaults.precipitationKind === 'snow' || !!this.defaults.persistentSnowLine;
    for (const b of this.biomes.values()) {
      if (b.precipitationKind === 'snow' || b.persistentSnowLine) persistent = true;
      if ((b.precipitationKind === 'auto-altitude' || b.precipitationKind === 'snow') && Number.isFinite(b.snowLineElevation)) {
        if (b.snowLineElevation < lowest) lowest = b.snowLineElevation;
      }
    }
    this._globalSnowLine = lowest;
    this._hasPersistentSnow = persistent;
  }

  // Optional global override (e.g. seasonal snowline shift or alpine landform test)
  setSnowLineElevation(metres) {
    this._snowLineOverride = Number.isFinite(metres) ? metres : null;
    this._recomputeGlobalSnowLine();
    return this;
  }

  recommendedTimeForLandmark(landmarkId) {
    if (!landmarkId) return null;
    const t = this.landmarkTimes[landmarkId];
    return Number.isFinite(t) ? t : null;
  }

  // Register or replace a declarative biome / landform microclimate descriptor.
  // A descriptor may supply either:
  //   - center: [x, y, z] | (terrainData) => [x, y, z] and radius: [rx, ry, rz]
  //   - and/or weightAt(x, y, z, ctx) -> 0..1 for arbitrary altitude/landform masks
  register(descriptor) {
    if (!descriptor?.id) throw Error('BiomeClimate descriptor requires an id');
    const entry = {
      ...this.defaults,
      ...descriptor,
      priority: Number.isFinite(descriptor.priority) ? descriptor.priority : 0,
      fogTint: Array.isArray(descriptor.fogTint) ? descriptor.fogTint.slice(0, 3) : this.defaults.fogTint.slice(0, 3),
      radius: Array.isArray(descriptor.radius) ? descriptor.radius.slice(0, 3) : [420, 36, 420],
    };
    this.biomes.set(entry.id, entry);
    this._recomputeGlobalSnowLine();
    return this;
  }

  unregister(id) {
    const deleted = this.biomes.delete(id);
    if (deleted) this._recomputeGlobalSnowLine();
    return deleted;
  }

  get(id) {
    return this.biomes.get(id) ?? null;
  }

  list() {
    return [...this.biomes.values()].map(b => ({
      id: b.id,
      label: b.label,
      recommendedTime: b.recommendedTime,
      recommendedWeather: b.recommendedWeather,
      precipitationKind: b.precipitationKind,
      snowLineElevation: b.snowLineElevation,
      wetnessAbsorption: b.wetnessAbsorption,
      windShelter: b.windShelter,
      dustHazeFactor: b.dustHazeFactor,
    }));
  }

  _resolveCenter(entry, terrainData) {
    if (entry._resolvedCenter && entry._resolvedTerrain === terrainData) return entry._resolvedCenter;
    let c;
    if (typeof entry.center === 'function') c = entry.center(terrainData);
    else if (Array.isArray(entry.center)) c = entry.center;
    else c = [0, terrainData ? terrainData.heightAt(0, 0) + 12 : 12, 0];
    const v = new Vector3(c[0], c[1], c[2]);
    if (terrainData) {
      entry._resolvedCenter = v;
      entry._resolvedTerrain = terrainData;
    }
    return v;
  }

  // Zero-GC per-frame query writing into `out` (defaults to internal scratch result).
  queryInto(out, x, y, z, { terrainData = null, waterQuery = null, hour = 9.4, landmarkId = null, visitTime = null } = {}) {
    const groundY = terrainData ? terrainData.heightAt(x, z) : y;
    const waterH = waterQuery?.height ? waterQuery.height(x, z) : -90;
    const nearWater = waterH > -80 && Math.abs(groundY - waterH) < 12;
    // Use actual landform elevation (not free-cam flight altitude) for biome snowline
    // so flying high over a lowland beach never turns coastal rain into alpine snow.
    const sampleElev = terrainData ? groundY : y;

    let best = null;
    let bestPriority = -Infinity;
    let bestScore = -1;
    let bestWeight = 0;
    let maxWeight = 0;
    let topPriority = -Infinity;
    let topPriorityWeight = 0;
    const hits = this._hits;
    let hitCount = 0;

    for (const entry of this.biomes.values()) {
      const r = entry.radius;
      let weight = 0;
      if (typeof entry.weightAt === 'function') {
        weight = clamp(entry.weightAt(x, y, z, { terrainData, waterQuery, groundY, waterH, nearWater }), 0, 1);
      } else {
        const center = this._resolveCenter(entry, terrainData);
        const dx = (x - center.x) / r[0];
        const dy = (y - center.y) / (r[1] * 2.5);
        const dz = (z - center.z) / r[2];
        const d2 = dx * dx + dy * dy + dz * dz;
        weight = Math.exp(-d2 * 0.65);
      }

      if (weight > maxWeight) maxWeight = weight;

      if (weight > 0.005) {
        let slot = hits[hitCount];
        if (!slot) slot = hits[hitCount] = { entry: null, weight: 0 };
        slot.entry = entry;
        slot.weight = weight;
        hitCount++;
        if (entry.priority > topPriority) {
          topPriority = entry.priority;
          topPriorityWeight = weight;
        } else if (entry.priority === topPriority) {
          topPriorityWeight += weight;
        }
      }

      // Only let a registered biome claim active ownership if the visitor is actually
      // within its influence envelope (or explicitly arriving at one of its landmarks nearby).
      const isLandmarkMatch = !!(landmarkId && entry.landmarks?.includes(landmarkId));
      const score = weight * (isLandmarkMatch ? 1.85 : 1.0);
      const eligible = weight >= 0.08 || (isLandmarkMatch && weight >= 0.005);
      if (eligible && (entry.priority > bestPriority || (entry.priority === bestPriority && score > bestScore))) {
        bestPriority = entry.priority;
        bestScore = score;
        best = entry;
        bestWeight = weight;
      }
    }

    const lowerScale = Math.max(0.0, 1.0 - Math.min(1.0, topPriorityWeight));
    let zoneWSum = 0;
    let wetSum = 0;
    let windSum = 0;
    let aridSum = 0;
    let snowSum = 0;
    let dustSum = 0;
    let snowLineSum = 0;

    for (let i = 0; i < hitCount; i++) {
      const { entry, weight: rawW } = hits[i];
      const weight = entry.priority < topPriority ? rawW * lowerScale : rawW;
      if (weight <= 1e-6) continue;
      zoneWSum += weight;
      wetSum += entry.wetnessAbsorption * weight;
      windSum += entry.windShelter * weight;
      aridSum += entry.dustHazeFactor * weight;
      const entryLine = Number.isFinite(this._snowLineOverride) ? this._snowLineOverride : entry.snowLineElevation;
      snowLineSum += entryLine * weight;

      let entrySnow = 0;
      if (entry.precipitationKind === 'snow') entrySnow = 1;
      else if (entry.precipitationKind === 'auto-altitude') {
        entrySnow = smoothstep(entryLine - 35, entryLine + 55, sampleElev);
      }
      const entryDust = entry.precipitationKind === 'dust' ? 1 : 0;
      snowSum += entrySnow * weight;
      dustSum += entryDust * weight;
    }

    // Fade the default climate anchor smoothly to 0 as a registered biome reaches full weight
    // so explicit biomes (e.g. arid desert or alpine snowfield with weight=1) are never diluted.
    const defaultAnchor = Math.max(0.0, 1.0 - Math.min(1.0, maxWeight));
    const defaultLine = Number.isFinite(this._snowLineOverride) ? this._snowLineOverride : this.defaults.snowLineElevation;
    const defaultSnow = this.defaults.precipitationKind === 'snow'
      ? 1
      : (this.defaults.precipitationKind === 'auto-altitude'
        ? smoothstep(defaultLine - 35, defaultLine + 55, sampleElev)
        : 0);
    const defaultDust = this.defaults.precipitationKind === 'dust' ? 1 : 0;

    const wSum = zoneWSum + defaultAnchor;
    const normW = wSum > 1e-6 ? wSum : 1;

    const active = best ?? this.defaults;
    const hasFixedCenter = !!(best && (best.center != null || typeof best.weightAt !== 'function'));
    const r = best ? best.radius : (Array.isArray(this.defaults.radius) ? this.defaults.radius : [420, 36, 420]);
    const timeFactor = typeof active.fogTimeCurve === 'function'
      ? active.fogTimeCurve(hour)
      : diurnalCurve(active.fogCurve ?? active.id, hour);

    const snowFraction = clamp((snowSum + defaultSnow * defaultAnchor) / normW, 0, 1);
    const dustFraction = clamp((dustSum + defaultDust * defaultAnchor) / normW, 0, 1);
    const rawAridity = clamp((aridSum + this.defaults.dustHazeFactor * defaultAnchor) / normW, 0, 1);
    const aridityFactor = Math.max(rawAridity, dustFraction);
    const localSnowLine = (snowLineSum + defaultLine * defaultAnchor) / normW;

    out.id = active.id;
    out.label = active.label;
    out.weight = best ? bestWeight : 0;
    if (hasFixedCenter) out.fogCenter.copy(this._resolveCenter(best, terrainData));
    else out.fogCenter.set(x, groundY + 12, z);
    out.fogFollowsVisitor = !hasFixedCenter;
    out.fogRadius.set(r[0], r[1], r[2]);
    out.fogSigma = active.fogSigma * timeFactor;
    out.fogTint.set(active.fogTint[0], active.fogTint[1], active.fogTint[2]);
    out.recommendedTime = Number.isFinite(visitTime)
      ? visitTime
      : (this.recommendedTimeForLandmark(landmarkId) ?? active.recommendedTime);
    out.recommendedWeather = active.recommendedWeather ?? this.defaults.recommendedWeather;
    out.wetnessAbsorption = clamp((wetSum + this.defaults.wetnessAbsorption * defaultAnchor) / normW, 0.05, 1.35);
    out.windShelter = clamp((windSum + this.defaults.windShelter * defaultAnchor) / normW, 0.35, 1.65);
    out.precipitationKind = active.precipitationKind;
    out.snowLineElevation = localSnowLine;
    out.globalSnowLineElevation = this._globalSnowLine;
    out.persistentSnow = this._hasPersistentSnow ? 1 : 0;
    out.snowFraction = snowFraction;
    out.dustFraction = dustFraction;
    out.aridityFactor = aridityFactor;
    out.elevation = groundY;
    out.nearWater = nearWater;
    return out;
  }

  // Public query returning an isolated snapshot (never mutated by subsequent frames).
  query(x, y, z, opts = {}) {
    const r = this.queryInto(this._queryResult, x, y, z, opts);
    return {
      ...r,
      fogCenter: r.fogCenter.clone(),
      fogRadius: r.fogRadius.clone(),
      fogTint: r.fogTint.clone(),
    };
  }
}

// Register the current island's microclimates as declarative data.
// Future landforms (alpine snowfields, canyons, volcanic basins, rainforests)
// simply call registry.register({...}) with their own climate profile.
export function createIslandClimateRegistry(terrainData) {
  const registry = new BiomeClimateRegistry(DEFAULT_BIOME_CLIMATE, {
    landmarkTimes: { coast: 10.7, 'rock-cove': 14.5, estuary: 15.5 },
  });
  const hAt = (x, z, offset) => [x, (terrainData ? terrainData.heightAt(x, z) : 0) + offset, z];

  registry.register({
    id: 'giant-forest',
    label: '古杉巨木林',
    center: hAt(1408, -2098, 12),
    radius: [135, 24, 130],
    fogSigma: 0.00088,
    fogTint: [1.05, 1.0, 0.9],
    fogCurve: 'forest',
    recommendedTime: 9.2,
    recommendedWeather: 'partly',
    wetnessAbsorption: 1.08,
    windShelter: 0.58,
    precipitationKind: 'rain',
    snowLineElevation: 720,
    dustHazeFactor: 0.0,
    landmarks: ['giant-forest', 'giant-root', 'giant-glade', 'giant-log', 'giant-heart', 'giant-avenue', 'giant-decomposition', 'giant-canopy', 'giant-extent'],
  });

  registry.register({
    id: 'wetland',
    label: '南部低地湿地',
    center: [5450, 7.5, 5950],
    radius: [540, 16, 500],
    fogSigma: 0.00074,
    fogTint: [0.95, 1.02, 1.06],
    fogCurve: 'wetland',
    recommendedTime: 8.1,
    recommendedWeather: 'partly',
    wetnessAbsorption: 1.18,
    windShelter: 0.72,
    precipitationKind: 'rain',
    snowLineElevation: 800,
    dustHazeFactor: 0.0,
    landmarks: ['wetland', 'wetland-runnels'],
  });

  registry.register({
    id: 'highland',
    label: '北部寒凉高地',
    center: hAt(3860, -4860, 28),
    radius: [640, 58, 640],
    fogSigma: 0.00046,
    fogTint: [0.88, 0.96, 1.08],
    fogCurve: 'highland',
    recommendedTime: 15.4,
    recommendedWeather: 'partly',
    wetnessAbsorption: 0.95,
    windShelter: 1.35,
    precipitationKind: 'auto-altitude',
    snowLineElevation: 615,
    dustHazeFactor: 0.0,
    landmarks: ['highland', 'highland-lake', 'tarn-moraine', 'review-highland-grid', 'review-highland-dry', 'review-highland-ground'],
  });

  registry.register({
    id: 'dry-upland',
    label: '背风旱谷',
    center: hAt(4960, 560, 24),
    radius: [520, 48, 520],
    fogSigma: 0.00042,
    fogTint: [1.12, 0.98, 0.8],
    fogCurve: 'dry-upland',
    recommendedTime: 16.3,
    recommendedWeather: 'partly',
    wetnessAbsorption: 0.58,
    windShelter: 1.15,
    precipitationKind: 'rain',
    snowLineElevation: 760,
    dustHazeFactor: 0.35,
    landmarks: ['dry-upland', 'dry-escarpment'],
  });

  registry.register({
    id: 'original-creek',
    label: '林间溪谷',
    center: hAt(-24, 0, 14),
    radius: [190, 28, 210],
    // Original creek valley relies on global AirHaze + ForestMotes (matches baseline e11f6f2
    // without adding an 8-step extra local haze shadow-march at the entrance viewpoint).
    fogSigma: 0.0,
    fogTint: [1.0, 1.01, 0.96],
    fogCurve: 'creek',
    recommendedTime: 9.4,
    recommendedWeather: 'partly',
    wetnessAbsorption: 1.06,
    windShelter: 0.82,
    precipitationKind: 'rain',
    snowLineElevation: 700,
    dustHazeFactor: 0.0,
    landmarks: ['entrance', 'pool', 'falls', 'ford', 'giant'],
  });

  registry.register({
    id: 'sample-creek',
    label: '西岸溪谷',
    center: hAt(-715, -290, 14),
    radius: [220, 28, 260],
    fogSigma: 0.0005,
    fogTint: [1.0, 1.01, 0.97],
    fogCurve: 'creek',
    recommendedTime: 9.4,
    recommendedWeather: 'partly',
    wetnessAbsorption: 1.05,
    windShelter: 0.85,
    precipitationKind: 'rain',
    snowLineElevation: 700,
    dustHazeFactor: 0.0,
    landmarks: ['sample-overview', 'sample-source', 'sample-mouth', 'sample-forest'],
  });

  return registry;
}
