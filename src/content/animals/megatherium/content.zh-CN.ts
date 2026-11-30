import type { AnimalContentZhCN } from '../../types'

export const zhCN = {
  "name": "大地懒",
  "classificationLabel": "巨型地栖树懒",
  "visibleFeature": "粗壮的尾巴挨着地面，前脚长着弯爪。",
  "narration": {
    "sentences": [
      "大地懒可以把身体抬起来。抬起时，它的尾巴也能撑地。",
      "这时两只前脚就空出来了，弯爪可以够到枝叶。"
    ],
    "pronunciation": [
      {
        "text": "大地懒",
        "reading": "dà dì lǎn"
      }
    ]
  },
  "facts": {
    "period": "晚更新世",
    "discoveryRegions": [
      "南美洲"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 5.2,
      "maxMeters": 5.2
    },
    "diet": "herbivore"
  },
  "parentClassificationNote": "大地懒的化石在南美洲发现。它的宽大骨盆、后腿和尾骨有助于支撑身体。它可以抬起前半身，但这个姿势与具体取食动作仍是从骨骼推断的。",
  "sources": [
    {
      "title": "西班牙国家自然科学博物馆藏品与尺寸",
      "url": "https://mncn.bmtest.es/es/comunicacion/blog/el-perezoso-gigante-que-fascino-al-mundo",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Bargo，颅骨与食性研究",
      "url": "https://www.app.pan.pl/archive/published/app46/app46-173.pdf",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "CONICET 发掘与年代资料",
      "url": "https://www.conicet.gov.ar/un-mosasaurio-y-un-megaterio-se-presentaran-en-el-202-aniversario-del-macn/",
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
