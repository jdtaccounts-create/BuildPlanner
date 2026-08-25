<script setup lang="ts">
import { computed, onMounted, useAttrs } from 'vue'
import { QBtn } from 'quasar'
import { DC_ACTION_CLASS, DC_ACTION_DENSE_CLASS, DC_ACTION_DESTRUCTIVE_CLASS, DC_ACTION_ICON_CLASS, DC_ACTION_TEXT_CLASS, ensureDcFocusModality } from '@dofus-companion/ui'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  /** Tooltip Frost partagé : ne jamais laisser un `title` natif sur l'action. */
  tooltip?: string
  /** Sémantique destructive : seul le premier plan est teinté. */
  destructive?: boolean
  /** Présentation stable : les appels applicatifs existants restent `icon`. */
  variant?: 'icon' | 'text'
  /** Variante compacte réservée à une action ponctuelle dans une grille dense. */
  density?: 'default' | 'dense'
}>()

const attrs = useAttrs()
const forwardedAttrs = computed(() => {
  const { title: _nativeTitle, 'data-app-tooltip': _legacyTooltip, ...rest } = attrs
  return rest
})
const resolvedTooltip = computed(() => props.tooltip
  || (typeof attrs['data-app-tooltip'] === 'string' ? attrs['data-app-tooltip'] : undefined)
  || (typeof attrs.title === 'string' ? attrs.title : undefined))

onMounted(ensureDcFocusModality)
</script>

<template>
  <QBtn
    v-bind="forwardedAttrs"
    :ripple="false"
    :data-app-tooltip="resolvedTooltip"
    :class="[
      'dc-quasar-action-adapter',
      DC_ACTION_CLASS,
      { [DC_ACTION_ICON_CLASS]: variant !== 'text' },
      { [DC_ACTION_TEXT_CLASS]: variant === 'text' },
      { [DC_ACTION_DENSE_CLASS]: variant !== 'text' && density === 'dense' },
      { [DC_ACTION_DESTRUCTIVE_CLASS]: variant !== 'text' && destructive },
    ]"
  >
    <slot />
  </QBtn>
</template>
