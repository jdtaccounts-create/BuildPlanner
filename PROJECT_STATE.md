# État actif — BuildPlanner

> **Mis à jour :** 2 septembre 2026. Ce fichier est le bâton de relais : il décrit
> l'état actif, pas l'historique détaillé ni le contrat de design.

## Reprise immédiate

- **Phase produit :** Phase 1 — conformité frontend BuildPlanner.
- **Dernier jalon certifié :** les sept compositions Frost latérales et le
  dialogue Conditions disposent de preuves BuildPlanner actuelles ; voir
  [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md).
- **Chantier ouvert :** Bonus Pano. L'audit du 30 août est complet sur son
  périmètre déterministe, mais la composition reste non promue.
- **Prochain jalon :** D4 Bonus Pano — largeur / wrap. D3 est fermé : ligne
  `icône → valeur → libellé` dense/capacity-4 (18 / 30 px), baseline
  titre/compteur, gaps fonctionnels 8 px, padding carte 8 px, grille des
  pièces 4 colonnes/gap 8 px, absence de séparateur pièces→effets et rythme
  dense `--dc-dense-stat-row-gap`. D3.7a est validé ; D3.7b (géométrie
  coque→représentation) est explicitement transféré à D4. D5 accès vertical
  reste ensuite à décider.

## Bloqueurs et décisions humaines

- Bonus Pano : D1 surface/états, D2 typographie/signes et D3 sont fermés après
  validation humaine Tauri. D3.7a conserve les mini-cases `DcColoredFrost`
  compactes, équipées `set-dominant` / `asserted`, et l'atténuation générique
  non équipée ; D3.7b est différé à D4 largeur/wrap. D5 accès vertical reste à
  décider. La composition reste non promue et non COVERED.
- Le garde-fou DEV Bonus Pano est conditionnel et désactivé par défaut ; il
  suspend Sync et l’updater pendant un comparatif sans modifier la résolution
  Git canonique du package UI.
- Ne pas commencer les minima natifs de fenêtre avant les décisions Bonus Pano.

## Lire pour ce chantier

1. [AGENTS.md](AGENTS.md), puis `npm run agent:startup`.
2. Ce fichier et [BUILDPLANNER_PRODUCT_ROADMAP.md](BUILDPLANNER_PRODUCT_ROADMAP.md).
3. Les documents UI communs dans l'ordre imposé par `AGENTS.md`.
4. [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md).
5. [BONUS_PANO_AUDIT_2026-08-30.md](research/frontend-audit/BONUS_PANO_AUDIT_2026-08-30.md), puis le code et les tests qu'il cite.

## Frontières à ne pas franchir

- Le package commun est consommé via `@dofus-companion/ui` ; `package.json` et
  `package-lock.json` sont l'autorité de sa version et de son SHA.
- Sync, QuestPlanner, le renderer et le Launcher sont hors périmètre de Bonus
  Pano et de la reprise frontend courante.
- Une valeur historique, une baseline ou un précédent rendu n'est pas une
  autorisation de créer un token, une variante ou une promotion COVERED.

Quand ce point de reprise change, mettre à jour ce fichier dans la même passe
que le statut spécialisé, les validations et le commit correspondant.
