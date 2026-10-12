import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'
import { parse as parseSfc } from '@vue/compiler-sfc'
import { parse as parseTemplate, NodeTypes, type ElementNode } from '@vue/compiler-dom'
import { chromium } from 'playwright-core'
import { geometryCss, geometryFixtureStyles } from './helpers/buildGeometryFixture'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const app = read('src/App.vue')
const styles = read('src/style.css')
const require = createRequire(import.meta.url)
const uiStyles = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
const template = parseTemplate(parseSfc(app).descriptor.template!.content)
const elements: { node: ElementNode; parent?: ElementNode }[] = []
function visit(children: typeof template.children, parent?: ElementNode) {
  for (const node of children) if (node.type === NodeTypes.ELEMENT) {
    elements.push({ node, parent })
    visit(node.children, node)
  }
}
visit(template.children)
const classOf = (node?: ElementNode) => node?.props.find(p => p.type === NodeTypes.ATTRIBUTE && p.name === 'class')
const hasClass = (node: ElementNode | undefined, name: string) => {
  const prop = classOf(node)
  return prop?.type === NodeTypes.ATTRIBUTE && prop.value?.content.split(' ').includes(name)
}
const rule = (selector: string) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const matches = [...styles.matchAll(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`, 'gm'))]
  assert.ok(matches.length, selector)
  return matches.map(match => match[1]).join('\n')
}

test('C7 Search spans the workspace with an internal teleported header and inert underlying panels', () => {
  const searches = elements.filter(({ node }) => hasClass(node, 'search-choice-workspace'))
  assert.equal(searches.length, 2)
  for (const { parent } of searches) assert.ok(hasClass(parent, 'build-workspace'))
  assert.ok(hasClass(elements.find(({ node }) => hasClass(node, 'spell-preview-action'))?.parent, 'build-panel'))
  assert.match(rule('.search-choice-workspace'), /grid-row:\s*1;/)
  assert.match(rule('.search-choice-workspace'), /grid-column:\s*1\s*\/\s*-1;/)
  assert.match(rule('.search-choice-workspace'), /grid-template-rows:\s*auto minmax\(0,\s*1fr\);/)
  assert.match(app, /<Teleport :to="searchHeaderHost \|\| 'body'" :disabled="!searchOpen \|\| !searchHeaderHost">/)
  assert.equal((app.match(/:inert="searchOpen"/g) ?? []).length, 3)
  assert.doesNotMatch(rule('.search-choice-workspace__inset'), /grid-row:/)
  const footer = elements.find(({ node }) => hasClass(node, 'spell-preview-action'))!.node
  assert.ok(footer.props.some(p => p.type === NodeTypes.DIRECTIVE && p.name === 'if' && p.exp?.type === NodeTypes.SIMPLE_EXPRESSION && p.exp.content === '!searchOpen'))
  assert.match(app, /showSlotPicker = computed\(\(\) => searchOpen\.value && Boolean\(activeSlot\.value\)\)/)
  assert.match(app, /showGlobalSearchResults = computed\(\(\) => searchOpen\.value && !activeSlot\.value\)/)
  assert.doesNotMatch(styles, /\.build-panel:has\(> \.search-choice-workspace\) > \.spell-preview-action/)
  assert.match(rule('.search-choice-workspace'), /margin:\s*0;/)
  assert.match(rule('.spell-preview-action'), /grid-row:\s*4;/)
  assert.match(rule('.character-stage'), /grid-row:\s*3\s*\/\s*-1;[\s\S]*grid-template-rows:\s*subgrid;/)
  assert.match(rule('.build-panel'), /grid-template-rows:\s*auto minmax\(0, auto\) minmax\(0, 1fr\) auto;/)
  for (const selector of ['.build-workspace', '.build-panel', '.build-panel.clear-menu-open']) {
    assert.doesNotMatch(rule(selector), /(?:z-index|transform|filter|opacity|isolation|contain|will-change|perspective)\s*:/)
  }
  assert.match(rule('.search-choice-workspace'), /z-index:\s*var\(--bp-liquid-base-content\);/)
  assert.doesNotMatch(rule('.search-choice-workspace'), /(?:backdrop-filter|filter|mask|background)\s*:/)
})

test('nested choices select the contextual renderer plane instead of moving every base lens', () => {
  assert.match(rule('.app-shell'), /--bp-liquid-base-content:\s*calc\(var\(--bp-liquid-base-plane\) \+ 1\);/)
  assert.match(rule('.app-shell'), /--bp-liquid-contextual-content:\s*calc\(var\(--bp-liquid-contextual-plane\) \+ 1\);/)
  for (const name of ['equipment-replacement', 'item-set-conflict']) {
    const panelClass = name === 'item-set-conflict' ? 'conflicts-panel' : `${name}-card`
    const node = elements.find(({ node }) => hasClass(node, panelClass))!.node
    assert.ok(node.props.some(p => p.type === NodeTypes.ATTRIBUTE && p.name === 'data-dc-overlay-plane' && p.value?.content === 'contextual'))
    assert.match(rule(`.${name}-dialog`), /z-index:\s*var\(--bp-liquid-contextual-content\);/)
    assert.match(rule(`.${name}-backdrop`), /z-index:\s*calc\(var\(--bp-liquid-contextual-plane\) - 1\);/)
  }
  assert.doesNotMatch(styles, /\.app-shell:has\(\.(?:equipment-replacement|item-set-conflict)-dialog\)/)
  assert.doesNotMatch(`${app}\n${styles}`, /contextual-menu-depth-veil/)
  // Modal interception/full-scene treatment remains distinct from the per-panel veil.
  assert.match(app, /class="build-library-dialog build-library-overlay" role="presentation" @click\.self="conditionIssueDialogOpen = false"/)
  assert.match(rule('.build-library-backdrop'), /pointer-events:\s*none;/)
  assert.match(rule('.build-library-backdrop'), /backdrop-filter:\s*blur\(10px\);/)
})

test('C7 full-workspace Search preserves the closed layout and keeps the inert scene painted behind Liquid', async () => {
  const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true })
  try {
    const page = await browser.newPage()
    await page.setContent(`<style>${uiStyles}\n${styles}\n${geometryCss}</style>
      <div id="app"><div class="app-shell dc-geometry-context">
        <canvas class="liquid-glass-overlay-layer"></canvas>
        <main class="build-workspace">
          <aside class="build-left-panel"><button>Left</button></aside>
          <section class="build-panel glass-surface">
            <section class="build-search-row"><input style="height:var(--dc-field-search-height);width:100%"></section>
            <section class="character-controls"><div style="height:60px"></div></section>
            <div class="character-stage"><div class="character-layout"></div></div>
            <button class="spell-preview-action">Footer</button>
          </section><aside class="build-right-panel"><button>Right</button></aside>
        </main>
      </div></div>`)
    for (const [width,height] of [[1920,1080],[2560,1440],[3840,2160]]) {
      await page.setViewportSize({width:width!,height:height!})
      const { geometry: g, variables, ui } = geometryFixtureStyles(width!)
      await page.locator('.app-shell').evaluate((el, metrics) => {
        for (const [key,value] of Object.entries(metrics)) (el as HTMLElement).style.setProperty(key,value)
      }, { ...variables, ...ui })
      const rects = () => page.evaluate(() => ['.build-panel','.character-stage','.spell-preview-action','.build-search-row'].map(s => document.querySelector(s)!.getBoundingClientRect().toJSON()))
      const before = await rects()
      await page.evaluate(() => {
        const workspace = document.querySelector('.build-workspace')!
        workspace.classList.add('search-active')
        for (const child of workspace.children) child.setAttribute('inert','')
        const overlay = document.createElement('section')
        overlay.className = 'dc-liquid-overlay search-choice-workspace'
        overlay.innerHTML = '<div class="search-choice-header"></div><div class="search-choice-workspace__inset"><button id="overlay-action">Action</button></div>'
        workspace.append(overlay)
        overlay.firstElementChild!.append(document.querySelector('.build-search-row')!)
      })
      const geometry = await page.evaluate(`(() => {
        const get = (s) => document.querySelector(s)
        const rect = (s) => get(s).getBoundingClientRect().toJSON()
        return {workspace:rect('.build-workspace'),overlay:rect('.search-choice-workspace'),
          bar:rect('.build-search-row'),inside:rect('.search-choice-workspace__inset'),
          z:[getComputedStyle(get('.liquid-glass-overlay-layer')).zIndex,getComputedStyle(get('.search-choice-workspace')).zIndex],
          ownBlur:getComputedStyle(get('.search-choice-workspace')).backdropFilter,
          inert:[...document.querySelectorAll('.build-workspace > [inert]')].length}
      })()`)
      assert.deepEqual(geometry.overlay,geometry.workspace)
      assert.equal(geometry.overlay.y,g.margin)
      assert.equal(geometry.bar.y,g.margin + Math.round(8*g.scale))
      assert.equal(geometry.bar.height,Math.round(32*g.scale))
      assert.equal(geometry.inside.y,geometry.bar.bottom)
      assert.equal(Number(geometry.z[1]),Number(geometry.z[0])+1)
      assert.equal(geometry.ownBlur,'none')
      assert.equal(geometry.inert,3)
      const background = await page.locator('.build-workspace > [inert]').evaluateAll(nodes => nodes.map(node => ({
        display: getComputedStyle(node).display,
        width: node.getBoundingClientRect().width,
        height: node.getBoundingClientRect().height,
      })))
      for (const panel of background) {
        assert.notEqual(panel.display, 'none')
        assert.ok(panel.width > 0 && panel.height > 0)
      }
      await page.locator('.build-left-panel button').evaluate(el => (el as HTMLElement).focus())
      assert.equal(await page.locator('.build-left-panel button').evaluate(el=>el===document.activeElement),false)
      await page.locator('#overlay-action').focus()
      assert.equal(await page.locator('#overlay-action').evaluate(el=>el===document.activeElement),true)
      await page.evaluate(() => {
        document.querySelector('.build-panel')!.prepend(document.querySelector('.build-search-row')!)
        document.querySelector('.search-choice-workspace')!.remove()
        document.querySelector('.build-workspace')!.classList.remove('search-active')
        for(const child of document.querySelector('.build-workspace')!.children) child.removeAttribute('inert')
      })
      assert.deepEqual(await rects(),before)
    }
  } finally { await browser.close() }
})

test('C7 closes global and slot Search with the existing native icon action without hiding or suspending Bonus', () => {
  const actions = elements.filter(({node}) => hasClass(node, 'search-choice-close'))
  assert.equal(actions.length, 2)
  for (const {node,parent} of actions) {
    assert.equal(node.tag, 'DcAction')
    assert.ok(hasClass(parent, 'search-choice-header'))
    assert.ok(node.props.some(p => p.type === NodeTypes.ATTRIBUTE && p.name === 'variant' && p.value?.content === 'icon'))
    assert.ok(node.props.some(p => p.type === NodeTypes.ATTRIBUTE && p.name === 'aria-label' && p.value?.content === 'Fermer la recherche'))
    assert.ok(node.props.some(p => p.type === NodeTypes.DIRECTIVE && p.name === 'on' && p.exp?.type === NodeTypes.SIMPLE_EXPRESSION && p.exp.content === 'closeSearch'))
  }
  assert.match(app, /function closeSearch\(\): void \{\s*closeSlotPicker\(\)\s*void nextTick\(focusSearchReturnTarget\)\s*\}/)
  assert.doesNotMatch(rule('.search-choice-close'), /(?:width|height|padding|border|outline|background|radius)\s*:/)
  assert.match(app, /function measureSetBonusCards\(\): void \{\s*const layout/)
  assert.doesNotMatch(styles, /\.build-workspace\.search-active[^{}]*\{[^}]*display:\s*none/)
  assert.doesNotMatch(app, /searchPrototype|deriveSearchGridPrototype|data-search-remainder/)
})

// Consumed package stylesheet: descendants own their focus, not the zone.
// Full component/modality/scroll behavior is also checked in the live app.
test('edge-fade has no zone ring or Tab stop while rail retains its keyboard indicator', async () => {
  const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true })
  try {
    const page = await browser.newPage()
    await page.setContent(`<style>${uiStyles}\n${styles}</style>
      <button id="start">Before</button>
      <section class="dc-scroll-area set-bonus-scroll-viewport" data-visual-cue="edge-fade" style="width:202px;height:240px">
        <div class="dc-scroll-area__viewport" tabindex="-1">
          <article tabindex="0" class="set-bonus-card dc-frost-colored" style="height:300px">Bonus</article>
        </div>
      </section>
      <section id="rail" class="dc-scroll-area" data-visual-cue="rail">
        <div class="dc-scroll-area__viewport" tabindex="0">Rail</div>
      </section>`)
    // CSS fixture models the public document modality established by UI.
    await page.evaluate(() => {
      document.addEventListener('pointerdown', () => { document.documentElement.dataset.dcInputModality = 'pointer' })
      document.addEventListener('keydown', () => { document.documentElement.dataset.dcInputModality = 'keyboard' })
    })
    const state = () => page.evaluate(() => {
      const card = document.querySelector('.set-bonus-card')!
      const root = document.querySelector('.dc-scroll-area')!
      const css = getComputedStyle(root)
      return { active: document.activeElement === card, visible: card.matches(':focus-visible'), within: root.matches(':focus-within'), outline: css.outlineStyle, width: css.outlineWidth, offset: css.outlineOffset }
    })
    assert.equal((await state()).outline, 'none')
    await page.locator('.set-bonus-card').click({ position: { x: 30, y: 30 } })
    assert.deepEqual({ ...await state(), width: undefined }, { active: true, visible: false, within: true, outline: 'none', width: undefined, offset: '0px' })
    await page.locator('#start').click()
    await page.keyboard.press('Tab')
    assert.deepEqual({ ...await state(), width: undefined }, { active: true, visible: true, within: true, outline: 'none', width: undefined, offset: '0px' })
    await page.locator('.set-bonus-scroll-viewport > .dc-scroll-area__viewport').focus()
    assert.equal((await state()).outline, 'none', 'programmatic keyboard viewport focus never paints an edge-fade ring')
    await page.locator('#rail > .dc-scroll-area__viewport').focus()
    assert.deepEqual(await page.locator('#rail').evaluate(el => {
      const css = getComputedStyle(el)
      return [css.outlineStyle, css.outlineWidth, css.outlineOffset]
    }), ['solid', '1px', '-1px'])
    assert.doesNotMatch(uiStyles, /\.dc-scroll-area\[data-visual-cue[^{}]*:focus-within/)
    assert.doesNotMatch(styles, /\.set-bonus[^{}]*:focus(?:-within)?[^{}]*\{[^}]*outline\s*:\s*(?:0|none)/s)
  } finally { await browser.close() }
})
