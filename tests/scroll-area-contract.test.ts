import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { DcScrollArea } from '@dofus-companion/ui'

const projectRoot = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')

test('Conditions consumes stable edge-fade while global forgemagie keeps its canonical rail gap', () => {
  const app = read('src/App.vue')
  assert.match(app, /<DcScrollArea class="condition-issues-list" visual-cue="edge-fade" label="Liste des problèmes de conditions">/)
  assert.match(app, /<DcScrollArea ref="globalForgemagieScrollArea" class="global-forgemagie-scroll" axis="vertical" :gap="8" :viewport-tabbable="false" label="Bonus de forgemagie globale">/)
  assert.match(app, /<DcScrollArea class="conflicts-scroll" visual-cue="edge-fade" label="Choix des équipements à conserver">/)
  assert.match(app, /<DcScrollArea class="item-set-dialog-content" visual-cue="edge-fade" label="Sélecteur des équipements">/)
  assert.match(app, /<DcScrollArea class="item-set-bonus-scroll" visual-cue="rail" :gap="8" label="Paliers Bonus de panoplie">/)
  assert.equal((app.match(/<DcScrollArea/g) ?? []).length, 9)
  const styles = read('src/style.css')
  const conditions = styles.match(/\.condition-issues-list \{[\s\S]*?\n\}/)?.[0] ?? ''
  assert.doesNotMatch(conditions, /padding|width|mask|filter|scrollbar/)
  assert.doesNotMatch(styles, /\.condition-issues[^\n{]*(?:rail|thumb|dc-scroll-area__viewport)/)
})

test('only passive global FM opts out of rail Tab using the stable API, without a focus override', () => {
  const app = read('src/App.vue')
  const optOuts = [...app.matchAll(/<DcScrollArea\b[^>]*viewport-tabbable[^>]*>/g)]
  assert.equal(optOuts.length, 1)
  assert.match(optOuts[0]![0], /ref="globalForgemagieScrollArea"/)
  assert.match(optOuts[0]![0], /:viewport-tabbable="false"/)
  assert.doesNotMatch(optOuts[0]![0], /visual-cue|tabindex|@keydown|@focus/)
  const fm = app.match(/<DcScrollArea ref="globalForgemagieScrollArea"[\s\S]*?<\/DcScrollArea>/)![0]
  assert.doesNotMatch(fm, /<(?:button|input|a)\b|tabindex|@keydown/)
  assert.match(fm, /globalForgemagieEntries/)
  assert.match(fm, /globalForgemagieUsesTwoColumns/)
  assert.doesNotMatch(read('src/style.css'), /\.global-forgemagie[^{}]*\{[^}]*outline\s*:/)
})

test('installed ScrollArea rail opt-out changes only the viewport tabindex, not its content or rail', async () => {
  const render = (viewportTabbable: boolean) => renderToString(createSSRApp({
    render: () => h(DcScrollArea, { axis: 'vertical', gap: 8, viewportTabbable, label: 'Bonus de forgemagie globale' },
      () => h('article', { class: 'global-forgemagie-row' }, '10 Do Poussée')),
  }))
  const before = await render(true)
  const after = await render(false)
  assert.match(before, /tabindex="0"/)
  assert.match(after, /tabindex="-1"/)
  assert.match(after, /data-visual-cue="rail"/)
  assert.equal(after, before.replace('tabindex="0"', 'tabindex="-1"'))
})

test('Conditions owns canonical block spacing outside the edge-fade viewport, without horizontal compensation', () => {
  const styles = read('src/style.css')
  const conditions = styles.match(/\.condition-issues-list \{[\s\S]*?\n\}/)?.[0] ?? ''
  const compositionRules = [...styles.matchAll(/\.condition-issues[^{}]*\{([^{}]*)\}/g)]
    .map((match) => match[1]).join('\n')

  assert.match(conditions, /margin-block: var\(--dc-space-panel\);/)
  assert.deepEqual(conditions.match(/margin[\w-]*:/g), ['margin-block:'])
  assert.doesNotMatch(conditions, /padding[\w-]*:|\b14px\b|--dc-scroll-gap/)
  assert.doesNotMatch(compositionRules, /--dc-scroll-gap|--bp-condition-gap|\b(?:mask|filter):/)

  const content = styles.match(/\.condition-issues-list__content \{[\s\S]*?\n\}/)?.[0] ?? ''
  const grid = styles.match(/\.condition-issues-grid \{[\s\S]*?\n\}/)?.[0] ?? ''
  const card = styles.match(/\.condition-issues-card \{[\s\S]*?\n\}/)?.[0] ?? ''
  assert.doesNotMatch(content + grid, /(?:padding|margin)[\w-]*:/)
  assert.match(grid, /justify-content: center;/)
  assert.match(grid, /gap: var\(--dc-space-content\);/)
  assert.match(card, /flex: 0 0 var\(--condition-card-width\);/)
  assert.match(card, /height: calc\(116px \+ 2 \* \(var\(--dc-space-panel\) \+ var\(--dc-material-border-width\)\)\);/)
  assert.match(card, /padding: var\(--dc-space-panel\);/)
})
