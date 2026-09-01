import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { chromium } from 'playwright-core'

const projectRoot = resolve(import.meta.dirname, '..')
const require = createRequire(import.meta.url)
const uiWorkspace = resolve(projectRoot, '..', 'DofusCompanionUI')
const uiStyles = [
  readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8'),
  readFileSync(resolve(uiWorkspace, 'src/tokens/theme.css'), 'utf8'),
  readFileSync(resolve(uiWorkspace, 'src/compositions/denseData.css'), 'utf8'),
  readFileSync(resolve(uiWorkspace, 'src/compositions/denseStatLine.css'), 'utf8'),
].join('\n')

test('library tag and budget controls use the shared compact-control contract', () => {
  const source = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  assert.match(source, /<DcCompactRack class="build-library-filter-panel build-library-filter-controls"/)
  assert.match(source, /class="build-tag-control frost-button dc-library-tag-control"/)
  assert.match(source, /class="build-library-budget-button frost-button dc-library-budget-control"/)
  assert.match(source, /depth="stacked"/)
  assert.match(source, /:data-app-tooltip="tag\.label"/)
})

test('character class picker uses the shared compact-rack and stacked selected control contracts', () => {
  const source = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(source, /<DcCompactRack class="class-picker" aria-label="Classe du personnage">/)
  assert.match(source, /<DcCompactControl[\s\S]*?class="class-choice"[\s\S]*?depth="stacked"[\s\S]*?:aria-pressed="build\.classKey === characterClass\.key"[\s\S]*?:data-app-tooltip="characterClass\.label"/)
  assert.doesNotMatch(source, /class="class-picker frost-subpanel frost-compact-rack"/)
  assert.doesNotMatch(source, /class="class-choice frost-control frost-button"/)
  assert.doesNotMatch(styles, /\.class-picker > \.class-choice\.frost-control\.active/)
})

