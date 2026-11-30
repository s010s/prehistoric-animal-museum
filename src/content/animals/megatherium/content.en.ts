import type { AnimalContentEn } from '../../types'

export const en = {
  "name": "Megatherium",
  "classificationLabel": "Giant ground sloth",
  "visibleFeature": "Its thick tail meets the ground, and its front feet have curved claws.",
  "narration": {
    "sentences": [
      "A giant ground sloth could rise up and brace itself with its tail.",
      "That left its front claws free to reach for branches and leaves."
    ],
    "pronunciation": [
      {
        "text": "Megatherium",
        "reading": "meg-uh-THEER-ee-um"
      }
    ]
  },
  "facts": {
    "period": "Late Pleistocene",
    "discoveryRegions": [
      "South America"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 5.2,
      "maxMeters": 5.2
    },
    "diet": "herbivore"
  },
  "parentClassificationNote": "Megatherium is known from South America. Its pelvis, large hind limbs and thick tail could support its weight in a raised posture. The details of how it reached for food are reconstructed from its skeleton.",
  "sources": [
    {
      "title": "Spanish National Museum of Natural Sciences specimen and dimensions",
      "url": "https://mncn.bmtest.es/es/comunicacion/blog/el-perezoso-gigante-que-fascino-al-mundo",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Bargo on cranial mechanics and diet",
      "url": "https://www.app.pan.pl/archive/published/app46/app46-173.pdf",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "CONICET excavation and dating",
      "url": "https://www.conicet.gov.ar/un-mosasaurio-y-un-megaterio-se-presentaran-en-el-202-aniversario-del-macn/",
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
