import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { chromium, type Page } from 'playwright-core'
import { createServer } from 'vite'
import { createEmptyBuildState } from '../src/domain/build'
import { normalizeText } from '../src/domain/catalog'
import type { CatalogData, ItemEffect } from '../src/domain/types'

const root = resolve(import.meta.dirname, '..')
const viewports = [
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
  { width: 3840, height: 2160 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
]

// Existing rail integration model: the material owns its edge, the rail owns
// the content inset. Compare the live certified FM consumer, not just a magic
// 9px target or the new Panoplie CSS. Every intermediate step is audited so
// compensating paddings/margins cannot make an incorrect chain look correct.
function assertRailLedger(ledger: { edge: number; gap: number; fmInset: number; leadingSpace: number; steps: number[][] }): void {
  assert.equal(ledger.fmInset, ledger.gap, 'certified FM leaves the existing inset to its rail')
  assert.deepEqual(ledger.steps, [
    [ledger.edge, ledger.edge], [ledger.gap, ledger.gap], [0, 0], [0, 0], [ledger.leadingSpace, 0], [0, 0],
  ], 'edge → rail → viewport → content → section → grid → first card has no second structural reserve')
}

// Independent loaded-font/content oracle: never take the implementation's
// card-width/columns/remainder variables as the expected geometry.
async function assertIntegerBonusGeometry(page: Page) {
  const geometry = await page.locator('.item-set-dialog-card').evaluate(owner => {
    const box = (element: Element) => {
      const { x, y, width, height } = element.getBoundingClientRect()
      return { x, y, width, height }
    }
    const panel = owner.querySelector<HTMLElement>('.item-set-bonus-envelope')!
    const host = owner.closest<HTMLElement>('.item-set-dialog')!
    const scroll = panel.querySelector<HTMLElement>('.item-set-bonus-scroll')!
    const viewport = scroll.querySelector<HTMLElement>('.dc-scroll-area__viewport')!
    const grid = panel.querySelector<HTMLElement>('.item-set-tier-list')!
    const css = getComputedStyle(grid), panelCss = getComputedStyle(panel), scrollCss = getComputedStyle(scroll), hostCss = getComputedStyle(host)
    const inlinePadding = (style: CSSStyleDeclaration) => Number.parseFloat(style.paddingLeft) + Number.parseFloat(style.paddingRight)
    const cards = Array.from(grid.querySelectorAll<HTMLElement>('.item-set-tier'))
    const measured = cards.map(card => {
      const probe = card.cloneNode(true) as HTMLElement
      probe.setAttribute('aria-hidden', 'true')
      Object.assign(probe.style, { position: 'absolute', visibility: 'hidden', maxWidth: 'none', height: 'auto', pointerEvents: 'none', width: 'max-content' })
      grid.append(probe)
      const preferred = box(probe).width
      probe.style.width = 'min-content'
      const minimum = box(probe).width
      probe.style.width = `${box(card).width}px`
      const naturalHeight = box(probe).height
      probe.remove()
      return { ...box(card), preferred, minimum, naturalHeight,
        contentBottom: Math.max(...Array.from(card.querySelectorAll('.item-set-tier-effect, header'), element => element.getBoundingClientRect().bottom)),
        bottomInset: Number.parseFloat(getComputedStyle(card).paddingBottom) + Number.parseFloat(getComputedStyle(card).borderBottomWidth) }
    })
    return { cards: measured, panel: box(panel), grid: box(grid), viewportWidth: innerWidth,
      clippedRows: Array.from(grid.querySelectorAll<HTMLElement>('.item-set-tier-effect, .item-set-tier-effect__label'))
        .filter(element => element.scrollWidth > element.clientWidth).map(element => element.textContent),
      available: Math.floor(host.clientWidth - inlinePadding(hostCss)),
      inset: inlinePadding(panelCss) + inlinePadding(scrollCss),
      gap: Number.parseFloat(css.columnGap), rowGap: Number.parseFloat(css.rowGap),
      leading: Number.parseFloat(css.marginLeft), trailing: Number.parseFloat(css.marginRight),
      columns: css.gridTemplateColumns.split(' ').map(Number.parseFloat), stretch: css.alignItems,
      clientWidth: viewport.clientWidth, scrollWidth: viewport.scrollWidth, fonts: document.fonts.status }
  })
  const preferred = Math.ceil(Math.max(...geometry.cards.map(card => card.preferred)))
  const minimum = Math.ceil(Math.max(...geometry.cards.map(card => card.minimum)))
  const availableEnvelope = geometry.available - ((geometry.viewportWidth - geometry.available) % 2)
  const budget = availableEnvelope - geometry.inset
  const width = Math.min(preferred, budget)
  const columns = Math.min(geometry.cards.length, Math.max(1, Math.floor((budget + geometry.gap) / (width + geometry.gap))))
  const gridWidth = columns * width + (columns - 1) * geometry.gap
  const needed = gridWidth + geometry.inset
  const envelopeWidth = needed + ((geometry.viewportWidth - needed) % 2)
  const remainder = envelopeWidth - needed
  assert.equal(geometry.fonts, 'loaded')
  assert.ok(width >= minimum, 'the real content safe minimum fits; it is not a new preferred-width floor')
  assert.ok(geometry.cards.every(card => card.width === width), `common ceil(max-content) width ${preferred}, not an inherited floor or 1fr`)
  assert.deepEqual(geometry.columns, Array(columns).fill(width), 'column count comes from viewport budget before any single-card wrapping')
  assert.equal(geometry.grid.width, gridWidth)
  assert.equal(geometry.panel.width, envelopeWidth)
  assert.deepEqual([geometry.leading, geometry.trailing], [Math.ceil(remainder / 2), Math.floor(remainder / 2)])
  assert.equal(geometry.panel.x + geometry.panel.width / 2, geometry.viewportWidth / 2)
  assert.ok(Math.abs(geometry.grid.x + geometry.grid.width / 2 - geometry.viewportWidth / 2) <= 0.5, 'only exterior integer space owns the parity pixel')
  assert.equal(geometry.grid.x - geometry.panel.x, geometry.inset / 2 + geometry.leading)
  assert.equal(geometry.clientWidth, geometry.scrollWidth, 'no horizontal overflow')
  assert.deepEqual(geometry.clippedRows, [], 'long labels wrap, signed amounts and percentages remain untruncated')
  assert.equal(geometry.stretch, 'stretch', 'natural CSS row equalization, not assigned fixed card heights')
  for (const card of geometry.cards) {
    for (const dimension of ['x', 'y', 'width', 'height'] as const) assert.ok(Number.isInteger(card[dimension]), `${dimension}: ${JSON.stringify(card)}`)
    assert.ok(card.contentBottom <= card.y + card.height - card.bottomInset, 'all effects remain inside their card')
  }
  const rows = Array.from(new Set(geometry.cards.map(card => card.y)))
  for (const [index, top] of rows.entries()) {
    const row = geometry.cards.filter(card => card.y === top)
    assert.ok(row.every(card => card.height === Math.max(...row.map(card => card.naturalHeight))), 'each row stretches to its own most demanding natural content')
    assert.equal(row[0]!.x, geometry.grid.x, 'an incomplete row retains the same integer column origins')
    for (let i = 1; i < row.length; i++) assert.equal(row[i]!.x - row[i - 1]!.x - width, geometry.gap)
    if (index > 0) {
      const previous = geometry.cards.find(card => card.y === rows[index - 1])!
      assert.equal(top - previous.y - previous.height, geometry.rowGap)
    }
  }
  return { viewport: geometry.viewportWidth, width, columns, rowCounts: rows.map(top => geometry.cards.filter(card => card.y === top).length),
    heights: rows.map(top => geometry.cards.find(card => card.y === top)!.height), envelopeWidth, remainder }
}

function bonusValue(effect: ItemEffect): number {
  return effect.to === 0 ? effect.from : Math.max(effect.from, effect.to)
}

function formatBonusValue(value: number): string {
  return new Intl.NumberFormat('fr-FR').format(Math.round(value))
}

async function openSetFromSearch(page: Page, member: { id: number; name: string }, setName: string): Promise<void> {
  const search = page.locator('.build-search-row input[placeholder="Rechercher un équipement..."]')
  await search.fill(member.name)
  const card = page.locator(`.search-rich-card[data-search-item-id="${member.id}"]`)
  await card.waitFor({ state: 'visible' })
  await card.locator('.search-rich-card__set').click()
  await page.getByRole('dialog', { name: `Panoplie ${setName}` }).waitFor({ state: 'visible' })
}

test('Panoplie lower Liquid reuses the certified rail inset model, without overflow shifts or loss of passive keyboard access', async (t) => {
  const server = await createServer({ configFile: resolve(root, 'vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port: 0, strictPort: false } })
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  try {
    await server.listen()
    const address = server.httpServer?.address()
    assert.ok(address && typeof address !== 'string')
    const baseUrl = `http://127.0.0.1:${address.port}`
    const catalog = await (await fetch(`${baseUrl}/__dofus-companion/catalog.json`)).json() as CatalogData
    const set = Object.values(catalog.itemSets).find(set => normalizeText(set.name) === normalizeText('Panoplie du Bouftou'))!
    const member = set.item_ids.map(id => catalog.items[String(id)]).find(Boolean)!
    assert.ok(set && member)
    browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-skia-graphite'] })
    const context = await browser.newContext({ viewport: viewports[0], deviceScaleFactor: 1 })
    await context.addInitScript(state => {
      localStorage.setItem('buildplanner-state', JSON.stringify(state))
      localStorage.setItem('buildplanner-theme', 'dark')
    }, createEmptyBuildState())
    const page = await context.newPage()
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(baseUrl)
    await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })
    await page.evaluate('window.__name = fn => fn')
    await openSetFromSearch(page, member, set.name)
    const dialog = page.getByRole('dialog', { name: `Panoplie ${set.name}` })
    const bonus = dialog.locator('.item-set-bonus-scroll > .dc-scroll-area__viewport')
    const read = () => dialog.evaluate(owner => {
      const box = (element: Element) => {
        const { x, y, width, height } = element.getBoundingClientRect()
        return { x, y, width, height }
      }
      const lower = owner.querySelector<HTMLElement>('.item-set-bonus-envelope')!
      const scroll = lower.querySelector<HTMLElement>('.item-set-bonus-scroll')!
      const viewport = scroll.querySelector<HTMLElement>('.dc-scroll-area__viewport')!
      const content = viewport.querySelector<HTMLElement>('.dc-scroll-area__content')!
      const section = content.querySelector<HTMLElement>('.item-set-bonus-section')!
      const grid = section.querySelector<HTMLElement>('.item-set-tier-list')!
      const cards = [...grid.querySelectorAll<HTMLElement>('.item-set-tier')]
      const chain = [lower, scroll, viewport, content, section, grid, cards[0]!]
      const fm = document.querySelector('.global-forgemagie-panel')!
      const fmViewport = fm.querySelector('.dc-scroll-area__viewport')!
      const publicCss = getComputedStyle(document.documentElement)
      const rail = scroll.querySelector('.dc-scroll-area__rail--vertical')
      const thumb = rail?.querySelector('.dc-scroll-area__thumb')
      return {
        edge: Number.parseFloat(publicCss.getPropertyValue('--dc-liquid-edge-reserve')),
        gap: Number.parseFloat(publicCss.getPropertyValue('--dc-scroll-gap-8')),
        thickness: Number.parseFloat(publicCss.getPropertyValue('--dc-scroll-size-gap-8')),
        fmInset: box(fmViewport).x - box(fm).x - Number.parseFloat(getComputedStyle(fm).borderLeftWidth),
        leadingSpace: Number.parseFloat(getComputedStyle(grid).marginLeft),
        trailingSpace: Number.parseFloat(getComputedStyle(grid).marginRight),
        steps: chain.slice(1).map((element, index) => [box(element).x - box(chain[index]!).x, box(element).y - box(chain[index]!).y]),
        layers: chain.slice(0, -1).map(element => {
          const css = getComputedStyle(element)
          return { padding: [css.paddingTop, css.paddingRight, css.paddingBottom, css.paddingLeft].map(Number.parseFloat),
            border: [css.borderTopWidth, css.borderRightWidth, css.borderBottomWidth, css.borderLeftWidth].map(Number.parseFloat),
            margin: [css.marginTop, css.marginRight, css.marginBottom, css.marginLeft].map(Number.parseFloat) }
        }),
        boxes: chain.map(box), cards: cards.map(box),
        panels: [...owner.querySelectorAll('[data-liquid-overlay-panel]')].map(box),
        rail: rail ? box(rail) : null, thumb: thumb ? box(thumb) : null,
        scrollTop: viewport.scrollTop, clientHeight: viewport.clientHeight, scrollHeight: viewport.scrollHeight,
        clientWidth: viewport.clientWidth, scrollWidth: viewport.scrollWidth,
        tab: viewport.tabIndex, focused: document.activeElement === viewport,
        outline: getComputedStyle(scroll).outline, outlineOffset: getComputedStyle(scroll).outlineOffset,
        scrollRadius: Number.parseFloat(getComputedStyle(scroll).borderTopLeftRadius),
        focusPigment: publicCss.getPropertyValue('--dc-gray-255-000').trim(),
        radius: getComputedStyle(lower).borderTopLeftRadius,
        fonts: document.fonts.status,
        counts: [owner.querySelectorAll('[data-liquid-overlay-panel]').length, document.querySelectorAll('.dc-liquid-overlay-depth-veil').length],
      }
    })
    const observations: unknown[] = []
    for (const theme of ['dark', 'light']) {
      await page.evaluate(theme => { document.documentElement.dataset.theme = theme }, theme)
      for (const size of viewports) {
        await page.setViewportSize(size)
        await page.evaluate(() => document.fonts.ready)
        await page.waitForFunction(() => document.querySelector('.item-set-dialog-card')?.classList.contains('is-quantized')
          && getComputedStyle(document.querySelector('.item-set-dialog-title')!).height === `${Math.round(32 * Math.max(1, innerWidth / 1920))}px`)
        await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
        await bonus.evaluate(element => { element.scrollTop = 0 })
        const before = await read()
        assertRailLedger(before)
        assert.equal(before.fonts, 'loaded')
        assert.equal(before.radius, '18px')
        assert.deepEqual(before.counts, [2, 2])
        assert.equal(before.scrollHeight, before.clientHeight, 'Bouftou is the no-overflow witness at all five sizes')
        assert.equal(before.rail, null)
        assert.equal(before.scrollWidth, before.clientWidth, 'no horizontal clipping or native scrollbar')
        assert.deepEqual(before.layers.map(layer => layer.padding), [[before.edge, before.edge, before.edge, before.edge],
          [before.gap, before.gap, before.gap, before.gap], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]])
        assert.ok(before.layers.every(layer => layer.border.every(value => value === 0)))
        assert.deepEqual(before.layers.map(layer => layer.margin), [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0],
          [0, 0, 0, 0], [0, 0, 0, 0], [0, before.trailingSpace, 0, before.leadingSpace]], 'only measured exterior grid remainders may add margin')
        await assertIntegerBonusGeometry(page)
        // Same real cards and fixed viewport. Only an ephemeral passive block
        // changes overflow: rail appearance must not resize/move anything.
        await bonus.evaluate(element => {
          const filler = document.createElement('div')
          filler.dataset.railOverflowFixture = ''
          filler.style.height = `${element.clientHeight * 2}px`
          element.querySelector('.dc-scroll-area__content')!.append(filler)
        })
        await dialog.locator('.item-set-bonus-scroll .dc-scroll-area__thumb--vertical').waitFor()
        const overflow = await read()
        assertRailLedger(overflow)
        assert.deepEqual(overflow.panels, before.panels)
        assert.deepEqual(overflow.boxes.slice(0, 3), before.boxes.slice(0, 3), 'rail does not steal width or add conditional space')
        assert.deepEqual(overflow.cards, before.cards, 'overflow appearance does not shift the cards')
        assert.equal(overflow.rail!.width, before.thickness)
        assert.equal(overflow.boxes[0]!.x + overflow.boxes[0]!.width - (overflow.rail!.x + overflow.rail!.width), before.edge + (before.gap - before.thickness) / 2)
        assert.equal(overflow.rail!.x - (overflow.boxes[2]!.x + overflow.boxes[2]!.width), (before.gap - before.thickness) / 2)
        assert.equal(overflow.tab, 0, 'passive Bonus is keyboard-accessible, unlike the accepted Conditions edge-fade exception')
        await dialog.getByRole('button', { name: 'Fermer la panoplie' }).focus()
        for (let count = 0; count < 12 && !await bonus.evaluate(element => element === document.activeElement); count++) await page.keyboard.press('Tab')
        assert.equal(await bonus.evaluate(element => element === document.activeElement), true, 'real Tab route reaches the passive rail viewport')
        const focused = await read()
        assert.match(focused.outline, /^rgb\(.+\) solid 1px$/)
        assert.ok(focused.outline.startsWith(theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)'))
        assert.equal(focused.outlineOffset, '-1px', 'shared rail focus paints inward, without an external clipping reserve')
        assert.equal(focused.scrollRadius, Number.parseFloat(focused.radius) - focused.edge, 'the inner clipping curve follows the actual parent, not a third canonical radius')
        // A rectangular root this close to the rounded Liquid would lose its
        // focus corners despite passing every rectangular bounds assertion.
        // These concentric curves leave the whole inward outline in the lens.
        const outer = focused.panels[1]!, inner = focused.boxes[1]!
        const outerRadius = Number.parseFloat(focused.radius), innerRadius = focused.scrollRadius
        assert.deepEqual([inner.x + innerRadius, inner.y + innerRadius,
          inner.x + inner.width - innerRadius, inner.y + inner.height - innerRadius],
        [outer.x + outerRadius, outer.y + outerRadius,
          outer.x + outer.width - outerRadius, outer.y + outer.height - outerRadius], 'all four focus arcs share the Liquid clip centres and remain inside it')
        assert.deepEqual(focused.panels, before.panels, 'focus never moves either Liquid')
        await page.keyboard.press('PageDown')
        await page.waitForFunction(() => document.querySelector('.item-set-bonus-scroll > .dc-scroll-area__viewport')!.scrollTop > 0)
        await page.keyboard.press('End')
        await page.waitForFunction(() => {
          const viewport = document.querySelector('.item-set-bonus-scroll > .dc-scroll-area__viewport')!
          return viewport.scrollTop === viewport.scrollHeight - viewport.clientHeight
        })
        const end = await read()
        assert.ok(Math.abs(end.thumb!.y + end.thumb!.height - (end.rail!.y + end.rail!.height)) < 1, 'thumb reaches the actual end of its rail')
        assert.deepEqual(end.panels, before.panels)
        await page.keyboard.press('Home')
        await bonus.evaluate(element => element.querySelector('[data-rail-overflow-fixture]')!.remove())
        await dialog.locator('.item-set-bonus-scroll .dc-scroll-area__rail--vertical').waitFor({ state: 'hidden' })
        assert.deepEqual((await read()).cards, before.cards)
        // The guard must reject the original I+S integration, not merely
        // snapshot the current distance. This mutation is browser-only.
        const original = await dialog.locator('.item-set-bonus-envelope').getAttribute('style')
        await dialog.locator('.item-set-bonus-envelope').evaluate(element => { (element as HTMLElement).style.padding = 'var(--dc-liquid-content-inset)' })
        const duplicated = await read()
        assert.throws(() => assertRailLedger(duplicated), /second structural reserve/)
        await dialog.locator('.item-set-bonus-envelope').evaluate((element, style) => { element.setAttribute('style', style!) }, original)
        observations.push({ theme, width: size.width, edge: before.edge, railInset: before.gap,
          edgeToCard: before.cards[0]!.x - before.panels[1]!.x,
          upper: before.panels[0], lower: before.panels[1], thumb: before.thickness, noOverflowAndOverflow: 'PASS' })
      }
    }
    t.diagnostic(`PANOPLIE_RAIL_CONTRACT: ${JSON.stringify(observations)}`)
    assert.deepEqual(errors, [])
  } finally {
    await browser?.close()
    await server.close()
  }
})

test('Panoply bonus tiers preserve passive Frost/data and derive integer tracks from loaded content across themes and sets', async (t) => {
  const server = await createServer({
    configFile: resolve(root, 'vite.config.ts'),
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 0, strictPort: false },
  })
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  let context: Awaited<ReturnType<Awaited<ReturnType<typeof chromium.launch>>['newContext']>> | undefined
  try {
    await server.listen()
    const address = server.httpServer?.address()
    assert.ok(address && typeof address !== 'string')
    const baseUrl = `http://127.0.0.1:${address.port}`
    const response = await fetch(`${baseUrl}/__dofus-companion/catalog.json`)
    assert.equal(response.ok, true)
    const catalog = await response.json() as CatalogData
    const characteristicsResponse = await fetch(`${baseUrl}/__dofus-companion/characteristics.json`)
    assert.equal(characteristicsResponse.ok, true)
    const characteristics = await characteristicsResponse.json() as Array<{ id: number; keyword: string; name: string }>
    const set = Object.values(catalog.itemSets).find(({ name }) => normalizeText(name) === normalizeText('Panoplie du Bouftou'))
    assert.ok(set, 'the current catalog includes the Bouftou Panoply')
    const member = set.item_ids.map(id => catalog.items[String(id)]).find(Boolean)
    assert.ok(member, 'the Bouftou Panoply includes a catalog item that opens its dialog')
    const longLabelSet = Object.values(catalog.itemSets)
      .filter(candidate => candidate.id !== set.id && candidate.effects && candidate.effects.length > 1)
      .map(candidate => {
        let longestLabel = ''
        for (let index = 1; index < candidate.effects!.length; index += 1) {
          for (const effect of candidate.effects![index]) {
            const name = characteristics.find(entry => entry.id === effect.characteristic)?.name || `Stat ${effect.characteristic}`
            if (name.length > longestLabel.length) longestLabel = name
          }
        }
        return { candidate, longestLabel }
      })
      .sort((left, right) => right.longestLabel.length - left.longestLabel.length)
      .find(({ longestLabel }) => longestLabel.length > 0)?.candidate
    assert.ok(longLabelSet, 'the current catalog has another Panoply with stat effects to exercise atypical/long labels')
    const longLabelMember = longLabelSet.item_ids.map(id => catalog.items[String(id)]).find(Boolean)
    assert.ok(longLabelMember, 'the second Panoply has a searchable member')
    const effectsForSet = (candidate: NonNullable<typeof set>) => (candidate.effects || []).slice(1).flatMap(tier => tier)
      .filter(effect => Number.isFinite(effect.characteristic) && effect.characteristic > 0 && bonusValue(effect) !== 0)
    const maximumValueSet = Object.values(catalog.itemSets)
      .map(candidate => ({ candidate, maximum: Math.max(0, ...effectsForSet(candidate).map(effect => Math.abs(bonusValue(effect)))) }))
      .sort((left, right) => right.maximum - left.maximum)[0]
    assert.ok(maximumValueSet?.maximum >= 1000, 'the current catalogue includes a Bonus Panoply with a four-digit displayed value')
    assert.ok(effectsForSet(maximumValueSet.candidate).some(effect => formatBonusValue(bonusValue(effect)) === '2\u202f500'), 'the measured catalogue maximum 2 500 is represented in a Bonus tier')
    const maximumValueMember = maximumValueSet.candidate.item_ids.map(id => catalog.items[String(id)]).find(Boolean)
    assert.ok(maximumValueMember, 'the large-value Panoply has a searchable member')
    const negativeValueSet = Object.values(catalog.itemSets).find(candidate => effectsForSet(candidate).some(effect => bonusValue(effect) < 0))
    assert.ok(negativeValueSet, 'the current catalogue has a negative Bonus value')
    const negativeValueMember = negativeValueSet.item_ids.map(id => catalog.items[String(id)]).find(Boolean)
    assert.ok(negativeValueMember, 'the negative-value Panoply has a searchable member')
    const isPercentCharacteristic = (keyword: string) => keyword.endsWith('ElementResistPercent')
      || keyword === 'criticalHit'
      || keyword.startsWith('dealtDamageMultiplier')
      || keyword.startsWith('receivedDamageMultiplier')
    const percentageSet = Object.values(catalog.itemSets).find(candidate => effectsForSet(candidate).some(effect => {
      const keyword = characteristics.find(entry => entry.id === effect.characteristic)?.keyword || ''
      return isPercentCharacteristic(keyword)
    }))
    assert.ok(percentageSet, 'the current catalogue has a percentage Bonus label')
    const percentageMember = percentageSet.item_ids.map(id => catalog.items[String(id)]).find(Boolean)
    assert.ok(percentageMember, 'the percentage-value Panoply has a searchable member')

    browser = await chromium.launch({ channel: 'msedge', headless: true })
    context = await browser.newContext({ viewport: viewports[0] })
    await context.addInitScript((state) => {
      localStorage.setItem('buildplanner-state', JSON.stringify(state))
      localStorage.setItem('buildplanner-theme', 'dark')
    }, createEmptyBuildState())
    const page = await context.newPage()
    const pageErrors: string[] = []
    page.on('pageerror', error => pageErrors.push(error.message))
    await page.goto(baseUrl)
    await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })
    await page.evaluate('window.__name = fn => fn')
    await openSetFromSearch(page, member, set.name)

    const dialog = page.getByRole('dialog', { name: `Panoplie ${set.name}` })
    const tiers = dialog.locator('.item-set-tier')
    assert.equal(await tiers.count(), 7, 'Bouftou exposes the seven 2-to-8-item bonus thresholds')
    const pieces = await dialog.locator('.item-set-piece-card').all()
    assert.ok(pieces.length >= 8, 'the Bouftou selector still contains its full item set')
    // The dialog defaults to the whole set when none of its items are equipped.
    // Clear that user-facing default first so both passive tier states are measured.
    for (const piece of pieces) {
      if (await piece.getAttribute('aria-pressed') === 'true') await piece.click()
    }

    const readTierState = (target = dialog) => target.evaluate(function (element) {
      const root = element as HTMLElement
      const list = root.querySelector<HTMLElement>('.item-set-tier-list')!
      const cards = root.querySelectorAll<HTMLElement>('.item-set-tier')
      const tokenSource = cards[0] ? getComputedStyle(cards[0]) : getComputedStyle(root)
      const cardStates = []
      for (const card of cards) {
        const style = getComputedStyle(card)
        const heading = card.querySelector<HTMLElement>('.dc-dense-data-heading')!
        const headingStyle = getComputedStyle(heading)
        const rowElements = card.querySelectorAll<HTMLElement>('.item-set-tier-effect')
        const rows = []
        for (const row of rowElements) {
          const children = row.children
          const childOrder = []
          for (const child of children) {
            const classes = child.classList
            childOrder.push(classes.contains('item-set-tier-effect__icon') ? 'icon' : classes.contains('item-set-tier-effect__value') ? 'value' : classes.contains('item-set-tier-effect__label') ? 'label' : 'other')
          }
          const icon = row.querySelector<HTMLElement>('.item-set-tier-effect__icon')!
          const value = row.querySelector<HTMLElement>('.item-set-tier-effect__value')!
          const label = row.querySelector<HTMLElement>('.item-set-tier-effect__label')!
          const valueStyle = getComputedStyle(value)
          const labelStyle = getComputedStyle(label)
          const imageSources = []
          for (const image of row.querySelectorAll('img')) imageSources.push((image as HTMLImageElement).getAttribute('src'))
          rows.push({
            text: row.textContent?.trim(),
            childOrder,
            iconSize: getComputedStyle(icon).width,
            valueSize: valueStyle.fontSize,
            valueWeight: valueStyle.fontWeight,
            valueLineHeight: valueStyle.lineHeight,
            valueColor: valueStyle.color,
            valueTrackWidth: value.getBoundingClientRect().width,
            valueText: value.textContent?.trim(),
            labelText: label.textContent?.trim(),
            labelSize: labelStyle.fontSize,
            labelWeight: labelStyle.fontWeight,
            labelLineHeight: labelStyle.lineHeight,
            labelWhiteSpace: labelStyle.whiteSpace,
            labelClientWidth: label.clientWidth,
            labelScrollWidth: label.scrollWidth,
            rowScrollWidth: row.scrollWidth,
            rowClientWidth: row.clientWidth,
            imageSources,
          })
        }
        const box = card.getBoundingClientRect()
        cardStates.push({
          count: card.dataset.bonusTierCount,
          state: card.dataset.bonusTierState,
          tag: card.tagName,
          classes: card.className,
          pressed: card.getAttribute('aria-pressed'),
          tabIndex: card.getAttribute('tabindex'),
          accentProfile: card.dataset.accentProfile,
          accentLevel: card.dataset.accentLevel,
          radius: style.borderTopLeftRadius,
          borderWidth: style.borderTopWidth,
          borderStyle: style.borderTopStyle,
          borderColor: style.borderTopColor,
          background: style.backgroundColor,
          boxShadow: style.boxShadow,
          padding: style.padding,
          rowGap: style.rowGap,
          opacity: style.opacity,
          heading: {
            text: heading.textContent?.trim(),
            size: headingStyle.fontSize,
            weight: headingStyle.fontWeight,
            lineHeight: headingStyle.lineHeight,
            color: headingStyle.color,
          },
          box: { x: box.x, y: box.y, width: box.width, height: box.height },
          rows,
        })
      }
      return {
        panelSpace: tokenSource.getPropertyValue('--dc-space-panel').trim(),
        contentSpace: tokenSource.getPropertyValue('--dc-space-content').trim(),
        listColumns: getComputedStyle(list).gridTemplateColumns,
        listGap: getComputedStyle(list).gap,
        valueTrackWidth: getComputedStyle(list).getPropertyValue('--item-set-tier-value-track-width').trim(),
        measuredWidths: Array.from(root.querySelectorAll<HTMLElement>('[data-tier-value-measure]'), value => value.getBoundingClientRect().width),
        cards: cardStates,
      }
    })

    const waitForDynamicTrack = async () => {
      await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
      await page.waitForFunction(() => {
        const dialog = document.querySelector('.item-set-dialog')
        const list = dialog?.querySelector<HTMLElement>('.item-set-tier-list')
        const probes = Array.from(dialog?.querySelectorAll<HTMLElement>('[data-tier-value-measure]') || [])
        const width = Number.parseFloat(getComputedStyle(list || document.documentElement).getPropertyValue('--item-set-tier-value-track-width'))
        return document.querySelector('.item-set-dialog-card')?.classList.contains('is-quantized')
          && getComputedStyle(document.querySelector('.item-set-dialog-title')!).height === `${Math.round(32 * Math.max(1, innerWidth / 1920))}px`
          && document.fonts.status === 'loaded' && probes.length > 0 && Number.isFinite(width)
          && width === Math.ceil(Math.max(...probes.map(value => value.getBoundingClientRect().width)))
      })
      await assertIntegerBonusGeometry(page)
    }

    await waitForDynamicTrack()
    const baselineRows = await readTierState()
    assert.deepEqual(baselineRows.cards.map(card => card.count), ['2', '3', '4', '5', '6', '7', '8'])
    assert.ok(baselineRows.cards.every(card => card.state === 'inactive'))
    assert.ok(baselineRows.cards.every(card => card.tag === 'ARTICLE' && card.pressed === null && card.tabIndex === null), 'tier summaries remain passive, non-selectable articles')
    assert.ok(baselineRows.cards.every(card => {
      const classes = card.classes.split(/\s+/)
      return classes.includes('dc-frost-colored') && !classes.includes('frost-subpanel') && !classes.includes('frost-item-card') && !classes.includes('frost-colored')
    }))
    assert.ok(baselineRows.cards.every(card => card.accentProfile === 'set-dominant' && card.accentLevel === 'tinted'))
    assert.ok(baselineRows.cards.every(card => card.radius === '10px' && card.borderWidth === '1px' && card.borderStyle === 'solid'))
    assert.ok(baselineRows.cards.every(card => card.padding === baselineRows.panelSpace && card.rowGap === baselineRows.contentSpace))
    assert.ok(baselineRows.cards.every(card => card.opacity === '1'), 'inactive is a tinted Frost state, not a disabled/hidden state')
    assert.ok(baselineRows.cards.every(card => card.heading.size === '14px' && card.heading.weight === '900' && card.heading.lineHeight === '20px'))
    assert.ok(baselineRows.cards.every(card => card.rows.length > 0))
    assert.ok(baselineRows.cards.flatMap(card => card.rows).every(row => row.childOrder.join(',') === 'icon,value,label'))
    assert.ok(baselineRows.cards.flatMap(card => card.rows).every(row => row.iconSize === '18px' && row.valueSize === '14px' && row.valueWeight === '700' && row.valueLineHeight === '18px' && row.labelSize === '14px' && row.labelWeight === '700' && row.labelLineHeight === '18px'))
    assert.ok(baselineRows.cards.flatMap(card => card.rows).every(row => row.labelWhiteSpace === 'normal'))
    assert.equal(baselineRows.valueTrackWidth, '17px', 'Bouftou derives one shared 17px value track from its maximum value 50 at the 1920 reference')
    assert.equal(Math.ceil(Math.max(...baselineRows.measuredWidths)), 17, 'the track follows the real rendered width of its widest formatted value')
    assert.equal(36 - Number.parseFloat(baselineRows.valueTrackWidth), 19, 'the narrower track returns 19px to each residual label compared with the former capacity-4 track')
    assert.ok(baselineRows.cards.flatMap(card => card.rows).every(row => row.valueTrackWidth === 17), 'every row in every tier shares the common width')
    assert.ok(baselineRows.cards.flatMap(card => card.rows).every(row => row.labelScrollWidth <= row.labelClientWidth && row.rowScrollWidth <= row.rowClientWidth), 'no bonus value or label is clipped/ellipsized')

    for (const piece of pieces.slice(0, 3)) await piece.click()
    const mixed = await readTierState()
    assert.deepEqual(mixed.cards.map(card => card.state), ['active', 'active', 'inactive', 'inactive', 'inactive', 'inactive', 'inactive'])
    assert.deepEqual(mixed.cards.map(card => card.accentLevel), ['asserted', 'asserted', 'tinted', 'tinted', 'tinted', 'tinted', 'tinted'])
    assert.equal(mixed.valueTrackWidth, baselineRows.valueTrackWidth, 'piece selection does not resize the common tier track')
    assert.deepEqual(mixed.cards.map(card => card.box.width), baselineRows.cards.map(card => card.box.width), 'piece selection does not change tier card widths')
    assert.deepEqual(mixed.cards.map(card => card.box), baselineRows.cards.map(card => card.box), 'piece selection does not shift or resize any tier card')
    const mixedData = mixed.cards.map(card => card.rows.map(row => ({ text: row.text, imageSources: row.imageSources })))

    for (const piece of pieces) {
      if (await piece.getAttribute('aria-pressed') !== 'true') await piece.click()
    }
    const allActive = await readTierState()
    assert.ok(allActive.cards.every(card => card.state === 'active' && card.accentLevel === 'asserted'))
    assert.deepEqual(allActive.cards.map(card => card.rows.map(row => ({ text: row.text, imageSources: row.imageSources }))), mixedData, 'changing the selected count changes only tier state, not stat data or icons')

    for (const viewport of viewports) {
      await page.setViewportSize(viewport)
      await page.evaluate(() => document.fonts.ready)
      await waitForDynamicTrack()
      const rendered = await readTierState()
      assert.equal(rendered.cards.length, 7)
      assert.ok(rendered.cards.every(card => card.box.width > 0 && card.box.height > 0))
      assert.ok(rendered.cards.every(card => card.radius === '10px' && card.borderWidth === '1px' && card.borderStyle === 'solid' && card.padding === rendered.panelSpace && card.rowGap === rendered.contentSpace && card.opacity === '1'))
      assert.equal(Number.parseFloat(rendered.valueTrackWidth), Math.ceil(Math.max(...rendered.measuredWidths)), `projected track follows loaded-font measurements at ${viewport.width}px`)
      assert.ok(rendered.cards.flatMap(card => card.rows).every(row => Math.abs(row.valueTrackWidth - Number.parseFloat(rendered.valueTrackWidth)) < 0.01), `all values share the same track at ${viewport.width}px`)
      const clippedRows = rendered.cards.flatMap(card => card.rows).filter(row => row.labelScrollWidth > row.labelClientWidth || row.rowScrollWidth > row.rowClientWidth)
      assert.deepEqual(clippedRows, [], `no stat clipping at ${viewport.width}x${viewport.height}`)
      if (viewport.width === 1920) {
        const rowTops = rendered.cards.map(card => card.box.y)
        assert.equal(rowTops.every(top => Math.abs(top - rowTops[0]) < 1), true,
          'all seven measured-content columns fit the actual available viewport')
        const screenshotDir = process.env.PANOPLY_BONUS_QA_DIR
        if (screenshotDir) {
          await mkdir(screenshotDir, { recursive: true })
          await dialog.screenshot({ path: join(screenshotDir, 'panoply-bonus-dark-1920.png') })
        }
      }
      if (viewport.width === 1024) {
        const screenshotDir = process.env.PANOPLY_BONUS_QA_DIR
        if (screenshotDir) {
          await mkdir(screenshotDir, { recursive: true })
          await dialog.screenshot({ path: join(screenshotDir, 'panoply-bonus-dark-1024.png') })
        }
      }
    }

    await dialog.getByRole('button', { name: 'Fermer la panoplie' }).click()
    await page.locator('[data-frameless-chrome-control="theme"]').click()
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
    await page.setViewportSize(viewports[0])
    await openSetFromSearch(page, member, set.name)
    const lightDialog = page.getByRole('dialog', { name: `Panoplie ${set.name}` })
    const lightPieces = await lightDialog.locator('.item-set-piece-card').all()
    for (const piece of lightPieces.slice(0, 3)) await piece.click()
    for (const viewport of viewports) {
      await page.setViewportSize(viewport)
      await page.evaluate(() => document.fonts.ready)
      await waitForDynamicTrack()
      const rendered = await readTierState()
      assert.equal(rendered.cards.length, 7)
      assert.equal(Number.parseFloat(rendered.valueTrackWidth), Math.ceil(Math.max(...rendered.measuredWidths)), `light projected track follows loaded-font measurements at ${viewport.width}px`)
      assert.ok(rendered.cards.every(card => card.box.width > 0 && card.box.height > 0))
      const clippedRows = rendered.cards.flatMap(card => card.rows).filter(row => row.labelScrollWidth > row.labelClientWidth || row.rowScrollWidth > row.rowClientWidth)
      assert.deepEqual(clippedRows, [], `no light-theme stat clipping at ${viewport.width}x${viewport.height}`)
      assert.ok(rendered.cards.every(card => card.borderColor !== 'rgba(0, 0, 0, 0)' && card.background !== 'rgba(0, 0, 0, 0)'))
      if (viewport.width === 1920) {
        const screenshotDir = process.env.PANOPLY_BONUS_QA_DIR
        if (screenshotDir) {
          await mkdir(screenshotDir, { recursive: true })
          await lightDialog.screenshot({ path: join(screenshotDir, 'panoply-bonus-light-1920.png') })
        }
      }
      if (viewport.width === 1024) {
        const screenshotDir = process.env.PANOPLY_BONUS_QA_DIR
        if (screenshotDir) {
          await mkdir(screenshotDir, { recursive: true })
          await lightDialog.screenshot({ path: join(screenshotDir, 'panoply-bonus-light-1024.png') })
        }
      }
    }

    await lightDialog.getByRole('button', { name: 'Fermer la panoplie' }).click()
    await page.setViewportSize(viewports[0])
    await page.evaluate(() => document.fonts.ready)
    await openSetFromSearch(page, maximumValueMember, maximumValueSet.candidate.name)
    await waitForDynamicTrack()
    const maximumDialog = page.getByRole('dialog', { name: `Panoplie ${maximumValueSet.candidate.name}` })
    const maximumTrack = await readTierState(maximumDialog)
    assert.ok(maximumTrack.cards.flatMap(card => card.rows).some(row => row.valueText === '2\u202f500'), 'the current 2 500 amount is displayed intact')
    assert.equal(Number.parseFloat(maximumTrack.valueTrackWidth), Math.ceil(Math.max(...maximumTrack.measuredWidths)))
    assert.ok(Number.parseFloat(maximumTrack.valueTrackWidth) > 17, 'a large-value Panoply receives its own wider track; it is not imposed on Bouftou')
    assert.equal(Number.parseFloat(maximumTrack.valueTrackWidth), 34, 'the actual loaded 1920 Data font measures the 2 500 track at 34px')
    for (const viewport of viewports.slice(0, 3)) {
      await page.setViewportSize(viewport)
      await page.evaluate(() => document.fonts.ready)
      await waitForDynamicTrack()
      const projected = await readTierState(maximumDialog)
      assert.equal(Number.parseFloat(projected.valueTrackWidth), Math.ceil(Math.max(...projected.measuredWidths)), `the large-value track follows actual projected typography at ${viewport.width}px`)
      assert.ok(projected.cards.flatMap(card => card.rows).every(row => Math.abs(row.valueTrackWidth - Number.parseFloat(projected.valueTrackWidth)) < 0.01))
      assert.ok(projected.cards.flatMap(card => card.rows).every(row => row.labelScrollWidth <= row.labelClientWidth && row.rowScrollWidth <= row.rowClientWidth), `large-value labels stay uncut at ${viewport.width}px`)
    }
    await maximumDialog.getByRole('button', { name: 'Fermer la panoplie' }).click()

    await openSetFromSearch(page, negativeValueMember, negativeValueSet.name)
    await waitForDynamicTrack()
    const negativeDialog = page.getByRole('dialog', { name: `Panoplie ${negativeValueSet.name}` })
    const negativeTrack = await readTierState(negativeDialog)
    assert.ok(negativeTrack.cards.flatMap(card => card.rows).some(row => row.valueText?.startsWith('-')), 'negative signs remain visible in the measured numeric track')
    assert.equal(Number.parseFloat(negativeTrack.valueTrackWidth), Math.ceil(Math.max(...negativeTrack.measuredWidths)))
    await negativeDialog.getByRole('button', { name: 'Fermer la panoplie' }).click()

    await openSetFromSearch(page, percentageMember, percentageSet.name)
    await waitForDynamicTrack()
    const percentageDialog = page.getByRole('dialog', { name: `Panoplie ${percentageSet.name}` })
    const percentageTrack = await readTierState(percentageDialog)
    assert.ok(percentageTrack.cards.flatMap(card => card.rows).some(row => row.labelText?.startsWith('% ')), 'percentage markers remain in the label outside the numeric track')
    assert.equal(Number.parseFloat(percentageTrack.valueTrackWidth), Math.ceil(Math.max(...percentageTrack.measuredWidths)))
    await percentageDialog.getByRole('button', { name: 'Fermer la panoplie' }).click()

    await openSetFromSearch(page, longLabelMember, longLabelSet.name)
    const longLabelDialog = page.getByRole('dialog', { name: `Panoplie ${longLabelSet.name}` })
    for (const viewport of [viewports[0], viewports[2], viewports[4]]) {
      await page.setViewportSize(viewport)
      await page.evaluate(() => document.fonts.ready)
      await waitForDynamicTrack()
      const rendered = await readTierState(longLabelDialog)
      const clippedRows = rendered.cards.flatMap(card => card.rows).filter(row => row.labelScrollWidth > row.labelClientWidth || row.rowScrollWidth > row.rowClientWidth)
      assert.deepEqual(clippedRows, [], `long-label catalog Panoply has no clipped effect text at ${viewport.width}x${viewport.height}`)
    }
    await longLabelDialog.getByRole('button', { name: 'Fermer la panoplie' }).click()
    const observations: unknown[] = []
    // Full matrix includes current large values, negative signs, percentages
    // and long labels. The content oracle remains valid as the catalog evolves.
    for (const candidate of [set, maximumValueSet.candidate, negativeValueSet, percentageSet, longLabelSet]) {
      const item = candidate.item_ids.map(id => catalog.items[String(id)]).find(Boolean)!
      for (const theme of ['dark', 'light']) {
        await page.evaluate(theme => { document.documentElement.dataset.theme = theme }, theme)
        await openSetFromSearch(page, item, candidate.name)
        for (const viewport of viewports) {
          await page.setViewportSize(viewport)
          await page.evaluate(() => document.fonts.ready)
          await waitForDynamicTrack()
          observations.push({ set: candidate.name, theme, ...await assertIntegerBonusGeometry(page) })
          const cards = page.locator('.item-set-tier-list > .item-set-tier')
          const before = await cards.evaluateAll(elements => elements.map(element => {
            const { x, y, width, height } = element.getBoundingClientRect()
            return { x, y, width, height }
          }))
          const piece = page.locator('.item-set-piece-card').first()
          await piece.click()
          assert.deepEqual(await cards.evaluateAll(elements => elements.map(element => {
            const { x, y, width, height } = element.getBoundingClientRect()
            return { x, y, width, height }
          })), before, 'selection cannot shift or resize tiers at any matrix point')
          await piece.click()
        }
        await page.getByRole('button', { name: 'Fermer la panoplie', exact: true }).click()
      }
    }
    t.diagnostic(`CONTENT_DERIVED_INTEGER_BONUS: ${JSON.stringify(observations)}`)
    assert.deepEqual(pageErrors, [], 'the rendered Panoply flow emits no uncaught application errors')
  } finally {
    await context?.close()
    await browser?.close()
    await server.close()
  }
})

