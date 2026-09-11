import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { chromium } from 'playwright-core'

const projectRoot = resolve(import.meta.dirname, '..')
const require = createRequire(import.meta.url)
const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
const uiStyles = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
const roboto700 = readFileSync(resolve(projectRoot, 'node_modules/@quasar/extras/roboto-font/web-font/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWuYjalmUiAw.woff')).toString('base64')

function cssRule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = styles.match(new RegExp(`${escaped}\\s*\\{([\\s\\S]*?)\\n\\}`, 'm'))
  assert.ok(match, `missing ${selector}`)
  return match[1]
}

test('global forgemagie keeps only its content viewport after title removal', () => {
  const section = app.match(/<DcFrostPanel class="stat-group global-forgemagie-panel">([\s\S]*?)<\/DcFrostPanel>/)?.[1] ?? ''
  const panel = cssRule('.global-forgemagie-panel')

  assert.doesNotMatch(section, /<h3>\s*Forgemagie globale\s*<\/h3>/)
  assert.match(panel, /grid-template-rows:\s*minmax\(0, 1fr\);/)
  assert.match(panel, /gap:\s*0;/)
  assert.doesNotMatch(styles, /\.global-forgemagie-panel\s*>\s*h3\s*\{/)
})

test('global forgemagie gives its canonical inset and overflow to DcScrollArea', () => {
  const section = app.match(/<DcFrostPanel class="stat-group global-forgemagie-panel">([\s\S]*?)<\/DcFrostPanel>/)?.[1] ?? ''
  const panel = cssRule('.global-forgemagie-panel')
  const scrollContent = cssRule('.global-forgemagie-scroll .dc-scroll-area__content')
  const list = cssRule('.global-forgemagie-list')

  assert.match(section, /<DcScrollArea ref="globalForgemagieScrollArea" class="global-forgemagie-scroll" axis="vertical" :gap="8"/)
  assert.match(section, /v-if="!globalForgemagieBonuses\.length"[\s\S]*?<div v-else class="global-forgemagie-list"/)
  const geometry = readFileSync(resolve(projectRoot, 'src/compositions/buildGeometry.css'), 'utf8')
  assert.match(geometry, /\.app-shell \.global-forgemagie-panel \{\s*margin-inline: calc\(var\(--bp-geo-side-inset-left\) - var\(--dc-material-border-width\)\) calc\(var\(--bp-geo-side-inset-right\) - var\(--dc-material-border-width\)\);\s*margin-bottom: var\(--dc-space-panel\);/)
  assert.match(panel, /padding:\s*0;/)
  assert.match(scrollContent, /display:\s*grid;/)
  assert.match(scrollContent, /grid-template-rows:\s*minmax\(0, 1fr\);/)
  assert.doesNotMatch(list, /overflow|scrollbar-gutter/)
  assert.doesNotMatch(styles, /\.global-forgemagie-(?:panel|list)::?-webkit-scrollbar/)
})

test('global forgemagie derives column capacity from the rendered row pitch', () => {
  assert.match(app, /globalForgemagieScrollArea\.value\?\.viewportElement/)
  assert.match(app, /getComputedStyle\(forgemagieList\)\.rowGap/)
  assert.match(app, /forgemagieRow\.getBoundingClientRect\(\)\.height \+ rowGap/)
  assert.doesNotMatch(app, /Math\.floor\(\(forgemagieList\.clientHeight \+ 4\) \/ 28\)/)
  const list = cssRule('.global-forgemagie-list')
  assert.match(app, /class="global-forgemagie-row dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5"/)
  assert.match(list, /row-gap:\s*var\(--dc-dense-stat-row-gap\);/)
  assert.match(list, /column-gap:\s*var\(--dc-space-content\);/)
  assert.doesNotMatch(list, /row-gap:\s*4px;/)
})

test('global forgemagie shares capacity-5 without a local 43px track', async () => {
  assert.match(app, /function formatGlobalForgemagieAmount\(value: number\)/)
  assert.match(app, /formatGlobalForgemagieAmount\(entry\.bonus\.amount\)/)
  assert.doesNotMatch(app, /rounded > 0 \? '\+' : ''/)
  assert.match(app, /data-dense-stat-line-value-capacity="capacity-5"/)
  assert.doesNotMatch(styles, /--bp-global-forgemagie-value-track-width|43px/)

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
    const values = [999, 1000, 99999, -999, -1000, -9999]
    const formatter = new Intl.NumberFormat('fr-FR')
    const formatted = values.map((value) => formatter.format(value))
    await page.setContent(`
      <style>
        @font-face { font-family: Roboto; font-style: normal; font-weight: 700; src: url(data:font/woff;base64,${roboto700}) format('woff'); }
        .measure, .track { box-sizing:border-box; font:700 12px/1 Roboto; font-variant-numeric:tabular-nums; white-space:nowrap; }
        .measure { display:inline-block; }
        .track { width:36px; overflow:hidden; }
      </style>
      <span id="positive" class="measure">${formatted[2]}</span>
      <span id="negative" class="measure">${formatted[5]}</span>
      ${formatted.map((value, index) => `<strong class="track" data-index="${index}">${value}</strong>`).join('')}
    `)
    await page.evaluate(() => document.fonts.ready)
    const metrics = await page.evaluate(() => ({
      positive: document.querySelector<HTMLElement>('#positive')!.getBoundingClientRect().width,
      negative: document.querySelector<HTMLElement>('#negative')!.getBoundingClientRect().width,
      tracks: [...document.querySelectorAll<HTMLElement>('.track')].map((element) => ({ client: element.clientWidth, scroll: element.scrollWidth })),
    }))

    assert.equal(formatted[2], '99\u202f999')
    assert.equal(formatted[5], '-9\u202f999')
    assert.equal(metrics.positive, 35.921875)
    assert.equal(metrics.negative, 33.765625)
    assert.equal(Math.ceil(Math.max(metrics.positive, metrics.negative)), 36)
    assert.ok(metrics.tracks.every(({ client, scroll }) => scroll <= client))
  } finally {
    await browser.close()
  }
})

test('global forgemagie uses the real icon-first DOM without a DEV projection', async () => {
  assert.doesNotMatch(app, /denseStatIconFirstPrototypeEnabled|data-dense-stat-icon-first-prototype/)
  assert.match(app, /class="global-forgemagie-row dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5"/)

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 })
    await page.setContent(`
      <style>${uiStyles}\n${styles}</style>
      <main class="build-workspace">
        <article class="global-forgemagie-row dc-dense-stat-line tone-undermage" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5" style="width:172px;height:18px">
          <span class="dc-dense-stat-line__icon"><span class="global-forgemagie-icon-placeholder"></span></span><strong class="dc-dense-stat-line__value">-50</strong><span class="dc-dense-stat-line__label">Résistance critique</span>
        </article>
      </main>
    `)
    const geometry = await page.evaluate(() => {
      const row = document.querySelector<HTMLElement>('.global-forgemagie-row')!
      const [icon, value, label] = [...row.children].map((element) => element.getBoundingClientRect())
      return {
        tracks: getComputedStyle(row).gridTemplateColumns,
        gap: getComputedStyle(row).columnGap,
        value: { x: value.x, width: value.width, center: value.top + value.height / 2 },
        icon: { x: icon.x, width: icon.width, center: icon.top + icon.height / 2 },
        label: { x: label.x, width: label.width, center: label.top + label.height / 2 },
      }
    })

    assert.equal(geometry.tracks, '18px 36px 110px')
    assert.equal(geometry.gap, '4px')
    assert.deepEqual(
      [geometry.icon.x, geometry.value.x, geometry.label.x],
      [0, 22, 62],
    )
    assert.deepEqual(
      [geometry.icon.width, geometry.value.width, geometry.label.width],
      [18, 36, 110],
    )
    assert.equal(geometry.icon.center, geometry.value.center)
    assert.equal(geometry.value.center, geometry.label.center)
  } finally {
    await browser.close()
  }
})

