import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { searchWeaponEffect, searchWeaponIconFile } from '../src/compositions/searchWeaponEffect'

const source = (effectId: number, value = '10 à 13', label = 'Original') => ({
  id: `effect-${effectId}`, effectId, value, label, iconFile: 'original.png', tone: 'neutral',
})
const url = (file: string) => file ? `asset/${file}` : ''

test('C9 icon-led damage preserves its complete accessible element and untouched range', () => {
  for (const [id, element] of [[100, 'Neutre'], [97, 'Terre'], [99, 'Feu'], [96, 'Eau'], [98, 'Air'], [2822, 'du meilleur élément']] as const) {
    const input = source(id, '10 à 13', `Dommages ${element}`)
    const row = searchWeaponEffect(input, url)
    assert.equal(row.label, 'Dommages')
    assert.equal(row.accessibleText, `10 à 13 Dommages ${element}`)
    assert.equal(row.value, input.value)
    assert.equal(row.standard, true)
    assert.equal(input.label, `Dommages ${element}`)
    assert.equal(searchWeaponEffect(input, () => '').label, input.label, 'no information lost without icon')
    if (id === 2822) assert.equal(row.icon, url('multiElement.png'))
  }
})

test('C9 icon-led life-steal and healing keep their full accessible semantics', () => {
  for (const [id, label] of [[95, 'Vol Neutre'], [92, 'Vol Terre'], [94, 'Vol Feu'], [91, 'Vol Eau'], [93, 'Vol Air'], [2828, 'Vol du meilleur élément'], [108, 'Soins Feu']] as const) {
    const row = searchWeaponEffect(source(id, '1 à 2', label), url)
    assert.equal(row.label, id === 108 ? 'Soins' : 'Vol')
    assert.equal(row.accessibleText, `1 à 2 ${label}`)
    assert.equal(row.standard, true)
    assert.equal(searchWeaponEffect(source(id, '1 à 2', label), () => '').label, label)
    if (id === 108) assert.equal(row.icon, url('feu.png'))
    if (id === 2828) assert.equal(row.icon, url('multiElement.png'))
  }
  for (const [id, label] of [[99999, 'Inconnu']] as const) {
    const input = source(id, '-1', label)
    assert.deepEqual(searchWeaponEffect(input, url), {
      id: input.id, value: input.value, label, icon: url(input.iconFile), negative: false, standard: false,
    })
  }
})

test('resource and Kamas stealing are positive source amounts, not signed withdrawals', () => {
  for (const [id, unit, icon] of [[84, 'PA', 'pa.png'], [440, 'PA', 'pa.png'], [77, 'PM', 'pm.png'], [441, 'PM', 'pm.png'], [130, 'Kamas', 'kama.png']] as const) {
    const value = id === 130 ? '21 à 30' : '1'
    const row = searchWeaponEffect(source(id, value, `Vole ${unit}`), url)
    assert.equal(row.value, value)
    assert.equal(row.label, `Vol ${unit}`)
    assert.equal(row.icon, url(icon))
    assert.equal(row.accessibleText, `Vole ${value} ${unit}`)
    assert.equal(row.standard, true)
    assert.equal(row.negative, false)
  }
  assert.equal(searchWeaponEffect(source(130, '21 à 30', 'Vole Kamas'), () => '').label, 'Vole Kamas')
})

test('withdrawal preserves the sign but is neutral, with action semantics and spell assets', () => {
  for (const [id, unit, file] of [[101, 'PA', 'pa.png'], [127, 'PM', 'pm.png']] as const) {
    const row = searchWeaponEffect({ ...source(id, '-1', unit), tone: 'negative' }, url)
    assert.equal(row.value, '-1')
    assert.equal(row.label, unit)
    assert.equal(row.negative, false)
    assert.equal(row.icon, url(file))
    assert.equal(row.accessibleText, `Retire 1 ${unit}`)
    assert.equal(searchWeaponIconFile(source(id)), file)
  }
})

test('movement keeps complete accessible actions and correct case/cases without inventing assets', () => {
  assert.equal(searchWeaponIconFile(source(4)), 'teleporter.png')
  assert.equal(searchWeaponIconFile(source(8)), 'echanger.png')
  for (const [id, action, file] of [[5, 'Repousse', 'dmgPoussee.png'], [6, 'Attire', 'attirer.png'], [1042, 'Avance', 'dmgPoussee.png']] as const) {
    for (const [value, label] of [['1', 'case'], ['2', 'cases'], ['1 à 2', 'cases']]) {
      const input = source(id, value, action)
      const row = searchWeaponEffect(input, url)
      assert.equal(row.label, label)
      assert.equal(row.icon, url(file))
      assert.equal(row.accessibleText, `${action} de ${value} ${label}`)
      assert.equal(searchWeaponEffect(input, () => '').label, action, 'retain action if asset unavailable')
    }
  }
})

