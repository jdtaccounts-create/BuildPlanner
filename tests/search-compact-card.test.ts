import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'
import { chromium } from 'playwright-core'
import { searchCompactConditions, searchCompactCritical, searchCompactGrid, searchCompactInformation } from '../src/compositions/searchCompactCard'
import type { SearchRichChoice } from '../src/compositions/searchRichChoice'
import { UI_FOUNDATION_BY_ID } from '@dofus-companion/ui/catalog'
import { DC_GEOMETRY_METRIC_PROPERTIES } from '@dofus-companion/ui'
import { deriveBuildGeometry, SEARCH_WEAPON_INFO_BLOCK_REFERENCE } from '../src/compositions/buildGeometry'
import ts from 'typescript'
import { ALLOCATABLE_CHARACTERISTICS, buildStats, createEmptyBuildState, resolveEquipmentSlot } from '../src/domain/build'
import { cloneBuildState } from '../src/domain/library'
import { characteristicLabel } from '../src/domain/characteristicLabels'
import type { CatalogData, CatalogItem, Characteristic } from '../src/domain/types'

const card = readFileSync(new URL('../src/components/SearchRichItemCard.vue', import.meta.url), 'utf8')
const app = readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')
const failure = (code = 'CS', label = 'Force'): SearchRichChoice['conditionFailures'][number] => ({
  code, label, icon: `${code}.png`,
})

// Exercise the actual App evaluator and preview, not a second test evaluator.
// Isolated in-memory catalogue; no user build, storage, network or app writes.
function conditionHarness() {
  const candidate: CatalogItem = {
    id: 1, name: 'Self-satisfying witness', raw_type: 'Amulette', type_id: 1,
    type_name: 'Amulette', item_type_category_id: 0, slot_positions: [0], image_path: '',
    criterions: 'CV>=600', effects: [{ from: 100, to: 100, characteristic: 11, category: 0, elementId: -1, effectId: 125 }],
  }
  const state = createEmptyBuildState()
  state.characteristicAllocation = { vitality: 500 }
  const characteristics = [
    { id: 11, keyword: 'vitality', name: 'Vitalité' }, { id: 10, keyword: 'strength', name: 'Force' },
    { id: 13, keyword: 'agility', name: 'Agilité' }, { id: 12, keyword: 'wisdom', name: 'Sagesse' },
  ].map((c, order): Characteristic => ({ ...c, asset: '', icon_file: null, icon_path: null, visible: true, order, category_id: 2, upgradable: true }))
  const data: CatalogData = { items: { 1: candidate }, recipes: {}, itemSets: {}, metadata: {} }
  const deps = {
    build: { value: state }, data: { value: data }, characteristics: { value: characteristics },
    characteristicByKeyword: { value: new Map(characteristics.map(c => [c.keyword, c])) },
    activeSlotKey: { value: null }, ALLOCATABLE_CHARACTERISTICS, buildStats, cloneBuildState,
    resolveEquipmentSlot, characteristicLabel, STAT_ICON_FILES: { vitality: 'pv.png', strength: 'force.png', agility: 'agilite.png', wisdom: 'sagesse.png' },
    formatEffectNumber: (n: number) => String(n),
  }
  const source = app.slice(app.indexOf('function itemConditions('), app.indexOf('function itemPreviewConditionRows('))
  const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText
  const api = new Function(...Object.keys(deps), `${compiled}; return { evaluateCriterionExpression, itemPreviewConditionContext, createConditionEvaluationContext, conditionActualValue, itemConditions };`)(...Object.values(deps))
  return { api, candidate, state, data }
}

test('SC2.5 actual evaluator omits success/unknown/fulfilled OR and retains known failures in mixed AND', () => {
  const { api, state } = conditionHarness()
  state.characteristicAllocation.strength = 110
  const codes = (expression: string) => api.evaluateCriterionExpression(expression).issues.map((x: { code: string }) => x.code)
  for (const expression of ['', 'CS>=100', 'CS>=100|CA>=100', 'PZ=1&(Qa=2035)', 'BI=1', 'OS=505', 'CA>=100|PZ=1']) {
    assert.deepEqual(codes(expression), [], expression)
  }
  assert.deepEqual(codes('CA>=100'), ['CA'])
  assert.deepEqual(codes('CA>=100&CW>=50'), ['CA', 'CW'])
  assert.deepEqual(codes('CW>=50&Ps=1'), ['CW'])
  assert.deepEqual(codes('CS>300&CS<50'), ['CS', 'CS'], 'keep complete domain issues; only compact icons deduplicate')
})

