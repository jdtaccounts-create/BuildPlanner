import { computed, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import { DC_GEOMETRY_METRIC_PROPERTIES, type DcGeometryMetricProperty } from '@dofus-companion/ui'
import { deriveBuildGeometry, distributePixelRemainder } from './buildGeometry'

export type UiGeometryReference = Record<DcGeometryMetricProperty, number>

/** Public physical UI tokens also drive unscaled, measured overlays. */
export function readUiReferencePixels(property: string, element: Element = document.documentElement): number {
  const value = getComputedStyle(element).getPropertyValue(property).trim()
  if (!/^\d+(?:\.\d+)?px$/.test(value) || Number.parseFloat(value) <= 0) throw new Error(`Invalid UI geometry metric ${property}: ${value}`)
  return Number.parseFloat(value)
}

/** Read the unprojected document root, never a scaled descendant. CSS is the
 * only source of UI reference values; invalid package lengths fail visibly. */
export function readUiGeometryReference(element: Element): UiGeometryReference {
  return Object.fromEntries(DC_GEOMETRY_METRIC_PROPERTIES.map(property => {
    return [property, readUiReferencePixels(property, element)]
  })) as UiGeometryReference
}

export function projectUiGeometry(reference: UiGeometryReference, scale: number): Record<string, string> {
  if (!Number.isFinite(scale) || scale <= 0) throw new RangeError('UI geometry scale must be finite and positive')
  // Each length starts from the unrounded UI reference, including multiline
  // line boxes. Never derive a line box from an already rounded font size.
  return Object.fromEntries(DC_GEOMETRY_METRIC_PROPERTIES.map(property => [property, `${Math.round(reference[property] * scale)}px`]))
}

export function useBuildGeometry() {
  const width = shallowRef(window.innerWidth)
  const uiReference = readUiGeometryReference(document.documentElement)
  const header = shallowRef<HTMLElement | null>(null)
  let frame = 0
  let headerFrame = 0
  let observer: ResizeObserver | undefined
  const reconcileHeader = () => {
    cancelAnimationFrame(headerFrame)
    headerFrame = requestAnimationFrame(() => {
      const host = header.value, group = host?.firstElementChild
      if (!host || !group) return
      // Reads -> parent/child space budget -> one gutter write. Never resize
      // the intrinsic build-name field, nor offset/transform a control.
      const available = host.getBoundingClientRect().width
      const used = group.getBoundingClientRect().width
      const gutters = distributePixelRemainder(Math.max(0, Math.round(available - used)), 2, width.value - 1920)
      host.style.setProperty('--bp-geo-header-leading-space', `${gutters[0]}px`)
    })
  }
  watch(header, host => {
    observer?.disconnect()
    if (!host?.firstElementChild) return
    observer = new ResizeObserver(reconcileHeader)
    observer.observe(host, { box: 'border-box' })
    observer.observe(host.firstElementChild, { box: 'border-box' })
    reconcileHeader()
  }, { flush: 'post' })
  const resize = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => { width.value = window.innerWidth })
  }
  onMounted(() => { window.addEventListener('resize', resize) })
  onBeforeUnmount(() => {
    cancelAnimationFrame(frame); cancelAnimationFrame(headerFrame); observer?.disconnect()
    window.removeEventListener('resize', resize)
  })
  const geometry = computed(() => deriveBuildGeometry(width.value, uiReference['--dc-item-media-primary-size-48']))
  return {
    header,
    style: computed(() => geometry.value.variables),
    uiStyle: computed(() => projectUiGeometry(uiReference, geometry.value.scale)),
  }
}
