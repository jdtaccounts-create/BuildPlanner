<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, watch, type CSSProperties } from 'vue'
import { itemSpellModifierColumns, type ItemSpellModifierView } from '../compositions/itemSpellModifierPresentation'
import ItemSpellModifierRow from './ItemSpellModifierRow.vue'

const props = defineProps<{ modifiers: ItemSpellModifierView[] }>()
const grid = ref<HTMLElement | null>(null)
const columns = shallowRef<CSSProperties>({})
let observer: ResizeObserver | undefined
let frame = 0

function scheduleMeasurement() {
  if (frame || !grid.value) return
  frame = requestAnimationFrame(() => {
    frame = 0
    if (!grid.value) return
    // Read the actual DOM strings/font (including +, -, %) without changing
    // any element's layout. A Range measures text, not the stretched cell.
    const widths = (selector: string) => [...grid.value!.querySelectorAll(selector)].map(element => {
      const range = document.createRange()
      range.selectNodeContents(element)
      return range.getBoundingClientRect().width
    })
    const measured = itemSpellModifierColumns(widths('.item-spell-modifier__value'))
    // Compute ceil(max(rendered widths)) per card, then one idempotent write.
    // The pure-number 36/44 capacities do not describe these signed/% deltas.
    const next: CSSProperties = {
      '--item-modifier-value-width': `${measured.value}px`,
    }
    if (JSON.stringify(next) !== JSON.stringify(columns.value)) columns.value = next
  })
}

watch(grid, element => {
  observer?.disconnect()
  if (!element) return
  observer = new ResizeObserver(scheduleMeasurement)
  observer.observe(element)
  scheduleMeasurement()
}, { flush: 'post' })
watch(() => props.modifiers, scheduleMeasurement, { flush: 'post' })
onMounted(() => {
  void document.fonts.ready.then(scheduleMeasurement)
  document.fonts.addEventListener('loadingdone', scheduleMeasurement)
  window.addEventListener('resize', scheduleMeasurement)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
  document.fonts.removeEventListener('loadingdone', scheduleMeasurement)
  window.removeEventListener('resize', scheduleMeasurement)
})
</script>

<template>
  <div ref="grid" class="item-spell-modifier-rows" :style="columns">
    <ItemSpellModifierRow v-for="modifier in modifiers" :key="modifier.id" :modifier="modifier" />
  </div>
</template>

<style scoped>
/* Two shared icon tracks. Only numeric rows consume the measured value width
   in their inner grid. Preserve the host's vertical rhythm (Search/detail). */
.item-spell-modifier-rows {
  min-width: 0;
  display: grid;
  grid-template-columns: var(--dc-data-icon-track-size-dense) var(--dc-data-icon-track-size-dense) minmax(0, 1fr);
  column-gap: var(--dc-dense-inline-gap);
  row-gap: inherit;
}
</style>
