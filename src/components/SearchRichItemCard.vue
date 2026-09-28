<script setup lang="ts">
import { DcColoredFrost } from '@dofus-companion/ui'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch, type CSSProperties } from 'vue'
import type { SearchRichChoice } from '../compositions/searchRichChoice'
import { searchCompactConditions, searchCompactGrid, searchCompactInformation, searchCompactSpecialEffects } from '../compositions/searchCompactCard'
import ItemSpellModifierRows from './ItemSpellModifierRows.vue'

const props = defineProps<{ choice: SearchRichChoice }>()
const emit = defineEmits<{ equip: [event: MouseEvent]; openSet: [setId: number] }>()
const compactInformation = computed(() => searchCompactInformation(props.choice.information))
const compactSpecialEffects = computed(() => searchCompactSpecialEffects(props.choice.specialEffects))
const conditionSummary = computed(() => searchCompactConditions(props.choice))
const infoGrid = ref<HTMLElement | null>(null)
const infoGridStyle = shallowRef<CSSProperties>({})
let observer: ResizeObserver | undefined
let frame = 0

function scheduleGridMeasurement() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    const grid = infoGrid.value
    if (!grid?.parentElement) return
    // Read projected geometry first. All present cells have the same fixed
    // width; no text-dependent tracks and no reserved slot for an absent field.
    const style = getComputedStyle(grid)
    const layout = searchCompactGrid(
      grid.parentElement.getBoundingClientRect().width,
      parseFloat(style.getPropertyValue('--bp-geo-weapon-info-block')),
      parseFloat(style.getPropertyValue('--dc-data-icon-track-size-dense')),
      parseFloat(style.columnGap), compactInformation.value.length,
    )
    // Compute integer tracks/gutters, then one idempotent style write.
    const next: CSSProperties = {
      gridTemplateColumns: layout.tracks.map(width => `${width}px`).join(' '),
      marginInlineStart: `${layout.leading}px`,
      '--sc2-icon-leading': `${layout.iconLeading}px`,
    }
    if (JSON.stringify(next) !== JSON.stringify(infoGridStyle.value)) infoGridStyle.value = next
  })
}

watch(infoGrid, (grid) => {
  observer?.disconnect()
  if (!grid?.parentElement) return
  observer = new ResizeObserver(scheduleGridMeasurement)
  observer.observe(grid.parentElement)
  scheduleGridMeasurement()
}, { flush: 'post' })
watch(() => props.choice.information, scheduleGridMeasurement, { flush: 'post' })
onMounted(() => { void document.fonts.ready.then(() => { if (infoGrid.value) scheduleGridMeasurement() }) })
onBeforeUnmount(() => { observer?.disconnect(); cancelAnimationFrame(frame) })
</script>

