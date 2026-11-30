import type { Locale } from '../content/types'

export interface CanonicalIdleContactSamples {
  readonly modelSha256: string
  readonly clip: 'Idle'
  readonly duration: number
  readonly sampleRate: number
  readonly shadowFringeMeters?: number
  readonly meters: number
  readonly frames: readonly {
    readonly time: number
    readonly feet: readonly {
      readonly name: string
      readonly center: readonly number[]
      readonly width: number
      readonly depth: number
      readonly stance: boolean
    }[]
  }[]
}

export interface CanonicalComparisonMetadata {
  readonly names: Readonly<Record<Locale, string>>
  readonly measurements: Readonly<Record<Locale, string>>
  readonly habitat: 'land' | 'air' | 'water'
  readonly modelSha256: string
  readonly meters: number
  readonly modelYawRadians: number
  readonly environmentTheme?: 'glacier' | 'estuary-bank'
  readonly animalLightPreset?: 'ocean-contrast' | 'mammoth-fur' | 'ocean-gallery-match'
  /** Animated world-axis bounds in meters, relative to the calibrated first-frame center. */
  readonly swimmingBounds?: {
    readonly min: readonly [number, number, number]
    readonly max: readonly [number, number, number]
  }
  readonly galleryFrameTimes?: readonly number[]
  readonly measurement?: 'body-length' | 'wingspan' | 'shoulder-height' | 'standing-height'
  readonly measurementAxis?: 'x' | 'y' | 'z'
}

export interface CanonicalComparisonAudio {
  readonly url: string
  readonly script: string
  readonly sha256: string
  readonly durationMs: number
}

export interface CanonicalMotionFootprint {
  readonly modelSha256: string
  readonly clip: string
  readonly duration: number
  readonly sampleCount: number
  readonly points: readonly (readonly [number, number])[]
}
