import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'
import { clampSearchLevelRange, fullSearchLevelRange, matchesSearchLevelRange, stepSearchLevelRange } from '../src/compositions/searchLevelRange'

test('level range starts full, filters inclusively and clamps either bound without swapping', () => {
  assert.deepEqual(fullSearchLevelRange(200), {min:1,max:200})
  const range = {min:50,max:100}
  for (const level of [50,75,100]) assert.equal(matchesSearchLevelRange(level,range),true)
  for (const level of [0,49,101,NaN]) assert.equal(matchesSearchLevelRange(level,range),false)
  assert.deepEqual(stepSearchLevelRange(range,'min',10,200),{min:60,max:100})
  assert.deepEqual(stepSearchLevelRange(range,'min',999,200),{min:100,max:100})
  assert.deepEqual(stepSearchLevelRange(range,'min',-999,200),{min:1,max:100})
  assert.deepEqual(stepSearchLevelRange(range,'max',999,200),{min:50,max:200})
  assert.deepEqual(stepSearchLevelRange(range,'max',-999,200),{min:50,max:50})
  assert.deepEqual(stepSearchLevelRange(range,'max',NaN,200),range)
})

test('clamp alone preserves as much of the range as possible without expanding it', () => {
  assert.deepEqual(clampSearchLevelRange({min:150,max:200},120),{min:120,max:120})
  assert.deepEqual(clampSearchLevelRange({min:50,max:100},150),{min:50,max:100})
  assert.deepEqual(clampSearchLevelRange({min:1,max:100},150),{min:1,max:100})
  assert.deepEqual(clampSearchLevelRange({min:50,max:100},1),{min:1,max:1})
})

