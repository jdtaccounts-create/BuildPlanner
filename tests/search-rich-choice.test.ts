import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { chromium } from 'playwright-core'
import { UI_FOUNDATION_BY_ID, UI_CATALOG_BY_ID } from '@dofus-companion/ui/catalog'
import { searchWeaponInformation, searchNeedsConditionExpression, searchStatSemantics } from '../src/compositions/searchRichChoice'
import { characteristicLabel } from '../src/domain/characteristicLabels'
import { characteristicLabelWithUnit, denseCharacteristicUsesPercent } from '../src/domain/characteristicUnits'
import ts from 'typescript'
import { STANDARD_STAT_ICON_FILES, localStatIconUrl } from '../src/compositions/statIcons'
import { compile } from '@vue/compiler-dom'
import * as Vue from 'vue'
import { renderToString } from 'vue/server-renderer'

const app = readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')
const card = readFileSync(new URL('../src/components/SearchRichItemCard.vue', import.meta.url), 'utf8')
const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')

test('both actual Search empty-state templates depend on final results, never on query text', async () => {
  const templates = [...app.matchAll(/<p v-if="([^"]+)" class="search-choice-empty">[^<]+<\/p>/g)]
  assert.deepEqual(templates.map(m => m[1]), ['!slotPickerResults.length', '!searchResults.length'])
  for (const [template] of templates) {
    const render = new Function('Vue', compile(template, { mode: 'function', prefixIdentifiers: true }).code)(Vue)
    for (const query of ['', 'no matching item']) for (const results of [[], [{ id: 1 }]]) {
      const html = await renderToString(Vue.createSSRApp({
        setup: () => ({ query, searchResults: results, slotPickerResults: results }), render,
      }))
      assert.equal(html.includes('Aucun équipement trouvé.'), results.length === 0)
      assert.equal(html.includes('class="search-choice-empty"'), results.length === 0)
    }
  }
})

test('Search theme temporarily restores the historical native button, geometry and existing toggle after human rejection', () => {
  const action = app.match(/<button class="search-icon-button"[\s\S]*?<\/button>/)?.[0]
  assert.ok(action)
  assert.match(action, /type="button"/)
  assert.doesNotMatch(app, /search-theme-action/)
  assert.match(action, /:aria-label="theme === 'dark' \? 'Passer en mode clair' : 'Passer en mode sombre'"/)
  assert.match(action, /@mousedown.prevent @click.stop="toggleTheme"/)
  assert.match(action, /<q-icon :name="theme === 'dark' \? 'light_mode' : 'dark_mode'"/)
  const geometry = readFileSync(new URL('../src/compositions/buildGeometry.css', import.meta.url), 'utf8')
  // Transitional, explicitly approved historical rendering, not a final DS contract.
  const historical = [...css.matchAll(/\.search-icon-button\s*\{([^}]+)\}/g)]
  assert.equal(historical.length, 2)
  for (const [, rule] of historical) {
    for (const declaration of ['appearance: none', 'width: 30px', 'height: 30px', 'min-width: 30px', 'min-height: 30px', 'padding: 0', 'display: inline-grid', 'place-items: center', 'border: 0', 'border-radius: 999px', 'background: transparent', 'color: var(--muted)', 'cursor: pointer']) assert.ok(rule!.includes(declaration), declaration)
  }
  assert.equal((css.match(/\.search-icon-button:hover\s*\{\s*color: var\(--text\);\s*background: var\(--button\);\s*\}/g) || []).length, 2)
  assert.match(geometry, /\.app-shell \.build-search-row \.search-icon-button\s*\{\s*width: var\(--bp-geo-s30\); min-width: var\(--bp-geo-s30\);\s*height: var\(--bp-geo-s30\); min-height: var\(--bp-geo-s30\);/)
  assert.match(geometry, /\.app-shell \.search-icon-button \.q-icon \{ font-size: var\(--bp-geo-s21\); \}/)
  const body = app.match(/function toggleTheme\(\): void \{([\s\S]*?)\n\}/)![1]!
  const theme = { value: 'dark' }, dataset = { theme: 'dark' }, writes: string[][] = []
  const toggle = new Function('theme', 'document', 'localStorage', body)
  for (const expected of ['light', 'dark']) {
    toggle(theme, { documentElement: { dataset } }, { setItem: (...args: string[]) => writes.push(args) })
    assert.equal(theme.value, expected)
    assert.equal(dataset.theme, expected)
    assert.deepEqual(writes.at(-1), ['buildplanner-theme', expected])
  }
})

