import type { AnimalContentZhCN } from '../../types'

export const zhCN = {
  "name": "邓氏鱼",
  "classificationLabel": "有骨甲的古代鱼类",
  "visibleFeature": "它头上的大骨板像一顶头盔。",
  "narration": {
    "sentences": [
      "邓氏鱼的头披着骨板。你能找到骨板之间的一条细缝吗？",
      "往后看，前后两对鳍会动，鱼尾也会左右摆。"
    ],
    "pronunciation": [
      {
        "text": "邓氏鱼",
        "reading": "dèng shì yú"
      }
    ]
  },
  "facts": {
    "period": "晚泥盆世",
    "discoveryRegions": [
      "美国俄亥俄州"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 3.4,
      "maxMeters": 3.4
    },
    "diet": "carnivore"
  },
  "parentClassificationNote": "邓氏鱼的头甲常比身体其余部分更容易保存。展陈体长取自基于眼眶到鳃区长度的新估算。尾部轮廓来自近亲与游泳方式研究。",
  "sources": [
    {
      "title": "Engelman 2023，尺寸估算",
      "url": "https://www.mdpi.com/1424-2818/15/3/318",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "2024 重建研究",
      "url": "https://palaeo-electronica.org/content/2024/5307-dunkleosteus-reconstruction",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "俄亥俄地质调查局成体结构",
      "url": "https://ohiodnr.gov/discover-and-learn/safety-conservation/about-ODNR/geologic-survey/educational-resources/dunkleosteus-fossil",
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
