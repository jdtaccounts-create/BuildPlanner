<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { DcFrostPanel } from '@dofus-companion/ui'
import type { DataConfig, Directions, DofusSprite, SpritePlayback } from 'd3-ts-renderer'
import { createCharacterRenderRequest, type CharacterAppearanceSelection, type CharacterGender, type CharacterRenderRequest } from '../domain/characterAppearance'

const props = withDefaults(defineProps<{
  classKey: string
  gender: CharacterGender
  orientation: number
  equipmentItemIds?: readonly number[]
  appearanceItemIds?: readonly number[]
  appearance?: CharacterAppearanceSelection
  mountItemId?: number | null
  fallbackSrc: string
  alt: string
}>(), {
  equipmentItemIds: () => [],
  mountItemId: null,
})

const canvas = ref<HTMLCanvasElement | null>(null)
const canvasEpoch = ref(0)
const renderState = ref<'fallback' | 'loading' | '3d' | 'error'>('fallback')
const renderError = ref('')
const renderNotice = ref('')
const renderRequest = ref(createRequest())
const RENDER_OPERATION_TIMEOUT_SECONDS = 190
const RENDER_OPERATION_TIMEOUT_MS = RENDER_OPERATION_TIMEOUT_SECONDS * 1_000
// The library draws at canvas-buffer resolution; the UI presents the model at
// up to 430 CSS pixels, so render at 2x physical resolution before downscaling.
const RENDER_SUPERSAMPLE_FACTOR = 2
const RENDER_MAX_OUTPUT_SIZE = 1_440
let playback: SpritePlayback | null = null
let sprite: DofusSprite | null = null
let activeLook = ''
let activeSourceKey = ''
let activeOrientation = -1
let renderGeneration = 0
let configuredSourceKey = ''
let renderQueue: Promise<void> = Promise.resolve()
let rendererCanvas: HTMLCanvasElement | null = null
let rendererCanvasContextAttempted = false
let disposed = false

function withRenderTimeout<T>(operation: Promise<T>, deadline: number): Promise<T> {
  const remainingMs = deadline - Date.now()
  const timeoutMessage = `Le rendu 3D a dépassé son délai de préparation de ${RENDER_OPERATION_TIMEOUT_SECONDS} secondes.`
  if (remainingMs <= 0) return Promise.reject(new Error(timeoutMessage))

  let timeoutId = 0
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = window.setTimeout(
      () => reject(new Error(timeoutMessage)),
      remainingMs,
    )
  })
  return Promise.race([operation, timeout]).finally(() => window.clearTimeout(timeoutId))
}

function renderOutputSize(): number {
  const displayHeight = canvas.value?.getBoundingClientRect().height || 430
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
  return Math.min(
    RENDER_MAX_OUTPUT_SIZE,
    Math.max(1, Math.ceil(displayHeight * pixelRatio * RENDER_SUPERSAMPLE_FACTOR)),
  )
}

function createRequest() {
  return createCharacterRenderRequest({
    classKey: props.classKey,
    gender: props.gender,
    orientation: props.orientation,
    equipmentItemIds: props.equipmentItemIds,
    appearanceItemIds: props.appearanceItemIds,
    appearance: props.appearance,
    mountItemId: props.mountItemId,
  })
}

type RendererSource = Pick<DataConfig, 'strategy' | 'basePath'>

function collectLookResources(lookString: string): { boneIds: number[]; skinIds: number[] } {
  const bones = new Set<number>()
  const skins = new Set<number>()
  const lookPattern = /\{(\d+)\|([^|}]*)\|/g
  for (const match of lookString.matchAll(lookPattern)) {
    const boneId = Number(match[1])
    if (Number.isSafeInteger(boneId) && boneId > 0) bones.add(boneId)
    for (const value of match[2]!.split(',')) {
      const skinId = Number(value)
      if (Number.isSafeInteger(skinId) && skinId > 0) skins.add(skinId)
    }
  }
  return { boneIds: [...bones], skinIds: [...skins] }
}

