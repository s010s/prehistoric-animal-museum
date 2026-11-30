import type { AnimalContentEn } from '../../types'

export const en = {
  "name": "Liopleurodon",
  "classificationLabel": "Short-necked marine pliosaur",
  "visibleFeature": "A short neck joins its large head to a body with four flippers.",
  "narration": {
    "sentences": [
      "Liopleurodon had a large head on a short neck.",
      "Count its flippers if you can. Two are at the front, and two more are behind them."
    ],
    "pronunciation": [
      {
        "text": "Liopleurodon",
        "reading": "ly-oh-PLOOR-oh-don"
      }
    ]
  },
  "facts": {
    "period": "Middle Jurassic",
    "discoveryRegions": [
      "Britain and western France"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 6.5,
      "maxMeters": 6.5
    },
    "diet": "carnivore"
  },
  "parentClassificationNote": "Liopleurodon was a short-necked pliosaur known from Britain and western France. Its display length is based on a representative skull. The flipper movement is an interpretation informed by swimming studies of plesiosaurs.",
  "sources": [
    {
      "title": "Noè and colleagues on the Peterborough specimen and body length",
      "url": "https://eprints.gla.ac.uk/55067/",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "New French fossil material",
      "url": "https://palaeo-electronica.org/content/2024/5257-jurassic-liopleurodon-of-france",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "A reassessment of body length",
      "url": "https://doi.org/10.1080/02724634.2026.2691149",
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
