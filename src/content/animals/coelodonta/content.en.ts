import type { AnimalContentEn } from '../../types'

export const en = {
  "name": "Woolly rhinoceros",
  "classificationLabel": "Shaggy Ice Age rhinoceros",
  "visibleFeature": "Shaggy hair covers its back, and two horns sit above the nose.",
  "narration": {
    "sentences": [
      "Woolly rhinoceroses lived in cold grasslands and wore thick, shaggy coats.",
      "They had two horns above the nose, with the longer one at the front."
    ],
    "pronunciation": [
      {
        "text": "Woolly rhinoceros",
        "reading": "WOOL-ee rye-NOSS-er-us"
      }
    ]
  },
  "facts": {
    "period": "Pleistocene",
    "discoveryRegions": [
      "Europe and northern Asia"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 3.6,
      "maxMeters": 3.6
    },
    "diet": "herbivore"
  },
  "parentClassificationNote": "Cold-region specimens preserve skin and hair from woolly rhinoceroses. One well-studied Siberian animal had eaten grasses and other low plants. The mixture would have varied across its range.",
  "sources": [
    {
      "title": "Boeskorov and colleagues on a frozen carcass and its stomach contents",
      "url": "https://www.sciencedirect.com/science/article/pii/S0277379111000680",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Morphology of woolly rhinoceros horns from permafrost",
      "url": "https://doi.org/10.1111/jzo.70064",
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
