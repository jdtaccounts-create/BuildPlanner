import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'

const root = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(root, path), 'utf8')

test('the three comparable menus use DcMenuAction and no longer render descriptive legacy content', () => {
  const app = read('src/App.vue')
  const styles = read('src/style.css')

  for (const label of ['Mettre tous les parchemins à 0', 'Mettre tous les parchemins à 100', 'Annuler les changements', 'Équipements', 'Caractéristiques', 'Forgemagie', 'Tout effacer', 'Exporter', 'Renommer', 'Dupliquer', 'Supprimer']) {
    assert.match(app, new RegExp(`<DcMenuAction[^>]+(?:label=\\"${label}\\"|:label=\\"action\\.label\\")`))
  }
  for (const description of ['Restaure la dernière sauvegarde', 'Retire les items équipés', 'Réinitialise points et parchos', 'Copie le code de partage', 'Modifie le nom du build', 'Crée une copie indépendante', 'Retire ce build']) assert.doesNotMatch(app, new RegExp(description))
  assert.doesNotMatch(styles, /\.clear-build-menu-option|\.allocation-quick-action(?!s-trigger)|\.allocation-quick-actions-menu/)
})
