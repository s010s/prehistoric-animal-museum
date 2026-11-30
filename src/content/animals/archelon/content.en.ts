import type { AnimalContentEn } from '../../types'

export const en = {
  "name": "Archelon",
  "classificationLabel": "Giant prehistoric sea turtle",
  "visibleFeature": "Long front flippers reach out beyond its broad shell.",
  "narration": {
    "sentences": [
      "Archelon had a wide shell and two front flippers shaped like long paddles.",
      "Watch those flippers sweep through the water as it swims."
    ],
    "pronunciation": [
      {
        "text": "Archelon",
        "reading": "AR-keh-lon"
      }
    ]
  },
  "facts": {
    "period": "Late Cretaceous",
    "discoveryRegions": [
      "Central North America"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 4.0,
      "maxMeters": 4.0
    },
    "diet": "unknown"
  },
  "parentClassificationNote": "Archelon lived in warm Cretaceous seas. Fossils preserve its large shell and long foreflippers. Direct evidence for its preferred food is still missing.",
  "sources": [
    {
      "title": "North Dakota Geological Survey specimen",
      "url": "https://www.dmr.nd.gov/dmr/sites/www/files/documents/paleontology/pdfs/prehistoric-life-map/Archelon.pdf",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Natural History Museum Vienna specimen NHMW-GEO-1977/1902/0001",
      "url": "https://datarepository.nhm-wien.ac.at/10.57756/e15gvm",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Natural History Museum on flippers and uncertainty about diet",
      "url": "https://www.nhm.ac.uk/discover/giant-prehistoric-turtles.html",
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
