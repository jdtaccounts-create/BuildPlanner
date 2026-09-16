<script setup lang="ts">
import { computed } from 'vue'
import { compactItemSpellModifier, type ItemSpellModifierView } from '../compositions/itemSpellModifierPresentation'
const props = defineProps<{ modifier: ItemSpellModifierView }>()
const compact = computed(() => compactItemSpellModifier(props.modifier))
</script>

<template>
  <p class="item-spell-modifier" :class="{ 'item-spell-modifier--resolved': compact }"
    :data-modifier-id="modifier.id" :data-effect-id="modifier.effectId"
    role="group" :aria-label="modifier.text"
  >
    <template v-if="compact">
      <span class="item-spell-modifier__spell" aria-hidden="true">
        <img v-if="compact.spellIconPath" class="item-spell-modifier__spell-icon"
          :src="compact.spellIconPath" :data-spell-id="modifier.spellId"
          :data-app-tooltip="modifier.spellName" alt="">
        <span v-else>{{ modifier.spellName }}</span>
      </span>
      <span class="item-spell-modifier__icon" aria-hidden="true">
        <img v-if="modifier.icon" :src="modifier.icon" :data-icon-file="compact.iconFile" alt="">
      </span>
      <span v-if="compact.value" class="item-spell-modifier__numeric" aria-hidden="true">
        <strong class="dc-dense-data-value item-spell-modifier__value">{{ compact.value }}</strong>
        <span v-if="compact.qualifier" class="dc-dense-data-label item-spell-modifier__text">{{ compact.qualifier }}</span>
      </span>
      <span v-else class="dc-dense-data-label item-spell-modifier__text" aria-hidden="true">{{ compact.qualifier }}</span>
    </template>
    <template v-else>{{ modifier.text }}</template>
  </p>
</template>

<style scoped>
/* Local experimental projection: spell/effect icons share two fixed tracks.
   Only numeric rows have an inner value track. Boolean text starts directly
   after the second icon; each label owns its own wrapping indentation.
   A negative cooldown/range delta is not a malus: values remain neutral.
   Source text remains the accessible name; no information depends on the icon. */
.item-spell-modifier {
  margin: 0;
  min-width: 0;
  grid-column: 1 / -1;
  font: var(--dc-type-body);
}
.item-spell-modifier.item-spell-modifier--resolved {
  display: grid;
  grid-template-columns: subgrid;
  align-items: center;
  column-gap: var(--dc-dense-inline-gap);
  font: var(--dc-type-data);
}
.item-spell-modifier__spell,
.item-spell-modifier__icon,
.item-spell-modifier__icon > img {
  width: var(--dc-data-icon-track-size-dense);
  height: var(--dc-data-icon-track-size-dense);
  object-fit: contain;
}
.item-spell-modifier__spell,
.item-spell-modifier__icon { display: grid; place-items: center; }
.item-spell-modifier__numeric {
  min-width: 0;
  display: grid;
  grid-template-columns: var(--item-modifier-value-width, max-content) minmax(0, 1fr);
  align-items: center;
  column-gap: var(--dc-dense-inline-gap);
}
.item-spell-modifier__text { min-width: 0; }
.item-spell-modifier__spell-icon {
  /* Only this name-bearing target participates in the existing tooltip flow.
     Search forwards its click to the unchanged equip command. No new Tab stop. */
  pointer-events: auto;
  width: var(--dc-data-icon-track-size-dense);
  height: var(--dc-data-icon-track-size-dense);
  object-fit: contain;
}
.item-spell-modifier__value { text-align: right; white-space: nowrap; min-width: 0; }
.item-spell-modifier__numeric > .dc-dense-data-value,
.item-spell-modifier .dc-dense-data-label { font: inherit; }
</style>
