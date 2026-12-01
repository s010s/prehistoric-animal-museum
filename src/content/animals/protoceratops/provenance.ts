import type { AssetProvenance } from '../../types'

export const provenance = [
  {
    "assetPath": "model/model.glb",
    "kind": "model",
    "source": {
      "type": "third-party",
      "title": "Protoceratops 3D model",
      "author": "Leon Made This / s010s",
      "url": "https://github.com/s010s/lowpoly-vault/blob/a4e316f33fa5deacfce79dc037384bc2eb8308db/assets/additions/protoceratops/ws3-compress-20261125/model.glb",
      "accessedOn": "2026-11-28",
      "sha256": "119fa7453564d240613a834ee4465a5679b0af26dd9bdf811c11d55a4cb789c5",
      "bytes": 4817676
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "2771d021bf4412654ffba9ab94abca12789325a2c744e883d1d49219d8076792",
      "bytes": 3368064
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
      "title": "Protoceratops habitat, landscape",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Late Cretaceous Mongolian aeolian dune field at ancient Bayn Dzak.” […] “Generate one single horizontal 16:9 artwork.”",
      "sha256": "710321e7afbcca507c237128bcc08c5bb43d2db8b1d89d3f376c59b04870199a",
      "bytes": 2537975
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "df8a8100cb591eb6ec0c60d0883ed90b7dd0ce923aed518925bf6649981aeb65",
      "bytes": 217186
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
      "title": "Protoceratops habitat, portrait",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Late Cretaceous Mongolian aeolian dune field at ancient Bayn Dzak.” […] “Generate one single tall vertical 9:16 artwork.”",
      "sha256": "6b1adb12e3110b0a5bf4e9e7cc56c8e550bf6c5d751b6bdd3c509ae367ed924c",
      "bytes": 2578360
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "50ceabc3b00e271bfcf2b21e3d416cf5e5ae0534d60e1e3b38cdddd27d61ee8e",
      "bytes": 190948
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
      "title": "Protoceratops gallery poster",
      "generatedOn": "2026-12-01",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 102/24 seconds from the gallery opening yaw of 28 degrees for the transparent landscape poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "230ffbb5eb468199fde31ca18b979bb1084b8e313159d705c3b721ed5f6b0e45",
      "bytes": 74588
    },
    "modifications": [
      "Rendered Idle at 102/24 seconds from the gallery opening yaw of 28 degrees for the transparent landscape poster."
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
      "title": "Protoceratops gallery poster",
      "generatedOn": "2026-12-01",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 102/24 seconds from the gallery opening yaw of 28 degrees for the transparent portrait poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "c564054a5fc2bded60a94cd990dc9bafd6e9f33b5cccfae25f80e4827bc344ce",
      "bytes": 18514
    },
    "modifications": [
      "Rendered Idle at 102/24 seconds from the gallery opening yaw of 28 degrees for the transparent portrait poster."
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
      "title": "Protoceratops collection card",
      "generatedOn": "2026-12-01",
      "inputAssetPaths": [
        "model/model.glb",
        "backgrounds/landscape.webp"
      ],
      "method": "Rendered Idle at 102/24 seconds from the gallery opening yaw of 28 degrees and composited the model over its landscape habitat."
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "939667cf15f0175408ea33e2e5a629aedcf84559b8b85afd033f6548cb75c878",
      "bytes": 23238
    },
    "modifications": [
      "Rendered Idle at 102/24 seconds from the gallery opening yaw of 28 degrees and composited the model over its landscape habitat."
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
      "title": "Protoceratops Mandarin narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "原角龙脸前有尖尖的喙，头后还有一圈宽边。那圈宽边是颈盾，你可以沿着轮廓看一圈。",
      "sha256": "0d584642f1d561eeaa6d8399ca1002b92850b238e4b3822b8a87e03f0e70724d",
      "bytes": 1199502
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "08a4b8efdbf07fde2e644839c28870646fe28bd74be1ebbb72db89243c191290",
      "bytes": 84045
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
      "title": "Protoceratops English narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "Protoceratops had a pointed beak and a broad frill behind its head. Follow the edge of the frill from the side all the way to the top.",
      "sha256": "e1e098927a91cbe08e16bd139ffe7b8c0e68043cec6f90e43348bf9e4af50489",
      "bytes": 1402440
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "e4facae4d2fda77116b3da985f0d0886e7fafe4ebfefa28e559ff0fbfa088a58",
      "bytes": 97965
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
