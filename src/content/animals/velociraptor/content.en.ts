import type { AnimalContentEn } from '../../types'

export const en = {
  "name": "Velociraptor",
  "classificationLabel": "Dromaeosaurid dinosaur",
  "visibleFeature": "A curved claw sticks up above the other toes.",
  "narration": {
    "sentences": [
      "Velociraptor had a slender body and a long tail.",
      "Its arms carried feathers, and one toe on each foot ended in a big curved claw."
    ],
    "pronunciation": [
      {
        "text": "Velociraptor",
        "reading": "veh-LOSS-ih-rap-tor"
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
    "diet": "carnivore"
  },
  "parentClassificationNote": "Velociraptor mongoliensis is known from Mongolia's Gobi Desert. One fossil forearm preserves the bumps that anchored long feathers. Its original feather colours remain uncertain.",
  "sources": [
    {
      "title": "American Museum of Natural History exhibit card",
      "url": "https://www.amnh.org/explore/ology/ology-cards/018-velociraptor-mongoliensis",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Turner and colleagues on forearm quill knobs",
      "url": "https://pubmed.ncbi.nlm.nih.gov/17885130/",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Natural History Museum size guide",
      "url": "https://www.nhm.ac.uk/discover/dino-directory/velociraptor.html",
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
