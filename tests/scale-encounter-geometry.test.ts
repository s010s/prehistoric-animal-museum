import { preparePublicIdleContacts, publicIdleContactEntry } from '../src/viewer/public-idle-contacts'
import { snowfieldGroundHeightAtWorld } from '../src/scale-encounter/environments/glacier/snowfield-ground'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { SCALE_ENCOUNTER_DEFINITIONS } from '../src/viewer/scale-encounter'
import { selectedScaleEncounterAnimalIds } from '../src/scale-encounter/types'

describe('scale encounter calibration asset integrity', () => {
  it.each(selectedScaleEncounterAnimalIds.map((animalId) => [animalId, animalId] as const))('keeps the %s model identical to the asset used for scale calibration', (animalId, directory) => {
    const bytes = readFileSync(
      resolve(process.cwd(), `src/content/animals/${directory}/model/model.glb`),
    )
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(
      SCALE_ENCOUNTER_DEFINITIONS[animalId].calibratedModelSha256,
    )
  })

  it.runIf(selectedScaleEncounterAnimalIds.includes('coelodonta'))(
    'keeps all four woolly rhinoceros feet on the rendered snowfield for the complete idle',
    async () => {
      const placement = SCALE_ENCOUNTER_DEFINITIONS.coelodonta.animalPosition
      await preparePublicIdleContacts('coelodonta')
      const contacts = publicIdleContactEntry('coelodonta')!
      for (const frame of contacts.frames) {
        expect(frame.feet).toHaveLength(4)
        for (const foot of frame.feet) {
          const [x, y, z] = foot.center
          const separation = placement.y + y! - snowfieldGroundHeightAtWorld(x!, z!)
          expect(Math.abs(separation)).toBeLessThan(.003)
        }
      }
    },
  )
})
