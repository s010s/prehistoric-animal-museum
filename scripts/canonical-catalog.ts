import { readComparisonAdditionTracks } from './comparison-audio-manifests'
import type { CreditEntry } from '../src/content/types'
import type { Plugin } from 'vite'
import { tsImport } from 'tsx/esm/api'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadAnimalDefinitions } from './content-data'
import { buildCreditEntries, renderThirdPartyNotices } from './credits'
import { releaseCandidateAnimalIds } from '../src/content/release-candidate'
import { mainCollection } from '../src/content/collections/main'

type ModelCredit = Pick<CreditEntry, 'id' | 'attribution' | 'licenseName' | 'licenseUrl' | 'sourceTitle' | 'sourceUrl'>

export async function canonicalAnimalCatalog(mode: string): Promise<{
  plugin: Plugin
  notices?: string
}> {
  const candidate = mode === 'release-candidate' ||
    ((mode === 'model-still' || mode === 'test') && process.env.MUSEUM_RELEASE_CANDIDATE === '1')
  const allowed = new Set<string>(releaseCandidateAnimalIds)
  const packages = (await loadAnimalDefinitions(mainCollection.animalIds, moduleUrl => tsImport(moduleUrl, { parentURL: import.meta.url }))).filter(({ definition }) =>
    definition.status === 'published' || (candidate && allowed.has(definition.id)),
  )
  if (candidate && (process.env.MUSEUM_RELEASE_CANDIDATE !== '1' ||
      packages.length !== mainCollection.animalIds.length ||
      ![...allowed].every(id => packages.some(p => p.definition.id === id && p.definition.status === 'draft')))) {
    throw new Error('The selected candidate collection must include every declared canonical draft.')
  }
  const selectedIds = new Set(packages.map(p => p.definition.id))
  const readJson = (file: string) => JSON.parse(readFileSync(resolve('src/scale-encounter', file), 'utf8')) as Record<string, unknown>
  const select = (record: Record<string, unknown>) => Object.fromEntries(Object.entries(record).filter(([key]) => selectedIds.has(key)))
  const metadata = select(readJson('canonical-comparison-metadata.json'))
  const contacts = select(readJson('canonical-idle-contacts.json'))
  const footprints = select(readJson('canonical-motion-footprints.json'))
  const audio = readComparisonAdditionTracks().filter(track => selectedIds.has(track.animalId))
  const previewId = '\0virtual:canonical-model-previews'
  const previews = packages.flatMap(({ definition }) => readdirSync(resolve('src/content/animals', definition.id, 'images'), { withFileTypes: true }).filter(f => f.isFile() && /^preview-.*\.webp$/.test(f.name)).map(f => ({id:definition.id,file:f.name})))
  const extensionId = '\0virtual:canonical-comparison-extension'
  const id = '\0virtual:canonical-animal-catalog'
  const runtimeId = '\0virtual:canonical-runtime-animal-catalog'
  const contactsId = '\0virtual:canonical-comparison-contacts'
  const contactModulePrefix = 'virtual:canonical-idle-contacts/'
  const idsModule = '\0virtual:canonical-comparison-ids'
  const creditsId = '\0virtual:canonical-model-credits'
  return {
    ...(candidate ? { notices: renderThirdPartyNotices(packages, true) } : {}),
    plugin: {
      name: 'canonical-animal-catalog',
      resolveId(source) {
        if (source === 'virtual:canonical-animal-catalog') return id
        if (source === 'virtual:canonical-runtime-animal-catalog') return runtimeId
        if (source === 'virtual:canonical-comparison-extension') return extensionId
        if (source === 'virtual:canonical-model-previews') return previewId
        if (source === 'virtual:canonical-comparison-contacts') return contactsId
        if (source.startsWith(contactModulePrefix) && Object.hasOwn(contacts, source.slice(contactModulePrefix.length))) return '\0' + source
        if (source === 'virtual:canonical-comparison-ids') return idsModule
        if (source === 'virtual:canonical-model-credits') return creditsId
      },
      load(source) {
        if (source === runtimeId) {
          const byId = new Map(packages.map(({ definition }) => [definition.id, definition]))
          const imports: string[] = []
          const entries = mainCollection.animalIds.map((animalId, index) => {
            const definition = byId.get(animalId)
            if (!definition) throw new Error(`Missing runtime animal: ${animalId}`)
            const model = definition.provenance.find(record => record.assetPath === 'model/model.glb')
            if (!model) throw new Error(`Missing runtime model provenance: ${animalId}`)
            const asset = (name: string, path: string) => {
              const binding = `${name}${index}`
              imports.push(`import ${binding} from ${JSON.stringify(`/src/content/animals/${animalId}/${path}?url`)}`)
              return binding
            }
            const modelUrl = asset('model', 'model/model.glb')
            const poster = asset('poster', 'images/poster.webp')
            const posterPortrait = asset('posterPortrait', 'images/poster-portrait.webp')
            const thumbnail = asset('thumbnail', 'images/thumbnail.webp')
            const landscape = asset('landscape', 'backgrounds/landscape.webp')
            const portrait = asset('portrait', 'backgrounds/portrait.webp')
            const narration = (['zh-CN', 'en'] as const).map(locale => {
              const plan = definition.narration[locale]
              if (!plan || plan.status !== 'ready') throw new Error(`Missing runtime narration: ${animalId}/${locale}`)
              const url = asset(locale === 'en' ? 'narrationEn' : 'narrationZh', `audio/narration.${locale}.mp3`)
              return `${JSON.stringify(locale)}:{...${JSON.stringify(plan)},url:${url}}`
            })
            // Pick fields before serializing. Importing animal.ts here would
            // pull complete authoring provenance back into the browser graph.
            const runtime = {
              id: definition.id,
              status: definition.status,
              kind: definition.kind,
              habitat: definition.habitat,
              atmosphere: definition.atmosphere,
              presentation: definition.presentation,
              animation: definition.animation,
              content: definition.content,
              ...(definition.status === 'draft' ? { draftNotes: definition.draftNotes } : {}),
            }
            return `{...${JSON.stringify(runtime)},assets:{model:${modelUrl},modelBytes:${model.runtime.bytes},poster:${poster},posterPortrait:${posterPortrait},thumbnail:${thumbnail},backgrounds:{landscape:${landscape},portrait:${portrait}},narration:{${narration.join(',')}}}}`
          })
          return `${imports.join('\n')}\nexport const mainAnimals=[${entries.join(',')}]`
        }
        if (source === previewId) {
          return previews.map((p, i) => `import preview${i} from '/src/content/animals/${p.id}/images/${p.file}?url'`).join('\n') + `\nexport const modelPreviewModules={${previews.map((p, i) => `${JSON.stringify(`../content/animals/${p.id}/images/${p.file}`)}:preview${i}`).join(',')}}`
        }
        if (source.startsWith('\0' + contactModulePrefix)) {
          const animalId = source.slice(contactModulePrefix.length + 1)
          return `export default ${JSON.stringify(contacts[animalId])}`
        }
        if (source === idsModule) return `export const animalIds=${JSON.stringify(Object.keys(metadata))}`
        if (source === extensionId) {
          const imports = audio.map((t, i) => `import audio${i} from '/src/scale-encounter/audio/${t.file}?url'`)
          const rows: Record<string, Record<string, Record<string, string>>> = {}
          audio.forEach((t, i) => {
            const localized = rows[t.animalId] ??= {}
            const phases = localized[t.locale] ??= {}
            phases[t.phase] = `{url:audio${i},script:${JSON.stringify(t.script)},sha256:${JSON.stringify(t.sha256)},durationMs:${t.durationMs}}`
          })
          const audioObject = Object.entries(rows).map(([id, locales]) => `${JSON.stringify(id)}:{${Object.entries(locales).map(([locale, phases]) => `${JSON.stringify(locale)}:{${Object.entries(phases).map(([phase, value]) => `${JSON.stringify(phase)}:${value}`).join(',')}}`).join(',')}}`).join(',')
          return `${imports.join('\n')}\nexport const comparisonMetadata=${JSON.stringify(metadata)};export const comparisonAudio={${audioObject}}`
        }
        if (source === contactsId) {
          const contactLoaders = Object.keys(contacts).map(id =>
            `${JSON.stringify(id)}:()=>import(${JSON.stringify(contactModulePrefix + id)}).then(module=>module.default)`,
          )
          return `export const idleContactLoaders={${contactLoaders.join(',')}};export const motionFootprints=${JSON.stringify(footprints)}`
        }
        if (source === creditsId) {
          const modelCredits: Record<string, ModelCredit[]> = {}
          for (const credit of buildCreditEntries(packages, candidate)) {
            if (credit.assetKind !== 'model') continue
            const { id, attribution, licenseName, licenseUrl, sourceTitle, sourceUrl } = credit
            const entries = modelCredits[credit.animalId] ??= []
            entries.push({ id, attribution, licenseName, licenseUrl, sourceTitle, ...(sourceUrl === undefined ? {} : { sourceUrl }) })
          }
          return `export const modelCredits=${JSON.stringify(modelCredits)}`
        }
        if (source !== id) return
        const imports = packages.map(({ definition }, i) =>
          `import * as animal${i} from '/src/content/animals/${definition.id}/animal.ts'`,
        )
        const entries = packages.map(({ definition }, i) =>
          `${JSON.stringify(`./animals/${definition.id}/animal.ts`)}:animal${i}`,
        )
        return `${imports.join('\n')}\nexport const animalModules={${entries.join(',')}}`
      },
    },
  }
}
