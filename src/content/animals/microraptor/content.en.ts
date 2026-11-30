import type { AnimalContentEn } from '../../types'

export const en = {
  "name": "Microraptor",
  "classificationLabel": "Small dinosaur with feathers on all four limbs",
  "visibleFeature": "Long feathers grew on its arms and its hind legs.",
  "narration": {
    "sentences": [
      "When Microraptor spreads both arms, its long feathers open like fans.",
      "Look at its legs. They have rows of long feathers too."
    ],
    "pronunciation": [
      {
        "text": "Microraptor",
        "reading": "MY-kroh-rap-tor"
      }
    ]
  },
  "facts": {
    "period": "Early Cretaceous",
    "discoveryRegions": [
      "Liaoning, China"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 0.77,
      "maxMeters": 0.77
    },
    "diet": "carnivore"
  },
  "parentClassificationNote": "Microraptor fossils preserve long feathers on both pairs of limbs and the tail. The feather structures of one specimen support a dark iridescent colour. Scientists are still examining how the four feathered limbs worked in flight.",
  "sources": [
    {
      "title": "Xu and colleagues on the type specimen and its dimensions",
      "url": "https://ivpp.cas.cn/sourcedb/zw/rck/yszj/202311/P020140314367149152462.pdf",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Li and colleagues on iridescent feathers",
      "url": "https://pubmed.ncbi.nlm.nih.gov/22403389/",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Xing and colleagues on fish remains in a Microraptor",
      "url": "https://doi.org/10.1111/evo.12119",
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