async function resolveRendererSource(lookString: string): Promise<RendererSource | null> {
  const liveExtractUrl = import.meta.env.VITE_DOFUS_RENDERER_LIVE_EXTRACT_URL?.trim()
  if (import.meta.env.DEV && liveExtractUrl) {
    return { strategy: 'LE', basePath: liveExtractUrl }
  }

  if (typeof window === 'undefined' || !('__TAURI_INTERNALS__' in window)) return null
  const { convertFileSrc, invoke } = await import('@tauri-apps/api/core')
  const assetsPath = await invoke<string | null>(
    'prepare_character_renderer_assets',
    collectLookResources(lookString),
  )
  if (!assetsPath) return null
  return {
    strategy: 'url',
    basePath: `${convertFileSrc(assetsPath).replace(/\/?$/, '/')}`,
  }
}

function loseCanvasContext(): void {
  const element = rendererCanvas
  if (!element || !rendererCanvasContextAttempted) return
  const context = element.getContext('webgl2') || element.getContext('webgl')
  context?.getExtension('WEBGL_lose_context')?.loseContext()
  rendererCanvas = null
  rendererCanvasContextAttempted = false
}

async function discardCurrentRenderer(recreateCanvas: boolean): Promise<void> {
  playback?.stop()
  playback = null
  loseCanvasContext()
  sprite = null
  activeLook = ''
  activeSourceKey = ''
  activeOrientation = -1
  if (recreateCanvas && !disposed) {
    canvasEpoch.value += 1
    await nextTick()
  }
}

function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
}

function renderErrorDetails(stage: string, error: unknown): string {
  const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error)
  return `${stage} — ${detail}`.slice(0, 1200)
}

function scheduleRender(): void {
  if (disposed) return
  const generation = ++renderGeneration
  const request = createRequest()
  renderRequest.value = request
  renderQueue = renderQueue.then(
    () => renderCharacter(generation, request),
    () => renderCharacter(generation, request),
  )
}

async function renderCharacter(generation: number, request: CharacterRenderRequest): Promise<void> {
  if (generation !== renderGeneration) return
  const deadline = Date.now() + RENDER_OPERATION_TIMEOUT_MS
  const lookString = request.mountedLook || request.baseLook
  if (!lookString) {
    await discardCurrentRenderer(Boolean(sprite))
    renderState.value = 'fallback'
    renderNotice.value = ''
    return
  }

  const direction = Math.max(0, Math.min(7, request.orientation)) as Directions
  if (playback && sprite && activeLook === lookString && activeSourceKey
    && activeOrientation === direction) return
  if (playback && sprite && activeLook === lookString && activeSourceKey) {
    try {
      await withRenderTimeout(playback.play(sprite, {
        animName: 'AnimStatique',
        direction,
        scale: 1,
        forcedSize: renderOutputSize(),
        audio: false,
      }), deadline)
      if (generation !== renderGeneration) return
      activeOrientation = direction
      renderState.value = '3d'
    } catch (error) {
      renderError.value = renderErrorDetails('Changement d’orientation', error)
      console.error('[BuildPlanner] Dofus 3D orientation update failed', error)
      renderNotice.value = 'Le changement d’orientation du modèle 3D a échoué.'
      await discardCurrentRenderer(true)
      renderState.value = 'error'
    }
    return
  }

  renderState.value = 'loading'
  renderError.value = ''
  renderNotice.value = ''
  const loadingNoticeTimer = window.setTimeout(() => {
    if (generation === renderGeneration && renderState.value === 'loading') {
      renderNotice.value = 'Chargement du personnage…'
    }
  }, 700)
  const loadingResourceNoticeTimer = window.setTimeout(() => {
    if (generation === renderGeneration && renderState.value === 'loading') {
      renderNotice.value = 'Chargement des ressources du client Dofus…'
    }
  }, 15_000)
  let stage = 'préparation des ressources du client Dofus'
  try {
    const source = await withRenderTimeout(resolveRendererSource(lookString), deadline)
    if (generation !== renderGeneration) return
    if (!source) {
      await discardCurrentRenderer(Boolean(sprite))
      renderState.value = 'fallback'
      renderNotice.value = isTauriRuntime()
        ? 'Ressources du client Dofus introuvables. Le portrait 2D reste affiché.'
        : ''
      return
    }

    stage = 'chargement du moteur 3D'
    const renderer = await import('d3-ts-renderer')
    if (generation !== renderGeneration) return
    stage = 'lecture du Look du personnage'
    const parsedLook = renderer.Look.fromString(lookString)

    const sourceKey = `${source.strategy}:${source.basePath}`
    if (configuredSourceKey !== sourceKey) {
      await discardCurrentRenderer(true)
      if (generation !== renderGeneration) return
      stage = 'configuration du moteur 3D'
      renderer.configure({ ...source, enableAudio: false })
      configuredSourceKey = sourceKey
    }

    if (playback && sprite && activeSourceKey === sourceKey) {
      stage = 'remplacement du Look'
      await withRenderTimeout(playback.replaceLook(parsedLook, {
        animName: 'AnimStatique',
        direction,
        scale: 1,
        forcedSize: renderOutputSize(),
        audio: false,
      }), deadline)
      if (generation !== renderGeneration) {
        await discardCurrentRenderer(true)
        return
      }
    } else {
      const element = canvas.value
      if (!element) return
      rendererCanvas = element
      rendererCanvasContextAttempted = true
      stage = 'création du modèle 3D et chargement de ses assets'
      const nextSprite = await withRenderTimeout(renderer.DofusSprite.create(parsedLook, element), deadline)
      if (generation !== renderGeneration) {
        await discardCurrentRenderer(true)
        return
      }
      const nextPlayback = new renderer.SpritePlayback()
      sprite = nextSprite
      playback = nextPlayback
      stage = 'préparation de la pose de repos du modèle 3D'
      await withRenderTimeout(nextPlayback.play(nextSprite, {
        animName: 'AnimStatique',
        direction,
        scale: 1,
        forcedSize: renderOutputSize(),
        audio: false,
      }), deadline)
      if (generation !== renderGeneration) {
        await discardCurrentRenderer(true)
        return
      }
    }

    if (generation !== renderGeneration) return
    activeLook = lookString
    activeSourceKey = sourceKey
    activeOrientation = direction
    renderState.value = '3d'
    renderNotice.value = ''
  } catch (error) {
    if (generation !== renderGeneration) {
      await discardCurrentRenderer(true)
      return
    }
    renderError.value = renderErrorDetails(stage, error)
    console.error(`[BuildPlanner] Dofus 3D renderer failed during ${stage}`, error)
    renderNotice.value = error instanceof Error
      && (error.message.includes('dépassé son délai') || error.message.includes('a dépassé'))
      ? 'Le rendu 3D prend trop de temps. Le portrait 2D reste affiché.'
      : 'Le rendu 3D a échoué. Le portrait 2D reste affiché.'
    await discardCurrentRenderer(true)
    renderState.value = 'error'
  } finally {
    window.clearTimeout(loadingNoticeTimer)
    window.clearTimeout(loadingResourceNoticeTimer)
  }
}

