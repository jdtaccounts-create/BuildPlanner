<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { LiquidGlassRenderer } from '@dofus-companion/ui/liquid'
import { BuildPlannerLiquidAdapter } from '../adapters/liquid/BuildPlannerLiquidAdapter'

// Façade de compatibilité : les quatre nœuds correspondent aux plans
// structurel, Overlay bas, Overlay contextuel et à la référence curseur. Le
// moteur commun ne connaît aucun DOM ni vocabulaire BuildPlanner ; l'adaptateur
// ci-dessus porte cette traduction.
const canvas = ref<HTMLCanvasElement | null>(null)
const overlayCanvas = ref<HTMLCanvasElement | null>(null)
const contextualOverlayCanvas = ref<HTMLCanvasElement | null>(null)
const orb = ref<HTMLElement | null>(null)
let renderer: LiquidGlassRenderer | null = null

onMounted(() => {
  if (!canvas.value || !overlayCanvas.value || !contextualOverlayCanvas.value || !orb.value) return
  renderer = new LiquidGlassRenderer({
    canvas: canvas.value,
    overlayCanvas: overlayCanvas.value,
    contextualOverlayCanvas: contextualOverlayCanvas.value,
    orb: orb.value,
    adapter: new BuildPlannerLiquidAdapter(),
  })
  renderer.mount()
})

onBeforeUnmount(() => {
  renderer?.dispose()
  renderer = null
})
</script>

<template>
  <canvas ref="canvas" class="liquid-glass-layer" aria-hidden="true" />
  <canvas ref="overlayCanvas" class="liquid-glass-overlay-layer" aria-hidden="true" />
  <canvas ref="contextualOverlayCanvas" class="liquid-glass-contextual-overlay-layer" aria-hidden="true" />
  <span ref="orb" class="liquid-cursor-orb" aria-hidden="true" />
</template>
