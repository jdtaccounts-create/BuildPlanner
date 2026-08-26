import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'
import { chromium } from 'playwright-core'
import { positionDcContextMenu, snapDcContextMenuSize } from '../packages/dofus-companion-ui/src/templates/contextMenuGeometry'

const projectRoot = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')
const commonCss = [
  read('packages/dofus-companion-ui/src/tokens/theme.css'),
  read('packages/dofus-companion-ui/src/materials/liquid.css'),
  read('packages/dofus-companion-ui/src/materials/frost.css'),
  read('src/style.css'),
].join('\n')

type MenuFixture = Readonly<{
  id: string
  labels: readonly string[]
  icons?: readonly string[]
  anchor: Readonly<{ left: number; top: number; width: number; height: number }>
}>

const fixtures: readonly MenuFixture[] = [
  {
    id: 'parchments',
    labels: ['Mettre tous les parchemins à 0', 'Mettre tous les parchemins à 100'],
    anchor: { left: 186.4, top: 156.2, width: 28, height: 28 },
  },
  {
    id: 'clear',
    labels: ['Équipements', 'Caractéristiques', 'Forgemagie', 'Tout effacer'],
    icons: ['inventory_2', 'tune', 'auto_fix_high', 'delete_sweep'],
    anchor: { left: 38.5, top: 654.6, width: 34, height: 34 },
  },
  {
    id: 'saved-build',
    labels: ['Exporter', 'Renommer', 'Dupliquer', 'Supprimer'],
    icons: ['ios_share', 'edit', 'content_copy', 'delete'],
    anchor: { left: 1136.4, top: 84.2, width: 34, height: 34 },
  },
]

const menuMarkup = (fixture: MenuFixture) => `
  <button id="anchor-${fixture.id}" style="position:fixed;left:${fixture.anchor.left}px;top:${fixture.anchor.top}px;width:${fixture.anchor.width}px;height:${fixture.anchor.height}px">ancre</button>
  <section id="menu-${fixture.id}" class="clear-build-menu-card contextual-liquid-menu dc-context-menu dc-liquid-overlay" style="position:fixed;visibility:hidden">
    ${fixture.labels.map((label, index) => `<button class="dc-menu-action${label === 'Tout effacer' || label === 'Supprimer' ? ' dc-menu-action--destructive' : ''}">${fixture.icons?.[index] ? `<span class="material-icons">${fixture.icons[index]}</span>` : ''}<span class="dc-menu-action__label">${label}</span></button>`).join('')}
  </section>`

