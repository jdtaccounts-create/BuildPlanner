import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { after, before, test } from 'node:test'
import { chromium, type Browser, type Locator, type Page } from 'playwright-core'
import { createServer, type ViteDevServer } from 'vite'
import { BUILD_SLOTS, createEmptyBuildState, createEquipmentSearchIndex } from '../src/domain/build'
import type { BuildState, CatalogData, CatalogItem } from '../src/domain/types'

const root = resolve(import.meta.dirname, '..')
let server: ViteDevServer
let browser: Browser
let baseUrl: string
let catalog: CatalogData
let items: CatalogItem[]

before(async () => {
  server = await createServer({ configFile: resolve(root, 'vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port: 0, strictPort: false } })
  await server.listen()
  const address = server.httpServer!.address()
  assert.ok(address && typeof address !== 'string')
  baseUrl = `http://127.0.0.1:${address.port}`
  const response = await fetch(`${baseUrl}/__dofus-companion/catalog.json`)
  assert.ok(response.ok)
  catalog = await response.json() as CatalogData
  items = createEquipmentSearchIndex(catalog.items, catalog.itemSets).rows.map(row => row.item)
  browser = await chromium.launch({ channel: 'msedge', headless: true })
})
after(async () => { await browser?.close(); await server?.close() })

function compatible(slotKey: string, excluded = new Set<number>()): CatalogItem {
  const slot = BUILD_SLOTS.find(slot => slot.key === slotKey)!
  const item = items.find(item => slot.accepts(item) && !excluded.has(item.id))
  assert.ok(item, `current offer contains ${slotKey}`)
  return item
}

async function appPage(theme: 'dark' | 'light', slots: BuildState['slots'] = {}): Promise<Page> {
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
  await context.addInitScript(({ theme, slots }) => {
    localStorage.setItem('buildplanner-theme', theme)
    localStorage.setItem('buildplanner-state', JSON.stringify({ ...slots, slots: slots.slots }))
  }, { theme, slots: { ...createEmptyBuildState(), slots: { ...createEmptyBuildState().slots, ...slots } } })
  const page = await context.newPage()
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(baseUrl)
  await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })
  page.on('close', () => assert.deepEqual(errors, [], 'no runtime exception in the actual app'))
  return page
}

async function openSearch(page: Page, query: string): Promise<void> {
  await page.locator('.build-search-row input').fill(query)
  await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
}

async function focusedInside(page: Page, surface: Locator): Promise<void> {
  assert.equal(await surface.evaluate(element => element.contains(document.activeElement)), true)
  assert.equal(await page.evaluate(() => document.activeElement === document.body), false)
}

async function confinedTabs(page: Page, surface: Locator): Promise<void> {
  const count = await surface.locator('button:not(:disabled), input:not(:disabled), [tabindex="0"]').count()
  for (const key of ['Tab', 'Shift+Tab']) {
    for (let step = 0; step <= count; step++) {
      await page.keyboard.press(key)
      await focusedInside(page, surface)
    }
  }
}

async function assertValidFocus(page: Page): Promise<void> {
  assert.equal(await page.evaluate(() => {
    const element = document.activeElement as HTMLElement | null
    return !!element?.isConnected && element !== document.body && !element.closest('[inert], [aria-hidden="true"]') && element.getClientRects().length > 0
  }), true)
}

test('Search consumes one app stack; passive tooltip Escape precedes Search close and restores global/slot focus', { timeout: 120_000 }, async () => {
  const app = readFileSync(resolve(root, 'src/App.vue'), 'utf8')
  assert.equal((app.match(/createDcActiveSurfaceStack\(document\)/g) || []).length, 1)
  assert.doesNotMatch(app, /equipmentReplacementTabStops/)
  for (const theme of ['dark', 'light'] as const) {
    const page = await appPage(theme)
    try {
      const input = page.locator('.build-search-row input')
      await openSearch(page, 'Bouftou')
      assert.equal(await input.evaluate(element => element === document.activeElement), true)
      const type = page.locator('.search-quick-type').first()
      await type.hover()
      const tip = page.getByRole('tooltip')
      await tip.waitFor({ state: 'visible' })
      await page.keyboard.down('Escape')
      await tip.waitFor({ state: 'hidden' })
      assert.equal(await page.locator('.search-choice-workspace').isVisible(), true, 'passive tooltip is outside the modal stack')
      await page.keyboard.down('Escape')
      assert.equal(await page.locator('.search-choice-workspace').isVisible(), true, 'held tooltip Escape cannot close Search')
      await page.keyboard.up('Escape')
      await type.hover()
      assert.equal(await tip.count(), 0, 'same anchor remains suppressed')
      await page.keyboard.press('Escape')
      await page.locator('.search-choice-workspace').waitFor({ state: 'hidden' })
      assert.equal(await input.evaluate(element => element === document.activeElement), true)
      const slot = page.locator('[data-search-slot-key="amulet"]')
      // Move off the type rack before reopening: a genuinely hovered passive
      // tooltip correctly gets the first Escape instead of the active Search.
      await page.mouse.move(960, 700)
      await slot.press('Enter')
      await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
      await page.keyboard.press('Escape')
      await page.locator('.search-choice-workspace').waitFor({ state: 'hidden' })
      assert.equal(await slot.evaluate(element => element === document.activeElement), true)
    } finally { await page.context().close() }
  }
})

test('Search -> Replace confines keyboard and pointer to one layer, preserves state, and releases non-click gestures', { timeout: 150_000 }, async () => {
  const first = compatible('ring1')
  const second = compatible('ring2', new Set([first.id]))
  const candidate = compatible('ring1', new Set([first.id, second.id]))
  for (const theme of ['dark', 'light'] as const) {
    const page = await appPage(theme, { ring1: first.id, ring2: second.id })
    try {
      await openSearch(page, candidate.name)
      const equip = page.locator(`[data-search-item-id="${candidate.id}"] .search-rich-card__equip`)
      const dialog = page.getByRole('dialog', { name: 'Quel item remplacer ?' })
      await equip.click({ position: { x: 12, y: 12 } })
      await dialog.waitFor({ state: 'visible' })
      assert.equal(await dialog.locator('.equipment-replacement-destination .search-rich-card__equip').first().evaluate(element => element === document.activeElement), true)
      await confinedTabs(page, dialog)
      const before = await page.evaluate(() => localStorage.getItem('buildplanner-state'))
      const category = page.locator('.search-quick-type').first()
      const categoryBefore = await category.getAttribute('data-filter-state')
      const searchWorkspace = page.locator('.search-choice-workspace')
      assert.equal(await searchWorkspace.evaluate(element => getComputedStyle(element).display === 'none'), true,
        'global Search is absent while its destination chooser is active')
      assert.equal(await category.isVisible(), false, 'a Search category cannot receive pointer or keyboard interaction')
      assert.equal(await category.getAttribute('data-filter-state'), categoryBefore, 'suspension preserves the selected Search category')
      const themeButton = page.locator('[data-frameless-chrome-control="theme"]')
      await themeButton.evaluate(element => (element as HTMLElement).focus())
      await focusedInside(page, dialog)
      await page.keyboard.press('Space')
      assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme, 'keyboard cannot operate covered chrome')
      // Reopen if Space activated the dialog's currently focused cancel action.
      if (!await dialog.isVisible()) await equip.click({ position: { x: 12, y: 12 } })
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      assert.equal(await page.locator('.search-choice-workspace').isVisible(), true)
      assert.equal(await equip.evaluate(element => element === document.activeElement), true)
      assert.equal(await page.evaluate(() => localStorage.getItem('buildplanner-state')), before)

      // Leave any passive help opened by restored focus, then close the next
      // active layer with a genuinely independent Escape.
      await page.mouse.move(1919, 1079)
      await page.locator('.build-search-row input').focus()
      await page.getByRole('tooltip').waitFor({ state: 'hidden' })
      await page.keyboard.press('Escape')
      await page.locator('.search-choice-workspace').waitFor({ state: 'hidden' })
      await openSearch(page, candidate.name)

      await equip.click({ position: { x: 12, y: 12 } })
      await dialog.waitFor({ state: 'visible' })
      const chromeBounds = await themeButton.boundingBox()
      assert.ok(chromeBounds)
      await page.mouse.click(chromeBounds.x + chromeBounds.width / 2, chromeBounds.y + chromeBounds.height / 2)
      await dialog.waitFor({ state: 'hidden' })
      assert.equal(await page.locator('.search-choice-workspace').isVisible(), true, 'one backdrop gesture cancels Replace only')
      assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme, 'same gesture does not hit chrome')
      assert.equal(await page.evaluate(() => localStorage.getItem('buildplanner-state')), before)
      await category.click()
      assert.notEqual(await category.getAttribute('data-filter-state'), categoryBefore, 'next independent gesture reaches newly exposed Search')
      await page.getByRole('button', { name: 'Réinitialiser les filtres' }).click()

      await equip.click({ position: { x: 12, y: 12 } })
      await dialog.waitFor({ state: 'visible' })
      await dialog.locator('.equipment-replacement-destination .search-rich-card__equip').first().click({ button: 'right' })
      await dialog.getByRole('button', { name: 'Annuler le remplacement' }).click()
      await dialog.waitFor({ state: 'hidden' })
      await page.locator('.search-choice-close').click()
      await page.locator('.search-choice-workspace').waitFor({ state: 'hidden' })
      await themeButton.focus()
      await page.keyboard.press('Enter')
      assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme === 'dark' ? 'light' : 'dark', 'first independent Enter works after right-click cleanup')
    } finally { await page.context().close() }
  }
})

