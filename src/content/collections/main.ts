import type { AnimalCollection } from '../types'

export const mainCollection = {
  id: 'main',
  animalIds: [
    'stegosaurus',
    'pteranodon',
    'smilodon',
    'pachycephalosaurus',
    'ankylosaurus',
    'regaliceratops',
    'archelon',
    'ichthyosaur',
    'opabinia',
    'tyrannosaurus-rex',
    'velociraptor',
    'rhamphorhynchus',
    'anurognathus',
    'hallucigenia',
    'megatherium',
    'triceratops',
    'apatosaurus',
    'livyatan',
    'pterodactylus',
    'sarcosuchus',
    'plesiosaurus',
    'gigantoraptor',
    'liopleurodon',
    'parasaurolophus',
    'tupandactylus',
    'therizinosaurus',
    'protoceratops',
    'mammoth',
    'gallimimus',
    'megalodon',
    'coelodonta',
    'tullimonstrum',
    'phorusrhacos',
    'maiasaura',
    'dunkleosteus',
    'sauropelta',
    'allosaurus-pandras',
    'meganeura',
    'brachiosaurus',
    'sordes',
    'dilophosaurus',
    'dimetrodon',
    'microraptor',
    'mosasaurus',
    'spinosaurus',
    'quetzalcoatlus',
    'deinosuchus',
    'xiphactinus',
    'lystrosaurus',
    'baryonyx',
    'oviraptor',
    'ammonite',
    'dallasaurus',
    'archaeopteryx',
    'basilosaurus',
    'carnotaurus',
    'styxosaurus',
    'anomalocaris',
    'iguanodon',
    'dakosaurus',
  ],
  defaultAnimalId: 'stegosaurus',
  loop: true,
} satisfies AnimalCollection

export function wrapCollectionIndex(index: number, length: number): number {
  if (!Number.isInteger(index)) {
    throw new Error('集合索引必须是整数。')
  }
  if (!Number.isInteger(length) || length < 1) {
    throw new Error('集合必须至少包含一个动物。')
  }

  return ((index % length) + length) % length
}

export function stepCollection(
  collection: AnimalCollection,
  currentAnimalId: string,
  offset: number,
): string {
  if (!Number.isInteger(offset)) {
    throw new Error('集合移动量必须是整数。')
  }

  const currentIndex = collection.animalIds.indexOf(currentAnimalId)
  if (currentIndex === -1) {
    throw new Error(`动物 “${currentAnimalId}” 不在集合 “${collection.id}” 中。`)
  }

  const requestedIndex = currentIndex + offset
  const nextIndex = collection.loop
    ? wrapCollectionIndex(requestedIndex, collection.animalIds.length)
    : Math.max(0, Math.min(requestedIndex, collection.animalIds.length - 1))

  const nextAnimalId = collection.animalIds[nextIndex]
  if (!nextAnimalId) {
    throw new Error(`集合 “${collection.id}” 无法解析索引 ${nextIndex}。`)
  }

  return nextAnimalId
}

export function previousAnimalId(
  collection: AnimalCollection,
  currentAnimalId: string,
): string {
  return stepCollection(collection, currentAnimalId, -1)
}

export function nextAnimalId(
  collection: AnimalCollection,
  currentAnimalId: string,
): string {
  return stepCollection(collection, currentAnimalId, 1)
}
