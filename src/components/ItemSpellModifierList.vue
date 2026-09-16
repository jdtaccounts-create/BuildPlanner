<script setup lang="ts">
import type { ItemSpellModifierView } from '../compositions/itemSpellModifierPresentation'
import ItemSpellModifierRows from './ItemSpellModifierRows.vue'
defineProps<{ modifiers: ItemSpellModifierView[] }>()
</script>

<template>
  <section v-if="modifiers.length" class="equipment-special-effects" aria-label="Modificateurs de sorts">
    <ItemSpellModifierRows :modifiers="modifiers" />
  </section>
</template>
