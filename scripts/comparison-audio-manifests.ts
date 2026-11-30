import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

interface ComparisonTrack {
  readonly animalId: string
  readonly locale: string
  readonly phase: string
  readonly file: string
  readonly script: string
  readonly sha256: string
  readonly durationMs: number
}

/** Read each batch in its own provenance and listening-review context. */
export function readComparisonAdditionTracks(): ComparisonTrack[] {
  const audioRoot = resolve('src/scale-encounter/audio')
  return ['additions-manifest.json', 'museum-additions/manifest.json'].flatMap(name => {
    const manifest = JSON.parse(readFileSync(resolve(audioRoot, name), 'utf8')) as { tracks: ComparisonTrack[] }
    return manifest.tracks
  })
}
