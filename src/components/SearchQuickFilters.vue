<script setup lang="ts">
import { DcCompactControl, DcScrollArea } from '@dofus-companion/ui'
import CharacteristicFieldButton from './CharacteristicFieldButton.vue'
import SearchLevelRangeControl from './SearchLevelRangeControl.vue'
import type { CharacteristicFilterState } from '../compositions/characteristicFieldButton'
import type { SearchLevelBound, SearchLevelRange } from '../compositions/searchLevelRange'

defineProps<{
  columns: { key: string; label: string; icon: string; state: CharacteristicFilterState; formattedValue: string }[][]
  levelRange: SearchLevelRange
}>()
defineEmits<{
  click: [key: string]; wheel: [key: string, event: WheelEvent]
  levelWheel: [bound: SearchLevelBound, event: WheelEvent]; resetLevel: []; resetFilters: []
}>()
</script>

<template>
  <DcScrollArea class="search-quick-filters-scroll" label="Filtres rapides de caractéristiques" visual-cue="edge-fade">
    <aside class="search-quick-filters-body" aria-label="Filtres Search">
      <div class="bp-geo-quick-filters" aria-label="Filtres rapides de caractéristiques">
        <div v-for="(column, index) in columns" :key="index" class="bp-geo-quick-column">
          <CharacteristicFieldButton v-for="stat in column" :key="stat.key" :data-characteristic-key="stat.key"
            :label="stat.label" :icon="stat.icon" :state="stat.state" :formatted-value="stat.formattedValue"
            @click="$emit('click', stat.key)" @wheel="$emit('wheel', stat.key, $event)" />
        </div>
      </div>
      <div class="search-secondary-filters">
        <SearchLevelRangeControl :range="levelRange" @wheel="(bound, event) => $emit('levelWheel', bound, event)" @reset="$emit('resetLevel')" />
        <DcCompactControl class="search-reset-filters" aria-label="Réinitialiser les filtres"
          data-app-tooltip="Réinitialiser les filtres sans effacer le texte de recherche"
          @click="$emit('resetFilters')">Réinitialiser</DcCompactControl>
      </div>
    </aside>
  </DcScrollArea>
</template>

<style scoped>
.search-quick-filters-scroll {
  /* The four fixed-width filter tracks exactly fill their scroll viewport.
     Expand only its clipping box into the surrounding Search inset, then
     restore content coordinates with a 2px optical focus reserve. */
  margin: -2px;
  width: calc(100% + 4px);
  max-width: calc(100% + 4px);
}
.search-quick-filters-scroll :deep(.dc-scroll-area__viewport > .dc-scroll-area__content) {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 2px;
}
.search-quick-filters-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--dc-space-content);
  min-width: 0;
}
.search-secondary-filters {
  margin-top: auto;
  display: grid;
  grid-template-columns: var(--bp-geo-quick-tracks);
}
/* Canonical tracks alternate actual columns and remainder-aware gap tracks. */
.search-secondary-filters > :first-child { grid-column: 1 / 4; }
.search-secondary-filters > :last-child { grid-column: 5 / 8; }
.search-secondary-filters > :is(.search-level-range, .search-reset-filters) {
  /* Keep the shared 1px outline + 1px offset inside the clipping scrollport. */
  width: auto;
  margin: 0 2px 2px;
}
.search-reset-filters {
  min-width: 0;
  width: 100%;
}
</style>
