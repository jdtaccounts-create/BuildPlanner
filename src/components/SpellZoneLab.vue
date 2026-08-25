<script setup lang="ts">
import { computed, ref } from 'vue'
import SpellZone from 'spellzone/src/index.mjs'
import MapTools from 'spellzone/src/MapTools.mjs'

type Coordinate = { x: number; y: number }

const source: Coordinate = { x: 10, y: 0 }
const target = ref<Coordinate>({ x: 10, y: -4 })
const selectedZone = ref('C2')
const maximumRange = 6

const zones = [
  { code: 'P', label: 'Monocible', hint: 'Une seule cellule' },
  { code: 'C2', label: 'Cercle 2', hint: 'Losange de rayon 2' },
  { code: 'G1', label: 'Carré 1', hint: 'Carré 3 × 3' },
  { code: 'L4', label: 'Ligne 4', hint: 'Dans l’axe du lancer' },
  { code: 'T2', label: 'Bâton 2', hint: 'Ligne perpendiculaire' },
  { code: 'V3', label: 'Cône 3', hint: 'Cône orienté' },
  { code: 'B2', label: 'Boomerang 2', hint: 'Zone en boomerang' },
  { code: 'R1,3', label: 'Rectangle', hint: 'Rectangle orienté' },
]

const selectedZoneInfo = computed(() => zones.find((zone) => zone.code === selectedZone.value) || zones[0])
const sourceCell = computed(() => MapTools.getCellIdByCoord(source.x, source.y))
const targetCell = computed(() => MapTools.getCellIdByCoord(target.value.x, target.value.y))
const affectedCells = computed(() => {
  const zone = SpellZone.fromRawZone(selectedZone.value)
  return new Set<number>(zone.getCells(targetCell.value, sourceCell.value))
})

const gridCells = computed(() => {
  const cells: Array<{ id: number; coordinate: Coordinate; distance: number; valid: boolean }> = []
  for (let row = -7; row <= 7; row += 1) {
    for (let column = -7; column <= 7; column += 1) {
      const coordinate = { x: source.x + column, y: source.y + row }
      const valid = MapTools.isValidCoord(coordinate.x, coordinate.y)
      const id = valid ? MapTools.getCellIdByCoord(coordinate.x, coordinate.y) : -1
      cells.push({ id, coordinate, distance: valid ? MapTools.getDistance(sourceCell.value, id) : -1, valid })
    }
  }
  return cells
})

function isSource(cell: { coordinate: Coordinate }): boolean {
  return cell.coordinate.x === source.x && cell.coordinate.y === source.y
}

function isTarget(cell: { coordinate: Coordinate }): boolean {
  return cell.coordinate.x === target.value.x && cell.coordinate.y === target.value.y
}

function selectTarget(cell: { coordinate: Coordinate; distance: number; valid: boolean }): void {
  if (!cell.valid || cell.distance < 1 || cell.distance > maximumRange) return
  target.value = { ...cell.coordinate }
}
</script>

<template>
  <main class="spellzone-lab">
    <section class="spellzone-lab-card">
      <header class="spellzone-lab-header">
        <div>
          <span>LABORATOIRE</span>
          <h1>Portée et zones d’effet</h1>
          <p>Les cellules orange sont calculées par SpellZone depuis la cellule ciblée.</p>
        </div>
        <a href="/" class="spellzone-lab-close" aria-label="Retour à BuildPlanner">×</a>
      </header>

      <div class="spellzone-lab-content">
        <section class="spellzone-lab-controls" aria-label="Choix de zone">
          <button
            v-for="zone in zones"
            :key="zone.code"
            type="button"
            :class="{ active: selectedZone === zone.code }"
            @click="selectedZone = zone.code"
          >
            <strong>{{ zone.label }}</strong>
            <small>{{ zone.hint }}</small>
          </button>
        </section>

        <section class="spellzone-lab-preview">
          <div class="spellzone-lab-caption">
            <strong>{{ selectedZoneInfo.label }}</strong>
            <span>Portée de test: 1 à {{ maximumRange }}</span>
          </div>
          <div class="spellzone-grid" aria-label="Grille de portée">
            <button
              v-for="cell in gridCells"
              :key="`${cell.coordinate.x}:${cell.coordinate.y}`"
              class="spellzone-cell"
              :class="{
                invalid: !cell.valid,
                reachable: cell.distance >= 1 && cell.distance <= maximumRange,
                caster: isSource(cell),
                target: isTarget(cell),
                affected: affectedCells.has(cell.id),
              }"
              :disabled="!cell.valid || cell.distance < 1 || cell.distance > maximumRange"
              :title="cell.valid ? `Cellule ${cell.coordinate.x}, ${cell.coordinate.y}` : ''"
              @click="selectTarget(cell)"
            >
              <span v-if="isSource(cell)">L</span>
              <span v-else-if="isTarget(cell)">C</span>
            </button>
          </div>
          <div class="spellzone-lab-legend">
            <span><i class="caster"></i>Lanceur</span>
            <span><i class="reachable"></i>Portée</span>
            <span><i class="target"></i>Cible</span>
            <span><i class="affected"></i>Zone touchée</span>
          </div>
          <p class="spellzone-lab-help">Clique sur une cellule bleue pour déplacer la cible.</p>
        </section>
      </div>
    </section>
  </main>
