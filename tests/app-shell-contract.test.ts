import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import test from 'node:test'
import { chromium } from 'playwright-core'
import { deriveBuildGeometry } from '../src/compositions/buildGeometry'
import { sharedItemMediaPrimaryReference } from './helpers/buildGeometryFixture'

const projectRoot = resolve(import.meta.dirname, '..')
const require = createRequire(import.meta.url)
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')
const styles = read('src/style.css')
const geometryStyles = read('src/compositions/buildGeometry.css')
const uiStyles = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')

function cssRule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = geometryStyles.match(new RegExp(`${escaped}\\s*\\{([\\s\\S]*?)\\n\\}`, 'm'))
  assert.ok(match, `missing ${selector}`)
  return match[1]
}

test('the desktop app shell has one tokenized source of truth for side panels and structural space', () => {
  const shell = cssRule('.app-shell')
  const workspace = cssRule('.app-shell .build-workspace')

  assert.match(shell, /padding:\s*var\(--bp-geo-margin\);/)
  assert.match(workspace, /grid-template-columns:\s*var\(--bp-geo-side\)\s*var\(--bp-geo-center\)\s*var\(--bp-geo-side\);/)
  assert.match(workspace, /gap:\s*var\(--bp-geo-gap\);/)
  assert.doesNotMatch(workspace, /(?:400px|1064px|14px)/)
  assert.equal(deriveBuildGeometry(1280, sharedItemMediaPrimaryReference).width, 1920, 'sub-reference widths do not silently create a second responsive geometry contract')
})

test('the desktop shell projects fixed side bricks and gives only the remaining budget to the center', async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    for (const width of [1920, 2560, 3840]) {
      const g = deriveBuildGeometry(width, sharedItemMediaPrimaryReference)
      const page = await browser.newPage({ viewport: { width, height: 1080 } })
      await page.setContent(`
        <style>${uiStyles}\n${styles}\n${geometryStyles}</style>
        <div id="app"><section class="app-shell" style="${Object.entries(g.variables).map(([k,v])=>`${k}:${v}`).join(';')}"><main class="build-workspace">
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

      assert.equal(geometry.shellPadding, `${g.margin}px`)
      assert.equal(geometry.columnGap, `${g.gap}px`)
      assert.deepEqual(geometry.left, { x: g.margin, width: g.side })
      assert.deepEqual(geometry.center, { x: g.margin + g.side + g.gap, width: g.center })
      assert.deepEqual(geometry.right, { x: width - g.margin - g.side, width: g.side })
      await page.close()
    }
  } finally {
    await browser.close()
  }
})
