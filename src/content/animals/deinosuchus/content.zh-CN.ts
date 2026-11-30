import type { AnimalContentZhCN } from '../../types'

export const zhCN = {
  "name": "恐鳄",
  "classificationLabel": "大型半水生鳄形动物",
  "visibleFeature": "四只脚撑着滩面，背上排着一列列骨甲。",
  "narration": {
    "sentences": [
      "恐鳄伏在岸边，四只脚撑在地上。看它慢慢抬起头。",
      "背上小小的骨甲一直排到尾巴根。"
    ],
    "pronunciation": [
      {
        "text": "恐鳄",
        "reading": "kǒng è"
      }
    ]
  },
  "facts": {
    "period": "晚白垩世",
    "discoveryRegions": [
      "北美洲"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 7.7,
      "maxMeters": 7.7
    },
    "diet": "carnivore"
  },
  "parentClassificationNote": "这是一种生活在北美洲水边的大型鳄形动物。展陈采用近期研究由头骨估算出的西部个体长度，约七点七米。不同标本和估算方法得出的数值有差异。",
  "sources": [
    {
      "title": "Walter 等，头宽估算和系统位置",
      "url": "https://www.nature.com/articles/s42003-025-07653-4.pdf",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Cossette 与 Brochu，分类及标本",
      "url": "https://doi.org/10.1080/02724634.2020.1767638",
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
