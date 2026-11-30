import type { ScaleEncounterPreparedLandBiome } from './types'

const ESTUARY_BANK = {
  assets: {
    groundAlbedoSourceUrl: new URL(
      '../../assets/environments/surface-land-albedo-1024.webp',
      import.meta.url,
    ).href,
    groundPhysicalWidthMeters: 2,
    panoramaLowSourceUrl: new URL(
      '../../assets/environments/panorama-air-cretaceous-2048.webp',
      import.meta.url,
    ).href,
    panoramaLowWidth: 2048,
    panoramaSourceUrl: new URL(
      '../../assets/environments/panorama-air-cretaceous-4096.webp',
      import.meta.url,
    ).href,
    panoramaWidth: 4096,
    panoramaYawRadians: -Math.PI / 2,
    scannedPropProfile: 'river-margin',
  },
  atmosphere: {
    exposure: 1.06,
    fogFarMeters: 345,
    fogNearMeters: 105,
    hemisphereGround: '#aaa298',
    hemisphereIntensity: 2.75,
    hemisphereSky: '#c8dde8',
    sunIntensity: 1.65,
    sunPosition: [-45, 93, 78],
  },
  ecology: {
    calamites: 0,
    distantLandforms: 0,
    ferns: 60,
    gravel: 98,
    lycopsids: 0,
    riparianPlants: 16,
    shrubs: 40,
    treeFerns: 0,
  },
  palette: {
    fog: '#aabbbe',
    groundDark: '#8c8b7e',
    groundLight: '#cec9b4',
    groundMid: '#ada999',
    horizon: '#cbdce1',
    skyTop: '#83aebf',
    sun: '#f2ecdb',
    water: '#6e9496',
  },
  profile: 'cretaceous-estuary-bank',
  revision: 'dry-terrace-and-wide-estuary',
  scientificBasis: ['https://pmc.ncbi.nlm.nih.gov/articles/PMC12018936/'],
  seed: 0xe57a7,
  themeId: 'estuary-bank',
} as const satisfies ScaleEncounterPreparedLandBiome

export default ESTUARY_BANK
