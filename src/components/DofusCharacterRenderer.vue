<script setup lang="ts">
import { computed } from 'vue'
import { createCharacterRenderRequest, type CharacterGender } from '../domain/characterAppearance'

const props = withDefaults(defineProps<{
  classKey: string
  gender: CharacterGender
  orientation: number
  equipmentItemIds?: readonly number[]
  mountItemId?: number | null
  fallbackSrc: string
  alt: string
}>(), {
  equipmentItemIds: () => [],
  mountItemId: null,
})

/**
 * This is the single integration seam for the future licensed WebGL adapter.
 * Until then, the existing lightweight 2D portrait remains intentionally
 * visible.  `renderRequest` already contains an offline game Look and a
 * cache-safe key, so the build UI does not need to change again later.
 */
const renderRequest = computed(() => createCharacterRenderRequest({
  classKey: props.classKey,
  gender: props.gender,
  orientation: props.orientation,
  equipmentItemIds: props.equipmentItemIds,
  mountItemId: props.mountItemId,
}))
</script>

<template>
  <img
    class="portrait-model renderstate-preview"
    :src="fallbackSrc"
    :alt="alt"
    :data-character-render-key="renderRequest.cacheKey"
    :data-character-look="renderRequest.mountedLook || renderRequest.baseLook || undefined"
  >
</template>
