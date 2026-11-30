import type { AnimalContentEn } from '../../types'

export const en = {
  "name": "Dunkleosteus",
  "classificationLabel": "Armoured placoderm fish",
  "visibleFeature": "Large bony plates fit around its head like a helmet.",
  "narration": {
    "sentences": [
      "Dunkleosteus wore bony plates around its head. Can you find the line where two plates meet?",
      "Look behind the armour. Both pairs of fins move as the tail sweeps from side to side."
    ],
    "pronunciation": [
      {
        "text": "Dunkleosteus",
        "reading": "dun-kul-OSS-tee-us"
      }
    ]
  },
  "facts": {
    "period": "Late Devonian",
    "discoveryRegions": [
      "Ohio, United States"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 3.4,
      "maxMeters": 3.4
    },
    "diet": "carnivore"
  },
  "parentClassificationNote": "The head armour is much better known from fossils than the rest of Dunkleosteus. The exhibit uses a recent length estimate based on the space between the eyes and gills. The tail is reconstructed from relatives and studies of swimming.",
  "sources": [
    {
      "title": "Engelman on body size estimates",
      "url": "https://www.mdpi.com/1424-2818/15/3/318",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "A reconstruction of Dunkleosteus",
      "url": "https://palaeo-electronica.org/content/2024/5307-dunkleosteus-reconstruction",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Ohio Geological Survey on adult anatomy",
      "url": "https://ohiodnr.gov/discover-and-learn/safety-conservation/about-ODNR/geologic-survey/educational-resources/dunkleosteus-fossil",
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
