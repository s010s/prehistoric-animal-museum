import type { AnimalContentEn } from '../../types'

export const en = {
  "name": "Brachiosaurus",
  "classificationLabel": "High-shouldered sauropod",
  "visibleFeature": "Its shoulders sit high, with a long neck rising from the front.",
  "narration": {
    "sentences": [
      "Brachiosaurus had long front legs that held its shoulders high.",
      "Follow the line of its back and see where that long neck begins."
    ],
    "pronunciation": [
      {
        "text": "Brachiosaurus",
        "reading": "brack-ee-oh-SORE-us"
      }
    ]
  },
  "facts": {
    "period": "Late Jurassic",
    "discoveryRegions": [
      "Colorado, United States"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 21.0,
      "maxMeters": 21.0
    },
    "diet": "herbivore"
  },
  "parentClassificationNote": "Brachiosaurus was named for an unusually long upper arm bone. Its Colorado type specimen preserves parts of the limbs and trunk. Its complete neck and head are reconstructed with help from related fossils.",
  "sources": [
    {
      "title": "Taylor on the type specimen and Giraffatitan",
      "url": "https://doi.org/10.1671/039.029.0309",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "D’Emic and Carrano on Morrison Formation specimens and age",
      "url": "https://doi.org/10.1002/ar.24198",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Body size estimates",
      "url": "https://assets.press.princeton.edu/releases/m10851.pdf",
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
