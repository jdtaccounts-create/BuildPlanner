import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'
import { UI_CATALOG_BY_ID } from '../packages/dofus-companion-ui/src/catalog/registry'

const root = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(root, path), 'utf8')

test('DcMenuAction is the single compact, non-descriptive action line contract', () => {
  const primitive = read('packages/dofus-companion-ui/src/primitives/DcMenuAction.vue')
  const material = read('packages/dofus-companion-ui/src/materials/frost.css')
  const tokens = read('packages/dofus-companion-ui/src/tokens/theme.css')
  const entry = UI_CATALOG_BY_ID.get('menu-action')

  assert.equal(entry?.status, 'stable')
  assert.deepEqual(entry?.variants, ['compact', 'compact-destructive'])
  assert.match(primitive, /label: string/)
  assert.match(primitive, /icon\?: string/)
  assert.match(primitive, /destructive\?: boolean/)
  assert.match(material, /\.dc-menu-action \{[\s\S]*?height: 34px;[\s\S]*?border-radius: var\(--dc-radius-action\);[\s\S]*?box-shadow: none;[\s\S]*?font: var\(--dc-type-content\);/)
  assert.match(material, /\.dc-menu-action:not\(:disabled\):hover,[\s\S]*?background-color: var\(--dc-frost-selected-base\);/)
  assert.match(material, /\.dc-menu-action--destructive \{\s+color: var\(--dc-danger\);/)
  assert.match(material, /\.dc-menu-action:disabled \{[\s\S]*?opacity: var\(--dc-disabled-opacity\) !important;[\s\S]*?pointer-events: none;/)
  assert.match(material, /transition-property: background-color, border-color, color, opacity;/)
  assert.match(tokens, /--dc-menu-action-padding-inline: 8px;/)
  assert.match(tokens, /--dc-menu-action-transition-duration: 160ms;/)
  assert.match(tokens, /--dc-menu-action-transition-easing: ease;/)
  assert.doesNotMatch(primitive, /description|small|tooltip/i)
})

test('the three comparable menus use DcMenuAction and no longer render descriptive legacy content', () => {
  const app = read('src/App.vue')
  const styles = read('src/style.css')

  for (const label of ['Mettre tous les parchemins à 0', 'Mettre tous les parchemins à 100', 'Annuler les changements', 'Équipements', 'Caractéristiques', 'Forgemagie', 'Tout effacer', 'Exporter', 'Renommer', 'Dupliquer', 'Supprimer']) {
    assert.match(app, new RegExp(`<DcMenuAction[^>]+(?:label=\\"${label}\\"|:label=\\"action\\.label\\")`))
  }
  for (const description of ['Restaure la dernière sauvegarde', 'Retire les items équipés', 'Réinitialise points et parchos', 'Copie le code de partage', 'Modifie le nom du build', 'Crée une copie indépendante', 'Retire ce build']) assert.doesNotMatch(app, new RegExp(description))
  assert.doesNotMatch(styles, /\.clear-build-menu-option|\.allocation-quick-action(?!s-trigger)|\.allocation-quick-actions-menu/)
})