test('Panoplie renders two independent Liquid envelopes with one modal owner and bounded keyboard-accessible scroll', async () => {
  const server = await createServer({ configFile: resolve(root, 'vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port: 0, strictPort: false } })
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  try {
    await server.listen()
    const address = server.httpServer?.address()
    assert.ok(address && typeof address !== 'string')
    const baseUrl = `http://127.0.0.1:${address.port}`
    const catalog = await (await fetch(`${baseUrl}/__dofus-companion/catalog.json`)).json() as CatalogData
    const set = Object.values(catalog.itemSets).find(set => normalizeText(set.name) === normalizeText('Panoplie du Bouftou'))!
    const member = set.item_ids.map(id => catalog.items[String(id)]).find(Boolean)!
    assert.ok(set && member)
    browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-skia-graphite'] })
    const context = await browser.newContext({ viewport: viewports[0] })
    await context.addInitScript(state => {
      localStorage.setItem('buildplanner-state', JSON.stringify(state))
      localStorage.setItem('buildplanner-theme', 'dark')
    }, createEmptyBuildState())
    const page = await context.newPage()
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(baseUrl)
    await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })
    // Read pixels immediately after the real pass draws, before its drawing
    // buffer can be discarded. No material/shader/test renderer is substituted.
    await page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>('.liquid-glass-overlay-layer')!
      const gl = canvas.getContext('webgl2')!
      if (!gl) throw new Error('the native Liquid WebGL2 pass is required')
      const draw = gl.drawArrays.bind(gl)
      gl.drawArrays = (...args) => {
        draw(...args)
        const panels = Array.from(document.querySelectorAll<HTMLElement>('.item-set-dialog-card > [data-liquid-overlay-panel]'))
        if (panels.length !== 2) return
        const [upper, lower] = panels.map(panel => panel.getBoundingClientRect())
        const ratio = canvas.width / innerWidth
        const samples = [[upper!.x + upper!.width / 2, upper!.y + 3],
          [lower!.x + lower!.width / 2, lower!.y + 3],
          [innerWidth / 2, (upper!.bottom + lower!.top) / 2], [upper!.x, upper!.y], [10, 10]].map(([x, y]) => {
          const rgba = new Uint8Array(4)
          gl.readPixels(Math.floor(x! * ratio), canvas.height - 1 - Math.floor(y! * ratio), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, rgba)
          return Array.from(rgba)
        })
        Object.assign(window, { panoplieLiquidPaint: {
          width: innerWidth, theme: document.documentElement.dataset.theme,
          upper: samples[0], lower: samples[1], gap: samples[2], corner: samples[3], outside: samples[4],
        } })
      }
    })
    for (const theme of ['dark', 'light']) {
      if (theme === 'light') await page.getByRole('button', { name: 'Passer en mode clair' }).click()
      await openSetFromSearch(page, member, set.name)
      const dialog = page.getByRole('dialog', { name: `Panoplie ${set.name}` })
      for (const viewport of viewports) {
        await page.setViewportSize(viewport)
        try { await page.waitForFunction(() => {
          const owner = document.querySelector('.item-set-dialog-card')
          const panels = Array.from(owner?.querySelectorAll<HTMLElement>('[data-liquid-overlay-panel]') || [])
          const paint = (window as unknown as { panoplieLiquidPaint?: { width: number; theme: string; upper: number[]; lower: number[] } }).panoplieLiquidPaint
          return document.fonts.status === 'loaded' && panels.length === 2 && owner?.classList.contains('is-measured')
            && panels.every(panel => Number.parseFloat(getComputedStyle(panel).getPropertyValue(panel.classList.contains('item-set-equipment-envelope') ? '--item-set-equipment-width' : '--item-set-bonus-width')) > 0)
            && panels.every(panel => panel.scrollWidth <= panel.clientWidth)
            && Number.parseFloat(getComputedStyle(owner.querySelector('.item-set-dialog-close')!).height) === Math.round(32 * Math.max(1, innerWidth / 1920))
            && paint?.width === innerWidth && paint.theme === document.documentElement.dataset.theme && paint.upper[3]! > 0 && paint.lower[3]! > 0
        }) } catch (cause) {
          const observed = await page.evaluate(() => ({
            paint: (window as unknown as { panoplieLiquidPaint?: unknown }).panoplieLiquidPaint,
            panels: Array.from(document.querySelectorAll<HTMLElement>('.item-set-dialog-card > [data-liquid-overlay-panel]')).map(panel => ({
              width: panel.clientWidth, scrollWidth: panel.scrollWidth, height: panel.clientHeight,
              style: panel.getAttribute('style'),
            })),
            headerHeight: getComputedStyle(document.querySelector('.item-set-dialog-close')!).height,
          }))
          throw new Error(`Liquid readiness at ${theme} ${viewport.width}: ${JSON.stringify({ observed, errors })}`, { cause })
        }
        const result = await dialog.evaluate(element => {
          const owner = element as HTMLElement
          const panels = Array.from(owner.querySelectorAll<HTMLElement>('[data-liquid-overlay-panel]'))
          const veils = Array.from(document.querySelectorAll<HTMLElement>('.dc-liquid-overlay-depth-veil'))
          return {
            modalCount: document.querySelectorAll('[role="dialog"][aria-modal="true"]').length,
            markedOwner: owner.hasAttribute('data-liquid-overlay-panel'),
            surfaceCount: document.querySelectorAll('[data-liquid-overlay-panel]').length,
            backdropCount: document.querySelectorAll('.item-set-backdrop').length,
            panels: panels.map(panel => {
              const r = panel.getBoundingClientRect(), css = getComputedStyle(panel)
              return { x: r.x, y: r.y, width: r.width, height: r.height, bottom: r.bottom, radius: css.borderTopLeftRadius,
                foregroundFilter: css.backdropFilter, contentWidth: css.getPropertyValue('--item-set-dialog-content-width').trim() }
            }),
            veils: veils.map(veil => { const r = veil.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, radius: getComputedStyle(veil).borderTopLeftRadius } }),
            lowerMode: owner.querySelector('.item-set-bonus-scroll')?.getAttribute('data-visual-cue'),
            lowerTab: owner.querySelector('.item-set-bonus-scroll > .dc-scroll-area__viewport')?.getAttribute('tabindex'),
            upperTab: owner.querySelector('.item-set-dialog-content > .dc-scroll-area__viewport')?.getAttribute('tabindex'),
            paint: (window as unknown as { panoplieLiquidPaint: { upper: number[]; lower: number[]; gap: number[]; corner: number[]; outside: number[] } }).panoplieLiquidPaint,
          }
        })
        assert.equal(result.modalCount, 1)
        assert.equal(result.markedOwner, false, 'the neutral owner must not create a residual third lens')
        assert.equal(result.surfaceCount, 2)
        assert.equal(result.backdropCount, 1)
        assert.equal(result.veils.length, 2)
        assert.equal(result.lowerMode, 'rail')
        assert.equal(result.lowerTab, '0', 'passive long Bonus content has an actual keyboard scroll target')
        assert.equal(result.upperTab, '-1', 'selector cards retain their direct Tab path')
        assert.equal(result.panels[1]!.contentWidth, '', 'Bonus does not inherit the equipment content-width contract')
        for (const [index, panel] of result.panels.entries()) {
          assert.equal(panel.radius, '18px')
          assert.equal(panel.foregroundFilter, 'none')
          assert.ok(panel.x >= 0 && panel.x + panel.width <= viewport.width && panel.y >= 0 && panel.bottom <= viewport.height)
          assert.ok(Math.abs(panel.x + panel.width / 2 - viewport.width / 2) < .01, 'both rectangles have the viewport horizontal axis')
          assert.equal(Number.isInteger(panel.x), true)
          assert.equal(Number.isInteger(panel.width), true)
          const veil = result.veils[index]!
          assert.deepEqual([veil.x, veil.y, veil.width, veil.height, veil.radius], [panel.x, panel.y, panel.width, panel.height, panel.radius])
        }
        assert.ok(result.paint.upper[3]! > 0 && result.paint.lower[3]! > 0, 'the real shared renderer paints both lenses')
        assert.deepEqual(result.paint.gap, [0, 0, 0, 0])
        assert.deepEqual(result.paint.corner, [0, 0, 0, 0])
        assert.deepEqual(result.paint.outside, [0, 0, 0, 0])
      }
      const lower = dialog.locator('.item-set-bonus-envelope')
      const upper = dialog.locator('.item-set-equipment-envelope')
      const before = await lower.boundingBox()
      const original = await upper.getAttribute('style')
      const upperWidth = (await upper.boundingBox())!.width
      await upper.evaluate((panel, width) => (panel as HTMLElement).style.width = `${width + 100}px`, upperWidth)
      assert.ok((await upper.boundingBox())!.width > upperWidth, 'the test changes the physical Upper rectangle')
      assert.equal((await lower.boundingBox())!.width, before!.width, 'changing Upper width does not resize Lower')
      await upper.evaluate((panel, style) => panel.setAttribute('style', style!), original)
      await dialog.getByRole('button', { name: 'Fermer la panoplie' }).focus()
      let visitedBonus = false
      for (let i = 0; i < 11; i++) {
        await page.keyboard.press('Tab')
        assert.equal(await dialog.evaluate(owner => owner.contains(document.activeElement)), true)
        visitedBonus ||= await dialog.locator('.item-set-bonus-scroll > .dc-scroll-area__viewport').evaluate(viewport => viewport === document.activeElement)
      }
      assert.equal(visitedBonus, true)
      await page.keyboard.press('Shift+Tab')
      assert.equal(await dialog.evaluate(owner => owner.contains(document.activeElement)), true)
      await lower.evaluate(panel => (panel as HTMLElement).style.height = '120px')
      const bonusViewport = dialog.locator('.item-set-bonus-scroll > .dc-scroll-area__viewport')
      await bonusViewport.focus()
      await page.keyboard.press('PageDown')
      await page.waitForFunction(() => document.querySelector('.item-set-bonus-scroll > .dc-scroll-area__viewport')!.scrollTop > 0)
      const scrolled = await lower.boundingBox()
      const scrollTop = await bonusViewport.evaluate(viewport => viewport.scrollTop)
      assert.ok(scrollTop > 0)
      await page.keyboard.press('Home')
      await page.waitForFunction(() => document.querySelector('.item-set-bonus-scroll > .dc-scroll-area__viewport')!.scrollTop === 0)
      assert.deepEqual(await lower.boundingBox(), scrolled, 'scroll moves content, never its Liquid envelope')
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      assert.equal(await page.locator('.build-search-row input').evaluate(input => input === document.activeElement), true)
      await openSetFromSearch(page, member, set.name)
      await page.getByRole('button', { name: 'Fermer la panoplie' }).click()
      await page.locator('.item-set-dialog').waitFor({ state: 'hidden' })
      await openSetFromSearch(page, member, set.name)
      await page.mouse.click(2, 2)
      await page.locator('.item-set-dialog').waitFor({ state: 'hidden' })
      await page.waitForFunction(() => document.querySelectorAll('.dc-liquid-overlay-depth-veil').length === 0)
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser?.close()
    await server.close()
  }
})

