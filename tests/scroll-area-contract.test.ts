import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'
import {
  DC_SCROLL_GEOMETRY,
  deriveDcScrollThumb,
  hasDcScrollOverflow,
} from '../packages/dofus-companion-ui/src/primitives/scrollAreaContract'
import { UI_CATALOG_BY_ID } from '../packages/dofus-companion-ui/src/catalog/registry'

const projectRoot = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')

test('DcScrollArea keeps the rail inside the already available canonical gaps', () => {
  assert.deepEqual(DC_SCROLL_GEOMETRY[8], { gap: 8, thickness: 4, inset: 2 })
  assert.deepEqual(DC_SCROLL_GEOMETRY[14], { gap: 14, thickness: 6, inset: 4 })

  const tokens = read('packages/dofus-companion-ui/src/tokens/theme.css')
  const css = read('packages/dofus-companion-ui/src/materials/scroll.css')
  assert.match(tokens, /--dc-scroll-gap-8: var\(--dc-space-content\);/)
  assert.match(tokens, /--dc-scroll-gap-14: var\(--dc-space-panel\);/)
  assert.match(tokens, /--dc-scroll-size-gap-8: 4px;/)
  assert.match(tokens, /--dc-scroll-size-gap-14: 6px;/)
  assert.match(tokens, /--dc-scroll-track: transparent;/)
  assert.match(css, /padding: var\(--dc-scroll-gap\);/)
  assert.match(css, /right: calc\(\(var\(--dc-scroll-gap\) - var\(--dc-scroll-thickness\)\) \/ 2\);/)
  assert.match(css, /bottom: calc\(\(var\(--dc-scroll-gap\) - var\(--dc-scroll-thickness\)\) \/ 2\);/)
  assert.match(css, /background: var\(--dc-scroll-track\);/)
  assert.match(css, /background: var\(--dc-gray-165-045\);/)
  assert.match(css, /border-radius: var\(--dc-radius-action\);/)
  assert.match(css, /box-shadow: none;/)
  assert.doesNotMatch(css, /radial-gradient|linear-gradient/)
})

test('DcScrollArea creates visual rails only on true overflow and derives an integer thumb', () => {
  assert.equal(hasDcScrollOverflow(100, 100), false)
  assert.equal(hasDcScrollOverflow(100, 101), true)
  assert.deepEqual(deriveDcScrollThumb(100, 100, 0), { visible: false, size: 0, offset: 0, travel: 0 })
  assert.deepEqual(deriveDcScrollThumb(100, 400, 0), { visible: true, size: 25, offset: 0, travel: 75 })
  assert.deepEqual(deriveDcScrollThumb(100, 400, 300), { visible: true, size: 25, offset: 75, travel: 75 })

  const primitive = read('packages/dofus-companion-ui/src/primitives/DcScrollArea.vue')
  assert.match(primitive, /v-if="verticalOverflow"/)
  assert.match(primitive, /v-if="horizontalOverflow"/)
  assert.match(primitive, /tabindex="0"/)
  assert.match(primitive, /role="region"/)
  assert.match(primitive, /:aria-label="label"/)
  assert.match(primitive, /@keydown="onKeydown"/)
  assert.match(primitive, /case 'ArrowDown':/)
  assert.match(primitive, /case 'PageDown':/)
  assert.match(primitive, /case 'Home':/)
  assert.match(primitive, /@pointerdown="startDrag\('vertical', \$event\)"/)
  assert.match(primitive, /@pointerdown="startDrag\('horizontal', \$event\)"/)
  assert.match(primitive, /defineExpose\(\{[\s\S]*?get viewportElement\(\)/)
})

test('Conditions and global forgemagie use the stable common scroll in their canonical gaps', () => {
  const app = read('src/App.vue')
  const catalog = read('packages/dofus-companion-ui/src/catalog/UiCatalog.vue')
  const entry = UI_CATALOG_BY_ID.get('scroll-area')
  assert.equal(entry?.status, 'stable')
  assert.deepEqual(entry?.variants, ['vertical-gap-8', 'vertical-gap-14', 'horizontal-gap-8', 'horizontal-gap-14'])
  assert.ok(entry?.foundationRefs.includes('scroll-geometry'))
  assert.match(app, /<DcScrollArea class="condition-issues-list" axis="vertical" :gap="14" label="Liste des problèmes de conditions">/)
  assert.match(app, /<DcScrollArea ref="globalForgemagieScrollArea" class="global-forgemagie-scroll" axis="vertical" :gap="8" label="Bonus de forgemagie globale">/)
  assert.equal((app.match(/<DcScrollArea/g) ?? []).length, 2)
  assert.match(catalog, /name="DcScrollArea"/)
  assert.doesNotMatch(catalog, /DcScrollArea — témoin expérimental/)
  assert.match(catalog, /Vertical · gap 8 · overflow/)
  assert.match(catalog, /Vertical · gap 14 · overflow/)
  assert.match(catalog, /Horizontal · gap 8 · overflow/)
  assert.match(catalog, /Sans overflow/)
})
