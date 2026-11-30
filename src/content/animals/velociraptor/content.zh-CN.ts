import type { AnimalContentZhCN } from '../../types'

export const zhCN = {
  "name": "伶盗龙",
  "classificationLabel": "驰龙科恐龙",
  "visibleFeature": "脚上有一根弯弯的爪，常常翘在其他脚趾上方。",
  "narration": {
    "sentences": [
      "伶盗龙个头不大，尾巴却拖得很长。",
      "它的前臂长着羽毛，脚上还有一根像小钩子一样的爪。"
    ],
    "pronunciation": [
      {
        "text": "伶盗龙",
        "reading": "líng dào lóng"
      }
    ]
  },
  "facts": {
    "period": "晚白垩世",
    "discoveryRegions": [
      "蒙古戈壁"
    ],
    "size": {
      "kind": "body-length",
      "minMeters": 1.8,
      "maxMeters": 1.8
    },
    "diet": "carnivore"
  },
  "parentClassificationNote": "蒙古戈壁出土的蒙古伶盗龙身形轻巧，头尾约一米八。前臂化石上的一排小凸点曾经固定长羽。羽毛的颜色仍要靠复原。",
  "sources": [
    {
      "title": "美国自然历史博物馆展卡",
      "url": "https://www.amnh.org/explore/ology/ology-cards/018-velociraptor-mongoliensis",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "Turner 等，前臂羽茎证据",
      "url": "https://pubmed.ncbi.nlm.nih.gov/17885130/",
      "accessedOn": "2026-11-28"
    },
    {
      "title": "自然历史博物馆尺寸",
      "url": "https://www.nhm.ac.uk/discover/dino-directory/velociraptor.html",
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
