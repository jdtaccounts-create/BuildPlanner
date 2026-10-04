import assert from 'node:assert/strict'
import test from 'node:test'
import { chromium, type Locator, type Page } from 'playwright-core'
import { createServer } from 'vite'
import { resolve } from 'node:path'
import { createEquipmentSearchIndex, searchEquipment } from '../src/domain/build'
import { normalizeText } from '../src/domain/catalog'
import { parseItemSearchQuery } from '../src/domain/itemSearchQuery'
import { characteristicLabel } from '../src/domain/characteristicLabels'
import { characteristicSearchAliases } from '../src/domain/characteristicSearchAliases'
import type { CatalogData, Characteristic, ItemEffect } from '../src/domain/types'

const root = resolve(import.meta.dirname, '..')

async function waitForSearchClosed(page: Page): Promise<void> {
  await page.waitForFunction(() => !document.querySelector('.search-choice-workspace'))
}

async function assertCanonicalSearchFocus(page: Page, control: Locator, label: string): Promise<void> {
  await control.scrollIntoViewIfNeeded()
  const before = await control.boundingBox()
  await control.focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Shift+Tab')
  const result = await control.evaluate(element => {
    const style = getComputedStyle(element)
    const bounds = element.getBoundingClientRect()
    const clippedBy: string[] = []
    for (let ancestor = element.parentElement; ancestor; ancestor = ancestor.parentElement) {
      const ancestorStyle = getComputedStyle(ancestor)
      const rect = ancestor.getBoundingClientRect()
      if (['hidden', 'clip', 'auto', 'scroll'].includes(ancestorStyle.overflowX)
        && (bounds.left - 2 < rect.left - 1 || bounds.right + 2 > rect.right + 1)) clippedBy.push(`${ancestor.className}:x`)
      if (['hidden', 'clip', 'auto', 'scroll'].includes(ancestorStyle.overflowY)
        && (bounds.top - 2 < rect.top - 1 || bounds.bottom + 2 > rect.bottom + 1)) clippedBy.push(`${ancestor.className}:y`)
    }
    return {
      focused: document.activeElement === element,
      focusVisible: element.matches(':focus-visible'),
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      outlineOffset: style.outlineOffset,
      outlineColor: style.outlineColor,
      focusColor: style.getPropertyValue('--dc-gray-255-000').trim(),
      clippedBy,
    }
  })
  assert.equal(result.focused, true, `${label}: keyboard focus lands on control`)
  assert.equal(result.focusVisible, true, `${label}: focus-visible is active`)
  assert.equal(result.outlineStyle, 'solid', `${label}: no native/dark auto outline`)
  assert.equal(result.outlineWidth, '1px', `${label}: canonical focus rim`)
  assert.equal(result.outlineOffset, '1px', `${label}: canonical external offset`)
  assert.deepEqual(result.outlineColor.match(/\d+/g), result.focusColor.match(/\d+/g), `${label}: canonical Focus pigment`)
  assert.deepEqual(result.clippedBy, [], `${label}: complete outline fits every clipping ancestor`)
  assert.deepEqual(await control.boundingBox(), before, `${label}: no focus-induced geometry movement`)
}

function currentSearchTagIndex(
  characteristics: Characteristic[],
  searchIndex: ReturnType<typeof createEquipmentSearchIndex>,
): Map<string, Set<number>> {
  const byId = new Map(characteristics.map(characteristic => [characteristic.id, characteristic]))
  const result = new Map<string, Set<number>>()
  const add = (label: string, itemId: number) => {
    const normalized = normalizeText(label)
    if (!normalized) return
    const terms = new Set([normalized])
    normalized.split(' ').forEach(term => {
      if (term.length >= 3 || ['pa', 'pm', 'po', 'pv'].includes(term)) terms.add(term)
    })
    terms.forEach(term => {
      const ids = result.get(term)
      if (ids) ids.add(itemId)
      else result.set(term, new Set([itemId]))
    })
  }
  const effectValue = (effect: ItemEffect) => effect.to === 0 ? effect.from : Math.max(effect.from, effect.to)

  for (const { item } of searchIndex.rows) {
    for (const effect of item.effects || []) {
      if ([722, 812].includes(effect.effectId)) continue
      if (!(effect.effectId === 795 || (Number.isFinite(effect.characteristic) && effect.characteristic > 0 && effectValue(effect) !== 0))) continue
      const characteristic = byId.get(effect.characteristic)
      add(effect.effectId === 795
        ? 'Arme de chasse'
        : characteristic
          ? characteristicLabel(characteristic.keyword, characteristic.name)
          : `Stat ${effect.characteristic}`, item.id)
      if (characteristic) {
        add(characteristic.name, item.id)
        characteristicSearchAliases(characteristic.keyword).forEach(alias => add(alias, item.id))
      }
    }
  }
  return result
}

