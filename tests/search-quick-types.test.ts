import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import test from 'node:test'
import { build } from 'esbuild'
import { compileScript, compileStyle, parse } from '@vue/compiler-sfc'
import { chromium, type Page } from 'playwright-core'
import { GEOMETRY_QUICK_FILTER_COLUMNS, QUICK_TYPE_FILTER_ORDER } from '../src/compositions/searchQuickFilters'
import { sharedItemMediaPrimaryReference } from './helpers/buildGeometryFixture'

const root = resolve(import.meta.dirname, '..')
const require = createRequire(import.meta.url)
const read = (path: string) => readFileSync(resolve(root, path), 'utf8')

async function waitForFirstTypeBorderTransition(page: Page, state: 'included' | 'excluded'): Promise<void> {
  await page.waitForFunction(expected =>
    document.querySelector('.search-quick-type')?.getAttribute('data-filter-state') === expected, state)
  await page.locator('.search-quick-type').first().evaluate(async (element, expected) => {
    if (element.getAttribute('data-filter-state') !== expected) throw new Error('Type state changed before style resolution')
    // The semantic DOM update can precede the style update that starts the
    // transition. Resolve that style before observing its actual lifecycle.
    void getComputedStyle(element).borderColor
    const transitions = element.getAnimations().filter((animation): animation is CSSTransition =>
      animation instanceof CSSTransition && /^border(?:-(?:top|right|bottom|left))?-color$/.test(animation.transitionProperty))
    await Promise.all(transitions.map(transition => transition.finished))
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()))
    if (element.getAttribute('data-filter-state') !== expected) throw new Error('Type state changed during its border transition')
  }, state)
}

async function assertFocusRingFullyVisible(page: Page, selector: string, selected = false): Promise<void> {
  const control = page.locator(selector).first()
  if (selected) await control.evaluate(element => element.setAttribute('aria-pressed', 'true'))
  const before = (await control.boundingBox())!
  const scrollTopBefore = await page.locator('.search-quick-filters-scroll [role=region]').evaluate(element => element.scrollTop)
  // A real key event selects the keyboard modality; programmatic focus then
  // targets the Search control without relying on the outline being in markup.
  await page.keyboard.press('Tab')
  await control.focus()
  const measured = await control.evaluate(element => {
    const rect = element.getBoundingClientRect()
    const style = getComputedStyle(element)
    const spread = (Number.parseFloat(style.outlineWidth) || 0) + Math.max(0, Number.parseFloat(style.outlineOffset) || 0)
    const ring = { left: rect.left - spread, top: rect.top - spread, right: rect.right + spread, bottom: rect.bottom + spread }
    const clips: { name: string; rect: DOMRect; x: boolean; y: boolean }[] = []
    for (let node = element.parentElement; node; node = node.parentElement) {
      const ancestorStyle = getComputedStyle(node)
      const x = /^(auto|scroll|hidden|clip)$/.test(ancestorStyle.overflowX)
      const y = /^(auto|scroll|hidden|clip)$/.test(ancestorStyle.overflowY)
      if (x || y) clips.push({ name: `${node.tagName.toLowerCase()}.${typeof node.className === 'string' ? node.className.trim().replace(/\s+/g, '.') : ''}`, rect: node.getBoundingClientRect(), x, y })
    }
    const area = element.closest('.search-quick-filters-scroll') as HTMLElement | null
    const viewport = area?.querySelector<HTMLElement>('.dc-scroll-area__viewport')
    const viewportRect = viewport?.getBoundingClientRect()
    const fadeDepth = area ? Number.parseFloat(getComputedStyle(area).getPropertyValue('--dc-scroll-edge-fade-depth')) || 32 : 0
    return {
      focused: element.matches(':focus-visible'),
      outline: [style.outlineStyle, style.outlineWidth, style.outlineOffset],
      ring: [ring.left, ring.top, ring.right, ring.bottom],
      clips: clips.map(clip => ({ name: clip.name, rect: [clip.rect.left, clip.rect.top, clip.rect.right, clip.rect.bottom], x: clip.x, y: clip.y,
        contains: (!clip.x || (ring.left >= clip.rect.left - .01 && ring.right <= clip.rect.right + .01))
          && (!clip.y || (ring.top >= clip.rect.top - .01 && ring.bottom <= clip.rect.bottom + .01)) })),
      fadeSafe: !area || !viewportRect
        || (!area.hasAttribute('data-fade-top') || ring.top >= viewportRect.top + fadeDepth - .01)
          && (!area.hasAttribute('data-fade-bottom') || ring.bottom <= viewportRect.bottom - fadeDepth + .01),
    }
  })
  const after = (await control.boundingBox())!
  const scrollTopAfter = await page.locator('.search-quick-filters-scroll [role=region]').evaluate(element => element.scrollTop)
  assert.equal(measured.focused, true, `${selector} receives keyboard focus-visible`)
  assert.deepEqual(measured.outline, ['solid', '1px', '1px'], `${selector} keeps the shared outline contract`)
  assert.ok(measured.clips.length > 0, `${selector} is checked against its real clipping ancestors`)
  assert.ok(measured.clips.every(clip => clip.contains), `${selector} focus outline fits every clipping ancestor: ${JSON.stringify(measured.clips)}`)
  assert.equal(measured.fadeSafe, true, `${selector} focus outline is outside any active edge-fade mask`)
  assert.equal(after.x, before.x, `${selector} x does not shift on focus`)
  assert.equal(after.width, before.width, `${selector} width does not change on focus`)
  assert.equal(after.height, before.height, `${selector} height does not change on focus`)
  assert.equal(after.y - before.y, scrollTopBefore - scrollTopAfter, `${selector} has no focus movement apart from normal scroll-area reveal`)
  if (selected) await control.evaluate(element => element.removeAttribute('aria-pressed'))
}

