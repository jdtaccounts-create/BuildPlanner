import assert from 'node:assert/strict'
import test from 'node:test'
import { chromium, type Browser, type Page } from 'playwright-core'
import { createServer } from 'vite'
import { resolve } from 'node:path'
import { BUILD_SLOTS, createEmptyBuildState, createEquipmentSearchIndex, itemCompatibleSlots, searchEquipment } from '../src/domain/build'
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

async function launchPage(
  browser: Browser,
  baseUrl: string,
  state: BuildState,
  viewport = { width: 1920, height: 1080 },
): Promise<Page> {
  const context = await browser.newContext({ viewport })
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
    const panoplyCardDialog = page.getByRole('dialog', { name: `Panoplie ${catalog.itemSets[String(setId)]!.name}` })
    await page.waitForFunction(() => document.querySelectorAll('.dc-liquid-overlay-depth-veil').length === 3)
    const childPlanes = await panoplyCardDialog.locator('[data-liquid-overlay-panel]').evaluateAll(panels => panels.map(panel => panel.getAttribute('data-dc-overlay-plane')))
    assert.deepEqual(childPlanes, ['contextual', 'contextual'], 'both Panoplie envelopes retain the Replace child plane')
    const liquidBudget = await page.evaluate(async () => {
      const { BuildPlannerLiquidAdapter } = await import('/src/adapters/liquid/BuildPlannerLiquidAdapter.ts')
      return new BuildPlannerLiquidAdapter().measureOverlaySurfaces().map(surface => surface.overlayPlane)
    })
    assert.deepEqual(liquidBudget, ['contextual', 'contextual', 'contextual'], 'Replace plus two Panoplie lenses stay within the existing six-surface budget')
    await panoplyCardDialog.waitFor({ state: 'visible' })
    assert.deepEqual(await persistedState(page), beforeSetAction, 'the card panoply action does not select or replace its destination')

    // The compact Panoply chooser consumes the shared media/radius/typography
    // contracts while retaining its native-button name and accessible states.
    const pieceCards = panoplyCardDialog.locator('.item-set-piece-card')
    assert.ok(await pieceCards.count() > 1, 'the current Panoply has normal and selectable piece cards')
    const equippedPiece = panoplyCardDialog.locator('.item-set-piece-card.equipped').first()
    const neutralCandidate = panoplyCardDialog.locator('.item-set-piece-card[aria-pressed="false"]:not(.equipped)').first()
    const neutralItemId = await neutralCandidate.getAttribute('data-item-id')
    assert.ok(neutralItemId)
    const neutralPiece = panoplyCardDialog.locator(`.item-set-piece-card[data-item-id="${neutralItemId}"]`)
    assert.equal(await equippedPiece.count(), 1, 'the opened Panoply contains the already-equipped source item')
    assert.equal(await neutralPiece.count(), 1, 'the opened Panoply contains an unselected destination item')
    const pieceName = (await neutralPiece.locator('.item-set-piece-copy__name').textContent())?.trim() || ''
    assert.ok(pieceName.length > 0)
    const geometry = await Promise.all([neutralPiece, equippedPiece].map(piece => piece.evaluate(element => {
      const card = element as HTMLElement
      const style = getComputedStyle(card)
        const copy = card.querySelector<HTMLElement>('.item-set-piece-copy')!
        const grid = card.parentElement!
        const image = card.querySelector<HTMLElement>(':scope > img, :scope > .image-fallback')!
      const metadata = card.querySelector<HTMLElement>('.item-set-piece-meta')!
      const metadataState = metadata.querySelector<HTMLElement>('.item-set-piece-meta__state')
      const dialog = card.closest<HTMLElement>('.item-set-equipment-envelope')!
      const header = dialog.querySelector<HTMLElement>('.item-set-dialog-head')!
      const controls = header.querySelector<HTMLElement>('.item-set-dialog-controls')!
      const title = header.querySelector<HTMLElement>('.item-set-dialog-title')!
      const close = header.querySelector<HTMLElement>('.item-set-dialog-close')!
      return {
        tag: card.tagName,
        role: card.getAttribute('role'),
        pressed: card.getAttribute('aria-pressed'),
        radius: style.borderTopLeftRadius,
        minHeight: style.minHeight,
        height: card.getBoundingClientRect().height,
        padding: style.padding,
        primaryGap: style.columnGap,
        cardGap: getComputedStyle(grid).rowGap,
        tracks: style.gridTemplateColumns,
        imageSize: [getComputedStyle(image).width, getComputedStyle(image).height],
        identityGap: getComputedStyle(copy).rowGap,
        nameTypography: [getComputedStyle(copy.querySelector('.item-set-piece-copy__name')!).fontSize,
          getComputedStyle(copy.querySelector('.item-set-piece-copy__name')!).fontWeight,
          getComputedStyle(copy.querySelector('.item-set-piece-copy__name')!).lineHeight],
        metadataTypography: [getComputedStyle(metadata).fontSize, getComputedStyle(metadata).fontWeight, getComputedStyle(metadata).lineHeight],
        metadataState: metadataState?.textContent?.trim() || null,
        metadataStatePosition: metadataState ? getComputedStyle(metadataState).position : null,
        metadataRows: metadata.getClientRects().length,
        intrinsicWidth: parseFloat(getComputedStyle(dialog).getPropertyValue('--item-set-piece-intrinsic-width')),
        commonCardWidth: parseFloat(getComputedStyle(dialog).getPropertyValue('--item-set-piece-card-width')),
        cardWidths: Array.from(dialog.querySelectorAll<HTMLElement>('.item-set-piece-card'), piece => piece.getBoundingClientRect().width),
        gridWidth: grid.getBoundingClientRect().width,
        gridColumns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
        gridGap: parseFloat(getComputedStyle(grid).columnGap),
        headerTopControlDistance: controls.getBoundingClientRect().top - dialog.getBoundingClientRect().top,
        headerContentGap: dialog.querySelector<HTMLElement>('.item-set-dialog-content')!.getBoundingClientRect().top - header.getBoundingClientRect().bottom,
        headerPadding: getComputedStyle(header).padding,
        nameOverflow: getComputedStyle(copy.querySelector('.item-set-piece-copy__name')!).textOverflow,
        nameWhiteSpace: getComputedStyle(copy.querySelector('.item-set-piece-copy__name')!).whiteSpace,
        titleHeight: title.getBoundingClientRect().height,
        titleWidth: title.getBoundingClientRect().width,
        titleTextScrollWidth: title.querySelector<HTMLElement>('h2')!.scrollWidth,
        titleTextClientWidth: title.querySelector<HTMLElement>('h2')!.clientWidth,
        titleTextOverflow: getComputedStyle(title.querySelector('h2')!).textOverflow,
        titleRadius: getComputedStyle(title).borderTopLeftRadius,
        headerHeight: header.getBoundingClientRect().height,
        closeSize: [close.getBoundingClientRect().width, close.getBoundingClientRect().height],
        closeRadius: getComputedStyle(close).borderTopLeftRadius,
        closeIconSize: getComputedStyle(close.querySelector('.q-icon')!).fontSize,
        closeHasSharedDensity: close.classList.contains('dc-frost-action--dense'),
        overlayPlane: dialog.getAttribute('data-dc-overlay-plane'),
      }
    })))
    const [defaultCard, equippedCard] = geometry
    for (const [label, measured] of [['default', defaultCard], ['equipped', equippedCard]] as const) {
      assert.equal(measured.tag, 'BUTTON', `${label} card remains a native button`)
      assert.equal(measured.role, null, `${label} card needs no redundant role`)
      assert.equal(measured.radius, '10px', `${label} internal surface uses the shared compact radius`)
      assert.notEqual(measured.minHeight, '82px', `${label} card has no historical 82px minimum`)
      assert.equal(measured.height, 66, `${label} card height follows 48px media + 8px insets + 1px rims`)
      assert.equal(measured.padding, '8px')
      assert.equal(measured.primaryGap, '8px')
      assert.equal(measured.cardGap, '8px')
      assert.match(measured.tracks, /^48px\s/)
      assert.deepEqual(measured.imageSize, ['48px', '48px'])
      assert.equal(measured.identityGap, '4px')
      assert.deepEqual(measured.nameTypography, ['14px', '900', '20px'])
      assert.deepEqual(measured.metadataTypography, ['12px', '500', '18px'])
      assert.equal(measured.metadataRows, 1, `${label} metadata remains one inline line`)
      assert.equal(measured.nameOverflow, 'ellipsis')
      assert.equal(measured.nameWhiteSpace, 'nowrap')
      assert.equal(measured.titleHeight, 32)
      assert.equal(measured.titleRadius, '10px')
      assert.ok(measured.titleWidth > 0, `${label} title has an intrinsic, nonzero width`)
      if (measured.titleTextScrollWidth > measured.titleTextClientWidth) {
        assert.equal(measured.titleTextOverflow, 'ellipsis', `${label} ellipsis appears only when the real title width is constrained`)
      }
      assert.equal(measured.headerHeight, 32, 'header has no duplicate local padding')
      assert.equal(measured.headerTopControlDistance, 9, 'the Liquid envelope contributes the sole structural top inset')
      assert.equal(measured.headerContentGap, 8, 'the panel grid owns the header/content gap')
      assert.equal(measured.headerPadding, '0px')
      assert.deepEqual(measured.closeSize, [32, 32])
      assert.equal(measured.closeRadius, '10px')
      assert.equal(measured.closeIconSize, '20px')
      assert.equal(measured.closeHasSharedDensity, true)
      assert.equal(measured.overlayPlane, 'contextual')
      assert.ok(measured.intrinsicWidth > 0)
      assert.equal(measured.commonCardWidth, Math.ceil(measured.intrinsicWidth), 'the loaded-font group maximum is quantized into an integer border box when it fits')
      assert.ok(measured.cardWidths.every(width => width === measured.commonCardWidth), 'every card in the active Panoply has the same width')
      assert.equal(measured.gridGap, 8)
      assert.ok(Math.abs(measured.gridWidth - (measured.gridColumns * measured.commonCardWidth + (measured.gridColumns - 1) * measured.gridGap)) < 0.1)
    }
    assert.equal(defaultCard.pressed, 'false')
    assert.equal(equippedCard.pressed, 'true', 'the equipped item keeps the current selected state')
    assert.equal(equippedCard.metadataState, '· Équipé')
    assert.equal(equippedCard.metadataStatePosition, 'static', 'Équipé is inline, not overlaid')
    assert.equal(await equippedPiece.getAttribute('aria-label'), null, 'the inline equipped status is not redundantly copied into an aria-label')
    assert.equal((await equippedPiece.textContent())?.match(/Équipé/g)?.length, 1, 'the equipped status occurs once in the native button name')
    assert.equal(await panoplyCardDialog.getByRole('button', { name: pieceName, exact: false }).count(), 1,
      'the native accessible name retains the complete item name despite visual ellipsis')

    for (const [width, height, media] of [[1920, 1080, 48], [2560, 1440, 64], [3840, 2160, 96], [1366, 768, 48], [1280, 720, 48]]) {
      await page.setViewportSize({ width: width!, height: height! })
      await page.waitForFunction((expected) => getComputedStyle(document.querySelector('.item-set-dialog')!).getPropertyValue('--dc-item-media-primary-size-48').trim() === `${expected}px`, media)
      const responsive = await neutralPiece.evaluate(element => {
        const card = element as HTMLElement
        const dialog = card.closest<HTMLElement>('.item-set-equipment-envelope')!
        const grid = card.parentElement!
        const image = card.querySelector<HTMLElement>(':scope > img, :scope > .image-fallback')!
        const title = dialog.querySelector<HTMLElement>('.item-set-dialog-title')!
        const panelStyle = getComputedStyle(dialog)
        const sectionStyle = getComputedStyle(grid.parentElement!)
        const panelInsets = parseFloat(panelStyle.paddingInlineStart) + parseFloat(panelStyle.paddingInlineEnd)
          + parseFloat(panelStyle.borderInlineStartWidth) + parseFloat(panelStyle.borderInlineEndWidth)
        const sectionInsets = parseFloat(sectionStyle.paddingInlineStart) + parseFloat(sectionStyle.paddingInlineEnd)
        return {
          image: getComputedStyle(image).width,
          track: getComputedStyle(card).gridTemplateColumns.split(' ')[0],
          cardHeight: card.getBoundingClientRect().height,
          gridGap: getComputedStyle(card.parentElement!).rowGap,
          titleHeight: title.getBoundingClientRect().height,
          cardWidth: card.getBoundingClientRect().width,
          allCardWidths: Array.from(dialog.querySelectorAll<HTMLElement>('.item-set-piece-card'), piece => piece.getBoundingClientRect().width),
          intrinsicWidth: parseFloat(getComputedStyle(dialog).getPropertyValue('--item-set-piece-intrinsic-width')),
          commonCardWidth: parseFloat(getComputedStyle(dialog).getPropertyValue('--item-set-piece-card-width')),
          gridWidth: grid.getBoundingClientRect().width,
          columnGap: parseFloat(getComputedStyle(grid).columnGap),
          columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
          dialogWidth: dialog.getBoundingClientRect().width,
          panelInsets,
          sectionInsets,
        }
      })
      assert.equal(responsive.image, `${media}px`, `${width}: Panoply image follows the shared projected reference`)
      assert.equal(responsive.track, `${media}px`, `${width}: image track equals the rendered image`)
      assert.equal(responsive.gridGap, `${Math.round(8 * Math.max(1, width! / 1920))}px`, `${width}: rendered grid gap uses the projected shared content spacing`)
      assert.equal(responsive.titleHeight, Math.round(32 * Math.max(1, width! / 1920)), `${width}: title height follows the shared action-size projection`)
      assert.equal(responsive.cardHeight, media + (2 * Math.round(8 * Math.max(1, width! / 1920))) + 2,
        `${width}: card remains content-driven with the image as the tallest child`)
      assert.ok(responsive.allCardWidths.every(cardWidth => Math.abs(cardWidth - responsive.commonCardWidth) < 0.1), `${width}: every piece shares the content-derived width`)
      assert.ok(Math.abs(responsive.cardWidth - responsive.commonCardWidth) < 0.1)
      assert.ok(Math.abs(responsive.gridWidth - (responsive.columns * responsive.commonCardWidth + (responsive.columns - 1) * responsive.columnGap)) < 0.1,
        `${width}: grid columns are sized from the shared intrinsic maximum, not dialog stretch`)
      assert.ok(responsive.dialogWidth + 0.1 >= responsive.gridWidth + responsive.panelInsets + responsive.sectionInsets,
        `${width}: the dialog encloses the grid and only its section/panel insets`)
    }
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.item-set-dialog')!).getPropertyValue('--dc-item-media-primary-size-48').trim() === '48px')
    await neutralPiece.hover()
    const piecePreview = page.locator('.slot-hover-preview')
    await piecePreview.waitFor({ state: 'visible', timeout: 2_000 })
    assert.ok((await piecePreview.textContent())?.includes(pieceName), 'the 180ms Panoply piece hover preview still exposes the same item')
    await page.mouse.move(0, 0)
    await piecePreview.waitFor({ state: 'hidden' })

    await neutralPiece.click()
    assert.equal(await neutralPiece.getAttribute('aria-pressed'), 'true', 'a pointer activation selects the piece')
    assert.equal(await neutralPiece.getAttribute('data-accent-level'), 'asserted', 'selection uses the shared asserted Frost state')
    const selectedHeight = await neutralPiece.evaluate(element => element.getBoundingClientRect().height)
    assert.equal(selectedHeight, 66, 'selection does not increase the intrinsic reference card height')
    for (const theme of ['dark', 'light']) {
      await page.evaluate(value => { document.documentElement.dataset.theme = value }, theme)
      const beforeFocus = await neutralPiece.evaluate(element => element.getBoundingClientRect().toJSON())
      await panoplyCardDialog.getByRole('button', { name: 'Fermer la panoplie' }).focus()
      for (let index = 0; index < await pieceCards.count() + 3; index += 1) {
        await page.keyboard.press('Tab')
        if (await neutralPiece.evaluate(element => element === document.activeElement)) break
      }
      await page.waitForTimeout(200)
      const focus = await neutralPiece.evaluate(element => {
        const card = element as HTMLElement
        const style = getComputedStyle(card)
        return {
          focusVisible: card.matches(':focus-visible'),
          modality: document.documentElement.getAttribute('data-dc-input-modality'),
          outline: style.outlineStyle,
          borderColor: style.borderTopColor,
          sharedFocus: getComputedStyle(document.documentElement).getPropertyValue('--dc-gray-255-000').trim(),
          box: card.getBoundingClientRect().toJSON(),
        }
      })
      assert.equal(focus.focusVisible, true, `${theme}: selected Panoply surface is keyboard-focus-visible`)
      assert.equal(focus.outline, 'none', `${theme}: no native browser outline remains`)
      assert.equal(focus.borderColor.replace(/[\s,]/g, ''), focus.sharedFocus.replace(/[\s,]/g, ''),
        `${theme}: the shared Focus pigment replaces the material rim`)
      assert.deepEqual(focus.box, beforeFocus, `${theme}: focus causes no geometry shift`)
    }
    await page.mouse.move(0, 0)
    await neutralPiece.click()
    assert.equal(await neutralPiece.getAttribute('aria-pressed'), 'false', 'the conformance probe restores the original Panoply selection')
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

    // Set addition directly opens one unified transaction; individual Replace remains unchanged.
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
    const conflictInitial = stateWithSlots({
      ring1: conflictRing1.id,
      ring2: conflictRing2.id,
      hat: conflictHat.id,
    }, {
      ring1: { 'exo:actionPoints': 1 },
      ring2: { 'exo:movementPoints': 1 },
      hat: { 'exo:range': 2 },
    })
    const conflictPage = await launchPage(browser, baseUrl, conflictInitial)
    contexts.push(conflictPage.context())
    await openSearch(conflictPage, setRing.name)
    const setAction = conflictPage.locator(`.search-rich-card[data-search-item-id="${setRing.id}"] .search-rich-card__set`)
    await setAction.waitFor({ state: 'visible' })
    await setAction.click()
    await conflictPage.getByRole('dialog', { name: `Panoplie ${setFixture.itemSet.name}` }).waitFor({ state: 'visible' })
    const setDialog = conflictPage.getByRole('dialog', { name: `Panoplie ${setFixture.itemSet.name}` })
    const beforeAddition = await persistedState(conflictPage)
    const initialSelection = await setDialog.locator('.item-set-piece-card[aria-pressed="true"]').count()
    const openConflicts = async () => {
      await setDialog.getByRole('button', { name: 'Ajouter la sélection' }).click()
      const replaceDialog = conflictPage.getByRole('dialog', { name: 'Quel item remplacer ?' })
      assert.equal(await replaceDialog.count(), 0, 'set addition never opens the individual destination chooser')
      const destinationSlot = 'ring1'
      const conflicts = conflictPage.getByRole('dialog', { name: 'Choisir quel item garder' })
      await conflicts.waitFor({ state: 'visible' })
      assert.deepEqual(await persistedState(conflictPage), beforeAddition,
        'the unified plan is staged; it does not partially equip the item')
      const rows = conflicts.locator('.item-set-conflict-list > .item-set-conflict-row')
      assert.ok(await rows.count() >= 1, 'the fixture retains its occupied ordinary-slot conflict')
      assert.equal(await conflicts.locator('[data-item-set-ring-id]').count(), 3,
        'the other occupied-slot arbitration is now the separate collective ring section')
      return { conflicts, rows, destinationSlot }
    }

    // Case 7: Unified Conflicts -> partial choice -> Escape rolls back all
    // pending choices and restores the original Panoplie selection and focus.
    const partial = await openConflicts()
    await partial.rows.first().locator('[data-item-set-conflict-choice="keep"]').click()
    assert.equal(await partial.rows.first().locator('[data-item-set-conflict-choice="keep"]').getAttribute('aria-pressed'), 'true',
      'one pointer activation records the keep decision')
    assert.equal(await partial.rows.first().locator('[data-item-set-conflict-choice="replace"]').first().getAttribute('aria-pressed'), 'false',
      'the same pointer gesture does not also activate the opposing choice')
    assert.deepEqual(await persistedState(conflictPage), beforeAddition, 'a partial keep decision is not applied')
    await conflictPage.keyboard.press('Escape')
    await partial.conflicts.waitFor({ state: 'hidden' })
    assert.equal(await setDialog.isVisible(), true, 'Escape restores the Panoplie source')
    assert.equal(await setDialog.locator('.item-set-piece-card[aria-pressed="true"]').count(), initialSelection,
      'Escape restores the original selected set members')
    assert.equal(await setDialog.getByRole('button', { name: 'Fermer la panoplie' }).evaluate(element => element === document.activeElement), true,
      'Escape restores focus to the restored Panoplie close control')
    assert.deepEqual(await persistedState(conflictPage), beforeAddition, 'Escape leaves slots and FM strictly unchanged')

    // X has the same transactional rollback contract as Escape.
    const buttonCancel = await openConflicts()
    await buttonCancel.rows.first().locator('[data-item-set-conflict-choice="replace"]').first().click()
    assert.deepEqual(await persistedState(conflictPage), beforeAddition, 'a partial replace decision is not applied')
    await buttonCancel.conflicts.getByRole('button', { name: "Annuler l'ajout de la panoplie" }).click()
    await buttonCancel.conflicts.waitFor({ state: 'hidden' })
    assert.equal(await setDialog.isVisible(), true, 'the close action restores Panoplie')
    assert.equal(await setDialog.locator('.item-set-piece-card[aria-pressed="true"]').count(), initialSelection)
    assert.equal(await setDialog.getByRole('button', { name: 'Fermer la panoplie' }).evaluate(element => element === document.activeElement), true,
      'X restores focus to the restored Panoplie source')
    assert.deepEqual(await persistedState(conflictPage), beforeAddition, 'X discards all partial decisions without changing Build/FM')

    // A real backdrop pointer gesture may cancel only the top Conflicts surface;
    // it must not activate the frameless theme control underneath that gesture.
    const backdropCancel = await openConflicts()
    const themeBeforeBackdrop = await conflictPage.evaluate(() => document.documentElement.dataset.theme)
    const themeControlBounds = await conflictPage.locator('[data-frameless-chrome-control="theme"]').boundingBox()
    assert.ok(themeControlBounds)
    await conflictPage.mouse.click(themeControlBounds.x + themeControlBounds.width / 2, themeControlBounds.y + themeControlBounds.height / 2)
    await backdropCancel.conflicts.waitFor({ state: 'hidden' })
    assert.equal(await conflictPage.evaluate(() => document.documentElement.dataset.theme), themeBeforeBackdrop,
      'the same physical backdrop gesture does not click through to app chrome')
    assert.equal(await setDialog.isVisible(), true, 'backdrop cancellation restores the source Panoplie')
    assert.equal(await setDialog.locator('.item-set-piece-card[aria-pressed="true"]').count(), initialSelection,
      'the backdrop gesture does not toggle the Panoplie selection underneath')
    assert.deepEqual(await persistedState(conflictPage), beforeAddition, 'backdrop cancellation leaves Build/FM untouched')

    // Complete the same multi-row plan with mixed outcomes. The Build changes
    // once, on explicit confirmation, and only replacement destinations lose FM.
    const complete = await openConflicts()
    const conflictBeforeCommit = await persistedState(conflictPage)
    const decisions = await complete.rows.evaluateAll((rows, destinationSlot) => rows.map((row) => ({
      slotKey: row.querySelector<HTMLElement>('[data-item-set-conflict-slot-key]')?.dataset.itemSetConflictSlotKey || '',
      choice: row.querySelector<HTMLElement>('[data-item-set-conflict-slot-key]')?.dataset.itemSetConflictSlotKey === destinationSlot ? 'replace' : 'keep',
    })), complete.destinationSlot)
    const conflictGroups = complete.rows
    assert.equal(await conflictGroups.count(), decisions.length, 'each ordinary conflict exposes one named group in stable row order')
    const groupNames = await conflictGroups.evaluateAll((groups) => groups.map((group) => group.getAttribute('aria-label')))
    assert.ok(groupNames.every((name) => name?.startsWith('Choix pour ')), 'the historical visual composition retains accessible slot context')
    const firstKeep = complete.rows.first().locator('[data-item-set-conflict-choice="keep"]')
    assert.equal(await complete.conflicts.locator('.conflicts-choice').first().evaluate((element) => element === document.activeElement), true,
      'Conflicts initial focus lands on the first meaningful choice, not the close action')
    const firstKeepName = await firstKeep.getAttribute('aria-label')
    const firstEquip = complete.rows.first().locator('[data-item-set-conflict-choice="replace"]').first()
    const firstEquipName = await firstEquip.getAttribute('aria-label')
    const slotContext = (groupNames[0] || '').split(' — ')[1]?.split(' / ')[0] || ''
    const currentVisibleName = (await firstKeep.locator('.equipment-choice-name').first().textContent() || '').trim()
    const incomingVisibleName = (await firstEquip.locator('.equipment-choice-name').first().textContent() || '').trim()
    assert.ok(slotContext, 'the affected equipment slot is present in the accessible group name')
    assert.match(firstKeepName || '', /^Garder .+ dans /)
    assert.ok(firstKeepName?.includes(slotContext) && firstKeepName.includes(currentVisibleName),
      'the keep action names the current item and its slot independently')
    assert.match(firstEquipName || '', /^Équiper .+ dans .+ à la place de /)
    assert.ok(firstEquipName?.includes(slotContext) && firstEquipName.includes(incomingVisibleName) && firstEquipName.includes(currentVisibleName),
      'the equip action names the incoming item, slot and displaced current item')

    await firstKeep.focus()
    await conflictPage.keyboard.press('Shift+Tab')
    assert.equal(await firstEquip.evaluate((element) => element === document.activeElement), true,
      'Shift+Tab reaches the incoming action on the left')
    await conflictPage.keyboard.press('Tab')
    assert.equal(await firstKeep.evaluate((element) => element === document.activeElement), true,
      'Tab reaches the current item action on the right')
    await conflictPage.keyboard.press('Shift+Tab')
    for (let index = 0; index < decisions.length; index += 1) {
      const { choice } = decisions[index]
      const keep = complete.rows.nth(index).locator('[data-item-set-conflict-choice="keep"]')
      const selectedChoice = complete.rows.nth(index).locator(`[data-item-set-conflict-choice="${choice}"]`).first()
      await selectedChoice.focus()
      assert.equal(await selectedChoice.evaluate((element) => element === document.activeElement), true,
        `conflict ${index + 1}: the focused native action matches the requested decision`)
      await conflictPage.keyboard.press(index === 1 ? 'Space' : 'Enter')
      if (index < decisions.length - 1) {
        assert.deepEqual(await persistedState(conflictPage), beforeAddition,
          'no Build mutation occurs until every conflict decision is complete')
        assert.equal(await selectedChoice.evaluate((element) => element === document.activeElement), true,
          'adjustment keeps focus on the activated card instead of auto-advancing')
      }
    }
    const ringCandidates = complete.conflicts.locator('[data-item-set-ring-id]')
    if (await ringCandidates.count()) {
      // Keep the non-destination old ring and choose the admitted incoming.
      const retained = complete.conflicts.locator(`[data-item-set-ring-id="${conflictBeforeCommit.slots.ring2}"]`)
      const incoming = complete.conflicts.locator(`[data-item-set-ring-id="${setRing.id}"]`)
      if (await retained.getAttribute('aria-pressed') !== 'true') await retained.click()
      if (await incoming.getAttribute('aria-pressed') !== 'true') await incoming.click()
    }
    assert.deepEqual(await persistedState(conflictPage), beforeAddition, 'complete choices still require explicit confirmation')
    await complete.conflicts.getByRole('button', { name: 'Confirmer la sélection' }).click()
    await complete.conflicts.waitFor({ state: 'hidden' })
    await setDialog.waitFor({ state: 'hidden' })
    const afterCommit = await persistedState(conflictPage)
    for (const decision of decisions) {
      if (decision.choice === 'keep') {
        assert.equal(afterCommit.slots[decision.slotKey], conflictBeforeCommit.slots[decision.slotKey])
        assert.deepEqual(afterCommit.itemForgemagie?.[decision.slotKey], conflictBeforeCommit.itemForgemagie?.[decision.slotKey],
          `${decision.slotKey}: keeping current equipment preserves its FM`)
      }
      else {
        assert.notEqual(afterCommit.slots[decision.slotKey], conflictBeforeCommit.slots[decision.slotKey],
          `${decision.slotKey}: the selected set item is applied on final commit`)
        assert.deepEqual(afterCommit.itemForgemagie?.[decision.slotKey], {},
          `${decision.slotKey}: only a committed replacement clears destination FM`)
      }
    }
    assert.equal(afterCommit.slots[complete.destinationSlot], setRing.id,
      'the unified chosen destination is applied as part of the final panoply transaction')
    assert.deepEqual(afterCommit.itemForgemagie?.[complete.destinationSlot], {},
      'the destination FM is cleared only at the final transaction commit')
    assert.equal(await conflictPage.evaluate(() => document.activeElement !== document.body && document.activeElement?.isConnected), true,
      'successful completion does not leave focus on a destroyed conflict control')
  } finally {
    for (const context of contexts) await context.close()
    await browser?.close()
    await server.close()
  }
})