test('allocation headings share the same explicit grid tracks as their values and fields', () => {
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const coveredContracts = readFileSync(resolve(projectRoot, 'src/adapters/ui/coveredContracts.ts'), 'utf8')

  const sharedAllocationGrid = styles.match(/\.allocation-column-heading,\s*\.allocation-row,\s*\.allocation-budget-bottom \{([^}]*)\}/)?.[1]
  assert.ok(sharedAllocationGrid, 'allocation heading, rows, and footer must share one grid rule-set')
  assert.match(sharedAllocationGrid, /display: grid;/)
  assert.match(sharedAllocationGrid, /\[primary-start\] minmax\(0, 1fr\) \[primary-end\]/)
  assert.match(sharedAllocationGrid, /\[power-start\] var\(--dc-data-value-track-capacity-5\) \[power-end\]/)
  assert.match(sharedAllocationGrid, /\[base-start\] var\(--dc-field-number-dense-capacity-3-width\) \[base-end\]/)
  assert.match(sharedAllocationGrid, /\[parcho-start\] var\(--dc-field-number-dense-capacity-3-width\) \[parcho-end\]/)
  assert.equal((sharedAllocationGrid.match(/var\(--dc-dense-inline-gap\)/g) || []).length, 0)
  assert.equal((sharedAllocationGrid.match(/var\(--dc-space-content\)/g) || []).length, 3)
  assert.match(sharedAllocationGrid, /column-gap: 0;/)
  assert.doesNotMatch(sharedAllocationGrid, /\b(?:36|42)px\b/)
  const footerOnlyRule = styles.match(/\.allocation-budget-bottom \{([^}]*)\}/)?.[1] ?? ''
  assert.doesNotMatch(footerOnlyRule, /column-gap:/)
  assert.match(styles, /\.allocation-primary-heading \{[\s\S]*?grid-column: primary-start \/ primary-end;[\s\S]*?var\(--dc-data-icon-track-size-roomy\)[\s\S]*?var\(--dc-data-value-track-capacity-5\)/)
  assert.match(styles, /\.allocation-input-headings,\s*\.allocation-edit-fields,\s*\.allocation-footer-controls \{[\s\S]*?grid-template-columns: repeat\(2, var\(--dc-field-number-dense-capacity-3-width\)\);[\s\S]*?gap: var\(--dc-space-content\);/)
  assert.match(styles, /\.allocation-power-heading \{\s*grid-column: power-start \/ power-end;/)
  assert.match(styles, /\.allocation-input-headings \{\s*grid-column: base-start \/ parcho-end;/)
  assert.match(styles, /\.allocation-primary-triplet \{\s*grid-column: primary-start \/ primary-end;/)
  const labelRule = styles.match(/\.allocation-label \{([^}]*)\}/)?.[1] ?? ''
  assert.doesNotMatch(labelRule, /(?:min-|max-)?width:\s*130px|inline-size:\s*130px/)
  assert.match(styles, /\.allocation-equipment-total \{\s*grid-column: power-start \/ power-end;/)
  assert.doesNotMatch(styles, /\.allocation-equipment-total\s*\{[^}]*padding-right:\s*10px;/)
  assert.match(styles, /\.allocation-edit-fields \{\s*grid-column: base-start \/ parcho-end;/)
  assert.match(styles, /\.allocation-budget-label \{\s*grid-column: primary-start \/ power-end;/)
  assert.match(styles, /\.allocation-footer-controls \{\s*grid-column: base-start \/ parcho-end;/)
  assert.match(styles, /\.allocation-footer-controls > strong \{[\s\S]*?inline-size: max-content;[\s\S]*?justify-self: center;[\s\S]*?white-space: nowrap;/)

  const usefulWidth = 352
  const fixedTracks = 36 + 48 + 48
  const gaps = 8 + 8 + 8
  const primaryWidth = usefulWidth - fixedTracks - gaps
  const labelWidth = primaryWidth - (24 + 4 + 36 + 4)
  assert.equal(labelWidth, 128)
  assert.equal(primaryWidth + 8 + 36 + 8, 248, 'Base keeps its existing start axis')
  assert.equal(248 + 48 + 8, 304, 'Parcho keeps its existing start axis')
  assert.equal(304 + 48, usefulWidth, 'Parcho keeps the useful right edge')
  assert.match(coveredContracts, /consumerId: 'characteristic-allocation-shell'[\s\S]*?contractId: 'frost-panel'/)
  assert.match(coveredContracts, /consumerId: 'characteristic-allocation-dense-data'[\s\S]*?contractId: 'dense-data'/)
  assert.match(coveredContracts, /consumerId: 'characteristic-allocation-number-fields'[\s\S]*?contractId: 'frost-field'/)
  assert.match(coveredContracts, /consumerId: 'characteristic-allocation-quick-action'[\s\S]*?contractId: 'frost-action'/)
  assert.doesNotMatch(coveredContracts, /consumerId: 'characteristic-allocation[^']*'[^}]*contractId: 'dense-stat-readout'/)
})

test('allocation resolves the validated 352 px axes without moving Base, Parcho or the right edge', async () => {
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 })
    await page.setContent(`
      <style>${uiStyles}\n${styles}\nbody { margin: 0; }</style>
      <main class="characteristic-allocation" style="display:block;padding:0;width:352px;--dc-data-state-buff:rgb(1 2 3);--dc-data-state-negative:rgb(4 5 6)">
        <div class="allocation-column-heading dc-dense-data-heading" style="width:352px">
          <span class="allocation-primary-heading"><span>Total</span></span>
          <span class="allocation-power-heading">+</span>
          <span class="allocation-input-headings"><span>Base</span><span>Parcho</span></span>
        </div>
        <article class="allocation-row" style="width:352px">
          <span class="allocation-primary-triplet dc-dense-stat-line" data-dense-stat-line-icon-track="roomy" data-dense-stat-line-value-capacity="capacity-5"><span class="dc-dense-stat-line__icon"><img alt="" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="></span><strong class="dc-dense-data-value dc-dense-stat-line__value" data-allocation-value-state="buff">0</strong><span class="allocation-label dc-dense-data-label dc-dense-stat-line__label">Vitalité</span></span>
          <strong class="allocation-equipment-total dc-dense-data-value" data-allocation-value-state="negative">-1</strong>
          <span class="allocation-edit-fields"><i style="height:28px"></i><i style="height:28px"></i></span>
        </article>
        <section class="allocation-budget-bottom" style="width:352px">
          <span class="allocation-budget-label dc-dense-data-footer-label">Points à répartir</span>
          <span class="allocation-footer-controls">
            <strong class="dc-dense-data-budget" data-allocation-value-state="negative">-100 / 100</strong>
            <button class="allocation-quick-actions-trigger" style="box-sizing:border-box;width:28px;height:28px"></button>
          </span>
        </section>
      </main>
    `)

    const geometry = await page.evaluate(() => {
      const row = document.querySelector<HTMLElement>('.allocation-row')!
      const footer = document.querySelector<HTMLElement>('.allocation-budget-bottom')!
      const origin = row.getBoundingClientRect().x
      const fields = row.querySelector<HTMLElement>('.allocation-edit-fields')!
      const footerControls = footer.querySelector<HTMLElement>('.allocation-footer-controls')!
      const primary = row.querySelector<HTMLElement>('.allocation-primary-triplet')!
      const [iconElement, totalElement, labelElement] = [...primary.children] as HTMLElement[]
      const totalRect = totalElement.getBoundingClientRect()
      const iconRect = iconElement.getBoundingClientRect()
      const labelRect = labelElement.getBoundingClientRect()
      const powerRect = row.children[1].getBoundingClientRect()
      const fieldsRect = fields.getBoundingClientRect()
      const baseRect = fields.children[0].getBoundingClientRect()
      const parchoRect = fields.children[1].getBoundingClientRect()
      const footerLabelRect = footer.children[0].getBoundingClientRect()
      const counterRect = footerControls.children[0].getBoundingClientRect()
      const actionRect = footerControls.children[1].getBoundingClientRect()
      const totalStyle = getComputedStyle(totalElement)
      const powerStyle = getComputedStyle(row.children[1])
      const counterStyle = getComputedStyle(footerControls.children[0])
      return {
        columns: getComputedStyle(row).gridTemplateColumns,
        total: { x: totalRect.x - origin, width: totalRect.width, right: totalRect.right - origin, center: totalRect.x - origin + totalRect.width / 2 },
        icon: { x: iconRect.x - origin, width: iconRect.width, right: iconRect.right - origin, center: iconRect.x - origin + iconRect.width / 2 },
        label: { x: labelRect.x - origin, width: labelRect.width, right: labelRect.right - origin, center: labelRect.x - origin + labelRect.width / 2 },
        power: { x: powerRect.x - origin, width: powerRect.width, right: powerRect.right - origin, center: powerRect.x - origin + powerRect.width / 2 },
        fields: { x: fieldsRect.x - origin, width: fieldsRect.width, right: fieldsRect.right - origin, center: fieldsRect.x - origin + fieldsRect.width / 2 },
        base: { x: baseRect.x - origin, width: baseRect.width, right: baseRect.right - origin, center: baseRect.x - origin + baseRect.width / 2 },
        parcho: { x: parchoRect.x - origin, width: parchoRect.width, right: parchoRect.right - origin, center: parchoRect.x - origin + parchoRect.width / 2 },
        footerLabel: { x: footerLabelRect.x - origin, width: footerLabelRect.width, right: footerLabelRect.right - origin, center: footerLabelRect.x - origin + footerLabelRect.width / 2 },
        counter: { x: counterRect.x - origin, width: counterRect.width, right: counterRect.right - origin, center: counterRect.x - origin + counterRect.width / 2 },
        action: { x: actionRect.x - origin, width: actionRect.width, right: actionRect.right - origin, center: actionRect.x - origin + actionRect.width / 2 },
        states: {
          totalColor: totalStyle.color,
          powerColor: powerStyle.color,
          counterColor: counterStyle.color,
          totalShadow: totalStyle.textShadow,
          powerShadow: powerStyle.textShadow,
          counterShadow: counterStyle.textShadow,
        },
      }
    })

    assert.match(geometry.columns, /\[primary-start\] 196px \[primary-end\] 8px \[power-start\] 36px \[power-end\] 8px \[base-start\] 48px \[base-end\] 8px \[parcho-start\] 48px \[parcho-end\]/)
    assert.deepEqual(geometry.icon, { x: 0, width: 24, right: 24, center: 12 })
    assert.deepEqual(geometry.total, { x: 28, width: 36, right: 64, center: 46 })
    assert.deepEqual(geometry.label, { x: 68, width: 128, right: 196, center: 132 })
    assert.deepEqual(geometry.power, { x: 204, width: 36, right: 240, center: 222 })
    assert.deepEqual(geometry.fields, { x: 248, width: 104, right: 352, center: 300 })
    assert.deepEqual(geometry.base, { x: 248, width: 48, right: 296, center: 272 })
    assert.deepEqual(geometry.parcho, { x: 304, width: 48, right: 352, center: 328 })
    assert.equal(geometry.footerLabel.x, 0)
    assert.equal(geometry.footerLabel.right, 240)
    assert.ok(Math.abs(geometry.counter.center - 272) < 0.01)
    assert.ok(geometry.counter.right < geometry.action.x, 'the approved negative counter envelope must not collide with the Parcho action')
    assert.equal(geometry.action.width, 28)
    assert.equal(geometry.action.right, 352)
    assert.deepEqual(geometry.states, {
      totalColor: 'rgb(1, 2, 3)',
      powerColor: 'rgb(4, 5, 6)',
      counterColor: 'rgb(4, 5, 6)',
      totalShadow: 'none',
      powerShadow: 'none',
      counterShadow: 'none',
    })
  } finally {
    await browser.close()
  }
})

test('active build tags use the shared compact-control contract and functional spacing', () => {
  const source = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const coveredContracts = readFileSync(resolve(projectRoot, 'src/adapters/ui/coveredContracts.ts'), 'utf8')
  const activeTagsMarkup = source.match(/<DcFrostPanel class="active-build-tags-panel">[\s\S]*?<\/DcFrostPanel>/)?.[0] ?? ''
  assert.match(source, /class="build-tag-control dc-active-build-tag-control"/)
  assert.match(source, /:aria-pressed="activeSavedBuild\.tags\.includes\(tag\.id\)"/)
  assert.doesNotMatch(activeTagsMarkup, /depth="stacked"/, 'stacked depth is reserved for a control inside DcCompactRack')
  assert.doesNotMatch(source, /class="build-tag-control frost-control frost-button"/)
  assert.doesNotMatch(styles, /active-build-tag-group > div > \.build-tag-control\.frost-control/)
  assert.match(styles, /\.active-build-tag-groups \{[\s\S]*?grid-template-columns: repeat\(3, minmax\(0, 1fr\)\);[\s\S]*?column-gap: var\(--dc-space-content\);/)
  assert.match(styles, /\.active-build-tag-group > div \{[\s\S]*?justify-self: center;[\s\S]*?inline-size: max-content;[\s\S]*?grid-template-columns: repeat\(3, var\(--dc-control-compact-height\)\);[\s\S]*?gap: var\(--dc-space-content\);/)
  assert.match(styles, /\.active-build-tag-group-elements > div \{\s*grid-template-columns: var\(--dc-control-compact-height\);/)
  assert.match(styles, /\.active-build-tag-group-usage > div \{[\s\S]*?inline-size: calc-size\(max-content, round\(up, size, 2px\)\);[\s\S]*?grid-template-columns: minmax\(0, 1fr\);[\s\S]*?justify-items: stretch;/)
  const activeTextTagRule = styles.match(/\.active-build-tag-group > div > \.dc-active-build-tag-control\.text-tag \{([^}]*)\}/)?.[1] ?? ''
  assert.match(activeTextTagRule, /padding: 0 var\(--dc-space-content\);/)
  assert.doesNotMatch(activeTextTagRule, /(?:min-)?width:/)
  assert.doesNotMatch(activeTextTagRule, /\b(?:5|56)px\b/)
  const libraryTextTagRule = styles.match(/\.build-library-tag-filter-segment > \.dc-library-tag-control\.text-tag \{([^}]*)\}/)?.[1] ?? ''
  assert.match(libraryTextTagRule, /width: 56px;/)
  assert.match(libraryTextTagRule, /min-width: 56px;/)
  assert.match(libraryTextTagRule, /padding: 0 5px;/)
  assert.match(styles, /\.build-left-panel \.active-build-tags-panel \{\s*flex: 1 0 auto;/)
  assert.doesNotMatch(styles, /\.build-left-panel \.active-build-tags-panel\s*\{[^}]*160px/)
  assert.doesNotMatch(styles, /\.active-build-tag-group > div > \.dc-active-build-tag-control\.text-tag\s*\{[^}]*\bfont(?:-size|-weight)?\s*:/)
  assert.doesNotMatch(styles, /\.build-library-tag-filter-segment > \.dc-library-tag-control\.text-tag\s*\{[^}]*\bfont(?:-size|-weight)?\s*:/)
  assert.match(source, /build-tag-material-glyph/)
  assert.match(styles, /\.build-tag-control > \.build-tag-material-glyph \{\s+color: var\(--dc-gray-165-045\);/)
  assert.doesNotMatch(styles, /\.active-build-tags-panel\.dc-frost-panel \.frost-control/, 'the retired legacy selector cannot override migrated compact controls')
  assert.match(styles, /\.active-build-tags-panel \{[\s\S]*?grid-template-rows: minmax\(0, 1fr\);[\s\S]*?padding: var\(--dc-space-content\);[\s\S]*?display: grid;/)
  assert.match(styles, /\.active-build-tags-panel > header \{[\s\S]*?justify-items: center;[\s\S]*?align-self: start;[\s\S]*?gap: 0;/)
  assert.match(styles, /\.active-build-tags-panel > header > small \{[\s\S]*?color: var\(--dc-gray-165-045\);[\s\S]*?font: var\(--dc-type-content\);[\s\S]*?line-height: 1;[\s\S]*?text-align: center;/)
  assert.doesNotMatch(styles, /\.active-build-tags-panel\s*\{[^}]*color:\s*var\(--text\)/)
  assert.doesNotMatch(styles, /\.active-build-tags-panel > header > small\s*\{[^}]*font-size:\s*11px/)
  assert.match(source, /<header v-if="!activeSavedBuild">[\s\S]*?<div v-else class="active-build-tag-groups">/)
  assert.match(coveredContracts, /consumerId: 'active-build-tags-shell'[\s\S]*?contractId: 'frost-panel'/)
  assert.match(coveredContracts, /consumerId: 'active-build-tags-controls'[\s\S]*?contractId: 'frost-compact-control'/)
})

test('active build tags derive centered subgrids, equal usage controls and intrinsic panel heights', async () => {
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 })
    const controls = (count: number, text = '') => Array.from({ length: count }, (_, index) => (
      `<button class="dc-frost-compact-control dc-frost-compact-button dc-frost-panel dc-active-build-tag-control${text ? ' text-tag' : ''}">${text ? `<span>${index ? 'PvP' : 'PvM'}</span>` : ''}</button>`
    )).join('')

    await page.setContent(`
      <style>${uiStyles}\n${styles}\nbody { margin: 0; }</style>
      <main class="active-build-tags-panel dc-frost-panel" data-normal style="width:370px">
        <div class="active-build-tag-groups">
          <section class="active-build-tag-group active-build-tag-group-elements"><div>${controls(4)}</div></section>
          <section class="active-build-tag-group active-build-tag-group-orientation"><div>${controls(12)}</div></section>
          <section class="active-build-tag-group active-build-tag-group-usage"><div>${controls(2, 'usage')}</div></section>
        </div>
      </main>
      <main class="active-build-tags-panel dc-frost-panel" data-empty style="width:370px">
        <header><small>Sauvegarde le build pour ajouter des tags</small></header>
      </main>
    `)

    const geometry = await page.evaluate(() => {
      const normal = document.querySelector<HTMLElement>('[data-normal]')!
      const empty = document.querySelector<HTMLElement>('[data-empty]')!
      const groups = normal.querySelector<HTMLElement>('.active-build-tag-groups')!
      const sections = Array.from(groups.children) as HTMLElement[]
      const subgrids = sections.map((section) => section.firstElementChild as HTMLElement)
      const usageControls = Array.from(subgrids[2].children) as HTMLElement[]
      const usageTextWidths = usageControls.map((control) => control.firstElementChild!.getBoundingClientRect().width)
      const usageStyle = getComputedStyle(usageControls[0])
      const chromeWidth = Number.parseFloat(usageStyle.paddingLeft)
        + Number.parseFloat(usageStyle.paddingRight)
        + Number.parseFloat(usageStyle.borderLeftWidth)
        + Number.parseFloat(usageStyle.borderRightWidth)
      const expectedUsageWidth = Math.ceil((Math.max(...usageTextWidths) + chromeWidth) / 2) * 2
      const groupsRect = groups.getBoundingClientRect()
      return {
        normalHeight: normal.getBoundingClientRect().height,
        emptyHeight: empty.getBoundingClientRect().height,
        columns: getComputedStyle(groups).gridTemplateColumns,
        gap: getComputedStyle(groups).columnGap,
        tracks: sections.map((section) => {
          const rect = section.getBoundingClientRect()
          return { x: rect.x - groupsRect.x, y: rect.y - groupsRect.y, width: rect.width, height: rect.height }
        }),
        subgrids: subgrids.map((subgrid) => {
          const rect = subgrid.getBoundingClientRect()
          return { x: rect.x - groupsRect.x, y: rect.y - groupsRect.y, width: rect.width, height: rect.height }
        }),
        usageControls: usageControls.map((control) => {
          const rect = control.getBoundingClientRect()
          return { x: rect.x - groupsRect.x, y: rect.y - groupsRect.y, width: rect.width, height: rect.height }
        }),
        usagePadding: usageStyle.paddingInline,
        expectedUsageWidth,
      }
    })

    assert.equal(geometry.normalHeight, 154)
    assert.equal(geometry.emptyHeight, 30)
    assert.equal(geometry.columns, '112px 112px 112px')
    assert.equal(geometry.gap, '8px')
    assert.deepEqual(geometry.subgrids.map((rect) => rect.width), [28, 100, geometry.expectedUsageWidth])
    assert.equal(geometry.expectedUsageWidth % 2, 0)
    assert.equal(geometry.usagePadding, '8px')
    assert.deepEqual(geometry.usageControls.map((rect) => rect.width), [geometry.expectedUsageWidth, geometry.expectedUsageWidth])
    for (let index = 0; index < geometry.tracks.length; index += 1) {
      const track = geometry.tracks[index]
      const subgrid = geometry.subgrids[index]
      assert.ok(Math.abs((track.x + track.width / 2) - (subgrid.x + subgrid.width / 2)) < 0.01)
    }
    for (const rect of [...geometry.tracks, ...geometry.subgrids, ...geometry.usageControls]) {
      assert.ok(Object.values(rect).every(Number.isInteger), `visible geometry must be integer: ${JSON.stringify(rect)}`)
    }
  } finally {
    await browser.close()
  }
})

test('characteristic quick actions preserve the former 0 and 100 behaviors through the compact context menu', () => {
  const source = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(source, /function applyAllocationQuickAction\(value: 0 \| 100\): void \{\s+setAllCharacteristicScroll\(value\)/)
  assert.match(source, /<DcQuasarActionAdapter[\s\S]*?class="allocation-quick-actions-trigger"[\s\S]*?icon="more_horiz"/)
  assert.match(source, /<DcContextMenu[\s\S]*?class="clear-build-menu-card contextual-liquid-menu allocation-quick-actions-menu"/)
  assert.match(source, /Mettre tous les parchemins à 0/)
  assert.match(source, /Mettre tous les parchemins à 100/)
  assert.match(source, /<DcMenuAction label="Mettre tous les parchemins à 0"/)
  assert.match(source, /<DcMenuAction label="Mettre tous les parchemins à 100"/)
  assert.doesNotMatch(source, /allocation-scroll-shortcut/)
  assert.doesNotMatch(source, /allocation-scroll-actions/)
  assert.doesNotMatch(styles, /\.allocation-quick-actions-menu \{\s+height:/)
})
