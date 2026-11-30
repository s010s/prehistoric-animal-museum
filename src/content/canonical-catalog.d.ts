/* eslint-disable @typescript-eslint/consistent-type-imports --
 * Ambient virtual modules cannot use a normal relative type import without
 * turning this declaration into an invalid module augmentation.
 */
declare module 'virtual:canonical-animal-catalog' {
  export const animalModules: Readonly<Record<string, import('./types').AnimalModule>>
}

declare module 'virtual:canonical-runtime-animal-catalog' {
  export const mainAnimals: readonly (
    import('./types').RuntimePublishedAnimalPackage |
    import('./types').RuntimeReleaseCandidateAnimalPackage
  )[]
}

declare module 'virtual:canonical-model-previews' {
  export const modelPreviewModules: Readonly<Record<string, string>>
}

declare module 'virtual:canonical-model-credits' {
  type ModelCredit = Pick<import('./types').CreditEntry, 'id' | 'attribution' | 'licenseName' | 'licenseUrl' | 'sourceTitle' | 'sourceUrl'>
  export const modelCredits: Readonly<Record<string, readonly ModelCredit[]>>
}

declare module 'virtual:canonical-comparison-ids' {
  export const animalIds: readonly string[]
}
