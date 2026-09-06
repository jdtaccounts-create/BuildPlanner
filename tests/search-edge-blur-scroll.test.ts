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

test('search results use stable edge-fade without fragments or changes to result cards', () => {
  const slotSearch = region(app, '<div v-if="showSlotPicker"', '<div\n            v-else-if="showEquippedSlotDetails')
  const globalSearch = region(app, '<div v-else-if="showGlobalSearchResults"', '        </section>\n\n        <section class="character-controls">')

  for (const search of [slotSearch, globalSearch]) {
    assert.match(search, /<DcScrollArea ref="searchScrollArea" class="search-results-scroll-viewport"[\s\S]*?visual-cue="edge-fade" @scroll\.capture="loadMoreSearchResults">/)
    assert.match(search, /<div class="slot-picker-list">/)
    assert.match(search, /class="search-result(?: slot-picker-item)? equipment-choice-card frost-subpanel frost-item-card"/)
    assert.match(search, /@click="equipItem\(item\)"/)
    assert.doesNotMatch(search, /data-dc-experimental-edge-blur-fragment|--dc-experimental-edge-blur-radius/)
    assert.match(search, /<header>/)
    for (const content of ['item.name', 'itemWeaponInformation(item)', 'itemWeaponEffects(item)', 'itemVisibleEffects(item)', 'itemSpecialEffects(item)', 'itemConditions(item)']) {
      assert.ok(search.includes(content), `Missing existing result content: ${content}`)
    }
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
})

test('all migrated scroll cues delegate fade geometry to the stable package without experimental wiring', () => {
  assert.doesNotMatch(app, /DcExperimentalEdgeBlurScrollArea|@dofus-companion\/ui\/experimental|data-dc-experimental-edge-blur-fragment|:edge-depth|:max-blur|:edge-fade-depth|edgeDepth|maxBlur|edgeFadeDepth/)
  assert.doesNotMatch(styles, /--dc-experimental-edge-blur|--dc-scroll-edge-fade-depth/)
  assert.equal((app.match(/visual-cue="edge-fade"/g) ?? []).length, 5)
})

test('the search viewport removes only its native scrollbar recipe and compensation', () => {
  const list = cssRule('.slot-picker-list')
  const viewport = cssRule('.search-results-scroll-viewport')

  assert.doesNotMatch(list, /overflow(?:-y)?\s*:/)
  assert.doesNotMatch(list, /scrollbar-gutter|scroll-right-offset|scroll-content-pad/)
  assert.doesNotMatch(styles, /\.slot-picker-list\.has-scroll/)
  assert.doesNotMatch(styles, /\.slot-picker-list(?:::\-webkit-scrollbar|\s*,)/)
  assert.match(viewport, /width:\s*100%;[\s\S]*?height:\s*100%;[\s\S]*?min-width:\s*0;[\s\S]*?min-height:\s*0;/)
})
