import type {
  ReadyNarrationPlan,
  Locale,
  ReleaseCandidateAnimalPackage,
  PublishedAnimalDefinition,
} from './types'

export interface PublishedAnimalAssetUrls {
  readonly backgroundLandscape: string
  readonly backgroundPortrait: string
  readonly model: string
  readonly narration: {
    readonly 'zh-CN': string
    readonly en: string
  }
  readonly poster: string
  readonly posterPortrait: string
  readonly thumbnail: string
}

function localizedAudio<Language extends Locale, Plan extends ReadyNarrationPlan<Language>>(
  plan: Plan,
  url: string,
): Plan & { readonly url: string } {
  return { ...plan, url }
}

export function createRuntimeAnimal<Definition extends PublishedAnimalDefinition | Omit<ReleaseCandidateAnimalPackage, 'assets'>>(
  definition: Definition,
  urls: PublishedAnimalAssetUrls,
) {
  const modelRecord = definition.provenance.find(
    (record) => record.assetPath === 'model/model.glb',
  )
  if (!modelRecord) {
    throw new Error(`动物 “${definition.id}” 缺少模型来源记录。`)
  }

  return {
    ...definition,
    assets: {
      model: urls.model,
      modelBytes: modelRecord.runtime.bytes,
      poster: urls.poster,
      posterPortrait: urls.posterPortrait,
      thumbnail: urls.thumbnail,
      backgrounds: {
        landscape: urls.backgroundLandscape,
        portrait: urls.backgroundPortrait,
      },
      narration: {
        'zh-CN': localizedAudio<'zh-CN', Definition['narration']['zh-CN']>(definition.narration['zh-CN'], urls.narration['zh-CN']),
        en: localizedAudio<'en', Definition['narration']['en']>(definition.narration.en, urls.narration.en),
      },
    },
  }
}
