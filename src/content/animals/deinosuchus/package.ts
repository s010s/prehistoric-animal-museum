import type { PublishedAnimalDefinition } from '../../types'
import { en } from './content.en'
import { zhCN } from './content.zh-CN'
import { provenance } from './provenance'

export const animalDefinition = {
  "id": "deinosuchus",
  "kind": "other-prehistoric-animal",
  "habitat": "water",
  "atmosphere": "plains",
  "presentation": {
    "initialYawDegrees": 17,
    "safeAreaPadding": 0.13,
    "portraitSafeAreaPadding": 0.16,
    "preciseBounds": true,
    "shadow": "ground",
    "shadowOpacity": 0.31,
    "toneMappingExposure": 1.1,
    "shadowScale": 0.94,
    "shadowDepthScale": 1.45,
    "sceneHabitat": "land"
  },
  "animation": {
    "clip": "Idle",
    "loop": "repeat",
    "speed": 1
  },
  status: 'published',
  content: { 'zh-CN': zhCN, en },
  narration: {
    "zh-CN": {
      "status": "ready",
      "sourcePath": "audio/narration.zh-CN.mp3",
      "mimeType": "audio/mpeg",
      "speaker": "Serena",
      "language": "Chinese",
      "humanReviewStatus": "pending",
      publicationAuthorization: {"scope":"owner-publication-authorized","recordSha256":"906fd3bc03c7d4df0f9a3545c9766766e0ad4d42f73d1e3b7ec7d40075c63e9a","completeListening":"unverified"}
    },
    "en": {
      "status": "ready",
      "sourcePath": "audio/narration.en.mp3",
      "mimeType": "audio/mpeg",
      "speaker": "Serena",
      "language": "English",
      "humanReviewStatus": "pending",
      publicationAuthorization: {"scope":"owner-publication-authorized","recordSha256":"906fd3bc03c7d4df0f9a3545c9766766e0ad4d42f73d1e3b7ec7d40075c63e9a","completeListening":"unverified"}
    }
  },
  provenance,
} as const satisfies PublishedAnimalDefinition
