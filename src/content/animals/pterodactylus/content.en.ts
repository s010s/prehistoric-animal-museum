import type { AnimalContentEn } from '../../types'

export const en = {
  "name": "Pterodactylus",
  "classificationLabel": "Small pterosaur",
  "visibleFeature": "Its front hands brace on the ground, with long wing fingers folded back.",
  "narration": {
    "sentences": [
      "Watch Pterodactylus crouch by the shore. As it lifts its head, both wing fingers ease outward.",
      "Each long wing finger supports a thin membrane."
    ],
    "pronunciation": [
      {
        "text": "Pterodactylus",
        "reading": "teh-roh-DAK-tih-lus"
      }
    ]
  },
  "facts": {
    "period": "Late Jurassic",
    "discoveryRegions": [
      "Solnhofen region, southern Germany"
    ],
    "size": {
      "kind": "wingspan",
      "minMeters": 1,
      "maxMeters": 1.1
    },
    "diet": "carnivore"
  },
  "parentClassificationNote": "Pterodactylus fossils come from Late Jurassic deposits in southern Germany. Larger animals spanned about a metre or more. This reconstruction shows its forehands bracing as the folded wing fingers ease outward. A German Pterodactylus fossil preserves parts of the flight membrane. A related specimen from the Solnhofen region also preserves folded wing fingers. These traces guide the reconstruction of the folded wing.",
  "sources": [
    {
      "title": "Bennett on the type specimen, new material and wingspan",
      "url": "https://link.springer.com/article/10.1007/s12542-012-0159-8",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Wellnhofer on the Vienna Pterodactylus specimen",
      "url": "https://verlag.nhm-wien.ac.at/pdfs/88A_149162_Wellnhofer.pdf",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Pittman and colleagues on Pterodactylus soft tissue and wing membrane",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8612209/",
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