<template>
  <article class="search-rich-card" :data-search-item-id="choice.id">
    <!-- The real action owns the full surface and native pressed/focus.
         Content and the set command are siblings, never nested controls. -->
    <DcColoredFrost
      as="button" type="button" pressable class="search-rich-card__equip"
      :profile="choice.profile" :accent-level="choice.accentLevel"
      :data-set-id="choice.setId"
      :aria-labelledby="`search-choice-name-${choice.id}`"
      :aria-describedby="`search-choice-meta-${choice.id}`"
      @click="emit('equip', $event)"
    />
    <div class="search-rich-card__content">
      <header class="search-rich-card__identity">
        <img v-if="choice.image" :src="choice.image" alt="" class="search-rich-card__image">
        <span v-else class="search-rich-card__initial" aria-hidden="true">{{ choice.name.slice(0, 1) }}</span>
        <h3 :id="`search-choice-name-${choice.id}`">{{ choice.name }}</h3>
        <div :id="`search-choice-meta-${choice.id}`" class="search-rich-card__meta">
          <span :class="{ 'search-rich-card__danger': choice.tooHigh }">Niveau {{ choice.level || '?' }}</span> · <span>{{ choice.type }}</span>
          <span v-if="choice.tooHigh" class="search-rich-card__sr-only">Niveau supérieur à celui du personnage ; équipement autorisé.</span>
        </div>
        <button v-if="choice.setId && choice.setName" type="button" class="search-rich-card__set dc-inline-action"
          @click.stop="emit('openSet', choice.setId)"
        >{{ choice.setName }}</button>
      </header>
      <section v-if="compactInformation.length" class="search-rich-card__section" aria-label="Paramètres d’arme">
        <div ref="infoGrid" class="search-rich-card__weapon-info-grid" :style="infoGridStyle">
          <div v-for="info in compactInformation" :key="info.id" class="search-rich-card__information"
            :data-info-id="info.id" :data-info-column="info.column"
            :title="info.accessibleText" :aria-label="info.accessibleText" role="group"
          @click.stop="emit('equip', $event)"
          >
            <img v-if="info.icon" :src="info.icon" alt="">
            <strong aria-hidden="true">{{ info.value }}</strong>
          </div>
        </div>
      </section>
      <section v-if="choice.weaponEffects.length" class="search-rich-card__section" aria-label="Dégâts et effets d’arme">
        <div class="search-rich-card__section-content">
          <div v-for="effect in choice.weaponEffects" :key="effect.id" class="search-rich-card__effect" :class="{ 'search-rich-card__negative': effect.negative, 'search-rich-card__weapon-standard': effect.standard }">
            <img v-if="effect.icon" :src="effect.icon" alt="">
            <span v-else class="search-rich-card__bullet" aria-hidden="true">•</span>
            <span><span v-if="effect.accessibleText" class="search-rich-card__sr-only">{{ effect.accessibleText }}</span><span :aria-hidden="effect.accessibleText ? true : undefined"><strong v-if="effect.value" :class="{ 'dc-dense-data-value': effect.standard }">{{ effect.value }}</strong>{{ effect.value ? ' ' : '' }}<span :class="{ 'dc-dense-data-label': effect.standard }">{{ effect.label }}</span></span></span>
          </div>
        </div>
      </section>
      <section v-if="choice.effects.length" class="search-rich-card__section search-rich-card__stats" aria-label="Effets">
        <div class="search-rich-card__section-content search-rich-card__stat-rows">
          <div v-for="effect in choice.effects" :key="effect.id" class="search-rich-card__effect search-rich-card__stat" :data-stat-kind="effect.kind" :class="{ 'search-rich-card__negative': effect.kind !== 'S1' && effect.negative, 'search-rich-card__stat--description': !effect.value }">
            <img v-if="effect.icon" :src="effect.icon" alt="">
            <span v-else class="search-rich-card__bullet" aria-hidden="true">•</span>
            <strong v-if="effect.value" class="search-rich-card__stat-value" :class="{ 'dc-dense-data-value': effect.kind === 'S1', 'search-rich-card__negative': effect.kind === 'S1' && effect.negative }">{{ effect.value }}</strong>
            <span class="search-rich-card__stat-label" :class="{ 'dc-dense-data-label': effect.kind === 'S1' }">{{ effect.label }}</span>
          </div>
        </div>
      </section>
      <section v-if="choice.spellModifiers?.length" class="search-rich-card__section" aria-label="Modificateurs de sorts">
        <div class="search-rich-card__section-content">
          <ItemSpellModifierRows :modifiers="choice.spellModifiers" @click.stop="emit('equip', $event)" />
        </div>
      </section>
      <section v-if="compactSpecialEffects.length" class="search-rich-card__section" aria-label="Effets spéciaux">
        <div class="search-rich-card__section-content">
          <!-- Named ItemSpecialEffect uses the existing game spell asset.
               Title 724 is omitted by the compact projection, not from data. -->
          <template v-for="special in compactSpecialEffects" :key="special.id">
            <p v-if="special.name !== undefined" class="search-rich-card__special-name">
              <img v-if="special.icon" :src="special.icon" alt="" aria-hidden="true">
              <span>{{ special.name }}</span>
            </p>
            <p v-else>{{ special.description }}</p>
          </template>
        </div>
      </section>
      <section v-if="conditionSummary" class="search-rich-card__section search-rich-card__conditions" :aria-label="conditionSummary.accessibleText">
        <div class="search-rich-card__condition-signal" role="img" :aria-label="conditionSummary.accessibleText">
          <q-icon name="error_outline" class="search-rich-card__danger" aria-hidden="true" />
          <template v-for="failure in conditionSummary.failures" :key="failure.code">
            <img v-if="failure.icon" :src="failure.icon" alt="" aria-hidden="true">
          </template>
        </div>
      </section>
    </div>
  </article>
