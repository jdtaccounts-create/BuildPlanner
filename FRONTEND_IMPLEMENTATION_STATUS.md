# État d'implémentation frontend — BuildPlanner

> **Autorité :** statut des occurrences et compositions de BuildPlanner. Le
> statut du package commun `STABLE` reste exclusivement dans DofusCompanionUI ;
> son `IMPLEMENTATION_STATUS.md` ne contient ni notre roadmap ni nos COVERED.

## Preuves communes à toute occurrence déclarée

- Le registre BuildPlanner est `BUILDPLANNER_COVERED_CONTRACTS` dans
  [src/adapters/ui/coveredContracts.ts](src/adapters/ui/coveredContracts.ts).
- [tests/ui-runtime-certification.test.ts](tests/ui-runtime-certification.test.ts)
  vérifie que chaque marqueur enregistré est présent dans le code et cible un
  contrat package certifié.
- `npm run ui:validate:strict` protège les overrides matériels des occurrences
  COVERED ; `npm run ui:boundaries` vérifie la frontière des imports publics.
- Une preuve machine ne remplace pas une validation humaine de rendu lorsqu'une
  décision perceptuelle nouvelle est nécessaire.

## Compositions certifiées dans l'application

| Composition BuildPlanner | Statut actuel | Preuves BuildPlanner |
| --- | --- | --- |
| Stats principales et secondaires | COMPOSITION COVERED | DOM réel `icône → valeur → libellé` via `dense-stat-line` dense/capacity-5, certifié avec le package Git UI `d3be9e1`. `overview-frost-panels`, `four-dense-stat-readouts`, `dense-data-panels-contract.test.ts` |
| Allocation | COMPOSITION COVERED | Seul le premier triplet consomme `dense-stat-line` roomy/capacity-5, validé humainement ; bonus équipement, Base et Parcho restent inchangés. `characteristic-allocation-*`, `compact-control-contract.test.ts`, `field-contract.test.ts` |
| Tags actifs | COMPOSITION COVERED | `active-build-tags-*`, `compact-control-contract.test.ts` |
| Dommages et résistances | COMPOSITION COVERED | DOM réel `icône → valeur → libellé` via `dense-stat-line` dense/capacity-5, certifié avec le package Git UI `d3be9e1`. `four-dense-stat-readouts`, `dense-data-panels-contract.test.ts` |
| Forgemagie globale | COMPOSITION COVERED | DOM réel `icône → valeur → libellé` via `dense-stat-line` dense/capacity-5 ; Exo/Overmage/Undermage locaux conservés et package Git UI `d3be9e1` certifié. `global-forgemagie-*`, `global-forgemagie-layout-contract.test.ts`, `scroll-area-contract.test.ts` |
| Conditions | COMPOSITION COVERED | `character-condition-issues-*`, `condition-issue-grid-contract.test.ts`, `liquid-overlay-geometry-contract.test.ts` |

Ces statuts décrivent le périmètre explicitement enregistré et testé, pas tous
les voisins visuels de `App.vue`. Les détails d'audit restent dans les tests et
les sources citées ; aucune baseline COVERED n'est actuellement nécessaire.

## Chantier ouvert

| Famille | Statut | Faits et prochaine étape |
| --- | --- | --- |
| Bonus Pano | LEGACY / D3 FERMÉ, D4–D5 OUVERTS | D1 surface/états, D2 typo/pigments et D3 sont fermés après validation humaine Tauri sur les vraies cartes, y compris Negative. D3.1 utilise `dense-stat-line` dense/capacity-4 (`30 px`, icône `18 px`) ; D3.2 baseline header, D3.3 padding8, D3.4 group gap8, D3.5 `--dc-dense-stat-row-gap`, D3.6 grille pièces/gap8 et D3.8 sans séparateur sont appliqués. D3.7a est validé ; D3.7b (géométrie de représentation) est explicitement différé à D4 largeur/wrap. D5 accès vertical reste ouvert. La composition demeure non promue et non COVERED. Voir [BONUS_PANO_AUDIT_2026-08-30.md](research/frontend-audit/BONUS_PANO_AUDIT_2026-08-30.md). |
| Item cards riches et tooltips riches | EXPERIMENTAL / DEFERRED | Hors des contrats `item-card` et `frost-tooltip` stables ; ne pas les promouvoir par analogie. |
| Responsive global et minima de fenêtre | DEFERRED | Ne pas les dériver du corpus Bonus Pano avant la décision de composition et d'overflow. |

## Règles de mise à jour

Mettre ce fichier à jour dans la même passe qu'une vraie évolution de statut :

1. source et tests de la composition ;
2. preuve de contrat public et validation proportionnée ;
3. décision humaine lorsqu'elle est requise ;
4. [PROJECT_STATE.md](PROJECT_STATE.md) si le point de reprise change.

Un ancien chat, une apparence similaire ou le passage d'un validateur ne suffit
jamais à ajouter un statut COVERED.