test('Conflicts keeps Panoply ownership with compact paired choices for one and several conflicts', { timeout: 180_000 }, async () => {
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

    const conflictSlotKeys = ['hat', 'cloak', 'weapon', 'amulet', 'belt', 'boots', 'shield']
    const setFixture = Object.values(catalog.itemSets).map((itemSet) => ({
      itemSet,
      items: itemSet.item_ids.map((id) => catalog.items[String(id)]).filter((item): item is CatalogItem => Boolean(item)),
    })).map(({ itemSet, items }) => {
      const usedMembers = new Set<number>()
      const members = conflictSlotKeys.map((slotKey) => {
        const slot = BUILD_SLOTS.find((candidate) => candidate.key === slotKey)
        assert.ok(slot)
        const item = items.find((candidate) => !usedMembers.has(candidate.id)
          && itemCompatibleSlots(candidate).length === 1
          && slot.accepts(candidate))
        if (item) usedMembers.add(item.id)
        return { slotKey, item }
      })
      return { itemSet, members }
    }).find(({ itemSet, members }) => index.rows.some((row) => row.item.item_set_id === itemSet.id)
      && members.every((member) => Boolean(member.item)))
    assert.ok(setFixture, 'the current searchable catalog has a set with distinct single-slot items for the tested conflicts')

    const members = setFixture.members.map((member) => ({ slotKey: member.slotKey, item: member.item! }))
    const usedIds = new Set(setFixture.itemSet.item_ids)
    const occupied: Record<string, number> = {}
    for (const { slotKey } of members) {
      const item = firstCompatible(index, slotKey, usedIds)
      occupied[slotKey] = item.id
      usedIds.add(item.id)
    }

    const page = await launchPage(browser, baseUrl, stateWithSlots(occupied))
    contexts.push(page.context())
    await openSearch(page, members[0]!.item.name)
    await page.locator(`.search-rich-card[data-search-item-id="${members[0]!.item.id}"] .search-rich-card__set`).click()
    const panoplie = page.getByRole('dialog', { name: `Panoplie ${setFixture.itemSet.name}` })
    await panoplie.waitFor({ state: 'visible' })
    const pieceIds = await panoplie.locator('.item-set-piece-card').evaluateAll((elements) =>
      elements.map((element) => element.getAttribute('data-item-id') || ''))

    async function chooseSetMembers(count: number): Promise<void> {
      const desired = new Set(members.slice(0, count).map(({ item }) => String(item.id)))
      for (const id of pieceIds) {
        const piece = panoplie.locator(`.item-set-piece-card[data-item-id="${id}"]`)
        const selected = await piece.getAttribute('aria-pressed') === 'true'
        if (selected !== desired.has(id)) await piece.click()
      }
      assert.deepEqual(
        await panoplie.locator('.item-set-piece-card[aria-pressed="true"]').evaluateAll((elements) =>
          elements.map((element) => element.getAttribute('data-item-id') || '').sort()),
        [...desired].sort(),
        'the scenario uses exactly the requested number of occupied set destinations',
      )
    }

    for (const count of [1, 2, 4]) {
      await chooseSetMembers(count)
      await panoplie.getByRole('button', { name: 'Ajouter la sélection' }).click()
      const conflicts = page.getByRole('dialog', { name: 'Choisir quel item garder' })
      await conflicts.waitFor({ state: 'visible' })
      assert.equal(await conflicts.locator('.item-set-conflict-row').count(), count)
      assert.equal(await panoplie.isVisible(), true, 'the historical composition keeps the source Panoply visible beneath Conflicts')
      assert.equal(await page.locator('.item-set-backdrop').evaluate((element) => getComputedStyle(element).display !== 'none'), true,
        'the Panoply backdrop remains part of the historical composition')
      assert.equal(await conflicts.locator('.item-set-conflict-row > header').count(), 0,
        'each group uses a plain slot heading, not a separate header capsule')
      assert.equal(await conflicts.locator('.item-set-conflict-row > .conflicts-group-title').count(), count)
      assert.equal(await conflicts.locator('.item-set-conflict-versus').count(), 0,
        'the requested historical HEAD contains no visible VS column')
      assert.equal(await conflicts.locator('.item-set-conflict-choice-label').count(), 0,
        'the restored cards have no added choice banners')
      assert.equal(await conflicts.locator('.item-set-conflict-summary').count(), 0,
        'the restored cards show their full detail rather than a compact summary')

      const composition = await conflicts.evaluate((element) => {
        const dialog = element as HTMLElement
        const card = dialog
        const list = dialog.querySelector<HTMLElement>('.item-set-conflict-list')!
        const firstRow = dialog.querySelector<HTMLElement>('.item-set-conflict-row')!
        const choices = [...firstRow.querySelectorAll<HTMLElement>('.conflicts-choice')]
        return {
          title: dialog.querySelector('.conflicts-title h2')?.textContent?.trim(),
          radius: getComputedStyle(card).borderRadius,
          width: card.getBoundingClientRect().width,
          declaredWidth: getComputedStyle(card).getPropertyValue('--conflicts-content-width').trim(),
          listOverflow: getComputedStyle(list).overflowY,
          groupRole: firstRow.getAttribute('role'),
          groupName: firstRow.getAttribute('aria-label'),
          fullEffects: choices.map((choice) => [...choice.querySelectorAll<HTMLElement>('.equipment-effects, .equipment-weapon-information, .equipment-special-effects, .equipment-conditions')]
            .filter((section) => getComputedStyle(section).display !== 'none').length),
          spellLists: choices.map((choice) => choice.querySelectorAll('ItemSpellModifierList, .item-spell-modifier-list').length),
        }
      })
      assert.equal(composition.title, 'Choisir quel item garder')
      assert.equal(composition.radius, '18px', 'the restored autonomous shell resolves to the historical 18px liquid radius')
      assert.equal(composition.groupRole, 'group')
      assert.match(composition.groupName || '', /^Choix pour /, 'the passive Frost group retains its accessible item/slot context')
      assert.ok(Number.parseFloat(composition.declaredWidth) > 0, 'the measured compact grid controls dialog width')
      assert.ok(composition.width <= (await page.evaluate(() => innerWidth)) - 48 + 1)
      assert.equal(composition.listOverflow, 'visible', 'DcScrollArea owns scrolling, not the grid')
      assert.ok(composition.fullEffects.every((sections) => sections === 0), 'compact choices retain details accessibly, not long visible stats')
      assert.equal(await page.locator('.item-set-conflict-backdrop').evaluate((element) => getComputedStyle(element).backdropFilter), 'blur(10px)')

      await page.keyboard.press('Escape')
      await conflicts.waitFor({ state: 'hidden' })
      await panoplie.waitFor({ state: 'visible' })
    }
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
    assert.equal(measuredLiquid.overlays.filter(surface => surface.className.toString().includes('equipment-replacement-card')).length, 1,
      'Replace remains the sole Search/Replace overlay lens in the measured composition')
    assert.equal(measuredLiquid.suspendedSceneKeys, 0, 'no structural or overlay Liquid surface under Search remains measured')

    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    const closedReplacementSurfaces = await page.evaluate(async () => {
      const { BuildPlannerLiquidAdapter } = await import('/src/adapters/liquid/BuildPlannerLiquidAdapter.ts')
      return new BuildPlannerLiquidAdapter().measureScene().overlaySurfaces.filter(surface =>
        (surface.key as HTMLElement).classList.contains('equipment-replacement-card'),
      ).length
    })
    assert.equal(closedReplacementSurfaces, 0, 'closing Replace leaves no stale Liquid root registered')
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

test('Panoply piece cards use one measured intrinsic group width across responsive viewports', { timeout: 240_000 }, async () => {
  const server = await createServer({
    configFile: resolve(root, 'vite.config.ts'),
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 0, strictPort: false },
  })
  let browser: Browser | undefined
  let page: Page | undefined
  try {
    await server.listen()
    const address = server.httpServer?.address()
    assert.ok(address && typeof address !== 'string')
    const baseUrl = `http://127.0.0.1:${address.port}`
    const catalog = await getCatalog(baseUrl)
    const index = createEquipmentSearchIndex(catalog.items, catalog.itemSets)
    browser = await chromium.launch({ channel: 'msedge', headless: true })
    page = await launchPage(browser, baseUrl, createEmptyBuildState())

    const setFixtures = Object.values(catalog.itemSets).map(itemSet => {
      const items = itemSet.item_ids
        .map(id => catalog.items[String(id)])
        .filter((item): item is CatalogItem => Boolean(item) && itemCompatibleSlots(item).length > 0)
      const searchableItem = index.rows.find(row => row.item.item_set_id === itemSet.id)?.item
      return { itemSet, items, searchableItem }
    }).filter(fixture => Boolean(fixture.searchableItem))
    const fixtureByCount = (count: number) => setFixtures.find(fixture => fixture.items.length === count)
    const requiredCounts = [2, 4, 7]
    const selectedFixtures = requiredCounts.map(count => {
      const fixture = fixtureByCount(count)
      assert.ok(fixture, `the current catalog contains a searchable Panoply with ${count} compatible pieces`)
      return fixture
    })
    const eightPieceFixture = fixtureByCount(8)
    if (eightPieceFixture) selectedFixtures.push(eightPieceFixture)
    const longestNamedMember = setFixtures
      .flatMap(fixture => fixture.items.map(item => ({ fixture, item })))
      .sort((left, right) => right.item.name.length - left.item.name.length)[0]
    assert.ok(longestNamedMember, 'the current searchable catalog has set-member names')
    if (!selectedFixtures.some(fixture => fixture.itemSet.id === longestNamedMember.fixture.itemSet.id)) {
      selectedFixtures.push(longestNamedMember.fixture)
    }
    assert.ok(longestNamedMember.item.name.length >= 35, 'the long-name witness is a real catalog item, not synthetic text')

    const viewports = [
      { width: 1920, height: 1080, media: 48 },
      { width: 2560, height: 1440, media: 64 },
      { width: 3840, height: 2160, media: 96 },
      { width: 1366, height: 768, media: 48 },
      { width: 1280, height: 720, media: 48 },
    ]
    const observations: Array<{ set: string; count: number; viewport: number; columns: number; intrinsic: number; card: number; grid: number; dialog: number }> = []

    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
      for (const fixture of selectedFixtures) {
        const opener = fixture.searchableItem!
        await openSearch(page, opener.name)
        const setAction = page.locator(`.search-rich-card[data-search-item-id="${opener.id}"] .search-rich-card__set`)
        await setAction.waitFor({ state: 'visible' })
        await setAction.click()
        const dialog = page.getByRole('dialog', { name: `Panoplie ${fixture.itemSet.name}` })
        await dialog.waitFor({ state: 'visible' })
        await page.waitForFunction(() => document.querySelector('.item-set-dialog-card')?.classList.contains('is-measured'))
        const metrics = await dialog.evaluate(element => {
          const panel = element.querySelector<HTMLElement>('.item-set-equipment-envelope')!
          const grid = panel.querySelector<HTMLElement>('.item-set-piece-grid')!
          const cards = Array.from(panel.querySelectorAll<HTMLElement>('.item-set-piece-card'))
          const style = getComputedStyle(panel)
          const cardWidths = cards.map(card => card.getBoundingClientRect().width)
          return {
            cardCount: cards.length,
            cardWidths,
            intrinsic: parseFloat(style.getPropertyValue('--item-set-piece-intrinsic-width')),
            common: parseFloat(style.getPropertyValue('--item-set-piece-card-width')),
          gridWidth: grid.getBoundingClientRect().width,
            contentWidthVariable: style.getPropertyValue('--item-set-dialog-content-width').trim(),
            contentWidth: panel.querySelector<HTMLElement>('.item-set-dialog-content')!.getBoundingClientRect().width,
            sectionWidth: grid.parentElement!.getBoundingClientRect().width,
            sectionInset: parseFloat(getComputedStyle(grid.parentElement!).paddingInlineStart)
              + parseFloat(getComputedStyle(grid.parentElement!).paddingInlineEnd),
            panelInset: parseFloat(style.paddingInlineStart) + parseFloat(style.paddingInlineEnd),
          gap: parseFloat(getComputedStyle(grid).columnGap),
            columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
            dialogWidth: panel.getBoundingClientRect().width,
            media: getComputedStyle(cards[0]!.querySelector(':scope > img, :scope > .image-fallback')!).width,
            ellipsis: getComputedStyle(cards[0]!.querySelector('.item-set-piece-copy__name')!).textOverflow,
          }
        })
        assert.equal(metrics.cardCount, fixture.items.length, `${viewport.width}: fixture reflects all compatible piece cards`)
        assert.ok(metrics.cardWidths.every(width => Math.abs(width - metrics.common) < 0.1), `${viewport.width}: ${fixture.itemSet.name} cards share an identical width`)
        assert.equal(metrics.common, Math.ceil(metrics.intrinsic), `${viewport.width}: natural group maximum is quantized, not stretched`)
        assert.equal(metrics.media, `${viewport.media}px`, `${viewport.width}: the shared 48px media reference remains projected`)
        assert.ok(metrics.columns <= Math.min(4, fixture.items.length))
        assert.ok(Math.abs(metrics.gridWidth - (metrics.columns * metrics.common + (metrics.columns - 1) * metrics.gap)) < 0.1,
          `${viewport.width}: grid width is derived from its equalized card tracks`)
        assert.ok(metrics.dialogWidth + 0.1 >= metrics.gridWidth + metrics.sectionInset + metrics.panelInset,
          `${viewport.width}: dialog ${metrics.dialogWidth}px must enclose grid ${metrics.gridWidth}px plus measured structural insets; ${JSON.stringify(metrics)}`)
        assert.equal(metrics.ellipsis, 'ellipsis', 'name ellipsis remains available only if a real external constraint narrows the copy track')
        if (viewport.width === 1920 && fixture === selectedFixtures[0]) {
          const title = dialog.locator('.item-set-dialog-title')
          const originalStyle = await title.getAttribute('style')
          await title.evaluate(element => { (element as HTMLElement).style.width = '900px' })
          const widerHeader = await dialog.evaluate(element => ({
            dialogWidth: element.getBoundingClientRect().width,
            cardWidths: Array.from(element.querySelectorAll<HTMLElement>('.item-set-piece-card'), card => card.getBoundingClientRect().width),
          }))
          assert.equal(widerHeader.dialogWidth >= 918, true, 'the test-only wide header can increase its own dialog envelope')
          assert.ok(widerHeader.cardWidths.every(width => Math.abs(width - metrics.common) < 0.1),
            'a wider header never changes the common content-derived piece width')
          await title.evaluate((element, style) => { (element as HTMLElement).setAttribute('style', style || '') }, originalStyle)
        }
        observations.push({ set: fixture.itemSet.name, count: metrics.cardCount, viewport: viewport.width,
          columns: metrics.columns, intrinsic: metrics.intrinsic, card: metrics.common,
          grid: metrics.gridWidth, dialog: metrics.dialogWidth })
        await page.getByRole('button', { name: 'Fermer la panoplie' }).click()
        await dialog.waitFor({ state: 'hidden' })
      }
    }

    assert.ok(selectedFixtures.some(fixture => fixture.items.length === 2))
    assert.ok(selectedFixtures.some(fixture => fixture.items.length === 4))
    assert.ok(selectedFixtures.some(fixture => fixture.items.length >= 7))
    assert.ok(observations.length >= selectedFixtures.length * 5)
    const referenceWidths = observations.filter(observation => observation.viewport === 1920).map(observation => observation.card)
    assert.ok(referenceWidths.some(width => width < 260) && referenceWidths.some(width => width > 320),
      'real card widths span outside the historical 260–320 range and remain group-content driven')
    assert.deepEqual((page as Page & { __replaceErrors?: string[] }).__replaceErrors, [])
  } finally {
    await page?.context().close()
    await browser?.close()
    await server.close()
  }
})
