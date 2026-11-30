import type { AnimalContentEn } from '../../types'

export const en = {
  "name": "Iguanodon",
  "classificationLabel": "Large plant-eating ornithopod",
  "visibleFeature": "There is a short thumb spike on the inside of each hand.",
  "narration": {
    "sentences": [
      "Start with Iguanodon's front feet. Each hand has a pointed thumb spike.",
      "Its beak could nip off pieces of plants."
    ],
    "pronunciation": [
      {
        "text": "Iguanodon",
        "reading": "ih-GWAH-noh-don"
      }
    ]
  },
  "facts": {
    "period": "Early Cretaceous",
    "discoveryRegions": [
      "Belgium, Britain, Spain and other parts of Europe"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 10.0,
      "maxMeters": 10.0
    },
    "diet": "herbivore"
  },
  "parentClassificationNote": "The Bernissart Iguanodon skeletons in Belgium preserve the shape of the hands. Each pointed thumb was separate from the weight-bearing fingers, and scientists are still studying what it was used for.",
  "sources": [
    {
      "title": "Royal Belgian Institute of Natural Sciences specimen IRSNB R51",
      "url": "https://collections.naturalsciences.be/ssh-paleontology/masterpieces/bernissart",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Bernissart Iguanodon skeletons and thumb spikes",
      "url": "https://www.naturalsciences.be/en/discover-join/discover/the-bernissart-iguanodons-at-a-glance",
      "accessedOn": "2026-11-28"
    }
  ],
  "editorial": {
    "uncertaintyNotes": [
      "Size and motion are evidence-informed exhibit reconstructions."
    ],
    "editedBy": "Museum draft",
    "reviewedBy": "Primary source cross-check",
    "reviewedOn": "2026-11-28"
  }
} as const satisfies AnimalContentEn
