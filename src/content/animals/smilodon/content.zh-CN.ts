import type { AnimalContentZhCN } from '../../types'

export const zhCN = {
  "name": "剑齿虎",
  "classificationLabel": "长着剑齿的大型猫科动物",
  "visibleFeature": "两根又长又扁的上犬齿垂在嘴的两边。",
  "narration": {
    "sentences": [
      "这只剑齿虎最醒目的地方，是嘴边两根长长的牙。",
      "再往下看看。它的前腿也粗粗的。"
    ],
    "pronunciation": [
      {
        "text": "剑齿虎",
        "reading": "jiàn chǐ hǔ"
      }
    ]
  },
  "facts": {
    "period": "更新世",
    "discoveryRegions": [
      "巴西、乌拉圭等南美洲地区"
    ],
    "size": {
      "kind": "unknown",
      "note": "此处按大型个体约两米作展陈复原。"
    },
    "diet": "carnivore"
  },
  "parentClassificationNote": "这里的剑齿虎以南美洲的毁灭剑齿虎为参照。它是猫科动物，两根长牙是上犬齿。体长是展陈复原中的约数，个体可能有很大差异。",
  "sources": [
    {
      "title": "Manzuetti 等，乌拉圭颅骨",
      "url": "https://www.mna.gub.uy/innovaportal/file/125214/1/2020-manzuetti-et-al.-2020.pdf",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Christiansen 与 Harris，体型推定",
      "url": "https://doi.org/10.1002/jmor.10384",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Bocherens 等，骨胶原同位素与食性",
      "url": "https://www.sciencedirect.com/science/article/pii/S0031018216000912",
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
