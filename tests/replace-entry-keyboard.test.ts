import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import test from 'node:test'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { createEmptyBuildState } from '../src/domain/build'

test('equipped-item Panoplie command preserves its legacy presentation and activates once by Enter, Space release, or pointer', { timeout: 120_000 }, async () => {
  const server = await createServer({ configFile: resolve(import.meta.dirname, '../vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port: 0, strictPort: false } })
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  try {
    await server.listen()
    const address = server.httpServer!.address()
    assert.ok(address && typeof address !== 'string')
    const url = `http://127.0.0.1:${address.port}/`
    browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-skia-graphite'] })
    for (const theme of ['dark', 'light']) {
      const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
      try {
        const initial = { ...createEmptyBuildState(), slots: { ring1: 26007 }, itemForgemagie: { ring1: { 'exo:range': 2 } } }
        await context.addInitScript(({ initial, theme }) => {
          localStorage.setItem('buildplanner-state', JSON.stringify(initial))
          localStorage.setItem('buildplanner-theme', theme)
        }, { initial, theme })
        const page = await context.newPage(), errors: string[] = []
        page.on('pageerror', error => errors.push(error.message))
        await page.goto(url)
        await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })
        await page.evaluate(() => document.fonts.ready)
        const initialState = await page.evaluate(() => JSON.parse(localStorage.getItem('buildplanner-state')!))
        let presentation: unknown
        for (const mode of ['Enter', 'Space', 'pointer']) {
          const slot = page.locator('[data-search-slot-key="ring1"]')
          await slot.click()
          const detail = page.locator('.equipped-slot-details')
          await detail.waitFor({ state: 'visible' })
          const command = detail.locator('.set-link')
          const current = await command.evaluate(element => {
            const style = getComputedStyle(element), box = element.getBoundingClientRect()
            return { tag: element.tagName, role: element.getAttribute('role'), font: [style.fontFamily, style.fontSize, style.fontWeight, style.lineHeight], color: style.color, background: style.backgroundColor, border: style.border, padding: style.padding, width: box.width, height: box.height }
          })
          assert.equal(current.tag, 'SMALL', 'the separate visual migration has not been silently performed')
          assert.equal(current.role, 'button')
          if (presentation) assert.deepEqual(current, presentation, `${theme}: reopening preserves the command presentation`)
          else presentation = current
          const tracker = await page.evaluateHandle(() => {
            const state = { opened: 0 }
            const observer = new MutationObserver(records => {
              for (const record of records) for (const node of record.addedNodes) {
                if (node instanceof Element && node.matches('.item-set-dialog')) state.opened++
              }
            })
            observer.observe(document.body, { childList: true, subtree: true })
            return { state, observer }
          })
          await command.focus()
          if (mode === 'Space') {
            const scrollBefore = await page.evaluate(() => [window.scrollX, window.scrollY, ...[...document.querySelectorAll('.equipped-slot-details, .equipped-slot-item-card')].map(el => el.scrollTop)])
            await page.keyboard.down('Space')
            await page.keyboard.down('Space')
            await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())))
            assert.equal(await page.locator('.item-set-dialog').count(), 0, 'Space is a release action, including repeated keydown')
            assert.deepEqual(await page.evaluate(() => [window.scrollX, window.scrollY, ...[...document.querySelectorAll('.equipped-slot-details, .equipped-slot-item-card')].map(el => el.scrollTop)]), scrollBefore, 'Space cannot scroll the page or the item card')
            await page.keyboard.up('Space')
          } else if (mode === 'Enter') await page.keyboard.press('Enter')
          else await command.click()
          const panoplie = page.locator('.item-set-dialog')
          await panoplie.waitFor({ state: 'visible' })
          assert.equal(await panoplie.count(), 1)
          assert.equal(await tracker.evaluate(value => value.state.opened), 1, `${theme}/${mode}: exactly one Panoplie opening`)
          await page.waitForFunction(() => Boolean(document.activeElement?.closest('.item-set-dialog')))
          assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('buildplanner-state')!)), initialState)
          await page.keyboard.press('Escape')
          await panoplie.waitFor({ state: 'hidden' })
          await page.waitForFunction(() => document.activeElement === document.querySelector('[data-search-slot-key="ring1"]'))
          assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('buildplanner-state')!)), initialState, `${theme}/${mode}: cancellation preserves slots and FM`)
          await tracker.evaluate(value => value.observer.disconnect())
          await tracker.dispose()
        }
        assert.deepEqual(errors, [])
      } finally { await context.close() }
    }
  } finally { await browser?.close(); await server.close() }
})
