import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium, type Browser, type Page } from 'playwright-core'
import { createServer } from 'vite'
import { BUILD_SLOTS, createEmptyBuildState, createEquipmentSearchIndex, itemCompatibleSlots } from '../src/domain/build'
import type { BuildState, CatalogData, CatalogItem } from '../src/domain/types'

const root = resolve(import.meta.dirname, '..')
const radius = (value: string, expected: string, context: string) =>
  assert.equal(value, expected, `${context}: canonical radius`)

async function openPage(browser: Browser, baseUrl: string, slots: BuildState['slots']): Promise<Page> {
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
  await context.addInitScript(initial => {
    localStorage.setItem('buildplanner-state', JSON.stringify({ ...initial, slots: { ...initial.slots } }))
  }, { ...createEmptyBuildState(), slots })
  const page = await context.newPage()
  await page.goto(baseUrl)
  await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })
  return page
}

async function openDestinationDialog(page: Page, item: CatalogItem): Promise<void> {
  const search = page.locator('.build-search-row input[placeholder="Rechercher un équipement..."]')
  await search.fill(item.name)
  const card = page.locator(`.search-rich-card[data-search-item-id="${item.id}"]`)
  await card.waitFor({ state: 'visible' })
  await card.locator('.search-rich-card__equip').click()
  await page.getByRole('dialog', { name: 'Quel item remplacer ?' }).waitFor({ state: 'visible' })
}

