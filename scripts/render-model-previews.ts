/// <reference lib="dom" />

import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

import { chromium } from 'playwright'
import sharp from 'sharp'
import { createServer, type ViteDevServer } from 'vite'

import {
  MODEL_PREVIEW_CONTRACT_VERSION,
  MODEL_PREVIEW_MANIFEST_FILE,
  modelPreviewProfiles,
  type ModelPreviewManifest,
  type ModelPreviewProfileKey,
} from '../src/viewer/model-preview-profiles'
import {
  fileFingerprint,
  modelPreviewOutputDirectory,
  modelPreviewSourceModel,
  parseModelPreviewTarget,
  repositoryRoot,
  requestedAnimalIds,
  resolveRequestedAnimalIds,
  sha256,
} from './model-preview-assets'

const arguments_ = process.argv.slice(2)
const target = parseModelPreviewTarget(arguments_)
const animalIds = await resolveRequestedAnimalIds(
  target,
  requestedAnimalIds(arguments_),
)

let server: ViteDevServer | undefined
const browser = await chromium.launch({ headless: !arguments_.includes('--headed') })

try {
  server = await createServer({
    configFile: resolve(repositoryRoot, 'vite.config.ts'),
    mode: target === 'review' ? 'review' : 'model-still',
    ...(target === 'production' && process.env.MUSEUM_RELEASE_CANDIDATE === '1'
      ? { define: { __MUSEUM_RELEASE_CANDIDATE__: 'true' } }
      : {}),
    server: {
      host: '127.0.0.1',
      port: 0,
      strictPort: false,
      // Keep the loaded model stable while other exhibits are being prepared.
      watch: null,
      hmr: false,
    },
  })
  await server.listen()
  const origin = server.resolvedUrls?.local[0]
  if (!origin) {
    throw new Error('Vite did not expose a local model preview URL.')
  }

  const context = await browser.newContext({
    deviceScaleFactor: 2,
    viewport: {
      width: modelPreviewProfiles[0].referenceWidth,
      height: modelPreviewProfiles[0].referenceHeight,
    },
  })
  const page = await context.newPage()

  for (const animalId of animalIds) {
    const modelPath = modelPreviewSourceModel(target, animalId)
    const sourceModel = await fileFingerprint(modelPath)
    const firstProfile = modelPreviewProfiles[0]
    await page.setViewportSize({
      width: firstProfile.referenceWidth,
      height: firstProfile.referenceHeight,
    })
    await page.goto(`${origin}?animal=${encodeURIComponent(animalId)}`, {
      waitUntil: 'domcontentloaded',
    })
    await page.waitForFunction(
      (expectedId) =>
        document
          .querySelector('#museum-experience')
          ?.getAttribute('data-ready-animal-id') === expectedId,
      animalId,
      { timeout: 60_000 },
    )
    await page.addStyleTag({
      content: `
        html,
        body,
        #root,
        .museum-page,
        .museum-experience,
        .stage-panel,
        .viewer-stage,
        .model-viewport,
        .viewer-host {
          background: transparent !important;
        }
        .museum-experience > :not(.stage-panel),
        .stage-panel > :not(.viewer-stage) {
          visibility: hidden !important;
        }
        .model-composition-frame > * {
          visibility: hidden !important;
        }
        .viewer-host::after {
          opacity: 0 !important;
          backdrop-filter: none !important;
          -webkit-backdrop-filter: none !important;
        }
      `,
    })

    const outputDirectory = modelPreviewOutputDirectory(target, animalId)
    await mkdir(outputDirectory, { recursive: true })
    const profileEntries: Array<
      readonly [ModelPreviewProfileKey, ModelPreviewManifest['profiles'][ModelPreviewProfileKey]]
    > = []
    let presentationSignature: string | undefined

    for (const profile of modelPreviewProfiles) {
      await page.setViewportSize({
        width: profile.referenceWidth,
        height: profile.referenceHeight,
      })
      const viewport = page.locator('.model-viewport')
      const compositionFrame = page.locator('.model-composition-frame')
      await viewport.waitFor({ state: 'visible' })
      await compositionFrame.waitFor({ state: 'visible' })
      await page.waitForFunction(
        (expectedProfile) =>
          document
            .querySelector('.model-viewport')
            ?.getAttribute('data-preview-profile') === expectedProfile,
        profile.key,
      )
      await page.waitForFunction((id) => {
        const canvas = document.querySelector<HTMLCanvasElement>('.viewer-canvas') as
          | (HTMLCanvasElement & { __museumReviewSetAnimationTime?: (time: number) => boolean })
          | null
        return document.querySelector('#museum-experience')?.getAttribute('data-ready-animal-id') === id &&
          canvas?.__museumReviewSetAnimationTime?.(0)
      }, animalId, { timeout: 60_000 }).catch(async (cause: unknown) => {
        const diagnostic = await page.locator('.viewer-canvas').evaluate((canvas: HTMLCanvasElement) => ({
          state: { ...canvas.dataset },
          hasFreezeHook: '__museumReviewSetAnimationTime' in canvas,
        })).catch(() => 'Canvas unavailable.')
        throw new Error(`${animalId}: could not freeze the rendered model: ${JSON.stringify(diagnostic)}`, { cause })
      })
      await page.waitForFunction(() => {
        const canvas = document.querySelector<HTMLCanvasElement>('.viewer-canvas')
        const compositionFrame = document.querySelector<HTMLElement>(
          '.model-composition-frame',
        )
        return Boolean(
          canvas &&
            compositionFrame &&
            Number(canvas.dataset.compositionWidth) ===
              Math.round(compositionFrame.clientWidth) &&
            Number(canvas.dataset.compositionHeight) ===
              Math.round(compositionFrame.clientHeight),
        )
      })
      await page.evaluate(
        () =>
          new Promise<void>((resolveFrame) => {
            requestAnimationFrame(() => requestAnimationFrame(() => resolveFrame()))
          }),
      )

      const signature = await page
        .locator('.viewer-canvas')
        .getAttribute('data-preview-presentation-signature')
      if (!signature) {
        throw new Error(`${animalId}: renderer did not expose a signature.`)
      }
      if (presentationSignature && presentationSignature !== signature) {
        throw new Error(`${animalId}: presentation changed between profiles.`)
      }
      presentationSignature = signature

      const rawScreenshot = await compositionFrame.screenshot({
        animations: 'disabled',
        omitBackground: true,
        type: 'png',
      })
      const encoded = await sharp(rawScreenshot)
        .resize(profile.width, profile.height, { fit: 'fill' })
        .webp({ effort: 6, lossless: true })
        .toBuffer()
      const image = sharp(encoded)
      if (!(await image.metadata()).hasAlpha || (await image.stats()).channels[3]?.min !== 0) {
        throw new Error(`${animalId}/${profile.fileName}: the model capture has an opaque background.`)
      }
      const outputPath = resolve(outputDirectory, profile.fileName)
      await writeFile(outputPath, encoded)
      profileEntries.push([
        profile.key,
        {
          bytes: encoded.byteLength,
          fileName: profile.fileName,
          height: profile.height,
          sha256: sha256(encoded),
          width: profile.width,
        },
      ])
    }

    if (!presentationSignature) {
      throw new Error(`${animalId}: no previews were generated.`)
    }
    if ((await fileFingerprint(modelPath)).sha256 !== sourceModel.sha256) {
      throw new Error(`${animalId}: the source model changed during capture. Regenerate these profiles.`)
    }
    const manifest: ModelPreviewManifest = {
      animalId,
      contractVersion: MODEL_PREVIEW_CONTRACT_VERSION,
      generatedAt: new Date().toISOString(),
      presentationSignature,
      profiles: Object.fromEntries(profileEntries) as ModelPreviewManifest['profiles'],
      sourceModel,
      target,
    }
    await writeFile(
      resolve(outputDirectory, MODEL_PREVIEW_MANIFEST_FILE),
      `${JSON.stringify(manifest, null, 2)}\n`,
      'utf8',
    )
    console.log(
      `Generated ${modelPreviewProfiles.length} ${target} previews: ${animalId}`,
    )
  }

  await context.close()
} finally {
  await browser.close()
  await server?.close()
}
