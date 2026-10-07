import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { deriveBuildGeometry, deriveSearchCardRowGeometry } from '../src/compositions/buildGeometry'
import { sharedItemMediaPrimaryReference } from './helpers/buildGeometryFixture'
import { GEOMETRY_QUICK_FILTER_COLUMNS, geometryQuickFilterColumns, hasCompleteQuickFilterInventory, QUICK_TYPE_FILTER_ORDER, quickTypeFilters } from '../src/compositions/searchQuickFilters'

test('Replace destination rows are contiguous Search card tracks with an explicit 2/6 composition guard', () => {
  for (const [width, expectedTwo, expectedSix, expectedGaps] of [
    [1920, 392, 1192, [8, 8, 8, 8, 8]],
    [2560, 523, 1590, [11, 10, 11, 11, 11]],
    [3840, 784, 2384, [16, 16, 16, 16, 16]],
  ]) {
    const source = deriveBuildGeometry(width, sharedItemMediaPrimaryReference)
    for (const [count, expectedWidth] of [[2, expectedTwo], [6, expectedSix]]) {
      const row = deriveSearchCardRowGeometry(width, count, sharedItemMediaPrimaryReference)
      const searchTracks = source.variables['--bp-geo-card-tracks']!.split(' ').slice(0, count * 2 - 1)
      assert.deepEqual(row.gridTemplateColumns.split(' '), searchTracks, `${width}/${count}: Replace consumes a contiguous Search track prefix`)
      assert.equal(row.cardWidth, source.card, `${width}/${count}: Search card width`)
      assert.equal(row.rowWidth, expectedWidth, `${width}/${count}: projected row width`)
      assert.equal(row.gaps.length, count - 1)
      assert.deepEqual(row.gaps, expectedGaps.slice(0, count - 1), `${width}/${count}: measured Search spacer tracks`)
    }
  }
  for (const count of [0, 1, 3, 4, 5, 7]) {
    assert.throws(() => deriveSearchCardRowGeometry(1920, count, sharedItemMediaPrimaryReference), /requires 2 or 6 Search card tracks/)
  }
})

test('Search preserves the exact human four-column order, with Hunter last and 52 unique keys', () => {
  const expected = [
    'actionPoints movementPoints range vitality agility chance strength intelligence damagePercent criticalHit wisdom',
    'apReduction DodgeApLostProbability mpReduction DodgeMpLostProbability healBonus tackleBlock tackleEvade initiative maxSummonedCreaturesBoost magicFind weight',
    'allDamageBonus neutralDamageBonus earthDamageBonus fireDamageBonus waterDamageBonus airDamageBonus trapDamageBonus trapDamageBonusPercent dealtDamageMultiplierSpells dealtDamageMultiplierWeapon criticalDamageBonus pushDamageBonus dealtDamageMultiplierDistance dealtDamageMultiplierMelee reflectDamage',
    'neutralElementReduction neutralElementResistPercent earthElementReduction earthElementResistPercent fireElementReduction fireElementResistPercent waterElementReduction waterElementResistPercent airElementReduction airElementResistPercent criticalDamageReduction pushDamageReduction receivedDamageMultiplierDistance receivedDamageMultiplierMelee effect:795',
  ].map(column => column.split(' '))
  assert.deepEqual(GEOMETRY_QUICK_FILTER_COLUMNS, expected)
  assert.equal(new Set(expected.flat()).size, 52)
  const descriptors = expected.flat().map(key => key === 'effect:795'
    ? {key, label:'Arme de chasse', iconFile:'armeChasse.png'}
    : {key:`keyword:${key}`,label:key,iconFile:key+'.png'})
  // Vitality is the existing synthetic, unprefixed Search descriptor.
  descriptors.find(filter => filter.key === 'keyword:vitality')!.key = 'vitality'
  const actual = geometryQuickFilterColumns(descriptors)
  assert.deepEqual(actual.map(c => c.length), [11,11,15,15])
  assert.ok(actual.flat().every(filter => descriptors.includes(filter)))
  assert.equal(actual.flat().filter(filter => filter.key === 'effect:795').length, 1)
  assert.equal(actual[3]!.at(-1)!.iconFile, 'armeChasse.png')
  assert.equal(hasCompleteQuickFilterInventory(descriptors), true)
  assert.equal(hasCompleteQuickFilterInventory(descriptors.slice(1)), false)
  assert.throws(() => geometryQuickFilterColumns(descriptors.slice(1)), /missing quick filter actionPoints/)
})

