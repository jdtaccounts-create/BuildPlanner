import assert from 'node:assert/strict'
import test from 'node:test'
import { chromium, type Browser, type Page } from 'playwright-core'
import { createServer } from 'vite'
import { resolve } from 'node:path'
import { BUILD_SLOTS, createEmptyBuildState, createEquipmentSearchIndex, searchEquipment } from '../src/domain/build'
import type { BuildState, CatalogData, CatalogItem } from '../src/domain/types'
import { normalizeText } from '../src/domain/catalog'
import { QUICK_TYPE_FILTER_ORDER } from '../src/compositions/searchQuickFilters'

const root = resolve(import.meta.dirname, '..')

function firstCompatible(index: ReturnType<typeof createEquipmentSearchIndex>, slotKey: string, excluded = new Set<number>()): CatalogItem {
  const slot = BUILD_SLOTS.find((candidate) => candidate.key === slotKey)
  assert.ok(slot, `known slot ${slotKey}`)
  const item = index.rows
    .map((row) => row.item)
    .filter((candidate) => !excluded.has(candidate.id) && slot.accepts(candidate))
    .sort((left, right) => left.name.localeCompare(right.name, 'fr'))[0]
  assert.ok(item, `current offer contains a candidate for ${slotKey}`)
  return item
}

function stateWithSlots(slots: BuildState['slots'], itemForgemagie: BuildState['itemForgemagie'] = {}): BuildState {
  return {
    ...createEmptyBuildState(),
    slots: { ...createEmptyBuildState().slots, ...slots },
    itemForgemagie,
    exoticBonuses: { actionPoints: true, movementPoints: false, range: true },
  }
}

async function getCatalog(baseUrl: string): Promise<CatalogData> {
  const response = await fetch(`${baseUrl}/__dofus-companion/catalog.json`)
  assert.equal(response.ok, true, 'the current shared catalog is available to the real app')
  return response.json() as Promise<CatalogData>
}

async function openSearch(page: Page, query: string): Promise<void> {
  const input = page.locator('.build-search-row input[placeholder="Rechercher un équipement..."]')
  await input.waitFor({ state: 'visible' })
  await input.fill(query)
  await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
}

async function launchPage(browser: Browser, baseUrl: string, state: BuildState): Promise<Page> {
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
  await context.addInitScript((initialState) => {
    localStorage.setItem('buildplanner-state', JSON.stringify(initialState))
  }, state)
  const page = await context.newPage()
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(baseUrl)
  await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })
  ;(page as Page & { __replaceErrors?: string[] }).__replaceErrors = errors
  return page
}

async function persistedState(page: Page): Promise<BuildState> {
  await page.waitForTimeout(260)
  return page.evaluate(() => JSON.parse(localStorage.getItem('buildplanner-state') || 'null') as BuildState)
}

function searchTypeKey(item: CatalogItem): string {
  const label = (item.type_name || item.raw_type || 'Type inconnu').replace(/^Certificat de\s+/i, '')
  const normalized = normalizeText(`${item.type_name} ${item.raw_type}`)
  const group = item.raw_type === 'Arme'
    ? 'weapon'
    : /(^| )(dofus|trophee|prysmaradite)( |$)/.test(normalized)
      ? 'dofus'
      : /(familier|montilier|monture|dragodinde|muldo|volkorne)/.test(normalized)
        ? 'companion'
        : 'equipment'
  return `${group}:${normalizeText(label)}`
}

async function openSlotReplace(page: Page, slotKey: string): Promise<void> {
  await page.locator(`[data-search-slot-key="${slotKey}"]`).click()
  await page.getByRole('button', { name: 'Remplacer' }).click()
  await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
}

async function assertSlotCategoryAvailability(page: Page, index: ReturnType<typeof createEquipmentSearchIndex>, slotKey: string): Promise<void> {
  const slot = BUILD_SLOTS.find(candidate => candidate.key === slotKey)
  assert.ok(slot)
  const acceptedTypeKeys = new Set(index.rows.map(row => row.item).filter(slot.accepts).map(searchTypeKey))
  const controls = await page.locator('.search-quick-type').evaluateAll(elements => elements.map(element => ({
    key: element.getAttribute('data-type-key') || '',
    availability: element.getAttribute('data-availability'),
    unavailable: element.getAttribute('aria-disabled') === 'true',
    state: element.getAttribute('data-filter-state'),
    disabled: (element as HTMLButtonElement).disabled,
    accessibleName: element.getAttribute('aria-label') || '',
    iconOpacity: getComputedStyle(element.querySelector('img, .material-icons')!).opacity,
    cursor: getComputedStyle(element).cursor,
  })))
  assert.equal(controls.length, QUICK_TYPE_FILTER_ORDER.length, `${slot.label}: every Search category remains visible`)
  assert.deepEqual(controls.map(control => control.key), [...QUICK_TYPE_FILTER_ORDER], `${slot.label}: certified category order remains unchanged`)
  for (const control of controls) {
    const available = acceptedTypeKeys.has(control.key)
    assert.equal(control.unavailable, !available, `${slot.label}/${control.key}: availability derives from current offered items accepted by the destination`)
    assert.equal(control.availability, available ? 'available' : 'unavailable')
    if (!available) {
      assert.equal(control.disabled, false, `${control.key} remains keyboard reachable for its explanation`)
      assert.equal(control.state, 'neutral', `${control.key} is not visually presented as included/excluded by destination`)
      assert.match(control.accessibleName, new RegExp(`indisponible pour ${slot.label}`))
      assert.ok(Number(control.iconOpacity) < 1, `${control.key} uses the canonical muted visual intensity`)
      assert.equal(control.cursor, 'not-allowed')
    }
  }
}