test('SC2.5 actual preview evaluates own stats and replacement without mutating the live build', () => {
  const { api, candidate, state, data } = conditionHarness()
  const before = structuredClone(state)
  assert.equal(api.conditionActualValue('vitality'), 500)
  assert.equal(api.evaluateCriterionExpression(candidate.criterions).valid, false)
  const context = api.itemPreviewConditionContext(candidate)
  assert.equal(api.conditionActualValue('vitality', context), 600)
  assert.deepEqual(api.evaluateCriterionExpression(candidate.criterions, context).issues, [])
  assert.deepEqual(state, before)
  data.items[2] = { ...candidate, id: 2, effects: [{ ...candidate.effects![0]!, from: 200, to: 200 }] }
  state.slots.amulet = 2
  const occupied = structuredClone(state)
  assert.equal(api.conditionActualValue('vitality'), 700)
  assert.equal(api.conditionActualValue('vitality', api.itemPreviewConditionContext(candidate)), 600, 'replace, never add both items')
  assert.deepEqual(state, occupied)
})

test('SC2.5 projection uses candidate context and complete evaluator; compact never parses or guesses failure', () => {
  assert.match(app, /failures: evaluateCriterionExpression\(itemConditions\(item\), context\).issues/)
  assert.match(app, /conditionFailures: \(visibleItemConditionPreviews.value.get\(item.id\)\?\.failures\s*\?\? evaluateCriterionExpression\(expression, itemPreviewConditionContext\(item\)\).issues\)/)
  const compact = readFileSync(new URL('../src/compositions/searchCompactCard.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(compact, /searchNeedsConditionExpression|condition\.satisfied|matchAll/)
  assert.match(card, /gap: var\(--dc-dense-inline-gap\)/)
  assert.match(card, /\.search-rich-card__special-name \{[\s\S]*?grid-template-columns: var\(--dc-data-icon-track-size-dense\) minmax\(0, 1fr\)/)
  assert.match(app, /dealtDamageMultiplierSpells: 'dmgSort\.png'/)
})

test('SC2 maps semantic slots in fixed order without rewriting the complete information model', () => {
  const rows = [
    { id: 'hands', value: 'Arme à deux mains' },
    { id: 'critical', label: 'Critique', value: '10% (+7 Dommages)', icon: 'critique.png' },
    { id: 'casts', label: 'Utilisations par tour', value: '2', icon: 'dmgArme.png' },
    { id: 'range', label: 'Portée', value: '20 à 21', icon: 'po.png' },
    { id: 'cost', label: 'Coût', value: '4 PA', icon: 'pa.png' },
  ]
  const before = structuredClone(rows)
  const compact = searchCompactInformation(rows)
  assert.deepEqual(compact.map(info => [info.id, info.column, info.value]), [
    ['cost', 1, '4'], ['range', 2, '20–21'], ['critical', 3, '10%'], ['casts', 4, '2'],
  ])
  assert.equal(compact[0]!.accessibleText, 'Coût : 4 PA')
  assert.equal(compact[1]!.accessibleText, 'Portée : 20 à 21')
  assert.equal(compact[2]!.accessibleText, 'Critique : 10% (+7 Dommages)')
  assert.deepEqual(rows, before)
  assert.equal(compact.some(info => info.id === 'hands'), false)
  assert.deepEqual(searchCompactInformation(rows.filter(row => row.id === 'range')).map(info => info.column), [1])
  assert.deepEqual(searchCompactInformation([{ id: 'los', value: 'Sans ligne de vue' }]), [])
})

test('SC2.2B range uses U+2013 without spaces, leaves single/unknown ranges and other formats intact', () => {
  for (const [id, value, expected] of [
    ['cost', '4 PA', '4'], ['cost', '20 PA', '20'],
    ['range', '2 à 7', '2–7'], ['range', '20 à 21', '20–21'], ['range', '1', '1'], ['range', '0', '0'],
    ['range', 'inconnu', 'inconnu'], ['range', '2 à 7 modifiable', '2 à 7 modifiable'],
    ['cost', '4 PA supplémentaires', '4 PA supplémentaires'], ['casts', '2', '2'],
  ]) {
    const rows = [{ id: id!, value: value! }]
    const [compact] = searchCompactInformation(rows)
    assert.equal(compact!.value, expected)
    assert.equal(rows[0]!.value, value)
  }
  assert.equal(searchCompactInformation([{ id: 'range', value: '2 à 7' }])[0]!.value.codePointAt(1), 0x2013)
  const sourceRange = app.slice(app.indexOf('function weaponRangeLabel('), app.indexOf('function itemWeaponInformation('))
  assert.ok(sourceRange.includes('${minimum} à ${maximum}'), 'global range formatter remains unchanged')
})

test('SC2.2B omits impossible criticals without empty columns, zero text or invented casts', () => {
  const projection = app.slice(app.indexOf('function itemWeaponInformation('), app.indexOf('function itemSpecialEffects('))
  assert.match(projection, /if \(weapon.critical_hit_probability > 0\) \{\s*rows.push\(\{\s*id: 'critical'/)
  assert.match(projection, /if \(weapon.max_cast_per_turn > 0\)/)
  const without = searchCompactInformation([
    { id: 'cost', value: '4 PA' }, { id: 'range', value: '2 à 7' }, { id: 'casts', value: '1' },
  ])
  assert.deepEqual(without.map(row => [row.id, row.column, row.value]), [
    ['cost', 1, '4'], ['range', 2, '2–7'], ['casts', 3, '1'],
  ])
  assert.equal(without.some(row => row.id === 'critical' || row.value === '0%'), false)
  assert.equal(searchCompactInformation([{ id: 'cost', value: '0 PA' }, { id: 'range', value: '0' }]).length, 2)
})

test('SC2.1 preserves actual special names and complete descriptions without guessing names', () => {
  const projection = app.slice(app.indexOf('function itemSpecialEffects('), app.indexOf('function itemConditions('))
  assert.match(projection, /name: effect.name, description: effect.description.trim\(\)/)
  assert.match(projection, /\.\.\.effect,\s*description: projectItemDescription\(effect.description/)
  assert.match(card, /v-if="special.name !== undefined" class="search-rich-card__special-name"/)
  assert.match(card, /<img v-if="special.icon" :src="special.icon" alt="" aria-hidden="true">/)
  assert.doesNotMatch(card, /auto_awesome/)
  assert.match(app, /specialEffects: itemSpecialEffects\(item\)\.map\(\(special\) => special.name === undefined \? special : \{\s*\.\.\.special, icon: overviewIconUrl\(STAT_ICON_FILES.dealtDamageMultiplierSpells\)/)
  assert.match(card, /\.search-rich-card__special-name > img,[\s\S]*?width: var\(--dc-data-icon-track-size-dense\);[\s\S]*?height: var\(--dc-data-icon-track-size-dense\);/)
  assert.match(card, /<span>\{\{ special.name \}\}<\/span>/)
  assert.match(card, /<p v-else>\{\{ special.description \}\}<\/p>/)
  assert.doesNotMatch(projection, /name:\s*effect.description|name:[^,\n]*(?:split|slice|substring)/)
})

test('SC2 compact critical extraction is bounded, keeps the full bonus and flags unknown formats', () => {
  assert.equal(searchCompactCritical('10% (+7 Dommages)'), '10%')
  assert.equal(searchCompactCritical('30% (+14 Dommages)'), '30%')
  assert.equal(searchCompactCritical('100% (+0 Dommages)'), '100%')
  for (const value of ['Critique 10%', '10% / 30%', 'inconnu', '10% (++7 Dommages)', '10% (+7 Dommages) suite']) {
    assert.equal(searchCompactCritical(value), null)
    const [row] = searchCompactInformation([{ id: 'critical', value }])
    assert.equal(row!.value, value, 'unknown information is never guessed or deleted')
    assert.equal(row!.unrecognizedCritical, true)
  }
})

test('SC2.5 no evaluated failure means no compact block; one failure keeps its accessible meaning', () => {
  assert.equal(searchCompactConditions({ conditionFailures: [] }), null)
  assert.deepEqual(searchCompactConditions({ conditionFailures: [failure()] }), {
    failures: [failure()], accessibleText: 'Conditions non respectées : Force',
  })
})

test('SC2.5 deduplicates only icons by business code, preserves first appearance and does not mutate issues', () => {
  const failures = [failure('CA', 'Agilité'), failure(), failure('CA', 'Agilité')]
  const before = structuredClone(failures)
  assert.deepEqual(searchCompactConditions({ conditionFailures: failures }), {
    failures: failures.slice(0, 2), accessibleText: 'Conditions non respectées : Agilité, Force',
  })
  assert.deepEqual(failures, before)
})

test('SC2.2B fixed cells project 36/48/72 with 4 or 3 real blocks and exact common centers', () => {
  assert.equal(SEARCH_WEAPON_INFO_BLOCK_REFERENCE, 36)
  for (const [viewport, available, block, icon, gap, four, three] of [
    [1920, 174, 36, 18, 8, 168, 124],
    [2560, 232, 48, 24, 11, 225, 166],
    [3840, 350, 72, 36, 16, 336, 248],
  ]) {
    assert.equal(deriveBuildGeometry(viewport!).variables['--bp-geo-weapon-info-block'], `${block}px`)
    for (const count of [4, 3]) {
      const args = [available!, block!, icon!, gap!, count] as const
      const layout = searchCompactGrid(...args)
      assert.equal(layout.width, count === 4 ? four : three)
      assert.equal(layout.fits, true)
      assert.deepEqual(layout.tracks, Array(count).fill(block))
      for (const n of [...layout.tracks, layout.leading, layout.iconLeading]) assert.ok(Number.isInteger(n))
      assert.deepEqual(searchCompactGrid(...args), layout)
      assert.ok(Math.abs(available! - layout.width - 2 * layout.leading) <= 1)
      assert.equal(layout.iconLeading + icon! / 2, block! / 2)
    }
  }
  assert.equal(searchCompactGrid(174, 36, 18, 8, 4).leading, 3)
  assert.equal(searchCompactGrid(174, 36, 18, 8, 3).leading, 25)
  assert.equal(searchCompactGrid(150, 36, 18, 8, 4).fits, false, 'never shrink cells to hide a failed capacity gate')
  assert.equal(searchCompactGrid(174, 36, 18, 8, 0).width, 0)
})

test('SC2 header, semantic sections and separators cannot render orphan lines or empty headings', () => {
  const template = card.slice(card.indexOf('<template>'), card.indexOf('<style scoped>'))
  assert.doesNotMatch(template, /<h4|<hr|Expression :|v-for="condition/)
  const header = template.slice(template.indexOf('<header'), template.indexOf('</header>'))
  const sequence = ['class="search-rich-card__image"', '<h3', 'class="search-rich-card__meta"', 'class="search-rich-card__set dc-inline-action"']
  assert.ok(sequence.every((part, i) => header.indexOf(part) >= 0 && (!i || header.indexOf(part) > header.indexOf(sequence[i - 1]!))))
  assert.match(header, /<\/span> · <span>\{\{ choice.type \}\}/)
  assert.equal((template.match(/<section v-if=/g) || []).length, 5)
  assert.match(card, /\.search-rich-card__section \+ \.search-rich-card__section\s*\{\s*border-top: var\(--dc-material-border-width\) solid var\(--dc-gray-040-235\);\s*padding-top: var\(--dc-space-content\)/)
  assert.match(template, /v-if="conditionSummary" class="search-rich-card__section search-rich-card__conditions"/)
  assert.match(template, /role="img" :aria-label="conditionSummary.accessibleText"/)
  assert.match(template, /name="error_outline" class="search-rich-card__danger" aria-hidden="true"/)
  assert.match(template, /:key="failure.code"/)
  assert.doesNotMatch(template, /conditionSummary.text|condition-summary|>Conditions</)
  assert.match(card, /getBoundingClientRect\(\).width/)
  assert.match(card, /document.fonts.ready/)
})

test('SC2 reuses existing semantic icon files and explicitly loads only visible weapon info assets', () => {
  for (const pair of ['cost: STAT_ICON_FILES.actionPoints', 'range: STAT_ICON_FILES.range', 'critical: STAT_ICON_FILES.criticalHit', 'casts: STAT_ICON_FILES.dealtDamageMultiplierWeapon']) assert.ok(app.includes(pair))
  assert.match(app, /visibleSearchItems.value.some\(isWeaponItem\) \? Object.values\(SEARCH_COMPACT_INFO_ICONS\)/)
  assert.match(card, /width: var\(--dc-data-icon-track-size-dense\);\s*height: var\(--dc-data-icon-track-size-dense\)/)
  assert.match(card, /grid-template-rows: var\(--dc-data-icon-track-size-dense\) var\(--dc-type-data-line-box\)/)
  assert.match(card, /:title="info.accessibleText" :aria-label="info.accessibleText" role="group"/)
})

test('SC2.4 shares the canonical dense icon metric without a residual vertical offset', () => {
  assert.equal(UI_FOUNDATION_BY_ID.get('data-icon-track-dense')!.token, '--dc-data-icon-track-size-dense')
  assert.equal(UI_FOUNDATION_BY_ID.get('data-icon-track-dense')!.status, 'stable')
  assert.ok(DC_GEOMETRY_METRIC_PROPERTIES.includes('--dc-data-icon-track-size-dense'))
  assert.match(card, /style.getPropertyValue\('--dc-data-icon-track-size-dense'\)/)
  assert.match(card, /style.getPropertyValue\('--bp-geo-weapon-info-block'\)/)
  assert.match(card, /grid-auto-columns: var\(--bp-geo-weapon-info-block\)/)
  assert.doesNotMatch(card, /data-sc2-track-value|createRange|gridColumn: info.column|repeat\(4, var\(--bp-geo-s32\)/)
  assert.match(card, /grid-row: 1 \/ span 2/)
  assert.match(card, /grid-template-rows: subgrid/)
  assert.match(card, /<img v-if="info.icon" :src="info.icon" alt="">\s*<strong aria-hidden="true">\{\{ info.value \}\}<\/strong>/)
  assert.doesNotMatch(card, /--dc-data-value-track-capacity/)
  assert.doesNotMatch(card, /--bp-geo-s28|--sc21-icon-top|margin-block-start|translateY/)
})

test('SC2.3 separates the dense vertical rhythm from unchanged horizontal Weapon Info spacing', () => {
  const grid = card.match(/\.search-rich-card__weapon-info-grid\s*\{([^}]+)\}/)![1]!
  assert.match(grid, /column-gap: var\(--dc-space-content\)/)
  assert.match(grid, /row-gap: var\(--dc-dense-row-gap\)/)
  assert.match(grid, /grid-auto-columns: var\(--bp-geo-weapon-info-block\)/)
  assert.match(grid, /grid-template-rows: var\(--dc-data-icon-track-size-dense\) var\(--dc-type-data-line-box\)/)
  assert.doesNotMatch(grid, /(?:padding|margin|min-height|transform)\s*:/)
  assert.ok(DC_GEOMETRY_METRIC_PROPERTIES.includes('--dc-dense-row-gap'))
  assert.equal(UI_FOUNDATION_BY_ID.get('dense-row-gap')!.token, '--dc-dense-row-gap')
})

test('SC2.4 real stylesheet keeps the image-to-value distance equal to the projected dense gap', async () => {
  const require = createRequire(import.meta.url)
  const ui = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
  const local = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')
  const scoped = card.split('<style scoped>')[1]!.split('</style>')[0]!
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    const page = await browser.newPage()
    for (const theme of ['dark', 'light']) for (const width of [1920, 2560, 3840]) for (const count of [4, 3]) {
      const g = deriveBuildGeometry(width)
      await page.setContent(`<style>${ui}\n${local}\n${scoped}</style><article class="search-rich-card"><div class="search-rich-card__weapon-info-grid">${Array.from({ length: count }, () => '<div class="search-rich-card__information"><img alt=""><strong>20–21</strong></div>').join('')}</div></article>`)
      const result = await page.evaluate(({ theme, scale, block }) => {
        document.documentElement.dataset.theme = theme
        const host = document.querySelector<HTMLElement>('article')!
        const reference = getComputedStyle(document.documentElement)
        for (const name of ['--dc-data-icon-track-size-dense', '--dc-type-data-line-box', '--dc-dense-row-gap', '--dc-space-content', '--dc-type-body-size']) {
          host.style.setProperty(name, `${Math.round(parseFloat(reference.getPropertyValue(name)) * scale)}px`)
        }
        host.style.setProperty('--bp-geo-weapon-info-block', block)
        const grid = host.querySelector<HTMLElement>('.search-rich-card__weapon-info-grid')!
        const style = getComputedStyle(grid), iconSize = parseFloat(style.getPropertyValue('--dc-data-icon-track-size-dense'))
        host.style.setProperty('--sc2-icon-leading', `${(parseFloat(block) - iconSize) / 2}px`)
        return {
          rows: getComputedStyle(grid).gridTemplateRows, height: grid.getBoundingClientRect().height,
          gap: parseFloat(style.rowGap), horizontalGap: parseFloat(style.columnGap),
          cells: [...grid.children].map(cell => {
            const image = cell.querySelector('img')!, value = cell.querySelector('strong')!
            const c = cell.getBoundingClientRect(), i = image.getBoundingClientRect(), v = value.getBoundingClientRect()
            return { cell: [c.width, c.height], icon: [i.width, i.height], valueHeight: v.height,
              realGap: v.top - i.bottom, imageOffset: i.top - c.top,
              centers: [c.x + c.width / 2, i.x + i.width / 2, v.x + v.width / 2] }
          }),
        }
      }, { theme, scale: g.scale, block: g.variables['--bp-geo-weapon-info-block']! })
      const icon = Math.round(18 * g.scale), gap = Math.round(4 * g.scale), height = icon + gap + Math.round(18 * g.scale)
      assert.equal(result.rows, `${icon}px ${icon}px`)
      assert.equal(result.gap, gap)
      assert.equal(result.horizontalGap, Math.round(8 * g.scale))
      assert.equal(result.height, height)
      for (const cell of result.cells) {
        assert.deepEqual(cell.cell, [Math.round(36 * g.scale), height])
        assert.deepEqual(cell.icon, [icon, icon])
        assert.equal(cell.valueHeight, icon)
        assert.equal(cell.realGap, gap)
        assert.equal(cell.imageOffset, 0)
        assert.ok(cell.centers.every(center => center === cell.centers[0]))
        assert.ok([...cell.cell, ...cell.icon, cell.realGap, ...cell.centers].every(Number.isInteger))
      }
    }
  } finally { await browser.close() }
})

test('SC2.3 real stylesheet draws exactly one separator per body block, never on a header-only card', async () => {
  const require = createRequire(import.meta.url)
  const ui = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
  const local = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')
  const scoped = card.split('<style scoped>')[1]!.split('</style>')[0]!
  assert.match(scoped, /\.search-rich-card__identity \+ \.search-rich-card__section,\s*\.search-rich-card__section \+ \.search-rich-card__section/)
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    const page = await browser.newPage()
    for (const theme of ['dark', 'light']) for (const hasSet of [false, true]) for (const count of [0, 1, 3, 5]) {
      await page.setContent(`<style>${ui}\n${local}\n${scoped}</style><div class="search-rich-card__content"><header class="search-rich-card__identity"><h3>Item</h3><div>Niveau · Type</div>${hasSet ? '<button class="search-rich-card__set dc-inline-action">Panoplie</button>' : ''}</header>${'<section class="search-rich-card__section"><p>Contenu réel</p></section>'.repeat(count)}</div>`)
      await page.evaluate(theme => { document.documentElement.dataset.theme = theme }, theme)
      const result = await page.evaluate(() => {
        const header = document.querySelector('header')!
        return { headerBorder: getComputedStyle(header).borderBottomWidth, setInHeader: !!header.querySelector('button'), rows: [...document.querySelectorAll('section')].map(e => {
          const s = getComputedStyle(e), previous = e.previousElementSibling!.getBoundingClientRect(), r = e.getBoundingClientRect()
          return { border: s.borderTopWidth, bottom: s.borderBottomWidth, padding: s.paddingTop, gap: r.top - previous.bottom, pigment: s.borderTopColor }
        }) }
      })
      assert.equal(result.headerBorder, '0px')
      assert.equal(result.setInHeader, hasSet)
      assert.equal(result.rows.length, count)
      for (const row of result.rows) assert.deepEqual(row, { border: '1px', bottom: '0px', padding: '8px', gap: 8, pigment: theme === 'dark' ? 'rgb(40, 40, 40)' : 'rgb(235, 235, 235)' })
    }
  } finally { await browser.close() }
})
