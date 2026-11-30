import type { AnimalContentEn } from '../../types'

export const en = {
  "name": "Basilosaurus",
  "classificationLabel": "Long-bodied early whale",
  "visibleFeature": "A very long body ends in a broad horizontal tail.",
  "narration": {
    "sentences": [
      "Basilosaurus was an early whale with a very long body.",
      "Watch its tail rise and fall as the two front flippers turn."
    ],
    "pronunciation": [
      {
        "text": "Basilosaurus",
        "reading": "bah-sih-loh-SORE-us"
      }
    ]
  },
  "facts": {
    "period": "Late Eocene",
    "discoveryRegions": [
      "Fayum region, Egypt"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 16.0,
      "maxMeters": 16.0
    },
    "diet": "carnivore"
  },
  "parentClassificationNote": "Nearly complete Basilosaurus skeletons have been found in Egypt's Fayum region. This early whale moved through water with its tail. The fossils still preserve tiny hind limbs that could no longer support walking.",
  "sources": [
    {
      "title": "Adult skeleton WH-74 and its length",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4340796/",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Stomach contents of specimen WH 10001",
      "url": "https://doi.org/10.1371/journal.pone.0209021",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Gingerich and colleagues on the small hind legs and feet",
      "url": "https://pubmed.ncbi.nlm.nih.gov/17836967/",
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