test('Panoplie foundation corrections follow shared authorities and quantize selector/title border boxes', async (t) => {
  const server = await createServer({ configFile: resolve(root, 'vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port: 0, strictPort: false } })
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  try {
    await server.listen()
    const address = server.httpServer?.address()
    assert.ok(address && typeof address !== 'string')
    const baseUrl = `http://127.0.0.1:${address.port}`
    const catalog = await (await fetch(`${baseUrl}/__dofus-companion/catalog.json`)).json() as CatalogData
    const set = Object.values(catalog.itemSets).find(set => normalizeText(set.name) === normalizeText('Panoplie du Bouftou'))!
    const member = set.item_ids.map(id => catalog.items[String(id)]).find(Boolean)!
    assert.ok(set && member)
    browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-skia-graphite'] })
    const context = await browser.newContext({ viewport: viewports[0] })
    await context.addInitScript(state => {
      localStorage.setItem('buildplanner-state', JSON.stringify(state))
      localStorage.setItem('buildplanner-theme', 'dark')
    }, createEmptyBuildState())
    const page = await context.newPage()
    await page.goto(baseUrl)
    await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })
    const cdp = await context.newCDPSession(page)
    await cdp.send('DOM.enable')
    await cdp.send('CSS.enable')
    // tsx preserves names of helpers inside serialized evaluate callbacks.
    // This is the same browser-only serialization shim as the geometry tests.
    await page.evaluate('window.__name = fn => fn')
    for (const theme of ['dark', 'light']) {
      if (theme === 'light') await page.getByRole('button', { name: 'Passer en mode clair' }).click()
      await openSetFromSearch(page, member, set.name)
      const dialog = page.getByRole('dialog', { name: `Panoplie ${set.name}` })
      for (const viewport of viewports) {
        await page.setViewportSize(viewport)
        await page.evaluate(() => document.fonts.ready)
        await page.waitForFunction(() => {
          const owner = document.querySelector('.item-set-dialog-card')
          const upper = owner?.querySelector<HTMLElement>('.item-set-equipment-envelope')
          const lower = owner?.querySelector<HTMLElement>('.item-set-bonus-envelope')
          return owner?.classList.contains('is-measured') && owner.classList.contains('is-quantized') && upper?.style.getPropertyValue('--item-set-equipment-width')
            && lower?.style.getPropertyValue('--item-set-bonus-width')
            && getComputedStyle(owner.querySelector('.item-set-dialog-title')!).height === `${Math.round(32 * Math.max(1, innerWidth / 1920))}px`
        })
        await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
        const rendered = await dialog.evaluate(owner => {
          const box = (element: Element) => {
            const r = element.getBoundingClientRect()
            return { x: r.x, y: r.y, width: r.width, height: r.height }
          }
          // Resolve public foundations outside the projected/local composition.
          const probe = document.createElement('span')
          probe.style.position = 'absolute'
          probe.style.visibility = 'hidden'
          document.body.append(probe)
          const roleColor = (role: string) => {
            probe.style.color = `var(${role})`
            return getComputedStyle(probe).color
          }
          const principal = roleColor('--dc-gray-245-005'), secondary = roleColor('--dc-gray-165-045')
          probe.remove()
          const referenceGap = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dc-space-content'))
          const title = owner.querySelector('.item-set-dialog-title')!
          const pieces = Array.from(owner.querySelectorAll<HTMLElement>('.item-set-piece-card'))
          const tiers = Array.from(owner.querySelectorAll<HTMLElement>('.item-set-tier'))
          const upperCss = getComputedStyle(owner.querySelector('.item-set-equipment-envelope')!)
          return {
            principal, secondary, referenceGap,
            gap: Number.parseFloat(getComputedStyle(owner.querySelector('.item-set-tier-list')!).columnGap),
            title: box(title),
            pieces: pieces.map(piece => ({ box: box(piece),
              name: getComputedStyle(piece.querySelector('.item-set-piece-copy__name')!).color,
              meta: getComputedStyle(piece.querySelector('.item-set-piece-meta')!).color })),
            tiers: tiers.map(box),
            panels: Array.from(owner.querySelectorAll('[data-liquid-overlay-panel]')).map(box),
            intrinsic: Number.parseFloat(upperCss.getPropertyValue('--item-set-piece-intrinsic-width')),
            track: getComputedStyle(owner.querySelector('.item-set-tier-list')!).getPropertyValue('--item-set-tier-value-track-width').trim(),
            amounts: Array.from(owner.querySelectorAll('.item-set-tier-effect__value')).map(value => value.textContent),
          }
        })
        assert.equal(rendered.referenceGap, 8, 'the shared reference content gap is the authority, not a local --space-8 alias')
        assert.equal(rendered.gap, Math.round(rendered.referenceGap * Math.max(1, viewport.width / 1920)))
        assert.equal(rendered.principal, theme === 'dark' ? 'rgb(245, 245, 245)' : 'rgb(5, 5, 5)')
        assert.equal(rendered.secondary, theme === 'dark' ? 'rgb(165, 165, 165)' : 'rgb(45, 45, 45)')
        for (const piece of rendered.pieces) {
          assert.equal(piece.name, rendered.principal)
          assert.equal(piece.meta, rendered.secondary)
          assert.equal(piece.box.width, Math.ceil(rendered.intrinsic), 'the intrinsic shell is quantized, never stretched into residual space')
        }
        for (const box of [rendered.title, ...rendered.pieces.map(piece => piece.box), ...rendered.panels]) {
          for (const [dimension, value] of Object.entries(box)) assert.equal(Number.isInteger(value), true, `${theme} ${viewport.width} ${dimension}: ${JSON.stringify(box)}`)
          assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= viewport.width && box.y + box.height <= viewport.height)
        }
        assert.equal(rendered.title.x + rendered.title.width / 2, viewport.width / 2)
        for (const panel of rendered.panels) assert.equal(panel.x + panel.width / 2, viewport.width / 2)
        assert.ok(rendered.track.endsWith('px') && Number.parseFloat(rendered.track) > 0)
        assert.equal(rendered.tiers.length, set.effects!.length - 1)
        assert.ok(rendered.amounts.every(amount => !amount?.startsWith('+')))
        for (const box of rendered.tiers) for (const value of Object.values(box)) assert.ok(Number.isInteger(value), `Bonus border box: ${JSON.stringify(box)}`)
        await assertIntegerBonusGeometry(page)
        const { root: dom } = await cdp.send('DOM.getDocument')
        for (const [selector, postScriptName] of [['.item-set-dialog-head h2', 'Roboto-Black'], ['.item-set-piece-copy__name', 'Roboto-Black'], ['.item-set-piece-meta__details', 'Roboto-Medium'], ['.item-set-tier-effect__value', 'Roboto-Bold']]) {
          const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: dom.nodeId, selector })
          const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId })
          assert.ok(fonts.some(font => font.isCustomFont && font.postScriptName === postScriptName && font.glyphCount > 0), `actual loaded glyphs ${postScriptName}: ${selector}; ${JSON.stringify(fonts)}`)
        }
        // Wiring guards: canonical role substitutions must affect these
        // fragments; changing legacy pigments alone must not affect them.
        const wiring = await dialog.evaluate(owner => {
          const upper = owner.querySelector<HTMLElement>('.item-set-equipment-envelope')!
          const list = owner.querySelector<HTMLElement>('.item-set-tier-list')!
          const upperStyle = upper.getAttribute('style'), listStyle = list.getAttribute('style')
          const read = () => ({ name: getComputedStyle(upper.querySelector('.item-set-piece-copy__name')!).color,
            meta: getComputedStyle(upper.querySelector('.item-set-piece-meta')!).color })
          const before = read()
          upper.style.setProperty('--text', 'magenta')
          upper.style.setProperty('--muted', 'lime')
          const legacyChanged = read()
          upper.style.setProperty('--dc-gray-245-005', 'var(--dc-gray-255-000)')
          upper.style.setProperty('--dc-gray-165-045', 'var(--dc-gray-255-000)')
          const sharedChanged = read()
          list.style.setProperty('--dc-space-content', 'var(--dc-space-compact-inset)')
          const gap = getComputedStyle(list).gap
          const alternateGap = getComputedStyle(list).getPropertyValue('--dc-space-compact-inset').trim()
          upper.setAttribute('style', upperStyle!)
          if (listStyle === null) list.removeAttribute('style')
          else list.setAttribute('style', listStyle)
          return { before, legacyChanged, sharedChanged, gap, alternateGap }
        })
        assert.deepEqual(wiring.legacyChanged, wiring.before)
        assert.deepEqual(wiring.sharedChanged, { name: theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)', meta: theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)' })
        assert.equal(wiring.gap, wiring.alternateGap)
      }
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      assert.equal(await page.locator('.build-search-row input').evaluate(input => document.activeElement === input), true)
    }
    // A large-value set also exercises proportional flex shrink and odd total
    // heights: checking only Bouftou would miss fractional vertical origins.
    const atypicalSet = Object.values(catalog.itemSets).find(set => normalizeText(set.name) === normalizeText('Panoplie Ankarton'))!
    const atypicalMember = atypicalSet.item_ids.map(id => catalog.items[String(id)]).find(Boolean)!
    assert.ok(atypicalSet && atypicalMember)
    for (const theme of ['dark', 'light']) {
      await page.evaluate(theme => { document.documentElement.dataset.theme = theme }, theme)
      await openSetFromSearch(page, atypicalMember, atypicalSet.name)
      const dialog = page.getByRole('dialog', { name: `Panoplie ${atypicalSet.name}` })
      for (const viewport of viewports) {
        await page.setViewportSize(viewport)
        await page.evaluate(() => document.fonts.ready)
        await page.waitForFunction(() => document.querySelector('.item-set-dialog-card')?.classList.contains('is-quantized')
          && getComputedStyle(document.querySelector('.item-set-dialog-title')!).height === `${Math.round(32 * Math.max(1, innerWidth / 1920))}px`)
        const boxes = await dialog.evaluate(owner => Array.from(owner.querySelectorAll('.item-set-dialog-title, .item-set-piece-card, .item-set-tier, [data-liquid-overlay-panel]')).map(element => {
          const r = element.getBoundingClientRect()
          return { selector: element.className, x: r.x, y: r.y, width: r.width, height: r.height }
        }))
        for (const box of boxes) for (const dimension of ['x', 'y', 'width', 'height'] as const) {
          assert.equal(Number.isInteger(box[dimension]), true, `${atypicalSet.name} ${theme} ${viewport.width} ${dimension}: ${JSON.stringify(box)}`)
        }
      }
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
    }
  } finally {
    await browser?.close()
    await server.close()
  }
})