test('real Search DOM recovers from delayed data, tooltip Escape exit, restores focus and labels clear in French', { timeout: 90_000 }, async () => {
  const server = await createServer({
    configFile: resolve(root, 'vite.config.ts'),
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 0, strictPort: false },
  })
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  let releaseCharacteristics: (() => void) | undefined
  try {
    await server.listen()
    const address = server.httpServer?.address()
    assert.ok(address && typeof address !== 'string')
    browser = await chromium.launch({ channel: 'msedge', headless: true })
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
    const page = await context.newPage()
    const pageErrors: string[] = []
    page.on('pageerror', error => pageErrors.push(error.message))

    let characteristicsRequestStarted!: () => void
    const characteristicsStarted = new Promise<void>(resolveRequest => { characteristicsRequestStarted = resolveRequest })
    await page.route('**/__dofus-companion/characteristics.json', async route => {
      const response = await route.fetch()
      characteristicsRequestStarted()
      await new Promise<void>(resolveRelease => { releaseCharacteristics = resolveRelease })
      await route.fulfill({ response })
    })

    await page.goto(`http://127.0.0.1:${address.port}/`)
    const input = page.locator('.build-search-row input[placeholder="Rechercher un équipement..."]')
    await input.waitFor({ state: 'visible' })
    await characteristicsStarted

    // Search deliberately opens while its separately loaded characteristic
    // inventory is pending and the app's initial data set is not yet complete.
    await input.fill('Panoplie du Blanc Pa Wabbit')
    await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
    await page.waitForTimeout(100)
    assert.equal(pageErrors.some(message => message.includes('missing quick filter')), false, pageErrors.join('\n'))
    assert.equal(await input.inputValue(), 'Panoplie du Blanc Pa Wabbit')

    releaseCharacteristics?.()
    releaseCharacteristics = undefined
    await page.waitForFunction(() => document.querySelectorAll('.search-choice-workspace .characteristic-field-button').length === 52)
    assert.equal(await input.inputValue(), 'Panoplie du Blanc Pa Wabbit', 'the early query survives data readiness')
    assert.deepEqual(pageErrors.filter(message => message.includes('missing quick filter')), [])

    const typeFocus = page.locator('.search-choice-workspace .search-quick-type[data-availability="available"]').first()
    const characteristicFocus = page.locator('.search-choice-workspace .characteristic-field-button').first()
    for (const theme of ['dark', 'light']) {
      await page.evaluate(value => { document.documentElement.dataset.theme = value }, theme)
      for (const state of ['neutral', 'included', 'excluded']) {
        await typeFocus.waitFor({ state: 'visible' })
        assert.equal(await typeFocus.getAttribute('data-filter-state'), state)
        await assertCanonicalSearchFocus(page, typeFocus, `global category ${theme}/${state}`)
        if (state !== 'excluded') await typeFocus.click()
      }
      await assertCanonicalSearchFocus(page, characteristicFocus, `characteristic filter ${theme}`)
      await assertCanonicalSearchFocus(page, page.locator('.search-choice-workspace .characteristic-field-button').last(), `last characteristic filter ${theme}`)
      await typeFocus.click() // excluded -> neutral before the next theme
    }
    await input.focus()

    // Escape suppression is cleared by the real document pointerout listener,
    // even though Escape has already cleared the visible tooltip target.
    const typeControl = page.locator('.search-choice-workspace .search-quick-type').first()
    await typeControl.hover()
    const tooltip = page.getByRole('tooltip')
    await tooltip.waitFor({ state: 'visible' })
    await page.keyboard.press('Escape')
    await tooltip.waitFor({ state: 'hidden' })
    await page.mouse.move(15, 15)
    await page.waitForTimeout(180)
    await typeControl.hover()
    await tooltip.waitFor({ state: 'visible' })

    // Crossing from the trigger onto the passive tooltip surface keeps it open;
    // leaving both sides closes it.
    const tooltipBox = await tooltip.boundingBox()
    assert.ok(tooltipBox)
    await page.mouse.move(tooltipBox.x + tooltipBox.width / 2, tooltipBox.y + tooltipBox.height / 2)
    await page.waitForTimeout(180)
    assert.equal(await tooltip.isVisible(), true)
    await page.mouse.move(15, 15)
    await tooltip.waitFor({ state: 'hidden' })

    // Global keyboard close returns focus to the query control without reopening Search.
    await input.focus()
    await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
    const close = page.getByRole('button', { name: 'Fermer la recherche' })
    await close.focus()
    await page.keyboard.press('Enter')
    await waitForSearchClosed(page)
    assert.equal(await input.evaluate(element => document.activeElement === element), true)
    await input.click()
    await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
    await page.getByRole('button', { name: 'Fermer la recherche' }).click()
    await waitForSearchClosed(page)
    assert.equal(await input.evaluate(element => document.activeElement === element), true)
    await page.locator('.build-search-row .q-field__control').click({ position: { x: 2, y: 16 } })
    await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
    await page.mouse.move(5, 5)
    if (await tooltip.isVisible()) {
      await page.keyboard.press('Escape')
      await tooltip.waitFor({ state: 'hidden' })
      assert.equal(await page.locator('.search-choice-workspace').isVisible(), true, 'tooltip Escape does not close Search')
    }
    await page.keyboard.press('Escape')
    await waitForSearchClosed(page)
    await input.click()
    await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
    await page.getByRole('button', { name: 'Fermer la recherche' }).click()
    await waitForSearchClosed(page)

    // Slot keyboard close returns to the exact slot button that opened the picker.
    const amuletSlot = page.locator('[data-search-slot-key="amulet"]')
    await amuletSlot.press('Enter')
    await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
    for (const theme of ['dark', 'light']) {
      await page.evaluate(value => { document.documentElement.dataset.theme = value }, theme)
      await assertCanonicalSearchFocus(page, page.locator('.search-choice-workspace .search-quick-type[data-availability="available"]').first(), `slot compatible ${theme}`)
      const unavailable = page.locator('.search-choice-workspace .search-quick-type[data-availability="unavailable"]').first()
      assert.equal(await unavailable.getAttribute('aria-disabled'), 'true')
      assert.match(await unavailable.getAttribute('aria-label') || '', /indisponible|incompatible|seulement|pour/i)
      await assertCanonicalSearchFocus(page, unavailable, `slot unavailable ${theme}`)
    }
    await page.getByRole('button', { name: 'Fermer la recherche' }).press('Enter')
    await waitForSearchClosed(page)
    assert.equal(await amuletSlot.evaluate(element => document.activeElement === element), true)

    // Pointer-originated slot use still closes normally and restores its opener.
    await amuletSlot.click()
    await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
    await page.getByRole('button', { name: 'Fermer la recherche' }).click()
    await waitForSearchClosed(page)
    assert.equal(await amuletSlot.evaluate(element => document.activeElement === element), true)
    await input.click()
    await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
    assert.equal(await input.getAttribute('placeholder'), 'Rechercher un équipement...', 'clicking the persistent field after slot close opens global Search, not a stale slot')
    await page.getByRole('button', { name: 'Fermer la recherche' }).click()
    await waitForSearchClosed(page)

    // Quasar's real clear action uses its language pack for its accessible name.
    await input.focus()
    await input.fill('effacer ce texte')
    const clear = page.locator('.build-search-row .q-field__focusable-action')
    await clear.waitFor({ state: 'visible' })
    assert.equal(await clear.getAttribute('aria-label'), 'Effacer')
    const fieldBoundsBefore = await page.locator('.build-search-row .q-field').boundingBox()
    await clear.focus()
    await page.keyboard.press('Space')
    await page.waitForFunction(() => document.querySelector<HTMLInputElement>('.build-search-row input')?.value === '')
    const fieldBoundsAfter = await page.locator('.build-search-row .q-field').boundingBox()
    assert.deepEqual(fieldBoundsAfter, fieldBoundsBefore, 'keyboard clear leaves field geometry unchanged')
    await input.fill('clic clear')
    await page.locator('.build-search-row .q-field__focusable-action').click()
    assert.equal(await input.inputValue(), '', 'pointer clear still works')

    assert.deepEqual(pageErrors.filter(message => /uncaught|missing quick filter/i.test(message)), [])
    await context.close()
  } finally {
    releaseCharacteristics?.()
    await browser?.close()
    await server.close()
  }
})

