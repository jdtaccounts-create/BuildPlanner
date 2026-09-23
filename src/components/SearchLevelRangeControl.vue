<script setup lang="ts">
import { computed } from 'vue'
import { DcCompactControl } from '@dofus-companion/ui'
import type { SearchLevelBound, SearchLevelRange } from '../compositions/searchLevelRange'

const props = defineProps<{ range: SearchLevelRange }>()
const emit = defineEmits<{ reset: []; wheel: [bound: SearchLevelBound, event: WheelEvent] }>()
const accessibleName = computed(() => `Niveau : minimum ${props.range.min}, maximum ${props.range.max} — molette à gauche pour le minimum, à droite pour le maximum ; clic ou Entrée pour réinitialiser la plage.`)

function wheel(event: WheelEvent): void {
  const box = (event.currentTarget as HTMLElement).getBoundingClientRect()
  emit('wheel', event.clientX < box.left + box.width / 2 ? 'min' : 'max', event)
}
</script>

<template>
  <DcCompactControl class="search-level-range" :aria-label="accessibleName" :data-app-tooltip="accessibleName"
    @wheel="wheel" @click="emit('reset')">
    <span class="search-level-range__value" aria-hidden="true">{{ range.min }}</span>
    <span aria-hidden="true">-</span>
    <span class="search-level-range__value" aria-hidden="true">{{ range.max }}</span>
  </DcCompactControl>
</template>

<style scoped>
.search-level-range {
  display: grid;
  grid-template-columns: minmax(0, 1fr) max-content minmax(0, 1fr);
  align-items: center;
  min-width: 0;
  width: 100%;
}
.search-level-range__value {
  text-align: center;
  font-variant-numeric: tabular-nums;
}
</style>
