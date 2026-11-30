import type { AnimalContentEn } from '../../types'

export const en = {
  "name": "Protoceratops",
  "classificationLabel": "Frilled ceratopsian dinosaur",
  "visibleFeature": "A broad bony frill rises behind the short beak.",
  "narration": {
    "sentences": [
      "Protoceratops had a pointed beak and a broad frill behind its head.",
      "Follow the edge of the frill from the side all the way to the top."
    ],
    "pronunciation": [
      {
        "text": "Protoceratops",
        "reading": "PROH-toh-SEH-ruh-tops"
      }
    ]
  },
  "facts": {
    "period": "Late Cretaceous",
    "discoveryRegions": [
      "Gobi Desert, Mongolia, and Inner Mongolia, China"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 1.8,
      "maxMeters": 1.8
    },
    "diet": "herbivore"
  },
  "parentClassificationNote": "Protoceratops fossils are known from Mongolia and Inner Mongolia. Studies of skulls from different growth stages found that the frill changed as the animal grew. It may also have served as a display.",
  "sources": [
    {
      "title": "Natural History Museum exhibit card",
      "url": "https://www.nhm.ac.uk/discover/dino-directory/Protoceratops.html",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Carnegie Museum of Natural History collection",
      "url": "https://carnegiemnh.org/protoceratops-andrewsi/",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Knapp and colleagues on frill growth in 33 specimens",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7893235/",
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
