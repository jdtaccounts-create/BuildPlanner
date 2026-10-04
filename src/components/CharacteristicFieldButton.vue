<script setup lang="ts">
import { DC_COMPACT_LABELED_NUMBER_CLASS } from '@dofus-companion/ui'
import { characteristicFilterAccessibleName, type CharacteristicFilterState } from '../compositions/characteristicFieldButton'

defineProps<{ label: string; icon: string; state: CharacteristicFilterState; formattedValue: string }>()
defineEmits<{ click: []; wheel: [event: WheelEvent] }>()
</script>

<template>
  <!-- DcCompactLabeledNumber renders a label, not a button. Its public CSS
       contract supplies the single shell; BuildPlanner owns native action semantics. -->
  <button type="button" class="characteristic-field-button" :class="DC_COMPACT_LABELED_NUMBER_CLASS"
    :data-filter-state="state.kind"
    :aria-label="characteristicFilterAccessibleName(label, state, formattedValue)"
    :aria-pressed="state.kind !== 'neutral'"
    :title="characteristicFilterAccessibleName(label, state, formattedValue)"
    @click="$emit('click')" @wheel.prevent.stop="$emit('wheel', $event)">
    <span class="characteristic-field-button__tracks" aria-hidden="true">
      <span class="characteristic-field-button__icon">
        <img v-if="icon" :src="icon" alt="">
      </span>
      <span class="characteristic-field-button__value dc-type-compact"
        :data-negative="state.kind === 'numeric' && state.value < 0">{{ state.kind === 'numeric' ? formattedValue : '' }}</span>
    </span>
  </button>
</template>

<style scoped>
.characteristic-field-button {
  position: relative;
  width: var(--bp-geo-filter-control);
  height: var(--bp-geo-control);
  min-height: var(--bp-geo-control);
  padding: 0;
  cursor: pointer;
  outline: none;
}

/* Human-authorized BuildPlanner composition: LOCAL JUSTIFIED, NON COVERED.
   Only the border pigment changes. Compact labeled number owns shell/focus.
   Numeric/exclusion semantics are product-owned, not a new UI state. */
.characteristic-field-button[data-filter-state='numeric'] {
  border-color: var(--success);
}
.characteristic-field-button[data-filter-state='excluded'] {
  border-color: var(--dc-danger);
}
.characteristic-field-button:focus-visible {
  /* This button composes the shared labeled-number shell, whose focus-within
     contract targets its input. Keep the button keyboard focus equally clear. */
  outline: var(--dc-material-border-width) solid var(--dc-gray-255-000);
  outline-offset: var(--dc-material-border-width);
}
.characteristic-field-button__tracks {
  /* The two tracks partition the OUTER 64px box, border included. No second
     shell, separator, compensation between neighbors, or numeric shrink. */
  position: absolute;
  inset: calc(-1 * var(--dc-material-border-width));
  display: grid;
  grid-template-columns: var(--bp-geo-filter-icon-track) var(--bp-geo-filter-value-track);
  pointer-events: none;
}
.characteristic-field-button__icon,
.characteristic-field-button__value {
  display: grid;
  place-items: center;
  min-width: 0;
}
.characteristic-field-button__icon img {
  width: var(--dc-action-icon-size);
  height: var(--dc-action-icon-size);
  object-fit: contain;
}
.characteristic-field-button__value {
  white-space: nowrap;
  color: var(--dc-gray-245-005);
  font-variant-numeric: tabular-nums;
}
.characteristic-field-button__value[data-negative='true'] {
  color: var(--dc-data-state-negative);
}
</style>
