import type { AnimalContentZhCN } from '../../types'

export const zhCN = {
  "name": "窃蛋龙",
  "classificationLabel": "有短喙的兽脚类恐龙",
  "visibleFeature": "短喙没有牙，羽毛沿着前臂垂下来。",
  "narration": {
    "sentences": [
      "窃蛋龙有一张短短的喙，前臂上披着羽毛。",
      "它的化石旁还发现过一窝蛋，可能就是它在照看的蛋。"
    ],
    "pronunciation": [
      {
        "text": "窃蛋龙",
        "reading": "qiè dàn lóng"
      }
    ]
  },
  "facts": {
    "period": "晚白垩世",
    "discoveryRegions": [
      "蒙古戈壁"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 1.8,
      "maxMeters": 1.8
    },
    "diet": "unknown"
  },
  "parentClassificationNote": "窃蛋龙的名字来自最早发现它时所作的猜测。后来，古生物学家在类似巢穴的蛋里发现了近亲的胚胎。最初那只动物也可能在看护自己的巢。",
  "sources": [
    {
      "title": "美国自然历史博物馆展卡",
      "url": "https://www.amnh.org/explore/ology/ology-cards/019-oviraptor-philoceratops",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Norell 等，胚胎与原巢的关联",
      "url": "https://pubmed.ncbi.nlm.nih.gov/17730398/",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Osmólska，头骨新证据",
      "url": "https://www.nature.com/articles/262683a0",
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
