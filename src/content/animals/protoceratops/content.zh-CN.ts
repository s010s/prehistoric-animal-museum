import type { AnimalContentZhCN } from '../../types'

export const zhCN = {
  "name": "原角龙",
  "classificationLabel": "长着颈盾的角龙类",
  "visibleFeature": "短喙后方是一面宽宽的骨质颈盾。",
  "narration": {
    "sentences": [
      "原角龙脸前有尖尖的喙，头后还有一圈宽边。",
      "那圈宽边是颈盾，你可以沿着轮廓看一圈。"
    ],
    "pronunciation": [
      {
        "text": "原角龙",
        "reading": "yuán jiǎo lóng"
      }
    ]
  },
  "facts": {
    "period": "晚白垩世",
    "discoveryRegions": [
      "蒙古戈壁和中国内蒙古"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 1.8,
      "maxMeters": 1.8
    },
    "diet": "herbivore"
  },
  "parentClassificationNote": "在蒙古和中国内蒙古都发现过原角龙。科学家对比了不同大小的头骨，发现颈盾会随着身体长大，也可能用于展示。",
  "sources": [
    {
      "title": "自然历史博物馆展卡",
      "url": "https://www.nhm.ac.uk/discover/dino-directory/Protoceratops.html",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "卡内基自然历史博物馆藏品",
      "url": "https://carnegiemnh.org/protoceratops-andrewsi/",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Knapp 等，33 个标本的颈盾研究",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC7893235/",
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