</template>

<style scoped>
/* Human-specified class-modifier experiment inherits SC1's physical size.
   Data weight/line-box/pigments remain owned by the shared row. */
.search-rich-card :deep(.item-spell-modifier.item-spell-modifier--resolved) {
  font-size: var(--dc-type-body-size);
}

/* B5-SC1 — human-authorized, reversible Search-only visual experiment.
   Card data uses the already projected physical 12px size and Data 18px
   line-box, with real Bold700. This is NOT a new DS role or a COVERED claim.
   Human-validated local compact choice; removal returns to canonical B5.
   No heading, description, pigment, icon, track or spacing override. */
.search-rich-card .search-rich-card__information,
.search-rich-card .search-rich-card__information strong,
.search-rich-card .search-rich-card__weapon-standard,
.search-rich-card .search-rich-card__weapon-standard .dc-dense-data-value,
.search-rich-card .search-rich-card__weapon-standard .dc-dense-data-label,
.search-rich-card .search-rich-card__stat[data-stat-kind='S1'] > .dc-dense-data-value,
.search-rich-card .search-rich-card__stat[data-stat-kind='S1'] > .dc-dense-data-label,
.search-rich-card .search-rich-card__special-name {
  font-size: var(--dc-type-body-size);
  font-weight: 700;
  line-height: var(--dc-type-data-line-box);
}

/* SC2 local anatomy, human-validated and still NON COVERED. No change to B5/SC1 roles,
   existing stat/weapon rows, materials or the inline action contract. */
.search-rich-card .search-rich-card__identity {
  text-align: center;
}
.search-rich-card .search-rich-card__identity > img,
.search-rich-card .search-rich-card__identity > .search-rich-card__initial,
.search-rich-card .search-rich-card__set {
  justify-self: center;
}
.search-rich-card .search-rich-card__meta {
  display: block;
}
.search-rich-card__identity + .search-rich-card__section,
.search-rich-card__section + .search-rich-card__section {
  border-top: var(--dc-material-border-width) solid var(--dc-gray-040-235);
  padding-top: var(--dc-space-content);
}
.search-rich-card__weapon-info-grid {
  display: grid;
  grid-auto-columns: var(--bp-geo-weapon-info-block);
  grid-template-rows: var(--dc-data-icon-track-size-dense) var(--dc-type-data-line-box);
  column-gap: var(--dc-space-content);
  row-gap: var(--dc-dense-row-gap);
  width: max-content;
}
.search-rich-card__weapon-info-grid > .search-rich-card__information {
  display: grid;
  grid-template-rows: subgrid;
  grid-row: 1 / span 2;
  /* Opt in only these existing tooltip targets. The card's primary equip
     action remains beneath the content layer and is forwarded on click. */
  pointer-events: auto;
  cursor: pointer;
}
.search-rich-card__information > img {
  grid-row: 1;
  /* SC2.4: the icon and its row share the canonical dense icon metric.
     The value line-box and the inter-row gap remain independent roles. */
  width: var(--dc-data-icon-track-size-dense);
  height: var(--dc-data-icon-track-size-dense);
  margin-inline-start: var(--sc2-icon-leading, 0px);
  object-fit: contain;
}
.search-rich-card__information > strong {
  grid-row: 2;
  text-align: center;
  white-space: nowrap;
}
.search-rich-card__special-name {
  display: grid;
  grid-template-columns: var(--dc-data-icon-track-size-dense) minmax(0, 1fr);
  align-items: start;
  column-gap: var(--dc-dense-inline-gap);
}
.search-rich-card__condition-signal {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--dc-dense-inline-gap);
}
.search-rich-card__special-name > img,
.search-rich-card__condition-signal > .q-icon,
.search-rich-card__condition-signal > img {
  width: var(--dc-data-icon-track-size-dense);
  height: var(--dc-data-icon-track-size-dense);
  font-size: var(--dc-data-icon-track-size-dense);
  flex: 0 0 auto;
  object-fit: contain;
}
</style>
