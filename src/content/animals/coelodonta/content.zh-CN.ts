import type { AnimalContentZhCN } from '../../types'

export const zhCN = {
  "name": "披毛犀",
  "classificationLabel": "冰期的长毛犀牛",
  "visibleFeature": "长毛盖在背上，鼻子前方一大一小两根角。",
  "narration": {
    "sentences": [
      "寒冷的草原上，有过浑身披着长毛的犀牛。",
      "它的鼻子前面有两根角，靠前的那根长一些。"
    ],
    "pronunciation": [
      {
        "text": "披毛犀",
        "reading": "pī máo xī"
      }
    ]
  },
  "facts": {
    "period": "更新世",
    "discoveryRegions": [
      "欧洲和亚洲北部"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 3.6,
      "maxMeters": 3.6
    },
    "diet": "herbivore"
  },
  "parentClassificationNote": "从寒冷地区找到的披毛犀标本保存过皮肤和毛发。它的食物里有草和其他低矮植物，不同地区的食物组合会有差别。",
  "sources": [
    {
      "title": "Boeskorov 等，冻存身体、胃内植物和尺寸",
      "url": "https://www.sciencedirect.com/science/article/pii/S0277379111000680",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "冻土角的形态研究",
      "url": "https://doi.org/10.1111/jzo.70064",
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
