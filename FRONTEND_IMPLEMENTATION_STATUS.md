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
| Stats principales et secondaires | COMPOSITION COVERED | DOM réel `icône → valeur → libellé` via `dense-stat-line` dense/capacity-5, certifié avec le package Git UI `42294db`. `overview-frost-panels`, `four-dense-stat-readouts`, `dense-data-panels-contract.test.ts` |
| Allocation | COMPOSITION COVERED | Seul le premier triplet consomme `dense-stat-line` roomy/capacity-5, validé humainement ; bonus équipement, Base et Parcho restent inchangés. `characteristic-allocation-*`, `compact-control-contract.test.ts`, `field-contract.test.ts` |
| Tags actifs | COMPOSITION COVERED | `active-build-tags-*`, `compact-control-contract.test.ts` |
| Dommages et résistances | COMPOSITION COVERED | DOM réel `icône → valeur → libellé` via `dense-stat-line` dense/capacity-5, certifié avec le package Git UI `42294db`. `four-dense-stat-readouts`, `dense-data-panels-contract.test.ts` |
| Forgemagie globale | COMPOSITION COVERED | DOM réel `icône → valeur → libellé` via `dense-stat-line` dense/capacity-5 ; Exo/Overmage/Undermage locaux conservés et package Git UI `42294db` certifié. `global-forgemagie-*`, `global-forgemagie-layout-contract.test.ts`, `scroll-area-contract.test.ts` |
| Conditions | COMPOSITION COVERED | `character-condition-issues-*`, `condition-issue-grid-contract.test.ts`, `liquid-overlay-geometry-contract.test.ts` |

Ces statuts décrivent le périmètre explicitement enregistré et testé, pas tous
les voisins visuels de `App.vue`. Les détails d'audit restent dans les tests et
les sources citées ; aucune baseline COVERED n'est actuellement nécessaire.

## Chantier ouvert

| Famille | Statut | Faits et prochaine étape |
| --- | --- | --- |
| Bonus Pano | LEGACY / D1–D5 FERMÉS, NON PROMOTED / NON COVERED | D1 surface/états, D2 typo/pigments, D3 et D4 sont fermés après validation humaine Tauri sur les vraies cartes, y compris Negative. D4 fixe localement la mini-case `40 × 40 px`, l'image `32 × 32 px`, la grille à quatre colonnes/gap8 et une carte dérivée à `202 px`; la hauteur reste intrinsèque et le titre wrap naturellement. Les non-équipées consomment `set-dominant` / `tinted` : le fond et le rim restent intacts, seul l'`img` réel consomme `grayscale(var(--dc-deemphasized-grayscale))`. Les équipées restent `set-dominant` / `asserted`, sans désaturation. D5 ferme l'accès vertical avec deux instances indépendantes de `DcExperimentalEdgeBlurScrollArea` (`edgeDepth=32`, `maxBlur=4`, `edgeFadeDepth=12`) : contenu progressivement flouté/estompé aux extrémités, coques Frost nettes, aucun rail ou thumb visible, hauteur utile complète du stage et footer central indépendant. Ces choix sont **B — locaux justifiés**; l'API UI `1e0ad50f5f23bc09f12b348cc2eb003f75e7c33c` reste EXPERIMENTAL, sans token canonique 32/4/12, remplacement de `DcScrollArea` ni statut COVERED. Le fallback texte sans image et son padding local `3 px` restent **C — legacy / non conforme**, explicitement différés au chantier transversal représentation sans asset; aucun D5 ne reste en D. Voir [BONUS_PANO_AUDIT_2026-08-30.md](research/frontend-audit/BONUS_PANO_AUDIT_2026-08-30.md). |
| Item cards riches et tooltips riches | EXPERIMENTAL / DEFERRED | Hors des contrats `item-card` et `frost-tooltip` stables ; ne pas les promouvoir par analogie. |
| Responsive global et minima de fenêtre | DEFERRED | Ne pas les dériver automatiquement de la clôture Bonus Pano; ils exigent leur propre audit et décision humaine. |

## Règles de mise à jour

Mettre ce fichier à jour dans la même passe qu'une vraie évolution de statut :

1. source et tests de la composition ;
2. preuve de contrat public et validation proportionnée ;
3. décision humaine lorsqu'elle est requise ;
4. [PROJECT_STATE.md](PROJECT_STATE.md) si le point de reprise change.

Un ancien chat, une apparence similaire ou le passage d'un validateur ne suffit
jamais à ajouter un statut COVERED.
