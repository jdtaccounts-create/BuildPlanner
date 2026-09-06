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
| Conditions | COMPOSITION COVERED — RECERTIFIÉE edge-fade | UI `95a886858181bd511513a1b61be49a4ba33e401b`, `character-condition-issues-*` inchangés en identité. `DcScrollArea` stable edge-fade, espacement haut/bas `var(--dc-space-panel)` extérieur au scroll sans inset de rail. Panneau baseline restauré, cartes delta x/y/w/h = 0, overflow accessible, validation humaine Tauri acquise. `condition-issue-grid-contract.test.ts`, `scroll-area-contract.test.ts`, `liquid-overlay-geometry-contract.test.ts`, `ui-runtime-certification.test.ts` et [preuve runtime](research/frontend-audit/EDGE_FADE_CONSUMERS_CERTIFICATION_2026-09-05.md). |
| Bonus Pano | COMPOSITION COVERED | D1–D5 et C1–C3 fermés, **C=0 / D=0**. UI `623e6d09c71f19ef6c7ef5657d14b30b1626c049` : matériaux/états, dense-stat-line dense/capacity-4, typo/pigments, grayscale image seule, timing160ms/ease, bullet et initiale discrets, edge-fade stable A. Dimensions40/32/202, grille4, hosts/LPT, wrap/hauteur intrinsèque, métier, initiale et padding3 restent B. Registre `bonus-pano-cards`, `bonus-pano-item-shells`, `bonus-pano-stat-lines`, `bonus-pano-scroll-left/right`; `set-bonus-layout.test.ts`, `ui-runtime-certification.test.ts` et [audit complet](research/frontend-audit/BONUS_PANO_AUDIT_2026-08-30.md). L'attribution générique du validateur distingue l'img filtré de sa coque sans filtre; strict vert, sans exception ni nouveau rendu. |

Ces statuts décrivent le périmètre explicitement enregistré et testé, pas tous
les voisins visuels de `App.vue`. Les détails d'audit restent dans les tests et
les sources citées ; aucune baseline COVERED n'est actuellement nécessaire.

## Chantier ouvert

| Famille | Statut | Faits et prochaine étape |
| --- | --- | --- |
| Recherche / choix / cartes d'équipement | NEXT PHASE 1 — NON COVERED | Seul le scroll est **A / canonique** : `DcScrollArea` edge-fade stable, pagination par `viewportElement` public, aucun rail/blur/fragment/has-scroll. Validation humaine longue liste acquise. Cartes et composition métier restent le chantier legacy séparé; aucune entrée COVERED ajoutée. `search-edge-blur-scroll.test.ts` (nom historique) et [preuve runtime](research/frontend-audit/EDGE_FADE_CONSUMERS_CERTIFICATION_2026-09-05.md). Ne pas commencer ce chantier pendant la clôture. |
| Item cards riches et tooltips riches | EXPERIMENTAL / DEFERRED | Hors des contrats `item-card` et `frost-tooltip` stables ; ne pas les promouvoir par analogie. |
| Responsive global et minima de fenêtre | DEFERRED | Ne pas les dériver automatiquement de la clôture Bonus Pano; ils exigent leur propre audit et décision humaine. |

L'ancien `DcExperimentalEdgeBlurScrollArea` demeure EXPERIMENTAL / DEPRECATION
CANDIDATE dans le package, pas dans le runtime BuildPlanner : zéro import,
paramètre ou marqueur de fragment expérimental consommé. Edge-fade sera
privilégié pour les prochains scrolls pertinents; le rail reste le défaut
historique de `DcScrollArea`. Sync, asset integrity, catalogue/import et Launcher
restent DEFERRED, hors Phase 1 graphique. Aucun changement de baseline,
fingerprint ni allowlist pour cette certification.

## Règles de mise à jour

Mettre ce fichier à jour dans la même passe qu'une vraie évolution de statut :

1. source et tests de la composition ;
2. preuve de contrat public et validation proportionnée ;
3. décision humaine lorsqu'elle est requise ;
4. [PROJECT_STATE.md](PROJECT_STATE.md) si le point de reprise change.

Un ancien chat, une apparence similaire ou le passage d'un validateur ne suffit
jamais à ajouter un statut COVERED.