test('the six non-theme dead Search CSS groups stay removed; active consumers remain', () => {
  const geometry = readFileSync(new URL('../src/compositions/buildGeometry.css', import.meta.url), 'utf8')
  for (const stale of ['search-rich-card__representation', 'slot-picker-close', '--build-search-field-height', '--build-search-inset']) {
    assert.ok(!(app + card + css + geometry).includes(stale), stale)
  }
  assert.doesNotMatch(card, /<h4\b/)
  assert.doesNotMatch(css, /\.search-rich-card__\S+[^{}]*\bh4\b|\.slot-picker-panel > \.slot-picker-head > span:first-child/)
  const imageRule = css.match(/\.search-rich-card__image,\s*\.search-rich-card__initial\s*\{([^}]+)\}/)![1]!
  assert.match(imageRule, /object-fit: contain/)
  assert.doesNotMatch(imageRule, /width:|height:/)
  assert.match(geometry, /:is\(\.search-rich-card__image, \.search-rich-card__initial\).*width: var\(--bp-geo-s48\); height: var\(--bp-geo-s48\)/)
  assert.match(app, /class="slot-picker-panel equipped-slot-details frost-subpanel"/)
  assert.match(css, /\.equipped-slot-details\s*\{[^}]*left: 50%;[^}]*right: auto;/)
  assert.match(css, /\.slot-picker-head\s*\{/)
  assert.match(css, /\.q-btn.q-btn--round.item-set-dialog-close\s*\{/)
  assert.match(geometry, /\.build-panel > \.build-search-row\s*\{\s*padding: var\(--dc-space-panel\) var\(--dc-space-panel\)/)
  assert.match(css, /\.search-choice-input-host > \.build-search-row\s*\{[^}]*padding: 0;/)
  assert.match(geometry, /grid-template-columns: var\(--bp-geo-side\) var\(--bp-geo-center\) var\(--bp-geo-side\)/)
})

test('item stats and filters share canonical local files, without a legacy fallback for the 51 stats', () => {
  const resolver = app.slice(app.indexOf('function effectIconUrl('), app.indexOf('function openItemSet('))
  assert.match(resolver, /return overviewIconUrl\(effectIconFile\(effect\)\)/)
  assert.doesNotMatch(resolver, /reflectDamage|tx_return/)
  const filterResolver = app.slice(app.indexOf('function overviewIconUrl('), app.indexOf('function globalForgemagieIconUrl('))
  assert.match(filterResolver, /cachedEffectIconUrls\.value\.get\(iconFile\) \|\| cachedStatIconUrls\.value\.get\(iconFile\)/)
  // Execute both real App functions; caches stay outside the card component.
  const source = ts.transpileModule(filterResolver + resolver, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText
  const effects = new Map<string, string>(), stats = new Map<string, string>()
  const resolve = new Function('localStatIconUrl', 'cachedEffectIconUrls', 'cachedStatIconUrls', 'effectIconFile', source + ';return effectIconUrl;')(
    localStatIconUrl, { value: effects }, { value: stats }, (effect: { file: string }) => effect.file,
  )
  for (const file of Object.values(STANDARD_STAT_ICON_FILES)) {
    effects.set(file, 'blob:legacy-effect'); stats.set(file, 'blob:legacy-stat')
    assert.equal(resolve({ file }), '/' + file, 'local stat wins without consulting caches')
  }
  for (const file of ['armeChasse.png', 'teleporter.png']) {
    assert.equal(resolve({ file }), '')
    stats.set(file, 'blob:stat'); assert.equal(resolve({ file }), 'blob:stat')
    effects.set(file, 'blob:effect'); assert.equal(resolve({ file }), 'blob:effect')
    effects.set(file, ''); assert.equal(resolve({ file }), 'blob:stat')
  }
  assert.equal(resolve({ file: '' }), '', 'Scale keeps its unmapped fallback')
})

test('Search C1/C2 uses the published dense rhythm and Heading role', () => {
  const local = css.slice(css.indexOf('/* Search rich-choice:'), css.indexOf('.search-results-scroll-viewport {'))
  assert.doesNotMatch(local, /--dc-dense-stat-row-gap/)
  assert.match(local, /\.search-rich-card__meta\s*\{[^}]*gap: var\(--dc-dense-row-gap\)/)
  assert.match(local, /\.search-rich-card__section\s*\{[^}]*gap: var\(--dc-space-content\)/)
  assert.match(local, /\.search-rich-card__section-content\s*\{[^}]*gap: var\(--dc-dense-row-gap\)/)
  const title = local.match(/\.search-rich-card__identity h3\s*\{([^}]*)\}/)![1]!
  assert.match(title, /font: var\(--dc-type-heading\);/)
  assert.doesNotMatch(title, /line-height:/)
  assert.doesNotMatch(title, /font-size:|font-weight:|14px|800/)
  assert.doesNotMatch(title, /--dc-type-label/)
  assert.equal(UI_FOUNDATION_BY_ID.get('dense-row-gap')!.token, '--dc-dense-row-gap')
})
test('Search retains the historic single formatter and leaves weapon ranges independent', () => {
  const projection = app.slice(app.indexOf('function searchRichChoice('), app.indexOf('/** Source de vérité unique des conditions'))
  assert.match(projection, /value: effectDisplayAmount\(effect\)/)
  assert.doesNotMatch(projection, /searchEffectRange|effectRangeLabel/)
  assert.match(app, /function effectDisplayAmount\(effect: ItemEffect, value = effectValue\(effect\)\)/)
  assert.match(app, /if \(effect\.to === 0\) return effect\.from\s+return Math\.max\(effect\.from, effect\.to\)/)
  assert.match(app, /function weaponEffectDisplayAmount\(/)
  assert.match(projection, /itemWeaponEffects\(item\)\.map/)
})

test('weapon information separates labelled values without dropping or prefixing descriptive rows', () => {
  const rows = [
    { id: 'cost', label: 'Coût', value: '5 PA' },
    { id: 'casts', label: 'Utilisations par tour :', value: '1' },
    { id: 'range', label: 'Portée', value: '1 à 3' },
    { id: 'line', value: 'Lancé en ligne uniquement' },
    { id: 'diagonal', value: 'Lancé en diagonale uniquement' },
    { id: 'los', value: 'Lancé sans ligne de vue' },
    { id: 'hands', value: 'Arme à deux mains' },
  ]
  const result = searchWeaponInformation(rows)
  assert.equal(result.length, rows.length)
  assert.equal(result[1]!.label, 'Utilisations par tour')
  assert.equal(rows[1]!.label, 'Utilisations par tour :')
  assert.deepEqual(result.slice(3), rows.slice(3))
  assert.match(card, /searchCompactInformation\(props.choice.information\)/)
  assert.match(card, /:title="info.accessibleText" :aria-label="info.accessibleText"/)
})

test('Search preserves unknown and grouped condition expressions rather than hiding partial parses', () => {
  assert.equal(searchNeedsConditionExpression('CS>100&CI>100'), false)
  assert.equal(searchNeedsConditionExpression('Pk<3'), false)
  assert.equal(searchNeedsConditionExpression('PK<3'), true, 'case is semantic, not normalized')
  assert.equal(searchNeedsConditionExpression('PO!10119'), true, 'preserve unevaluable inventory criterion in the full model')
  assert.equal(searchNeedsConditionExpression('CS>100&PO!42'), true, 'generic token, not a Vampyre ID exception')
  assert.equal(searchNeedsConditionExpression('(CS>100|CI>100)&CA>100'), true)
  assert.equal(searchNeedsConditionExpression('CS>100&Pe=1'), true)
  assert.equal(searchNeedsConditionExpression('unrecognized expression'), true)
})

test('both Search branches share a local rich projection and retain equip/set business actions', () => {
  assert.equal((app.match(/<SearchRichItemCard\b[^>]*\bv-for=/g) || []).length, 2)
  assert.equal((app.match(/@equip="equipItem\(item\)" @open-set="openItemSet"/g) || []).length, 2)
  for (const fn of ['itemWeaponInformation(item)', 'itemWeaponEffects(item)', 'itemVisibleEffects(item)', 'itemSpecialEffects(item)', 'itemConditions(item)', 'itemPreviewConditionRows(item)']) {
    assert.ok(app.slice(app.indexOf('function searchRichChoice('), app.indexOf('/** Source de vérité unique des conditions')).includes(fn), fn)
  }
  assert.match(app, /profile: isLegendaryItem\(item\) \? LEGENDARY_ACCENT_PROFILE : undefined/)
  assert.match(app, /accentLevel: isLegendaryItem\(item\) \? 'asserted' : undefined/)
  assert.match(card, /as="button" type="button" pressable/)
  assert.match(card, /:aria-labelledby=/)
  assert.match(card, /:aria-describedby=/)
  assert.match(card, /@click="emit\('equip'\)"\s*\/>/)
  assert.match(card, /<button v-if="choice\.setId && choice\.setName" type="button" class="search-rich-card__set dc-inline-action"/)
  assert.match(card, /@click\.stop="emit\('openSet', choice\.setId\)"/)
  assert.doesNotMatch(card, /#panoplie-|@keydown\.space|<a v-if="choice\.setId/)
  assert.doesNotMatch(card, /disabled|aria-disabled|aria-selected|role="button"|frost-subpanel|frost-item-card|dense-stat-line|Trop haut/)
})

test('Search stats share a derived value column while labels wrap and set action uses primary text', () => {
  assert.match(card, /class="search-rich-card__stat-value"/)
  assert.match(card, /class="search-rich-card__stat-label"/)
  assert.match(css, /\.search-rich-card__stats\s*\{\s*grid-template-columns: var\(--dc-data-icon-track-size-dense\) max-content minmax\(0, 1fr\);/)
  assert.match(css, /\.search-rich-card__stat,\s*\.search-rich-card__stat-rows\s*\{\s*grid-template-columns: subgrid;/)
  assert.match(css, /\.search-rich-card__stat-value\s*\{\s*text-align: right;\s*white-space: nowrap;/)
  assert.match(css, /\.search-rich-card__stat--description > \.search-rich-card__stat-label\s*\{\s*grid-column: 2 \/ -1;/)
  assert.equal(UI_CATALOG_BY_ID.get('inline-action')?.status, 'stable')
  assert.doesNotMatch(css.match(/\.search-rich-card__set\s*\{([^}]*)\}/)![1]!, /color:|font:|line-height:|outline:|text-decoration:/)
})

test('Search compact body preserves block order and separates data Negative from level/condition Danger', () => {
  const sections = ['v-if="compactInformation.length"', 'choice.weaponEffects.length', 'choice.effects.length', 'compactSpecialEffects.length', 'v-if="conditionSummary"']
  const positions = sections.map((name) => card.indexOf(name))
  assert.ok(positions.every((position, i) => position >= 0 && (i === 0 || position > positions[i - 1])))
  assert.match(card, /class="search-rich-card__bullet" aria-hidden="true">•/)
  assert.match(card, /class="search-rich-card__initial" aria-hidden="true"/)
  assert.match(css, /\.search-rich-card__negative\s*\{\s*color: var\(--dc-data-state-negative\);/)
  assert.match(css, /\.search-rich-card__danger\s*\{\s*color: var\(--dc-danger\);/)
  const localStyles = css.slice(css.indexOf('/* Search rich-choice:'), css.indexOf('.search-results-scroll-viewport {'))
  assert.doesNotMatch(localStyles, /line-clamp|ellipsis|data-state-buff|--dc-danger.*background|box-shadow|border-radius|background:|filter:|transition:/)
  const geometry = readFileSync(new URL('../src/compositions/buildGeometry.css', import.meta.url), 'utf8')
  assert.match(geometry, /grid-template-columns: var\(--bp-geo-card-tracks\)/)
  assert.equal((geometry.match(/\.search-choice-grid > :nth-child\(8n\+/g) || []).length, 8)
  assert.doesNotMatch(app, /searchPrototypeGeometry|data-grid-remainder/)
  assert.match(localStyles, /align-items: stretch/)
  assert.match(localStyles, /\.search-rich-card > button\.search-rich-card__equip\s*\{\s*position: absolute;\s*inset: 0;/)
  assert.doesNotMatch(localStyles, /minmax\(190px|grid-auto-rows|overflow-y:\s*(?:auto|scroll)/)
  assert.match(geometry, /padding: var\(--dc-liquid-structural-inset\)/)
  assert.equal((app.match(/<DcWorkspaceOverlay v-/g) || []).length, 2)
})

test('S1 reuses the actual covered FM vocabulary, never a parallel Search alias table', () => {
  const body = app.match(/function forgemagieCharacteristicLabel\(characteristic: Characteristic\): string \{([\s\S]*?)\n\}/)?.[1]
  assert.ok(body, 'covered formatter must remain inspectable')
  const formatter = new Function('characteristic', 'characteristicLabel', 'characteristicLabelWithUnit', 'denseCharacteristicUsesPercent', body)
  const coveredLabel = (c: { keyword: string; name: string }) => formatter(c, characteristicLabel, characteristicLabelWithUnit, denseCharacteristicUsesPercent)
  const cases = [
    [125, 'vitality', 'Vitalité', '80', 'Vitalité', 'Vitalité'],
    [414, 'pushDamageBonus', 'Poussée', '10', 'Dommages Poussée', 'Do Poussée'],
    [416, 'pushDamageReduction', 'Poussée (fixe)', '12', 'Résistance Poussée', 'Ré Poussée'],
    [244, 'neutralElementReduction', 'Neutre (fixe)', '5', 'Résistance Neutre', 'Ré Neutre'],
    [220, 'reflectDamage', 'Renvoi', '15', 'Renvoi', 'Renvoi'],
    [415, 'pushDamageBonus', 'Poussée', '-10', 'Dommages Poussée', 'Do Poussée'],
  ] as const
  for (const [id, keyword, name, value, label, expected] of cases) {
    const input = { id: String(id), value, label, icon: id === 220 ? '' : 'stat.png', negative: value.startsWith('-') }
    const actual = searchStatSemantics(input, coveredLabel({ keyword, name }))
    assert.deepEqual(actual, { ...input, kind: 'S1', label: expected })
    assert.equal(input.label, label)
  }
  assert.match(app, /searchStatSemantics\([\s\S]*?characteristic \? forgemagieCharacteristicLabel\(characteristic\) : undefined/)
  assert.match(card, /:data-stat-kind="effect.kind"/)
  const statTemplate = card.slice(card.indexOf('v-for="effect in choice.effects"'), card.indexOf('compactSpecialEffects.length'))
  assert.ok(statTemplate.indexOf('<img') < statTemplate.indexOf('<strong'))
  assert.ok(statTemplate.indexOf('<strong') < statTemplate.indexOf('class="search-rich-card__stat-label"'))
  assert.doesNotMatch(statTemplate, /<svg|viewBox/)
  assert.match(statTemplate, /<img v-if="effect.icon" :src="effect.icon" alt=""/)
  assert.match(statTemplate, /v-else class="search-rich-card__bullet" aria-hidden="true"/)
  assert.match(statTemplate, /'dc-dense-data-value': effect.kind === 'S1'/)
  assert.match(statTemplate, /'dc-dense-data-label': effect.kind === 'S1'/)
  assert.match(statTemplate, /'search-rich-card__negative': effect.kind !== 'S1' && effect.negative/)
  assert.match(statTemplate, /<strong[^>]*'search-rich-card__negative': effect.kind === 'S1' && effect.negative/)
})

test('simple characteristic percentages move their unit to the covered secondary label', () => {
  for (const [value, label, canonical, number, expectedLabel] of [
    ['300', 'Vitalité', 'Vitalité', '300', 'Vitalité'],
    ['3%', 'Critique', 'Critique', '3', '% Critique'],
    ['6%', 'Résistance Terre', '% Ré Terre', '6', '% Ré Terre'],
    ['6%', 'Résistance Feu', '% Ré Feu', '6', '% Ré Feu'],
    ['25', 'Dommages Poussée', 'Do Poussée', '25', 'Do Poussée'],
    ['-6%', 'Résistance Feu', '% Ré Feu', '-6', '% Ré Feu'],
  ]) {
    const input = { id: 'witness', value: value!, label: label!, icon: 'stat.png', negative: value!.startsWith('-') }
    assert.deepEqual(searchStatSemantics(input, canonical), { ...input, kind: 'S1', value: number, label: expectedLabel })
    assert.equal(input.value, value, 'source data is not rewritten')
  }
})

test('other S2 units/ranges, unknown stats and D descriptions remain unchanged', () => {
  for (const [value, label, canonical, expectedKind] of [
    ['7%', 'Stat inconnue', undefined, 'S2'],
    ['10,5%', 'Résistance Neutre', '% Ré Neutre', 'S2'],
    ['3 PA', 'Coût', 'Coût', 'S2'],
    ['12 à 42', 'Soins', 'Soins', 'S2'],
    ['12,5', 'Stat inconnue', undefined, 'S2'],
    ['5', 'Stat 999', undefined, 'S2'],
    ['', 'Arme de chasse', undefined, 'D'],
  ] as const) {
    const input = { id: 'witness', value, label, icon: '', negative: false }
    assert.deepEqual(searchStatSemantics(input, canonical), { ...input, kind: expectedKind })
  }
  assert.equal(searchStatSemantics({ id: 'large', value: '9\u202f999', label: 'Vitalité', icon: '', negative: false }, 'Vitalité').kind, 'S1')
  assert.match(card, /<template v-for="special in compactSpecialEffects" :key="special.id">/)
  assert.match(card, /<span>\{\{ special.name \}\}<\/span>/)
  assert.match(card, /<p v-else>\{\{ special.description \}\}<\/p>/)
  assert.match(app, /specialEffects: itemSpecialEffects\(item\)/)
})

test('current compact card fixture renders SC1 data, centered identity and container-owned empty spacing', async () => {
  const commonCss = readFileSync(fileURLToPath(import.meta.resolve('@dofus-companion/ui/styles.css')), 'utf8')
  const localCss = css.slice(css.indexOf('/* Search rich-choice:'), css.indexOf('.search-results-scroll-viewport {'))
  const scopedCss = card.split('<style scoped>')[1]!.split('</style>')[0]!
  const { geometryFixtureStyles, geometryFixtureCss } = await import('./helpers/buildGeometryFixture')
  const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true })
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 })
    // Match main.ts: Quasar defaults, application CSS, then public UI CSS.
    await page.setContent(`<style>p {margin:0 0 16px} ${localCss} ${commonCss} ${scopedCss} ${geometryFixtureCss(1920)}</style>
      <main class="app-shell dc-geometry-context"><article class="search-rich-card"><div class="search-rich-card__content">
      <header class="search-rich-card__identity"><span class="search-rich-card__initial" aria-hidden="true">N</span><h3 id="search-choice-name-fixture">Nom</h3><div id="search-choice-meta-fixture" class="search-rich-card__meta"><span>Niveau 200</span> · <span>Anneau</span></div></header>
      <section class="search-rich-card__section search-rich-card__stats" aria-label="Effets">
      <div class="search-rich-card__section-content search-rich-card__stat-rows">
      ${['normal','negative'].map(state=>`<div class="search-rich-card__effect search-rich-card__stat" data-stat-kind="S1"><span class="search-rich-card__bullet" aria-hidden="true">•</span><strong class="search-rich-card__stat-value dc-dense-data-value ${state==='negative'?'search-rich-card__negative':''}">${state==='negative'?'-10':'15'}</strong><span class="search-rich-card__stat-label dc-dense-data-label">Renvoi</span></div>`).join('')}
      </div>
      </section></div></article><div class="search-choice-grid"><p class="search-choice-empty">Aucun équipement trouvé</p></div>
      <article class="search-rich-card"><header class="search-rich-card__identity"><h3>Nom<br>multiligne</h3></header></article>
      <div id="covered-reference" class="dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5"><span class="dc-dense-stat-line__icon"></span><strong class="dc-dense-data-value dc-dense-stat-line__value">300</strong><span class="dc-dense-data-label dc-dense-stat-line__label">Vitalité</span></div></main>`)
    for (const theme of ['dark','light']) {
      const result = await page.evaluate(theme => {
        document.documentElement.dataset.theme = theme
        return { rows:[...document.querySelectorAll('.search-rich-card__stat')].map(row=>({
          value:getComputedStyle(row.querySelector('strong')!).color,
          label:getComputedStyle(row.querySelector('.search-rich-card__stat-label')!).color,
          tabular:getComputedStyle(row.querySelector('strong')!).fontVariantNumeric,
          align:getComputedStyle(row.querySelector('strong')!).textAlign,
        })), margin:getComputedStyle(document.querySelector('p')!).margin }
      }, theme)
      assert.equal(result.rows[0]!.value, theme==='dark'?'rgb(245, 245, 245)':'rgb(5, 5, 5)')
      assert.equal(result.rows[1]!.value, 'oklch(0.7 0.17 25)')
      for (const row of result.rows) {
        assert.equal(row.label, theme==='dark'?'rgb(165, 165, 165)':'rgb(45, 45, 45)')
        assert.equal(row.tabular,'tabular-nums')
        assert.equal(row.align,'right')
      }
      assert.equal(result.margin,'0px')
    }
    const metrics = await page.evaluate(() => {
      const rows = [...document.querySelectorAll('.search-rich-card__stat')]
      const titles = [...document.querySelectorAll('h3')]
      const meta = document.querySelector('.search-rich-card__meta')!
      const ref = document.querySelector('#covered-reference')!
      return {
        titles: titles.map(el => ({ height: el.getBoundingClientRect().height, size: getComputedStyle(el).fontSize, weight: getComputedStyle(el).fontWeight })),
        identityGap: titles[0]!.getBoundingClientRect().top - document.querySelector('.search-rich-card__initial')!.getBoundingClientRect().bottom,
        metaGap: meta.getBoundingClientRect().top - titles[0]!.getBoundingClientRect().bottom,
        metaInline: meta.children[0]!.getBoundingClientRect().top === meta.children[1]!.getBoundingClientRect().top,
        centered: getComputedStyle(titles[0]!.parentElement!).textAlign,
        imageSize: document.querySelector('.search-rich-card__initial')!.getBoundingClientRect().width,
        typography: [ref.querySelector('strong')!, ref.querySelector('.dc-dense-stat-line__label')!, rows[0]!.querySelector('strong')!, rows[0]!.querySelector('.search-rich-card__stat-label')!].map(el => {
          const s = getComputedStyle(el)
          return [s.fontFamily, s.fontSize, s.fontWeight, s.lineHeight, s.color, s.fontVariantNumeric]
        }),
        sectionPadding: getComputedStyle(document.querySelector('.search-rich-card__stats')!).paddingTop,
        separator: getComputedStyle(document.querySelector('.search-rich-card__stats')!).borderTopWidth,
        rowGap: rows[1]!.getBoundingClientRect().top - rows[0]!.getBoundingClientRect().bottom,
        rows: rows.map(row => ({
          align: getComputedStyle(row).alignItems,
          gap: getComputedStyle(row).columnGap,
          height: row.getBoundingClientRect().height,
          parts: ['strong', '.search-rich-card__stat-label'].map(selector => {
            const s = getComputedStyle(row.querySelector(selector)!)
            return [s.fontSize, s.fontWeight, s.lineHeight]
          }),
        })),
      }
    })
    assert.equal(metrics.sectionPadding, '8px')
    assert.equal(metrics.separator, '1px')
    assert.equal(metrics.rowGap, 4)
    assert.equal(metrics.identityGap, 4)
    assert.equal(metrics.metaGap, 4)
    assert.equal(metrics.metaInline, true)
    assert.equal(metrics.centered, 'center')
    assert.equal(metrics.imageSize, 48)
    assert.deepEqual(metrics.titles, [{ height: 20, size: '14px', weight: '900' }, { height: 40, size: '14px', weight: '900' }])
    // SC1 deliberately projects Data onto the compact 12px size, not B5 Data14.
    for (const [actual, reference] of [[2, 0], [3, 1]]) {
      const expected = [...metrics.typography[reference]!]
      expected[1] = '12px'
      assert.deepEqual(metrics.typography[actual], expected)
    }
    for (const row of metrics.rows) {
      assert.equal(row.align, 'center')
      assert.equal(row.gap, '4px')
      assert.equal(row.height, 18)
      for (const part of row.parts) assert.deepEqual(part, ['12px', '700', '18px'])
    }
    for (const width of [1920,2560,3840]) {
      const { geometry: g } = geometryFixtureStyles(width)
      await page.setContent(`<style>body {margin:0} ${localCss} ${commonCss} ${geometryFixtureCss(width)}</style><main class="app-shell" style="padding:0"><div class="search-choice-grid" style="width:${g.cardModule}px">${'<article class="search-rich-card">Stat</article>'.repeat(8)}</div></main>`)
      const result = await page.evaluate(()=>{
        const g=document.querySelector<HTMLElement>('.search-choice-grid')!
        return {gap:getComputedStyle(g).gap,overflow:g.scrollWidth>g.clientWidth,rects:[...g.children].map(e=>e.getBoundingClientRect().toJSON())}
      })
      assert.equal(result.overflow,false)
      for(const [i,rect] of result.rects.entries()) {
        assert.equal(rect.width,g.card)
        for(const value of [rect.x,rect.y,rect.width,rect.height])assert.equal(value,Math.round(value))
        if(i)assert.equal(rect.x-result.rects[i-1]!.right,g.searchSpaces[i+4])
      }
      assert.equal(result.rects.length,8)
      assert.equal(result.rects[7]!.right,g.cardModule)
    }
  } finally { await browser.close() }
})