</template>

<style scoped>
.spellzone-lab {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 28px;
  background:
    radial-gradient(circle at 50% 15%, color-mix(in srgb, var(--accent) 16%, transparent), transparent 42%),
    var(--app-bg);
}

.spellzone-lab-card {
  width: min(980px, 100%);
  overflow: hidden;
  border: 1px solid var(--stroke-strong);
  border-radius: var(--radius-lg);
  background: color-mix(in srgb, var(--panel) 96%, transparent);
  box-shadow: var(--shadow-strong);
}

.spellzone-lab-header {
  min-height: 112px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--stroke);
}

.spellzone-lab-header span {
  color: var(--accent);
  font-size: 11px;
  font-weight: 950;
  letter-spacing: .06em;
}

.spellzone-lab-header h1,
.spellzone-lab-header p {
  margin: 0;
}

.spellzone-lab-header h1 {
  margin-top: 5px;
  color: var(--text);
  font: 900 25px/1.1 var(--font-display);
}

.spellzone-lab-header p {
  margin-top: 7px;
  color: var(--muted);
  font-size: 13px;
  font-weight: 700;
}

.spellzone-lab-close {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  border: 1px solid var(--stroke-strong);
  border-radius: 10px;
  color: var(--text);
  background: var(--button);
  font: 700 30px/1 var(--font-display);
  text-decoration: none;
}

.spellzone-lab-content {
  display: grid;
  grid-template-columns: 215px minmax(0, 1fr);
  gap: 22px;
  padding: 22px;
}

.spellzone-lab-controls {
  display: grid;
  align-content: start;
  gap: 7px;
}

.spellzone-lab-controls button {
  min-height: 52px;
  display: grid;
  gap: 3px;
  padding: 8px 11px;
  border: 1px solid var(--stroke);
  border-radius: var(--radius-sm);
  color: var(--text);
  background: var(--item);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.spellzone-lab-controls button:hover,
.spellzone-lab-controls button.active {
  border-color: color-mix(in srgb, var(--accent) 70%, var(--stroke));
  background: color-mix(in srgb, var(--accent) 12%, var(--item));
}

.spellzone-lab-controls strong { font-size: 14px; }
.spellzone-lab-controls small { color: var(--muted); font-weight: 700; }

.spellzone-lab-preview {
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--stroke);
  border-radius: var(--radius-md);
  background: var(--item);
}

.spellzone-lab-caption {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  color: var(--text);
}

.spellzone-lab-caption strong { font-size: 16px; }
.spellzone-lab-caption span { color: var(--muted); font-size: 12px; font-weight: 800; }

.spellzone-grid {
  width: min(100%, 570px);
  aspect-ratio: 1;
  display: grid;
  grid-template-columns: repeat(15, minmax(0, 1fr));
  gap: 3px;
  margin: 0 auto;
  padding: 8px;
  border: 1px solid color-mix(in srgb, var(--stroke) 72%, transparent);
  border-radius: var(--radius-sm);
  background: color-mix(in srgb, var(--panel-soft) 70%, transparent);
}

.spellzone-cell {
  min-width: 0;
  min-height: 0;
  display: grid;
  place-items: center;
  border: 1px solid color-mix(in srgb, var(--stroke) 72%, transparent);
  border-radius: 4px;
  color: var(--text);
  background: color-mix(in srgb, var(--panel) 78%, transparent);
  font: 900 10px/1 var(--font-display);
}

.spellzone-cell.invalid { visibility: hidden; }
.spellzone-cell.reachable { background: color-mix(in srgb, var(--accent) 18%, var(--item)); cursor: pointer; }
.spellzone-cell.reachable:hover { border-color: var(--accent); transform: scale(1.06); }
.spellzone-cell.affected { border-color: #f6a24b; background: color-mix(in srgb, #f6a24b 50%, var(--item)); }
.spellzone-cell.target { border-color: #f4df75; background: color-mix(in srgb, #f4df75 62%, var(--item)); }
.spellzone-cell.caster { border-color: #8ce76a; background: color-mix(in srgb, #8ce76a 56%, var(--item)); }

.spellzone-lab-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 14px;
  margin-top: 14px;
  color: var(--muted);
  font-size: 12px;
  font-weight: 800;
}

.spellzone-lab-legend span { display: inline-flex; align-items: center; gap: 5px; }
.spellzone-lab-legend i { width: 11px; height: 11px; border: 1px solid var(--stroke); border-radius: 3px; }
.spellzone-lab-legend i.caster { background: #8ce76a; }
.spellzone-lab-legend i.reachable { background: var(--accent); }
.spellzone-lab-legend i.target { background: #f4df75; }
.spellzone-lab-legend i.affected { background: #f6a24b; }
.spellzone-lab-help { margin: 10px 0 0; color: var(--muted); font-size: 12px; font-weight: 700; text-align: center; }

@media (max-width: 720px) {
  .spellzone-lab { padding: 12px; }
  .spellzone-lab-content { grid-template-columns: minmax(0, 1fr); padding: 14px; }
  .spellzone-lab-controls { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .spellzone-lab-header { padding: 16px; }
  .spellzone-lab-header h1 { font-size: 21px; }
}
</style>
