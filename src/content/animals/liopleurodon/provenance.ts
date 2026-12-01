import type { AssetProvenance } from '../../types'

export const provenance = [
  {
    "assetPath": "model/model.glb",
    "kind": "model",
    "source": {
      "type": "third-party",
      "title": "Liopleurodon 3D model",
      "author": "Leon Made This / s010s",
      "url": "https://github.com/s010s/lowpoly-vault/blob/a4e316f33fa5deacfce79dc037384bc2eb8308db/assets/additions/liopleurodon/phase4-smooth-20261126/model.glb",
      "accessedOn": "2026-11-28",
      "sha256": "7522ca2ea4c2d104bb2054e795e3bc0b9b3dadefa243eaf4de9632b8d98aaed7",
      "bytes": 2294512
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "770271cb690f8ff2c0a662ac466e6028ea215a505d2a5d8c36327fc0f3f3515b",
      "bytes": 3325368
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
      "title": "Liopleurodon habitat, landscape",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Middle Jurassic European shelf sea, cool turquoise-blue open shallow offshore water viewed midwater.” […] “Generate one single horizontal 16:9 artwork.”",
      "sha256": "5c178d6ef4c8febf108ddac4d1a3ef3e209de4e214ed10721acc4946592c3799",
      "bytes": 1598142
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "9a426efeffbdf457ccd19cf3b9e54ba4c4e92fcd74321dc7434704eadd1213ec",
      "bytes": 36784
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
      "title": "Liopleurodon habitat, portrait",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Middle Jurassic European shelf sea, cool turquoise-blue open shallow offshore water viewed midwater.” […] “Generate one single tall vertical 9:16 artwork.”",
      "sha256": "5f2df40c6c2f756732bbec8a0fa087942a18b2d0d6452016cf5bd08e64317789",
      "bytes": 1743580
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "9a69a70e4c2b27d648b8979b44220f77788061bf1dcddd0b27870f17980ea7a9",
      "bytes": 47298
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
      "title": "Liopleurodon gallery poster",
      "generatedOn": "2026-12-01",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 29/24 seconds from the gallery opening yaw of 23 degrees for the transparent landscape poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "099d466a96e116fa2480de3ef7b36128b168611fde62ffe0d479dbf78023630d",
      "bytes": 52634
    },
    "modifications": [
      "Rendered Idle at 29/24 seconds from the gallery opening yaw of 23 degrees for the transparent landscape poster."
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
      "title": "Liopleurodon gallery poster",
      "generatedOn": "2026-12-01",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 29/24 seconds from the gallery opening yaw of 23 degrees for the transparent portrait poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "0d10f1eec05b149da3bbcbe9c65fac9c89ad69abc7126679363c5abbf3e166be",
      "bytes": 11822
    },
    "modifications": [
      "Rendered Idle at 29/24 seconds from the gallery opening yaw of 23 degrees for the transparent portrait poster."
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
      "title": "Liopleurodon collection card",
      "generatedOn": "2026-12-01",
      "inputAssetPaths": [
        "model/model.glb",
        "backgrounds/landscape.webp"
      ],
      "method": "Rendered Idle at 29/24 seconds from the gallery opening yaw of 23 degrees and composited the model over its landscape habitat."
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "1ba414322c3ac8f54ec17164b3f0f802cce5080ee9ae3312accae895f70ddff8",
      "bytes": 11738
    },
    "modifications": [
      "Rendered Idle at 29/24 seconds from the gallery opening yaw of 23 degrees and composited the model over its landscape habitat."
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
      "title": "Liopleurodon Mandarin narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "滑齿龙长着大大的脑袋，脖子却只有短短一截。你可以数数它的鳍，前面两只，后面还有两只。",
      "sha256": "55a8b63437098a908dbef57af7bc5971d61070cdc6da1cd4a9fb1f2d0a57b380",
      "bytes": 1277580
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "6cc18f0c90bf2cfca0023feb97bf00a43a52e381f6c8853411a89c29b53dc04e",
      "bytes": 89325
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
      "title": "Liopleurodon English narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "Liopleurodon had a large head on a short neck. Count its flippers if you can. Two are at the front, and two more are behind them.",
      "sha256": "d5d7c4e56037b2bf6dfd15357001b5c1b4f9d671b6c14ba4fc73ff60d8f1f82c",
      "bytes": 1354728
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "c6880d8e8e78688b2a03060e1dada9c552e041e468bb84b295f818886c0397fb",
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
  }
] as const satisfies readonly [AssetProvenance, ...AssetProvenance[]]
