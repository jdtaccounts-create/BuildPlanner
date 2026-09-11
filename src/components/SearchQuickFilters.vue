<script setup lang="ts">
import CharacteristicFieldButton from './CharacteristicFieldButton.vue'
import type { CharacteristicFilterState } from '../compositions/characteristicFieldButton'

defineProps<{ columns: { key: string; label: string; icon: string; state: CharacteristicFilterState; formattedValue: string }[][] }>()
defineEmits<{ click: [key: string]; wheel: [key: string, event: WheelEvent] }>()
</script>

<template>
  <aside class="bp-geo-quick-filters" aria-label="Filtres rapides de caractéristiques">
    <div v-for="(column, index) in columns" :key="index" class="bp-geo-quick-column">
      <CharacteristicFieldButton v-for="stat in column" :key="stat.key" :data-characteristic-key="stat.key"
        :label="stat.label" :icon="stat.icon" :state="stat.state" :formatted-value="stat.formattedValue"
        @click="$emit('click', stat.key)" @wheel="$emit('wheel', stat.key, $event)" />
    </div>
  </aside>
</template>
