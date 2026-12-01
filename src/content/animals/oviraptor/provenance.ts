import type { AssetProvenance } from '../../types'

export const provenance = [
  {
    "assetPath": "model/model.glb",
    "kind": "model",
    "source": {
      "type": "third-party",
      "title": "Oviraptor 3D model",
      "author": "Leon Made This / s010s",
      "url": "https://github.com/s010s/lowpoly-vault/blob/a4e316f33fa5deacfce79dc037384bc2eb8308db/assets/additions/oviraptor/phase4-smooth-20261126/model.glb",
      "accessedOn": "2026-11-28",
      "sha256": "71e2f41f8e7d600a6b85e845c92d7d1947408c3c5a018bab9d9aea9efe111a79",
      "bytes": 2536632
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "d0691d6d39631ca7925d47ce4be7e2de00b331d1c43cc901f717257e1cf99dca",
      "bytes": 3833664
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
      "title": "Oviraptor habitat, landscape",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Late Cretaceous Central Asian semi-arid fluvial terrace distinct from open dunes.” […] “Generate one single horizontal 16:9 artwork.”",
      "sha256": "c9d2a58abcd7a0c46b0f4e012ba6a75700c349764c89f782738318cc7e6a85a5",
      "bytes": 3025844
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "0c87b25c63f071907b38777973d36dbab686dd035d20e858af7ee2707a637dd2",
      "bytes": 332236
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
      "title": "Oviraptor habitat, portrait",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Late Cretaceous Central Asian semi-arid fluvial terrace distinct from open dunes.” […] “Generate one single tall vertical 9:16 artwork.”",
      "sha256": "02e6d0bf73153348e7827f06fbaf54b65e8d2c9e92c75b94178af7c6a07bbefb",
      "bytes": 2747797
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "20f8071a8cbf069bd54ede12be4e67d6b10b0ba7d2698db7216b52d772f4c85d",
      "bytes": 236896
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
      "title": "Oviraptor gallery poster",
      "generatedOn": "2026-11-30",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 54/24 seconds from the gallery opening yaw of 25 degrees for the transparent landscape poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "9f12b979a42f7a9dd684f6fbc75b1a3f2f4124160d523ed9eca7ef329ac2cfca",
      "bytes": 45816
    },
    "modifications": [
      "Rendered Idle at 54/24 seconds from the gallery opening yaw of 25 degrees for the transparent landscape poster."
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
      "title": "Oviraptor gallery poster",
      "generatedOn": "2026-11-30",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 54/24 seconds from the gallery opening yaw of 25 degrees for the transparent portrait poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "be46a25935fc82b9335f373f1c8795ec1fa217fcc54d6906ca93203874e0e047",
      "bytes": 20518
    },
    "modifications": [
      "Rendered Idle at 54/24 seconds from the gallery opening yaw of 25 degrees for the transparent portrait poster."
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
      "title": "Oviraptor collection card",
      "generatedOn": "2026-11-30",
      "inputAssetPaths": [
        "model/model.glb",
        "backgrounds/landscape.webp"
      ],
      "method": "Rendered Idle at 54/24 seconds from the gallery opening yaw of 25 degrees and composited the model over its landscape habitat."
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "41020bf63569a7de0629a649b009b54c80cc6a4c7610e653f94ac2b03da56293",
      "bytes": 33120
    },
    "modifications": [
      "Rendered Idle at 54/24 seconds from the gallery opening yaw of 25 degrees and composited the model over its landscape habitat."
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
      "title": "Oviraptor Mandarin narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "窃蛋龙有一张短短的喙，前臂上披着羽毛。它的化石旁还发现过一窝蛋，可能就是它在照看的蛋。",
      "sha256": "b23b09b25b9805043ade17578f02f23ad297c318f8aebd4048c15d63faf7e39b",
      "bytes": 1431798
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "d7270186de8e1c31b8442c0785d73c30e2cfa54bd6c36bcae6289f2003778cfa",
      "bytes": 100125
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
      "title": "Oviraptor English narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "Oviraptor had a short beak and feathered arms. Its fossil was found beside a nest that it may have been looking after.",
      "sha256": "200edd8021f4f60c3c091145dc05903eba5be7906e1c1b5de9c1d3b47f31b3ca",
      "bytes": 1239372
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "4184705a3d9cc7efc28bba5cfa89cdbd15d6a81ae191e064aff5f2b0e62730a7",
      "bytes": 86685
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