test('Panoplie snaps title origin for either title/host parity without resizing or moving adjacent surfaces', async () => {
  const server = await createServer({ configFile: resolve(root, 'vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port: 0, strictPort: false } })
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  try {
    await server.listen()
    const address = server.httpServer?.address()
    assert.ok(address && typeof address !== 'string')
    const baseUrl = `http://127.0.0.1:${address.port}`
    const catalog = await (await fetch(`${baseUrl}/__dofus-companion/catalog.json`)).json() as CatalogData
    const set = Object.values(catalog.itemSets).find(set => normalizeText(set.name) === normalizeText('Panoplie du Bouftou'))!
    const member = set.item_ids.map(id => catalog.items[String(id)]).find(Boolean)!
    assert.ok(set && member)
    browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-skia-graphite'] })
    const context = await browser.newContext({ viewport: viewports[0], deviceScaleFactor: 1 })
    await context.addInitScript(state => {
      localStorage.setItem('buildplanner-state', JSON.stringify(state))
      localStorage.setItem('buildplanner-theme', 'dark')
    }, createEmptyBuildState())
    const page = await context.newPage()
    await page.goto(baseUrl)
    await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })
    await page.evaluate('window.__name = fn => fn')
    const cdp = await context.newCDPSession(page)
    await cdp.send('DOM.enable')
    await cdp.send('CSS.enable')
    const sizes = [
      { width: 1920, height: 1080 }, { width: 1921, height: 1080 }, { width: 1920, height: 1080 },
      { width: 2560, height: 1440 }, { width: 2561, height: 1440 }, { width: 2560, height: 1440 },
      { width: 3840, height: 2160 }, { width: 1280, height: 720 },
      { width: 1024, height: 768 }, { width: 1025, height: 768 }, { width: 1024, height: 768 },
    ]
    for (const theme of ['dark', 'light']) {
      await page.evaluate(theme => { document.documentElement.dataset.theme = theme }, theme)
      await openSetFromSearch(page, member, set.name)
      const dialog = page.getByRole('dialog', { name: `Panoplie ${set.name}` })
      // Production intrinsic capsules are even. The browser-only odd fixture
      // exercises the same snapping with the opposite parity, using real text
      // and fonts, not a second centering algorithm or a production override.
      for (const oddTitleFixture of [false, true]) {
        await dialog.locator('.item-set-dialog-title').evaluate((title, odd) => {
          if (odd) (title as HTMLElement).style.width = 'calc-size(max-content, round(up, size, 2px) + 1px)'
          else (title as HTMLElement).style.removeProperty('width')
        }, oddTitleFixture)
        const revisited = new Map<number, unknown>()
        for (const viewport of sizes) {
          await page.setViewportSize(viewport)
          await page.evaluate(() => document.fonts.ready)
          await page.waitForFunction(() => {
            const owner = document.querySelector('.item-set-dialog-card')
            const title = owner?.querySelector<HTMLElement>('.item-set-dialog-title')
            if (!title || !owner?.classList.contains('is-quantized')) return false
            const idealX = (innerWidth - title.getBoundingClientRect().width) / 2
            return getComputedStyle(title).height === `${Math.round(32 * Math.max(1, innerWidth / 1920))}px`
              && Number.parseFloat(getComputedStyle(title).insetInlineStart) === Math.floor(idealX) - idealX
          })
          await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
          const measured = await dialog.evaluate(owner => {
            const box = (element: Element) => {
              const { x, y, width, height } = element.getBoundingClientRect()
              return { x, y, width, height }
            }
            const title = owner.querySelector<HTMLElement>('.item-set-dialog-title')!
            const heading = title.querySelector<HTMLElement>('h2')!
            const others = () => Array.from(owner.querySelectorAll('.item-set-dialog-controls button, [data-liquid-overlay-panel], .item-set-piece-card, .item-set-tier')).map(box)
            const actual = { title: box(title), others: others() }
            const oldStyle = title.getAttribute('style')
            title.style.insetInlineStart = '0px'
            const unsnapped = { title: box(title), others: others() }
            if (oldStyle === null) title.removeAttribute('style')
            else title.setAttribute('style', oldStyle)
            return { actual, unsnapped, dpr: devicePixelRatio, textFits: heading.scrollWidth <= heading.clientWidth,
              radius: getComputedStyle(title).borderRadius, font: getComputedStyle(heading).fontFamily }
          })
          const { actual, unsnapped } = measured
          const message = `${theme} ${viewport.width} oddTitle=${oddTitleFixture}`
          assert.equal(measured.dpr, 1)
          assert.equal(actual.title.width % 2, oddTitleFixture ? 1 : 0, message)
          for (const box of [actual.title, ...actual.others]) {
            for (const value of Object.values(box)) assert.ok(Number.isInteger(value), `${message}: ${JSON.stringify(box)}`)
            assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= viewport.width && box.y + box.height <= viewport.height, message)
          }
          const idealX = (viewport.width - actual.title.width) / 2
          assert.equal(actual.title.x, Math.floor(idealX), message)
          assert.ok(Math.abs(actual.title.x + actual.title.width / 2 - viewport.width / 2) <= 0.5, message)
          assert.deepEqual({ y: actual.title.y, width: actual.title.width, height: actual.title.height },
            { y: unsnapped.title.y, width: unsnapped.title.width, height: unsnapped.title.height }, message)
          assert.deepEqual(actual.others, unsnapped.others, `${message}: snapping cannot move buttons, lenses, selector or Bonus cards`)
          assert.equal(measured.textFits, true, message)
          assert.equal(measured.radius, '10px', message)
          assert.ok(measured.font.includes('Roboto'), message)
          if (revisited.has(viewport.width)) assert.deepEqual(actual, revisited.get(viewport.width), `${message}: even → odd → even must not accumulate a correction`)
          revisited.set(viewport.width, actual)
          await assertIntegerBonusGeometry(page)
        }
      }
      const { root: dom } = await cdp.send('DOM.getDocument')
      const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: dom.nodeId, selector: '.item-set-dialog-head h2' })
      const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId })
      assert.ok(fonts.some(font => font.isCustomFont && font.postScriptName === 'Roboto-Black' && font.glyphCount > 0), JSON.stringify(fonts))
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
    }
  } finally {
    await browser?.close()
    await server.close()
  }
})
