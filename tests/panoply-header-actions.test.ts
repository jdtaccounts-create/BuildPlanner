import assert from 'node:assert/strict'
import test from 'node:test'
import { chromium, type Page } from 'playwright-core'
import { createServer } from 'vite'
import { resolve } from 'node:path'
import { createEmptyBuildState, createEquipmentSearchIndex } from '../src/domain/build'
import type { CatalogData } from '../src/domain/types'
import { normalizeText } from '../src/domain/catalog'

const root = resolve(import.meta.dirname, '..')

async function openSetFromSearch(page: Page, member: { id: number; name: string }, setName: string): Promise<void> {
  const search = page.locator('.build-search-row input[placeholder="Rechercher un équipement..."]')
  await search.fill(member.name)
  const card = page.locator(`.search-rich-card[data-search-item-id="${member.id}"]`)
  await card.waitFor({ state: 'visible' })
  await card.locator('.search-rich-card__set').click()
  await page.getByRole('dialog', { name: `Panoplie ${setName}` }).waitFor({ state: 'visible' })
  await page.waitForFunction(() => document.querySelector('.item-set-dialog-card')?.classList.contains('is-measured'))
}

test('Panoply header preserves the shared focus, tooltip, action, and content-width contracts', { timeout: 180_000 }, async () => {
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
    const index = createEquipmentSearchIndex(catalog.items, catalog.itemSets)
    const setMember = index.rows.find(({ item }) => item.item_set_id && catalog.itemSets[String(item.item_set_id)])?.item
    assert.ok(setMember, 'the current catalog has a searchable item with a Panoply')
    const set = catalog.itemSets[String(setMember.item_set_id)]!

    browser = await chromium.launch({ channel: 'msedge', headless: true })
    context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
    await context.addInitScript((state) => localStorage.setItem('buildplanner-state', JSON.stringify(state)), createEmptyBuildState())
    const page = await context.newPage()
    const pageErrors: string[] = []
    page.on('pageerror', error => pageErrors.push(error.message))
    await page.goto(baseUrl)
    await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })
    await openSetFromSearch(page, setMember, set.name)

    const dialog = page.getByRole('dialog', { name: `Panoplie ${set.name}` })
    const close = dialog.getByRole('button', { name: 'Fermer la panoplie' })
    const add = dialog.getByRole('button', { name: 'Ajouter la sélection' })
    await close.waitFor({ state: 'visible' })
    await add.waitFor({ state: 'visible' })

    // The close action remains the stack's initial target, but focus alone must
    // not reveal its passive tooltip during programmatic dialog activation.
    assert.equal(await close.evaluate(element => document.activeElement === element), true)
    assert.equal(await page.locator('.app-global-tooltip').count(), 0)
    assert.equal(await close.getAttribute('aria-label'), 'Fermer la panoplie')
    assert.equal(await close.isEnabled(), true)

    const firstPiece = dialog.locator('.item-set-piece-card').first()
    assert.ok(await firstPiece.count(), 'the rendered Panoply contains at least one selectable item')
    if (await firstPiece.getAttribute('aria-pressed') !== 'true') await firstPiece.click()
    assert.equal(await add.isEnabled(), true, 'the add action is enabled for a non-empty selection')
    const pieces = await dialog.locator('.item-set-piece-card').all()
    for (const piece of pieces) {
      if (await piece.getAttribute('aria-pressed') === 'true') await piece.click()
    }
    assert.equal(await add.isEnabled(), false, 'the action preserves its disabled state when selection becomes empty')
    await firstPiece.click()
    assert.equal(await add.isEnabled(), true, 'selecting an item restores the action')

    const initialGeometry = await dialog.evaluate(element => {
      const panel = element.querySelector<HTMLElement>('.item-set-equipment-envelope')!
      const header = panel.querySelector<HTMLElement>('.item-set-dialog-head')!
      const controls = panel.querySelector<HTMLElement>('.item-set-dialog-controls')!
      const addButton = panel.querySelector<HTMLElement>('.item-set-dialog-add-selection')!
      const closeButton = panel.querySelector<HTMLElement>('.item-set-dialog-close')!
      const content = panel.querySelector<HTMLElement>('.item-set-dialog-content')!
      const panelRect = panel.getBoundingClientRect()
      const headerRect = header.getBoundingClientRect()
      const controlsRect = controls.getBoundingClientRect()
      const addRect = addButton.getBoundingClientRect()
      const closeRect = closeButton.getBoundingClientRect()
      const contentRect = content.getBoundingClientRect()
      return {
        panel: { x: panelRect.x, y: panelRect.y, width: panelRect.width, height: panelRect.height },
        header: { x: headerRect.x, y: headerRect.y, width: headerRect.width, height: headerRect.height },
        controls: { x: controlsRect.x, y: controlsRect.y, width: controlsRect.width, height: controlsRect.height },
        add: { x: addRect.x, y: addRect.y, width: addRect.width, height: addRect.height },
        close: { x: closeRect.x, y: closeRect.y, width: closeRect.width, height: closeRect.height },
        content: { x: contentRect.x, y: contentRect.y, width: contentRect.width, height: contentRect.height },
        addRadius: getComputedStyle(addButton).borderTopLeftRadius,
        addIconSize: getComputedStyle(addButton.querySelector('.q-icon')!).fontSize,
        addText: addButton.textContent?.trim() || '',
        addLabel: addButton.getAttribute('aria-label'),
        addTooltip: addButton.getAttribute('data-app-tooltip'),
        addDense: addButton.classList.contains('dc-frost-action--dense'),
        closeDense: closeButton.classList.contains('dc-frost-action--dense'),
        controlGap: getComputedStyle(controls).columnGap,
        headerContentGap: contentRect.top - headerRect.bottom,
        outerControlInset: panelRect.right - controlsRect.right,
      }
    })
    assert.equal(initialGeometry.add.width, 32)
    assert.equal(initialGeometry.add.height, 32)
    assert.equal(initialGeometry.close.width, 32)
    assert.equal(initialGeometry.close.height, 32)
    assert.equal(initialGeometry.addIconSize, '20px')
    assert.equal(initialGeometry.addRadius, '10px')
    assert.equal(initialGeometry.addDense, true)
    assert.equal(initialGeometry.closeDense, true)
    assert.equal(initialGeometry.addLabel, 'Ajouter la sélection')
    assert.equal(initialGeometry.addTooltip, 'Ajouter la sélection')
    assert.equal(initialGeometry.addText.includes('Ajouter la sélection'), false, 'the compact action has no visible label text')
    assert.equal(initialGeometry.controls.width, 72)
    assert.equal(initialGeometry.controlGap, '8px')
    assert.equal(initialGeometry.headerContentGap, 8)
    assert.equal(initialGeometry.outerControlInset, 9)

    // Use keyboard navigation, not a scripted focus-only assertion. The app's
    // active-surface routing must forward modality before the shared stack
    // consumes Tab, allowing DcAction's canonical focus state to render.
    await close.focus()
    await page.keyboard.press('Shift+Tab')
    await page.waitForTimeout(220)
    const addFocus = await add.evaluate(element => {
      const button = element as HTMLElement
      const style = getComputedStyle(button)
      const rect = button.getBoundingClientRect()
      return {
        active: document.activeElement === button,
        focusVisible: button.matches(':focus-visible'),
        modality: document.documentElement.dataset.dcInputModality,
        border: style.borderTopColor,
        borderWidth: style.borderTopWidth,
        outline: style.outlineStyle,
        classes: button.className,
        disabled: button.disabled,
        ariaDisabled: button.getAttribute('aria-disabled'),
        focusToken: getComputedStyle(document.documentElement).getPropertyValue('--dc-gray-255-000').trim(),
        box: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      }
    })
    assert.equal(addFocus.active, true)
    assert.equal(addFocus.focusVisible, true)
    assert.equal(addFocus.modality, 'keyboard')
    assert.equal(addFocus.border, 'rgb(255, 255, 255)', JSON.stringify(addFocus))
    assert.equal(addFocus.borderWidth, '1px')
    assert.equal(addFocus.outline, 'none')
    assert.deepEqual(addFocus.box, initialGeometry.add, 'keyboard focus does not move or resize the action')

    await page.keyboard.press('Tab')
    await page.waitForTimeout(220)
    const closeFocus = await close.evaluate(element => {
      const button = element as HTMLElement
      const style = getComputedStyle(button)
      const rect = button.getBoundingClientRect()
      return {
        active: document.activeElement === button,
        focusVisible: button.matches(':focus-visible'),
        modality: document.documentElement.dataset.dcInputModality,
        border: style.borderTopColor,
        borderWidth: style.borderTopWidth,
        outline: style.outlineStyle,
        box: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      }
    })
    assert.equal(closeFocus.active, true)
    assert.equal(closeFocus.focusVisible, true)
    assert.equal(closeFocus.modality, 'keyboard')
    assert.equal(closeFocus.border, 'rgb(255, 255, 255)')
    assert.equal(closeFocus.borderWidth, '1px')
    assert.equal(closeFocus.outline, 'none')
    assert.deepEqual(closeFocus.box, initialGeometry.close, 'keyboard focus does not move or resize the close action')

    // The same shared tooltip behavior applies to both actions, but keyboard
    // focus remains independent of each button's accessible name.
    await page.mouse.move(initialGeometry.add.x + 16, initialGeometry.add.y + 16)
    await page.waitForFunction(() => document.querySelector('.app-global-tooltip')?.textContent?.trim() === 'Ajouter la sélection')
    assert.equal(await page.locator('.app-global-tooltip').textContent(), 'Ajouter la sélection')
    const geometryAfterHover = await add.boundingBox()
    assert.deepEqual(geometryAfterHover, initialGeometry.add, 'tooltip appearance does not alter action geometry')
    await page.mouse.move(5, 5)
    await page.waitForFunction(() => !document.querySelector('.app-global-tooltip'))
    await page.mouse.move(initialGeometry.close.x + 16, initialGeometry.close.y + 16)
    await page.waitForFunction(() => document.querySelector('.app-global-tooltip')?.textContent?.trim() === 'Fermer')
    assert.equal(await page.locator('.app-global-tooltip').textContent(), 'Fermer')
    await page.mouse.move(5, 5)
    await page.waitForFunction(() => !document.querySelector('.app-global-tooltip'))

    await close.focus()
    await page.keyboard.press('Shift+Tab')
    assert.equal(await add.evaluate(element => document.activeElement === element), true)
    await page.keyboard.press('Enter')
    await dialog.waitFor({ state: 'hidden' })
    const filledSlots = await page.locator('.slot-card.filled').count()
    assert.ok(filledSlots > 0, `keyboard activation still adds the selection to the build (filled slots: ${filledSlots})`)
    const searchInput = page.locator('.build-search-row input[placeholder="Rechercher un équipement..."]')
    assert.equal(await searchInput.evaluate(element => document.activeElement === element), true, 'successful addition restores focus to the Search field that opened the Panoply')

    await page.locator('[data-frameless-chrome-control="theme"]').click()
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light')
    await openSetFromSearch(page, setMember, set.name)
    const lightDialog = page.getByRole('dialog', { name: `Panoplie ${set.name}` })
    const lightClose = lightDialog.getByRole('button', { name: 'Fermer la panoplie' })
    const lightAdd = lightDialog.getByRole('button', { name: 'Ajouter la sélection' })
    assert.equal(await lightClose.evaluate(element => document.activeElement === element), true)
    assert.equal(await page.locator('.app-global-tooltip').count(), 0, 'programmatic initial focus remains tooltip-silent in light theme')
    await lightClose.focus()
    await page.keyboard.press('Shift+Tab')
    await page.waitForTimeout(220)
    const lightAddFocus = await lightAdd.evaluate(element => {
      const button = element as HTMLElement
      const style = getComputedStyle(button)
      const rect = button.getBoundingClientRect()
      return {
        active: document.activeElement === button,
        focusVisible: button.matches(':focus-visible'),
        modality: document.documentElement.dataset.dcInputModality,
        border: style.borderTopColor,
        borderWidth: style.borderTopWidth,
        outline: style.outlineStyle,
        box: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      }
    })
    assert.equal(lightAddFocus.active, true)
    assert.equal(lightAddFocus.focusVisible, true)
    assert.equal(lightAddFocus.modality, 'keyboard')
    assert.equal(lightAddFocus.border, 'rgb(0, 0, 0)')
    assert.equal(lightAddFocus.borderWidth, '1px')
    assert.equal(lightAddFocus.outline, 'none')
    const lightAddBounds = await lightAdd.boundingBox()
    assert.deepEqual(lightAddFocus.box, lightAddBounds, 'light-theme focus does not move or resize the action')
    await page.keyboard.press('Tab')
    await page.waitForTimeout(220)
    const lightCloseFocus = await lightClose.evaluate(element => ({
      active: document.activeElement === element,
      focusVisible: element.matches(':focus-visible'),
      border: getComputedStyle(element).borderTopColor,
      width: getComputedStyle(element).borderTopWidth,
    }))
    assert.equal(lightCloseFocus.active, true)
    assert.equal(lightCloseFocus.focusVisible, true)
    assert.equal(lightCloseFocus.border, 'rgb(0, 0, 0)')
    assert.equal(lightCloseFocus.width, '1px')
    await page.keyboard.press('Escape')
    await lightDialog.waitFor({ state: 'hidden' })
    assert.equal(await searchInput.evaluate(element => document.activeElement === element), true, 'Escape closes the blocking Panoply and restores its Search field opener')

    const widthTargets = [
      ['Toady', (name: string) => normalizeText(name).includes('toady')],
      ['Corbac', (name: string) => normalizeText(name).includes('corbac')],
      ['Kwak Flammes', (name: string) => normalizeText(name).includes('kwak') && normalizeText(name).includes('flamme')],
      ['Bouftou', (name: string) => normalizeText(name).includes('bouftou')],
      ['Cérémoniale', (name: string) => normalizeText(name).includes('ceremoniale')],
    ] as const
    const widthMeasurements: Array<{ name: string; dialog: number; header: number; controls: number; content: number; grid: number; insets: number; viewport: number }> = []
    for (const [label, matches] of widthTargets) {
      const witnessSet = Object.values(catalog.itemSets).find(itemSet => matches(itemSet.name))
      assert.ok(witnessSet, `the current catalog has the ${label} Panoply witness`)
      const member = index.rows.find(row => String(row.item.item_set_id) === String(witnessSet.id))?.item
      assert.ok(member, `${label} has a searchable member`)
      await openSetFromSearch(page, member, witnessSet.name)
      const witnessDialog = page.getByRole('dialog', { name: `Panoplie ${witnessSet.name}` })
      widthMeasurements.push(await witnessDialog.evaluate(element => {
        const panel = element.querySelector<HTMLElement>('.item-set-equipment-envelope')!
        const head = panel.querySelector<HTMLElement>('.item-set-dialog-head')!
        const content = panel.querySelector<HTMLElement>('.item-set-dialog-content')!
        const grid = panel.querySelector<HTMLElement>('.item-set-piece-grid')!
        return {
          name: panel.querySelector('h2')?.textContent?.trim() || '',
          dialog: panel.getBoundingClientRect().width,
          header: head.getBoundingClientRect().width,
          controls: head.querySelector<HTMLElement>('.item-set-dialog-controls')!.getBoundingClientRect().width,
          content: content.getBoundingClientRect().width,
          grid: grid.getBoundingClientRect().width,
          insets: Number.parseFloat(getComputedStyle(panel).paddingInlineStart) + Number.parseFloat(getComputedStyle(panel).paddingInlineEnd),
          viewport: window.innerWidth,
        }
      }))
      const measurement = widthMeasurements.at(-1)!
      assert.ok(measurement.controls <= 72.1, `${label} compact actions stay within two controls plus their shared gap`)
      const contentBox = Math.ceil(measurement.content + measurement.insets)
      const snappedWidth = contentBox + ((measurement.viewport - contentBox) % 2)
      assert.equal(measurement.dialog, snappedWidth, `${label} header does not widen its own envelope beyond the content's integer-centred border box`)
      assert.equal(measurement.header, measurement.dialog - measurement.insets, `${label} actions retain the exact shared Liquid inset`)
      await witnessDialog.getByRole('button', { name: 'Fermer la panoplie' }).click()
      await witnessDialog.waitFor({ state: 'hidden' })
    }
    const toady = widthMeasurements[0]!
    assert.ok(toady.dialog < 420, `Toady dialog follows content width instead of the former text-action minimum (${toady.dialog}px)`)
    for (const measurement of widthMeasurements.slice(1)) {
      assert.ok(measurement.dialog + 1 >= measurement.content, `${measurement.name} dialog still follows its card grid width`)
    }

    for (const width of [1280, 1366]) {
      await page.setViewportSize({ width, height: 900 })
      await openSetFromSearch(page, setMember, set.name)
      const bounds = await page.getByRole('dialog', { name: `Panoplie ${set.name}` }).evaluate(element => {
        const rect = element.getBoundingClientRect()
        return { left: rect.left, right: rect.right, viewport: window.innerWidth }
      })
      assert.ok(bounds.left >= -0.5 && bounds.right <= bounds.viewport + 0.5, `dialog fits the ${width}px viewport`)
      await page.getByRole('button', { name: 'Fermer la panoplie' }).click()
    }

    assert.deepEqual(pageErrors, [], 'the rendered interaction flow has no uncaught browser errors')
  } finally {
    await context?.close()
    await browser?.close()
    await server.close()
  }
})
