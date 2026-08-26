import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'

const projectRoot = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')

test('contextual menus use a transparent blur veil and an isolated high Liquid pass', () => {
  const styles = read('src/style.css')
  const layer = read('src/components/LiquidGlassLayer.vue')
  const renderer = read('packages/dofus-companion-ui/src/liquid/LiquidGlassRenderer.ts')
  const adapter = read('src/adapters/liquid/BuildPlannerLiquidAdapter.ts')
  const contextMenu = read('packages/dofus-companion-ui/src/templates/DcContextMenu.vue')
  const app = read('src/App.vue')

  assert.match(styles, /\.contextual-menu-depth-veil\s*\{[\s\S]*?background:\s*transparent;[\s\S]*?backdrop-filter:\s*blur\(10px\);/)
  assert.doesNotMatch(styles, /rgba\(14,\s*19,\s*31,\s*\.035\)/)
  assert.doesNotMatch(styles, /body:has\(\.clear-build-menu-layer\)\s+\.liquid-glass-overlay-layer/)
  assert.match(layer, /liquid-glass-contextual-overlay-layer/)
  assert.match(contextMenu, /data-dc-overlay-plane="contextual"/)
  assert.match(adapter, /dataset\.dcOverlayPlane === 'contextual'/)
  assert.match(renderer, /partitionLiquidOverlaySurfaces\(surfaces\)/)
  assert.match(renderer, /this\.renderOverlayPass\(this\.overlayPass[\s\S]*?planes\.base,\s*1\)/)
  assert.match(renderer, /this\.renderOverlayPass\(this\.contextualOverlayPass[\s\S]*?planes\.contextual,\s*2\)/)
  assert.match(renderer, /packLiquidOccluders\(scene\.occluders/)
  assert.match(adapter, /\[data-liquid-occluder="opaque"\]/)
  assert.match(app, /saved-build-card frost-subpanel" data-liquid-occluder="opaque"/)
})