test('Search delays fixed filter geometry until its existing inventory is complete', () => {
  const read = (path: string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
  const app = read('src/App.vue')
  const inventory = app.slice(app.indexOf('const itemSearchQuickFilterColumns ='), app.indexOf('const itemSearchQuickTypes ='))
  const loader = app.slice(app.indexOf('async function reloadLocalData()'), app.indexOf('async function synchronizeCatalogIfNeeded()'))
  assert.match(inventory, /if \(!data\.value \|\| !hasCompleteQuickFilterInventory\(filters\)\) return \[\]/)
  assert.match(inventory, /geometryQuickFilterColumns\(filters\)/)
  assert.doesNotMatch(inventory, /actionPoints/)
  assert.match(loader, /Promise\.all\(\[[\s\S]*loadCatalogData\(\)[\s\S]*loadSharedJson<Characteristic\[]>\('characteristics'\)[\s\S]*loadSharedJson<EffectDefinition\[]>\('effects'\)[\s\S]*\]\)/)
  assert.ok(loader.indexOf('data.value = loadedCatalog') > loader.indexOf('effectDefinitions.value = loadedEffects'))
})

test('one type row preserves semantic order, source keys and representatives, with Pioche before Outil', () => {
  const expected = [
    'equipment:chapeau equipment:cape equipment:ceinture equipment:bottes equipment:amulette equipment:anneau equipment:bouclier',
    'dofus:dofus dofus:prysmaradite dofus:trophee',
    'companion:familier companion:montilier companion:dragodinde companion:muldo companion:volkorne',
    'weapon:arc weapon:baguette weapon:baton weapon:dague weapon:epee weapon:faux',
    'weapon:hache weapon:lance weapon:marteau weapon:pelle weapon:pioche weapon:outil',
  ].map(row => row.split(' '))
  assert.deepEqual(QUICK_TYPE_FILTER_ORDER, expected.flat())
  const descriptors = expected.flat().map(key => ({ key, representative: { id: key } })).reverse()
  const rows = quickTypeFilters(descriptors)
  assert.deepEqual(rows.map(type => type.key), expected.flat())
  assert.equal(new Set(rows.flat().map(type => type.key)).size, 27)
  assert.ok(rows.flat().every(type => descriptors.includes(type)))
  assert.deepEqual(quickTypeFilters([]), [])
})

test('global and slot share the canonical compact type controls and existing selection/cache pipeline', () => {
  const read = (path: string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
  const app = read('src/App.vue'), component = read('src/components/SearchTypeFilters.vue')
  const renderSites = app.match(/<SearchTypeFilters[^>]+\/>/g)!
  assert.equal(renderSites.length, 2)
  for (const site of renderSites) {
    assert.match(site, /:types="itemSearchQuickTypes"/)
    assert.match(site, /@cycle-type="cycleItemSearchTypeFilter"/)
  }
  assert.match(app, /'pelle', 'pioche', 'outil'/)
  assert.match(app, /image: imageUrl\(type.representative\)/)
  assert.match(app, /state: activeSlot.value && !activeSlotCompatibleTypeKeys.value.has\(type.key\)[\s\S]+searchTypeFilterState\(type.key, includedItemSearchTypes.value, excludedItemSearchTypes.value\)/)
  assert.match(app, /function cycleItemSearchTypeFilter\(typeKey: string\): void \{\s*if \(activeSlot.value && !activeSlotCompatibleTypeKeys.value.has\(typeKey\)\) return/)
  const visibleImages = app.slice(app.indexOf('function visibleImageIds'), app.indexOf('function visibleIconFiles'))
  assert.match(visibleImages, /searchOpen.value[\s\S]+itemSearchTypeFiltersByGroup/)
  assert.doesNotMatch(visibleImages, /itemSearchFiltersOpen/)
  assert.match(component, /<DcCompactControl/)
  assert.match(component, /:data-filter-state="type.state"/)
  assert.match(component, /:aria-disabled="type.unavailableFor \? 'true' : undefined"/)
  assert.match(component, /unavailableSearchTypeFilterAccessibleName\(type.label, type.unavailableFor\)/)
  assert.match(component, /:data-app-tooltip="type.unavailableFor/)
  assert.match(component, /opacity: var\(--dc-deemphasized-opacity\)/)
  // A cycle action is not a boolean toggle; no pressed state that would apply
  // the common binary selection background instead of the requested pigment.
  assert.doesNotMatch(component, /aria-pressed|@wheel|@contextmenu/)
  assert.match(component, /\[data-filter-state='included'\] \{\s*border-color: var\(--success\);\s*\}/)
  assert.match(component, /\[data-filter-state='excluded'\] \{\s*border-color: var\(--dc-danger\);\s*\}/)
  assert.match(read('src/adapters/ui/simpleTooltipGeometry.ts'), /'\.search-choice-workspace \.search-quick-type'/)
  assert.match(component, /width: var\(--dc-control-compact-height\)/)
  assert.match(component, /width: var\(--dc-action-icon-size\)/)
  assert.match(component, /grid-column: 1;/)
  assert.match(component, /gap: var\(--dc-space-content\)/)
  assert.doesNotMatch(read('src/components/SearchQuickFilters.vue'), /search-quick-types|toggleType/)
  assert.doesNotMatch(component, /600px|592px|26px|88%|background\s*:|box-shadow\s*:|border-radius\s*:/)
  assert.doesNotMatch(app, /selectedItemSearchTypeKeys|matchesSelectedItemSearchTypes|toggleItemSearchTypeFilter/)
})

test('advanced filters stay retired; new Level/Reset do not resurrect their model or fallback geometry', () => {
  const read = (path: string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
  const app = read('src/App.vue'), css = read('src/style.css'), geometry = read('src/compositions/buildGeometry.css')
  for (const source of [app, css, geometry]) {
    assert.doesNotMatch(source, /itemSearchFiltersOpen|itemSearchFilterPanel|itemSearchFilterLayout|itemSearchLevel|itemSearchStatRanges|itemSearchStatFiltersByGroup|ITEM_SEARCH_STAT_FILTER_GROUPS|search-filter-button|item-search-filter|characteristic-field-header-actions|search-filters-open/)
  }
  assert.doesNotMatch(app, /Niveau minimum|Niveau maximum|Réinitialiser le niveau|Filtrer les équipements/)
  assert.doesNotMatch(read('src/compositions/buildGeometry.ts'), /1022/)
  assert.match(geometry, /grid-template-columns: max-content minmax\(0, 1fr\) max-content/)
  assert.match(geometry, /column-gap: var\(--dc-space-content\)/)
  assert.equal((app.match(/ref="searchHeaderHost" class="search-choice-input-host"/g) || []).length, 2)
  assert.match(css, /\.search-choice-input-host > \.build-search-row/)
  assert.match(app, /<Teleport :to="searchHeaderHost \|\| 'body'" :disabled="!searchOpen \|\| !searchHeaderHost">/)
})

test('the common Search row bounds both public scroll hosts without a hardcoded viewport height', () => {
  const read = (path: string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
  const component = read('src/components/SearchQuickFilters.vue')
  const rule = read('src/compositions/buildGeometry.css').match(/\.search-choice-workspace__inset \{[^}]+\}/)![0]
  assert.match(rule, /grid-template-rows: minmax\(0, 1fr\)/)
  assert.match(component, /import \{ DcCompactControl, DcScrollArea \} from '@dofus-companion\/ui'/)
  assert.match(component, /<DcScrollArea class="search-quick-filters-scroll" label="[^"]+" visual-cue="edge-fade">\s*<aside class="search-quick-filters-body"/)
  assert.match(component, /<div class="bp-geo-quick-filters"/)
  assert.doesNotMatch(component, /overflow\s*:|tabindex|viewport-tabbable|height:\s*\d+px/)
  assert.doesNotMatch(rule, /\d{3,4}px|overflow:\s*hidden/)
})
