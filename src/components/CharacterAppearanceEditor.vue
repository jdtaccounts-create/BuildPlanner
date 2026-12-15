<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { DcAction, DcField, DcFrostPanel } from '@dofus-companion/ui'
import type { CharacterAppearanceOptions, CharacterAppearanceSelection, CharacterAppearanceVariant } from '../domain/characterAppearance'

const props = withDefaults(defineProps<{
  options: CharacterAppearanceOptions
  modelValue?: CharacterAppearanceSelection
  unmappedItemIds?: readonly number[]
}>(), {
  modelValue: () => ({}),
  unmappedItemIds: () => [],
})

const emit = defineEmits<{
  'update:modelValue': [value: CharacterAppearanceSelection]
}>()

const root = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const selection = computed(() => props.modelValue || {})
const selectedBody = computed(() => props.options.bodies.find((variant) => variant.id === selection.value.bodyId)
  || props.options.bodies.find((variant) => variant.id === props.options.defaultBodyId)
  || props.options.bodies[0])
const selectedHead = computed(() => props.options.heads.find((variant) => variant.id === selection.value.headId)
  || props.options.heads.find((variant) => variant.id === props.options.defaultHeadId)
  || props.options.heads[0])
const selectedColors = computed(() => selection.value.colors?.length === props.options.defaultColors.length
  ? selection.value.colors
  : props.options.defaultColors)

function displayVariantLabel(variant: CharacterAppearanceVariant | undefined): string {
  if (!variant) return 'Indisponible'
  if (variant.label === 'base') return 'Classique'
  if (variant.label === 'new_age') return 'Nouvelle ère'
  return variant.label.replace(/_/g, ' ').replace(/\b\p{L}/gu, (letter: string) => letter.toLocaleUpperCase('fr-FR'))
}

function selectAdjacentVariant(kind: 'body' | 'head', offset: -1 | 1): void {
  const variants = kind === 'body' ? props.options.bodies : props.options.heads
  const selected = kind === 'body' ? selectedBody.value : selectedHead.value
  if (variants.length < 2 || !selected) return
  const index = variants.findIndex((variant) => variant.id === selected.id)
  const next = variants[index + offset]
  if (!next) return
  emit('update:modelValue', {
    ...selection.value,
    [kind === 'body' ? 'bodyId' : 'headId']: next.id,
  })
}

function colorToHex(value: number): string {
  return `#${Math.max(0, Math.min(0x00ff_ffff, Math.trunc(value))).toString(16).padStart(6, '0')}`
}

