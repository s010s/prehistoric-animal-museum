import type { AssetProvenance } from '../../types'

export const provenance = [
  {
    "assetPath": "model/model.glb",
    "kind": "model",
    "source": {
      "type": "third-party",
      "title": "Archelon 3D model",
      "author": "Leon Made This / s010s",
      "url": "https://github.com/s010s/lowpoly-vault/blob/a4e316f33fa5deacfce79dc037384bc2eb8308db/assets/additions/archelon/phase3-metric-yaw-20261126/model.glb",
      "accessedOn": "2026-11-28",
      "sha256": "c68bcaf0b598863df22a1b1a9509947c0868cb880783a86bd956602f45c694d3",
      "bytes": 1852588
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "9a52ccbcfff2a8652f0812ec2158d7904cbbe2e66564233912a66a3f2795b53d",
      "bytes": 4595056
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
      "title": "Archelon habitat, landscape",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Late Cretaceous Western Interior Seaway, luminous clean turquoise shelf water column.” […] “Generate one single horizontal 16:9 artwork.”",
      "sha256": "35700df383745d137decf71e12ba8c7db69882bbe8792851506e83e58ad31795",
      "bytes": 1789759
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "1dca631a23ac9495663a5dfeb05aba3ae6807db7be189040f2d1b2496bf3e4e0",
      "bytes": 64726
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
      "title": "Archelon habitat, portrait",
      "tool": "OpenAI ImageGen",
      "generatedOn": "2026-11-28",
      "prompt": "Excerpts from the original generation prompt. “Late Cretaceous Western Interior Seaway, luminous clean turquoise shelf water column.” […] “Generate one single tall vertical 9:16 artwork.”",
      "sha256": "269add0e80e6ac6703d709fc8535d6e295874821779592157888caeb5f356323",
      "bytes": 1762421
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "87a13b74d29fd79ae068f4a3193ec574ec22225cc9fd0f13e2be31a188a2bff5",
      "bytes": 64550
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
      "title": "Archelon gallery poster",
      "generatedOn": "2026-12-01",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 36/24 seconds from the gallery opening yaw of 25 degrees for the transparent landscape poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "75ed8c516fdc91dea24941391fe8a6fcf975c602b335e00589f3cd1f64509847",
      "bytes": 53820
    },
    "modifications": [
      "Rendered Idle at 36/24 seconds from the gallery opening yaw of 25 degrees for the transparent landscape poster."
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
      "title": "Archelon gallery poster",
      "generatedOn": "2026-12-01",
      "inputAssetPaths": [
        "model/model.glb"
      ],
      "method": "Rendered Idle at 36/24 seconds from the gallery opening yaw of 25 degrees for the transparent portrait poster."
    },
    "license": {
      "spdx": "CC-BY-4.0",
      "name": "Creative Commons Attribution 4.0 International",
      "url": "https://creativecommons.org/licenses/by/4.0/"
    },
    "runtime": {
      "sha256": "e30dc122d58e48d9f5dd0bb8b55b5d7cd7eb7ca2e5d306858c46594aaa8067a1",
      "bytes": 13588
    },
    "modifications": [
      "Rendered Idle at 36/24 seconds from the gallery opening yaw of 25 degrees for the transparent portrait poster."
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
      "title": "Archelon collection card",
      "generatedOn": "2026-12-01",
      "inputAssetPaths": [
        "model/model.glb",
        "backgrounds/landscape.webp"
      ],
      "method": "Rendered Idle at 36/24 seconds from the gallery opening yaw of 25 degrees and composited the model over its landscape habitat."
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "de21344fa92db4a9446a758b920a0e267e234d9ad95ba43f5f928404c46679ed",
      "bytes": 15858
    },
    "modifications": [
      "Rendered Idle at 36/24 seconds from the gallery opening yaw of 25 degrees and composited the model over its landscape habitat."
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
      "title": "Archelon Mandarin narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "古巨龟的背壳宽宽的，两只前鳍像一双桨。往前游的时候，那一对长鳍会在水里慢慢划过。",
      "sha256": "407c503d230882548ad5ffbe8f4ca5f99b112300fc9537e63cad786a35bd3e22",
      "bytes": 1226448
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "3d107b4730c52d77abdf59909cbfb3f1b79a9cf07fc65cf3d2a03e6c83383a66",
      "bytes": 85725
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
      "title": "Archelon English narration",
      "tool": "Qwen3-TTS CustomVoice",
      "model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
      "revision": "85e237c12c027371202489a0ec509ded67b5e4b5; Serena",
      "generatedOn": "2026-11-28",
      "prompt": "Archelon had a wide shell and two front flippers shaped like long paddles. Watch those flippers sweep through the water as it swims.",
      "sha256": "f025c3903128a7698e2252b024b9bc30cccdcfae536f8f6417d974efd1d3dd73",
      "bytes": 1363848
    },
    "license": {
      "spdx": "CC-BY-NC-SA-4.0",
      "name": "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International",
      "url": "https://creativecommons.org/licenses/by-nc-sa/4.0/"
    },
    "runtime": {
      "sha256": "fc84c84976c03cd6a1bf30579d7b4313d53b7cf5296ce7c322869ef168b1a237",
      "bytes": 95325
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
