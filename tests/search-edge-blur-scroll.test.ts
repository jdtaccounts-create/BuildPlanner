import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const app = readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')
const styles = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')

function region(source: string, start: string, end: string): string {
  const startIndex = source.indexOf(start)
  const endIndex = source.indexOf(end, startIndex + start.length)
  assert.ok(startIndex >= 0 && endIndex > startIndex, `Missing source region: ${start} ... ${end}`)
  return source.slice(startIndex, endIndex)
}

function cssRule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = styles.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`, 'm'))
  assert.ok(match, `Missing CSS rule: ${selector}`)
  return match[1]
}

test('both rich-choice hosts retain stable edge-fade and public pagination without fragments', () => {
  const slotSearch = region(app, '<DcWorkspaceOverlay v-if="showSlotPicker"', '</DcWorkspaceOverlay>')
  const globalSearch = region(app, '<DcWorkspaceOverlay v-else-if="showGlobalSearchResults"', '</DcWorkspaceOverlay>')

  for (const search of [slotSearch, globalSearch]) {
    assert.match(search, /<DcScrollArea ref="searchScrollArea" class="search-results-scroll-viewport"[\s\S]*?visual-cue="edge-fade" @scroll\.capture="loadMoreSearchResults">/)
    assert.match(search, /<div class="search-choice-grid">/)
    assert.match(search, /ref="searchWorkspace"[\s\S]*?@click\.stop>/)
    assert.match(search, /<SearchRichItemCard\b[^>]*\bv-for="item in visible(?:SlotPicker|GlobalSearch)Results"/)
    assert.match(search, /:choice="searchRichChoice\(item\)" @equip="equipItem\(item, activeSlotKey, \$event\)" @open-set="openItemSet"/)
    assert.doesNotMatch(search, /data-dc-experimental-edge-blur-fragment|--dc-experimental-edge-blur-radius/)
  }

  assert.doesNotMatch(app, /slotPickerHasScroll|slotPickerOverflowFrame|scheduleSlotPickerOverflowUpdate/)
  assert.match(app, /const searchScrollArea = ref<InstanceType<typeof DcScrollArea> \| null>\(null\)/)
  const pagination = region(app, 'function loadMoreSearchResults(', 'function handleAppShellClick(')
  assert.match(pagination, /const list = searchScrollArea\.value\?\.viewportElement/)
  assert.match(pagination, /if \(!list \|\| event\.target !== list\) return/)
  assert.doesNotMatch(pagination, /querySelector|classList|dc-scroll-area__|experimental/)
  assert.match(pagination, /list\.scrollHeight - list\.scrollTop - list\.clientHeight/)
  assert.match(pagination, /remainingDistance > 180/)
  assert.match(pagination, /searchVisibleLimit\.value \+ GLOBAL_SEARCH_BATCH_SIZE/)
  assert.match(app, /const GLOBAL_SEARCH_BATCH_SIZE = 72/)
  const focus = region(app, 'function handleSearchBlur()', 'function loadMoreSearchResults(')
  assert.match(focus, /searchRow\.value\?\.contains\(document\.activeElement\)/)
  assert.match(focus, /searchWorkspace\.value\?\.\$el\?\.contains\(document\.activeElement\)/)
})

test('all migrated scroll cues delegate fade geometry to the stable package without experimental wiring', () => {
  assert.doesNotMatch(app, /DcExperimentalEdgeBlurScrollArea|@dofus-companion\/ui\/experimental|data-dc-experimental-edge-blur-fragment|:edge-depth|:max-blur|:edge-fade-depth|edgeDepth|maxBlur|edgeFadeDepth/)
  assert.doesNotMatch(styles, /--dc-experimental-edge-blur|--dc-scroll-edge-fade-depth/)
  assert.equal((app.match(/visual-cue="edge-fade"/g) ?? []).length, 7)
  const consumers = [...app.matchAll(/<DcScrollArea\b[^>]*visual-cue="edge-fade"[^>]*>/g)]
  assert.equal(consumers.length, 7)
  assert.ok(consumers.some(([markup]) => markup.includes('class="item-set-dialog-content"')), 'the Panoplie selector uses the same stable edge-fade and descendant focus contract')
  assert.ok(consumers.some(([markup]) => markup.includes('class="conflicts-scroll"')), 'Conflicts delegates overflow to the same shared edge-fade contract')
  for (const [markup] of consumers) {
    assert.doesNotMatch(markup, /viewport-tabbable|tabindex|@keydown|@focus/, 'the shared package owns viewport focus; no host compensation')
  }
})

test('the search viewport removes only its native scrollbar recipe and compensation', () => {
  const list = cssRule('.search-choice-grid')
  const viewport = cssRule('.search-results-scroll-viewport')

  assert.doesNotMatch(list, /overflow(?:-y)?\s*:/)
  assert.doesNotMatch(list, /scrollbar-gutter|scroll-right-offset|scroll-content-pad/)
  assert.doesNotMatch(styles, /\.slot-picker-list\.has-scroll/)
  assert.doesNotMatch(styles, /\.slot-picker-list(?:::\-webkit-scrollbar|\s*,)/)
  assert.match(viewport, /width:\s*100%;[\s\S]*?height:\s*100%;[\s\S]*?min-width:\s*0;[\s\S]*?min-height:\s*0;/)
})