test('weapon roles retain the two-track grid and inline flow; no wrapping prototype or S1 reuse', () => {
  const card = readFileSync(new URL('../src/components/SearchRichItemCard.vue', import.meta.url), 'utf8')
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')
  const weapon = card.slice(card.indexOf('v-if="choice.weaponEffects.length"'), card.indexOf('v-if="choice.effects.length"'))
  assert.match(weapon, /'dc-dense-data-value': effect.standard/)
  assert.match(weapon, /'dc-dense-data-label': effect.standard/)
  assert.match(weapon, /search-rich-card__sr-only.*effect.accessibleText/)
  assert.doesNotMatch(weapon, /dc-dense-stat-line|tabindex|role="button"/)
  const rule = css.match(/\.search-rich-card__weapon-standard\s*\{([^}]+)\}/)![1]!
  assert.match(rule, /align-items: center/)
  assert.match(rule, /font: var\(--dc-type-data\)/)
  assert.doesNotMatch(rule, /line-height:/)
  assert.doesNotMatch(rule, /width|display|wrap|white-space|grid|margin|padding/)
})

test('C9 dense roles render neutral values and secondary labels, 18px rows, in both themes and all three widths', async () => {
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')
  const local = css.slice(css.indexOf('/* Search rich-choice:'), css.indexOf('.search-results-scroll-viewport {'))
  const common = readFileSync(fileURLToPath(import.meta.resolve('@dofus-companion/ui/styles.css')), 'utf8')
  const font = readFileSync(new URL('../node_modules/@quasar/extras/roboto-font/web-font/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWuYjalmUiAw.woff', import.meta.url)).toString('base64')
  const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
  try {
    const page = await browser.newPage()
    const samples = [[100, '51 à 100', 'Dommages Neutre'], [2822, '76 à 90', 'Dommages du meilleur élément'], [95, '51 à 100', 'Vol Neutre'], [2828, '30', 'Vol du meilleur élément'], [108, '51 à 100', 'Soins Feu'], [101, '-1', 'PA'], [127, '-2', 'PM'], [84, '1', 'Vole PA'], [77, '1', 'Vole PM'], [130, '21 à 30', 'Vole Kamas'], [5, '2', 'Repousse'], [6, '1', 'Attire'], [1042, '1', 'Avance']] as const
    const rows = samples.map(([id, value, label]) => searchWeaponEffect(source(id, value, label), url))
    await page.setContent(`<style>@font-face{font-family:Roboto;src:url(data:font/woff;base64,${font});font-weight:700} ${local} ${common}</style>
      <article class="search-rich-card"><div class="search-rich-card__content"><section class="search-rich-card__section"><div class="search-rich-card__section-content">
      ${rows.map(row => `<div class="search-rich-card__effect search-rich-card__weapon-standard"><span class="search-rich-card__bullet" aria-hidden="true">•</span><span><strong class="dc-dense-data-value">${row.value}</strong> <span class="dc-dense-data-label">${row.label}</span></span></div>`).join('')}
      </div></section></div></article>`)
    await page.evaluate(() => document.fonts.ready)
    for (const theme of ['dark', 'light']) for (const width of [179, 243, 371]) {
      const result = await page.evaluate(({ theme, width }) => {
        document.documentElement.dataset.theme = theme
        document.querySelector<HTMLElement>('article')!.style.width = `${width}px`
        return [...document.querySelectorAll('.search-rich-card__effect')].map(row => {
          const value = row.querySelector('strong')!, label = row.querySelector('.dc-dense-data-label')!
          const vs = getComputedStyle(value), ls = getComputedStyle(label), rs = getComputedStyle(row)
          const range = document.createRange(); range.selectNodeContents(row.lastElementChild!)
          return { value: [vs.fontSize, vs.fontWeight, vs.lineHeight, vs.fontVariantNumeric, vs.color], label: [ls.fontSize, ls.fontWeight, ls.lineHeight, ls.color], gap: rs.columnGap, align: rs.alignItems, height: row.getBoundingClientRect().height,
            fits: [...range.getClientRects()].every(r => r.right <= row.getBoundingClientRect().right),
            sameLine: value.getBoundingClientRect().y === label.getBoundingClientRect().y }
        })
      }, { theme, width })
      for (const row of result) {
        assert.deepEqual(row.value, ['14px', '700', '18px', 'tabular-nums', theme === 'dark' ? 'rgb(245, 245, 245)' : 'rgb(5, 5, 5)'])
        assert.deepEqual(row.label, ['14px', '700', '18px', theme === 'dark' ? 'rgb(165, 165, 165)' : 'rgb(45, 45, 45)'])
        assert.equal(row.gap, '4px'); assert.equal(row.align, 'center'); assert.equal(row.height, 18)
        assert.equal(row.fits, true); assert.equal(row.sameLine, true)
      }
    }
  } finally { await browser.close() }
})
