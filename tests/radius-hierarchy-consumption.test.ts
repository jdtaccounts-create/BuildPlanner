import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import test from 'node:test'
import { chromium } from 'playwright-core'

const root = resolve(import.meta.dirname, '..')
const require = createRequire(import.meta.url)
const read = (path: string) => readFileSync(resolve(root, path), 'utf8')

test('BuildPlanner opts conformized surfaces into shared hierarchy roles without changing legacy defaults', async () => {
  const appCss = read('src/style.css')
  const uiCss = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
  const app = read('src/App.vue')
  const helpers = read('src/adapters/ui/simpleTooltipGeometry.ts')
  const actionAdapter = read('src/adapters/ui/DcQuasarActionAdapter.vue')

  assert.doesNotMatch(appCss, /--(?:large-surface-border|large-surface-rim|large-surface-halo|chromatic-frame)\s*:/)
  const buildPanelBase = appCss.match(/\.build-panel,\s*\.stats-panel\s*\{([^}]*)\}/)?.[1]
  assert.ok(buildPanelBase)
  assert.doesNotMatch(buildPanelBase, /\b(?:border|outline|box-shadow|background)(?:-[\w-]+)?\s*:/)
  const portraitBase = appCss.match(/\.character-portrait\s*\{([^}]*)\}/)?.[1]
  assert.ok(portraitBase)
  assert.doesNotMatch(portraitBase, /\b(?:border|border-radius|outline|box-shadow|background)(?:-[\w-]+)?\s*:/)
  const portraitRole = appCss.match(/\.app-shell \.character-portrait\[data-liquid-panel\]\s*\{([^}]*)\}/)?.[1]
  assert.ok(portraitRole)
  assert.doesNotMatch(portraitRole, /\b(?:border|outline|box-shadow|background)(?:-[\w-]+)?\s*:/)

  assert.match(appCss, /--dc-surface-radius:\s*var\(--dc-radius-envelope\)/)
  assert.match(appCss, /--dc-surface-radius:\s*var\(--dc-radius-internal\)/)
  assert.match(appCss, /\.app-shell \.build-right-panel \.stat-board-group\s*,[\s\S]*?--dc-surface-radius:\s*var\(--dc-radius-internal\)/)
  assert.match(appCss, /\.app-shell \.build-panel > \.build-search-row \.dc-frost-field--search\s*\{\s*--dc-surface-radius:\s*var\(--dc-radius-internal\)/)
  assert.match(appCss, /\.app-shell \.search-choice-workspace \.search-choice-input-host \.build-search-row \.dc-frost-field--search,[\s\S]*?\.app-shell \.search-choice-workspace \.search-choice-close\s*\{\s*--dc-surface-radius:\s*var\(--dc-radius-internal\)/)
  assert.match(appCss, /\.spell-preview-action\s*\{[^}]*border-radius:\s*var\(--dc-radius-internal\)/s)
  assert.doesNotMatch(appCss, /\.spell-preview-action\s*\{[^}]*border-radius:\s*var\(--radius-md\)/s)
  assert.match(actionAdapter, /density\?: 'default' \| 'dense'/)
  const buildHeaderActions = app.match(/<div class="build-header-actions[\s\S]*?<\/div>/)?.[0]
  assert.ok(buildHeaderActions)
  assert.equal((buildHeaderActions.match(/<DcQuasarActionAdapter\b/g) ?? []).length, 4)
  assert.equal((buildHeaderActions.match(/density="dense"/g) ?? []).length, 4)
  assert.doesNotMatch(buildHeaderActions, /\bdense(?:\s|\/|>)/)
  assert.match(appCss, /\.app-shell \.character-portrait\[data-liquid-panel\]\s*\{\s*--dc-surface-radius:\s*var\(--dc-radius-internal\)/)
  assert.match(appCss, /border-radius:\s*calc\(var\(--dc-radius-internal\) - var\(--dc-liquid-edge-reserve\)\)/)
  assert.doesNotMatch(appCss, /radius-trial-18|Temporary human visual trial|Temporary 18\/10 radius trial/)
  assert.doesNotMatch(appCss, /\.app-global-tooltip[^}]*border-radius:/)
  assert.match(app, /usesEnvelopeRadiusTooltip\(appTooltipTarget\) \? \{ '--dc-surface-radius': 'var\(--dc-radius-envelope\)' \}/)
  const equipmentSearch = app.match(/<section\s+ref="searchRow"[\s\S]*?<\/DcQuasarFieldAdapter>/)?.[0]
  assert.ok(equipmentSearch)
  assert.match(equipmentSearch, /class="build-search-row[^"]*"/)
  assert.match(equipmentSearch, /variant="search"/)
  assert.match(helpers, /export const ENVELOPE_RADIUS_TOOLTIP_SOURCES = \[/)
  const radiusSources = helpers.match(/ENVELOPE_RADIUS_TOOLTIP_SOURCES = \[([\s\S]*?)\] as const/)?.[1]
  assert.ok(radiusSources)
  assert.doesNotMatch(radiusSources, /search-choice-workspace|condition-issues-dialog|quick-exotic-panel/)

  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    const page = await browser.newPage()
    await page.setContent(`
      <style>${appCss}</style>
      <style>${uiCss}</style>
      <div class="app-shell">
        <aside id="stats" class="stats-panel build-left-panel glass-surface" data-liquid-panel>
          <div class="characteristic-panel-content">
            <section id="overview" class="overview-stats-card dc-frost-panel"></section>
            <section id="allocation" class="characteristic-allocation dc-frost-panel"></section>
            <section id="tags" class="active-build-tags-panel dc-frost-panel"></section>
          </div>
        </aside>
        <section id="build" class="build-panel glass-surface" data-liquid-panel>
          <section class="build-search-row">
            <div id="main-search-field" class="dc-quasar-field-adapter dc-frost-field--search"><div id="main-search-control" class="q-field__control"></div></div>
          </section>
          <section id="workspace" class="search-choice-workspace dc-liquid-overlay">
            <div id="legacy-child" class="dc-frost-panel"></div>
            <div class="search-rich-card"><button id="search-card" class="search-rich-card__equip dc-frost-panel"></button></div>
          </section>
          <section id="portrait" class="character-portrait glass-surface" data-liquid-panel>
            <div id="portrait-decoration" class="portrait-game-backdrop"></div>
          </section>
        </section>
        <aside id="right-stats" class="stats-panel build-right-panel glass-surface" data-liquid-panel>
          <div class="stats-list">
            <section id="damage-group" class="stat-group stat-board-group dc-dense-stat-readout dc-frost-panel"></section>
            <section id="resistance-group" class="stat-group stat-board-group dc-dense-stat-readout dc-frost-panel"></section>
          </div>
          <section id="fm" class="global-forgemagie-panel dc-frost-panel"></section>
        </aside>
        <div class="build-header-actions">
          <button id="header-library" class="dc-frost-action dc-frost-action--icon dc-frost-action--dense"></button>
          <button id="header-export" class="dc-frost-action dc-frost-action--icon dc-frost-action--dense"></button>
          <button id="header-save" class="dc-frost-action dc-frost-action--icon dc-frost-action--dense"></button>
          <button id="header-delete" class="dc-frost-action dc-frost-action--icon dc-frost-action--dense"></button>
        </div>
        <section class="search-choice-workspace dc-liquid-overlay">
          <div class="search-choice-header">
            <div class="search-choice-input-host">
              <div class="build-search-row">
                <div id="search-field" class="dc-quasar-field-adapter dc-frost-field--search"><div id="search-field-control" class="q-field__control"></div></div>
              </div>
            </div>
            <button id="search-close" class="search-choice-close dc-frost-action dc-frost-action--icon"></button>
          </div>
        </section>
        <button id="damage-preview" class="spell-preview-action"></button>
        <article id="bonus" class="set-bonus-card dc-frost-colored dc-frost-colored--radius-action"></article>
        <section id="filter-rack" class="build-library-filter-panel build-library-filter-controls dc-frost-compact-rack"></section>
        <section id="class-rack" class="class-picker dc-frost-compact-rack"></section>
        <section class="dc-context-menu"><button id="menu" class="dc-menu-action"></button></section>
        <div class="build-library-filters"><div id="library-search" class="dc-quasar-field-adapter build-library-filter-search dc-frost-field--search"><div id="library-search-control" class="q-field__control"></div></div></div>
        <div class="search-rich-card"><button id="spell" class="item-spell-modifier__spell-icon"></button></div>
      </div>
      <div id="tooltip" class="app-global-tooltip dc-frost-tooltip dc-frost-panel"></div>
      <div id="unrelated-tooltip" class="app-global-tooltip dc-frost-tooltip dc-frost-panel"></div>
    `)
    const radii = await page.evaluate(() => {
      const ids = ['build', 'stats', 'workspace', 'search-card', 'portrait', 'portrait-decoration', 'bonus', 'overview', 'allocation', 'tags', 'fm', 'filter-rack', 'class-rack', 'menu', 'library-search-control', 'legacy-child', 'damage-group', 'resistance-group', 'header-library', 'header-export', 'header-save', 'header-delete', 'main-search-control', 'search-field-control', 'search-close', 'damage-preview']
      const values = Object.fromEntries(ids.map(id => [id, getComputedStyle(document.getElementById(id)!).borderTopLeftRadius]))
      return values
    })
    assert.deepEqual(radii, {
      build: '18px', stats: '18px', workspace: '18px', 'search-card': '10px', portrait: '10px', 'portrait-decoration': '9px', bonus: '10px',
      overview: '10px', allocation: '10px', tags: '10px', fm: '10px', 'filter-rack': '10px', 'class-rack': '10px',
      menu: '10px', 'library-search-control': '10px', 'legacy-child': '14px', 'damage-group': '10px', 'resistance-group': '10px',
      'header-library': '10px', 'header-export': '10px', 'header-save': '10px', 'header-delete': '10px', 'main-search-control': '10px', 'search-field-control': '10px', 'search-close': '10px', 'damage-preview': '10px',
    })

    for (const theme of ['dark', 'light']) {
      await page.evaluate((value) => document.documentElement.setAttribute('data-theme', value), theme)
      const conformizedRadii = await page.evaluate(() => {
        const ids = ['damage-group', 'resistance-group', 'header-library', 'header-export', 'header-save', 'header-delete', 'main-search-control', 'search-field-control', 'library-search-control', 'search-close', 'damage-preview', 'build', 'workspace', 'search-card']
        return Object.fromEntries(ids.map(id => [id, getComputedStyle(document.getElementById(id)!).borderTopLeftRadius]))
      })
      assert.deepEqual(conformizedRadii, {
        'damage-group': '10px', 'resistance-group': '10px', 'header-library': '10px', 'header-export': '10px', 'header-save': '10px', 'header-delete': '10px',
        'main-search-control': '10px', 'search-field-control': '10px', 'library-search-control': '10px', 'search-close': '10px', 'damage-preview': '10px', build: '18px', workspace: '18px', 'search-card': '10px',
      }, `${theme} theme radius roles`)
    }

    const liquidPanelMaterial = await page.evaluate(() => {
      const ids = ['stats', 'build', 'right-stats', 'portrait']
      return Object.fromEntries(ids.map(id => {
        const style = getComputedStyle(document.getElementById(id)!)
        return [id, {
          radius: style.borderTopLeftRadius,
          borderColor: style.borderTopColor,
          boxShadow: style.boxShadow,
          background: style.backgroundColor,
          backdropFilter: style.backdropFilter,
        }]
      }))
    })
    assert.deepEqual(liquidPanelMaterial, {
      stats: { radius: '18px', borderColor: 'rgba(0, 0, 0, 0)', boxShadow: 'none', background: 'rgba(0, 0, 0, 0)', backdropFilter: 'none' },
      build: { radius: '18px', borderColor: 'rgba(0, 0, 0, 0)', boxShadow: 'none', background: 'rgba(0, 0, 0, 0)', backdropFilter: 'none' },
      'right-stats': { radius: '18px', borderColor: 'rgba(0, 0, 0, 0)', boxShadow: 'none', background: 'rgba(0, 0, 0, 0)', backdropFilter: 'none' },
      portrait: { radius: '10px', borderColor: 'rgba(0, 0, 0, 0)', boxShadow: 'none', background: 'rgba(0, 0, 0, 0)', backdropFilter: 'none' },
    })

    const tooltipRadius = await page.evaluate(() => {
      const tooltip = document.querySelector<HTMLElement>('#tooltip')!
      tooltip.style.setProperty('--dc-surface-radius', 'var(--dc-radius-envelope)')
      return {
        covered: getComputedStyle(tooltip).borderTopLeftRadius,
        unrelated: getComputedStyle(document.querySelector<HTMLElement>('#unrelated-tooltip')!).borderTopLeftRadius,
        override: getComputedStyle(tooltip).getPropertyValue('--dc-surface-radius').trim(),
      }
    })
    assert.deepEqual(tooltipRadius, { covered: '18px', unrelated: '14px', override: '18px' })
  } finally {
    await browser.close()
  }
})
