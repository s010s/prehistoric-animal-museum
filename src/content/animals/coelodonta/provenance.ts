import type { AssetProvenance } from '../../types'

export const provenance = [
  {
    "assetPath": "model/model.glb",
    "kind": "model",
    "source": {
      "type": "third-party",
      "title": "Woolly rhinoceros 3D model",
      "author": "Leon Made This / s010s",
      "url": "https://github.com/s010s/lowpoly-vault/blob/a4e316f33fa5deacfce79dc037384bc2eb8308db/assets/additions/coelodonta/phase4-smooth-20261126/model.glb",
      "accessedOn": "2026-11-28",
      "sha256": "1f18715dc19f2e9b233a35d8d3cb77e558661dd60ab89f50858da95386a6f4f3",
      "bytes": 2311028
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "3986e78edc46a30a42af401f66c6454d87a5007f3fc0bad9bb1db8ea8b4b75d4",
      "bytes": 3746436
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
      "title": "Coelodonta habitat, landscape",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Open Pleistocene Eurasian mammoth-steppe landscape, wind-smoothed tawny low vegetation and traces of pale snow, very small far low hills and cold silvery daylight.” […] “Generate one single horizontal 16:9 artwork.”",
      "sha256": "0b66103ef125f078b41ea6d03c74591aa49b6b40a2a41957355e4201957b21f6",
      "bytes": 3111105
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "f60e2636a042eccfb442d8bb54297669735d31dcd098d53a44f80d40c072d501",
      "bytes": 335292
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
      "title": "Coelodonta habitat, portrait",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Open Pleistocene Eurasian mammoth-steppe landscape, wind-smoothed tawny low vegetation and traces of pale snow, very small far low hills and cold silvery daylight.” […] “Generate one single tall vertical 9:16 artwork.”",
      "sha256": "ce1d2f6a836939f1f57992937ca11a1caf9f9417ab3de6aaf340815a3efc70eb",
      "bytes": 3002930
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "a1bb550cbc0efcd9c73dfce2c68c09800f0b35fee70ed2766bbb7339e5a24040",
      "bytes": 296414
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
      "title": "Coelodonta gallery poster",
      "generatedOn": "2026-11-30",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 62/24 seconds from the gallery opening yaw of 26 degrees for the transparent landscape poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "fcfd59626e608ec35b3744d51a86e25ed34af4892897f5ca1aa7dd8178d0d802",
      "bytes": 57036
    },
    "modifications": [
      "Rendered Idle at 62/24 seconds from the gallery opening yaw of 26 degrees for the transparent landscape poster."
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
      "title": "Coelodonta gallery poster",
      "generatedOn": "2026-11-30",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 62/24 seconds from the gallery opening yaw of 26 degrees for the transparent portrait poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "5638a88c6ccafb81da3ae8880da1a0314f9c7224a713e7127365445c0e32d00b",
      "bytes": 21098
    },
    "modifications": [
      "Rendered Idle at 62/24 seconds from the gallery opening yaw of 26 degrees for the transparent portrait poster."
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
      "title": "Coelodonta collection card",
      "generatedOn": "2026-11-30",
      "inputAssetPaths": [
        "model/model.glb",
        "backgrounds/landscape.webp"
      ],
      "method": "Rendered Idle at 62/24 seconds from the gallery opening yaw of 26 degrees and composited the model over its landscape habitat."
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "c2cc6d0396f3b5649b2c123607ce525f1b591dd80e9a1170b5a833e9437258fb",
      "bytes": 30226
    },
    "modifications": [
      "Rendered Idle at 62/24 seconds from the gallery opening yaw of 26 degrees and composited the model over its landscape habitat."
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
      "title": "Coelodonta Mandarin narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "寒冷的草原上，有过浑身披着长毛的犀牛。它的鼻子前面有两根角，靠前的那根长一些。",
      "sha256": "8faa80d3eda08938b5f49cc2d8851690e5466d5068a7766c05970eb69db5d0fe",
      "bytes": 1411830
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "e86c2a7be21614b0b650c038c29a00a6912aace1afb93b2aeecf31104ed316c6",
      "bytes": 98685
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
      "title": "Coelodonta English narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "Woolly rhinoceroses lived in cold grasslands and wore thick, shaggy coats. They had two horns above the nose, with the longer one at the front.",
      "sha256": "66632f2edeac08da2b0cc518441a11b4401d12cb2a42e18e08f5ffa16015d432",
      "bytes": 1526436
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "6746e5b77229e2d0c5cb4609a654f89fc79b711a3e3c1b3933a7e757cfe740de",
      "bytes": 106605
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
