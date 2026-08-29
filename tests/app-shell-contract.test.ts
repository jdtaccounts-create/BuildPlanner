import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'
import { chromium } from 'playwright-core'

const projectRoot = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')
const styles = read('src/style.css')
const tokens = read('packages/dofus-companion-ui/src/tokens/theme.css')
const designSystem = read('packages/dofus-companion-ui/docs/DOFUS_APP_DESIGN_SYSTEM.md')

function cssRule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = styles.match(new RegExp(`${escaped}\\s*\\{([\\s\\S]*?)\\n\\}`, 'm'))
  assert.ok(match, `missing ${selector}`)
  return match[1]
}

test('the desktop app shell has one tokenized source of truth for side panels and structural space', () => {
  const shell = cssRule('.app-shell')
  const workspace = cssRule('.build-workspace')

  assert.match(styles, /--dc-shell-side-panel-width:\s*400px;/)
  assert.match(shell, /padding:\s*var\(--dc-space-panel\);/)
  assert.match(workspace, /grid-template-columns:\s*var\(--dc-shell-side-panel-width\)\s*minmax\(0, 1fr\)\s*var\(--dc-shell-side-panel-width\);/)
  assert.match(workspace, /gap:\s*var\(--dc-space-panel\);/)
  assert.doesNotMatch(workspace, /(?:400px|1064px|14px)/)
  assert.match(styles, /@media \(max-width: 1280px\)\s*\{\s*\.build-workspace\s*\{\s*grid-template-columns: minmax\(250px, 320px\) minmax\(520px, 1fr\) minmax\(270px, 330px\);/)
  assert.match(designSystem, /1920 − 2 × 400 − 4 × 14 = 1064 px/)
})

test('the desktop shell keeps sides and gaps fixed while the center absorbs viewport width', async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    for (const [width, expectedCenter] of [[1920, 1064], [1600, 744]] as const) {
      const page = await browser.newPage({ viewport: { width, height: 1080 } })
      await page.setContent(`
        <style>${tokens}\n${styles}</style>
        <div id="app"><section class="app-shell"><main class="build-workspace">
          <aside id="left"></aside><section id="center"></section><aside id="right"></aside>
        </main></section></div>
      `)
      const geometry = await page.evaluate(`(() => {
        const rect = (id) => {
          const value = document.getElementById(id)?.getBoundingClientRect()
          return value && { x: value.x, width: value.width }
        }
        const workspace = document.querySelector('.build-workspace')
        const shell = document.querySelector('.app-shell')
        return {
          shellPadding: getComputedStyle(shell).paddingLeft,
          columnGap: getComputedStyle(workspace).columnGap,
          left: rect('left'),
          center: rect('center'),
          right: rect('right'),
        }
      })()`)

      assert.equal(geometry.shellPadding, '14px')
      assert.equal(geometry.columnGap, '14px')
      assert.deepEqual(geometry.left, { x: 14, width: 400 })
      assert.deepEqual(geometry.center, { x: 428, width: expectedCenter })
      assert.deepEqual(geometry.right, { x: 442 + expectedCenter, width: 400 })
      await page.close()
    }
  } finally {
    await browser.close()
  }
})