const app = readFileSync(new URL('../src/App.vue',import.meta.url),'utf8')
function actualAppHandlers() {
  const script=app.slice(app.indexOf('<script setup lang="ts">')+24,app.indexOf('</script>'))
  const ast=ts.createSourceFile('App.ts',script,ts.ScriptTarget.Latest,true)
  const names=['acceleratedWheelStep','wheelSearchLevelRange','resetSearchLevelRange','resetSearchFilters','matchesItemSearchFilters']
  const statements=ast.statements.filter(n=>ts.isFunctionDeclaration(n)&&names.includes(n.name?.text||''))
  assert.equal(statements.length,names.length)
  const watcher=ast.statements.find(n=>ts.isExpressionStatement(n)&&ts.isCallExpression(n.expression)
    &&n.expression.expression.getText(ast)==='watch'&&n.expression.arguments[0]?.getText(ast)==='characterLevel')
  assert.ok(watcher&&ts.isExpressionStatement(watcher)&&ts.isCallExpression(watcher.expression))
  const callback=watcher.expression.arguments[1]!
  const js=ts.transpileModule(statements.map(s=>s.getText(ast)).join('\n')
    +'\nconst updateRangeFromBuild = '+callback.getText(ast),{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText
  let now=1000
  const refs={searchLevelRange:{value:{min:50,max:100}},characterLevel:{value:200},searchVisibleLimit:{value:144},
    itemSearchStatMinimums:{value:{vitality:0}},itemSearchExcludedStatKeys:{value:['keyword:strength']},
    includedItemSearchTypes:{value:new Set(['equipment:chapeau'])},excludedItemSearchTypes:{value:new Set(['equipment:cape'])},
    query:{value:'  pano Bouftou  '},activeSlotKey:{value:'ring1' as string|null},build:{value:{characterLevel:200,slots:{ring1:123}}}}
  const args={...refs,performance:{now:()=>now},wheelAccelerationStates:new WeakMap(),GLOBAL_SEARCH_BATCH_SIZE:72,
    fullSearchLevelRange,clampSearchLevelRange,stepSearchLevelRange,matchesSearchLevelRange,matchesItemSearchTypes:()=>true,
    itemSearchActiveStatMinimums:{value:[]},itemSearchStatValue:()=>null}
  const api=new Function(...Object.keys(args),js+';return {'+names.join(',')+',updateRangeFromBuild};')(...Object.values(args))
  return {api,refs,time:(value:number)=>{now=value}}
}

test('actual build watcher follows a ceiling MAX only, preserves custom MAX and query in global/slot Search (A–G)', () => {
  const cases=[
    {id:'A',before:194,range:{min:140,max:194},after:200,expected:{min:140,max:200}},
    {id:'B',before:194,range:{min:140,max:180},after:200,expected:{min:140,max:180}},
    {id:'C',before:200,range:{min:150,max:200},after:120,expected:{min:120,max:120}},
    {id:'D',before:100,range:{min:50,max:100},after:150,expected:{min:50,max:150}},
    {id:'E',before:100,range:{min:50,max:90},after:150,expected:{min:50,max:90}},
    {id:'F',before:100,range:{min:50,max:90},after:150,expected:{min:1,max:150},reset:true},
  ]
  for(const slot of [null,'ring1'])for(const scenario of cases){
    const {api,refs}=actualAppHandlers()
    refs.activeSlotKey.value=slot
    refs.characterLevel.value=scenario.before
    refs.build.value.characterLevel=scenario.before
    refs.searchLevelRange.value={...scenario.range}
    if(scenario.reset){
      api.resetSearchLevelRange()
      assert.deepEqual(refs.searchLevelRange.value,{min:1,max:100})
    }
    refs.characterLevel.value=scenario.after
    refs.build.value.characterLevel=scenario.after
    const unchanged=JSON.stringify([refs.query,refs.build,refs.activeSlotKey,
      refs.itemSearchStatMinimums,refs.itemSearchExcludedStatKeys,[...refs.includedItemSearchTypes.value],[...refs.excludedItemSearchTypes.value]])
    refs.searchVisibleLimit.value=144
    api.updateRangeFromBuild(scenario.after,scenario.before)
    assert.deepEqual(refs.searchLevelRange.value,scenario.expected,`${scenario.id}/${slot||'global'}`)
    assert.equal(refs.searchVisibleLimit.value,72)
    assert.equal(JSON.stringify([refs.query,refs.build,refs.activeSlotKey,
      refs.itemSearchStatMinimums,refs.itemSearchExcludedStatKeys,[...refs.includedItemSearchTypes.value],[...refs.excludedItemSearchTypes.value]]),unchanged)
    for(const level of [scenario.expected.min,scenario.expected.max])assert.equal(api.matchesItemSearchFilters({level}),true)
    for(const level of [scenario.expected.min-1,scenario.expected.max+1])assert.equal(api.matchesItemSearchFilters({level}),false)
  }
})

test('actual range handler reuses existing wheel acceleration: cadence, direction, decay, target isolation, bounds', () => {
  const {api,refs,time}=actualAppHandlers()
  let prevented=0,stopped=0
  const target={}
  const event={deltaY:-100,currentTarget:target,preventDefault(){prevented++},stopPropagation(){stopped++}}
  const minima=[]
  for(let i=0;i<10;i++) {time(1000+i*20);api.wheelSearchLevelRange('min',event);minima.push(refs.searchLevelRange.value.min)}
  assert.deepEqual(minima,[51,52,53,54,56,58,60,62,65,68])
  time(1600);api.wheelSearchLevelRange('min',event)
  assert.equal(refs.searchLevelRange.value.min,69,'after >360ms the step returns to 1')
  time(1610);api.wheelSearchLevelRange('min',{...event,deltaY:100})
  assert.equal(refs.searchLevelRange.value.min,68,'direction reversal resets streak')
  time(1620);api.wheelSearchLevelRange('min',{...event,currentTarget:{}})
  assert.equal(refs.searchLevelRange.value.min,69,'different control resets streak')
  refs.searchLevelRange.value={min:99,max:100}
  for(let i=0;i<50;i++){time(2000+i*5);api.wheelSearchLevelRange('min',event)}
  assert.deepEqual(refs.searchLevelRange.value,{min:100,max:100})
  const consumed=prevented
  api.wheelSearchLevelRange('max',{...event,deltaY:0})
  assert.equal(prevented,consumed);assert.equal(stopped,consumed)
  assert.equal(refs.searchVisibleLimit.value,72)
  refs.searchLevelRange.value={min:1,max:199}
  api.wheelSearchLevelRange('max',event)
  assert.deepEqual(refs.searchLevelRange.value,{min:1,max:200})
})

test('actual central reset clears all filters but preserves text, build and slot; level reset only clears level', () => {
  const {api,refs}=actualAppHandlers()
  const context=JSON.stringify([refs.query,refs.build,refs.activeSlotKey])
  api.resetSearchLevelRange()
  assert.deepEqual(refs.searchLevelRange.value,{min:1,max:200})
  assert.deepEqual(refs.itemSearchStatMinimums.value,{vitality:0})
  assert.deepEqual(refs.itemSearchExcludedStatKeys.value,['keyword:strength'])
  assert.deepEqual([...refs.includedItemSearchTypes.value],['equipment:chapeau'])
  assert.deepEqual([...refs.excludedItemSearchTypes.value],['equipment:cape'])
  refs.characterLevel.value=120
  api.resetSearchFilters()
  assert.deepEqual(refs.searchLevelRange.value,{min:1,max:120})
  assert.deepEqual(refs.itemSearchStatMinimums.value,{})
  assert.deepEqual(refs.itemSearchExcludedStatKeys.value,[])
  assert.equal(refs.includedItemSearchTypes.value.size,0)
  assert.equal(refs.excludedItemSearchTypes.value.size,0)
  assert.equal(JSON.stringify([refs.query,refs.build,refs.activeSlotKey]),context)
  assert.equal(refs.searchVisibleLimit.value,72)
  for(const level of [1,120])assert.equal(api.matchesItemSearchFilters({level}),true)
  for(const level of [0,121])assert.equal(api.matchesItemSearchFilters({level}),false)
})

test('global and slot use one shared range/reset and canonical level source, not advanced filter state', () => {
  const sites=app.match(/<SearchQuickFilters[^>]+\/>/g)!
  assert.equal(sites.length,2)
  for(const site of sites){
    assert.match(site,/:level-range="searchLevelRange"/)
    assert.match(site,/@level-wheel="wheelSearchLevelRange"/)
    assert.match(site,/@reset-level="resetSearchLevelRange"/)
    assert.match(site,/@reset-filters="resetSearchFilters"/)
  }
  assert.match(app,/const characterLevel = computed\(\(\) => Math.max\(1, Math.min\(200, Number\(build.value.characterLevel \|\| 200\)\)\)\)/)
  assert.match(app,/watch\(characterLevel, \(level, previousLevel\) => \{/)
  assert.doesNotMatch(app,/const previous(?:Build|Character)?Level\s*=\s*ref/)
  assert.match(app,/buildWorkspaceHydrated = true[\s\S]*?resetSearchLevelRange\(\)/)
  assert.match(app,/matchesSearchLevelRange\(Number\(item.level \|\| 0\), searchLevelRange.value\)/)
  const control=readFileSync(new URL('../src/components/SearchLevelRangeControl.vue',import.meta.url),'utf8')
  assert.equal((control.match(/<DcCompactControl/g)||[]).length,1)
  assert.match(control,/:aria-label="accessibleName" :data-app-tooltip="accessibleName"/)
  assert.doesNotMatch(control,/background:|border:|outline:|border-radius:|aria-pressed|136px|setTimeout/)
  const tooltip=readFileSync(new URL('../src/adapters/ui/simpleTooltipGeometry.ts',import.meta.url),'utf8')
  for(const name of ['search-level-range','search-reset-filters'])assert.ok(tooltip.includes(`.search-choice-workspace .${name}`))
})
