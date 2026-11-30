import type { AnimalContentEn } from '../../types'

export const en = {
  "name": "Oviraptor",
  "classificationLabel": "Short-beaked oviraptorid",
  "visibleFeature": "Its short beak has no teeth, and feathers hang along the forearms.",
  "narration": {
    "sentences": [
      "Oviraptor had a short beak and feathered arms.",
      "Its fossil was found beside a nest that it may have been looking after."
    ],
    "pronunciation": [
      {
        "text": "Oviraptor",
        "reading": "oh-vee-RAP-tor"
      }
    ]
  },
  "facts": {
    "period": "Late Cretaceous",
    "discoveryRegions": [
      "Gobi Desert, Mongolia"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 1.8,
      "maxMeters": 1.8
    },
    "diet": "unknown"
  },
  "parentClassificationNote": "The name Oviraptor reflects an early guess about the nest beside the first skeleton. Later fossil eggs held embryos of closely related animals. The original Oviraptor may have been tending its own nest. Its diet remains uncertain.",
  "sources": [
    {
      "title": "American Museum of Natural History exhibit card",
      "url": "https://www.amnh.org/explore/ology/ology-cards/019-oviraptor-philoceratops",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Norell and colleagues on an embryo and nest",
      "url": "https://pubmed.ncbi.nlm.nih.gov/17730398/",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Osmólska on new skull evidence",
      "url": "https://www.nature.com/articles/262683a0",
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
