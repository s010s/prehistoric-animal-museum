import type { AssetProvenance } from '../../types'

export const provenance = [
  {
    "assetPath": "model/model.glb",
    "kind": "model",
    "source": {
      "type": "third-party",
      "title": "Deinosuchus 3D model",
      "author": "Leon Made This / s010s",
      "url": "https://github.com/s010s/lowpoly-vault/blob/a4e316f33fa5deacfce79dc037384bc2eb8308db/assets/additions/deinosuchus/phase3-metric-yaw-20261126/model.glb",
      "accessedOn": "2026-11-28",
      "sha256": "51f12a2f489504d852eafa324748007319a839bb534a9d351556c963e1ff5d45",
      "bytes": 4771692
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "ff7050c710ac10536493bb06fa0ec54cab2273e020a6dfad02c8b0956834b271",
      "bytes": 2766320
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
      "title": "Deinosuchus habitat, landscape",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Photoreal natural history habitat plate for a 3D museum about prehistoric animals on a Late Cretaceous low-energy coastal floodplain shoreline.” […] “One native horizontal 16:9 composition.”",
      "sha256": "014cca0f6717a21f44ce618c1a5a0ced2f46e054fe1c5f13df4577898c7917e7",
      "bytes": 2582492
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "44f472123e28638f80550efcfc9b046db8b1c6eff3d11960c2d9f220dcd4058e",
      "bytes": 229456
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
      "title": "Deinosuchus habitat, portrait",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Photoreal natural history habitat plate for a 3D museum about prehistoric animals on a Late Cretaceous low-energy coastal floodplain shoreline.” […] “One native tall vertical 9:16 composition.”",
      "sha256": "115689b3a40e582d7988138b1945c2ccf34cb4ae7d5bf690a4f09df5881e1f1b",
      "bytes": 2617436
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "b99d381a930f20d3f79d2aea7165d80add417a8fa4353c8bc0a56da52a0a8093",
      "bytes": 206298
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
      "title": "Deinosuchus gallery poster",
      "generatedOn": "2026-11-30",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 37/24 seconds from the gallery opening yaw of 17 degrees for the transparent landscape poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "b4ac3d8d2d448c1b1a976d4b40c62fc55d8a12485aadb4ca715b1a9a545c9868",
      "bytes": 56402
    },
    "modifications": [
      "Rendered Idle at 37/24 seconds from the gallery opening yaw of 17 degrees for the transparent landscape poster."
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
      "title": "Deinosuchus gallery poster",
      "generatedOn": "2026-11-30",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 37/24 seconds from the gallery opening yaw of 17 degrees for the transparent portrait poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "0dd43ac0e39692c88f315ecf136d73c07be281dc8def9f67d6ac60a5e349734d",
      "bytes": 13180
    },
    "modifications": [
      "Rendered Idle at 37/24 seconds from the gallery opening yaw of 17 degrees for the transparent portrait poster."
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
      "title": "Deinosuchus collection card",
      "generatedOn": "2026-11-30",
      "inputAssetPaths": [
        "model/model.glb",
        "backgrounds/landscape.webp"
      ],
      "method": "Rendered Idle at 37/24 seconds from the gallery opening yaw of 17 degrees and composited the model over its landscape habitat."
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "99b4da6c90885e4298dc14f07feb7a8c98877854c562e4da991670c3eec3d3b1",
      "bytes": 24588
    },
    "modifications": [
      "Rendered Idle at 37/24 seconds from the gallery opening yaw of 17 degrees and composited the model over its landscape habitat."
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
      "title": "Deinosuchus Mandarin narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "恐鳄伏在岸边，四只脚撑在地上。看它慢慢抬起头。背上小小的骨甲一直排到尾巴根。",
      "sha256": "9063f8a08ee9cad270e19c6779c5e0c979a62e96609f858c4cfd827fdbc67f3d",
      "bytes": 1203816
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "71979d6f103f95b58e4c3b5c010c2184f3bc0928da42eed4d9b82a5b51253bf7",
      "bytes": 84285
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
      "title": "Deinosuchus English narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "Deinosuchus rests low on the bank. Watch it lift its head a little. Rows of bony plates run along its back towards the tail.",
      "sha256": "4aa647d7f5f4190003be7e7fcb2667c6ab600cdcab0bc3ea873f07d9ef81d200",
      "bytes": 1440708
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "af8b3174f68d25fc22542ea61d0c96594d89cba07f10ddc85905be8bae82cb89",
      "bytes": 100605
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
