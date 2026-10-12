import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'
import { chromium } from 'playwright-core'
import { loadSpellCatalog } from '../src/data/spellCatalog'
import { createItemSpellReferenceIndex, hasItemSpellModifiers, projectItemSpellModifiers } from '../src/domain/itemSpellModifiers'
import type { CatalogItem } from '../src/domain/types'
import type { SpellCatalog } from '../src/domain/spells'
import { classItemDefinitions, classItemFixture } from './fixtures/class-items'
import { compactItemSpellModifier, itemSpellModifierColumns, ITEM_SPELL_MODIFIER_ICON_FILES } from '../src/compositions/itemSpellModifierPresentation'

const definitions = new Map(classItemDefinitions.map(def => [def.id, def]))
const items: CatalogItem[] = classItemFixture.map(row => ({
  id: row.id, name: row.name, raw_type: row.type, type_name: row.type,
  slot_positions: row.slots, item_set_id: row.setId, image_path: '',
  effects: row.modifiers.map(([effectId, from]) => ({ effectId: effectId!, from: from!, to: 0, category: 3, characteristic: 0, elementId: -1 })),
  possible_effects: row.modifiers.map(([effectId, diceNum, value, baseEffectId]) => ({ effectId, diceNum, diceSide: 0, value, baseEffectId })),
}))
const catalog = await loadSpellCatalog()
const spells = createItemSpellReferenceIndex(catalog)
const project = (item: CatalogItem) => projectItemSpellModifiers(item, definitions, spells)

