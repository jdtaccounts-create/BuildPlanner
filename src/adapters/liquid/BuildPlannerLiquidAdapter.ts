import { LIQUID_MATERIAL, type FrostReceiver, type LiquidCompositionMode, type LiquidDepth, type LiquidLightEmitter, type LiquidOccluder, type LiquidScene, type LiquidSceneAdapter, type LiquidSurface } from '@dofus-companion/ui/liquid'

const EMITTER_DIFFUSE_RADIUS = LIQUID_MATERIAL.emitter.diffuseRadius
const EMITTER_DIFFUSE_STRENGTH = LIQUID_MATERIAL.emitter.strength
const MAX_LIQUID_LENSES = 6
const SUSPENDED_LIQUID_SURFACE_SELECTOR = '.bp-search-surface-suspended'

function isSuspendedLiquidSurface(element: HTMLElement): boolean {
  return element.closest(SUSPENDED_LIQUID_SURFACE_SELECTOR) !== null
}

/** Ordre de compatibilité : les surfaces primaires restent toujours en dernier. */
export function orderBuildPlannerLiquidPanels<T extends { primary: boolean }>(panels: T[]) {
  return [
    ...panels.filter((panel) => !panel.primary),
    ...panels.filter((panel) => panel.primary),
  ].slice(0, MAX_LIQUID_LENSES)
}

function colorFromCss(value: string): [number, number, number] | null {
  const source = value.trim()
  const hex = source.match(/^#([\da-f]{3}|[\da-f]{6})$/i)
  if (hex) {
    const raw = hex[1].length === 3
      ? hex[1].split('').map((part) => `${part}${part}`).join('')
      : hex[1]
    return [
      Number.parseInt(raw.slice(0, 2), 16) / 255,
      Number.parseInt(raw.slice(2, 4), 16) / 255,
      Number.parseInt(raw.slice(4, 6), 16) / 255,
    ]
  }
  const rgb = source.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i)
  if (!rgb) return null
  return [Number(rgb[1]) / 255, Number(rgb[2]) / 255, Number(rgb[3]) / 255]
}

function rgbDistance(a: [number, number, number], b: [number, number, number]) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
}

export function iconPalette(image: HTMLImageElement): Array<[number, number, number]> | null {
  try {
    const sample = document.createElement('canvas')
    sample.width = 40
    sample.height = 40
    const context = sample.getContext('2d', { willReadFrequently: true })
    if (!context) return null
    context.drawImage(image, 0, 0, sample.width, sample.height)
    const pixels = context.getImageData(0, 0, sample.width, sample.height).data
    const buckets = new Map<string, { color: [number, number, number]; score: number }>()
    for (let index = 0; index < pixels.length; index += 16) {
      const alpha = pixels[index + 3]
      const red = pixels[index]
      const green = pixels[index + 1]
      const blue = pixels[index + 2]
      const high = Math.max(red, green, blue)
      const low = Math.min(red, green, blue)
      const saturation = high - low
      if (alpha < 130 || high < 42 || saturation < 48 || (high > 220 && saturation < 120)) continue
      const key = `${red >> 4}:${green >> 4}:${blue >> 4}`
      const current = buckets.get(key)
      const score = (saturation / 255) * (.35 + high / 255)
      if (current) current.score += score
      else buckets.set(key, { color: [red, green, blue], score })
    }
    const selected: Array<[number, number, number]> = []
    Array.from(buckets.values())
      .sort((a, b) => b.score - a.score)
      .forEach(({ color }) => {
        if (selected.length < 3 && selected.every((candidate) => rgbDistance(candidate, color) > 46)) selected.push(color)
      })
    if (!selected.length) return null
    while (selected.length < 3) selected.push(selected[selected.length - 1])
    return selected
  } catch {
    return null
  }
}

function dominantColor(images: HTMLImageElement[]): [number, number, number] | null {
  const clusters: Array<{ red: number; green: number; blue: number; weight: number }> = []
  images.forEach((image) => {
    const color = iconPalette(image)?.[0]
    if (!color) return
    const cluster = clusters.find((candidate) => rgbDistance(color, [candidate.red, candidate.green, candidate.blue]) < 74)
    if (cluster) {
      cluster.red += color[0]
      cluster.green += color[1]
      cluster.blue += color[2]
      cluster.weight += 1
      return
    }
    clusters.push({ red: color[0], green: color[1], blue: color[2], weight: 1 })
  })
  const chosen = clusters.sort((left, right) => right.weight - left.weight)[0]
  if (!chosen) return null
  return [
    Math.round(chosen.red / chosen.weight),
    Math.round(chosen.green / chosen.weight),
    Math.round(chosen.blue / chosen.weight),
  ]
}