test('Replace preserves same-ID state, contains dialog focus, cancels safely, applies one destination and keeps Conflicts handoff', { timeout: 240_000 }, async () => {
  const server = await createServer({
    configFile: resolve(root, 'vite.config.ts'),
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 0, strictPort: false },
  })
  let browser: Browser | undefined
  const contexts: Array<Awaited<ReturnType<Browser['newContext']>>> = []
  try {
    await server.listen()
    const address = server.httpServer?.address()
    assert.ok(address && typeof address !== 'string')
    const baseUrl = `http://127.0.0.1:${address.port}`
    const catalog = await getCatalog(baseUrl)
    const index = createEquipmentSearchIndex(catalog.items, catalog.itemSets)
    browser = await chromium.launch({ channel: 'msedge', headless: true })

    const amulets = searchEquipment(index, 'amulette', 1000)
      .filter((item) => BUILD_SLOTS.find((slot) => slot.key === 'amulet')!.accepts(item))
      .slice(0, 2)
    assert.equal(amulets.length, 2, 'two current offer amulets support slot Replace')
    const [equippedAmulet, replacementAmulet] = amulets
    const offeredRings = index.rows.map((row) => row.item)
      .filter((item) => BUILD_SLOTS.find((slot) => slot.key === 'ring1')!.accepts(item))
    const ringOne = offeredRings.find(item => item.item_set_id && catalog.itemSets[String(item.item_set_id)])
    assert.ok(ringOne, 'a current equipped ring exposes SearchRichItemCard panoplie access')
    const ringTwo = offeredRings.find(item => item.id !== ringOne.id && BUILD_SLOTS.find((slot) => slot.key === 'ring2')!.accepts(item))!
    const replacementRing = offeredRings.find(item => item.id !== ringOne.id && item.id !== ringTwo.id)!
    const rings = [ringOne, ringTwo, replacementRing]

    const initial = stateWithSlots(
      { amulet: equippedAmulet.id, ring1: ringOne.id, ring2: ringTwo.id },
      {
        amulet: { 'exo:actionPoints': 1, 'effect:118:0': 7 },
        ring1: { 'exo:movementPoints': 1 },
        ring2: { 'exo:range': 2 },
      },
    )
    const page = await launchPage(browser, baseUrl, initial)
    const context = page.context()
    contexts.push(context)
    const slot = page.locator('[data-search-slot-key="amulet"]')
    await slot.click()
    await page.getByRole('button', { name: 'Remplacer' }).click()
    await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
    const searchInput = page.locator('.search-choice-input-host input')
    await searchInput.fill(equippedAmulet.name)
    await page.waitForTimeout(120)
    assert.equal(await page.locator(`.search-rich-card[data-search-item-id="${equippedAmulet.id}"]`).count(), 0,
      'the current item is not offered as its own replacement in the known destination context')

    await searchInput.fill(replacementAmulet.name)
    const replacementCard = page.locator(`.search-rich-card[data-search-item-id="${replacementAmulet.id}"]`)
    await replacementCard.waitFor({ state: 'visible' })
    await replacementCard.locator('button.search-rich-card__equip').click({ position: { x: 12, y: 12 } })
    await page.locator('.search-choice-workspace').waitFor({ state: 'hidden' })
    await page.waitForFunction((id) => document.querySelector('[data-search-slot-key="amulet"]')?.getAttribute('aria-label')?.includes(String(id)), replacementAmulet.name)
    const afterSlotReplace = await persistedState(page)
    assert.equal(afterSlotReplace.slots.amulet, replacementAmulet.id)
    assert.equal(afterSlotReplace.slots.ring1, ringOne.id)
    assert.equal(afterSlotReplace.slots.ring2, ringTwo.id)
    assert.deepEqual(afterSlotReplace.itemForgemagie?.amulet, {}, 'a different item clears only destination FM')
    assert.deepEqual(afterSlotReplace.itemForgemagie?.ring1, initial.itemForgemagie?.ring1)
    assert.deepEqual(afterSlotReplace.itemForgemagie?.ring2, initial.itemForgemagie?.ring2)
    assert.deepEqual(afterSlotReplace.exoticBonuses, initial.exoticBonuses)

    // Global Search still offers an equipped item; only a concrete Replace
    // destination suppresses its own current item.
    await openSearch(page, ringOne.name_norm || ringOne.name)
    assert.equal(await page.locator(`.search-rich-card[data-search-item-id="${ringOne.id}"]`).count(), 1)

    const equipAction = page.locator(`.search-rich-card[data-search-item-id="${replacementRing.id}"] button.search-rich-card__equip`)
    await openSearch(page, replacementRing.name_norm || replacementRing.name)
    await equipAction.waitFor({ state: 'visible', timeout: 5000 }).catch(async () => {
      const diagnostic = {
        target: { id: replacementRing.id, name: replacementRing.name },
        input: await page.locator('.build-search-row input').inputValue().catch(() => null),
        cards: await page.locator('.search-rich-card').evaluateAll((elements) => elements.map((element) => ({ id: element.getAttribute('data-search-item-id'), name: element.querySelector('h3')?.textContent }))),
        empty: await page.locator('.search-choice-empty').textContent().catch(() => null),
      }
      throw new Error(`Replacement candidate was not rendered: ${JSON.stringify(diagnostic)}`)
    })
    await equipAction.click({ position: { x: 12, y: 12 } })
    const replacementDialog = page.getByRole('dialog', { name: 'Quel item remplacer ?' })
    await replacementDialog.waitFor({ state: 'visible' })
    const opener = equipAction
    const choices = page.locator('.equipment-replacement-destination')
    const choiceActions = page.locator('.equipment-replacement-destination .search-rich-card__equip')
    assert.equal(await choices.count(), 2, 'both occupied ring destinations remain available')
    assert.equal(await choiceActions.first().evaluate((element) => document.activeElement === element), true,
      'dialog opens with focus on the first logical destination choice')
    assert.match(await choices.first().getAttribute('aria-label') || '', /Anneau 1/,
      'the slot is supplied as nonvisual destination context')
    const cancel = replacementDialog.getByRole('button', { name: 'Annuler le remplacement' })
    await page.keyboard.press('Shift+Tab')
    assert.equal(await cancel.evaluate((element) => document.activeElement === element), true,
      'backward Tab from the first destination reaches the preceding dialog control')
    await page.keyboard.press('Tab')
    assert.equal(await choiceActions.first().evaluate((element) => document.activeElement === element), true,
      'forward Tab from the cancel control enters the first Search card action')
    await choiceActions.last().focus()
    await page.keyboard.press('Tab')
    assert.equal(await replacementDialog.evaluate((element) => element.contains(document.activeElement)), true,
      'Tab from the last destination remains contained despite card secondary actions')

    const beforeCancel = await persistedState(page)
    await page.keyboard.press('Escape')
    await replacementDialog.waitFor({ state: 'hidden' })
    assert.deepEqual(await persistedState(page), beforeCancel, 'Escape closes without build mutation')
    assert.equal(await page.locator('.search-choice-workspace').isVisible(), true,
      'Escape does not close the underlying Search layer in the same key event')
    assert.equal(await opener.evaluate((element) => document.activeElement === element), true,
      'Escape restores focus to the initiating Search card action')

    await equipAction.click({ position: { x: 12, y: 12 } })
    await replacementDialog.waitFor({ state: 'visible' })
    assert.equal(await choiceActions.first().evaluate((element) => document.activeElement === element), true)
    const beforeButtonCancel = await persistedState(page)
    await replacementDialog.getByRole('button', { name: 'Annuler le remplacement' }).click()
    await replacementDialog.waitFor({ state: 'hidden' })
    assert.deepEqual(await persistedState(page), beforeButtonCancel, 'Cancel button does not mutate the build')
    assert.equal(await opener.evaluate((element) => document.activeElement === element), true,
      'Cancel restores focus to the initiating Search card action')

    await equipAction.click({ position: { x: 12, y: 12 } })
    await replacementDialog.waitFor({ state: 'visible' })
    const setId = Number(ringOne.item_set_id)
    const destinationSetButton = choices.first().locator('.search-rich-card__set')
    await destinationSetButton.waitFor({ state: 'visible' })
    const beforeSetAction = await persistedState(page)
    await destinationSetButton.click()
    await page.getByRole('dialog', { name: `Panoplie ${catalog.itemSets[String(setId)]!.name}` }).waitFor({ state: 'visible' })
    assert.deepEqual(await persistedState(page), beforeSetAction, 'the card panoplie action does not select or replace its destination')
    await page.getByRole('button', { name: 'Fermer la panoplie' }).click()
    await replacementDialog.waitFor({ state: 'visible' })
    const resumedSearch = page.locator('.search-choice-workspace')
    if (await resumedSearch.count()) assert.equal(await resumedSearch.evaluate(element => element.classList.contains('bp-search-surface-suspended')), false,
      'when Search exists, the item-set resume path does not use the direct global Search suspension')
    assert.deepEqual(await persistedState(page), beforeSetAction, 'returning from the panoplie leaves the Replace destination pending')
    await choiceActions.nth(1).click({ position: { x: 12, y: 12 } })
    await replacementDialog.waitFor({ state: 'hidden' })
    const afterGlobalReplace = await persistedState(page)
    assert.equal(afterGlobalReplace.slots.ring1, ringOne.id)
    assert.equal(afterGlobalReplace.slots.ring2, replacementRing.id, 'only the chosen destination changes')
    assert.deepEqual(afterGlobalReplace.itemForgemagie?.ring1, initial.itemForgemagie?.ring1)
    assert.deepEqual(afterGlobalReplace.itemForgemagie?.ring2, {}, 'the replaced destination FM is cleared')
    assert.deepEqual(afterGlobalReplace.exoticBonuses, initial.exoticBonuses)
    assert.equal(Object.values(afterGlobalReplace.slots).filter((id) => id === replacementRing.id).length, 1,
      'normal duplicate prevention remains intact')
    assert.deepEqual((page as Page & { __replaceErrors?: string[] }).__replaceErrors, [])

    const dofusSlots = BUILD_SLOTS.filter((candidate) => candidate.key.startsWith('dofus'))
    const dofusItems = index.rows.map((row) => row.item)
      .filter((item) => dofusSlots.every((slotCandidate) => slotCandidate.accepts(item)))
      .slice(0, 7)
    assert.equal(dofusItems.length, 7, 'current offer has six equipped Dofus plus a distinct candidate')
    const occupiedDofus = dofusItems.slice(0, 6)
    const replacementDofus = dofusItems[6]
    const longListPage = await launchPage(browser, baseUrl, stateWithSlots(
      Object.fromEntries(dofusSlots.map((slotCandidate, slotIndex) => [slotCandidate.key, occupiedDofus[slotIndex].id])),
    ))
    contexts.push(longListPage.context())
    await openSearch(longListPage, replacementDofus.name)
    const dofusCard = longListPage.locator(`.search-rich-card[data-search-item-id="${replacementDofus.id}"]`)
    await dofusCard.waitFor({ state: 'visible' })
    await dofusCard.locator('button.search-rich-card__equip').click({ position: { x: 12, y: 12 } })
    const dofusDialog = longListPage.getByRole('dialog', { name: 'Quel item remplacer ?' })
    await dofusDialog.waitFor({ state: 'visible' })
    const dofusChoices = dofusDialog.locator('.equipment-replacement-destination')
    assert.equal(await dofusChoices.count(), 6, 'all six occupied destinations remain available')
    const lastDofusChoice = dofusChoices.nth(5)
    const lastChoiceBounds = await lastDofusChoice.boundingBox()
    assert.ok(lastChoiceBounds, 'last destination is rendered in the single visible row')
    assert.equal(await lastDofusChoice.evaluate((element) => getComputedStyle(element).visibility !== 'hidden'), true)
    assert.equal(await dofusDialog.locator('.equipment-replacement-content').count(), 0, 'no destination scroll host remains')
    assert.equal(await dofusDialog.evaluate(element => element.scrollHeight <= element.clientHeight + 1), true, 'all six destinations fit without internal scrolling')
    await lastDofusChoice.locator('.search-rich-card__equip').focus()
    await longListPage.keyboard.press('Enter')
    await dofusDialog.waitFor({ state: 'hidden' })
    const afterLongReplace = await persistedState(longListPage)
    assert.equal(afterLongReplace.slots.dofus6, replacementDofus.id, 'the last destination remains actionable')
    dofusSlots.slice(0, 5).forEach((slotCandidate, slotIndex) => {
      assert.equal(afterLongReplace.slots[slotCandidate.key], occupiedDofus[slotIndex].id)
    })

    // Preserve the existing set -> multi-slot choice -> Conflicts handoff.
    const ringIds = new Set(rings.map((item) => item.id))
    const setFixture = Object.values(catalog.itemSets).map((itemSet) => ({
      itemSet,
      items: itemSet.item_ids.map((id) => catalog.items[String(id)]).filter((item): item is CatalogItem => Boolean(item)),
    })).find(({ itemSet, items }) => {
      const hasSearchableSetAction = index.rows.some((row) => row.item.item_set_id === itemSet.id)
      return hasSearchableSetAction
        && items.some((item) => BUILD_SLOTS.find((slotCandidate) => slotCandidate.key === 'ring1')!.accepts(item))
        && items.some((item) => BUILD_SLOTS.find((slotCandidate) => slotCandidate.key === 'hat')!.accepts(item))
    })
    assert.ok(setFixture, 'catalog has a searchable set containing a ring and a hat')
    const setRing = setFixture.items.find((item) => BUILD_SLOTS.find((slotCandidate) => slotCandidate.key === 'ring1')!.accepts(item))!
    const setMemberIds = new Set(setFixture.itemSet.item_ids)
    const conflictRing1 = firstCompatible(index, 'ring1', new Set([...ringIds, ...setMemberIds]))
    const conflictRing2 = firstCompatible(index, 'ring2', new Set([...ringIds, ...setMemberIds, conflictRing1.id]))
    const conflictHat = firstCompatible(index, 'hat', setMemberIds)
    const conflictPage = await launchPage(browser, baseUrl, stateWithSlots({
      ring1: conflictRing1.id,
      ring2: conflictRing2.id,
      hat: conflictHat.id,
    }))
    contexts.push(conflictPage.context())
    await openSearch(conflictPage, setRing.name)
    const setAction = conflictPage.locator(`.search-rich-card[data-search-item-id="${setRing.id}"] .search-rich-card__set`)
    await setAction.waitFor({ state: 'visible' })
    await setAction.click()
    await conflictPage.getByRole('dialog', { name: `Panoplie ${setFixture.itemSet.name}` }).waitFor({ state: 'visible' })
    await conflictPage.getByRole('button', { name: 'Ajouter la sélection' }).click()
    const setReplaceDialog = conflictPage.getByRole('dialog', { name: 'Quel item remplacer ?' })
    await setReplaceDialog.waitFor({ state: 'visible' })
    await setReplaceDialog.locator('.equipment-replacement-destination .search-rich-card__equip').first().click({ position: { x: 12, y: 12 } })
    await conflictPage.getByRole('dialog', { name: 'Choisir quel item garder' }).waitFor({ state: 'visible' })
    assert.equal(await conflictPage.locator('.item-set-conflict-option').count() > 0, true,
      'set addition resumes into its existing Conflicts resolution instead of being swallowed')
  } finally {
    for (const context of contexts) await context.close()
    await browser?.close()
    await server.close()
  }
})

