import { NarrationController } from '../src/audio/narration-controller'

it('can replay a committed track after a network failure but keeps corrupt audio unavailable', async () => {
  let audio: HTMLAudioElement
  const controller = new NarrationController({
    createMedia: () => (audio = document.createElement('audio')),
  })
  controller.commit({ animalId: 'oviraptor', source: 'gallery.mp3' })
  expect(await controller.toggle()).toEqual({ status: 'playing' })
  controller.reset()
  const interrupted = audio!
  Object.defineProperty(interrupted, 'error', { value: { code: 2, message: 'Network read failed' } })
  interrupted.dispatchEvent(new Event('error'))
  expect(controller.getSnapshot().availability).toBe('available')
  expect(await controller.toggle()).toEqual({ status: 'playing' })
  expect(audio!).not.toBe(interrupted)

  Object.defineProperty(audio!, 'error', { value: { code: 3, message: 'Invalid audio' } })
  audio!.dispatchEvent(new Event('error'))
  expect(controller.getSnapshot().availability).toBe('undecodable')
  expect((await controller.toggle()).status).toBe('unavailable')
  controller.destroy()
})