test('global forgemagie test fixture certifies one/two columns and overflow without product data', async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
    const rows = (count: number, twoColumns: boolean) => Array.from({ length: count }, (_, index) => {
      const firstColumn = !twoColumns || index < 29
      const row = firstColumn ? index + 1 : index - 29 + 1
      return `<article class="global-forgemagie-row" style="grid-column:${firstColumn ? 1 : 2};grid-row:${row}"><strong>99\u202f999</strong><i></i><span>Puissance</span></article>`
    }).join('')
    const fixture = (id: string, count: number, twoColumns: boolean, rail: boolean) => `
      <section id="${id}" class="dc-scroll-area global-forgemagie-scroll" data-axis="vertical" data-gap="8">
        <div class="dc-scroll-area__viewport"><div class="dc-scroll-area__content"><div class="global-forgemagie-list${twoColumns ? ' two-columns' : ''}">${rows(count, twoColumns)}</div></div></div>
        ${rail ? '<div class="dc-scroll-area__rail dc-scroll-area__rail--vertical"><div class="dc-scroll-area__thumb dc-scroll-area__thumb--vertical"></div></div>' : ''}
      </section>`
    await page.setContent(`
      <style>${uiStyles}\n${styles}
        @font-face { font-family:Roboto; font-style:normal; font-weight:700; src:url(data:font/woff;base64,${roboto700}) format('woff'); }
        .global-forgemagie-scroll { width:368px; height:656px; }
        .global-forgemagie-row { height:18px; }
        .global-forgemagie-row i { width:18px; height:18px; }
      </style>
      ${fixture('single', 29, false, false)}${fixture('fit', 58, true, false)}${fixture('overflow', 59, true, true)}
    `)
    await page.evaluate(() => document.fonts.ready)
    const geometry = await page.evaluate(() => Object.fromEntries(['single', 'fit', 'overflow'].map((id) => {
      const root = document.querySelector<HTMLElement>(`#${id}`)!
      const viewport = root.querySelector<HTMLElement>('.dc-scroll-area__viewport')!
      const list = root.querySelector<HTMLElement>('.global-forgemagie-list')!
      const rows = [...root.querySelectorAll<HTMLElement>('.global-forgemagie-row')]
      const first = rows[0]!.getBoundingClientRect()
      const secondColumn = rows[29]?.getBoundingClientRect()
      return [id, {
        viewportWidth: viewport.getBoundingClientRect().width,
        clientHeight: viewport.clientHeight,
        scrollHeight: viewport.scrollHeight,
        gridTemplateColumns: getComputedStyle(list).gridTemplateColumns,
        firstX: first.x,
        secondColumnX: secondColumn?.x ?? null,
        columnWidth: first.width,
        railWidth: root.querySelector<HTMLElement>('.dc-scroll-area__rail')?.getBoundingClientRect().width || 0,
      }]
    })))

    assert.equal(geometry.single.scrollHeight, geometry.single.clientHeight)
    assert.equal(geometry.single.gridTemplateColumns, '352px')
    assert.equal(geometry.single.secondColumnX, null)
    assert.equal(geometry.single.columnWidth, 352)
    assert.equal(geometry.fit.scrollHeight, geometry.fit.clientHeight)
    assert.ok(geometry.overflow.scrollHeight > geometry.overflow.clientHeight)
    assert.equal(geometry.fit.viewportWidth, geometry.overflow.viewportWidth)
    assert.equal(geometry.fit.firstX, geometry.overflow.firstX)
    assert.equal(geometry.fit.secondColumnX, geometry.overflow.secondColumnX)
    assert.equal(geometry.fit.columnWidth, 172)
    assert.equal(geometry.overflow.railWidth, 4)
  } finally {
    await browser.close()
  }
})

