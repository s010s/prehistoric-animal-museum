import type { AnimalContentZhCN } from '../../types'

export const zhCN = {
  "name": "小盗龙",
  "classificationLabel": "四肢都长飞羽的小型恐龙",
  "visibleFeature": "长羽毛从前肢伸出来，后腿上也有。",
  "narration": {
    "sentences": [
      "小盗龙把两只前肢一起张开，长羽毛就像打开的扇子。",
      "再看后腿，那里也有一排长羽毛。"
    ],
    "pronunciation": [
      {
        "text": "小盗龙",
        "reading": "xiǎo dào lóng"
      }
    ]
  },
  "facts": {
    "period": "早白垩世",
    "discoveryRegions": [
      "中国辽宁"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 0.77,
      "maxMeters": 0.77
    },
    "diet": "carnivore"
  },
  "parentClassificationNote": "小盗龙化石保留了前肢、后肢和尾部的长羽。一件标本的羽毛微结构支持深色虹彩的复原。四肢如何配合飞行仍在研究。",
  "sources": [
    {
      "title": "Xu 等，原始命名论文图 1 及体长",
      "url": "https://ivpp.cas.cn/sourcedb/zw/rck/yszj/202311/P020140314367149152462.pdf",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Li 等，虹彩羽毛研究",
      "url": "https://pubmed.ncbi.nlm.nih.gov/22403389/",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Xing 等，胃内鱼骨",
      "url": "https://doi.org/10.1111/evo.12119",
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