function surfaceFromElement(element: HTMLElement, id: string, composition: LiquidCompositionMode): LiquidSurface {
  const rect = element.getBoundingClientRect()
  const radius = Number.parseFloat(getComputedStyle(element).borderTopLeftRadius)
  return {
    id,
    key: element,
    composition,
    rect: { x: rect.left, y: rect.top, width: rect.width, height: rect.height },
    radius: Number.isFinite(radius) ? radius : LIQUID_MATERIAL.radius,
    exteriorRimOnly: element.hasAttribute('data-liquid-exterior-rim'),
    overlayPlane: composition === 'overlay' && element.dataset.dcOverlayPlane === 'contextual' ? 'contextual' : 'base',
  }
}

/**
 * Le plan est une donnée de composition physique : le DOM hôte est seulement
 * projeté vers l'ordre structurel → Overlay bas → Overlay contextuel.
 */
function liquidDepthFromElement(element: HTMLElement): LiquidDepth {
  const overlay = element.closest<HTMLElement>('[data-liquid-overlay-panel]')
  if (!overlay) return 0
  return overlay.dataset.dcOverlayPlane === 'contextual' ? 2 : 1
}

/**
 * Pont temporaire de BuildPlanner : il maintient les marqueurs et sélecteurs
 * historiques tout en ne transmettant au moteur qu'une scène physique.
 */
export class BuildPlannerLiquidAdapter implements LiquidSceneAdapter {
  private observer: ResizeObserver | null = null
  private contentObserver: MutationObserver | null = null
  private observedSurfaces = new WeakSet<HTMLElement>()
  private callbacks: { invalidate: () => void; render: () => void } | null = null

  getTheme() {
    return document.documentElement.dataset.theme === 'light' ? 'light' as const : 'dark' as const
  }

  getTraceTarget() {
    return Array.from(document.querySelectorAll<HTMLElement>('[data-liquid-primary]'))
      .find((element) => !isSuspendedLiquidSurface(element)) || null
  }

