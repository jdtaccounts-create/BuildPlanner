import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { projectItemDescription } from '../src/domain/itemDescription'

// Exact descriptions from the schema-2 catalogue (spells 7331 / 18888).
const dofusteuse = 'Bénédiction des Dofus :\n• Augmente une caractéristique élémentaire du porteur par tour de jeu :\n • <sprite name="eau"> 400 Chance > <sprite name="terre"> 400 Force > <sprite name="air"> 400 Agilité > <sprite name="feu"> 400 Intelligence'
const tachete = "Harmonie de Pandala :\n• Lorsque le porteur occasionne des dommages durant son tour de jeu, lui et ses alliés porteurs du {{item,23408::Dorigami}} gagnent 20 de Dommages pendant 1 tour (cumulable 1 fois).\n• S'il n'en occasionne pas, lui et ses alliés porteurs du {{item,23237::Domakuro}} gagnent 100% de son niveau en bouclier pendant 1 tour."
const items = Object.freeze({
  '23408': Object.freeze({ id: 23408, name: 'Dorigami' }),
  '23237': Object.freeze({ id: 23237, name: 'Domakuro' }),
})

test('C6 exact witnesses still match the bundled source spells, without changing that corpus', () => {
  const catalogue = JSON.parse(readFileSync(new URL('../public/data/generated/spell_catalog.json', import.meta.url), 'utf8'))
  assert.equal(catalogue.triggeredSpells.find((spell: { id: number }) => spell.id === 7331).description, dofusteuse)
  assert.equal(catalogue.triggeredSpells.find((spell: { id: number }) => spell.id === 18888).description, tachete)
})

