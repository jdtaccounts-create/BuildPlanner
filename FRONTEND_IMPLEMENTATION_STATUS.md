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
| Stats principales et secondaires | COMPOSITION COVERED | `overview-frost-panels`, `four-dense-stat-readouts`, `dense-data-panels-contract.test.ts` |
| Allocation | COMPOSITION COVERED | `characteristic-allocation-*`, `compact-control-contract.test.ts`, `field-contract.test.ts` |
| Tags actifs | COMPOSITION COVERED | `active-build-tags-*`, `compact-control-contract.test.ts` |
| Dommages et résistances | COMPOSITION COVERED | `four-dense-stat-readouts`, `dense-data-panels-contract.test.ts` |
| Forgemagie globale | COMPOSITION COVERED | `global-forgemagie-*`, `global-forgemagie-layout-contract.test.ts`, `scroll-area-contract.test.ts` |
| Conditions | COMPOSITION COVERED | `character-condition-issues-*`, `condition-issue-grid-contract.test.ts`, `liquid-overlay-geometry-contract.test.ts` |

Ces statuts décrivent le périmètre explicitement enregistré et testé, pas tous
les voisins visuels de `App.vue`. Les détails d'audit restent dans les tests et
les sources citées ; aucune baseline COVERED n'est actuellement nécessaire.

## Chantier ouvert

| Famille | Statut | Faits et prochaine étape |
| --- | --- | --- |
| Bonus Pano | LEGACY / DÉCISION HUMAINE REQUISE | L'audit [BONUS_PANO_AUDIT_2026-08-30.md](research/frontend-audit/BONUS_PANO_AUDIT_2026-08-30.md) prouve les corrections déterministes et inventorie D1–D5. La carte ne consomme pas encore directement une primitive de surface commune et n'est pas COVERED. Décider D1–D5, puis remesurer et auditer la migration. |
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