test('global Search is suspended as one surface during destination choice and restored without state loss', { timeout: 240_000 }, async () => {
  const server = await createServer({
    configFile: resolve(root, 'vite.config.ts'),
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 0, strictPort: false },
  })
  let browser: Browser | undefined
  let context: Awaited<ReturnType<Browser['newContext']>> | undefined
  try {
    await server.listen()
    const address = server.httpServer?.address()
    assert.ok(address && typeof address !== 'string')
    const baseUrl = `http://127.0.0.1:${address.port}`
    const catalog = await getCatalog(baseUrl)
    const index = createEquipmentSearchIndex(catalog.items, catalog.itemSets)
    const ringSlots = ['ring1', 'ring2'].map(key => BUILD_SLOTS.find(slot => slot.key === key)!)
    const equippedRings = [firstCompatible(index, 'ring1'), firstCompatible(index, 'ring2')]
    const searchQuery = 'anneau'
    const candidate = searchEquipment(index, searchQuery, 1000).filter(item =>
      item.level < 199
        && !equippedRings.some(equipped => equipped.id === item.id)
        && ringSlots.every(slot => slot.accepts(item)))[8]
    assert.ok(candidate, 'the offered catalogue has a multi-ring destination candidate below the upper level bound')

    browser = await chromium.launch({ channel: 'msedge', headless: true })
    const page = await launchPage(browser, baseUrl, stateWithSlots({ ring1: equippedRings[0].id, ring2: equippedRings[1].id }))
    context = page.context()
    await page.evaluate(() => { document.documentElement.dataset.theme = 'dark' })
    await openSearch(page, searchQuery)
    const typeKey = searchTypeKey(candidate)
    const typeFilter = page.locator(`.search-quick-type[data-type-key="${typeKey}"]`)
    await typeFilter.click()
    assert.equal(await typeFilter.getAttribute('data-filter-state'), 'included', 'the preserved Search snapshot includes a real selected type filter')

    // Keep an actual excluded stat active without filtering out the chosen item.
    const statControls = page.locator('.characteristic-field-button')
    let excludedStatKey: string | null = null
    for (let index = 0; index < await statControls.count(); index += 1) {
      const control = statControls.nth(index)
      await control.click()
      const remainsOffered = await page.locator(`.search-rich-card[data-search-item-id="${candidate.id}"]`).count() === 1
      if (remainsOffered) {
        excludedStatKey = await control.getAttribute('data-characteristic-key')
        break
      }
      await control.click()
    }
    assert.ok(excludedStatKey, 'a catalog characteristic absent from the candidate can remain explicitly excluded')
    const statControl = page.locator(`.characteristic-field-button[data-characteristic-key="${excludedStatKey}"]`)
    assert.equal(await statControl.getAttribute('data-filter-state'), 'excluded')
    await page.locator(`.search-rich-card[data-search-item-id="${candidate.id}"]`).waitFor({ state: 'visible' })

    const levelControl = page.locator('.search-level-range')
    await levelControl.evaluate(element => {
      const rect = element.getBoundingClientRect()
      element.dispatchEvent(new WheelEvent('wheel', {
        bubbles: true, cancelable: true, deltaY: 100,
        clientX: rect.right - 2, clientY: rect.top + rect.height / 2,
      }))
    })
    assert.match(await levelControl.getAttribute('aria-label') || '', /maximum 199/,
      'the Search snapshot includes a non-default maximum-level constraint')

    const searchRoot = page.locator('.search-choice-workspace')
    const resultsViewport = page.locator('.search-results-scroll-viewport .dc-scroll-area__viewport')
    const captureSearchState = () => page.evaluate(() => {
      const root = document.querySelector<HTMLElement>('.search-choice-workspace')!
      const queryInput = root.querySelector<HTMLInputElement>('.search-choice-input-host input')
      const viewport = root.querySelector<HTMLElement>('.search-results-scroll-viewport .dc-scroll-area__viewport')
      return {
        globalContext: !root.hasAttribute('data-search-destination-prefix'),
        query: queryInput?.value,
        typeFilters: Array.from(root.querySelectorAll<HTMLElement>('.search-quick-type')).map(element => [element.dataset.typeKey, element.dataset.filterState]),
        statFilters: Array.from(root.querySelectorAll<HTMLElement>('.characteristic-field-button')).map(element => [element.dataset.characteristicKey, element.dataset.filterState, element.getAttribute('aria-label')]),
        level: root.querySelector<HTMLElement>('.search-level-range')?.getAttribute('aria-label'),
        reset: root.querySelector<HTMLElement>('.search-reset-filters')?.getAttribute('aria-label'),
        visibleResults: Array.from(root.querySelectorAll<HTMLElement>('.search-rich-card[data-search-item-id]')).map(element => element.dataset.searchItemId),
        scrollTop: viewport?.scrollTop,
        destinationPrefix: root.querySelector('[data-search-destination-prefix]')?.textContent || null,
      }
    })
    const before = await captureSearchState()
    assert.equal(before.query, searchQuery)
    assert.equal(before.scrollTop, 0)
    assert.ok(before.visibleResults.includes(String(candidate.id)))
    assert.equal(await resultsViewport.evaluate(element => element.scrollHeight > element.clientHeight), true,
      'the real Search results overflow so restoration proves nonzero scroll preservation')
    const candidateCard = page.locator(`.search-rich-card[data-search-item-id="${candidate.id}"]`)
    const equip = candidateCard.locator('button.search-rich-card__equip')
    await equip.focus()
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
    await resultsViewport.evaluate(element => { element.scrollTop = Math.min(24, element.scrollHeight - element.clientHeight) })
    const scrollPositionBefore = await resultsViewport.evaluate(element => element.scrollTop)
    assert.ok(scrollPositionBefore > 0, 'Search is genuinely scrolled before suspension')
    const beforeWithScroll = await captureSearchState()

    // Activate the already-focused action without Playwright's pointer scroll-into-view.
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Quel item remplacer ?' })
    await dialog.waitFor({ state: 'visible' })
    await page.waitForFunction(() => document.querySelector('.search-choice-workspace')?.classList.contains('bp-search-surface-suspended') === true)
    assert.equal(await searchRoot.evaluate(element => getComputedStyle(element).display === 'none'), true,
      'global Search is removed from visible layout rather than hidden by opacity')
    assert.equal(await searchRoot.evaluate(element => element.isConnected), true,
      'Search stays mounted so its query/filter/component state is not recreated')
    assert.equal(await searchRoot.evaluate(element => (element as HTMLElement).getClientRects().length), 0,
      'the suspended Search workspace has no visible or hit-testable box')
    assert.equal(await page.locator('.app-tooltip').count(), 0, 'no Search tooltip remains visible during Replace')
    assert.equal(await page.locator('.search-choice-input-host input').isVisible(), false,
      'the hidden Search input cannot receive pointer or keyboard interaction')
    assert.equal(await dialog.evaluate(element => element.contains(document.activeElement)), true,
      'Replace owns focus while Search is suspended')
    await page.keyboard.press('Tab')
    assert.equal(await dialog.evaluate(element => element.contains(document.activeElement)), true,
      'Tab remains contained in Replace rather than reaching Search')

    const measuredLiquid = await page.evaluate(async () => {
      const { BuildPlannerLiquidAdapter } = await import('/src/adapters/liquid/BuildPlannerLiquidAdapter.ts')
      const scene = new BuildPlannerLiquidAdapter().measureScene()
      return {
        overlays: scene.overlaySurfaces.map(surface => ({ className: (surface.key as HTMLElement).className, suspended: (surface.key as HTMLElement).closest('.bp-search-surface-suspended') !== null })),
        suspendedSceneKeys: [...scene.structuralSurfaces, ...scene.overlaySurfaces].filter(surface =>
          (surface.key as HTMLElement).closest('.bp-search-surface-suspended') !== null,
        ).length,
      }
    })
    assert.equal(measuredLiquid.overlays.some(surface => surface.className.toString().includes('search-choice-workspace')), false,
      'the suspended Search Liquid lens is absent from the measured overlay composition')
    assert.equal(measuredLiquid.overlays.some(surface => surface.className.toString().includes('equipment-replacement-card')), true,
      'Replace remains the sole Search/Replace overlay lens in the measured composition')
    assert.equal(measuredLiquid.suspendedSceneKeys, 0, 'no structural or overlay Liquid surface under Search remains measured')

    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    await page.waitForFunction(() => document.querySelector('.search-choice-workspace')?.classList.contains('bp-search-surface-suspended') !== true)
    assert.equal(await searchRoot.isVisible(), true, 'Escape restores the global Search workspace immediately')
    assert.deepEqual(await captureSearchState(), beforeWithScroll,
      'Escape restores the exact query, category/stat filters, level/reset state, visible page and scroll position')
    assert.equal(await resultsViewport.evaluate(element => element.scrollTop), scrollPositionBefore)
    assert.equal(await equip.evaluate(element => document.activeElement === element), true,
      'Escape restores focus to the exact Search card action that opened Replace')

    await page.keyboard.press('Enter')
    await dialog.waitFor({ state: 'visible' })
    await dialog.getByRole('button', { name: 'Annuler le remplacement' }).click()
    await dialog.waitFor({ state: 'hidden' })
    await page.waitForFunction(() => document.querySelector('.search-choice-workspace')?.classList.contains('bp-search-surface-suspended') !== true)
    assert.deepEqual(await captureSearchState(), beforeWithScroll, 'the visible X cancel restores the same Search snapshot')
    assert.equal(await equip.evaluate(element => document.activeElement === element), true,
      'X cancellation restores focus to the Search card action')

    await page.keyboard.press('Enter')
    await dialog.waitFor({ state: 'visible' })
    const destination = dialog.locator('.equipment-replacement-destination[data-replace-destination-slot="ring2"] .search-rich-card__equip')
    await destination.click({ position: { x: 12, y: 12 } })
    await dialog.waitFor({ state: 'hidden' })
    assert.equal(await searchRoot.count(), 0, 'successful replacement retains the existing behavior of closing global Search')
    const afterSuccess = await persistedState(page)
    assert.equal(afterSuccess.slots.ring1, equippedRings[0].id)
    assert.equal(afterSuccess.slots.ring2, candidate.id)
    assert.deepEqual((page as Page & { __replaceErrors?: string[] }).__replaceErrors, [])
  } finally {
    await context?.close()
    await browser?.close()
    await server.close()
  }
})

