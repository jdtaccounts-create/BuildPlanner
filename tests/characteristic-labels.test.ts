import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'
import { chromium } from 'playwright-core'
import { fileURLToPath } from 'node:url'
import { CHARACTERISTIC_LABELS, characteristicLabel } from '../src/domain/characteristicLabels'
import { characteristicLabelWithUnit, denseCharacteristicUsesPercent } from '../src/domain/characteristicUnits'
import { characteristicSearchAliases } from '../src/domain/characteristicSearchAliases'
import { searchStatSemantics } from '../src/compositions/searchRichChoice'
import { summonCharacteristicRow, summonResource } from '../src/domain/summonCharacteristicPresentation'
import { SUMMON_PROFILES } from '../src/data/summonCatalog'
import { geometryFixtureCss, geometryFixtureStyles } from './helpers/buildGeometryFixture'

const app = readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')
const registry = readFileSync(new URL('../src/domain/characteristicLabels.ts', import.meta.url), 'utf8')
const script = app.slice(app.indexOf('\n') + 1, app.indexOf('</script>'))
const source = ts.createSourceFile('App.ts', script, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)

test('C8b freezes the agreed keyword names, without units or display variants', () => {
  const expected = {
  "hitPoints": "Points de vie",
  "actionPoints": "PA",
  "strength": "Force",
  "vitality": "Vitalité",
  "wisdom": "Sagesse",
  "chance": "Chance",
  "agility": "Agilité",
  "intelligence": "Intelligence",
  "allDamageBonus": "Dommages",
  "criticalHit": "Critique",
  "range": "Portée",
  "movementPoints": "PM",
  "damagePercent": "Puissance",
  "maxSummonedCreaturesBoost": "Invocation",
  "DodgeApLostProbability": "Esquive PA",
  "DodgeMpLostProbability": "Esquive PM",
  "earthElementResistPercent": "Ré Terre",
  "fireElementResistPercent": "Ré Feu",
  "waterElementResistPercent": "Ré Eau",
  "airElementResistPercent": "Ré Air",
  "neutralElementResistPercent": "Ré Neutre",
  "weight": "Pods",
  "initiative": "Initiative",
  "magicFind": "Prospection",
  "healBonus": "Soins",
  "reflectDamage": "Renvoi",
  "earthElementReduction": "Ré Terre",
  "receivedDamageMultiplierMelee": "Ré Mêlée",
  "dealtDamageMultiplierMelee": "Do Mêlée",
  "extraScalePercent": "Scale",
  "receivedDamageMultiplierSpells": "Ré Sorts",
  "receivedDamageMultiplierWeapon": "Ré Armes",
  "fireElementReduction": "Ré Feu",
  "waterElementReduction": "Ré Eau",
  "airElementReduction": "Ré Air",
  "neutralElementReduction": "Ré Neutre",
  "trapDamageBonusPercent": "Puissance Pièges",
  "trapDamageBonus": "Do Pièges",
  "tackleEvade": "Fuite",
  "tackleBlock": "Tacle",
  "apReduction": "Retrait PA",
  "mpReduction": "Retrait PM",
  "pushDamageBonus": "Do Poussée",
  "pushDamageReduction": "Ré Poussée",
  "criticalDamageBonus": "Do Critique",
  "criticalDamageReduction": "Ré Critique",
  "earthDamageBonus": "Do Terre",
  "fireDamageBonus": "Do Feu",
  "waterDamageBonus": "Do Eau",
  "airDamageBonus": "Do Air",
  "neutralDamageBonus": "Do Neutre",
  "dealtDamageMultiplierDistance": "Do Distance",
  "receivedDamageMultiplierDistance": "Ré Distance",
  "dealtDamageMultiplierWeapon": "Do Armes",
  "dealtDamageMultiplierSpells": "Do Sorts"
}
  assert.deepEqual(CHARACTERISTIC_LABELS, expected)
  assert.equal(Object.isFrozen(CHARACTERISTIC_LABELS), true)
  for (const [key, label] of Object.entries(expected)) {
    assert.equal(characteristicLabel(key, 'raw catalogue'), label)
    assert.doesNotMatch(label, /%|\d/)
  }
  assert.doesNotMatch(registry, /from ['"]@dofus|compact:|long:|aliases:|font|width|padding/)
  assert.equal(characteristicLabel('vitality'), 'Vitalité')
  assert.equal(characteristicLabel('hitPoints'), 'Points de vie')
  assert.equal(characteristicLabel('unknownMaxHealth', 'PV max'), 'PV max')
  assert.equal(characteristicLabel('unknown', 'Nom catalogue'), 'Nom catalogue')
  assert.equal(characteristicLabel('unknown'), 'unknown')
  assert.equal(characteristicLabel('toString', 'Nom catalogue'), 'Nom catalogue')
})

test('C8b units remain separate and Search S1 retains number/sign/unit anatomy', () => {
  for (const key of ['receivedDamageMultiplierDistance', 'dealtDamageMultiplierDistance', 'earthElementResistPercent']) {
    const base = characteristicLabel(key)
    assert.equal(denseCharacteristicUsesPercent(key), true)
    const full = characteristicLabelWithUnit(base, true)
    assert.equal(full, key === 'dealtDamageMultiplierDistance' ? '% Do Distance' : key === 'earthElementResistPercent' ? '% Ré Terre' : '% Ré Distance')
    const effect = { id: key, label: base, value: '-6%', negative: true, icon: 'icon.png' }
    assert.deepEqual(searchStatSemantics(effect, full), { ...effect, kind: 'S1', value: '-6', label: full })
  }
  assert.equal(denseCharacteristicUsesPercent('criticalHit'), false, 'preserve the existing board/FM convention')
  assert.equal(searchStatSemantics({ id: 'crit', label: 'Critique', value: '3%', negative: false, icon: '' }, characteristicLabel('criticalHit')).label, '% Critique')
})

test('C8b preserves former searchable vocabulary outside the visible registry', () => {
  for (const [key, alias] of [
    ['range', 'po'], ['range', 'portée'], ['vitality', 'points de vie'], ['vitality', 'pv'],
    ['pushDamageBonus', 'Dommages Poussée'], ['criticalDamageReduction', 'Résistances Critiques'],
    ['dealtDamageMultiplierDistance', 'Dommages Distance'],
  ]) assert.ok(characteristicSearchAliases(key!).includes(alias!), key)
  assert.deepEqual(characteristicSearchAliases('futureKeyword'), [])
  assert.match(app, /addItemSearchTag\(index, characteristic.name, item.id\)/)
  assert.match(app, /characteristicSearchAliases\(characteristic.keyword\)/)
  assert.doesNotMatch(app, /function itemSearchAliases|const aliases: Record/)
})

function declaration(name: string): ts.Node {
  let found: ts.Node | undefined
  function visit(node: ts.Node) {
    if ((ts.isVariableDeclaration(node) || ts.isFunctionDeclaration(node)) && node.name?.getText(source) === name) found = node
    ts.forEachChild(node, visit)
  }
  visit(source)
  assert.ok(found, name)
  return found
}

function labelAssignments(node: ts.Node): ts.PropertyAssignment[] {
  const found: ts.PropertyAssignment[] = []
  function visit(child: ts.Node) {
    if (ts.isPropertyAssignment(child) && child.name.getText(source) === 'label') found.push(child)
    ts.forEachChild(child, visit)
  }
  visit(node)
  return found
}

test('C8b anti-divergence: certified readouts cannot redefine their visible names', () => {
  for (const name of ['overviewTopColumns', 'overviewBottomColumns', 'quickExoticBonuses', 'characteristicAllocationRows']) {
    for (const property of labelAssignments(declaration(name))) {
      const object = property.parent as ts.ObjectLiteralExpression
      const key = object.properties.find(p => ts.isPropertyAssignment(p) && p.name.getText(source) === 'key')
      if (key?.getText(source) === "key: 'stuffLevel'") continue // equipment level is not a characteristic
      assert.match(property.initializer.getText(source), /^characteristicLabel\(/, name)
    }
  }
  for (const name of ['effectDisplayName', 'forgemagieCharacteristicLabel', 'statBoardRow']) {
    const body = declaration(name).getText(source)
    assert.match(body, /characteristicLabel\(/, name)
    assert.doesNotMatch(body, /keyword\s*===|keyword\.endsWith|keyword\.startsWith|Record<string,\s*string>|switch\s*\(/, name)
  }
  function visit(node: ts.Node) {
    if (ts.isCallExpression(node) && node.expression.getText(source) === 'statBoardRow') assert.equal(node.arguments.length, 1, 'no hardcoded second name argument')
    ts.forEachChild(node, visit)
  }
  visit(source)
  assert.equal(labelAssignments(declaration('CONDITION_STATUSES')).length, 0)
  assert.match(declaration('itemConditionRows').getText(source), /characteristicLabel\(condition.keyword/)
  assert.match(declaration('savedBuildTechnicalBadges').getText(source), /characteristicLabel\(key\)/)
  assert.doesNotMatch(app, /function elementLabelFromKeyword|const exoticLabels/)
})

test('C8b each effect consumer delegates to the same name owner, retaining units and special effects', () => {
  assert.match(declaration('effectDisplayName').getText(source), /if \(effect.effectId === 795\) return 'Arme de chasse'/)
  assert.match(declaration('forgemagieEffectLabel').getText(source), /forgemagieCharacteristicLabel\(characteristic\)/)
  assert.match(declaration('setBonusEffectDisplayName').getText(source), /effectDisplayName\(effect\)/)
  assert.match(declaration('searchRichChoice').getText(source), /forgemagieCharacteristicLabel\(characteristic\)/)
  assert.match(declaration('itemSearchStatFilters').getText(source), /label: effectDisplayName\(effect\)/)
  assert.match(app, /class="global-forgemagie-scroll"[^>]*:viewport-tabbable="false"/)
})

test('C8b summon projection separates stable keys/assets from labels without rewriting grades', () => {
  assert.deepEqual(summonResource('range', 3), { key: 'range', label: 'Portée', value: 3, iconFile: 'icon_po.png' })
  const initial = JSON.stringify(SUMMON_PROFILES)
  let rows = 0
  for (const profile of Object.values(SUMMON_PROFILES)) for (const grade of profile.grades) {
    for (const [kind, sourceRows] of [
      ['utility', grade.stats.utility], ['flat', grade.stats.flatResistances], ['percent', grade.stats.percentResistances],
    ] as const) for (const row of sourceRows) {
      const result = summonCharacteristicRow(row, kind)
      assert.ok(Object.hasOwn(CHARACTERISTIC_LABELS, result.key), result.key)
      assert.equal(result.label, characteristicLabel(result.key))
      assert.equal(result.value, row.value)
      assert.equal(result.iconFile, row.iconFile)
      rows++
    }
  }
  assert.ok(rows > 100)
  assert.equal(JSON.stringify(SUMMON_PROFILES), initial)
  assert.equal(summonCharacteristicRow({ label: 'Source inconnue', iconFile: 'future.png', value: 7 }, 'flat').label, 'Source inconnue')
  const summon = readFileSync(new URL('../src/components/SpellSimulator.vue', import.meta.url), 'utf8')
  assert.doesNotMatch(summon, /resource.label.toLowerCase|:key="resource.label"|:key="stat.label"/)
  assert.match(summon, /summonCharacteristicRow\(stat, 'percent'\)/)
})

test('B5 canonical labels and capacity-5 values fit the actual two-column dense readout at every reference viewport', async () => {
  const uiCss = readFileSync(fileURLToPath(import.meta.resolve('@dofus-companion/ui/styles.css')), 'utf8')
  const appCss = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')
  const font = readFileSync(new URL('../node_modules/@quasar/extras/roboto-font/web-font/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWuYjalmUiAw.woff', import.meta.url)).toString('base64')
  const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true })
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 })
    const rows = Object.entries(CHARACTERISTIC_LABELS).map(([key, label]) => `<div class="dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5" data-key="${key}"><span class="dc-dense-stat-line__icon"></span><strong class="dc-dense-data-value dc-dense-stat-line__value">99 999</strong><span class="dc-dense-data-label dc-dense-stat-line__label">${characteristicLabelWithUnit(label, denseCharacteristicUsesPercent(key))}</span></div>`).join('')
    for (const width of [1920, 2560, 3840]) {
      const { geometry } = geometryFixtureStyles(width)
      await page.setViewportSize({ width, height: Math.round(1080 * geometry.scale) })
      await page.setContent(`<style>${appCss}${uiCss}${geometryFixtureCss(width)}
        @font-face {font-family:Roboto;font-style:normal;font-weight:700;src:url(data:font/woff;base64,${font}) format('woff')}
      </style><main class="app-shell dc-geometry-context"><div class="build-workspace"><aside class="stats-panel build-left-panel glass-surface"><div class="characteristic-panel-content"><section class="dc-frost-panel dc-dense-stat-readout dc-dense-stat-readout__grid"><div class="dc-dense-stat-readout__column">${rows}</div><div class="dc-dense-stat-readout__column">${rows}</div></section></div></aside><section class="build-panel"></section><aside class="stats-panel build-right-panel"></aside></div></main>`)
      await page.evaluate(() => document.fonts.ready)
      const expectedPanelContent = geometry.side - geometry.sideInsets.reduce((sum, inset) => sum + inset, 0)
      const expectedRowWidth = (expectedPanelContent - 2 - (2 * Math.round(8 * geometry.scale)) - Math.round(8 * geometry.scale)) / 2
      for (const theme of ['dark', 'light']) {
        await page.evaluate(theme => { document.documentElement.dataset.theme = theme }, theme)
        const metrics = await page.locator('.dc-dense-stat-line').evaluateAll(rows => rows.map(row => {
          const number = row.querySelector('strong')!, label = row.querySelector('.dc-dense-stat-line__label')!
          const numberRange = document.createRange(), labelRange = document.createRange()
          numberRange.selectNodeContents(number)
          labelRange.selectNodeContents(label)
          return { key: row.getAttribute('data-key'), rowWidth: row.getBoundingClientRect().width, grid: getComputedStyle(row).gridTemplateColumns, number: numberRange.getBoundingClientRect().width, numberTrack: number.getBoundingClientRect().width, label: labelRange.getBoundingClientRect().width, labelTrack: label.getBoundingClientRect().width, lineHeight: getComputedStyle(label).lineHeight, font: getComputedStyle(label).fontFamily }
        }))
        for (const row of metrics) {
          assert.equal(row.rowWidth, expectedRowWidth)
          assert.equal(row.lineHeight, `${Math.round(18 * geometry.scale)}px`)
          assert.match(row.font, /Roboto/)
          assert.ok(row.number <= row.numberTrack, JSON.stringify({ width, theme, ...row }))
          assert.ok(row.label <= row.labelTrack, JSON.stringify({ width, theme, ...row }))
        }
      }
    }
  } finally { await browser.close() }
})
