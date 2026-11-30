import type { AnimalContentEn } from '../../types'

export const en = {
  "name": "Deinosuchus",
  "classificationLabel": "Giant semiaquatic crocodyliform",
  "visibleFeature": "All four feet brace on the bank. Rows of bony plates cover its back.",
  "narration": {
    "sentences": [
      "Deinosuchus rests low on the bank. Watch it lift its head a little.",
      "Rows of bony plates run along its back towards the tail."
    ],
    "pronunciation": [
      {
        "text": "Deinosuchus",
        "reading": "die-noh-SOO-kus"
      }
    ]
  },
  "facts": {
    "period": "Late Cretaceous",
    "discoveryRegions": [
      "North America"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 7.7,
      "maxMeters": 7.7
    },
    "diet": "carnivore"
  },
  "parentClassificationNote": "Deinosuchus was a large crocodyliform that lived near water in North America. This exhibit uses a recent skull-based estimate of about 7.7 metres for a western individual. Other specimens and methods give different lengths.",
  "sources": [
    {
      "title": "Walter and colleagues on head width and evolutionary relationships",
      "url": "https://www.nature.com/articles/s42003-025-07653-4.pdf",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Cossette and Brochu on classification and specimens",
      "url": "https://doi.org/10.1080/02724634.2020.1767638",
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
