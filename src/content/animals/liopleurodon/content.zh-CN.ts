import type { AnimalContentZhCN } from '../../types'

export const zhCN = {
  "name": "滑齿龙",
  "classificationLabel": "短颈的上龙类海生爬行动物",
  "visibleFeature": "大嘴后面只有一段短脖子，肚子两边各有两只鳍。",
  "narration": {
    "sentences": [
      "滑齿龙长着大大的脑袋，脖子却只有短短一截。",
      "你可以数数它的鳍，前面两只，后面还有两只。"
    ],
    "pronunciation": [
      {
        "text": "滑齿龙",
        "reading": "huá chǐ lóng"
      }
    ]
  },
  "facts": {
    "period": "中侏罗世",
    "discoveryRegions": [
      "英国和法国西部"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 6.5,
      "maxMeters": 6.5
    },
    "diet": "carnivore"
  },
  "parentClassificationNote": "滑齿龙属于短颈的上龙类。英国和法国西部都有化石。馆内体长采用一件代表性头骨推算值，四鳍的配合方式来自对蛇颈龙类游泳力学的研究。",
  "sources": [
    {
      "title": "Noè 等，彼得伯勒标本与体长",
      "url": "https://eprints.gla.ac.uk/55067/",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "法国新材料",
      "url": "https://palaeo-electronica.org/content/2024/5257-jurassic-liopleurodon-of-france",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "2026 体长重估",
      "url": "https://doi.org/10.1080/02724634.2026.2691149",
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