test('global forgemagie empty copy uses canonical secondary Content UI without promoting its legacy frame', () => {
  const empty = cssRule('.global-forgemagie-panel .empty-state.compact')
  assert.match(empty, /color:\s*var\(--dc-gray-165-045\);/)
  assert.match(empty, /font:\s*var\(--dc-type-content\);/)
  assert.match(empty, /line-height:\s*var\(--dc-type-content-multiline-line-box\);/)
})

test('global forgemagie empty state fills and centers in the real scroll content viewport', async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
    await page.setContent(`
      <style>${uiStyles}\n${styles}</style>
      <section class="stat-group global-forgemagie-panel" style="width:370px;height:742px;margin:0">
        <section class="dc-scroll-area global-forgemagie-scroll" data-axis="vertical" data-gap="8">
          <div class="dc-scroll-area__viewport">
            <div class="dc-scroll-area__content">
              <p class="empty-state compact">Aucun bonus de forgemagie.</p>
            </div>
          </div>
        </section>
      </section>
    `)

    const geometry = await page.evaluate(() => {
      const viewport = document.querySelector<HTMLElement>('.dc-scroll-area__viewport')!
      const content = document.querySelector<HTMLElement>('.dc-scroll-area__content')!
      const empty = document.querySelector<HTMLElement>('.empty-state.compact')!
      const viewportRect = viewport.getBoundingClientRect()
      const contentRect = content.getBoundingClientRect()
      const emptyRect = empty.getBoundingClientRect()
      return {
        viewport: { width: viewportRect.width, height: viewportRect.height },
        content: { width: contentRect.width, height: contentRect.height },
        empty: { width: emptyRect.width, height: emptyRect.height },
        centerDelta: (emptyRect.top + emptyRect.height / 2) - (viewportRect.top + viewportRect.height / 2),
        panelGap: getComputedStyle(document.querySelector<HTMLElement>('.global-forgemagie-panel')!).gap,
      }
    })

    assert.deepEqual(geometry.content, geometry.viewport)
    assert.deepEqual(geometry.empty, geometry.viewport)
    assert.equal(geometry.centerDelta, 0)
    assert.equal(geometry.panelGap, '0px')
  } finally {
    await browser.close()
  }
})

test('global forgemagie uses its own validated Exo, Overmage and Undermage semantics', () => {
  const exotic = cssRule('.global-forgemagie-row.tone-exotic strong')
  const overmage = cssRule('.global-forgemagie-row.tone-overmage strong')
  const undermage = cssRule('.global-forgemagie-row.tone-undermage strong')

  assert.match(styles, /--bp-forgemagie-state-exo:\s*oklch\(70% 0\.17 250\);/)
  assert.match(styles, /--bp-forgemagie-state-overmage:\s*oklch\(70% 0\.17 145\);/)
  assert.match(styles, /--bp-forgemagie-state-undermage:\s*oklch\(70% 0\.17 25\);/)
  assert.match(exotic, /color:\s*var\(--bp-forgemagie-state-exo\);/)
  assert.match(overmage, /color:\s*var\(--bp-forgemagie-state-overmage\);/)
  assert.match(undermage, /color:\s*var\(--bp-forgemagie-state-undermage\);/)
  assert.doesNotMatch(`${exotic}\n${overmage}\n${undermage}`, /--dc-data-state-(?:negative|capped|buff)/)
})