async function verifyDestinationLayout(page: Page, count: number, incomingId: number, width: number, height: number, label: string) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  })
  await page.waitForFunction(() => {
    const dialog = document.querySelector<HTMLElement>('.equipment-replacement-card')
    if (!dialog || dialog.getBoundingClientRect().height <= 0) return false
    const surfaces = [...document.querySelectorAll<HTMLElement>('[data-liquid-overlay-panel]')]
      .filter(surface => !surface.closest('.bp-search-surface-suspended'))
    const surfaceIndex = surfaces.indexOf(dialog)
    return surfaceIndex >= 0 && Boolean(document.querySelector(`.dc-liquid-overlay-depth-veil[data-liquid-veil-for="overlay-${surfaceIndex}"]`))
  })
  return page.evaluate(({ count, incomingId, width, height, label }) => {
    const dialog = document.querySelector<HTMLElement>('.equipment-replacement-card')!
    const title = dialog.querySelector<HTMLElement>('.equipment-replacement-title')!
    const heading = title.querySelector<HTMLElement>('h2')!
    const close = dialog.querySelector<HTMLElement>('.item-set-dialog-close')!
    const head = dialog.querySelector<HTMLElement>('.equipment-replacement-head')!
    const options = dialog.querySelector<HTMLElement>('.equipment-replacement-options')!
    const groups = [...dialog.querySelectorAll<HTMLElement>('.equipment-replacement-destination')]
    const cards = groups.map(group => group.querySelector<HTMLElement>('.search-rich-card')!)
    const actions = cards.map(card => card.querySelector<HTMLElement>('.search-rich-card__equip')!)
    const dialogBox = dialog.getBoundingClientRect()
    const optionsBox = options.getBoundingClientRect()
    const rootStyle = getComputedStyle(document.querySelector<HTMLElement>('.app-shell')!)
    const dialogStyle = getComputedStyle(dialog)
    const optionsStyle = getComputedStyle(options)
    const surfaces = [...document.querySelectorAll<HTMLElement>('[data-liquid-overlay-panel]')]
      .filter(surface => !surface.closest('.bp-search-surface-suspended'))
    const replaceSurfaceIndex = surfaces.indexOf(dialog)
    const replaceVeil = document.querySelector<HTMLElement>(`.dc-liquid-overlay-depth-veil[data-liquid-veil-for="overlay-${replaceSurfaceIndex}"]`)
    const contextualCanvas = document.querySelector<HTMLCanvasElement>('.liquid-glass-contextual-overlay-layer')
    const replaceBackdrop = document.querySelector<HTMLElement>('.equipment-replacement-backdrop')
    const searchGrid = document.querySelector<HTMLElement>('.search-choice-workspace .search-choice-grid')!
    const searchSurface = document.querySelector<HTMLElement>('.search-choice-workspace')!
    const wasSuspended = searchSurface.classList.contains('bp-search-surface-suspended')
    const originalDisplay = searchSurface.style.display
    if (wasSuspended) {
      // The destination and Search card family share rendered CSS. Expose the
      // retained Search subtree synchronously for geometry/style measurement;
      // restore it before this task yields, so no frame or interaction sees A.
      searchSurface.classList.remove('bp-search-surface-suspended')
      searchSurface.style.removeProperty('display')
    }
    const searchTracks = getComputedStyle(searchGrid).gridTemplateColumns.split(/\s+/).filter(Boolean).map(value => Number.parseFloat(value))
    const replacementTracks = optionsStyle.gridTemplateColumns.split(/\s+/).filter(Boolean).map(value => Number.parseFloat(value))
    const searchCard = searchGrid.querySelector<HTMLElement>(`[data-search-item-id="${incomingId}"]`)!
    const searchAction = searchCard.querySelector<HTMLElement>('.search-rich-card__equip')!
    const searchHeading = searchCard.querySelector<HTMLElement>('.search-rich-card__identity h3')!
    const replacementHeading = cards[0]!.querySelector<HTMLElement>('.search-rich-card__identity h3')!
    const bounds = cards.map(card => card.getBoundingClientRect())
    const cardIds = cards.map(card => card.getAttribute('data-search-item-id') || '')
    const originalAlignItems = options.style.alignItems
    options.style.alignItems = 'start'
    const naturalCardHeights = cards.map(card => card.getBoundingClientRect().height)
    options.style.alignItems = originalAlignItems
    const naturalLayoutHeights = cards.map(card => card.getBoundingClientRect().height)
    const searchButtonStyle = getComputedStyle(searchAction)
    const replaceButtonStyle = getComputedStyle(actions[0]!)
    const searchHeadingStyle = getComputedStyle(searchHeading)
    const replacementHeadingStyle = getComputedStyle(replacementHeading)
    const result = {
      titleIntrinsicWidth: (() => {
        const previous = title.style.width
        title.style.width = 'max-content'
        const width = title.getBoundingClientRect().width
        title.style.width = previous
        return width
      })(),
      borderedBoxes: [dialog, ...dialog.querySelectorAll<HTMLElement>('.dc-frost-panel, .dc-frost-action')].map(element => {
        const box = element.getBoundingClientRect()
        return { className: element.className, x: box.x, y: box.y, width: box.width, height: box.height }
      }),
      headerGapSource: (() => {
        const previous = head.style.getPropertyValue('--dc-space-content')
        const priority = head.style.getPropertyPriority('--dc-space-content')
        head.style.setProperty('--dc-space-content', '9px')
        const changed = getComputedStyle(head).columnGap
        if (previous) head.style.setProperty('--dc-space-content', previous, priority)
        else head.style.removeProperty('--dc-space-content')
        return changed
      })(),
      headerHeightSource: (() => {
        const previous = dialog.style.getPropertyValue('--dc-action-control-size')
        const priority = dialog.style.getPropertyPriority('--dc-action-control-size')
        dialog.style.setProperty('--dc-action-control-size', '36px')
        const changed = {
          row: getComputedStyle(dialog).gridTemplateRows.split(/\s+/)[0],
          minimum: getComputedStyle(head).minHeight,
          title: getComputedStyle(title).height,
        }
        if (previous) dialog.style.setProperty('--dc-action-control-size', previous, priority)
        else dialog.style.removeProperty('--dc-action-control-size')
        return changed
      })(),
      count: groups.length,
      labels: groups.map(group => group.getAttribute('aria-label') || ''),
      visibleSlotNames: groups.map(group => group.innerText),
      groupColumns: groups.map(group => getComputedStyle(group).gridColumnStart),
      dialog: { x: dialogBox.x, y: dialogBox.y, width: dialogBox.width, height: dialogBox.height,
        scrollWidth: dialog.scrollWidth, clientWidth: dialog.clientWidth,
        scrollHeight: dialog.scrollHeight, clientHeight: dialog.clientHeight },
      viewport: { width, height },
      safeInset: Number.parseFloat(dialogStyle.getPropertyValue('--equipment-replacement-safe-inset')),
      liquidInset: Number.parseFloat(dialogStyle.paddingLeft),
      row: { x: optionsBox.x, y: optionsBox.y, width: optionsBox.width, height: optionsBox.height,
        scrollWidth: options.scrollWidth, clientWidth: options.clientWidth, tracks: replacementTracks,
        padding: [optionsStyle.paddingTop, optionsStyle.paddingRight, optionsStyle.paddingBottom, optionsStyle.paddingLeft],
        columnGap: optionsStyle.columnGap, rowGap: optionsStyle.rowGap },
      cards: bounds.map(box => ({ x: box.x, y: box.y, width: box.width, height: box.height,
        right: box.right, bottom: box.bottom })),
      cardHeights: bounds.map(box => box.height),
      cardIds,
      naturalCardHeights,
      naturalLayoutHeights,
      cardContentBounds: cards.map(card => {
        const content = card.querySelector<HTMLElement>('.search-rich-card__content')!.getBoundingClientRect()
        return { top: content.top, bottom: content.bottom }
      }),
      gridMechanism: {
        searchDisplay: getComputedStyle(searchGrid).display,
        searchAlignItems: getComputedStyle(searchGrid).alignItems,
        searchAlignContent: getComputedStyle(searchGrid).alignContent,
        replaceDisplay: optionsStyle.display,
        replaceAlignItems: optionsStyle.alignItems,
        replaceAlignContent: optionsStyle.alignContent,
        destinationDisplay: getComputedStyle(groups[0]!).display,
        destinationAlignItems: getComputedStyle(groups[0]!).alignItems,
        destinationTemplateRows: getComputedStyle(groups[0]!).gridTemplateRows,
      },
      cardWidthFromSearch: searchCard.getBoundingClientRect().width,
      cardWidthFromReplace: cards[0]!.getBoundingClientRect().width,
      cardOuterEdgeClearance: Math.min(
        bounds[0]!.left - dialogBox.left,
        dialogBox.right - bounds[0]!.right,
        bounds[0]!.top - dialogBox.top,
        dialogBox.bottom - bounds[0]!.bottom,
      ),
      componentParity: {
        sourceRootClass: searchCard.className,
        replaceRootClass: cards[0]!.className,
        sourceSurfaceRadius: searchButtonStyle.borderTopLeftRadius,
        replaceSurfaceRadius: replaceButtonStyle.borderTopLeftRadius,
        sourceSurfaceClass: searchAction.className,
        replaceSurfaceClass: actions[0]!.className,
        sourceHeading: [searchHeadingStyle.fontFamily, searchHeadingStyle.fontSize, searchHeadingStyle.fontWeight, searchHeadingStyle.lineHeight, searchHeadingStyle.color],
        replaceHeading: [replacementHeadingStyle.fontFamily, replacementHeadingStyle.fontSize, replacementHeadingStyle.fontWeight, replacementHeadingStyle.lineHeight, replacementHeadingStyle.color],
      },
      header: {
        titleText: heading.textContent?.trim(),
        dialogAccessibleName: dialog.getAttribute('aria-label'),
        minimumUsefulWidth: title.getBoundingClientRect().width + close.getBoundingClientRect().width + (2 * Number.parseFloat(getComputedStyle(head).columnGap)),
        childCount: head.children.length,
        height: head.getBoundingClientRect().height,
        sharedActionSize: getComputedStyle(head).getPropertyValue('--dc-action-control-size').trim(),
        titleHeight: title.getBoundingClientRect().height,
        titleWidth: title.getBoundingClientRect().width,
        titleVerticalOffset: title.getBoundingClientRect().y - head.getBoundingClientRect().y,
        closeVerticalOffset: close.getBoundingClientRect().y - head.getBoundingClientRect().y,
        headingVerticalCenterOffset: heading.getBoundingClientRect().y + heading.getBoundingClientRect().height / 2
          - (title.getBoundingClientRect().y + title.getBoundingClientRect().height / 2),
        headingOverflow: heading.scrollWidth > heading.clientWidth + 1,
        headingLines: Math.round(heading.getBoundingClientRect().height / Number.parseFloat(getComputedStyle(heading).lineHeight)),
        titleClass: title.className,
        titleRadius: getComputedStyle(title).borderTopLeftRadius,
        closeWidth: close.getBoundingClientRect().width,
        closeHeight: close.getBoundingClientRect().height,
        closeRadius: getComputedStyle(close).borderTopLeftRadius,
        gridColumns: getComputedStyle(head).gridTemplateColumns,
        gap: getComputedStyle(head).columnGap,
        titleStyle: [getComputedStyle(heading).fontFamily, getComputedStyle(heading).fontSize, getComputedStyle(heading).fontWeight, getComputedStyle(heading).lineHeight],
      },
      outerRadius: dialogStyle.borderTopLeftRadius,
      contour: {
        borderWidth: dialogStyle.borderWidth,
        borderStyle: dialogStyle.borderStyle,
        outlineWidth: dialogStyle.outlineWidth,
        outlineStyle: dialogStyle.outlineStyle,
        boxShadow: dialogStyle.boxShadow,
        backgroundColor: dialogStyle.backgroundColor,
        before: (() => {
          const style = getComputedStyle(dialog, '::before')
          return { content: style.content, borderWidth: style.borderWidth, outlineStyle: style.outlineStyle, boxShadow: style.boxShadow }
        })(),
        after: (() => {
          const style = getComputedStyle(dialog, '::after')
          return { content: style.content, borderWidth: style.borderWidth, outlineStyle: style.outlineStyle, boxShadow: style.boxShadow }
        })(),
        wrapper: { opacity: getComputedStyle(dialog.parentElement!).opacity, filter: getComputedStyle(dialog.parentElement!).filter, backdropFilter: getComputedStyle(dialog.parentElement!).backdropFilter, backgroundColor: getComputedStyle(dialog.parentElement!).backgroundColor },
        backdrop: (() => {
          const style = getComputedStyle(replaceBackdrop!)
          const bounds = replaceBackdrop!.getBoundingClientRect()
          return { exists: true, x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height,
            opacity: style.opacity, backgroundColor: style.backgroundColor, filter: style.filter,
            backdropFilter: style.backdropFilter, pointerEvents: style.pointerEvents, zIndex: style.zIndex }
        })(),
        replaceLiquidVeil: (() => {
          const style = getComputedStyle(replaceVeil!)
          const bounds = replaceVeil!.getBoundingClientRect()
          return { exists: true, id: replaceVeil!.dataset.liquidVeilFor,
            surfaceIndex: replaceSurfaceIndex,
            x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height,
            borderRadius: style.borderTopLeftRadius, backdropFilter: style.backdropFilter,
            backgroundColor: style.backgroundColor, borderWidth: style.borderWidth,
            boxShadow: style.boxShadow, pointerEvents: style.pointerEvents,
            zIndex: style.zIndex, isBeforeContextualCanvas: replaceVeil!.parentElement === contextualCanvas?.parentElement
              && Boolean(contextualCanvas && (replaceVeil!.compareDocumentPosition(contextualCanvas) & Node.DOCUMENT_POSITION_FOLLOWING)) }
        })(),
        titleSurface: {
          className: title.className,
          frostSurface: title.hasAttribute('data-frost-surface'),
          backgroundColor: getComputedStyle(title).backgroundColor,
          borderWidth: getComputedStyle(title).borderWidth,
          borderStyle: getComputedStyle(title).borderStyle,
          outlineStyle: getComputedStyle(title).outlineStyle,
          boxShadow: getComputedStyle(title).boxShadow,
          bounds: { x: title.getBoundingClientRect().x, y: title.getBoundingClientRect().y, right: title.getBoundingClientRect().right, bottom: title.getBoundingClientRect().bottom },
        },
        rendererAncestors: (() => {
          const canvas = document.querySelector<HTMLCanvasElement>('.liquid-glass-contextual-overlay-layer')!
          const chain: Array<{ tagName: string; className: string; overflowX: string; overflowY: string; contain: string; transform: string; filter: string; opacity: string }> = []
          let parent = canvas.parentElement
          while (parent && parent !== document.body.parentElement) {
            const style = getComputedStyle(parent)
            chain.push({ tagName: parent.tagName, className: parent.className.toString(), overflowX: style.overflowX, overflowY: style.overflowY, contain: style.contain, transform: style.transform, filter: style.filter, opacity: style.opacity })
            parent = parent.parentElement
          }
          return chain
        })(),
        canvasPlanes: ['.liquid-glass-overlay-layer', '.liquid-glass-contextual-overlay-layer'].map(selector => {
          const canvas = document.querySelector<HTMLCanvasElement>(selector)!
          const style = getComputedStyle(canvas)
          const box = canvas.getBoundingClientRect()
          return { selector, zIndex: style.zIndex, opacity: style.opacity, filter: style.filter, mixBlendMode: style.mixBlendMode, pointerEvents: style.pointerEvents, x: box.x, y: box.y, width: box.width, height: box.height }
        }),
        receiverPlane: dialog.dataset.dcOverlayPlane,
      },
      referenceContour: {
        borderWidth: getComputedStyle(searchSurface).borderWidth,
        borderStyle: getComputedStyle(searchSurface).borderStyle,
        outlineStyle: getComputedStyle(searchSurface).outlineStyle,
        boxShadow: getComputedStyle(searchSurface).boxShadow,
        backgroundColor: getComputedStyle(searchSurface).backgroundColor,
        dataPlane: searchSurface.dataset.dcOverlayPlane || 'base',
        dataLiquidOverlay: searchSurface.hasAttribute('data-liquid-overlay-panel'),
      },
      appMargin: Number.parseFloat(rootStyle.getPropertyValue('--bp-geo-margin')),
      cardRadii: actions.map(action => getComputedStyle(action).borderTopLeftRadius),
      hasInternalScrollHost: Boolean(dialog.querySelector('.equipment-replacement-content, .equipment-replacement-list')),
      theme: document.documentElement.dataset.theme || 'dark',
      label,
    }
    if (wasSuspended) {
      searchSurface.classList.add('bp-search-surface-suspended')
      searchSurface.style.display = originalDisplay
    }
    return result
  }, { count, incomingId, width, height, label })
}