test('real Search header: one intrinsic type row, residual Search width, integer geometry and independent stats scroll', async () => {
  const styles: string[] = []
  const bundle = await build({
    stdin: { contents: `
      import { createApp, h, ref } from 'vue';
      import { DcScrollArea, DcAction, DcField } from '@dofus-companion/ui';
      import Types from './src/components/SearchTypeFilters.vue';
      import Filters from './src/components/SearchQuickFilters.vue';
      import { deriveBuildGeometry } from './src/compositions/buildGeometry';
      import { readUiGeometryReference, projectUiGeometry } from './src/compositions/useBuildGeometry';
      import { cycleSearchTypeFilter, searchTypeFilterState } from './src/compositions/searchQuickFilters';
      window.mountFilters = (width, headerHeight, columns, keys, itemMediaPrimaryReference) => {
        const g = deriveBuildGeometry(width, itemMediaPrimaryReference);
        const ui = projectUiGeometry(readUiGeometryReference(document.documentElement), g.scale);
        for(const [k,v] of Object.entries(g.variables)) document.querySelector('#shell').style.setProperty(k,v);
        const included = ref(new Set()), excluded = ref(new Set());
        const icon = () => 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"/>');
        const results = ref(null);
        window.resultScrollEvents = 0;
        const filters = () => h(Filters, {
          class: 'dc-geometry-context', style: ui,
          levelRange: { min:1, max:200 },
          columns: columns.map(col => col.map(key => ({key,label:key,icon:icon(key),
            state:key==='strength'?{kind:'numeric',value:-4000}:key==='vitality'?{kind:'numeric',value:4000}:{kind:'neutral',value:null},
            formattedValue:key==='strength'?new Intl.NumberFormat('fr-FR').format(-4000):key==='vitality'?new Intl.NumberFormat('fr-FR').format(4000):''}))),
        });
        return createApp({ setup() { return () => h('section', {
          class:'search-choice-workspace dc-geometry-context', style:{...ui,height:'100%'}
        }, [h('div', {class:'search-choice-header'}, [
            h(Types, { types: keys.map(key=>({key,label:key,image:icon(),icon:'category',state:searchTypeFilterState(key,included.value,excluded.value)})),
              onCycleType(key) { cycleSearchTypeFilter(key,included.value,excluded.value) } }),
            h('div',{class:'search-choice-input-host'},[h('section',{class:'build-search-row'},[h(DcField,{variant:'search',modelValue:'',placeholder:'Search'})])]),
            h(DcAction,{class:'search-choice-close',variant:'icon','aria-label':'Fermer'},()=>h('span',{class:'material-icons'},'close'))
          ]),
          h('div', {class:'search-choice-workspace__inset'}, [filters(),
            h(DcScrollArea, {ref:results,class:'search-results-scroll-viewport',label:'Results',visualCue:'edge-fade',
              onScrollCapture(event) {if(event.target===results.value?.viewportElement) window.resultScrollEvents++}
            }, {default:()=>h('div',{style:{height:'4000px'}}, 'Scrollable results fixture')})])
        ]) }}).mount('#mount');
      };
    `, resolveDir: root, loader: 'ts' },
    bundle: true, write: false, platform: 'browser', format: 'iife',
    define: { 'process.env.NODE_ENV': '"production"', __VUE_OPTIONS_API__: 'true', __VUE_PROD_DEVTOOLS__: 'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false' },
    plugins: [{ name: 'actual-vue-components', setup(builder) {
      builder.onLoad({ filter: /\.vue$/ }, args => {
        const { descriptor } = parse(readFileSync(args.path, 'utf8'), {
          filename: args.path, templateParseOptions: { comments: false },
        })
        const id = args.path.includes('CharacteristicFieldButton') ? 'field-probe' : 'types-probe'
        for (const style of descriptor.styles) styles.push(compileStyle({ source: style.content, filename: args.path, id: `data-v-${id}`, scoped: style.scoped }).code)
        // Match Vite production compilation: a retained root comment plus a
        // production runtime would otherwise prevent attribute fallthrough.
        const script = compileScript(descriptor, { id, inlineTemplate: true, isProd: true,
          templateOptions: { compilerOptions: { comments: false } } })
        return { contents: script.content.replace('export default', 'const Component =') + `\nComponent.__scopeId = 'data-v-${id}'; export default Component;`, loader: 'ts', resolveDir: dirname(args.path) }
      })
    } }],
  })
  const css = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
  const geometry = read('src/compositions/buildGeometry.css')
  // Use the actual host sizing rules, not a parallel correction in the fixture.
  const appCss = read('src/style.css')
  const successPigment = `:root { ${appCss.match(/--success:\s*[^;]+;/)![0]} }`
  const hostCss = ['search-choice-workspace', 'search-choice-workspace__inset', 'search-results-scroll-viewport', 'search-choice-header', 'search-choice-input-host', 'search-choice-input-host > .build-search-row', 'search-choice-close']
    .map(name => appCss.match(new RegExp(`^\\.${name} \\{[^}]+\\}`, 'm'))![0]).join('\n')
  // DcWorkspaceOverlay is the actual outer Search clipper; the fixture root
  // models its overflow boundary without duplicating the package material.
  const overlayClipCss = '.search-choice-workspace { overflow: hidden; }'
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    const page = await browser.newPage()
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    // Short-height case proves the 52 stats still need an independent scroll.
    for (const [width, height] of [[1920,640], [1920,1032], [1920,1080], [2560,1440], [3840,2160]])
      for (const theme of ['dark', 'light']) {
      await page.setViewportSize({ width: width!, height: height! })
      const q = (n: number) => Math.round(n * width! / 1920)
      const headerHeight = q(32) + q(8)
      await page.setContent(`<style>${css}\n${successPigment}\n${hostCss}\n${overlayClipCss}\n${geometry}\n${styles.join('\n')}</style><div id="shell" class="app-shell"><div id="mount" style="position:fixed;inset:var(--bp-geo-margin)"></div></div>`)
      await page.addScriptTag({ content: bundle.outputFiles[0]!.text })
      // tsx preserves nested function names with this helper outside the bundle.
      await page.evaluate('window.__name = fn => fn')
      await page.evaluate(({ width, headerHeight, theme, columns, keys, sharedItemMediaPrimaryReference }) => {
        document.documentElement.dataset.theme = theme;
        (window as any).mountFilters(width, headerHeight, columns, keys, sharedItemMediaPrimaryReference)
      }, { width, headerHeight, theme, columns: GEOMETRY_QUICK_FILTER_COLUMNS, keys: QUICK_TYPE_FILTER_ORDER, sharedItemMediaPrimaryReference })
      await page.waitForFunction(() => !!document.querySelector('.search-quick-filters-scroll')?.getAttribute('data-scroll-state'))
      const measured = await page.evaluate(() => {
        function rect(e: Element) { return e.getBoundingClientRect() }
        const cols = [...document.querySelectorAll('.bp-geo-quick-column')]
        const block = rect(document.querySelector('.search-quick-types')!)
        const buttons = [...document.querySelectorAll<HTMLButtonElement>('.search-quick-type')]
        const firstRow = document.querySelector('.search-quick-types')!
        const workspace = rect(document.querySelector('.search-choice-workspace')!)
        const left = document.querySelector('.search-quick-filters-scroll')!
        const viewport = left.querySelector<HTMLElement>('[role=region]')!
        const structures = [...cols, document.querySelector('.search-quick-types')!, ...buttons, ...document.querySelectorAll('.characteristic-field-button,.search-level-range,.search-reset-filters')]
        return {
          counts: cols.map(c => c.children.length), heights: cols.map(c => rect(c).height),
          height: block.height,
          rows: new Set(buttons.map(b => rect(b).y)).size,
          search: (()=>{const r=rect(document.querySelector('.search-choice-input-host')!);return [r.x,r.width,r.right]})(),
          close: (()=>{const r=rect(document.querySelector('.search-choice-close')!);return [r.x,r.width,r.right]})(),
          types: [block.x,block.right],
          width: rect(firstRow.lastElementChild!).right - rect(firstRow.firstElementChild!).left,
          overflow: rect(firstRow.lastElementChild!).right > workspace.right,
          buttons: buttons.map(b => [rect(b).width, rect(b).height]),
          capacity: (()=>{const measure=(key:string)=>{const value=document.querySelector<HTMLElement>(`.characteristic-field-button[data-characteristic-key="${key}"] .characteristic-field-button__value`)!;const range=document.createRange();range.selectNodeContents(value);return {text:value.textContent,track:value.getBoundingClientRect().width,textWidth:range.getBoundingClientRect().width,font:getComputedStyle(value).font}};return {negative:measure('strength'),positive:measure('vitality')}})(),
          icons: [...document.querySelectorAll('.search-quick-type img,.characteristic-field-button img')].map(i => [rect(i).width, rect(i).height]),
          native: buttons.every(b => b.tagName === 'BUTTON' && b.type === 'button' && b.dataset.filterState === 'neutral' && b.getAttribute('aria-label')?.endsWith(' — neutre') && !!b.dataset.appTooltip),
          fractions: [...structures,document.querySelector('.search-choice-input-host')!,document.querySelector('.search-choice-close')!].flatMap(e => { const r=rect(e);return [r.x,r.y,r.width,r.height].filter(n=>!Number.isInteger(n)) }),
          workspace: [workspace.top,workspace.bottom],
          left: [rect(left).y,rect(left).height,rect(left).bottom],
          results: (()=>{const r=rect(document.querySelector('.search-results-scroll-viewport')!);return [r.y,r.height,r.bottom]})(),
          viewport: [rect(viewport).width,viewport.scrollWidth,viewport.tabIndex],
          mask: getComputedStyle(viewport).maskImage,
          state: left.getAttribute('data-scroll-state'),
          rails: left.querySelectorAll('.dc-scroll-area__rail').length,
          secondary: [...document.querySelectorAll('.search-secondary-filters > *')].map(e=>{const r=rect(e);return [r.x,r.y,r.width,r.height,r.bottom,r.right]}),
          statColumns: cols.map(e=>{const r=rect(e);return [r.x,r.right]}),
        }
      })
      assert.deepEqual(measured.counts, [11,11,15,15])
      assert.deepEqual(measured.heights, [11,11,15,15].map(n => n*q(32)+(n-1)*q(8)))
      assert.equal(measured.height, q(32))
      assert.equal(measured.rows, 1); assert.equal(measured.width, 27*q(32)+26*q(8))
      const left=q(12)+q(8), right=width!-q(12)-q(8)
      const rowWidth=27*q(32)+26*q(8)
      assert.deepEqual(measured.types, [left,left+rowWidth])
      const searchWidth=right-left-rowWidth-2*q(8)-q(32)
      assert.deepEqual(measured.search, [left+rowWidth+q(8),searchWidth,right-q(32)-q(8)])
      assert.deepEqual(measured.close, [right-q(32),q(32),right])
      assert.equal(measured.close[0]!-measured.search[2]!,q(8))
      assert.equal(searchWidth, width===1920?760:width===2560?994:1520)
      assert.equal(measured.overflow, false); assert.equal(measured.native, true)
      assert.deepEqual(measured.buttons, Array(27).fill([q(32),q(32)]))
      assert.deepEqual(measured.icons, Array(79).fill([q(20),q(20)]))
      assert.equal(await page.locator('.characteristic-field-button img').count(),52)
      assert.equal(measured.capacity.negative.text, new Intl.NumberFormat('fr-FR').format(-4000))
      assert.equal(measured.capacity.positive.text, new Intl.NumberFormat('fr-FR').format(4000))
      assert.ok(measured.capacity.negative.track >= measured.capacity.negative.textWidth, `-4 000 must fit in the existing value track: ${JSON.stringify(measured.capacity.negative)}`)
      assert.ok(measured.capacity.positive.track >= measured.capacity.positive.textWidth, `4 000 must fit in the existing value track: ${JSON.stringify(measured.capacity.positive)}`)
      assert.ok(!measured.capacity.positive.text!.startsWith('+'))
      assert.deepEqual(measured.fractions, [])
      assert.deepEqual(measured.workspace, [q(12),height!-q(12)])
      const available = height!-2*q(12)-headerHeight-2*q(8)
      const resultBounds = [q(12)+headerHeight+q(8),available,height!-q(12)-q(8)]
      assert.deepEqual(measured.left, [resultBounds[0]!-2, available+4, resultBounds[2]!+2], 'filter scroll clip expands by the 2px focus reserve without moving its controls')
      assert.deepEqual(measured.results, resultBounds)
      assert.equal(measured.viewport[0], measured.viewport[1]); assert.equal(measured.viewport[2], -1)
      const needsScroll = 16*q(32)+15*q(8) > available
      const [level, reset] = measured.secondary
      assert.equal(level![0], measured.statColumns[0]![0] + 2)
      assert.equal(level![5], measured.statColumns[1]![1] - 2)
      assert.equal(reset![0], measured.statColumns[2]![0] + 2)
      assert.equal(reset![5], measured.statColumns[3]![1] - 2)
      assert.equal(level![3], q(32)); assert.equal(reset![3], q(32))
      if (!needsScroll) assert.equal(level![4], measured.left[2] - 4, 'secondary controls retain their original coordinates inside the expanded focus clip')
      if (width===1920) {assert.equal(level![2],132);assert.equal(reset![2],132);assert.equal(reset![0]!-level![5]!,12)}
      assert.equal(measured.state, needsScroll ? 'at-top' : 'no-overflow')
      assert.equal(measured.mask === 'none', !needsScroll); assert.equal(measured.rails, 0)
      const leftViewport = page.locator('.search-quick-filters-scroll [role=region]')
      const resultsViewport = page.locator('.search-results-scroll-viewport [role=region]')
      // Wheel in the gap between stats columns scrolls only this left viewport.
      await page.mouse.move(q(20)+q(64)+2, measured.left[2]!-q(16))
      await page.mouse.wheel(0, 2000)
      if (needsScroll) await page.waitForFunction(()=>document.querySelector<HTMLElement>('.search-quick-filters-scroll [role=region]')!.scrollTop>0)
      assert.equal(await page.evaluate(()=>(window as any).resultScrollEvents), 0)
      assert.equal(await resultsViewport.evaluate(e=>e.scrollTop), 0)
      await page.locator('.characteristic-field-button').last().focus()
      const stat = (await page.locator('.characteristic-field-button').last().boundingBox())!
      const v = (await leftViewport.boundingBox())!
      assert.ok(stat.y>=v.y && stat.y+stat.height<=v.y+v.height+1, 'last stat revealed by descendant focus')
      await page.locator('.search-reset-filters').focus()
      const resetRect = (await page.locator('.search-reset-filters').boundingBox())!
      assert.ok(resetRect.y>=v.y && resetRect.y+resetRect.height<=v.y+v.height+1, 'secondary actions remain reachable in short windows')
      await resultsViewport.evaluate(e=>e.scrollTop=600)
      await page.waitForFunction(()=>(window as any).resultScrollEvents>0)
      assert.equal(await resultsViewport.evaluate(e=>e.scrollTop), 600)
      const first = page.locator('.search-quick-type').first(), second = page.locator('.search-quick-type').nth(1)
      const visual = () => first.evaluate(e => { const c=getComputedStyle(e),r=e.getBoundingClientRect();return {rect:[r.x,r.y,r.width,r.height],bg:c.backgroundColor,radius:c.borderRadius,border:c.borderColor} })
      const neutral = await visual()
      await first.focus(); await page.keyboard.press('Enter')
      assert.equal(await first.getAttribute('data-filter-state'), 'included')
      assert.match((await first.getAttribute('aria-label'))!, / — inclus$/)
      await page.keyboard.press('Tab'); await page.keyboard.press('Space')
      assert.equal(await second.evaluate(e => e === document.activeElement && e.matches(':focus-visible')), true)
      assert.equal(await second.getAttribute('data-filter-state'), 'included')
      await waitForFirstTypeBorderTransition(page, 'included')
      const included = await visual()
      assert.equal(included.border, 'rgb(52, 199, 89)')
      await first.click(); assert.equal(await first.getAttribute('data-filter-state'), 'excluded')
      assert.match((await first.getAttribute('aria-label'))!, / — exclu$/)
      await waitForFirstTypeBorderTransition(page, 'excluded')
      const excluded = await visual()
      assert.equal(excluded.border, 'rgb(200, 0, 0)')
      for(const state of [included,excluded]) {
        assert.deepEqual(state.rect,neutral.rect)
        assert.equal(state.bg,neutral.bg);assert.equal(state.radius,neutral.radius)
      }
      assert.equal(await second.getAttribute('data-filter-state'), 'included')
      await first.click();assert.equal(await first.getAttribute('data-filter-state'), 'neutral')
      assert.match((await first.getAttribute('data-app-tooltip'))!, / — neutre · Clic : changer d’état$/)

      if (width === 1920 && (height === 640 || height === 1080)) {
        await assertFocusRingFullyVisible(page, '.search-quick-type')
        await assertFocusRingFullyVisible(page, '.search-quick-type', true)
        await assertFocusRingFullyVisible(page, '.search-level-range')
        await assertFocusRingFullyVisible(page, '.search-reset-filters')
      }
    }
    assert.deepEqual(errors, [])
  } finally { await browser.close() }
})
