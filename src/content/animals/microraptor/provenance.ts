import type { AssetProvenance } from '../../types'

export const provenance = [
  {
    "assetPath": "model/model.glb",
    "kind": "model",
    "source": {
      "type": "third-party",
      "title": "Microraptor 3D model",
      "author": "Leon Made This / s010s",
      "url": "https://github.com/s010s/lowpoly-vault/blob/a4e316f33fa5deacfce79dc037384bc2eb8308db/assets/additions/microraptor/phase3-metric-yaw-20261126/model.glb",
      "accessedOn": "2026-11-28",
      "sha256": "f6e699272d343a8d92e51d15cb524852c00137a02934dd76c0b186e2a12464eb",
      "bytes": 1702676
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "156a2e75f631be044cf4664dd197fe09d7667f92cb85c38196e4eea2877aeb53",
      "bytes": 4207456
    },
    "modifications": [
      "Adapted the Lowpoly Vault mesh for the museum, added skeletal binding and animated an in-place Idle cycle.",
      "Prepared the museum delivery GLB with lossless WebP textures and Meshopt compression."
    ],
    "attribution": "Leon Made This / s010s, Lowpoly Vault. Museum adaptation adds skeletal binding, motion and surface details.",
    "redistributionAllowed": true,
    "evidencePaths": [
      "provenance/LICENSES/model-license.txt",
      "provenance/LICENSES/model-source.txt"
    ]
  },
  {
    "assetPath": "backgrounds/landscape.webp",
    "kind": "background",
    "source": {
      "type": "generated",
      "title": "Microraptor habitat, landscape",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Early Cretaceous Jehol lake margin surrounded by lush distinct conifer and ginkgo woodland and low ferns.” […] “Generate one single horizontal 16:9 artwork.”",
      "sha256": "c1dbc127d743bc5d55d01b114f3be5bd941a8fce82fe15bacf07844016a4a6f5",
      "bytes": 3446052
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "248274bd288457847ea510618edd38805a70f69122e31e66a67dc7287acfdc9f",
      "bytes": 431402
    },
    "modifications": [
      "Prepared a WebP of the independently composed habitat illustration."
    ],
    "attribution": "Habitat illustration generated for Leon Made This.",
    "redistributionAllowed": true,
    "evidencePaths": [
      "provenance/LICENSES/background-generation.txt"
    ]
  },
  {
    "assetPath": "backgrounds/portrait.webp",
    "kind": "background",
    "source": {
      "type": "generated",
      "title": "Microraptor habitat, portrait",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Early Cretaceous Jehol lake margin surrounded by lush distinct conifer and ginkgo woodland and low ferns.” […] “Generate one single tall vertical 9:16 artwork.”",
      "sha256": "905a695a687af4480cac60f5b3cc3208e2e144d781cba46da29522e41c5eafb5",
      "bytes": 3521378
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "66be820b449677b67071243fb0c73371c7a8e6d1f7875753fa22d53167402421",
      "bytes": 430848
    },
    "modifications": [
      "Prepared a WebP of the independently composed habitat illustration."
    ],
    "attribution": "Habitat illustration generated for Leon Made This.",
    "redistributionAllowed": true,
    "evidencePaths": [
      "provenance/LICENSES/background-generation.txt"
    ]
  },
  {
    "assetPath": "images/poster.webp",
    "kind": "poster",
    "source": {
      "type": "derived",
      "title": "Microraptor gallery poster",
      "generatedOn": "2026-12-01",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 67/24 seconds from the gallery opening yaw of 30 degrees for the transparent landscape poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "3a9ff3b06997f0bf9c1247346d3849ab6f21f51d5a144cc4f19824316139a99a",
      "bytes": 44402
    },
    "modifications": [
      "Rendered Idle at 67/24 seconds from the gallery opening yaw of 30 degrees for the transparent landscape poster."
    ],
    "attribution": "Leon Made This / s010s, Lowpoly Vault. Museum adaptation adds skeletal binding, motion and surface details.",
    "redistributionAllowed": true,
    "evidencePaths": [
      "provenance/LICENSES/derived-images.txt",
      "provenance/LICENSES/model-license.txt"
    ]
  },
  {
    "assetPath": "images/poster-portrait.webp",
    "kind": "poster",
    "source": {
      "type": "derived",
      "title": "Microraptor gallery poster",
      "generatedOn": "2026-12-01",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 67/24 seconds from the gallery opening yaw of 30 degrees for the transparent portrait poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "a672f3ba4cfca49b7f0876b65a74c4034325b0dc23bbfb819f0f62fa68f53e77",
      "bytes": 18446
    },
    "modifications": [
      "Rendered Idle at 67/24 seconds from the gallery opening yaw of 30 degrees for the transparent portrait poster."
    ],
    "attribution": "Leon Made This / s010s, Lowpoly Vault. Museum adaptation adds skeletal binding, motion and surface details.",
    "redistributionAllowed": true,
    "evidencePaths": [
      "provenance/LICENSES/derived-images.txt",
      "provenance/LICENSES/model-license.txt"
    ]
  },
  {
    "assetPath": "images/thumbnail.webp",
    "kind": "thumbnail",
    "source": {
      "type": "derived",
      "title": "Microraptor collection card",
      "generatedOn": "2026-12-01",
      "inputAssetPaths": [
        "model/model.glb",
        "backgrounds/landscape.webp"
      ],
      "method": "Rendered Idle at 67/24 seconds from the gallery opening yaw of 30 degrees and composited the model over its landscape habitat."
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "ce337590559946ffbdaedab551b7dd4e1fe6567bfa3dcf92a3f5d6905aaa2ae6",
      "bytes": 44494
    },
    "modifications": [
      "Rendered Idle at 67/24 seconds from the gallery opening yaw of 30 degrees and composited the model over its landscape habitat."
    ],
    "attribution": "Leon Made This / s010s, Lowpoly Vault. Museum adaptation adds skeletal binding, motion and surface details. Habitat illustration by Leon Made This.",
    "redistributionAllowed": true,
    "evidencePaths": [
      "provenance/LICENSES/derived-images.txt",
      "provenance/LICENSES/model-license.txt",
      "provenance/LICENSES/background-generation.txt"
    ]
  },
  {
    "assetPath": "audio/narration.zh-CN.mp3",
    "kind": "narration",
    "source": {
      "type": "generated",
      "title": "Microraptor Mandarin narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "小盗龙把两只前肢一起张开，长羽毛就像打开的扇子。再看后腿，那里也有一排长羽毛。",
      "sha256": "79b7d8cf78619385517af9472dd9a2c74b4a2a1bdc10b0c9b627516482e61b61",
      "bytes": 1354518
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "d64246cbf63f1f8e81d9178c27480734552df109356847818a8634e2d6f67e6f",
      "bytes": 94605
    },
    "modifications": [
      "Generated offline using the project script and encoded the recording as MP3."
    ],
    "attribution": "Museum narration by Leon Made This using the Serena voice.",
    "redistributionAllowed": true,
    "evidencePaths": [
      "provenance/LICENSES/narration-rights.txt"
    ]
  },
  {
    "assetPath": "audio/narration.en.mp3",
    "kind": "narration",
    "source": {
      "type": "generated",
      "title": "Microraptor English narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "When Microraptor spreads both arms, its long feathers open like fans. Look at its legs. They have rows of long feathers too.",
      "sha256": "81611d85275c8ee438656e6daa6d75a3fc936c1c6cfdbb6cdbd1345fb3174dc6",
      "bytes": 1332858
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "05b202f67b155d4f14bbc857f3e041e75ad550dd47488e57beff74ed773755cc",
      "bytes": 93165
    },
    "modifications": [
      "Generated offline using the project script and encoded the recording as MP3."
    ],
    "attribution": "Museum narration by Leon Made This using the Serena voice.",
    "redistributionAllowed": true,
    "evidencePaths": [
      "provenance/LICENSES/narration-rights.txt"
    ]
  }
] as const satisfies readonly [AssetProvenance, ...AssetProvenance[]]