watch(() => JSON.stringify([
  props.classKey,
  props.gender,
  props.orientation,
  props.mountItemId,
  props.equipmentItemIds || [],
  props.appearanceItemIds || [],
  props.appearance || {},
]), scheduleRender)

onMounted(scheduleRender)

onBeforeUnmount(() => {
  disposed = true
  renderGeneration += 1
  playback?.stop()
  playback = null
  loseCanvasContext()
  sprite = null
})
</script>

<template>
  <div
    class="character-render-layer"
    :data-character-render-key="renderRequest.cacheKey"
    :data-character-look="renderRequest.mountedLook || renderRequest.baseLook || undefined"
    :data-character-skins="renderRequest.equipmentSkinIds.join(',') || undefined"
    :data-character-render-status="renderState"
    :title="renderState === 'error' ? renderError : undefined"
  >
    <img
      v-if="renderState !== '3d'"
      class="portrait-model renderstate-preview"
      :src="fallbackSrc"
      :alt="alt"
    >
    <canvas
      ref="canvas"
      :key="canvasEpoch"
      class="portrait-canvas dofus-character-canvas"
      :class="{ 'is-ready': renderState === '3d' }"
      role="img"
      :aria-hidden="renderState !== '3d' ? 'true' : undefined"
      :aria-label="alt"
    />
    <DcFrostPanel
      v-if="renderNotice"
      as="div"
      class="character-render-status"
      role="status"
      :aria-live="renderState === 'error' ? 'assertive' : 'polite'"
      :title="renderError || undefined"
    >
      {{ renderNotice }}
      <div
        v-if="renderState === 'error' && renderError"
        class="character-render-error"
      >
        {{ renderError }}
      </div>
      <button
        v-if="renderState === 'error'"
        class="character-render-retry"
        type="button"
        @click="scheduleRender"
      >
        Réessayer le rendu 3D
      </button>
    </DcFrostPanel>
  </div>
</template>
