import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'
import { chromium } from 'playwright-core'
import { DC_GEOMETRY_METRIC_PROPERTIES } from '@dofus-companion/ui'
import { deriveBuildGeometry as derive, distributePixelRemainder } from '../src/compositions/buildGeometry'
import { projectUiGeometry, type UiGeometryReference } from '../src/compositions/useBuildGeometry'
import { geometryFixtureCss, sharedItemMediaPrimaryReference } from './helpers/buildGeometryFixture'
const read = (path: string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const geometry = read('src/compositions/buildGeometry.css')
const sum = (values: number[]) => values.reduce((a,b)=>a+b,0)

test('B5 typography projects Heading, Data, Body and Compact lengths independently and deterministically', () => {
  const require = createRequire(import.meta.url)
  const css = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
  const reference = Object.fromEntries(DC_GEOMETRY_METRIC_PROPERTIES.map(property => {
    const match = css.match(new RegExp(`${property}:\\s*([0-9.]+)px`))
    assert.ok(match, property)
    return [property, Number(match[1])]
  })) as UiGeometryReference
  const before = { ...reference }
  for (const [width, headingSize, headingBox, dataSize, dataBox, bodySize, bodyBox, compactSize, compactBox] of [
    [1920, 14, 20, 14, 18, 12, 18, 12, 16],
    [2560, 19, 27, 19, 24, 16, 24, 16, 21],
    [3840, 28, 40, 28, 36, 24, 36, 24, 32],
  ]) {
    const scale = width! / 1920, projected = projectUiGeometry(reference, scale)
    assert.deepEqual(projected, projectUiGeometry(reference, scale))
    assert.deepEqual([
      projected['--dc-type-heading-size'], projected['--dc-type-heading-line-box'],
      projected['--dc-type-data-size'], projected['--dc-type-data-line-box'],
      projected['--dc-type-body-size'], projected['--dc-type-body-line-box'],
      projected['--dc-type-compact-size'], projected['--dc-type-compact-line-box'],
    ], [headingSize, headingBox, dataSize, dataBox, bodySize, bodyBox, compactSize, compactBox].map(value => `${value}px`))
    assert.ok(Object.values(projected).every(value => Number.isInteger(parseFloat(value))))
  }
  assert.deepEqual(reference, before)
  for (const invalid of [NaN, Infinity, 0, -1]) assert.throws(() => projectUiGeometry(reference, invalid), RangeError)
  assert.doesNotMatch(geometry, /line-height\s*:/)
  assert.doesNotMatch(read('src/compositions/useBuildGeometry.ts'), /19px|28px|\*\s*1\.5/)
})

test('Canonical geometry has no DEV gate, copied UI lengths or material scaling', () => {
  const app = read('src/App.vue'), hook = read('src/compositions/useBuildGeometry.ts')
  assert.match(app, /useBuildGeometry\(\)/)
  assert.match(app, /:style="buildGeometryStyle"/)
  assert.match(read('src/main.ts'), /compositions\/buildGeometry.css/)
  for (const source of [app, hook, geometry, read('src/main.ts')]) assert.doesNotMatch(source, /experimentalGeometry|bp-experimental-geometry|geometryV[0-5]/)
  const css = geometry.replace(/\/\*[\s\S]*?\*\//g, '')
  assert.doesNotMatch(css, /(?:background|border-radius|border-width|border-color|box-shadow|filter|opacity|color|outline|transform|zoom)\s*:/)
  assert.doesNotMatch(css, /--dc-[\w-]*\s*:/)
  assert.match(hook, /DC_GEOMETRY_METRIC_PROPERTIES/)
  assert.match(hook, /readUiGeometryReference\(document.documentElement\)/)
  assert.match(hook, /new ResizeObserver\(reconcileHeader\)/)
  assert.equal((app.match(/<SearchQuickFilters /g)||[]).length, 2)
  for (const value of [NaN, Infinity, -1, 0]) assert.throws(() => derive(value, sharedItemMediaPrimaryReference), RangeError)
})
test('Pixel remainder spaces are uniform, symmetric, deterministic; odd extra alternates sides', () => {
  for(let count=1;count<=19;count++)for(let total=0;total<500;total++){
    const spaces=distributePixelRemainder(total,count)
    assert.equal(sum(spaces),total);assert.ok(spaces.every(Number.isInteger))
    assert.ok(Math.max(...spaces)-Math.min(...spaces)<=1)
    assert.deepEqual(spaces,distributePixelRemainder(total,count))
    if(count%2 || total%2===0)assert.deepEqual(spaces,[...spaces].reverse())
  }
  assert.deepEqual(distributePixelRemainder(17,2,0),[9,8])
  assert.deepEqual(distributePixelRemainder(17,2,1),[8,9])
  assert.deepEqual(derive(1923, sharedItemMediaPrimaryReference).exoGaps,[9,8])
  assert.deepEqual(derive(1924, sharedItemMediaPrimaryReference).exoGaps,[8,9])
})
for(const width of [1920,2560,3840])test('Build geometry hierarchical closure at '+width,()=>{
  const g=derive(width, sharedItemMediaPrimaryReference),s=width/1920,q=(v:number)=>Math.round(v*s)
  assert.equal(g.variables['--bp-geo-s48'], `${q(48)}px`)
  assert.equal(g.scale,s)
  assert.equal(2*g.margin+2*g.side+2*g.gap+g.center,width)
  for(const [value,base]of [[g.side,416],[g.slot,96],[g.mini,40],[g.exo,128],[g.card,192],[g.quick,64],[g.control,32],[g.valueTrack,36]])assert.equal(value,q(base!))
  assert.equal(6*g.slot+8*g.mini+sum(g.centerSpaces)+2*sum(g.bonusSpaces),g.center)
  assert.equal(g.centerSpaces.length+2*g.bonusSpaces.length,19)
  assert.equal(4*g.quick+8*g.card+sum(g.searchSpaces),g.searchWidth)
  assert.equal(g.searchSpaces.length,13)
  assert.equal(g.iconTrack+g.valueTrack,g.quick)
  assert.equal(g.portraitWidth,4*g.slot+sum(g.centerSpaces.slice(3,6)))
  for(const values of [g.centerSpaces,g.bonusSpaces,g.searchSpaces,g.exoGaps,g.sideInsets]) {
    assert.ok(values.every(Number.isInteger))
    assert.ok(Math.max(...values)-Math.min(...values)<=1)
    if(width!==2560) assert.ok(values.every(v=>v===8*s))
  }
  if(width===2560){
    assert.deepEqual(g.centerSpaces,[10,11,10,11,10,11,10,11,10])
    assert.deepEqual(g.searchSpaces,[11,11,10,11,11,11,10,11,11,11,10,11,11])
  }
})
test('Intermediate widths close without sending residual pixels to fixed bricks',()=>{
  for(let width=1920;width<=3840;width++){
    const g=derive(width, sharedItemMediaPrimaryReference)
    assert.equal(6*g.slot+8*g.mini+sum(g.centerSpaces)+2*sum(g.bonusSpaces),g.center)
    assert.equal(4*g.quick+8*g.card+sum(g.searchSpaces),g.searchWidth)
    assert.equal(g.iconTrack+g.valueTrack,g.quick)
  }
})
test('Canonical CSS renders integer topology, homologous boxes, capacity and unscaled rims', async()=>{
  const require=createRequire(import.meta.url),ui=readFileSync(require.resolve('@dofus-companion/ui/styles.css'),'utf8')
  const buttonCss=read('src/components/CharacteristicFieldButton.vue').split('<style scoped>')[1]!.split('</style>')[0]!
  const fontCss=read('node_modules/@quasar/extras/roboto-font/roboto-font.css').replace(/url\(([^)]+)\)/g,(_m,path:string)=>
    "url('data:font/woff;base64,"+readFileSync(new URL('../node_modules/@quasar/extras/roboto-font/'+path,import.meta.url)).toString('base64')+"')")
  const browser=await chromium.launch({channel:'msedge',headless:true})
  try {
    const page=await browser.newPage({viewport:{width:1920,height:1040}})
    const bonus = (side: string) => `<aside class="set-bonus-host ${side}"><article class="set-bonus-card dc-frost-panel dc-frost-colored"><header><h3>Panoplie du Sanctuaire des Jardins éternels</h3></header><div class="set-bonus-items">${'<div class="set-bonus-item dc-frost-panel dc-frost-colored"></div>'.repeat(4)}</div></article></aside>`
    await page.setContent(`<style>${read('node_modules/quasar/dist/quasar.css')}\n${fontCss}\n${read('src/style.css')}\n${ui}\n${geometry}\n${buttonCss}</style>
      <div class="app-shell dc-geometry-context"><main class="build-workspace">
      <aside class="build-left-panel"></aside><section class="build-panel glass-surface" data-liquid-panel><header></header><div></div>
      <div class="character-stage"><div class="character-layout">${bonus('left')}${bonus('right')}<section class="character-center"></section></div></div><footer></footer>
      </section><aside class="build-right-panel"></aside>
      <section class="search-choice-workspace" style="position:absolute;inset:0"><div class="search-choice-workspace__inset">
      <aside class="bp-geo-quick-filters">${'<div class="bp-geo-quick-column"><button class="characteristic-field-button dc-compact-labeled-number"><span class="characteristic-field-button__tracks"><span class="characteristic-field-button__icon"></span><span class="characteristic-field-button__value dc-type-compact"></span></span></button></div>'.repeat(4)}</aside>
      <div class="search-choice-grid">${'<article class="search-rich-card"><div class="search-rich-card__identity"><h3>Un titre complet naturellement réparti sur plusieurs lignes</h3></div><div class="dc-dense-data-value">12</div><div class="dc-dense-data-heading">Titre</div><p>Description multiligne qui conserve son rôle même sur une seule ligne.</p></article>'.repeat(8)}</div></div></section></main></div>`)

    await page.evaluate('window.__name = fn => fn')
    for(const width of [1920,2560,3840,1920]){
      const g=derive(width, sharedItemMediaPrimaryReference)
      await page.setViewportSize({width,height:Math.round(1040*g.scale)})
      await page.locator('.app-shell').evaluate((root,vars)=>{for(const [key,value]of Object.entries(vars))(root as HTMLElement).style.setProperty(key,value)},g.variables)
      await page.evaluate(({ properties, scale }) => {
        const reference = getComputedStyle(document.documentElement)
        const targets = document.querySelectorAll<HTMLElement>('.app-shell,.bp-geo-quick-filters,.set-bonus-host')
        for (const target of targets) {
          target.classList.add('dc-geometry-context')
          for (const property of properties) target.style.setProperty(property, Math.round(parseFloat(reference.getPropertyValue(property)) * scale) + 'px')
        }
      }, { properties: [...DC_GEOMETRY_METRIC_PROPERTIES], scale: g.scale })
      await page.evaluate(async(size)=>{await document.fonts.load('700 '+size+'px Roboto','-9\u202f999');await document.fonts.ready},Math.round(12*g.scale))
      const result=await page.evaluate(()=>{
        const box=(selector:string)=>document.querySelector(selector)!.getBoundingClientRect()
        const center=box('.build-panel'),left=box('.set-bonus-host.left'),right=box('.set-bonus-host.right')
        const search=box('.search-choice-workspace'),quick=box('.bp-geo-quick-filters'),grid=box('.search-choice-grid'),portrait=box('.character-center')
        const buttons=[...document.querySelectorAll<HTMLElement>('.characteristic-field-button')]
        const values=buttons[0]!.querySelector<HTMLElement>('.characteristic-field-button__value')!
        values.textContent=(-9999).toLocaleString('fr-FR')
        const range=document.createRange();range.selectNodeContents(values)
        const text=range.getBoundingClientRect(),valueBox=values.getBoundingClientRect(),shell=buttons[0]!.getBoundingClientRect()
        const selected=[...document.querySelectorAll('.app-shell,.build-workspace,.build-panel,.set-bonus-host,.set-bonus-item,.character-center,.search-choice-workspace,.bp-geo-quick-column,.characteristic-field-button,.characteristic-field-button__icon,.characteristic-field-button__value,.search-rich-card')]
        return {center:center.width,insets:[left.x-center.x,center.right-right.right],portrait:[portrait.width,portrait.height],
          mini:[...document.querySelectorAll('.set-bonus-item')].map(e=>e.getBoundingClientRect().width),
          bonusInsets:[box('.set-bonus-item').x-left.x,left.right-document.querySelectorAll('.set-bonus-item')[3]!.getBoundingClientRect().right],
          searchWidth:search.width,quickWidth:quick.width,gridWidth:grid.width,searchInsets:[quick.x-search.x,grid.x-quick.right,search.right-grid.right],
          cards:[...document.querySelectorAll('.search-rich-card')].map(e=>e.getBoundingClientRect().width),
          buttons:buttons.map(e=>[e.getBoundingClientRect().width,e.getBoundingClientRect().height]),
          tracks:[...buttons[0]!.querySelector('.characteristic-field-button__tracks')!.children].map(e=>e.getBoundingClientRect().width),
          capacity:{width:text.width,track:valueBox.width,fits:text.left>=valueBox.left&&text.right<=valueBox.right&&text.right<=shell.right-1},
          fractions:selected.flatMap(e=>{const r=e.getBoundingClientRect();return ['x','y','width','height'].filter(k=>!Number.isInteger(r[k as keyof DOMRect])).map(k=>e.className+':'+k+'='+r[k as keyof DOMRect])}),
          typography: ['.set-bonus-card h3', '.search-rich-card h3', '.search-rich-card p', '.search-rich-card .dc-dense-data-value', '.search-rich-card .dc-dense-data-heading'].map(selector => {
            const e = document.querySelector(selector)!, s = getComputedStyle(e)
            return { selector, size: parseFloat(s.fontSize), line: parseFloat(s.lineHeight), height: e.getBoundingClientRect().height }
          }),
          borders:[...document.querySelectorAll('.set-bonus-card,.set-bonus-item,.characteristic-field-button')].map(e=>getComputedStyle(e).borderWidth)}
      })
      assert.equal(result.center,g.center);assert.deepEqual(result.insets,[g.centerSpaces[0],g.centerSpaces[8]])
      assert.deepEqual(result.portrait,[g.portraitWidth,g.portraitHeight])
      assert.deepEqual(result.mini,Array(8).fill(g.mini));assert.deepEqual(result.bonusInsets,[g.bonusSpaces[0],g.bonusSpaces[4]])
      assert.equal(result.searchWidth,g.searchWidth);assert.equal(result.quickWidth,g.quickModule);assert.equal(result.gridWidth,g.cardModule)
      assert.deepEqual(result.searchInsets,[g.searchSpaces[0],g.searchSpaces[4],g.searchSpaces[12]])
      assert.deepEqual(result.cards,Array(8).fill(g.card));assert.deepEqual(result.buttons,Array(4).fill([g.quick,g.control]))
      assert.deepEqual(result.tracks,[g.iconTrack,g.valueTrack]);assert.ok(result.capacity.fits,JSON.stringify(result.capacity))
      assert.deepEqual(result.fractions,[]);assert.ok(result.borders.every(v=>v==='1px'))
      const q = (value: number) => Math.round(value * g.scale)
      assert.deepEqual(result.typography.map(t => [t.size, t.line]), [
        [q(14),q(20)], [q(14),q(20)], [q(12),q(18)], [q(14),q(18)], [q(14),q(20)],
      ])
      assert.ok(result.typography.every(t => Number.isInteger(t.height)), JSON.stringify(result.typography))
    }
  }finally{await browser.close()}
})

test('owned Liquid budgets credit E independently from the actual Frost border M', async () => {
  const require = createRequire(import.meta.url)
  const ui = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
  const rule = (selector: string) => geometry.slice(geometry.indexOf(selector + ' {')).split('}')[0]!
  for (const selector of ['.app-shell .build-panel', '.app-shell :is(.characteristic-panel-content, .stats-list)', '.app-shell .global-forgemagie-panel', '.app-shell .character-layout']) {
    assert.match(rule(selector), /var\(--dc-liquid-edge-reserve\)/, selector)
    assert.doesNotMatch(rule(selector), /--dc-material-border-width|\b7px\b/, selector)
  }
  assert.match(rule('.app-shell .set-bonus-card'), /var\(--dc-material-border-width\)/)
  assert.doesNotMatch(rule('.app-shell .set-bonus-card'), /--dc-liquid-edge-reserve|\b7px\b/)

  // At 3840 the real vertical budget is 2px: both E=1 and E=2 are valid,
  // without negative padding/clamping concealing a provenance error.
  const g = derive(3840, sharedItemMediaPrimaryReference)
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 3840, height: 2080 } })
    await page.setContent(`<style>${read('node_modules/quasar/dist/quasar.css')}\n${read('src/style.css')}\n${ui}\n${geometryFixtureCss(3840)}</style>
      <div class="app-shell dc-geometry-context"><main class="build-workspace">
        <aside class="stats-panel build-left-panel glass-surface" data-liquid-panel><div class="characteristic-panel-content"><div class="stat-group dc-frost-panel"></div></div></aside>
        <section class="build-panel glass-surface" data-liquid-panel><header></header><div></div><div class="character-stage"><div class="character-layout">
          <aside class="set-bonus-host left"><article class="set-bonus-card dc-frost-panel"><div class="set-bonus-items">${'<div class="set-bonus-item dc-frost-panel"></div>'.repeat(4)}</div></article></aside>
          <aside class="set-bonus-host right"></aside><section class="character-center"></section>
        </div></div><footer></footer></section>
        <aside class="stats-panel build-right-panel glass-surface" data-liquid-panel><div class="stats-list"><div class="stat-group dc-frost-panel"></div></div><div class="global-forgemagie-panel dc-frost-panel"></div></aside>
      </main></div>`)
    await page.evaluate('window.__name = fn => fn')
    for (const theme of ['dark', 'light']) for (const [edge, frost] of [[1, 1], [2, 1], [1, 2], [2, 3]]) {
      await page.locator('html').evaluate((root, { theme, edge, frost }) => {
        root.className = `dc-theme-${theme}`
        root.style.setProperty('--dc-liquid-edge-reserve', `${edge}px`)
        root.style.setProperty('--dc-material-border-width', `${frost}px`)
      }, { theme, edge: edge!, frost: frost! })
      const result = await page.evaluate(() => {
        const el = (selector: string) => document.querySelector<HTMLElement>(selector)!
        const box = (selector: string) => el(selector).getBoundingClientRect()
        const style = (selector: string) => getComputedStyle(el(selector))
        const inline = (selector: string, kind: 'padding' | 'margin') => {
          const s = style(selector)
          return [parseFloat(s[`${kind}Left`]), parseFloat(s[`${kind}Right`])]
        }
        const center = box('.build-panel'), left = box('.build-left-panel'), right = box('.build-right-panel')
        const bonus = box('.set-bonus-card'), minis = [...document.querySelectorAll('.set-bonus-item')].map(e => e.getBoundingClientRect())
        return {
          liquidBorders: ['.build-left-panel', '.build-panel', '.build-right-panel'].map(s => parseFloat(style(s).borderLeftWidth)),
          vertical: [parseFloat(style('.build-panel').paddingTop), parseFloat(style('.build-panel').paddingBottom)],
          statsPadding: ['.characteristic-panel-content', '.stats-list'].map(s => inline(s, 'padding')),
          fmMargin: inline('.global-forgemagie-panel', 'margin'),
          centerPadding: inline('.character-layout', 'padding'),
          frostBorders: ['.stat-group', '.global-forgemagie-panel', '.set-bonus-card'].map(s => parseFloat(style(s).borderLeftWidth)),
          bonusPadding: inline('.set-bonus-card', 'padding'),
          renderedSideInsets: [box('.characteristic-panel-content > .stat-group').x - left.x, box('.stats-list > .stat-group').x - right.x, box('.global-forgemagie-panel').x - right.x],
          renderedCenterInsets: [box('.set-bonus-host.left').x - center.x, center.right - box('.set-bonus-host.right').right],
          renderedBonusInsets: [minis[0]!.x - bonus.x, bonus.right - minis[3]!.right],
        }
      })
      const context = JSON.stringify({ theme, edge, frost, result })
      assert.deepEqual(result.liquidBorders, [edge, edge, edge], context)
      assert.deepEqual(result.vertical, Array(2).fill(parseFloat(g.variables['--bp-geo-s1']!) - edge!), context)
      assert.deepEqual(result.statsPadding, Array(2).fill(g.sideInsets.map(b => b - edge!)), context)
      assert.deepEqual(result.fmMargin, g.sideInsets.map(b => b - edge!), context)
      assert.deepEqual(result.centerPadding, [g.centerSpaces[0]! - edge!, g.centerSpaces[8]! - edge!], context)
      assert.deepEqual(result.frostBorders, [frost, frost, frost], context)
      assert.deepEqual(result.bonusPadding, [g.bonusSpaces[0]! - frost!, g.bonusSpaces[4]! - frost!], context)
      assert.deepEqual(result.renderedSideInsets, Array(3).fill(g.sideInsets[0]), context)
      assert.deepEqual(result.renderedCenterInsets, [g.centerSpaces[0], g.centerSpaces[8]], context)
      assert.deepEqual(result.renderedBonusInsets, [g.bonusSpaces[0], g.bonusSpaces[4]], context)
    }
  } finally {
    await browser.close()
  }
})
