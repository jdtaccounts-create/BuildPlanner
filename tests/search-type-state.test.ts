import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'
import { cycleSearchTypeFilter, matchesSearchTypeFilter, QUICK_TYPE_FILTER_ORDER, searchTypeFilterAccessibleName, searchTypeFilterState, unavailableSearchTypeFilterAccessibleName } from '../src/compositions/searchQuickFilters'
import { fullSearchLevelRange, matchesSearchLevelRange } from '../src/compositions/searchLevelRange'

const coiffe='equipment:chapeau', cape='equipment:cape', shield='equipment:bouclier'
function selection() {
  const included=new Set<string>(),excluded=new Set<string>()
  return {included,excluded,cycle:(key:string)=>cycleSearchTypeFilter(key,included,excluded),
    pass:()=>QUICK_TYPE_FILTER_ORDER.filter(key=>matchesSearchTypeFilter(key,included,excluded))}
}

test('A–D/I: empty means wildcard; native cycle includes, excludes last green, then returns neutral',()=>{
  const s=selection()
  assert.equal(s.included.size,0);assert.equal(s.excluded.size,0)
  assert.deepEqual(s.pass(),QUICK_TYPE_FILTER_ORDER)
  assert.ok(QUICK_TYPE_FILTER_ORDER.every(key=>searchTypeFilterState(key,s.included,s.excluded)==='neutral'))
  s.cycle(coiffe);assert.deepEqual(s.pass(),[coiffe]);assert.equal(searchTypeFilterState(coiffe,s.included,s.excluded),'included')
  s.cycle(coiffe);assert.equal(s.included.size,0);assert.deepEqual([...s.excluded],[coiffe])
  assert.deepEqual(s.pass(),QUICK_TYPE_FILTER_ORDER.filter(key=>key!==coiffe))
  assert.equal(searchTypeFilterState(coiffe,s.included,s.excluded),'excluded')
  s.cycle(coiffe);assert.equal(s.excluded.size,0);assert.deepEqual(s.pass(),QUICK_TYPE_FILTER_ORDER)
})

test('E–G: include OR, exclusions without inclusions, and mixed filters',()=>{
  const s=selection()
  s.cycle(coiffe);s.cycle(cape);assert.deepEqual(s.pass(),[coiffe,cape])
  s.cycle(shield);s.cycle(shield);assert.deepEqual(s.pass(),[coiffe,cape])
  assert.deepEqual([...s.excluded],[shield])
  s.cycle(coiffe);s.cycle(cape)
  assert.deepEqual(s.pass(),QUICK_TYPE_FILTER_ORDER.filter(key=>![coiffe,cape,shield].includes(key)))
})

test('H: each transition maintains disjoint sets; exclusions always veto even inconsistent input',()=>{
  const s=selection()
  for(let step=0;step<6;step++)for(const key of QUICK_TYPE_FILTER_ORDER){
    s.cycle(key)
    assert.ok([...s.included].every(k=>!s.excluded.has(k)))
  }
  assert.equal(s.included.size,0);assert.equal(s.excluded.size,0)
  s.included.add(coiffe);s.excluded.add(coiffe)
  assert.equal(matchesSearchTypeFilter(coiffe,s.included,s.excluded),false)
  s.cycle(coiffe);assert.ok(!s.included.has(coiffe)&&!s.excluded.has(coiffe))
})

test('accessible current states use category names and do not conflate neutral with included',()=>{
  assert.equal(searchTypeFilterAccessibleName('Coiffe','neutral'),'Coiffe — neutre')
  assert.equal(searchTypeFilterAccessibleName('Coiffe','included'),'Coiffe — inclus')
  assert.equal(searchTypeFilterAccessibleName('Coiffe','excluded'),'Coiffe — exclu')
})

test('unavailable category name exposes the fixed destination without describing a user filter state',()=>{
  assert.equal(unavailableSearchTypeFilterAccessibleName('Prysmaradite','Dofus 2'),'Prysmaradite — indisponible pour Dofus 2')
})

