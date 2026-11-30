import type { AnimalContentZhCN } from '../../types'

export const zhCN = {
  "name": "古巨龟",
  "classificationLabel": "古代巨型海龟",
  "visibleFeature": "前鳍像一双长桨，伸到宽宽的背壳外。",
  "narration": {
    "sentences": [
      "古巨龟的背壳宽宽的，两只前鳍像一双桨。",
      "往前游的时候，那一对长鳍会在水里慢慢划过。"
    ],
    "pronunciation": [
      {
        "text": "古巨龟",
        "reading": "gǔ jù guī"
      }
    ]
  },
  "facts": {
    "period": "晚白垩世",
    "discoveryRegions": [
      "北美洲中部"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 4.0,
      "maxMeters": 4.0
    },
    "diet": "unknown"
  },
  "parentClassificationNote": "古巨龟生活在白垩纪的暖海中。大背壳和前鳍由化石支持。它具体爱吃什么，仍缺少直接保存的证据。",
  "sources": [
    {
      "title": "北达科他州地质调查局标本",
      "url": "https://www.dmr.nd.gov/dmr/sites/www/files/documents/paleontology/pdfs/prehistoric-life-map/Archelon.pdf",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "维也纳自然史博物馆馆藏 NHMW-GEO-1977/1902/0001",
      "url": "https://datarepository.nhm-wien.ac.at/10.57756/e15gvm",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "伦敦自然历史博物馆，前鳍和食性局限",
      "url": "https://www.nhm.ac.uk/discover/giant-prehistoric-turtles.html",
      "accessedOn": "2026-11-28"
    }
  ],
  "editorial": {
    "uncertaintyNotes": [
      "体长和动作采用有资料支持的展陈复原。"
    ],
    "editedBy": "Museum draft",
    "reviewedBy": "Primary source cross-check",
    "reviewedOn": "2026-11-28"
  }
} as const satisfies AnimalContentZhCN