function commitColor(index: number, event: Event): void {
  const value = (event.currentTarget as HTMLInputElement | null)?.value || ''
  if (!/^#[0-9a-f]{6}$/i.test(value)) return
  const colors = [...selectedColors.value]
  colors[index] = Number.parseInt(value.slice(1), 16)
  emit('update:modelValue', { ...selection.value, colors })
}

function resetAppearance(): void {
  emit('update:modelValue', {})
}

function closePanel(restoreFocus: boolean): void {
  isOpen.value = false
  if (restoreFocus) queueMicrotask(() => root.value?.querySelector<HTMLButtonElement>('.character-appearance-toggle')?.focus())
}

function dismissOnOutsidePointer(event: PointerEvent): void {
  if (!root.value?.contains(event.target as Node | null)) closePanel(false)
}

function dismissOnEscape(event: KeyboardEvent): void {
  if (event.key !== 'Escape') return
  event.preventDefault()
  closePanel(true)
}

watch(isOpen, (open) => {
  if (open) {
    document.addEventListener('pointerdown', dismissOnOutsidePointer, true)
    document.addEventListener('keydown', dismissOnEscape)
  } else {
    document.removeEventListener('pointerdown', dismissOnOutsidePointer, true)
    document.removeEventListener('keydown', dismissOnEscape)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', dismissOnOutsidePointer, true)
  document.removeEventListener('keydown', dismissOnEscape)
})
</script>

<template>
  <div ref="root" class="character-appearance-editor">
    <DcAction
      class="character-appearance-toggle"
      density="dense"
      :aria-expanded="isOpen"
      aria-controls="character-appearance-panel"
      aria-label="Personnaliser l’apparence du personnage"
      title="Personnaliser l’apparence"
      @click="isOpen = !isOpen"
    >
      <q-icon name="palette" aria-hidden="true" />
    </DcAction>

    <DcFrostPanel
      v-if="isOpen"
      id="character-appearance-panel"
      as="section"
      class="character-appearance-panel"
      role="region"
      aria-label="Apparence du personnage"
    >
      <header class="character-appearance-panel-header">
        <h2>Apparence</h2>
        <DcAction density="dense" aria-label="Fermer la personnalisation" title="Fermer" @click="closePanel(true)">
          <q-icon name="close" aria-hidden="true" />
        </DcAction>
      </header>

      <div class="character-appearance-choice">
        <span class="character-appearance-label">Corps</span>
        <div class="character-appearance-stepper">
          <DcAction density="dense" :disabled="props.options.bodies.findIndex((variant) => variant.id === selectedBody?.id) <= 0" aria-label="Corps précédent" title="Corps précédent" @click="selectAdjacentVariant('body', -1)">
            <q-icon name="chevron_left" aria-hidden="true" />
          </DcAction>
          <output aria-live="polite">{{ displayVariantLabel(selectedBody) }}</output>
          <DcAction density="dense" :disabled="props.options.bodies.findIndex((variant) => variant.id === selectedBody?.id) >= props.options.bodies.length - 1" aria-label="Corps suivant" title="Corps suivant" @click="selectAdjacentVariant('body', 1)">
            <q-icon name="chevron_right" aria-hidden="true" />
          </DcAction>
        </div>
      </div>

      <div class="character-appearance-choice">
        <span class="character-appearance-label">Visage</span>
        <div class="character-appearance-stepper">
          <DcAction density="dense" :disabled="props.options.heads.findIndex((variant) => variant.id === selectedHead?.id) <= 0" aria-label="Visage précédent" title="Visage précédent" @click="selectAdjacentVariant('head', -1)">
            <q-icon name="chevron_left" aria-hidden="true" />
          </DcAction>
          <output aria-live="polite">{{ displayVariantLabel(selectedHead) }}</output>
          <DcAction density="dense" :disabled="props.options.heads.findIndex((variant) => variant.id === selectedHead?.id) >= props.options.heads.length - 1" aria-label="Visage suivant" title="Visage suivant" @click="selectAdjacentVariant('head', 1)">
            <q-icon name="chevron_right" aria-hidden="true" />
          </DcAction>
        </div>
      </div>

      <fieldset class="character-appearance-colors">
        <legend>Couleurs</legend>
        <label v-for="(color, index) in selectedColors" :key="index" class="character-appearance-color">
          <span>Couleur {{ index + 1 }}</span>
          <DcField
            type="color"
            variant="text"
            class="character-appearance-color-picker"
            :model-value="colorToHex(color)"
            :aria-label="`Couleur ${index + 1}`"
            @change="commitColor(index, $event)"
          />
        </label>
      </fieldset>

      <p v-if="props.unmappedItemIds.length" class="character-appearance-coverage" role="status">
        {{ props.unmappedItemIds.length }} objet{{ props.unmappedItemIds.length > 1 ? 's' : '' }} équipé{{ props.unmappedItemIds.length > 1 ? 's' : '' }} sans modèle 3D associé.
      </p>
      <p class="character-appearance-coverage">
        Les armes ne sont pas incluses dans le Look transmis au renderer. Les familiers ou montiliers non répertoriés ne sont pas affichés.
      </p>

      <DcAction class="character-appearance-reset" variant="text" density="dense" @click="resetAppearance">
        Réinitialiser l’apparence
      </DcAction>
    </DcFrostPanel>
  </div>
</template>
