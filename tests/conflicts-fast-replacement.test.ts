import assert from 'node:assert/strict'
import test from 'node:test'
import { resolve } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { createEmptyBuildState, createEquipmentSearchIndex } from '../src/domain/build'
import type { CatalogData } from '../src/domain/types'

test('ring-only E is adjustable before confirmation; C/D/F retain the direct no-arbitration path in both themes', { timeout: 180_000 }, async () => {
  const server = await createServer({ configFile: resolve(import.meta.dirname, '../vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port: 0, strictPort: false } })
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  try {
    await server.listen()
    const address = server.httpServer!.address()
    assert.ok(address && typeof address !== 'string')
    const url = `http://127.0.0.1:${address.port}/`
    const catalog = await (await fetch(`${url}__dofus-companion/catalog.json`)).json() as CatalogData
    const incoming = [8877, 8991]
    const old = createEquipmentSearchIndex(catalog.items, catalog.itemSets).rows.find(row => row.item.slot_positions?.includes(2) && !incoming.includes(row.item.id))!.item
    browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-skia-graphite'] })
    for (const theme of ['dark', 'light']) for (const scenario of ['E', 'C', 'D', 'F']) {
      const state = createEmptyBuildState()
      if (scenario === 'E' || scenario === 'C') state.slots.ring1 = old.id
      state.itemForgemagie = { ring1: { 'exo:range': 2 } }
      const context = await browser.newContext({ viewport: { width: scenario === 'E' ? 1280 : 1920, height: scenario === 'E' ? 720 : 1080 } })
      await context.addInitScript(({ state, theme }) => {
        localStorage.setItem('buildplanner-state', JSON.stringify(state))
        localStorage.setItem('buildplanner-theme', theme)
      }, { state, theme })
      const page = await context.newPage(), errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      try {
        await page.goto(url)
        await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })
        const before = await page.evaluate(() => JSON.parse(localStorage.getItem('buildplanner-state')!))
        await page.locator('.build-search-row input').fill(catalog.itemSets['97']!.name)
        await page.locator('.search-rich-card__set').first().click()
        const set = page.getByRole('dialog', { name: `Panoplie ${catalog.itemSets['97']!.name}` })
        const desired = scenario === 'C' || scenario === 'D' ? incoming.slice(0, 1) : incoming
        for (const card of await set.locator('.item-set-piece-card').all()) {
          const id = Number(await card.getAttribute('data-item-id'))
          if ((await card.getAttribute('aria-pressed') === 'true') !== desired.includes(id)) await card.click()
        }
        await set.getByRole('button', { name: 'Ajouter la sélection' }).click()
        const dialog = page.getByRole('dialog', { name: 'Choisir quel item garder' })
        if (scenario === 'E') {
          await dialog.waitFor({ state: 'visible' })
          assert.equal(await dialog.locator('.item-set-conflict-list > article').count(), 0)
          assert.equal(await dialog.locator('[data-item-set-ring-id]').count(), 3)
          const confirm = dialog.getByRole('button', { name: 'Confirmer la sélection' })
          assert.equal(await confirm.isEnabled(), true)
          const first = dialog.locator('[data-item-set-ring-id="8877"]')
          await first.click()
          assert.equal(await confirm.isDisabled(), true)
          assert.equal(await first.isEnabled(), true)
          await dialog.locator(`[data-item-set-ring-id="${old.id}"]`).click()
          assert.equal(await confirm.isEnabled(), true)
          await page.mouse.move(1, 1)
          await confirm.hover()
          const tooltip = page.locator('.app-global-tooltip')
          await tooltip.waitFor({ state: 'visible' })
          assert.equal(await tooltip.textContent(), 'Confirmer la sélection')
          assert.equal(await tooltip.evaluate(el => getComputedStyle(el).borderRadius), '10px')
          assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('buildplanner-state')!)), before)
          // Observe the shared 160ms image transition's actual terminal paint,
          // not an intermediate grayscale sample or an arbitrary sleep.
          await page.waitForFunction(() => [...document.querySelectorAll('.conflicts-choice')].every(card => {
            const image = card.querySelector('img')
            return image && getComputedStyle(image).filter === (card.getAttribute('aria-pressed') === 'true' ? 'none' : 'grayscale(0.8)')
          }))
          const evidence = await dialog.evaluate(el => {
            const buttons = [...el.querySelectorAll<HTMLElement>('.conflicts-choice')]
            const confirm = el.querySelector('.conflicts-confirm')!.getBoundingClientRect()
            const close = el.querySelector('.conflicts-close')!.getBoundingClientRect()
            const view = el.querySelector('.dc-scroll-area__viewport')!
            return { beforeX: confirm.right < close.left, overflowX: view.scrollWidth > view.clientWidth + 1,
              cards: buttons.map(button => ({ pressed: button.getAttribute('aria-pressed'),
                opacity: getComputedStyle(button).opacity, level: button.dataset.accentLevel,
                profile: button.dataset.accentProfile,
                selected: button.classList.contains('dc-frost-colored--selected'),
                emitter: button.hasAttribute('data-liquid-emitter'),
                imageFilter: getComputedStyle(button.querySelector('img')!).filter,
                textFilter: getComputedStyle(button.querySelector('.equipment-choice-name')!).filter,
                radius: getComputedStyle(button).borderRadius, disabled: (button as HTMLButtonElement).disabled })) }
          })
          assert.equal(evidence.beforeX, true)
          assert.equal(evidence.overflowX, false)
          for (const card of evidence.cards) {
            assert.equal(card.selected, card.pressed === 'true')
            if (card.profile) assert.equal(card.level, card.pressed === 'true' ? 'asserted' : 'tinted')
            else assert.equal(card.level, undefined, 'neutral Frost selection is represented by shared selected state, not a fabricated accent level')
            assert.equal(card.opacity, '1')
            assert.equal(card.radius, '10px')
            assert.equal(card.textFilter, 'none')
            assert.equal(card.disabled, false)
            if (card.pressed === 'false') {
              assert.equal(card.imageFilter, 'grayscale(0.8)')
              assert.equal(card.emitter, false)
            } else {
              assert.equal(card.imageFilter, 'none')
              assert.equal(card.emitter, Boolean(card.profile))
            }
          }
          await confirm.click()
          await dialog.waitFor({ state: 'hidden' })
          await page.waitForFunction(() => JSON.parse(localStorage.getItem('buildplanner-state')!).slots.ring2 === 8991)
          const result = await page.evaluate(() => JSON.parse(localStorage.getItem('buildplanner-state')!))
          assert.equal(result.slots.ring1, old.id)
          assert.equal(result.slots.ring2, 8991)
          assert.deepEqual(result.itemForgemagie.ring1, state.itemForgemagie.ring1)
          assert.deepEqual(result.itemForgemagie.ring2, {})
        } else {
          await set.waitFor({ state: 'hidden' })
          assert.equal(await dialog.count(), 0, 'no unnecessary confirmation when all ring candidates fit')
          await page.waitForFunction(ids => ids.every(id => Object.values(JSON.parse(localStorage.getItem('buildplanner-state')!).slots).includes(id)), desired)
          const result = await page.evaluate(() => JSON.parse(localStorage.getItem('buildplanner-state')!))
          if (scenario === 'C') {
            assert.equal(result.slots.ring1, old.id)
            assert.deepEqual(result.itemForgemagie.ring1, state.itemForgemagie.ring1)
          }
        }
        assert.deepEqual(errors, [])
      } finally { await context.close() }
    }
  } finally { await browser?.close(); await server.close() }
})
