<script setup lang="ts">
import { DcColoredFrost } from '@dofus-companion/ui'
import type { SearchRichChoice } from '../compositions/searchRichChoice'

defineProps<{ choice: SearchRichChoice }>()
const emit = defineEmits<{ equip: []; openSet: [setId: number] }>()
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
      @click="emit('equip')"
    />
    <div class="search-rich-card__content">
      <header class="search-rich-card__identity">
        <div class="search-rich-card__representation">
          <img v-if="choice.image" :src="choice.image" alt="" class="search-rich-card__image">
          <span v-else class="search-rich-card__initial" aria-hidden="true">{{ choice.name.slice(0, 1) }}</span>
          <div :id="`search-choice-meta-${choice.id}`" class="search-rich-card__meta">
            <span :class="{ 'search-rich-card__danger': choice.tooHigh }">Niveau {{ choice.level || '?' }}</span>
            <span>{{ choice.type }}</span>
            <span v-if="choice.tooHigh" class="search-rich-card__sr-only">Niveau supérieur à celui du personnage ; équipement autorisé.</span>
          </div>
        </div>
        <h3 :id="`search-choice-name-${choice.id}`">{{ choice.name }}</h3>
        <button v-if="choice.setId && choice.setName" type="button" class="search-rich-card__set dc-inline-action"
          @click.stop="emit('openSet', choice.setId)"
        >{{ choice.setName }}</button>
      </header>
      <section v-if="choice.information.length" class="search-rich-card__section" aria-label="Paramètres d’arme">
        <h4>Informations</h4>
        <div class="search-rich-card__section-content">
          <div v-for="info in choice.information" :key="info.id" class="search-rich-card__information">
            <span v-if="info.label">{{ info.label }} : </span><strong>{{ info.value }}</strong>
          </div>
        </div>
      </section>
      <section v-if="choice.weaponEffects.length" class="search-rich-card__section" aria-label="Dégâts et effets d’arme">
        <h4>Dégâts et effets d’arme</h4>
        <div class="search-rich-card__section-content">
          <div v-for="effect in choice.weaponEffects" :key="effect.id" class="search-rich-card__effect" :class="{ 'search-rich-card__negative': effect.negative, 'search-rich-card__weapon-standard': effect.standard }">
            <img v-if="effect.icon" :src="effect.icon" alt="">
            <span v-else class="search-rich-card__bullet" aria-hidden="true">•</span>
            <span><span v-if="effect.accessibleText" class="search-rich-card__sr-only">{{ effect.accessibleText }}</span><span :aria-hidden="effect.accessibleText ? true : undefined"><strong v-if="effect.value" :class="{ 'dc-dense-data-value': effect.standard }">{{ effect.value }}</strong>{{ effect.value ? ' ' : '' }}<span :class="{ 'dc-dense-data-label': effect.standard }">{{ effect.label }}</span></span></span>
          </div>
        </div>
      </section>
      <section v-if="choice.effects.length" class="search-rich-card__section search-rich-card__stats" aria-label="Effets">
        <h4>Effets</h4>
        <div class="search-rich-card__section-content search-rich-card__stat-rows">
          <div v-for="effect in choice.effects" :key="effect.id" class="search-rich-card__effect search-rich-card__stat" :data-stat-kind="effect.kind" :class="{ 'search-rich-card__negative': effect.kind !== 'S1' && effect.negative, 'search-rich-card__stat--description': !effect.value }">
            <img v-if="effect.icon" :src="effect.icon" alt="">
            <span v-else class="search-rich-card__bullet" aria-hidden="true">•</span>
            <strong v-if="effect.value" class="search-rich-card__stat-value" :class="{ 'dc-dense-data-value': effect.kind === 'S1', 'search-rich-card__negative': effect.kind === 'S1' && effect.negative }">{{ effect.value }}</strong>
            <span class="search-rich-card__stat-label" :class="{ 'dc-dense-data-label': effect.kind === 'S1' }">{{ effect.label }}</span>
          </div>
        </div>
      </section>
      <section v-if="choice.specialEffects.length" class="search-rich-card__section" aria-label="Effets spéciaux">
        <h4>Effets spéciaux</h4>
        <div class="search-rich-card__section-content">
          <p v-for="special in choice.specialEffects" :key="special.id">{{ special.description }}</p>
        </div>
      </section>
      <section v-if="choice.conditionExpression" class="search-rich-card__section search-rich-card__conditions" aria-label="Conditions">
        <h4>Conditions</h4>
        <div class="search-rich-card__section-content">
          <template v-for="condition in choice.conditions" :key="condition.id">
            <div class="search-rich-card__effect" :class="{ 'search-rich-card__danger': !condition.satisfied }">
              <img v-if="condition.icon" :src="condition.icon" alt="">
              <span v-else class="search-rich-card__bullet" aria-hidden="true">•</span>
              <span>{{ condition.label }} {{ condition.operator }} <strong>{{ condition.expected }}</strong> ({{ condition.actual }})</span>
            </div>
            <span v-if="condition.joiner">{{ condition.joiner }}</span>
          </template>
          <p v-if="choice.showConditionExpression || !choice.conditions.length">Expression : {{ choice.conditionExpression }}</p>
        </div>
      </section>
    </div>
  </article>
</template>
