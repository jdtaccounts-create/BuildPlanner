import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'
const projectRoot = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')

test('Structural and Overlay consume the one Liquid material with composition-only differences', () => {
  const adapter = read('src/adapters/liquid/BuildPlannerLiquidAdapter.ts')
  const styles = read('src/style.css')

  assert.match(adapter, /from '@dofus-companion\/ui\/liquid'/)
  assert.match(adapter, /surfaceFromElement\(panel, `structural-\$\{index\}`, 'structural'\)/)
  assert.match(adapter, /surfaceFromElement\(panel, `overlay-\$\{index\}`, 'overlay'\)/)
  assert.match(adapter, /LIQUID_MATERIAL\.radius/)
  assert.match(adapter, /LIQUID_MATERIAL\.emitter\.diffuseRadius/)
  assert.match(styles, /\[data-liquid-panel\]\.glass-surface\s*\{\s*border-width: var\(--dc-liquid-edge-reserve\);/)
  assert.match(styles, /\.portrait-game-backdrop\s*\{\s*inset: var\(--dc-liquid-edge-reserve\);[\s\S]*?calc\(var\(--dc-radius-internal\) - var\(--dc-liquid-edge-reserve\)\)/)
})
