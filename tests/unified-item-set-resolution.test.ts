import assert from 'node:assert/strict'
import test from 'node:test'
import { resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { chromium, type Page } from 'playwright-core'
import { createServer } from 'vite'
import { BUILD_SLOTS, createEmptyBuildState, createEquipmentSearchIndex } from '../src/domain/build'
import type { BuildState, CatalogData } from '../src/domain/types'

const root = resolve(import.meta.dirname, '..')
async function persisted(page: Page): Promise<BuildState> {
  return page.evaluate(() => JSON.parse(localStorage.getItem('buildplanner-state') || 'null'))
}
async function search(page: Page, text: string): Promise<void> {
  await page.locator('.build-search-row input[placeholder="Rechercher un équipement..."]').fill(text)
  await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
}

test('fast unified resolution: cancelled Dark Vlad stays discarded, Bouftou 7 pairs plus 3 rings, explicit atomic confirmation and C2 in both themes', { timeout: 180_000 }, async () => {
  const server = await createServer({ configFile: resolve(root, 'vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port: 0, strictPort: false } })
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  try {
    await server.listen()
    const address = server.httpServer!.address()
    assert.ok(address && typeof address !== 'string')
    const url = `http://127.0.0.1:${address.port}/`
    const catalog = await (await fetch(`${url}__dofus-companion/catalog.json`)).json() as CatalogData
    const index = createEquipmentSearchIndex(catalog.items, catalog.itemSets)
    const excluded = new Set([30943, ...catalog.itemSets['1']!.item_ids, ...catalog.itemSets['97']!.item_ids])
    const state = createEmptyBuildState()
    state.itemForgemagie = {}
    for (const slot of BUILD_SLOTS) {
      const item = index.rows.find(row => slot.accepts(row.item) && !excluded.has(row.item.id))!.item
      state.slots[slot.key] = item.id
      excluded.add(item.id)
      state.itemForgemagie[slot.key] = { 'exo:range': 1 }
    }
    browser = await chromium.launch({ channel: 'msedge', headless: true })
    for (const theme of ['dark', 'light']) {
      const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
      await context.addInitScript(({ state, theme }) => {
        localStorage.setItem('buildplanner-state', JSON.stringify(state))
        localStorage.setItem('buildplanner-theme', theme)
      }, { state, theme })
      const page = await context.newPage()
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      try {
        await page.goto(url)
        await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })
        const before = await persisted(page)
        await search(page, catalog.items['30943']!.name)
        await page.locator('[data-search-item-id="30943"] .search-rich-card__equip').click()
        const individual = page.getByRole('dialog', { name: 'Quel item remplacer ?' })
        await individual.waitFor({ state: 'visible' })
        assert.equal(await individual.locator('.equipment-replacement-destination').count(), 2)
        await individual.getByRole('button', { name: 'Annuler le remplacement' }).click()
        await individual.waitFor({ state: 'hidden' })
        assert.deepEqual(await persisted(page), before)

        await search(page, 'Panoplie du Bouftou')
        await page.locator('.search-rich-card__set').first().click()
        const panoplie = page.getByRole('dialog', { name: 'Panoplie Panoplie du Bouftou' })
        const dialog = page.getByRole('dialog', { name: 'Choisir quel item garder' })
        const groups = dialog.locator('.item-set-conflict-list > .item-set-conflict-row')
        const rings = dialog.locator('[data-item-set-ring-id]')
        const confirm = dialog.getByRole('button', { name: 'Confirmer la sélection' })
        const open = async () => {
          await panoplie.getByRole('button', { name: 'Ajouter la sélection' }).click()
          await dialog.waitFor({ state: 'visible' })
          assert.equal(await individual.count(), 0)
          assert.equal(await groups.count(), 7)
          assert.equal(await rings.count(), 3)
          assert.equal(await rings.locator('[aria-pressed="true"]').count(), 0)
          assert.equal(await dialog.locator('[data-item-set-ring-id][aria-pressed="true"]').count(), 0)
          assert.equal(await confirm.isDisabled(), true)
          assert.equal(await rings.first().evaluate(el => el === document.activeElement), true)
          for (const group of await groups.all()) {
            assert.equal(await group.locator('button').count(), 2)
            assert.equal(await group.locator('[data-item-set-conflict-choice="replace"]').getAttribute('aria-pressed'), 'true')
            assert.equal(await group.locator('[data-item-set-conflict-choice="keep"]').getAttribute('aria-pressed'), 'false')
            assert.equal(await group.locator('[data-item-set-conflict-slot-key^="ring"]').count(), 0)
          }
          assert.equal(await dialog.getByRole('group', { name: /Alliance du Dark Vlad/ }).count(), 0)
          for (const option of await dialog.locator('.conflicts-choice').all()) {
            const id = await option.getAttribute('aria-describedby')
            assert.ok(id && (await page.locator(`[id="${id}"]`).textContent())!.length)
            assert.equal(await option.isEnabled(), true, 'muted is not disabled')
          }
          assert.deepEqual(await persisted(page), before)
        }
        await open()
        const buttons = dialog.locator('button:not(:disabled)')
        await buttons.last().focus()
        await page.keyboard.press('Tab')
        assert.equal(await buttons.first().evaluate(el => el === document.activeElement), true)
        await page.keyboard.press('Shift+Tab')
        assert.equal(await buttons.last().evaluate(el => el === document.activeElement), true)
        await rings.first().focus()
        await page.keyboard.press('Enter')
        assert.equal(await rings.first().getAttribute('aria-pressed'), 'true')
        assert.equal(await confirm.isDisabled(), true)
        await page.keyboard.press('Tab')
        await page.keyboard.press('Space')
        assert.equal(await confirm.isEnabled(), true)
        assert.equal(await dialog.isVisible(), true, 'complete selection never auto-applies')
        assert.deepEqual(await persisted(page), before)
        // FIFO: the third choice evicts the first chronological selection.
        await rings.nth(2).click()
        assert.equal(await rings.first().getAttribute('aria-pressed'), 'false')
        assert.equal(await rings.nth(1).getAttribute('aria-pressed'), 'true')
        assert.equal(await rings.nth(2).getAttribute('aria-pressed'), 'true')
        await rings.nth(1).click()
        assert.equal(await confirm.isDisabled(), true)
        await rings.nth(1).click()
        assert.equal(await confirm.isEnabled(), true)
        await groups.first().locator('[data-item-set-conflict-choice="keep"]').click()
        await groups.first().locator('[data-item-set-conflict-choice="keep"]').click()
        assert.equal(await groups.first().locator('[data-item-set-conflict-choice="keep"]').getAttribute('aria-pressed'), 'true')
        assert.deepEqual(await persisted(page), before)
        await page.keyboard.press('Escape')
        await dialog.waitFor({ state: 'hidden' })
        assert.deepEqual(await persisted(page), before)
        assert.equal(await panoplie.getByRole('button', { name: 'Fermer la panoplie' }).evaluate(el => el === document.activeElement), true)
        await open()
        await rings.first().click()
        await dialog.getByRole('button', { name: "Annuler l'ajout de la panoplie" }).click()
        assert.deepEqual(await persisted(page), before)
        await open()
        await dialog.getByRole('button', { name: /— entrant$/ }).click()
        await dialog.getByRole('button', { name: /— équipé dans Anneau 2$/ }).click()
        const keptSlot = await groups.first().locator('[data-item-set-conflict-choice="keep"]').getAttribute('data-item-set-conflict-slot-key')
        await groups.first().locator('[data-item-set-conflict-choice="keep"]').click()
        await page.screenshot({ path: resolve(tmpdir(), `BuildPlanner-conflicts-fast-${theme}.png`) })
        await page.evaluate(() => {
          const original = Storage.prototype.setItem
          ;(window as any).committedSlotWrites = 0
          const slots = JSON.parse(localStorage.getItem('buildplanner-state')!).slots
          Storage.prototype.setItem = function(key, value) {
            if (key === 'buildplanner-state' && JSON.stringify(JSON.parse(value).slots) !== JSON.stringify(slots)) (window as any).committedSlotWrites++
            original.call(this, key, value)
          }
        })
        assert.deepEqual(await persisted(page), before)
        await confirm.click()
        await dialog.waitFor({ state: 'hidden' })
        await page.waitForFunction(() => JSON.parse(localStorage.getItem('buildplanner-state')!).slots.ring1 === 2419)
        const after = await persisted(page)
        assert.equal(after.slots.ring1, 2419)
        assert.equal(after.slots.ring2, before.slots.ring2)
        assert.deepEqual(after.itemForgemagie!.ring2, before.itemForgemagie!.ring2)
        for (const slot of BUILD_SLOTS) {
          assert.deepEqual(after.itemForgemagie![slot.key], after.slots[slot.key] === before.slots[slot.key] ? before.itemForgemagie![slot.key] : {})
        }
        assert.equal(after.slots[keptSlot!], before.slots[keptSlot!])
        assert.equal(await page.evaluate(() => (window as any).committedSlotWrites), 1)
        await search(page, catalog.itemSets['97']!.name)
        await page.locator('.search-rich-card__set').first().click()
        const ventouse = page.getByRole('dialog', { name: `Panoplie ${catalog.itemSets['97']!.name}` })
        await ventouse.getByRole('button', { name: 'Ajouter la sélection' }).click()
        await dialog.waitFor({ state: 'visible' })
        assert.equal(await rings.count(), 4)
        const selectedIds = await dialog.locator('[data-item-set-ring-id][aria-pressed="true"]').evaluateAll(elements => elements.map(el => Number((el as HTMLElement).dataset.itemSetRingId)))
        assert.deepEqual(selectedIds, [8877, 8991])
        assert.equal(await confirm.isEnabled(), true)
        assert.equal(await individual.count(), 0)
        for (const viewport of [{ width: 1920, height: 1080 }, { width: 2560, height: 1440 },
          { width: 3840, height: 2160 }, { width: 1366, height: 768 }, { width: 1280, height: 720 }]) {
          await page.setViewportSize(viewport)
          await page.waitForFunction(() => {
            const panel = document.querySelector<HTMLElement>('.conflicts-panel')!
            return getComputedStyle(panel).getPropertyValue('--conflicts-card-width').trim() !== ''
          })
          await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
          const geometry = await dialog.evaluate(el => {
            const viewport = el.querySelector('.dc-scroll-area__viewport')!
            const cards = [...el.querySelectorAll<HTMLElement>('.conflicts-choice')].map(card => card.getBoundingClientRect())
            return { horizontalOverflow: viewport.scrollWidth > viewport.clientWidth + 1,
              equalWidths: cards.every(card => Math.abs(card.width - cards[0]!.width) < 1),
              insideViewport: cards.every(card => card.left >= 0 && card.right <= innerWidth),
              ringCount: el.querySelectorAll('[data-item-set-ring-id]').length }
          })
          assert.equal(geometry.horizontalOverflow, false, `four rings: ${theme}/${viewport.width}`)
          assert.equal(geometry.equalWidths, true)
          assert.equal(geometry.insideViewport, true)
          assert.equal(geometry.ringCount, 4)
        }
        await page.keyboard.press('Escape')
        assert.deepEqual(await persisted(page), after)
        assert.deepEqual(errors, [])
      } finally { await context.close() }
    }
  } finally { await browser?.close(); await server.close() }
})
