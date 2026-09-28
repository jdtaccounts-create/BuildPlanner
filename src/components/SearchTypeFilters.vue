<script setup lang="ts">
import { DcCompactControl } from '@dofus-companion/ui'
import { searchTypeFilterAccessibleName, unavailableSearchTypeFilterAccessibleName, type SearchTypeFilterState } from '../compositions/searchQuickFilters'

defineProps<{
  types: { key: string; label: string; image: string; icon: string; state: SearchTypeFilterState; unavailableFor?: string }[]
}>()
defineEmits<{ cycleType: [key: string] }>()
</script>

<template>
  <div class="search-quick-types" role="group" aria-label="Types d’équipements">
    <DcCompactControl v-for="type in types" :key="type.key" class="search-quick-type"
      :data-type-key="type.key" :data-filter-state="type.state"
      :data-availability="type.unavailableFor ? 'unavailable' : 'available'"
      :aria-disabled="type.unavailableFor ? 'true' : undefined"
      :aria-label="type.unavailableFor
        ? unavailableSearchTypeFilterAccessibleName(type.label, type.unavailableFor)
        : searchTypeFilterAccessibleName(type.label, type.state)"
      :data-app-tooltip="type.unavailableFor
        ? unavailableSearchTypeFilterAccessibleName(type.label, type.unavailableFor)
        : `${searchTypeFilterAccessibleName(type.label, type.state)} · Clic : changer d’état`"
      @click="!type.unavailableFor && $emit('cycleType', type.key)">
      <img v-if="type.image" :src="type.image" alt="">
      <span v-else class="material-icons" aria-hidden="true">{{ type.icon }}</span>
    </DcCompactControl>
  </div>
</template>

<style scoped>
.search-quick-types {
  grid-column: 1;
  grid-row: 1;
  display: flex;
  flex-wrap: nowrap;
  width: max-content;
  gap: var(--dc-space-content);
}
.search-quick-type {
  flex: none;
  width: var(--dc-control-compact-height);
  padding: 0;
  display: grid;
  place-items: center;
}
/* Human-requested local reuse of characteristic-filter border semantics.
   NON COVERED: only these 27 controls, no new DS state. Remove this local
   pigment binding if a shared include/exclude contract replaces it.
   DcCompactControl retains material, dimensions and focus ownership. */
.search-quick-type[data-filter-state='included'] {
  border-color: var(--success);
}
.search-quick-type[data-filter-state='excluded'] {
  border-color: var(--dc-danger);
}
.search-quick-type[aria-disabled='true'] {
  cursor: not-allowed;
}
.search-quick-type[aria-disabled='true'] img,
.search-quick-type[aria-disabled='true'] .material-icons {
  opacity: var(--dc-deemphasized-opacity);
}
.search-quick-type img,
.search-quick-type .material-icons {
  width: var(--dc-action-icon-size);
  height: var(--dc-action-icon-size);
  object-fit: contain;
}
.search-quick-type .material-icons {
  font-size: var(--dc-action-icon-size);
}
</style>