test('weapon information tooltip is pointer reachable without changing Search card actions', { timeout: 90_000 }, async () => {
  const server = await createServer({
    configFile: resolve(root, 'vite.config.ts'),
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 0, strictPort: false },
  })
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  try {
    await server.listen()
    const address = server.httpServer?.address()
    assert.ok(address && typeof address !== 'string')
    browser = await chromium.launch({ channel: 'msedge', headless: true })

    for (const theme of ['dark', 'light']) {
      const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
      await context.addInitScript(value => localStorage.setItem('buildplanner-theme', value), theme)
      const page = await context.newPage()
      const pageErrors: string[] = []
      page.on('pageerror', error => pageErrors.push(error.message))
      await page.goto(`http://127.0.0.1:${address.port}/`)

      const input = page.locator('.build-search-row input[placeholder="Rechercher un équipement..."]')
      await input.waitFor({ state: 'visible' })
      await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })
      await input.fill('Bâton du Grand Pa Wabbit')
      const card = page.locator('.search-rich-card').filter({ has: page.getByRole('heading', { name: 'Bâton du Grand Pa Wabbit' }) })
      await card.waitFor({ state: 'visible' })
      const information = card.locator('.search-rich-card__information[data-info-id="cost"]')
      await information.waitFor({ state: 'visible' })

      const before = await information.boundingBox()
      assert.ok(before)
      const hitTest = await information.evaluate(element => {
        const bounds = element.getBoundingClientRect()
        const hit = document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
        return {
          pointerEvents: getComputedStyle(element).pointerEvents,
          hitIsInformation: hit === element || element.contains(hit),
          hitClass: (hit as HTMLElement | null)?.className,
          tabIndex: (element as HTMLElement).tabIndex,
          tooltipName: element.getAttribute('aria-label'),
        }
      })
      assert.equal(hitTest.pointerEvents, 'auto', `${theme}: weapon-information cell accepts pointer events`)
      assert.equal(hitTest.hitIsInformation, true, `${theme}: real center hit-test reaches the information cell (${String(hitTest.hitClass)})`)
      assert.equal(hitTest.tabIndex, -1, `${theme}: tooltip cell does not add a Tab stop`)
      assert.equal(hitTest.tooltipName, 'Coût : 2 PA')

      await information.hover()
      const tooltip = page.getByRole('tooltip')
      await tooltip.waitFor({ state: 'visible' })
      assert.match(await tooltip.innerText(), /Coût\s*:\s*2 PA/)
      assert.equal(await tooltip.evaluate(element => getComputedStyle(element).borderTopLeftRadius), '10px')
      const tooltipBounds = await tooltip.boundingBox()
      assert.ok(tooltipBounds)
      await page.mouse.move(tooltipBounds.x + tooltipBounds.width / 2, tooltipBounds.y + tooltipBounds.height / 2)
      await page.waitForTimeout(150)
      assert.equal(await tooltip.isVisible(), true, `${theme}: moving onto the passive tooltip keeps it open`)
      await page.mouse.move(15, 15)
      await tooltip.waitFor({ state: 'hidden' })
      const after = await information.boundingBox()
      assert.ok(after)
      assert.deepEqual(after, before, `${theme}: enabling pointer access does not change card geometry`)

      // The opt-in target forwards to the exact existing parent equipment action.
      await information.click()
      await waitForSearchClosed(page)
      const weaponSlot = page.locator('[data-search-slot-key="weapon"]')
      await page.waitForFunction(() => document.querySelector('[data-search-slot-key="weapon"]')?.getAttribute('aria-label')?.includes('Bâton du Grand Pa Wabbit'))
      assert.match(await weaponSlot.getAttribute('aria-label') || '', /Bâton du Grand Pa Wabbit/)
      assert.equal(await page.locator('[data-search-slot-key][aria-label*="Bâton du Grand Pa Wabbit"]').count(), 1)

      // The ordinary full-card action still equips through its original button.
      await input.fill('Anneau de Chance')
      const ringCard = page.locator('.search-rich-card').filter({ has: page.getByRole('heading', { name: 'Anneau de Chance' }) })
      await ringCard.waitFor({ state: 'visible' })
      await ringCard.locator('button.search-rich-card__equip').click()
      await waitForSearchClosed(page)
      await page.waitForFunction(() => document.querySelector('[data-search-slot-key="ring1"]')?.getAttribute('aria-label')?.includes('Anneau de Chance')
        || document.querySelector('[data-search-slot-key="ring2"]')?.getAttribute('aria-label')?.includes('Anneau de Chance'))

      // Existing set action remains an independent control and keeps its route.
      await input.fill('Coiffe Ondamentale')
      const classCard = page.locator('.search-rich-card').filter({ has: page.getByRole('heading', { name: 'Coiffe Ondamentale' }) })
      await classCard.waitFor({ state: 'visible' })
      const setAction = classCard.locator('.search-rich-card__set')
      assert.equal(await setAction.count(), 1)
      assert.equal(await setAction.evaluate(element => getComputedStyle(element).pointerEvents), 'auto')
      const setBounds = await setAction.boundingBox()
      assert.ok(setBounds)
      const setHit = await setAction.evaluate(element => {
        const bounds = element.getBoundingClientRect()
        const hit = document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
        return hit === element || element.contains(hit)
      })
      assert.equal(setHit, true, `${theme}: the existing set action remains an independent pointer target`)
      await setAction.click()
      await page.getByRole('dialog', { name: /^Panoplie / }).waitFor({ state: 'visible' })
      await page.getByRole('button', { name: 'Fermer la panoplie' }).click()

      // Existing spell-modifier simple tooltip is still independently usable.
      await input.fill('Coiffe Ondamentale')
      await classCard.waitFor({ state: 'visible' })
      const spellIcon = classCard.locator('.item-spell-modifier__spell-icon').first()
      await spellIcon.waitFor({ state: 'visible' })
      await spellIcon.hover()
      await tooltip.waitFor({ state: 'visible' })
      assert.match(await tooltip.innerText(), /Tison/)
      assert.equal(await tooltip.evaluate(element => getComputedStyle(element).borderTopLeftRadius), '10px')

      assert.deepEqual(pageErrors, [], `${theme}: no JavaScript errors`)
      await context.close()
    }
  } finally {
    await browser?.close()
    await server.close()
  }
})

