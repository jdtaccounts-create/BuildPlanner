import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'

const projectRoot = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')

test('contextual menus delegate their unique depth veil to the isolated canonical Liquid pass', () => {
  const styles = read('src/style.css')
  const layer = read('src/components/LiquidGlassLayer.vue')
  const adapter = read('src/adapters/liquid/BuildPlannerLiquidAdapter.ts')
  const app = read('src/App.vue')

  assert.doesNotMatch(`${styles}\n${app}`, /contextual-menu-depth-veil/)
  assert.equal((app.match(/<DcContextMenu\b/g) ?? []).length, 3)
  for (const close of ['closeAllocationQuickActions', 'clearBuildMenuOpen = false', 'closeSavedBuildMenu']) {
    assert.ok(app.includes(`@click.self="${close}"`), `outside-click interception retained: ${close}`)
  }
  assert.doesNotMatch(styles, /rgba\(14,\s*19,\s*31,\s*\.035\)/)
  assert.doesNotMatch(styles, /body:has\(\.clear-build-menu-layer\)\s+\.liquid-glass-overlay-layer/)
  assert.match(layer, /liquid-glass-contextual-overlay-layer/)
  assert.match(adapter, /dataset\.dcOverlayPlane === 'contextual'/)
  assert.match(adapter, /\[data-liquid-occluder="opaque"\]/)
  assert.match(app, /saved-build-card frost-subpanel" data-liquid-occluder="opaque"/)
})