test('Replace renders the SearchRichItemCard family in guarded 2/6 rows with Search tracks and safe intrinsic bounds', { timeout: 300_000 }, async () => {
  const appSource = readFileSync(resolve(root, 'src/App.vue'), 'utf8')
  const css = readFileSync(resolve(root, 'src/style.css'), 'utf8')
  const replacementStart = css.indexOf('.equipment-replacement-backdrop')
  const replacementEnd = css.indexOf('.item-set-conflict-backdrop', replacementStart)
  assert.ok(replacementStart >= 0 && replacementEnd > replacementStart, 'Replace assertions remain bounded to its own CSS')
  const replacementCss = css.slice(replacementStart, replacementEnd)
  assert.match(appSource, /<DcLiquidOverlay :ref="setEquipmentReplacementDialogRoot" class="equipment-replacement-card"/,
    'the chooser uses the public primitive rather than a hand-written renderer marker')
  assert.doesNotMatch(appSource, /<section[^>]*equipment-replacement-card/)
  assert.doesNotMatch(replacementCss, /equipment-replacement-card\.glass-surface/)
  const replacementBackdropRule = replacementCss.match(/\.equipment-replacement-backdrop\s*\{([^}]*)\}/)?.[1]
  assert.ok(replacementBackdropRule, 'Replace retains its dedicated full-screen backdrop layer')
  assert.match(replacementBackdropRule, /backdrop-filter:\s*blur\(10px\)/,
    'the full-screen Replace backdrop preserves the human-required background blur')
  assert.match(replacementBackdropRule, /-webkit-backdrop-filter:\s*blur\(10px\)/,
    'the full-screen Replace backdrop preserves its existing prefixed blur recipe')
  assert.doesNotMatch(replacementBackdropRule, /(?:^|[;\s])filter\s*:/,
    'Replace blurs the scene behind the backdrop without filtering the Liquid content')
  assert.match(appSource, /<SearchRichItemCard[\s\S]*?@equip="chooseEquipmentReplacement\(candidate\.slot\.key\)"[\s\S]*?@open-set="openItemSet"/)
  assert.doesNotMatch(appSource, /equipment-replacement-choice|equipment-replacement-content/)
  assert.doesNotMatch(replacementCss, /820px|260px|320px|overflow-y:\s*auto|equipment-replacement-choice|padding-(?:inline-end|block-end)/)
  assert.match(replacementCss, /\.equipment-replacement-options\s*\{[^}]*align-content:\s*start;[^}]*align-items:\s*stretch;/)
  assert.match(replacementCss, /\.equipment-replacement-destination\s*\{[^}]*display:\s*grid;[^}]*grid-template-rows:\s*minmax\(0,\s*1fr\);[^}]*align-items:\s*stretch;/)
  assert.doesNotMatch(replacementCss.match(/\.equipment-replacement-destination\s*\{[^}]*\}/)?.[0] || '', /height\s*:|min-height\s*:/)
  const server = await createServer({ configFile: resolve(root, 'vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port: 0, strictPort: false } })
  let browser: Browser | undefined
  const pages: Page[] = []
  try {
    await server.listen()
    const address = server.httpServer?.address()
    assert.ok(address && typeof address !== 'string')
    const baseUrl = `http://127.0.0.1:${address.port}`
    const response = await fetch(`${baseUrl}/__dofus-companion/catalog.json`)
    assert.equal(response.ok, true)
    const catalog = await response.json() as CatalogData
    const index = createEquipmentSearchIndex(catalog.items, catalog.itemSets)
    const offered = index.rows.map(row => row.item)
    const reachableMultiDestinationCounts = new Set(offered
      .map(item => itemCompatibleSlots(item).length)
      .filter(count => count > 1))
    assert.deepEqual([...reachableMultiDestinationCounts].sort((a, b) => a - b), [2, 6],
      'reachable multi-destination counts remain exactly the reviewed ring and Dofus compositions')
    const ringOne = catalog.items['26007']!
    assert.equal(ringOne.name, 'Ceste de Ravageur', 'the tallest current Search ring witness remains present')
    assert.ok(offered.some(item => item.id === ringOne.id))
    assert.ok(BUILD_SLOTS.find(slot => slot.key === 'ring1')!.accepts(ringOne))
    const ringTwo = offered.find(item => item.id !== ringOne.id && BUILD_SLOTS.find(slot => slot.key === 'ring2')!.accepts(item))!
    const ringIncoming = offered
      .filter(item => item.id !== ringOne.id && item.id !== ringTwo.id && BUILD_SLOTS.find(slot => slot.key === 'ring1')!.accepts(item) && BUILD_SLOTS.find(slot => slot.key === 'ring2')!.accepts(item))
      .sort((left, right) => right.name.length - left.name.length)[0]!

    const dofusSlots = BUILD_SLOTS.filter(slot => slot.key.startsWith('dofus'))
    const abyssal = catalog.items['18043']!
    assert.equal(abyssal.name, 'Dofus Abyssal', 'the audited Dofus/Trophy witness remains present')
    const allSixDofus = offered.filter(item => dofusSlots.every(slot => slot.accepts(item)))
    assert.ok(allSixDofus.some(item => item.id === abyssal.id))
    const equippedDofus = [abyssal, ...allSixDofus.filter(item => item.id !== abyssal.id)].slice(0, 6)
    const incomingDofus = allSixDofus.find(item => !equippedDofus.some(equipped => equipped.id === item.id))!
    assert.equal(equippedDofus.length, 6)
    assert.ok(incomingDofus)

    browser = await chromium.launch({ channel: 'msedge', headless: true })
    const scenarios = [
      { label: 'two ring destinations / tallest ring', slots: { ring1: ringOne.id, ring2: ringTwo.id }, item: ringIncoming, count: 2 },
      { label: 'six Dofus destinations / Dofus Abyssal witness', slots: Object.fromEntries(dofusSlots.map((slot, i) => [slot.key, equippedDofus[i]!.id])), item: incomingDofus, count: 6 },
    ]
    const headerSignatures = new Map<string, unknown>()
    for (const scenario of scenarios) {
      const page = await openPage(browser, baseUrl, scenario.slots)
      pages.push(page)
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      await openDestinationDialog(page, scenario.item)
      for (const [width, height] of [[1920, 1080], [1921, 1081], [2560, 1440], [2561, 1441], [3840, 2160], [3841, 2161]]) {
        await page.setViewportSize({ width, height })
        await page.waitForFunction(expectedWidth => getComputedStyle(document.querySelector('.app-shell')!).getPropertyValue('--bp-geo-width').trim() === `${expectedWidth}px`, width)
        for (const theme of ['dark', 'light'] as const) {
          await page.evaluate(value => { document.documentElement.dataset.theme = value }, theme)
          const result = await verifyDestinationLayout(page, scenario.count, scenario.item.id, width, height, `${scenario.label}/${width}/${theme}`)
          const primitive = await page.locator('.equipment-replacement-card').evaluate(element => ({
            tag: element.tagName,
            shared: element.classList.contains('dc-liquid-overlay'),
            legacy: element.classList.contains('glass-surface'),
            composition: (element as HTMLElement).dataset.liquidComposition,
            role: element.getAttribute('role'),
            modal: element.getAttribute('aria-modal'),
          }))
          assert.deepEqual(primitive, { tag: 'SECTION', shared: true, legacy: false, composition: 'overlay', role: 'dialog', modal: 'true' },
            `${result.label}: the real shared section owns the Liquid shell without an extra wrapper`)
          const registered = await page.evaluate(async () => {
            const { BuildPlannerLiquidAdapter } = await import('/src/adapters/liquid/BuildPlannerLiquidAdapter.ts')
            const root = document.querySelector('.equipment-replacement-card')!
            return new BuildPlannerLiquidAdapter().measureScene().overlaySurfaces
              .filter(surface => surface.key === root)
              .map(surface => ({ plane: surface.overlayPlane, radius: surface.radius, rect: surface.rect }))
          })
          assert.equal(registered.length, 1, `${result.label}: the actual adapter registers the chooser exactly once`)
          assert.equal(registered[0]!.plane, 'contextual', `${result.label}: the primitive keeps the contextual pass`)
          assert.equal(registered[0]!.radius, 18, `${result.label}: DOM and renderer share the envelope radius`)
          assert.deepEqual(registered[0]!.rect, {
            x: result.dialog.x, y: result.dialog.y, width: result.dialog.width, height: result.dialog.height,
          }, `${result.label}: the adapter measures the real primitive DOM rectangle`)
          assert.equal(await page.locator(`.dc-liquid-overlay-depth-veil[data-liquid-veil-for="${result.contour.replaceLiquidVeil.id}"]`).count(), 1,
            `${result.label}: no duplicate veil is created for the shared shell`)
          assert.equal(result.count, scenario.count, `${result.label}: exact supported destination count`)
          assert.equal(result.hasInternalScrollHost, false, `${result.label}: no internal scroll host`)
          assert.deepEqual(result.row.tracks, (await page.locator('.search-choice-workspace .search-choice-grid').evaluate(element => getComputedStyle(element).gridTemplateColumns.split(/\s+/).filter(Boolean).map(value => Number.parseFloat(value)))).slice(0, scenario.count * 2 - 1), `${result.label}: exact prefix of Search card and spacer tracks`)
          assert.equal(result.row.tracks.length, scenario.count * 2 - 1, `${result.label}: one row contains only card tracks and their Search spacers`)
          const requiredCardTrackWidth = result.row.tracks.reduce((total, track) => total + track, 0)
          assert.equal(result.groupColumns.join(','), Array.from({ length: scenario.count }, (_, index) => String(index * 2 + 1)).join(','), `${result.label}: cards occupy one explicit row of alternating Search track columns`)
          assert.ok(result.labels.every(value => value.includes('Destination à remplacer') && value.includes(scenario.item.name)), `${result.label}: nonvisual destination context is supplied to each choice group`)
          assert.ok(result.visibleSlotNames.every(value => !value.includes('Destination à remplacer') && !value.includes('Anneau 1') && !value.includes('Anneau 2') && !value.includes('Dofus 1')), `${result.label}: no visible slot label was added to the Search card`)
          radius(result.outerRadius, '18px', result.label)
          for (const box of result.borderedBoxes) {
            for (const property of ['x', 'y', 'width', 'height'] as const) {
              assert.equal(Number.isInteger(box[property]), true, `${result.label}: ${box.className} ${property} is an integer CSS pixel`)
            }
          }
          assert.equal(result.dialog.x, Math.floor((width - result.dialog.width) / 2), `${result.label}: odd horizontal remainder stays outside the Liquid border`)
          assert.equal(result.dialog.y, Math.floor((height - result.dialog.height) / 2), `${result.label}: odd vertical remainder stays outside the Liquid border`)
          assert.ok(Math.abs(result.contour.titleSurface.bounds.x + (result.contour.titleSurface.bounds.right - result.contour.titleSurface.bounds.x) / 2
            - (result.dialog.x + result.dialog.width / 2)) <= .5, `${result.label}: the caption remains optically centered`)
          assert.equal(result.headerGapSource, '9px', `${result.label}: the header gap consumes the shared functional-content token`)
          assert.equal(result.contour.titleSurface.bounds.right - result.contour.titleSurface.bounds.x, Math.ceil(result.titleIntrinsicWidth), `${result.label}: title width is the loaded-font intrinsic width rounded up, not an invented fixed width`)
          radius(result.header.titleRadius, '10px', `${result.label} title`)
          radius(result.header.closeRadius, '10px', `${result.label} close`)
          assert.equal(result.header.childCount, 2, `${result.label}: invariant title/close header structure`)
          assert.equal(result.header.sharedActionSize, '32px', `${result.label}: the public compact command metric is 32px`)
          assert.deepEqual(result.headerHeightSource, { row: '36px', minimum: '36px', title: '36px' }, `${result.label}: Grid row, header constraint and caption consume the shared command metric`)
          assert.equal(result.header.height, 32, `${result.label}: header uses the shared compact command height`)
          assert.equal(result.header.titleHeight, 32, `${result.label}: caption uses the shared compact command height`)
          assert.equal(result.header.titleVerticalOffset, 0, `${result.label}: caption fills the header vertically`)
          assert.equal(result.header.closeVerticalOffset, 0, `${result.label}: close aligns with the compact caption`)
          assert.equal(result.header.headingVerticalCenterOffset, 0, `${result.label}: Heading remains vertically centered`)
          assert.equal(result.header.closeWidth, 32, `${result.label}: canonical close width`)
          assert.equal(result.header.closeHeight, 32, `${result.label}: canonical close height`)
          assert.equal(result.header.headingOverflow, false, `${result.label}: title remains untruncated on one line`)
          assert.equal(result.header.headingLines, 1, `${result.label}: title stays on one line`)
          assert.equal(result.header.titleText, 'Quel item remplacer ?', `${result.label}: title stays invariant without object name or count`)
          assert.equal(result.header.dialogAccessibleName, 'Quel item remplacer ?', `${result.label}: accessible dialog name matches its invariant heading`)
          assert.equal(result.header.gap, '8px', `${result.label}: existing title/close header gap`)
          assert.equal(result.liquidInset, 9, `${result.label}: shared Liquid edge/inset remains 1 + 8px`)
          assert.equal(result.row.columnGap, '0px', `${result.label}: integer Search spacer tracks own the card gaps`)
          assert.deepEqual(result.row.padding, ['0px', '0px', '0px', '0px'], `${result.label}: no scroll-specific reserve`)
          assert.ok(result.cards.every(card => Math.abs(card.y - result.cards[0]!.y) < .5), `${result.label}: every destination is in one row`)
          assert.ok(result.cards.every(card => Math.abs(card.height - result.cards[0]!.height) < .5), `${result.label}: all Search cards stretch to the tallest card's grid row height`)
          const tallestIntrinsicHeight = Math.max(...result.naturalCardHeights)
          assert.ok(result.cards.every(card => Math.abs(card.height - tallestIntrinsicHeight) < .5), `${result.label}: shared row size is exactly the tallest intrinsic Search card height`)
          assert.deepEqual(result.naturalLayoutHeights, result.cardHeights, `${result.label}: restoring Search-style stretch restores equal rendered heights`)
          assert.ok(result.naturalCardHeights.includes(tallestIntrinsicHeight), `${result.label}: natural max-content measurement is taken from a rendered Search card`)
          assert.equal(result.gridMechanism.searchDisplay, 'grid', `${result.label}: Search uses CSS Grid for card rows`)
          assert.equal(result.gridMechanism.searchAlignItems, 'stretch', `${result.label}: Search grid stretches its cards to the row track`)
          assert.equal(result.gridMechanism.searchAlignContent, 'start', `${result.label}: Search row tracks remain content-sized`)
          assert.equal(result.gridMechanism.replaceDisplay, result.gridMechanism.searchDisplay, `${result.label}: Replace uses the same grid mechanism`)
          assert.equal(result.gridMechanism.replaceAlignItems, result.gridMechanism.searchAlignItems, `${result.label}: Replace stretches row items as Search does`)
          assert.equal(result.gridMechanism.replaceAlignContent, result.gridMechanism.searchAlignContent, `${result.label}: Replace preserves Search's content-sized row alignment`)
          assert.equal(result.gridMechanism.destinationDisplay, 'grid', `${result.label}: destination semantics relay the outer track using CSS Grid`)
          assert.equal(result.gridMechanism.destinationAlignItems, 'stretch', `${result.label}: inner Search card fills its row naturally`)
          assert.ok(result.cardContentBounds.every(content => content.bottom <= result.cards[0]!.bottom + .5), `${result.label}: Search card content is not clipped by stretching`)
          assert.ok(Math.abs(result.cards[0]!.x - (result.row.x)) < 1, `${result.label}: two/six card row is start-aligned to its useful content area`)
          assert.ok(result.cards.every(card => card.x >= result.dialog.x + result.liquidInset - 1 && card.right <= result.dialog.x + result.dialog.width - result.liquidInset + 1), `${result.label}: cards fit the useful dialog width`)
          assert.ok(Math.abs(result.dialog.width - Math.max(requiredCardTrackWidth, result.header.minimumUsefulWidth) - 2 * result.liquidInset) <= 1,
            `${result.label}: dialog width is the natural max of invariant header and Search-card row plus Liquid inset`)
          assert.ok(result.dialog.x >= result.safeInset - .5 && result.dialog.x + result.dialog.width <= width - result.safeInset + .5, `${result.label}: outer dialog respects projected safe horizontal bounds`)
          assert.ok(result.dialog.y >= result.safeInset - .5 && result.dialog.y + result.dialog.height <= height - result.safeInset + .5, `${result.label}: outer dialog respects projected safe vertical bounds`)
          assert.ok(result.dialog.scrollWidth <= result.dialog.clientWidth + 1 && result.dialog.scrollHeight <= result.dialog.clientHeight + 1, `${result.label}: no dialog overflow requiring scroll`)
          assert.ok(result.row.scrollWidth <= result.row.clientWidth + 1, `${result.label}: no horizontal row overflow`)
          assert.equal(result.contour.borderWidth, '0px', `${result.label}: no local CSS border duplicates the renderer edge`)
          assert.equal(result.contour.borderStyle, 'none', `${result.label}: no CSS border contour remains`)
          assert.equal(result.contour.outlineStyle, 'none', `${result.label}: no outline duplicates the material edge`)
          assert.equal(result.contour.boxShadow, 'none', `${result.label}: no local shadow/halo duplicates the material edge`)
          assert.equal(result.contour.backgroundColor, 'rgba(0, 0, 0, 0)', `${result.label}: dialog background is transparent`)
          assert.equal(result.contour.before.content, 'none', `${result.label}: no ::before contour`)
          assert.equal(result.contour.after.content, 'none', `${result.label}: no ::after contour`)
          assert.equal(result.contour.wrapper.opacity, '1', `${result.label}: wrapper does not attenuate the Liquid output`)
          assert.equal(result.contour.wrapper.filter, 'none', `${result.label}: wrapper does not filter the Liquid output`)
          assert.equal(result.contour.wrapper.backdropFilter, 'none', `${result.label}: no wrapper blur composites over the Liquid surface`)
          assert.equal(result.contour.wrapper.backgroundColor, 'rgba(0, 0, 0, 0)', `${result.label}: modal wrapper does not paint an opaque layer over the renderer`)
          assert.deepEqual(result.contour.backdrop, {
            exists: true, x: 0, y: 0, width, height, opacity: '1', backgroundColor: 'rgba(0, 0, 0, 0)',
            filter: 'none', backdropFilter: 'blur(10px)', pointerEvents: 'none', zIndex: '1000',
          }, `${result.label}: the transparent viewport-sized Replace backdrop retains the human-required global blur below Liquid`)
          assert.equal(result.contour.replaceLiquidVeil.id, `overlay-${result.contour.replaceLiquidVeil.surfaceIndex}`,
            `${result.label}: the veil ID maps to the single Replace surface registered in the shared renderer`)
          assert.deepEqual({ ...result.contour.replaceLiquidVeil, x: undefined, y: undefined, width: undefined, height: undefined }, {
            exists: true, id: `overlay-${result.contour.replaceLiquidVeil.surfaceIndex}`,
            surfaceIndex: result.contour.replaceLiquidVeil.surfaceIndex,
            x: undefined, y: undefined, width: undefined, height: undefined,
            borderRadius: '18px', backdropFilter: 'blur(10px)', backgroundColor: 'rgba(0, 0, 0, 0)',
            borderWidth: '0px', boxShadow: 'none', pointerEvents: 'none', zIndex: '1001', isBeforeContextualCanvas: true,
          }, `${result.label}: one shared contextual Liquid veil retains the canonical recipe`)
          const veil = result.contour.replaceLiquidVeil
          assert.ok(Math.abs(veil.x - result.dialog.x) <= .5
            && Math.abs(veil.y - result.dialog.y) <= .5
            && Math.abs(veil.x + veil.width - (result.dialog.x + result.dialog.width)) <= .5
            && Math.abs(veil.y + veil.height - (result.dialog.y + result.dialog.height)) <= .5,
          `${result.label}: shared veil edges match the Replace surface within the renderer's half-pixel raster rounding`)
          assert.equal(result.contour.titleSurface.frostSurface, false, `${result.label}: the distinct title Frost does not enter the Liquid receiver registry`)
          assert.ok(result.contour.titleSurface.className.split(/\s+/).includes('dc-frost-panel'), `${result.label}: title retains its separate shared Frost material`)
          assert.equal(result.contour.titleSurface.borderWidth, '1px', `${result.label}: the separate header Frost owns its expected internal rim`)
          assert.notEqual(result.contour.titleSurface.boxShadow, 'none', `${result.label}: the separate header Frost keeps its own material shadow`)
          assert.equal(result.contour.titleSurface.outlineStyle, 'none', `${result.label}: title Frost has no focus outline when unfocused`)
          assert.ok(result.contour.titleSurface.bounds.x >= result.dialog.x + result.liquidInset - .5
            && result.contour.titleSurface.bounds.y >= result.dialog.y + result.liquidInset - .5
            && result.contour.titleSurface.bounds.right <= result.dialog.x + result.dialog.width - result.liquidInset + .5,
          `${result.label}: header Frost is an inset child, not a duplicate edge on the outer Liquid contour`)
          assert.ok(result.contour.rendererAncestors.filter(parent => parent.tagName !== 'BODY').every(parent => parent.overflowX !== 'hidden' && parent.overflowX !== 'clip' && parent.overflowY !== 'hidden' && parent.overflowY !== 'clip' && parent.contain === 'none' && parent.transform === 'none' && parent.filter === 'none' && parent.opacity === '1'), `${result.label}: no application shell ancestor clips/composites the renderer`)
          assert.ok(result.contour.rendererAncestors.filter(parent => parent.tagName === 'BODY').every(parent => parent.transform === 'none' && parent.filter === 'none' && parent.opacity === '1'), `${result.label}: document body does not establish a transformed/clipped containing block for the viewport-sized fixed canvas`)
          assert.deepEqual(result.contour.canvasPlanes.map(plane => plane.selector), ['.liquid-glass-overlay-layer', '.liquid-glass-contextual-overlay-layer'])
          assert.ok(result.contour.canvasPlanes.every(plane => plane.opacity === '1' && plane.filter === 'none' && plane.mixBlendMode === 'normal' && plane.pointerEvents === 'none' && plane.x === 0 && plane.y === 0 && plane.width === width && plane.height === height), `${result.label}: shared Liquid canvases span the viewport without clipping/compositing overrides`)
          assert.equal(result.contour.canvasPlanes[0]!.zIndex, '84', `${result.label}: canonical base overlay canvas remains at its plane`)
          assert.equal(result.contour.canvasPlanes[1]!.zIndex, '1001', `${result.label}: contextual renderer is above the Replace backdrop`)
          assert.equal(result.contour.receiverPlane, 'contextual', `${result.label}: modal keeps the layer required by R3A`)
          assert.equal(result.referenceContour.dataPlane, 'base', `${result.label}: canonical Search workspace remains on the base overlay plane`)
          assert.equal(result.referenceContour.dataLiquidOverlay, true, `${result.label}: Search reference is a measured shared Liquid overlay surface`)
          assert.equal(result.referenceContour.borderWidth, '0px', `${result.label}: canonical Search contour has no CSS border`)
          assert.equal(result.referenceContour.outlineStyle, 'none', `${result.label}: canonical Search contour has no outline`)
          assert.equal(result.referenceContour.boxShadow, 'none', `${result.label}: canonical Search contour has no local shadow`)
          assert.equal(result.referenceContour.backgroundColor, 'rgba(0, 0, 0, 0)', `${result.label}: canonical Search surface keeps transparent CSS fill`)
          assert.deepEqual(result.cardRadii, Array(scenario.count).fill('10px'), `${result.label}: shared Search cards remain internal 10px surfaces`)
          assert.equal(result.cardWidthFromReplace, Math.round(192 * width / 1920), `${result.label}: Replace card uses projected Search width`)
          assert.equal(result.cardWidthFromSearch, result.cardWidthFromReplace, `${result.label}: current Search result and destination card widths match`)
          assert.equal(result.componentParity.sourceRootClass, result.componentParity.replaceRootClass, `${result.label}: same SearchRichItemCard root family`)
          assert.equal(result.componentParity.sourceSurfaceClass, result.componentParity.replaceSurfaceClass, `${result.label}: same shared Frost action family`)
          assert.equal(result.componentParity.sourceSurfaceRadius, result.componentParity.replaceSurfaceRadius, `${result.label}: same shared material/radius contract`)
          assert.deepEqual(result.componentParity.sourceHeading, result.componentParity.replaceHeading, `${result.label}: typography roles match the live Search card`)
          const gapDistances = result.cards.slice(1).map((card, index) => Math.round(card.x - result.cards[index]!.right))
          assert.deepEqual(gapDistances, result.row.tracks.filter((_, index) => index % 2 === 1), `${result.label}: measured gaps reproduce Search's integer remainder distribution`)
          const headerKey = `${width}/${theme}`
          const signature = { ...result.header, titleWidth: undefined, gridColumns: undefined }
          const previous = headerSignatures.get(headerKey)
          if (previous) assert.deepEqual(signature, previous, `${result.label}: 2/6 destination counts use the same header presentation`)
          else headerSignatures.set(headerKey, signature)
          if (width === 1920 && theme === 'dark') {
            const first = page.locator('.equipment-replacement-destination .search-rich-card__equip').first()
            const before = await first.boundingBox()
            await page.keyboard.press('Shift+Tab')
            await page.keyboard.press('Tab')
            const focus = await first.evaluate(element => ({ visible: element.matches(':focus-visible'), radius: getComputedStyle(element).borderTopLeftRadius }))
            assert.equal(focus.visible, true, `${result.label}: shared keyboard focus remains available`)
            assert.ok(result.cardOuterEdgeClearance >= 9, `${result.label}: focused card remains separated from the outer Liquid edge by the shared inset`)
            radius(focus.radius, '10px', `${result.label} keyboard focus`)
            assert.deepEqual(await first.boundingBox(), before, `${result.label}: focus does not move the Search card`)
          }
          if (width === 1920 && theme === 'dark') {
            const pointerX = result.dialog.x + result.dialog.width / 2
            const pointerY = result.dialog.y + 8
            await page.mouse.move(pointerX, pointerY)
            await page.waitForFunction(({ x, y }) => {
              const orb = document.querySelector<HTMLElement>('.liquid-cursor-orb')
              return orb?.style.left === `${x}px` && orb.style.top === `${y}px`
            }, { x: pointerX, y: pointerY })
            const pointer = await page.locator('.liquid-cursor-orb').evaluate(element => ({ visibility: getComputedStyle(element).visibility, left: (element as HTMLElement).style.left, top: (element as HTMLElement).style.top }))
            assert.equal(pointer.visibility, 'hidden', `${result.label}: the cursor reference remains visually hidden`)
            assert.deepEqual([pointer.left, pointer.top], [`${pointerX}px`, `${pointerY}px`], `${result.label}: the shared document pointer reaches the renderer reference over Replace`)
          }
        }
      }
      // A content/font-metric change must remeasure the actual caption, not
      // freeze its first loaded width or start a ResizeObserver feedback loop.
      const titleHeading = page.locator('.equipment-replacement-title h2')
      const originalTitle = await titleHeading.textContent()
      const originalTitleWidth = await page.locator('.equipment-replacement-title').evaluate(el => el.getBoundingClientRect().width)
      const originalCards = await page.locator('.equipment-replacement-destination .search-rich-card').evaluateAll(elements => elements.map(el => {
        const box = el.getBoundingClientRect()
        return { x: box.x, y: box.y, width: box.width, height: box.height }
      }))
      await titleHeading.evaluate(el => { el.textContent += ' M' })
      await page.waitForFunction(oldWidth => {
        const title = document.querySelector('.equipment-replacement-title')!.getBoundingClientRect()
        return title.width > oldWidth && [title.x, title.y, title.width, title.height].every(Number.isInteger)
      }, originalTitleWidth)
      assert.deepEqual(await page.locator('.equipment-replacement-destination .search-rich-card').evaluateAll(elements => elements.map(el => {
        const box = el.getBoundingClientRect()
        return { x: box.x, y: box.y, width: box.width, height: box.height }
      })), originalCards, `${scenario.label}: caption remeasurement never resizes or moves Search cards`)
      await titleHeading.evaluate((el, text) => { el.textContent = text }, originalTitle)
      await page.waitForFunction(expected => document.querySelector('.equipment-replacement-title')!.getBoundingClientRect().width === expected, originalTitleWidth)
      const settledWrites = await page.evaluateHandle(() => {
        const state = { changes: 0 }
        const root = document.querySelector('.equipment-replacement-card')!
        const observer = new MutationObserver(records => { state.changes += records.filter(record => record.target === root).length })
        observer.observe(root, { attributes: true, attributeFilter: ['class', 'style'] })
        return { state, observer }
      })
      await page.evaluate(async () => {
        for (let frame = 0; frame < 8; frame++) await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
      })
      assert.equal(await settledWrites.evaluate(value => value.state.changes), 0, `${scenario.label}: settled geometry has no observer-driven remeasurement loop`)
      await settledWrites.evaluate(value => value.observer.disconnect())
      await settledWrites.dispose()
      assert.deepEqual(errors, [], `${scenario.label}: no runtime error`)
      await page.context().close()
      pages.pop()
    }

    const classItem = catalog.items['8619']!
    const classSlot = BUILD_SLOTS.find(slot => slot.accepts(classItem))
    assert.ok(classSlot, 'class item has an actual compatible destination')
    const detailPage = await openPage(browser, baseUrl, { [classSlot.key]: classItem.id })
    pages.push(detailPage)
    await detailPage.locator(`[data-search-slot-key="${classSlot.key}"]`).click()
    const detail = detailPage.locator('.equipped-slot-details')
    await detail.waitFor({ state: 'visible' })
    for (const theme of ['dark', 'light']) {
      await detailPage.evaluate(value => { document.documentElement.dataset.theme = value }, theme)
      radius(await detail.evaluate(element => getComputedStyle(element).borderTopLeftRadius), '10px', `${theme} equipped detail`)
      radius(await detail.locator('.equipped-slot-item-card').evaluate(element => getComputedStyle(element).borderTopLeftRadius), '10px', `${theme} equipped card`)
      assert.equal(await detail.evaluate(element => element.classList.contains('frost-subpanel')), true, `${theme} equipped detail keeps its historical material`)
      assert.equal(await detail.locator('.equipped-slot-item-card').evaluate(element => element.classList.contains('frost-item-card')), true, `${theme} equipped card keeps its historical material`)
      assert.equal(await detail.locator('.equipped-slot-item-card > header strong').evaluate(element => getComputedStyle(element).fontSize), '18px', `${theme} equipped identity typography remains pre-R3`)
      const actions = detail.locator('.equipped-slot-details-head button')
      assert.equal(await actions.count(), 3)
      for (const action of await actions.all()) radius(await action.evaluate(element => getComputedStyle(element).borderTopLeftRadius), '10px', `${theme} Replace action`)
      const spell = detail.locator('.item-spell-modifier__spell-icon[data-app-tooltip]').first()
      await spell.waitFor({ state: 'visible' })
      await spell.hover()
      const tooltip = detailPage.locator('.app-global-tooltip')
      await tooltip.waitFor({ state: 'visible' })
      radius(await tooltip.evaluate(element => getComputedStyle(element).borderTopLeftRadius), '10px', `${theme} equipped spell tooltip`)
    }
    await detailPage.getByRole('button', { name: 'Forgemager' }).click()
    const fmActions = detail.locator('.equipped-slot-details-head button')
    assert.equal(await fmActions.count(), 2)
    for (const action of await fmActions.all()) radius(await action.evaluate(element => getComputedStyle(element).borderTopLeftRadius), '10px', 'FM action')
    await detailPage.context().close()
    pages.pop()
  } finally {
    for (const page of pages) await page.context().close()
    await browser?.close()
    await server.close()
  }
})