test('comma-segment grammar preserves real-corpus exact names and renders Search intent', { timeout: 180_000 }, async () => {
  const server = await createServer({
    configFile: resolve(root, 'vite.config.ts'),
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 0, strictPort: false },
  })
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  try {
    await server.listen()
    const address = server.httpServer?.address()
    assert.ok(address && typeof address !== 'string')
    const baseUrl = `http://127.0.0.1:${address.port}`

    // The checked-in dev endpoint and the rendered app read the same current
    // Search catalog/offer; this corpus check does not freeze its row count.
    const catalogResponse = await fetch(`${baseUrl}/__dofus-companion/catalog.json`)
    assert.equal(catalogResponse.ok, true, 'current shared catalog is available to the dev app')
    const catalog = await catalogResponse.json() as CatalogData
    const characteristicResponse = await fetch(`${baseUrl}/__dofus-companion/characteristics.json`)
    assert.equal(characteristicResponse.ok, true, 'current characteristic catalog is available to the dev app')
    const characteristics = await characteristicResponse.json() as Characteristic[]
    const index = createEquipmentSearchIndex(catalog.items, catalog.itemSets)
    const currentTags = currentSearchTagIndex(characteristics, index)
    assert.ok(currentTags.size > 0)
    assert.equal([...currentTags.keys()].some(tag => tag.includes(',')), false)
    for (const tag of currentTags.keys()) {
      const parsed = parseItemSearchQuery(tag, currentTags, index)
      assert.deepEqual(parsed.tags, [tag], `whole current tag segment: ${tag}`)
      assert.equal(parsed.text, '', `whole current tag segment: ${tag}`)
    }
    const exactPhrases = new Set<string>()
    for (const row of index.rows) {
      exactPhrases.add(row.item.name)
      if (row.setAlias) exactPhrases.add(row.setAlias.normalized)
      if (row.classAlias) exactPhrases.add(row.classAlias.normalized)
    }
    assert.ok(exactPhrases.size > 0)

    for (const phrase of exactPhrases) {
      const parsed = parseItemSearchQuery(phrase, currentTags, index)
      assert.deepEqual(parsed.tags, [], phrase)
      assert.equal(parsed.text, normalizeText(phrase), phrase)
      assert.deepEqual(
        searchEquipment(index, parsed.text, 1000).map(item => item.id),
        searchEquipment(index, phrase, 1000).map(item => item.id),
        phrase,
      )
    }

    browser = await chromium.launch({ channel: 'msedge', headless: true })
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    const pageErrors: string[] = []
    page.on('pageerror', error => pageErrors.push(error.message))
    await page.goto(`${baseUrl}/`)
    const input = page.locator('.build-search-row input[placeholder="Rechercher un équipement..."]')
    await input.waitFor({ state: 'visible' })
    await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })

    const search = async (query: string): Promise<string[]> => {
      await input.fill(query)
      await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
      return page.locator('.search-rich-card h3').allTextContents()
    }
    const hasCard = async (id: number): Promise<boolean> => page.locator(`.search-rich-card[data-search-item-id="${id}"]`).count().then(count => count > 0)

    let names = await search('grand pa wabbit')
    assert.ok(names.includes('Bâton du Grand Pa Wabbit'))

    names = await search('pa')
    assert.ok(names.length > 0, 'standalone PA remains a useful filter')
    assert.equal(await page.locator('.search-rich-card__stat-label').evaluateAll(labels =>
      labels.some(label => (label.textContent || '').trim().toLocaleLowerCase('fr-FR') === 'pa'),
    ), true, 'the real Search result set is filtered by a visible PA effect')
    // The Wabbit weapon is intentionally not required to appear for bare “pa”.

    names = await search('coiffe pa')
    assert.deepEqual(names, [], 'unseparated mixed-looking text stays literal')

    names = await search('coiffe, pa')
    assert.ok(names.length > 0, 'explicit comma syntax combines free text and PA')
    assert.equal(await page.locator('.search-rich-card__stat-label').evaluateAll(labels =>
      labels.some(label => (label.textContent || '').trim().toLocaleLowerCase('fr-FR') === 'pa'),
    ), true)

    names = await search('épée, terre')
    assert.ok(names.length > 0, 'explicit comma syntax combines free text and Terre')

    names = await search('Bâton du Grand Pa Wabbit')
    assert.ok(names.includes('Bâton du Grand Pa Wabbit'))

    names = await search('Panoplie du Blanc Pa Wabbit')
    assert.deepEqual(
      (await page.locator('.search-rich-card').evaluateAll(cards => cards.map(card => Number(card.getAttribute('data-search-item-id'))))).sort((a, b) => a - b),
      [14494, 14495, 14496],
      'exact set alias still returns the three eligible Wabbit members only',
    )

    names = await search('Arc dit Kéha, version standard')
    assert.ok(names.includes('Arc dit Kéha, version standard'))
    assert.equal(await hasCard(1116), true)
    names = await search("Bâton de Dina, dit 'le Mythe'")
    assert.ok(names.includes("Bâton de Dina, dit 'le Mythe'"))
    assert.equal(await hasCard(1367), true)

    assert.deepEqual(pageErrors, [])
    await page.close()
  } finally {
    await browser?.close()
    await server.close()
  }
})