test('C6 resolves multiple Tacheté references without losing any sentence or value', () => {
  const result = projectItemDescription(tachete, items)
  assert.equal(result.text, "Harmonie de Pandala :\n• Lorsque le porteur occasionne des dommages durant son tour de jeu, lui et ses alliés porteurs du Dorigami gagnent 20 de Dommages pendant 1 tour (cumulable 1 fois).\n• S'il n'en occasionne pas, lui et ses alliés porteurs du Domakuro gagnent 100% de son niveau en bouclier pendant 1 tour.")
  assert.deepEqual(result.issues, [])
  assert.doesNotMatch(result.text, /\{\{item,/)
})

test('C6 resolves IDs from the supplied catalogue, never an embedded or hardcoded name', () => {
  const result = projectItemDescription('{{item,23408::Ancien nom}} / {{item,23237}}', {
    ...items, '23408': { id: 23408, name: 'Nom catalogue actualisé' },
  })
  assert.equal(result.text, 'Nom catalogue actualisé / Domakuro')
  assert.deepEqual(result.issues, [])
  assert.equal(items['23408'].name, 'Dorigami')
})

test('C6 unknown, mismatched or unavailable item IDs have an explicit safe fallback', () => {
  for (const catalogue of [{}, { '999': { id: 998, name: 'Mauvais ID' } }, { '999': { id: 999, name: ' ' } }]) {
    const source = '{{item,999::Nom non vérifié}}'
    const result = projectItemDescription(source, catalogue)
    assert.equal(result.text, 'Objet introuvable (ID 999)')
    assert.deepEqual(result.issues, [{ kind: 'unknown-item', id: '999', source }])
  }
})

test('C6 translates each evidenced elemental sprite into text, without removing information', () => {
  for (const [sprite, label] of Object.entries({ eau: 'Eau', terre: 'Terre', air: 'Air', feu: 'Feu' })) {
    assert.deepEqual(projectItemDescription(`<sprite name="${sprite}">`, {}), { text: label, issues: [] })
  }
  assert.deepEqual(projectItemDescription(dofusteuse, {}), {
    text: 'Bénédiction des Dofus :\n• Augmente une caractéristique élémentaire du porteur par tour de jeu :\n • Eau 400 Chance > Terre 400 Force > Air 400 Agilité > Feu 400 Intelligence',
    issues: [],
  })
  assert.doesNotMatch(projectItemDescription(dofusteuse, {}).text, /<sprite/)
})

test('C6 preserves and signals every unproven sprite rather than stripping it', () => {
  for (const source of ['<sprite name="inconnu">', '<sprite name="eau" index="2">', '<sprite name="constructor">']) {
    assert.deepEqual(projectItemDescription(source, {}), { text: source, issues: [{ kind: 'unknown-sprite', source }] })
  }
})

test('C6 is bounded plain text, preserves unrelated syntax and never reparses resolved names', () => {
  const untouched = 'Texte <b>brut</b>, {{spell,1,1::Sort}}, {{itemHover,123}}, 6% et −25.'
  assert.equal(projectItemDescription(untouched, items).text, untouched)
  assert.equal(projectItemDescription('{{item,1}}', { '1': { id: 1, name: '<sprite name="eau">' } }).text, '<sprite name="eau">')
  assert.equal(projectItemDescription('Description sans markup.', {}).text, 'Description sans markup.')
})

test('C6 shared projection feeds Search, equipment, hover and conflict details; Replace consumes the Search projection', () => {
  const app = readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')
  const start = app.indexOf('function itemSpecialEffects(')
  const shared = app.slice(start, app.indexOf('function itemConditions(', start))
  assert.match(shared, /return \[\.\.\.describedEffects, \.\.\.linkedSpellEffects\]\.map/)
  assert.match(shared, /projectItemDescription\(effect.description, data.value\?\.items \|\| \{\}\).text/)
  assert.match(app, /specialEffects: itemSpecialEffects\(item\)/)
  for (const consumer of ['activeSlotItem', 'slotHoverPreview.item']) {
    assert.ok(app.includes(`v-for="special in itemSpecialEffects(${consumer})"`))
  }
  assert.equal((app.match(/v-for="special in itemSpecialEffects\(/g) || []).length, 2,
    'rich consumers remain unchanged; compact Conflicts retains complete accessible details')
  assert.match(app, /itemSpecialEffects\(item\)\.map/)
  assert.match(app, /v-for="displayed in itemSetConflictOptionItems\(conflict, option\)"/)
  assert.match(app, /decision\.destinations\.flatMap\(\(\{ slotKey, existing \}\) => existing \? \[\{ item: existing, slotKey \}\] : \[\]\)/)
  const card = readFileSync(new URL('../src/components/SearchRichItemCard.vue', import.meta.url), 'utf8')
  // SC2.1 only condenses named ItemSpecialEffect entries in compact Search;
  // the shared full description and all five detailed consumers remain intact.
  assert.match(card, /searchCompactSpecialEffects\(props\.choice\.specialEffects\)/)
  assert.match(card, /v-for="special in compactSpecialEffects"/)
  assert.match(card, /v-if="special.name !== undefined"/)
  assert.match(card, /<p v-else>\{\{ special.description \}\}<\/p>/)
  assert.match(shared, /name: effect.name, description: effect.description.trim\(\)/)
  assert.doesNotMatch(card, /v-html/)
})

test('C6 simulator projects only displayed descriptions and preserves raw equipment dependencies', () => {
  const source = readFileSync(new URL('../src/components/SpellSimulator.vue', import.meta.url), 'utf8')
  assert.match(source, /function cleanSpellDescription\(description: string\): string \{\s*return projectItemDescription\(description, catalogData.value\?\.items \|\| \{\}\).text/)
  assert.match(source, /text: cleanSpellDescription\(description\)/)
  assert.match(source, /cleanSpellDescription\(selectedSpell.description\)/)
  const raw = source.slice(source.indexOf('function equipmentSpecialEffects('), source.indexOf('const equippedEquipmentBuffItems'))
  assert.match(raw, /if \(item.special_effects\?\.length\) return item.special_effects/)
  assert.doesNotMatch(raw, /projectItemDescription/)
})
