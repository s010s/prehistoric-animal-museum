import type { AssetProvenance } from '../../types'

export const provenance = [
  {
    "assetPath": "model/model.glb",
    "kind": "model",
    "source": {
      "type": "third-party",
      "title": "Basilosaurus 3D model",
      "author": "Leon Made This / s010s",
      "url": "https://github.com/s010s/lowpoly-vault/blob/a4e316f33fa5deacfce79dc037384bc2eb8308db/assets/additions/basilosaurus/phase3-metric-yaw-20261126/model.glb",
      "accessedOn": "2026-11-28",
      "sha256": "0863d6bb4b4ae5d30633017dc7781ce7b330dbd17aef3438657a34edb37948e6",
      "bytes": 3819172
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "b9dfb62757b9bfcb3a941594ed8884bb2ee4c407190c197bcc0a95244e9968ad",
      "bytes": 2541784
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
      "title": "Basilosaurus habitat, landscape",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Late Eocene Tethys Sea off what is now Egypt, deep cobalt open midwater next to a distant softly lit warm shelf edge far below; sparse fine suspended particles and broad long fading sun shafts.” […] “Generate one single horizontal 16:9 artwork.”",
      "sha256": "4c2f38dcabaa02b2fe44d20f429ee6d4bbe1dac95f3c4370d703afa41ef4c1a8",
      "bytes": 1553359
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "aae6231e9393f0bef064dbc79ed80b86393a0e59f201ee4717746d547b4b5c59",
      "bytes": 26172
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
      "title": "Basilosaurus habitat, portrait",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Late Eocene Tethys Sea off what is now Egypt, deep cobalt open midwater next to a distant softly lit warm shelf edge far below; sparse fine suspended particles and broad long fading sun shafts.” […] “Generate one single tall vertical 9:16 artwork.”",
      "sha256": "a017f7ae39f90a5eada1e7c9edaf4a76867e42027625a6803342413d3dbbf421",
      "bytes": 1653773
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "b8d03b002ca8b1718c205fe1b23f565d28614300ec4b20e18bb8bf6690c286e7",
      "bytes": 37764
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
      "title": "Basilosaurus gallery poster",
      "generatedOn": "2026-12-01",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 69/24 seconds from the gallery opening yaw of 19 degrees for the transparent landscape poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "dd20be9b2c789503907a8f4b11b72964b15d7a1da41ed3fce451be49bc496077",
      "bytes": 24050
    },
    "modifications": [
      "Rendered Idle at 69/24 seconds from the gallery opening yaw of 19 degrees for the transparent landscape poster."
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
      "title": "Basilosaurus gallery poster",
      "generatedOn": "2026-12-01",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 69/24 seconds from the gallery opening yaw of 19 degrees for the transparent portrait poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "74de85e65c928b4cfd72350e16b687c6092d6027766d1546d8cf7a1f863c9e5a",
      "bytes": 7900
    },
    "modifications": [
      "Rendered Idle at 69/24 seconds from the gallery opening yaw of 19 degrees for the transparent portrait poster."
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
      "title": "Basilosaurus collection card",
      "generatedOn": "2026-12-01",
      "inputAssetPaths": [
        "model/model.glb",
        "backgrounds/landscape.webp"
      ],
      "method": "Rendered Idle at 69/24 seconds from the gallery opening yaw of 19 degrees and composited the model over its landscape habitat."
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "6a0284b97df497eb47198b84540573cd9642640b5b369c290cf96866aa5067e0",
      "bytes": 6666
    },
    "modifications": [
      "Rendered Idle at 69/24 seconds from the gallery opening yaw of 19 degrees and composited the model over its landscape habitat."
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
      "title": "Basilosaurus Mandarin narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "龙王鲸是一种很早的鲸，身体长长的，在水里能慢慢弯动。看它的尾巴上下摆动，胸前的两片鳍也会转动。",
      "sha256": "7e8ffaeaa0a7bdbbc20f8f67dd5b2e143ba1786728b9132c60f4e808a43d5263",
      "bytes": 1466082
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "6c0769cab9577b4b0963c22538ccd190c1c2ef12ec88c79e94dc44c5a5422556",
      "bytes": 102525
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
      "title": "Basilosaurus English narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "Basilosaurus was an early whale with a very long body. Watch its tail rise and fall as the two front flippers turn.",
      "sha256": "a448c8d53da27c274d0abda83e183a9f519b997b14eb783df42977d3f16c6294",
      "bytes": 1232232
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "9f75d123b1bedd5f3fd6e166c691741dcd5987a5071580bfd2bfbe67af276d27",
      "bytes": 86205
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
