import type { AnimalContentZhCN } from '../../types'

export const zhCN = {
  "name": "腕龙",
  "classificationLabel": "高肩的蜥脚类恐龙",
  "visibleFeature": "它的肩比臀部高，长长的脖子从肩前伸出去。",
  "narration": {
    "sentences": [
      "腕龙的两条前腿很长，撑起了高高的肩。",
      "顺着它的背往前看，一路就能看到脖子和头。"
    ],
    "pronunciation": [
      {
        "text": "腕龙",
        "reading": "wàn lóng"
      }
    ]
  },
  "facts": {
    "period": "晚侏罗世",
    "discoveryRegions": [
      "美国科罗拉多州"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 21.0,
      "maxMeters": 21.0
    },
    "diet": "herbivore"
  },
  "parentClassificationNote": "腕龙的名字来自特别长的上臂骨。科罗拉多的正模保存了上臂和躯干等部分，头颈的完整样子借助近亲和其他化石复原。",
  "sources": [
    {
      "title": "Taylor，正模与长颈巨龙比较",
      "url": "https://doi.org/10.1671/039.029.0309",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "D’Emic 与 Carrano，莫里森组材料与年代",
      "url": "https://doi.org/10.1002/ar.24198",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "体型表",
      "url": "https://assets.press.princeton.edu/releases/m10851.pdf",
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
