import type { AnimalContentZhCN } from '../../types'

export const zhCN = {
  "name": "龙王鲸",
  "classificationLabel": "长身形的早期鲸",
  "visibleFeature": "身体很长，尾巴末端从一边伸向另一边。",
  "narration": {
    "sentences": [
      "龙王鲸是一种很早的鲸，身体长长的，在水里能慢慢弯动。",
      "看它的尾巴上下摆动，胸前的两片鳍也会转动。"
    ],
    "pronunciation": [
      {
        "text": "龙王鲸",
        "reading": "lóng wáng jīng"
      }
    ]
  },
  "facts": {
    "period": "晚始新世",
    "discoveryRegions": [
      "埃及法尤姆地区"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 16.0,
      "maxMeters": 16.0
    },
    "diet": "carnivore"
  },
  "parentClassificationNote": "埃及法尤姆发现过接近完整的龙王鲸。它已经适应水中生活，靠尾部推动身体。化石里还保留着很小的后肢，它们已经无法像脚一样用来走路。",
  "sources": [
    {
      "title": "WH-74 成年骨架和体长",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4340796/",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "WH 10001 胃内容物",
      "url": "https://doi.org/10.1371/journal.pone.0209021",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Gingerich 等，小后肢及足骨",
      "url": "https://pubmed.ncbi.nlm.nih.gov/17836967/",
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