  observe(callbacks: { invalidate: () => void; render: () => void }) {
    this.callbacks = callbacks
    const handleLiquidLayoutChange = () => callbacks.invalidate()
    window.addEventListener('buildplanner:liquid-layout-change', handleLiquidLayoutChange)
    this.observer = new ResizeObserver(callbacks.invalidate)
    const observeGlassSurfaces = () => {
      document.querySelectorAll<HTMLElement>('[data-liquid-panel], [data-liquid-overlay-panel], [data-liquid-emitter], [data-liquid-occluder], [data-frost-surface]').forEach((surface) => {
        if (isSuspendedLiquidSurface(surface)) return
        if (this.observedSurfaces.has(surface)) return
        this.observer?.observe(surface)
        this.observedSurfaces.add(surface)
      })
    }
    observeGlassSurfaces()
    this.contentObserver = new MutationObserver((records) => {
      const relevantChange = records.some((record) => record.type === 'childList'
        || record.attributeName === 'class'
        || (record.attributeName === 'style'
          && record.target instanceof HTMLElement
          && record.target.matches('[data-liquid-panel], [data-liquid-overlay-panel], [data-liquid-emitter], [data-liquid-occluder]')))
      if (!relevantChange) return
      observeGlassSurfaces()
      callbacks.invalidate()
    })
    this.contentObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style'],
    })
    const themeObserver = new MutationObserver(callbacks.render)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => {
      window.removeEventListener('buildplanner:liquid-layout-change', handleLiquidLayoutChange)
      this.observer?.disconnect()
      this.contentObserver?.disconnect()
      themeObserver.disconnect()
      this.callbacks = null
    }
  }

  measureScene(): LiquidScene {
    const liquidPanels = Array.from(document.querySelectorAll<HTMLElement>('[data-liquid-panel]'))
      .filter((panel) => !isSuspendedLiquidSurface(panel))
    const structuralSurfaces = orderBuildPlannerLiquidPanels(liquidPanels.map((panel) => ({
      panel,
      primary: panel.hasAttribute('data-liquid-primary'),
    }))).map(({ panel }, index) => surfaceFromElement(panel, `structural-${index}`, 'structural'))
    const frostReceivers = Array.from(document.querySelectorAll<HTMLElement>('[data-frost-surface]:not(.frost-action):not(.frost-control)'))
      .filter((element) => !isSuspendedLiquidSurface(element))
      .map((element, index): FrostReceiver => {
        const rect = element.getBoundingClientRect()
        return {
          id: `frost-${index}`,
          key: element,
          rect: { x: rect.left, y: rect.top, width: rect.width, height: rect.height },
          longRange: element.hasAttribute('data-frost-long-range'),
          applyCursorLight: (state) => {
            if (!state) {
              element.style.setProperty('--frost-x', '-999px')
              element.style.setProperty('--frost-y', '-999px')
              element.style.setProperty('--frost-proximity', '0')
              return
            }
            element.style.setProperty('--frost-x', `${state.x}px`)
            element.style.setProperty('--frost-y', `${state.y}px`)
            element.style.setProperty('--frost-proximity', `${state.proximity}`)
          },
        }
      })

    this.updateSetPalettes()
    this.updateIconicRelicPalettes()

    const emitters = Array.from(document.querySelectorAll<HTMLElement>('[data-liquid-emitter]'))
      .filter((element) => !isSuspendedLiquidSurface(element))
      .map((element, index): LiquidLightEmitter | null => {
        const rect = element.getBoundingClientRect()
        const styles = getComputedStyle(element)
        const color = colorFromCss(styles.getPropertyValue('--dc-liquid-emitter-color'))
          /* Compatibilité BuildPlanner : les surfaces non migrées utilisent
             encore ces deux propriétés historiques côté adaptateur hôte. */
          || colorFromCss(styles.getPropertyValue('--frost-color'))
          || colorFromCss(styles.getPropertyValue('--set-accent'))
        if (!color || rect.width <= 0 || rect.height <= 0) return null
        const cornerRadius = Number.parseFloat(styles.borderTopLeftRadius)
        return {
          id: `emitter-${index}`,
          rect: { x: rect.left, y: rect.top, width: rect.width, height: rect.height },
          cornerRadius: Number.isFinite(cornerRadius) ? Math.min(cornerRadius, rect.width / 2, rect.height / 2) : 0,
          radius: EMITTER_DIFFUSE_RADIUS,
          strength: EMITTER_DIFFUSE_STRENGTH,
          color,
          depth: liquidDepthFromElement(element),
        }
      })
      .filter((emitter): emitter is LiquidLightEmitter => emitter !== null)

    const occluders = Array.from(document.querySelectorAll<HTMLElement>('[data-liquid-occluder="opaque"]'))
      .filter((element) => !isSuspendedLiquidSurface(element))
      .map((element, index): LiquidOccluder | null => {
        const rect = element.getBoundingClientRect()
        if (rect.width <= 0 || rect.height <= 0) return null
        const radius = Number.parseFloat(getComputedStyle(element).borderTopLeftRadius)
        return {
          id: `occluder-${index}`,
          rect: { x: rect.left, y: rect.top, width: rect.width, height: rect.height },
          radius: Number.isFinite(radius) ? Math.min(radius, rect.width / 2, rect.height / 2) : 0,
          depth: liquidDepthFromElement(element),
          transmission: 0,
        }
      })
      .filter((occluder): occluder is LiquidOccluder => occluder !== null)

    return { theme: this.getTheme(), structuralSurfaces, overlaySurfaces: this.measureOverlaySurfaces(), frostReceivers, emitters, occluders }
  }

  measureOverlaySurfaces() {
    return Array.from(document.querySelectorAll<HTMLElement>('[data-liquid-overlay-panel]'))
      .filter((panel) => !isSuspendedLiquidSurface(panel))
      .slice(0, MAX_LIQUID_LENSES)
      .map((panel, index) => surfaceFromElement(panel, `overlay-${index}`, 'overlay'))
  }

  private updateSetPalettes() {
    document.querySelectorAll<HTMLElement>('[data-set-palette][data-set-id]').forEach((card) => {
      const setId = Number(card.dataset.setId)
      if (!Number.isFinite(setId) || setId <= 0) return
      const images = Array.from(card.querySelectorAll<HTMLImageElement>('.set-bonus-items img, .item-set-piece-card img'))
      const apply = () => {
        const color = dominantColor(images)
        if (!color) return
        const cssColor = `rgb(${color[0]} ${color[1]} ${color[2]})`
        document.querySelectorAll<HTMLElement>(`[data-set-id="${setId}"]`).forEach((element) => {
          element.style.setProperty('--bp-accent-color', cssColor)
          if (element.classList.contains('dc-frost-colored')) element.style.removeProperty('--set-accent')
          else element.style.setProperty('--set-accent', cssColor)
        })
      }
      if (images.every((image) => image.complete && image.naturalWidth)) apply()
      else images.forEach((image) => {
        if (!image.complete && image.dataset.setPalettePending !== 'true') {
          image.dataset.setPalettePending = 'true'
          image.addEventListener('load', () => {
            apply()
            this.callbacks?.invalidate()
          }, { once: true })
        }
      })
    })
  }

  private updateIconicRelicPalettes() {
    document.querySelectorAll<HTMLElement>('[data-accent-profile="icon-dominant"]').forEach((element) => {
      const image = element.querySelector<HTMLImageElement>('.icon-slot-item img')
      if (!image) return
      const apply = () => {
        const colors = iconPalette(image)
        if (!colors) return
        element.style.setProperty('--bp-accent-color', `rgb(${colors[0][0]} ${colors[0][1]} ${colors[0][2]})`)
        element.style.removeProperty('--set-accent')
        element.style.removeProperty('--relic-color-a')
        element.style.removeProperty('--relic-color-b')
        element.style.removeProperty('--relic-color-c')
      }
      if (image.complete && image.naturalWidth) apply()
      else if (image.dataset.relicPalettePending !== 'true') {
        image.dataset.relicPalettePending = 'true'
        image.addEventListener('load', () => {
          apply()
          this.callbacks?.invalidate()
        }, { once: true })
      }
    })
  }
}
