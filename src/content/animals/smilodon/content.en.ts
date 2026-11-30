import type { AnimalContentEn } from '../../types'

export const en = {
  "name": "Smilodon",
  "classificationLabel": "Large sabre-toothed cat",
  "visibleFeature": "Two long, flat upper canine teeth hang beside its mouth.",
  "narration": {
    "sentences": [
      "The first thing you might notice about Smilodon is its pair of long teeth.",
      "Look a little lower and see how thick its front legs are."
    ],
    "pronunciation": [
      {
        "text": "Smilodon",
        "reading": "SMY-loh-don"
      }
    ]
  },
  "facts": {
    "period": "Pleistocene",
    "discoveryRegions": [
      "Brazil, Uruguay and other parts of South America"
    ],
    "size": {
      "kind": "unknown",
      "note": "The exhibit uses an illustrative large individual about two metres long."
    },
    "diet": "carnivore"
  },
  "parentClassificationNote": "This exhibit uses the South American species Smilodon populator as its reference. The long teeth are upper canines. The displayed length is a representative reconstruction and varied among individuals.",
  "sources": [
    {
      "title": "Manzuetti and colleagues on the Uruguayan skull",
      "url": "https://www.mna.gub.uy/innovaportal/file/125214/1/2020-manzuetti-et-al.-2020.pdf",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Christiansen and Harris on body size",
      "url": "https://doi.org/10.1002/jmor.10384",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Bocherens and colleagues on bone collagen and diet",
      "url": "https://www.sciencedirect.com/science/article/pii/S0031018216000912",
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