test('J/K: actual App handlers share sets, compose with level/stats and preserve query/slot during cycle/reset',()=>{
  const app=readFileSync(new URL('../src/App.vue',import.meta.url),'utf8')
  const source=app.slice(app.indexOf('<script setup lang="ts">')+24,app.indexOf('</script>'))
  const ast=ts.createSourceFile('App.ts',source,ts.ScriptTarget.Latest,true)
  const names=['matchesItemSearchTypes','matchesItemSearchFilters','cycleItemSearchTypeFilter','resetSearchFilters','resetSearchLevelRange']
  const nodes=ast.statements.filter(n=>ts.isFunctionDeclaration(n)&&names.includes(n.name?.text||''))
  assert.equal(nodes.length,names.length)
  const js=ts.transpileModule(nodes.map(n=>n.getText(ast)).join('\n'),{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText
  const activeSlotKeyRef={value:null as string|null}
  const refs={includedItemSearchTypes:{value:new Set<string>()},excludedItemSearchTypes:{value:new Set<string>()},
    itemSearchStatMinimums:{value:{} as Record<string,number>},itemSearchExcludedStatKeys:{value:[] as string[]},
    searchLevelRange:{value:{min:1,max:200}},characterLevel:{value:200},searchVisibleLimit:{value:144},
    query:{value:'  pano Bouftou  '},activeSlotKey:activeSlotKeyRef,
    activeSlot:{get value(){return activeSlotKeyRef.value ? {} : null}},
    activeSlotCompatibleTypeKeys:{value:new Set([coiffe,cape,shield])},
    activeSlotTypeFilterState:{value:null}}
  const args={...refs,cycleSearchTypeFilter,matchesSearchTypeFilter,matchesSearchLevelRange,fullSearchLevelRange,GLOBAL_SEARCH_BATCH_SIZE:72,
    itemSearchTypeKey:(item:{type:string})=>item.type,itemSearchStatValue:(item:{stats:Record<string,number>},key:string)=>item.stats[key]??null,
    itemSearchActiveStatMinimums:{get value(){return Object.entries(refs.itemSearchStatMinimums.value).map(([key,min])=>({key,min}))}}}
  const api=new Function(...Object.keys(args),js+';return {'+names.join(',')+'};')(...Object.values(args))
  const item={type:coiffe,level:90,stats:{vitality:100}}
  for(const slot of [null,'head']) {
    refs.activeSlotKey.value=slot
    api.resetSearchFilters();assert.equal(api.matchesItemSearchFilters(item),true)
    refs.searchLevelRange.value={min:50,max:100}
    refs.itemSearchStatMinimums.value={vitality:90}
    refs.itemSearchExcludedStatKeys.value=['strength']
    refs.searchVisibleLimit.value=144
    api.cycleItemSearchTypeFilter(coiffe)
    assert.equal(refs.searchVisibleLimit.value,72)
    assert.deepEqual(refs.searchLevelRange.value,{min:50,max:100})
    assert.deepEqual(refs.itemSearchStatMinimums.value,{vitality:90})
    assert.deepEqual(refs.itemSearchExcludedStatKeys.value,['strength'])
    assert.equal(api.matchesItemSearchFilters(item),true)
    assert.equal(api.matchesItemSearchFilters({...item,type:cape}),false)
    assert.equal(api.matchesItemSearchFilters({...item,level:101}),false)
    assert.equal(api.matchesItemSearchFilters({...item,stats:{vitality:89}}),false)
    assert.equal(api.matchesItemSearchFilters({...item,stats:{vitality:100,strength:0}}),false)
    api.cycleItemSearchTypeFilter(shield);api.cycleItemSearchTypeFilter(shield)
    // Switching surface does not manufacture a second state or reset filters.
    refs.activeSlotKey.value=slot===null?'head':null
    assert.deepEqual([...refs.includedItemSearchTypes.value],[coiffe])
    assert.deepEqual([...refs.excludedItemSearchTypes.value],[shield])
    api.resetSearchFilters()
    assert.equal(refs.includedItemSearchTypes.value.size,0);assert.equal(refs.excludedItemSearchTypes.value.size,0)
    assert.deepEqual(refs.itemSearchStatMinimums.value,{});assert.deepEqual(refs.itemSearchExcludedStatKeys.value,[])
    assert.deepEqual(refs.searchLevelRange.value,{min:1,max:200})
    assert.equal(refs.query.value,'  pano Bouftou  ')
    assert.equal(refs.activeSlotKey.value,slot===null?'head':null)
  }
})