test('Panoplie transfer and direct unified Conflicts share ownership, isolate chrome and restore logical focus', { timeout: 150_000 }, async () => {
  const fixture = Object.values(catalog.itemSets).map(set => ({ set, members: set.item_ids.map(id => catalog.items[String(id)]).filter(Boolean) }))
    .find(({ set, members }) => items.some(item => item.item_set_id === set.id)
      && members.some(item => BUILD_SLOTS.find(slot => slot.key === 'ring1')!.accepts(item))
      && members.some(item => BUILD_SLOTS.find(slot => slot.key === 'hat')!.accepts(item)))
  assert.ok(fixture)
  const ring = fixture.members.find(item => BUILD_SLOTS.find(slot => slot.key === 'ring1')!.accepts(item))!
  const excluded = new Set(fixture.set.item_ids)
  const first = compatible('ring1', excluded)
  const second = compatible('ring2', new Set([...excluded, first.id]))
  const hat = compatible('hat', excluded)
  for (const theme of ['dark', 'light'] as const) {
    const page = await appPage(theme, { ring1: first.id, ring2: second.id, hat: hat.id })
    try {
      const openSet = async () => {
        await openSearch(page, ring.name)
        await page.locator(`[data-search-item-id="${ring.id}"] .search-rich-card__set`).click()
        await page.getByRole('dialog', { name: `Panoplie ${fixture.set.name}` }).waitFor({ state: 'visible' })
        assert.equal(await page.locator('.search-choice-workspace').count(), 0, 'Search -> Panoplie remains a transfer')
      }
      await openSet()
      const set = page.getByRole('dialog', { name: `Panoplie ${fixture.set.name}` })
      await focusedInside(page, set)
      await confinedTabs(page, set)
      await page.keyboard.press('Escape')
      await set.waitFor({ state: 'hidden' })
      await assertValidFocus(page)
      assert.equal(await page.locator('.search-choice-workspace').count(), 0, 'restoration does not reopen Search')

      await openSet()
      await set.getByRole('button', { name: 'Ajouter la sélection' }).click()
      const replace = page.getByRole('dialog', { name: 'Quel item remplacer ?' })
      assert.equal(await replace.count(), 0, 'set addition does not register individual Replace')
      const conflicts = page.getByRole('dialog', { name: 'Choisir quel item garder' })
      await conflicts.waitFor({ state: 'visible' }).catch(async (error: unknown) => {
        const diagnostic = await page.evaluate(() => ({
          dialogs: [...document.querySelectorAll<HTMLElement>('[role="dialog"]')].map(dialog => ({
            label: dialog.getAttribute('aria-label'),
            visible: getComputedStyle(dialog).display !== 'none',
          })),
          panoplieId: document.querySelector<HTMLElement>('.item-set-dialog-card')?.dataset.setId || null,
          setSelection: [...document.querySelectorAll<HTMLElement>('.item-set-piece-card[aria-pressed="true"]')].map(card => card.dataset.setId),
          status: document.querySelector('.q-notification')?.textContent?.trim() || null,
          bodyTail: document.body.innerText.slice(-500),
        }))
        throw new Error(`direct unified Conflicts did not reach Conflicts: ${JSON.stringify(diagnostic)}; ${String(error)}`)
      })
      await page.waitForFunction(() => document.querySelectorAll('.dc-liquid-overlay-depth-veil').length === 3)
      const planes = await page.evaluate(async () => {
        const { BuildPlannerLiquidAdapter } = await import('/src/adapters/liquid/BuildPlannerLiquidAdapter.ts')
        return new BuildPlannerLiquidAdapter().measureOverlaySurfaces().map(surface => surface.overlayPlane)
      })
      assert.deepEqual(planes, ['base', 'base', 'contextual'], 'Conflicts does not move either Panoplie lens out of its base plane')
      assert.equal(await replace.count(), 0, 'Replace unregisters during handoff')
      await focusedInside(page, conflicts)
      await confinedTabs(page, conflicts)
      const themeButton = page.locator('[data-frameless-chrome-control="theme"]')
      await themeButton.evaluate(element => (element as HTMLElement).focus())
      await focusedInside(page, conflicts)
      // Focus redirection chooses the close action; Space cancels the staged
      // Conflict plan but must never activate the theme control behind it.
      await page.keyboard.press('Space')
      assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme)
      await assertValidFocus(page)
      if (!await conflicts.isVisible()) {
        await set.getByRole('button', { name: 'Ajouter la sélection' }).click()
        assert.equal(await replace.count(), 0, 'reopened set resolution remains unified')
      }
      await conflicts.waitFor({ state: 'visible' })
      await themeButton.evaluate(element => (element as HTMLElement).click())
      assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme, 'covered chrome pointer activation blocked')
      await page.keyboard.press('Escape')
      await conflicts.waitFor({ state: 'hidden' })
      assert.equal(await set.isVisible(), true, 'one Escape closes only Conflicts')
      await focusedInside(page, set)
      await set.getByRole('button', { name: 'Fermer la panoplie' }).click()
      await set.waitFor({ state: 'hidden' })
      await assertValidFocus(page)
      assert.equal(await page.locator('.search-choice-workspace').count(), 0)
    } finally { await page.context().close() }
  }
})
