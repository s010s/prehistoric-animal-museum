import type { AnimalContentZhCN } from '../../types'

export const zhCN = {
  "name": "禽龙",
  "classificationLabel": "大型植食性鸟脚类恐龙",
  "visibleFeature": "前脚的内侧长着一根短短的拇指刺。",
  "narration": {
    "sentences": [
      "把目光放到禽龙的前脚。手掌旁边有一根尖尖的拇指刺。",
      "它的嘴像喙，能把植物咬下来。"
    ],
    "pronunciation": [
      {
        "text": "禽龙",
        "reading": "qín lóng"
      }
    ]
  },
  "facts": {
    "period": "早白垩世",
    "discoveryRegions": [
      "比利时、英国、西班牙等欧洲地区"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 10.0,
      "maxMeters": 10.0
    },
    "diet": "herbivore"
  },
  "parentClassificationNote": "比利时贝尔尼萨尔出土了多具禽龙骨架。拇指刺属于第一指。它的用途还没有定论，其他手指可以承重。",
  "sources": [
    {
      "title": "比利时自然科学研究所正模 IRSNB R51",
      "url": "https://collections.naturalsciences.be/ssh-paleontology/masterpieces/bernissart",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "该馆禽龙骨架与拇指",
      "url": "https://www.naturalsciences.be/en/discover-join/discover/the-bernissart-iguanodons-at-a-glance",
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
