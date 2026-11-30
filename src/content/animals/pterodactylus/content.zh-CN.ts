import type { AnimalContentZhCN } from '../../types'

export const zhCN = {
  "name": "翼手龙",
  "classificationLabel": "小型翼龙",
  "visibleFeature": "两只前手撑地，长翼指沿着翼膜折向身后。",
  "narration": {
    "sentences": [
      "看翼手龙伏在岸边。它抬头时，两边的翼指会轻轻向外舒展。",
      "长长的翼指连着一片薄薄的翼膜。"
    ],
    "pronunciation": [
      {
        "text": "翼手龙",
        "reading": "yì shǒu lóng"
      }
    ]
  },
  "facts": {
    "period": "晚侏罗世",
    "discoveryRegions": [
      "德国南部索伦霍芬一带"
    ],
    "size": {
      "kind": "wingspan",
      "minMeters": 1,
      "maxMeters": 1.1
    },
    "diet": "carnivore"
  },
  "parentClassificationNote": "翼手龙来自德国南部的晚侏罗世地层。较大的化石个体推测翼展可超过一米。这里展示它低伏时前手撑地，折起的翼指随前肢向外舒展。德国的翼手龙化石保存了部分翼膜，索伦霍芬地区的相关标本还保留了折起的翼指。这些痕迹为展台的收翼复原提供了参考。",
  "sources": [
    {
      "title": "Bennett，正模、新标本及翼展",
      "url": "https://link.springer.com/article/10.1007/s12542-012-0159-8",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Wellnhofer 1987 · Vienna Pterodactylus specimen",
      "url": "https://verlag.nhm-wien.ac.at/pdfs/88A_149162_Wellnhofer.pdf",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Pittman et al. 2021 · Pterodactylus soft tissue and wing membrane",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8612209/",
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
