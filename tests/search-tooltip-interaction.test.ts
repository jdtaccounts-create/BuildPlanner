import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'
import { buildSync } from 'esbuild'
import { chromium } from 'playwright-core'

const root = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(root, path), 'utf8')

test('Search host coordinates anchor focus, pointer travel and the passive tooltip surface', () => {
  const app = read('src/App.vue')
  assert.match(app, /appTooltipInteraction\.enterAnchor\(target, modality\)/)
  assert.match(app, /handleAppTooltipPointerOut\(event: PointerEvent\)[\s\S]*?leaveAnchor\(target, 'pointer'/)
  assert.match(app, /handleAppTooltipFocusOut\(event: FocusEvent\)[\s\S]*?leaveAnchor\(target, 'focus'/)
  assert.match(app, /@pointerenter="handleAppTooltipPointerEnter"/)
  assert.match(app, /@pointerleave="handleAppTooltipPointerLeave"/)
  assert.match(app, /appTooltipInteraction\.dismissWithEscape\(appTooltipTarget\.value\)[\s\S]*?hideAppTooltip\(undefined, true\)/)
  assert.match(app, /document\.addEventListener\('keydown', closeContextualMenuOnEscape\)/)
  assert.match(app, /document\.addEventListener\('pointerout', handleAppTooltipPointerOut, true\)/)
  assert.match(app, /document\.addEventListener\('focusout', handleAppTooltipFocusOut, true\)/)
})

test('passive tooltip survives trigger-to-surface travel and Escape waits for anchor exit/re-entry', async () => {
  const script = buildSync({ entryPoints: [resolve(root, 'src/compositions/appTooltipInteraction.ts')], bundle: true, write: false, platform: 'browser', format: 'iife', globalName: 'AppTooltip' }).outputFiles[0]!.text
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    const page = await browser.newPage()
    await page.setContent('<button id="anchor">trigger</button><div id="tip" role="tooltip">passive text</div>')
    await page.addScriptTag({ content: script })
    await page.evaluate(() => {
      const w = window as any
      w.closeCount = 0
      const target = document.querySelector<HTMLElement>('#anchor')!
      w.target = target
      w.controller = new w.AppTooltip.AppTooltipInteraction(() => w.closeCount++, 1000)
      w.controller.enterAnchor(target, 'pointer')
      w.controller.leaveAnchor(target, 'pointer')
    })
    await page.waitForTimeout(25)
    await page.evaluate(() => (window as any).controller.enterSurface((window as any).target))
    await page.waitForTimeout(1050)
    assert.equal(await page.evaluate(() => (window as any).closeCount), 0, 'surface hover cancels the close scheduled while crossing the gap')
    await page.evaluate(() => (window as any).controller.leaveSurface((window as any).target))
    await page.waitForFunction(() => (window as any).closeCount === 1)

    const escaped = await page.evaluate(() => {
      const w = window as any, target = w.target
      w.controller.enterAnchor(target, 'focus')
      w.controller.dismissWithEscape(target)
      const suppressed = w.controller.enterAnchor(target, 'focus')
      w.controller.leaveAnchor(target, 'focus')
      const reopenedAfterExit = w.controller.enterAnchor(target, 'focus')
      w.controller.leaveAnchor(target, 'focus')
      w.controller.enterAnchor(target, 'pointer')
      w.controller.dismissWithEscape(target)
      const pointerSuppressed = w.controller.enterAnchor(target, 'pointer')
      w.controller.leaveAnchor(target, 'pointer')
      const pointerReopenedAfterExit = w.controller.enterAnchor(target, 'pointer')
      w.controller.reset()
      w.controller.enterAnchor(target, 'focus')
      w.controller.enterAnchor(target, 'pointer')
      w.controller.dismissWithEscape(target)
      const focusSuppressed = w.controller.enterAnchor(target, 'focus')
      w.controller.leaveAnchor(target, 'pointer')
      const pointerReopenedWhileFocusRemainsSuppressed = w.controller.enterAnchor(target, 'pointer')
      const focusStillSuppressed = w.controller.enterAnchor(target, 'focus')
      return { suppressed, reopenedAfterExit, pointerSuppressed, pointerReopenedAfterExit, focusSuppressed, pointerReopenedWhileFocusRemainsSuppressed, focusStillSuppressed }
    })
    assert.deepEqual(escaped, { suppressed: false, reopenedAfterExit: true, pointerSuppressed: false, pointerReopenedAfterExit: true,
      focusSuppressed: false, pointerReopenedWhileFocusRemainsSuppressed: true, focusStillSuppressed: false })
  } finally { await browser.close() }
})