test('class-item frozen population: 95 / 19×5 / 616, complete named projection, one class per set, immutable and deterministic', () => {
  const before = structuredClone(items)
  const families = new Map<number, CatalogItem[]>()
  const counts: Record<number, number> = {}
  const all = items.flatMap(item => {
    families.set(item.item_set_id!, [...(families.get(item.item_set_id!) || []), item])
    assert.equal(hasItemSpellModifiers(item), true)
    const rows = project(item)
    assert.equal(rows.length, item.effects!.length)
    assert.deepEqual(project(item), rows)
    for (const row of rows) {
      counts[row.effectId] = (counts[row.effectId] || 0) + 1
      assert.equal(row.status, 'resolved', `${item.name}: ${row.issue}`)
      assert.ok(row.spellName && row.classId)
      assert.doesNotMatch(row.text, /#\d|undefined|NaN|non résolu/)
      assert.equal(row.text, definitions.get(row.effectId)!.description.replace('#1', row.spellName!).replace('#3', String((row.source.candidates[0] as { value: number }).value)))
    }
    return rows
  })
  assert.equal(items.length, 95)
  assert.equal(families.size, 19)
  for (const family of families.values()) {
    assert.equal(family.length, 5)
    assert.equal(new Set(family.flatMap(item => project(item).map(row => row.classId))).size, 1)
  }
  assert.equal(all.length, 616)
  assert.equal(new Set(all.map(row => row.id)).size, 616)
  assert.equal(new Set(all.map(row => row.spellId)).size, 616)
  assert.deepEqual(counts, { 281: 217, 282: 80, 283: 1, 286: 62, 287: 42, 288: 35, 289: 97, 290: 50, 291: 26, 293: 3, 295: 2, 297: 1 })
  assert.deepEqual(items, before)
})

test('templates on five classes resolve spell names, signed amounts and flags without confusing damage and base damage', () => {
  for (const [id, effectId, spellId, text, value] of [
    [8619, 281, 13139, 'Fracture : +2 Portée maximale', 2],
    [8619, 289, 13106, 'Pression : ligne de vue désactivée', false],
    [8619, 286, 13148, 'Conquête : -1 de relance', -1],
    [8628, 287, 12873, 'Lapement : +35% Critique', 35],
    [8629, 282, 14742, 'Effraction : Portée modifiable', true],
    [8636, 293, 32439, 'Flèche Ralentissante : +6 dégâts de base', 6],
    [8659, 283, 24039, 'Main de Pandawa : +5 Dommages', 5],
    [8645, 297, 12724, 'Fulgurance : case occupée nécessaire désactivée', false],
  ] as const) {
    const row = project(items.find(i => i.id === id)!).find(r => r.effectId === effectId && r.spellId === spellId)!
    assert.equal(row.text, text)
    assert.equal(row.value, value)
  }
  const rows = items.flatMap(project)
  for (const row of rows.filter(r => [282, 288, 289, 297].includes(r.effectId))) {
    assert.equal(typeof row.value, 'boolean')
    assert.doesNotMatch(row.text, /[+-]1/)
  }
  assert.equal(rows.find(r => r.effectId === 283)!.kind, 'damage')
  assert.equal(rows.find(r => r.effectId === 293)!.kind, 'base-damage')
})

test('join uses effectId/diceNum, never baseEffectId or array position', () => {
  for (const id of [8636, 8660, 8645]) {
    const item = structuredClone(items.find(i => i.id === id)!)
    const expected = project(item)
    item.possible_effects!.reverse()
    assert.deepEqual(project(item), expected)
    assert.ok(expected.some(row => (row.source.candidates[0] as { baseEffectId: number }).baseEffectId !== row.effectId))
  }
})

test('bad join, missing definition, unknown operation and unused nonzero parameters remain visible unresolved rows', () => {
  const original = items[0]!
  const cases: Array<[CatalogItem, string]> = []
  const missing = structuredClone(original); missing.possible_effects = []; cases.push([missing, 'raw-join'])
  const duplicate = structuredClone(original); duplicate.possible_effects!.push(duplicate.possible_effects![0]); cases.push([duplicate, 'raw-join'])
  const unknown = structuredClone(original); unknown.effects![0]!.effectId = 99999; cases.push([unknown, 'unsupported-effect'])
  const invalid = structuredClone(original); (invalid.possible_effects![0] as { diceSide: number }).diceSide = 3; cases.push([invalid, 'parameters'])
  const magnitude = structuredClone(original); delete (magnitude.possible_effects![0] as { value?: number }).value; cases.push([magnitude, 'parameters'])
  const sentinel = structuredClone(original); (sentinel.possible_effects![0] as { value: number }).value = 2; cases.push([sentinel, 'parameters'])
  for (const [item, issue] of cases) {
    const rows = project(item)
    assert.equal(rows.length, original.effects!.length)
    assert.equal(rows[0]!.status, 'unresolved')
    assert.equal(rows[0]!.issue, issue)
    assert.equal(rows[0]!.text, 'Modificateur de sort non résolu.')
    assert.ok(rows[0]!.source.normalized)
  }
  const changed = new Map(definitions)
  changed.set(289, { ...changed.get(289)!, description: '#1 : #4 inconnu' })
  assert.equal(projectItemSpellModifiers(original, changed, spells)[0]!.issue, 'definition')
})

test('loading, unavailable catalogue, missing/ambiguous spell never pretend that the item has no modifier', () => {
  const item = items[0]!
  assert.ok(projectItemSpellModifiers(item, definitions, null).every(r => r.status === 'loading'))
  assert.ok(projectItemSpellModifiers(item, definitions, null, true).every(r => r.issue === 'spell-catalog-unavailable'))
  assert.ok(projectItemSpellModifiers(item, definitions, new Map()).every(r => r.issue === 'spell-reference'))
  const colliding = new Map(spells)
  const id = item.effects![0]!.from
  colliding.set(id, [...colliding.get(id)!, { id, classId: 99, name: 'Ambiguous witness', iconId: 1 }])
  assert.equal(projectItemSpellModifiers(item, definitions, colliding)[0]!.issue, 'spell-reference')
  const copied = structuredClone(catalog) as SpellCatalog
  copied.classes[0]!.spells.push(copied.classes[0]!.spells[0]!)
  assert.deepEqual(createItemSpellReferenceIndex(copied), spells, 'repeated same identity does not create a false collision')
})

test('ordinary stats, title724, conditions and ItemSpecialEffect are not reclassified or mutated', () => {
  const item: CatalogItem = {
    id: 13194, name: 'Non-class witness', raw_type: 'Chapeau', image_path: '', criterions: 'CS>100',
    effects: [
      { from: 50, to: 0, category: 0, characteristic: 10, effectId: 118, elementId: -1 },
      { from: 3, to: 0, category: 7, characteristic: 0, effectId: 724, elementId: -1 },
    ],
    special_effects: [{ spell_id: 7331, name: 'Special witness', description: 'Full source retained' }],
  }
  const before = structuredClone(item)
  assert.equal(hasItemSpellModifiers(item), false)
  assert.deepEqual(project(item), [])
  assert.deepEqual(item, before)
})

test('Search and equipped/unified-conflict detail consumers share the experimental row without reclassifying S1 or special effects', () => {
  const app = readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')
  const card = readFileSync(new URL('../src/components/SearchRichItemCard.vue', import.meta.url), 'utf8')
  const list = readFileSync(new URL('../src/components/ItemSpellModifierList.vue', import.meta.url), 'utf8')
  assert.match(app, /spellModifiers: itemSpellModifiers\(item\)/)
  assert.equal((app.match(/<ItemSpellModifierList\b/g) || []).length, 2,
    'the two rich consumers remain; compact Conflicts retains complete semantic text')
  assert.match(app, /itemSpellModifiers\(item\)\.map\(modifier => modifier.text\)/)
  assert.match(app, /v-for="displayed in itemSetConflictOptionItems\(conflict, option\)"/)
  assert.match(app, /<ItemSpellModifierList :modifiers="itemSpellModifiers\(slotHoverPreview\.item\)"\s*\/>/)
  const section = card.match(/<section v-if="choice.spellModifiers\?\.length"[\s\S]*?<\/section>/)![0]
  assert.match(section, /aria-label="Modificateurs de sorts"/)
  assert.match(section, /search-rich-card__section-content/)
  assert.match(section, /<ItemSpellModifierRows :modifiers="choice.spellModifiers"/)
  assert.match(section, /@click.stop="emit\('equip', \$event\)"/)
  assert.doesNotMatch(section, /specialEffects|data-stat-kind|style=/)
  assert.match(list, /<ItemSpellModifierRows :modifiers="modifiers"/)
  assert.match(list, /v-if="modifiers.length"/)
})

test('experimental compact grammar preserves all 616 semantic projections and exactly the twelve approved forms', () => {
  const forms: Record<number, [string, string]> = {
    281: ['po.png', 'Portée maximale'], 282: ['po.png', 'Portée modifiable'],
    283: ['dommages.png', 'Dommages'], 286: ['tour.png', 'Tour de relance'], 287: ['critique.png', '% Critique'],
    288: ['po.png', 'Sans lancer en ligne'], 289: ['po.png', 'Sans ligne de vue'],
    290: ['dmgSort.png', 'Lancer par tour'], 291: ['dmgSort.png', 'Lancer par cible'],
    293: ['dommages.png', 'Dégâts de base'], 295: ['po.png', 'Portée minimale'],
    297: ['dmgSort.png', 'Sans case occupée'],
  }
  const rows = items.flatMap(project), before = structuredClone(rows)
  assert.equal(rows.length, 616)
  for (const row of rows) {
    const compact = compactItemSpellModifier(row)!
    const [icon, singular] = forms[row.effectId]!
    const amount = (row.source.candidates[0] as { value: number }).value
    const qualifier = row.effectId === 286 && amount > 1 ? 'Tours de relance' : singular
    const value = [282, 288, 289, 297].includes(row.effectId) ? ''
      : `${[286, 295].includes(row.effectId) ? '-' : ''}${amount}`
    assert.equal(compact.iconFile, icon)
    assert.equal(compact.value, value)
    assert.equal(compact.label, qualifier)
    assert.equal(compact.qualifier, qualifier, 'the rendered fragment carries the same plural as the compact text')
    assert.equal(compact.text, [value, qualifier].filter(Boolean).join(' '))
    assert.doesNotMatch(compact.text, /[:()+]/)
    assert.doesNotMatch(compact.value, /[+%]/, 'critical unit is never part of the numeric track')
    if (row.effectId !== 287) assert.doesNotMatch(compact.text, /%/)
    if ([286, 295].includes(row.effectId)) assert.match(compact.value, /^-\d+$/)
    if (row.effectId === 287) {
      assert.match(compact.value, /^\d+$/)
      assert.equal(compact.qualifier, '% Critique')
      assert.match(row.text, /\+\d+%/, 'critical unit remains in the semantic/accessibility source')
    }
    assert.deepEqual(compactItemSpellModifier(row), compact)
    assert.ok(row.text.includes(row.spellName!), 'full spell name remains in semantic/accessibility source')
  }
  assert.deepEqual(rows, before, 'source, full descriptions, amounts and booleans remain intact')
  assert.deepEqual([...ITEM_SPELL_MODIFIER_ICON_FILES].sort(), ['critique.png', 'dmgSort.png', 'dommages.png', 'po.png', 'tour.png'])
})

test('cooldown uses absolute magnitude for its singular/plural without changing negative values or semantic text', () => {
  const rows = items.flatMap(project).filter(row => row.effectId === 286)
  assert.deepEqual([...new Set(rows.map(row => row.value))].sort(), [-1, -2])
  for (const [value, label] of [[-1, 'Tour de relance'], [-2, 'Tours de relance']] as const) {
    const observed = rows.filter(row => row.value === value)
    assert.ok(observed.length > 0, 'both cases exist in the real frozen corpus')
    for (const row of observed) {
      const before = structuredClone(row), compact = compactItemSpellModifier(row)!
      assert.equal(compact.value, String(value))
      assert.equal(compact.qualifier, label)
      assert.equal(compact.text, `${value} ${label}`)
      assert.deepEqual(row, before, 'full accessible source, operation and amount remain intact')
    }
  }
})

test('compact view never hides loading or unknown semantics and retains accessible full wording', () => {
  for (const row of [
    ...projectItemSpellModifiers(items[0]!, definitions, null),
    ...projectItemSpellModifiers(items[0]!, definitions, new Map()),
  ]) assert.equal(compactItemSpellModifier(row), null)
  const row = readFileSync(new URL('../src/components/ItemSpellModifierRow.vue', import.meta.url), 'utf8')
  assert.match(row, /role="group" :aria-label="modifier.text"/)
  assert.match(row, /<template v-else>\{\{ modifier.text \}\}<\/template>/)
  assert.match(row, /--dc-data-icon-track-size-dense/)
  assert.match(row, /--dc-dense-inline-gap/)
  assert.match(row, /class="dc-dense-data-value item-spell-modifier__value"/)
  assert.match(row, /class="dc-dense-data-label item-spell-modifier__text"/)
  assert.doesNotMatch(row, /text-overflow|ellipsis|line-clamp|overflow:\s*hidden|scale\(|data-state-negative|data-stat-kind/)
})

test('modifier group derives a minimal integer track for numeric rows only, without a global capacity', () => {
  assert.deepEqual(itemSpellModifierColumns([0, 13.125, 31.875, 10.75]), { value: 32 })
  assert.deepEqual(itemSpellModifierColumns([13.125, 0]), { value: 14 }, 'removing widest value shrinks only this group')
  assert.deepEqual(itemSpellModifierColumns([]), { value: 0 }, 'boolean-only group has no numeric measurements')
  for (const bad of [NaN, Infinity, -1]) assert.throws(() => itemSpellModifierColumns([bad]))
  for (let width = 0; width < 90; width += 0.125) {
    const actual = itemSpellModifierColumns([width, 0])
    assert.ok(Number.isInteger(actual.value) && actual.value >= width && actual.value < width + 1)
    assert.deepEqual(itemSpellModifierColumns([width, 0]), actual)
  }
})

test('two outer icon tracks; only numeric rows own a value track, no colon or boolean spacer', () => {
  const row = readFileSync(new URL('../src/components/ItemSpellModifierRow.vue', import.meta.url), 'utf8')
  const group = readFileSync(new URL('../src/components/ItemSpellModifierRows.vue', import.meta.url), 'utf8')
  const children = ['__spell', '__icon', '__numeric', '__value', '__text'].map(name => row.indexOf(`item-spell-modifier${name}`))
  assert.deepEqual([...children].sort((a, b) => a - b), children)
  assert.match(row, /<span v-if="compact.value" class="item-spell-modifier__numeric"/)
  assert.match(row, /<strong class="dc-dense-data-value item-spell-modifier__value">\{\{ compact.value \}\}<\/strong>/)
  assert.match(row, /<span v-else class="dc-dense-data-label item-spell-modifier__text" aria-hidden="true">\{\{ compact.qualifier \}\}<\/span>/)
  assert.match(group, /grid-template-columns: var\(--dc-data-icon-track-size-dense\) var\(--dc-data-icon-track-size-dense\) minmax\(0, 1fr\)/)
  assert.match(row, /grid-template-columns: var\(--item-modifier-value-width, max-content\) minmax\(0, 1fr\)/)
  assert.match(row, /grid-template-columns: subgrid/)
  assert.match(row, /grid-column: 1 \/ -1/)
  assert.match(row, /text-align: right; white-space: nowrap/)
  assert.match(row, /:data-app-tooltip="modifier.spellName"/)
  assert.match(row, /:src="compact.spellIconPath"/)
  assert.doesNotMatch(row + group, /__colon|--item-modifier-colon-width|\(\{\{ compact.qualifier \}\}\)/)
  assert.doesNotMatch(row, /&nbsp;|&#\d|\\u200|<br|margin-(left|right)|translate/)
  assert.match(group, /range.selectNodeContents\(element\)/)
  assert.match(group, /itemSpellModifierColumns\(/)
  assert.match(group, /ResizeObserver\(scheduleMeasurement\)/)
  assert.match(group, /fonts.ready/)
  assert.match(group, /removeEventListener\('loadingdone'/)
  assert.match(group, /cancelAnimationFrame\(frame\)/)
  assert.match(group, /row-gap: inherit/)
  assert.doesNotMatch(group, /capacity-[45]|\b(?:36|44)px/)
})

test('all 616 spell icons reuse local SpellSimulator assets without changing semantic text or qualifiers', () => {
  const rows = items.flatMap(project)
  assert.equal(rows.length, 616)
  assert.equal(new Set(rows.map(row => row.spellIconId)).size, 616)
  for (const row of rows) {
    const ref = spells.get(row.spellId)![0]!
    assert.equal(row.spellIconId, ref.iconId)
    const compact = compactItemSpellModifier(row)!
    assert.equal(compact.spellIconPath, `/spell-icons/${ref.iconId}.png`)
    const png = readFileSync(new URL(`../public${compact.spellIconPath}`, import.meta.url))
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [96, 96])
    assert.ok(row.text.includes(row.spellName!))
  }
  const row = readFileSync(new URL('../src/components/ItemSpellModifierRow.vue', import.meta.url), 'utf8')
  assert.match(row, /role="group" :aria-label="modifier.text"/)
  assert.match(row, /:data-app-tooltip="modifier.spellName" alt=""/)
  assert.match(row, /pointer-events: auto/)
  assert.doesNotMatch(row, /tabindex|title=|https?:|onerror|scale\(/)
  assert.equal(compactItemSpellModifier({ ...rows[0]!, spellIconId: undefined })!.spellIconPath, null)
  const copied = structuredClone(catalog)
  const cls = copied.classes.find(c => [...c.spells, ...c.variants.flatMap(v => v.spells)].some(s => s.id === rows[0]!.spellId))!
  const original = [...cls.spells, ...cls.variants.flatMap(v => v.spells)].find(s => s.id === rows[0]!.spellId)!
  cls.spells.push({ ...original, iconId: original.iconId + 1 })
  assert.equal(createItemSpellReferenceIndex(copied).get(original.id)!.length, 2, 'conflicting icon identities never use last-write-wins')
})

test('real modifier CSS: shared icons, numeric-only tracks, boolean freedom and resize in both themes', async () => {
  const require = createRequire(import.meta.url)
  const ui = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
  const style = (file: string) => readFileSync(new URL(`../src/components/${file}.vue`, import.meta.url), 'utf8').split('<style scoped>')[1]!.split('</style>')[0]!
  const fonts = readFileSync(new URL('../node_modules/@quasar/extras/roboto-font/roboto-font.css', import.meta.url), 'utf8')
    .replace(/url\(([^)]+)\)/g, (_match, path: string) => `url(data:font/woff;base64,${readFileSync(new URL(`../node_modules/@quasar/extras/roboto-font/${path}`, import.meta.url)).toString('base64')})`)
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 })
    const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
    const groups = [items.find(item => item.id === 8722)!, items.find(item => item.id === 8628)!]
    // A DOM/CSS contract fixture, complemented by all 95 real cards through Vite QA.
    await page.setContent(`<style>${fonts}\n${ui}\n${style('ItemSpellModifierRow')}\n${style('ItemSpellModifierRows')}
      .fixture { row-gap:var(--dc-dense-row-gap) } .fixture .item-spell-modifier--resolved {font-size:var(--dc-type-body-size)}</style>
      ${groups.map(item => `<section class="fixture dc-geometry-context"><div class="item-spell-modifier-rows">${project(item).map(modifier => {
        const compact = compactItemSpellModifier(modifier)!
        const png = readFileSync(new URL(`../public${compact.spellIconPath}`, import.meta.url)).toString('base64')
        const label = `<span class="dc-dense-data-label item-spell-modifier__text" aria-hidden="true">${compact.qualifier}</span>`
        return `<p class="item-spell-modifier item-spell-modifier--resolved" role="group" aria-label="${escape(modifier.text)}"><span class="item-spell-modifier__spell" aria-hidden="true"><img class="item-spell-modifier__spell-icon" src="data:image/png;base64,${png}" alt="" data-app-tooltip="${escape(modifier.spellName!)}"></span><span class="item-spell-modifier__icon" aria-hidden="true"></span>${compact.value ? `<span class="item-spell-modifier__numeric" aria-hidden="true"><strong class="dc-dense-data-value item-spell-modifier__value">${compact.value}</strong>${compact.qualifier ? label : ''}</span>` : label}</p>`
      }).join('')}</div></section>`).join('')}`)
    // tsx preserves local function names through this helper in page.evaluate.
    await page.evaluate('window.__name = fn => fn')
    for (const scale of [1, 4 / 3, 2, 1]) for (const theme of ['dark', 'light']) {
      await page.evaluate(({ scale, theme }) => {
        document.documentElement.dataset.theme = theme
        const reference = getComputedStyle(document.documentElement)
        for (const host of document.querySelectorAll<HTMLElement>('.fixture')) {
          host.style.width = `${Math.round(174 * scale)}px`
          for (const property of ['--dc-data-icon-track-size-dense', '--dc-dense-inline-gap', '--dc-dense-row-gap', '--dc-type-body-size', '--dc-type-data-line-box']) {
            host.style.setProperty(property, `${Math.round(parseFloat(reference.getPropertyValue(property)) * scale)}px`)
          }
        }
      }, { scale, theme })
      await page.evaluate(async size => { await document.fonts.load(`700 ${size}px Roboto`, '-2 35'); await document.fonts.ready }, Math.round(12 * scale))
      const widths = await page.evaluate(() => [...document.querySelectorAll('.item-spell-modifier-rows')].map(group => {
        const measure = (selector: string) => [...group.querySelectorAll(selector)].map(element => {
          const range = document.createRange(); range.selectNodeContents(element); return range.getBoundingClientRect().width
        })
        return { values: measure('strong') }
      }))
      const tracks = widths.map(width => itemSpellModifierColumns(width.values))
      await page.evaluate(tracks => [...document.querySelectorAll<HTMLElement>('.item-spell-modifier-rows')].forEach((group, i) => {
        group.style.setProperty('--item-modifier-value-width', `${tracks[i]!.value}px`)
      }), tracks)
      const measured = await page.evaluate(() => [...document.querySelectorAll('.item-spell-modifier-rows')].map(group => [...group.children].map(row => {
        const label = row.querySelector('.item-spell-modifier__text'), value = row.querySelector('strong')
        const numeric = row.querySelector('.item-spell-modifier__numeric')
        const range = document.createRange(); if (label) range.selectNodeContents(label)
        const icon = row.querySelector('img')!, iconBox = icon.getBoundingClientRect()
        const box = (element: Element | null) => {
          if (!element) return null
          const r = element.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]
        }
        return { boxes: [...row.children].map(child => {
          const r = child.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]
        }), wrapXs: label ? [...range.getClientRects()].map(rect => rect.x) : [], value: value?.textContent ?? null,
        valueBox: box(value), labelBox: box(label), numeric: !!numeric, booleanDisplay: !numeric && label ? getComputedStyle(label).display : null,
        spellBox: [iconBox.x, iconBox.y, iconBox.width, iconBox.height], loaded: icon.naturalWidth === 96,
        gap: parseFloat(getComputedStyle(row).columnGap),
        alignment: value && getComputedStyle(value).textAlign, tabular: value && getComputedStyle(value).fontVariantNumeric,
        overflow: [row, label, value].some(element => element && element.scrollWidth > element.clientWidth),
        typography: [value, label].filter((element): element is Element => !!element).map(element => { const s = getComputedStyle(element); return [s.fontSize, s.fontWeight, s.lineHeight] }) }
      })))
      for (const [i, rows] of measured.entries()) {
        for (const column of [0, 1, 2]) assert.equal(new Set(rows.map(row => row.boxes[column]![0])).size, 1)
        const numeric = rows.filter(row => row.numeric)
        assert.equal(new Set(numeric.map(row => row.valueBox![0])).size, 1)
        for (const row of rows) {
          if (row.numeric) {
            assert.equal(row.valueBox![2], tracks[i]!.value)
            assert.equal(row.alignment, 'right'); assert.equal(row.tabular, 'tabular-nums')
            if (row.labelBox) assert.equal(row.labelBox[0], row.valueBox![0]! + row.valueBox![2]! + row.gap)
          } else {
            assert.equal(row.value, null, 'no empty value DOM cell')
            assert.equal(row.valueBox, null)
            assert.equal(row.booleanDisplay, 'block', 'boolean has no grid/value track')
            assert.equal(row.labelBox![0], row.boxes[1]![0]! + row.boxes[1]![2]! + row.gap)
            assert.equal(row.labelBox![2], row.boxes[2]![2], 'boolean fills the entire residual track')
          }
          assert.ok(row.boxes.flat().every(Number.isInteger), 'zero structural fractions, not glyph-width rounding tolerance')
          assert.ok(row.spellBox.every(Number.isInteger))
          assert.equal(row.spellBox[0], row.boxes[0]![0])
          assert.equal(row.spellBox[2], Math.round(18 * scale))
          assert.equal(row.spellBox[3], Math.round(18 * scale))
          assert.equal(row.loaded, true)
          assert.ok(row.wrapXs.every(x => x === row.labelBox![0]), 'continuation stays under its own text')
          assert.equal(row.overflow, false)
          assert.deepEqual(row.typography, Array(row.typography.length).fill([`${Math.round(12 * scale)}px`, '700', `${Math.round(18 * scale)}px`]))
        }
      }
      assert.ok(measured[0]!.some(row => row.value === null && !row.numeric), 'boolean-only content, no value reservation')
      assert.notEqual(tracks[0]!.value, tracks[1]!.value, 'capacity belongs to the card, not a global widest value')
    }
    // Stress only this disposable fixture, not the product layout: retain a
    // genuine boolean but narrow its text box to its longest word. This checks
    // continuation alignment, independently of the real corpus wrap count.
    const wrapped = await page.evaluate(() => {
      const label = [...document.querySelectorAll<HTMLElement>('.item-spell-modifier > .item-spell-modifier__text')]
        .find(element => element.textContent!.includes('Sans lancer en ligne'))!
      const node = label.firstChild!, words = label.textContent!.split(' ')
      const range = document.createRange()
      let offset = 0, width = 0
      for (const word of words) {
        range.setStart(node, offset); range.setEnd(node, offset + word.length)
        width = Math.max(width, range.getBoundingClientRect().width)
        offset += word.length + 1
      }
      label.style.maxWidth = `${Math.ceil(width)}px`
      range.selectNodeContents(label)
      const box = label.getBoundingClientRect()
      return { lines: box.height / parseFloat(getComputedStyle(label).lineHeight),
        xs: [...range.getClientRects()].map(rect => rect.x), x: box.x,
        hasValue: !!label.parentElement!.querySelector('strong'),
        overflow: label.scrollWidth > label.clientWidth }
    })
    assert.equal(wrapped.lines, 4)
    assert.ok(wrapped.xs.every(x => x === wrapped.x), 'boolean continuation remains under its text, not icons')
    assert.equal(wrapped.hasValue, false); assert.equal(wrapped.overflow, false)
  } finally { await browser.close() }
})