test('DcContextMenu snaps all covered natural-width compositions to a whole-pixel rectangle', async () => {
  const template = read('packages/dofus-companion-ui/src/templates/DcContextMenu.vue')
  const app = read('src/App.vue')
  const liquidMaterial = read('packages/dofus-companion-ui/src/materials/liquid.css')
  const appStyle = read('src/style.css')
  assert.match(template, /snapDcContextMenuSize/)
  assert.match(app, /positionDcContextMenu/)
  assert.match(liquidMaterial, /\.dc-liquid-overlay\s*\{[\s\S]*?box-sizing:\s*border-box;[\s\S]*?border:\s*0;[\s\S]*?border-radius:\s*var\(--dc-radius-liquid\);[\s\S]*?background:\s*transparent;[\s\S]*?box-shadow:\s*none;[\s\S]*?overflow:\s*hidden;/)
  const localMenuShell = appStyle.match(/\.clear-build-menu-card\.dc-liquid-overlay\s*\{([\s\S]*?)\n\}/)?.[1] ?? ''
  assert.doesNotMatch(localMenuShell, /\b(?:border|background|box-shadow|overflow|box-sizing)\s*:/, 'BuildPlanner keeps only contextual layout; the common template owns the shell')

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 })
    for (const theme of ['dark', 'light'] as const) {
      await page.setContent(`<style>${commonCss}</style>${fixtures.map(menuMarkup).join('')}`)
      const raw = await page.evaluate(({ theme, fixtures }) => {
        document.documentElement.dataset.theme = theme === 'light' ? 'light' : ''
        return fixtures.map((fixture) => {
          const anchor = document.getElementById(`anchor-${fixture.id}`)!
          const menu = document.getElementById(`menu-${fixture.id}`)!
          const anchorRect = anchor.getBoundingClientRect()
          const menuRect = menu.getBoundingClientRect()
          const contentOverflow = Math.max(0, ...Array.from(menu.querySelectorAll<HTMLElement>('.dc-menu-action')).map((line) => line.scrollWidth - line.clientWidth))
          return { id: fixture.id, anchor: { left: anchorRect.left, top: anchorRect.top, width: anchorRect.width, bottom: anchorRect.bottom }, size: { width: menuRect.width + contentOverflow, height: menuRect.height } }
        })
      }, { theme, fixtures })
      const positions = raw.map(({ id, anchor, size }) => ({ id, ...positionDcContextMenu(anchor, snapDcContextMenuSize(size), { width: 1200, height: 800 }) }))
      await page.evaluate((positions) => {
        for (const position of positions) {
          const menu = document.getElementById(`menu-${position.id}`)!
          Object.assign(menu.style, { left: `${position.left}px`, top: `${position.top}px`, width: `${position.width}px`, height: `${position.height}px`, visibility: 'visible' })
        }
      }, positions)

      const measured = await page.evaluate((fixtures) => fixtures.map((fixture) => {
        const menu = document.getElementById(`menu-${fixture.id}`)!
        const rect = menu.getBoundingClientRect()
        const lines = Array.from(menu.querySelectorAll<HTMLElement>('.dc-menu-action')).map((line) => {
          const lineRect = line.getBoundingClientRect()
          return {
            x: lineRect.x, y: lineRect.y, width: lineRect.width, height: lineRect.height,
            scrollWidth: line.scrollWidth, clientWidth: line.clientWidth,
            whiteSpace: getComputedStyle(line).whiteSpace,
          }
        })
        return { id: fixture.id, menu: { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, lines }
      }), fixtures)

      for (const composition of measured) {
        for (const value of Object.values(composition.menu)) assert.equal(Number.isInteger(value), true, `${theme}/${composition.id}: menu geometry must be integer (${value})`)
        for (const line of composition.lines) {
          for (const value of [line.x, line.y, line.width, line.height]) assert.equal(Number.isInteger(value), true, `${theme}/${composition.id}: line geometry must be integer (${value})`)
          assert.equal(line.height, 34, `${theme}/${composition.id}: menu line height`)
          assert.equal(line.whiteSpace, 'nowrap', `${theme}/${composition.id}: no wrapping`)
          assert.ok(line.scrollWidth <= line.clientWidth, `${theme}/${composition.id}: no clipping`)
          assert.equal(line.width, composition.menu.width - 30, `${theme}/${composition.id}: 14px useful inset after the 1px optical edge on each side`)
        }
      }
    }
  } finally {
    await browser.close()
  }
})

test('DcContextMenu common positioner preserves viewport bounds and above-anchor fallback with integer geometry', () => {
  const below = positionDcContextMenu({ left: 186.4, top: 156.2, width: 28, bottom: 184.2 }, { width: 198.61, height: 104 }, { width: 1200, height: 800 })
  const above = positionDcContextMenu({ left: 38.5, top: 654.6, width: 34, bottom: 688.6 }, { width: 134.8, height: 188 }, { width: 1200, height: 800 })
  const nearRight = positionDcContextMenu({ left: 1136.4, top: 84.2, width: 34, bottom: 118.2 }, { width: 105.34, height: 188 }, { width: 1200, height: 800 })

  for (const rect of [below, above, nearRight]) for (const value of Object.values(rect)) assert.equal(Number.isInteger(value), true)
  assert.equal(above.top < 654.6, true, 'menu flips above its anchor when it cannot fit below')
  assert.equal(nearRight.left <= 1200 - nearRight.width - 14, true, 'menu stays inside the right viewport inset')
})