test('slot Replace exposes canonical destination compatibility without changing global Search filters', { timeout: 240_000 }, async () => {
  const server = await createServer({
    configFile: resolve(root, 'vite.config.ts'),
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 0, strictPort: false },
  })
  let browser: Browser | undefined
  let context: Awaited<ReturnType<Browser['newContext']>> | undefined
  try {
    await server.listen()
    const address = server.httpServer?.address()
    assert.ok(address && typeof address !== 'string')
    const baseUrl = `http://127.0.0.1:${address.port}`
    const catalog = await getCatalog(baseUrl)
    const index = createEquipmentSearchIndex(catalog.items, catalog.itemSets)
    const prysma = index.rows.map(row => row.item).find(item =>
      normalizeText(`${item.type_name} ${item.raw_type}`).includes('prysmaradite')
        && BUILD_SLOTS.find(slot => slot.key === 'dofus1')!.accepts(item))
    assert.ok(prysma, 'the current Search offer contains a Prysmaradite accepted in Dofus 1')
    const dofus2 = firstCompatible(index, 'dofus2', new Set([prysma.id]))
    const dofus6 = firstCompatible(index, 'dofus6', new Set([prysma.id, dofus2.id]))
    const weapon = firstCompatible(index, 'weapon')
    const usedIds = new Set([prysma.id, dofus2.id, dofus6.id, weapon.id])
    const initialSlots: BuildState['slots'] = { dofus1: prysma.id, dofus2: dofus2.id, dofus6: dofus6.id, weapon: weapon.id }
    for (const slot of BUILD_SLOTS) {
      if (initialSlots[slot.key]) continue
      const item = firstCompatible(index, slot.key, usedIds)
      initialSlots[slot.key] = item.id
      usedIds.add(item.id)
    }
    const page = await launchPage(await (browser = await chromium.launch({ channel: 'msedge', headless: true })), baseUrl,
      stateWithSlots(initialSlots))
    context = page.context()

    for (const [width, height] of [[1920, 1080], [2560, 1440], [3840, 2160]]) {
      await page.setViewportSize({ width, height })
      for (const theme of ['dark', 'light'] as const) {
        await page.evaluate(value => { document.documentElement.dataset.theme = value }, theme)
        for (const slotKey of ['weapon', 'hat', 'ring1', 'ring2', 'dofus1', 'dofus2', 'dofus6', 'pet']) {
          const slot = BUILD_SLOTS.find(candidate => candidate.key === slotKey)!
          await openSlotReplace(page, slotKey)
          await assertSlotCategoryAvailability(page, index, slotKey)

          const input = page.locator('.search-choice-input-host input')
          const prefix = page.locator('[data-search-destination-prefix]')
          assert.equal(await prefix.textContent(), `${slot.label} ·`, `${slot.label}: canonical destination label remains visible`)
          assert.equal(await input.getAttribute('placeholder'), `Chercher pour ${slot.label}...`)
          const emptyGeometry = await page.evaluate(() => {
            const field = document.querySelector('.search-choice-input-host .dc-frost-field--search')!
            const queryInput = document.querySelector<HTMLInputElement>('.search-choice-input-host input')!
            const prefixElement = document.querySelector<HTMLElement>('[data-search-destination-prefix]')!
            const prepend = prefixElement.closest('.q-field__prepend')!
            const header = document.querySelector<HTMLElement>('.search-choice-header')!
            const fieldBox = field.getBoundingClientRect()
            const inputBox = queryInput.getBoundingClientRect()
            const prefixBox = prefixElement.getBoundingClientRect()
            const prependBox = prepend.getBoundingClientRect()
            return {
              field: [fieldBox.x, fieldBox.y, fieldBox.width, fieldBox.height],
              input: [inputBox.x, inputBox.y, inputBox.width, inputBox.height],
              prefix: [prefixBox.x, prefixBox.y, prefixBox.width, prefixBox.height],
              prepend: [prependBox.x, prependBox.y, prependBox.width, prependBox.height],
              headerWidth: header.clientWidth,
              headerScrollWidth: header.scrollWidth,
            }
          })
          assert.ok(emptyGeometry.prefix[0] >= emptyGeometry.prepend[0] - 0.5
            && emptyGeometry.prefix[0] + emptyGeometry.prefix[2] <= emptyGeometry.prepend[0] + emptyGeometry.prepend[2] + 0.5,
          `${slot.label}: prefix is inside the existing field prepend`)
          assert.ok(emptyGeometry.headerScrollWidth <= emptyGeometry.headerWidth + 1,
            `${slot.label}/${width}/${theme}: category header has no horizontal overflow`)
          assert.ok(emptyGeometry.input[2] >= 48, `${slot.label}/${width}/${theme}: prefix leaves visible room for query text`)
          assert.ok(emptyGeometry.input[0] + emptyGeometry.input[2] <= emptyGeometry.field[0] + emptyGeometry.field[2] + 0.5,
            `${slot.label}/${width}/${theme}: query input remains inside the existing field`)

          const offeredBeforeTyping = await page.locator('.search-rich-card[data-search-item-id]').evaluateAll(elements =>
            elements.map(element => Number(element.getAttribute('data-search-item-id'))))
          assert.ok(offeredBeforeTyping.length > 0, `${slot.label}: initial Replace results are present`)
          assert.ok(offeredBeforeTyping.every(id => slot.accepts(catalog.items[String(id)])),
            `${slot.label}: every rendered result satisfies the canonical destination accepts predicate`)
          const query = slotKey === 'weapon' ? weapon.name : slotKey === 'dofus1' ? prysma.name : dofus2.name
          await input.fill(query)
          assert.equal(await input.inputValue(), query, `${slot.label}: prefix is not part of the query value`)
          assert.equal(await prefix.textContent(), `${slot.label} ·`, `${slot.label}: prefix persists while typing`)
          const typedGeometry = await page.evaluate(() => {
            const field = document.querySelector('.search-choice-input-host .dc-frost-field--search')!
            const queryInput = document.querySelector<HTMLInputElement>('.search-choice-input-host input')!
            const prefixElement = document.querySelector<HTMLElement>('[data-search-destination-prefix]')!
            const prepend = prefixElement.closest('.q-field__prepend')!
            const fieldBox = field.getBoundingClientRect()
            const inputBox = queryInput.getBoundingClientRect()
            const prefixBox = prefixElement.getBoundingClientRect()
            const prependBox = prepend.getBoundingClientRect()
            return {
              field: [fieldBox.x, fieldBox.y, fieldBox.width, fieldBox.height],
              input: [inputBox.x, inputBox.y, inputBox.width, inputBox.height],
              prefix: [prefixBox.x, prefixBox.y, prefixBox.width, prefixBox.height],
              prepend: [prependBox.x, prependBox.y, prependBox.width, prependBox.height],
            }
          })
          assert.deepEqual(typedGeometry.field, emptyGeometry.field, `${slot.label}: field geometry is stable while typing`)
          assert.deepEqual(typedGeometry.prefix, emptyGeometry.prefix, `${slot.label}: prefix geometry is stable while typing`)
          assert.deepEqual(typedGeometry.prepend, emptyGeometry.prepend, `${slot.label}: prepend geometry is stable while typing`)

          const prysmaControl = page.locator('.search-quick-type[data-type-key="dofus:prysmaradite"]')
          if (slotKey === 'dofus1') {
            assert.equal(await prysmaControl.getAttribute('aria-disabled'), null, 'Prysmaradite remains available in Dofus 1')
            assert.equal(await prysmaControl.getAttribute('data-availability'), 'available')
          }
          if (slotKey === 'dofus2' || slotKey === 'dofus6') {
            assert.equal(await prysmaControl.getAttribute('aria-disabled'), 'true', `${slot.label}: Prysmaradite is unavailable`)
            assert.equal(await prysmaControl.getAttribute('data-filter-state'), 'neutral', 'destination incompatibility is not a user exclusion')
            assert.match(await prysmaControl.getAttribute('aria-label') || '', new RegExp(`indisponible pour ${slot.label}`))
            assert.equal(await prysmaControl.evaluate(element => (element as HTMLButtonElement).disabled), false,
              'unavailable explanation remains keyboard reachable')
            await prysmaControl.focus()
            await page.keyboard.press('Enter')
            await prysmaControl.evaluate(element => (element as HTMLButtonElement).click())
            assert.equal(await prysmaControl.getAttribute('data-filter-state'), 'neutral', 'unavailable category cannot cycle by keyboard or pointer')
          }
          if (slotKey === 'weapon') {
            const incompatible = page.locator('.search-quick-type[data-type-key="equipment:chapeau"]')
            assert.equal(await incompatible.getAttribute('aria-disabled'), 'true', 'weapon destination mutes incompatible equipment category')
            await incompatible.evaluate(element => (element as HTMLButtonElement).click())
            assert.equal(await incompatible.getAttribute('data-filter-state'), 'neutral', 'incompatible category does not turn red/excluded')
          }

          if (slotKey === 'dofus2' && width === 1920 && theme === 'dark') {
            const compatibleType = page.locator('.search-quick-type[data-type-key="dofus:dofus"]')
            await compatibleType.click()
            assert.equal(await compatibleType.getAttribute('data-filter-state'), 'included')
            const stat = page.locator('.characteristic-field-button').first()
            await stat.click()
            assert.notEqual(await stat.getAttribute('data-filter-state'), 'neutral', 'stat filter remains a separate user choice')
            await input.fill(dofus2.name)
            await page.getByRole('button', { name: 'Réinitialiser les filtres' }).click()
            assert.equal(await page.locator('.search-quick-type[data-type-key="dofus:dofus"]').getAttribute('data-filter-state'), 'neutral')
            assert.equal(await stat.getAttribute('data-filter-state'), 'neutral')
            assert.equal(await page.locator('.search-level-range').getAttribute('aria-label'),
              'Niveau : minimum 1, maximum 200 — molette à gauche pour le minimum, à droite pour le maximum ; clic ou Entrée pour réinitialiser la plage.')
            assert.equal(await input.inputValue(), dofus2.name, 'Reset retains the current canonical query behavior')
            assert.equal(await prefix.textContent(), 'Dofus 2 ·', 'Reset retains the fixed destination prefix')
            assert.equal(await prysmaControl.getAttribute('aria-disabled'), 'true', 'Reset does not enable incompatible categories')
          }
          await page.locator('.search-choice-close').click()
          await page.locator('.search-choice-workspace').waitFor({ state: 'hidden' })
        }

        // Closing slot Search restores focus in a Vue tick. Let that surface
        // lifecycle finish before testing a new, independent global focus.
        await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())))
        const globalInput = page.locator('.build-search-row input[placeholder="Rechercher un équipement..."]').first()
        await globalInput.focus()
        await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
        assert.equal(await page.locator('[data-search-destination-prefix]').count(), 0, 'global Search has no destination prefix')
        const globalTypes = page.locator('.search-quick-type')
        assert.equal(await globalTypes.count(), QUICK_TYPE_FILTER_ORDER.length)
        assert.equal(await page.locator('.search-quick-type[aria-disabled="true"]').count(), 0,
          'global Search has no slot compatibility state')
        await page.getByRole('button', { name: 'Réinitialiser les filtres' }).click()
        const globalCategory = page.locator('.search-quick-type[data-type-key="equipment:chapeau"]')
        await globalCategory.click()
        assert.equal(await globalCategory.getAttribute('data-filter-state'), 'included', 'global tri-state interaction is unchanged')
        await page.locator('.search-choice-close').click()
        await page.locator('.search-choice-workspace').waitFor({ state: 'hidden' })
      }
    }

    // The remaining real destinations are sampled at the reference viewport;
    // availability still derives from all offered items and each slot's own accepts rule.
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.evaluate(() => { document.documentElement.dataset.theme = 'dark' })
    for (const slot of BUILD_SLOTS.filter(candidate => !['weapon', 'hat', 'ring1', 'ring2', 'dofus1', 'dofus2', 'dofus6', 'pet'].includes(candidate.key))) {
      await openSlotReplace(page, slot.key)
      await assertSlotCategoryAvailability(page, index, slot.key)
      if (slot.key.startsWith('dofus'))
        assert.equal(await page.locator('.search-quick-type[data-type-key="dofus:prysmaradite"]').getAttribute('aria-disabled'), 'true',
          `${slot.label}: Prysma remains unavailable according to the domain rule`)
      await page.locator('.search-choice-close').click()
      await page.locator('.search-choice-workspace').waitFor({ state: 'hidden' })
    }

    assert.equal(BUILD_SLOTS.length, 16, 'all current equipment destinations were included in the rendered audit')
  } finally {
    await context?.close()
    await browser?.close()
    await server.close()
  }
})
