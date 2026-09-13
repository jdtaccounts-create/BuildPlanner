# Typography B5 — canonicalisation locale, 12 septembre 2026

## Autorité et périmètre

Décision humaine : implémentation réelle, conservée dans les deux worktrees.
Pas de staging, commit, push ou nouveau SHA inventé. Validation perceptuelle
finale de l'application Tauri encore demandée, distincte de la QA technique.

HEAD BuildPlanner `648f9d29938776a2aecc1f7f10000d3b476d904d` ; HEAD UI
`6c4c43407af0047df0036c42cd2a9941f646bc47`. Deux branches master, origin 0/0.
Au départ : UI propre ; BP roadmap modifiée et cinq audits typo non suivis.
Ces six fichiers sont préexistants et ne sont pas réécrits par cette passe.

## TYPOGRAPHY B5 CANONICAL

| Rôle | Face réelle | 1920 taille/linebox | 2560 | 3840 |
|---|---|---|---|---|
| Heading | Roboto Black 900 | 14/20 | 19/27 | 28/40 |
| Data | Roboto Bold 700 | 14/18 | 19/24 | 28/36 |
| Body | Roboto Medium 500 | 12/18 | 16/24 | 24/36 |
| Compact | Roboto Medium 500 | 12/16 | 16/21 | 24/32 |

UI possède huit métriques physiques de référence et quatre shorthands
`--dc-type-heading/data/body/compact`. Les classes publiques de même nom
`dc-type-*` sont uniquement typographiques : aucun pigment, layout ou wrap ajouté.
La liste publique `DC_GEOMETRY_METRIC_PROPERTIES` expose les huit métriques ;
`useBuildGeometry` les projette indépendamment par arrondi depuis la référence.
Pas de transform/zoom, ratio calculé après arrondi, line-height normal,
compensation verticale ou nouvelle métrique locale.

La linebox appartient au rôle, pas au nombre de lignes ni à la coque.
Heading deux lignes = 40px, Body deux lignes = 36px à la référence.
L'ancienne règle mono=taille / multiline=1.5 est remplacée dans le scope B5.

## Consommateurs et conservation

| Famille | Câblage B5 | Conservation |
|---|---|---|
| Stats principales/secondaires, Dommages, Résistances, FM | dense-data Data, icône puis valeur/libellé | grille, états, icônes, ellipsis contractuelle et row18 |
| Allocation | Heading, totaux/budget Data, footer Body, Base/Parcho Compact | huit rangées32, pistes/formules et workflow |
| Tags et header | contrôles Compact, texte d'aide Body | actions/Genre/Niveau, pistes et espaces |
| Bonus Pano | titre Heading, compteur/Data, effets Data, fallback textuel Body | mini40/image32, palette/grayscale, hosts/scroll |
| Search | titre/sections Heading, S1/armes standard Data, métadonnées/descriptions Body | quatre colonnes quick, huit cartes, C5 intact, NON COVERED |
| Quick filters | `dc-type-compact` remplace `dc-dense-data-value` | 64×32, pistes28/36, pigment principal/Negative et tabulaires |
| Conditions | noms/titre Heading, type/expressions/valeurs Body | mesures DOM/canvas utilisent les mêmes rôles que le rendu ; slot116/cartes134 |
| Menus/actions/champs UI | Compact ; tooltip simple Body | focus/matières/radii/états inchangés |
| Dialogs nom/non-sauvegardé | Heading/Body/Compact | coques/espaces/commandes inchangés |
| Bibliothèque | titre/nom Heading, métadonnées Body, actions Compact | date et badges historiques non migrés, composition non refondue |

Les anciens tokens UI restent explicitement dépréciés, pas des alias B5 :
les rediriger arbitrairement vers Data ou Compact serait une erreur de rôle.
Leur usage résiduel est borné au contrat C5 gelé, son specimen, aux témoins
historiques du labo Edge Blur et aux fondations de compatibilité déclarées legacy.
Le catalogue courant (titres, notices, contrats, scroll/Liquid) consomme B5.

## État Git final avant retour humain

Deux branches `master`, HEAD inchangés, ahead/behind origin `0/0`.
Staging vide dans les deux repos ; aucun commit ni push.
BP : 17 fichiers suivis modifiés par B5 + ce rapport nouveau.
Roadmap modifiée et cinq audits non suivis sont les six préexistants préservés.
UI : 26 fichiers suivis modifiés et deux nouveaux, tous Typography B5.
Ni package/lock ni code Sync/renderer/C5, ni baseline/fingerprint/allowlist modifiés.

### BuildPlanner — status complet

```text
 M BUILDPLANNER_PRODUCT_ROADMAP.md
 M FRONTEND_IMPLEMENTATION_STATUS.md
 M PROJECT_STATE.md
 M src/App.vue
 M src/components/CharacteristicFieldButton.vue
 M src/style.css
 M tests/action-contract.test.ts
 M tests/build-geometry.test.ts
 M tests/characteristic-field-button.test.ts
 M tests/characteristic-labels.test.ts
 M tests/compact-control-contract.test.ts
 M tests/dense-data-panels-contract.test.ts
 M tests/global-forgemagie-layout-contract.test.ts
 M tests/search-rich-choice.test.ts
 M tests/search-weapon-effect.test.ts
 M tests/set-bonus-layout.test.ts
 M tests/ui-runtime-certification.test.ts
 M tests/wrap-line-height-contract.test.ts
?? research/frontend-audit/TYPOGRAPHY_B3_ROLE_SPLIT_AUDIT_2026-09-12.md
?? research/frontend-audit/TYPOGRAPHY_B4_DATA_LINEBOX_AUDIT_2026-09-12.md
?? research/frontend-audit/TYPOGRAPHY_B5_CANONICALIZATION_2026-09-12.md
?? research/frontend-audit/TYPOGRAPHY_B5_CONVENTIONAL_LINEHEIGHT_AUDIT_2026-09-12.md
?? research/frontend-audit/TYPOGRAPHY_CANDIDATE_B_CAPACITY_AUDIT_2026-09-12.md
?? research/frontend-audit/TYPOGRAPHY_FOUNDATIONS_AUDIT_2026-09-11.md
```

### DofusCompanionUI — status complet

```text
 M docs/CATALOG.md
 M docs/DOFUS_APP_DESIGN_SYSTEM.md
 M docs/DOFUS_APP_FRONTEND_PLAYBOOK.md
 M docs/GEOMETRY_METRICS.md
 M docs/IMPLEMENTATION_STATUS.md
 M src/catalog/CatalogComponentCard.vue
 M src/catalog/CatalogContractDetails.vue
 M src/catalog/UiCatalog.vue
 M src/catalog/contracts.ts
 M src/catalog/foundations.ts
 M src/catalog/registry.ts
 M src/compositions/denseData.css
 M src/compositions/denseStatLineContract.ts
 M src/compositions/geometryMetricsContract.ts
 M src/materials/catalogLiquidOverlay.css
 M src/materials/catalogScrollAreaSpecimens.css
 M src/materials/frost.css
 M src/styles.css
 M src/tokens/theme.css
 M tests/action-contract.test.ts
 M tests/compact-control-contract.test.ts
 M tests/dense-data-contract.test.ts
 M tests/dense-rhythm-multiline-foundations.test.ts
 M tests/geometry-metrics-contract.test.ts
 M tests/menu-action-contract.test.ts
 M tests/ui-catalog-contract.test.ts
?? src/compositions/typography.css
?? tests/typography-b5-contract.test.ts
```

## A/B/C/D des reliquats

- **A — CANONIQUE** : quatre rôles B5, projection physique, faces500/700/900,
  Data capacity-4=36 et capacity-5=44 ; coques/espaces UI inchangés.
- **B — LOCAL JUSTIFIÉ** : choix sémantique du consommateur, Geometry BP,
  projections calculées, métrologie Conditions, capacité Search intrinsèque.
  Les font-size/line-height des glyphes d'icône et leur centrage ne sont pas
  des rôles de texte et ne sont pas renommés ou recalibrés.
- **C — LEGACY / NON CONFORME** : date Library absolue8/700/10 (pas de ligne
  réservée), badges Library10/900/15 et recettes typographiques historiques
  hors migration : detailed filters, item editor/FM détaillée, rich tooltip,
  parties non certifiées des dialogs/item cards, SpellSimulator/SpellZoneLab,
  écrans techniques/Sync et textes généraux legacy. Aucun poids600/650/800
  n'est présenté comme une face B5. Le catalogue conserve son petit eyebrow
  local et le laboratoire historique, sans les promouvoir comme rôles B5.
- **D — aucune décision typographique supplémentaire nécessaire pour migrer
  les consommateurs conformes mesurés**. C5 focus reste un chantier différé ;
  aucun correctif de focus ni standard inline-action nouveau dans cette passe.

Library : collision date/nom mesurée de 2px en hauteur dans le témoin actuel,
identique aux trois largeurs (dialog non scalé). C'est un cas legacy déclaré,
pas un échec masqué par padding/placement. Le nom est Heading ; la date reste
strictement dans sa recette antérieure. Les badges legacy restent inchangés.

## QA de l'implémentation réellement consommée

Preuves locales : `D:\Temp\BuildPlanner-typography-b5-canonical-2026-09-12`.
`verify.cjs`, `validate.cjs`, trois `measurements-*.json`, `validation.json`,
captures1920 et paires raster Prospection pour chaque largeur.

Edge headless isolé, profils jetables, DPR1 ; viewports1920×1040,
2560×1387,3840×2080. Même témoin réel chargé parmi21748 items : équipement
Daïgoro/Instable et autres items, Bonus Daïgoro/Comte, PA/PM FM, Tags complets,
Search25 cartes Dofus, Bibliothèque/menus/dialogs et16 items Conditions.
Les modifications du témoin restent en mémoire dans ce navigateur sans bridge
Tauri, sans import utilisateur ; requêtes autres que GET/HEAD et hors localhost
bloquées. Aucun Sync ni donnée AppData écrite par les scripts de QA.

Le helper est dérivé de la preuve B5 précédente mais **n'applique plus aucun
override font/linebox/capacité**. Il lit la vraie CSS installée et rejette les
métriques absentes ou une projection périmée. Vite a nécessité une re-optimisation
normale après injection locale ; les essais sur cache ancien ont été rejetés.

- 21 états, 1605 fragments inspectés : **1596 conformes B5**, neuf mesures
  d'exceptions Library (date + deux badges, trois résolutions).
- **0 erreur JavaScript**, aucun Vite error overlay, zéro débordement page.
- 60 réponses404 d'assets historiques manquants, déjà présentes dans B5 ;
  aucune erreur de chargement de police. Aucune correction d'assets hors scope.
- Zéro clipping typographique ou overflow horizontal nouveau. Les fragments
  hors viewport de scroll sont distingués des glyphes coupés dans une linebox.
- Zéro scrollbar nouvelle par comparaison aux mêmes témoins B5 historiques.
- **0 fraction / 2700 coordonnées de briques Geometry**. Les positions internes
  historiques et bornes des glyphes ne sont pas falsifiées en pixels entiers.
- 127 rangées Data contrôlées par résolution : 87 build/40 Search. Data row18,
  24,36 ; triplet Allocation roomy24,32,48 dans sa rangée de contrôle32/43/64.
- Prospection : comparaison raster overflow normal / visible **0/0/0 pixel perdu**.
  Baseline dans la rangée13/18/28 ; texte14/18,19/24,28/36.

| Contrôle |1920|2560|3840|
|---|---|---|---|
| Data capacity-4 |36|48|72|
| `9 999` Data700 |33.875|45.96875|67.75|
| Data capacity-5 |44|59|88|
| `99 999` Data700 |41.90625|56.875|83.8125|
| Quick shell |64×32|85×43|128×64|
| Quick pistes |28/36|37/48|56/72|
| `-9 999` Compact500 |32.859375|43.8125|65.703125|
| Compact linebox |16|21|32|

Coques et cartes du build identiques aux dimensions B5 autorisées :
principales124/164/246 ; secondaires102/135/202 ; Dommages146/193/290 ;
Résistances190/251/378 ; Allocation330/445/658 ; Tags376/498/760 ;
FM646/865/1298 ; Bonus Daïgoro572/757/1144, Comte350/465/700.
Search première rangée **552/734/1102**, puis378/506/754. Pas de calage
artificiel pour récupérer les3px du témoin antérieur555 à1920.

Une ancienne fixture C8b utilisait encore une ligne172px pré-Geometry.
Elle a correctement révélé que `% Dommages de pièges` (111.671875px) ne tient
pas dans l'ancien résidu102px. L'application actuelle utilise une ligne187px
avec résidu117px, Bonus122px et Allocation142px. La fixture suit désormais la
géométrie canonique existante, sans élargissement produit ou affaiblissement
de son assertion de capacité sur tous les libellés.

## Validation et consommation locale

UI : 106/106 tests, build/typecheck PASS, validate/strict zéro erreur,
boundaries/diff PASS. BP : 238/238 tests, build/typecheck PASS,
boundaries/governance/diff PASS.
BP validate/strict : zéro erreur, legacy696/dynamic28 inchangés ; aucun
baseline, fingerprint ou allowlist modifié.

Copie uniquement du `dist` généré UI vers
`BuildPlanner/node_modules/@dofus-companion/ui/dist` ; **141/141 fichiers
byte-identical** après copie. Le serveur Vite recharge la dépendance locale.
Package et lock restent au vrai SHA6c4c434… ; ils n'identifient pas la copie
locale B5 comme un nouveau commit. Cette injection reste active pour le test.
Le futur checkpoint UI puis repin exact exige une nouvelle autorisation humaine.

## Reprise / limites

Application bureau lancée par `npm run tauri dev` depuis BuildPlanner avec
`VITE_BONUS_PANO_SURFACE_COMPARISON=1`. Compilation Rust dev réussie ;
fenêtre `BuildPlanner` (PID34108, handle3148514) et WebView2 enfant actifs.
Vite5175 HTTP200, client HMR présent ; flag DEV réellement servi et huit
métriques B5 présentes dans la dépendance optimisée. Aucun moteur Sync actif.
Seul le Vite QA identifié a été arrêté avant le lancement, aucune deuxième
instance ni nouvelle méthode de contrôle du bureau. Tauri/Vite restent ouverts.
Les métriques détaillées sont issues d'Edge isolé, pas d'une capture Tauri :
l'inspection perceptuelle finale dans WebView2 appartient à l'utilisateur.

Le travail reste local. Search globalement NON COVERED. Pas de retouche C5,
iconographie/Renvoi, renderer, matériaux, rayons, detailed filters ou <1920.
Validation humaine requise uniquement sur confort, densité et hiérarchie B5.
Ne pas poursuivre l'audit iconographie/rayons ni créer un commit avant ce retour.

Roadmap : `49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
DOCUMENTATION_DRIFT_PENDING = OUI. Audits typo précédents byte-identical.

## Délégation V2

Luna high : inventaire BP READ-ONLY. Terra high : tests UI mécaniques ; second
Terra high : tests BP mécaniques, sur fichiers disjoints. Aucune récursion/Fast.
Le main a relu les preuves, refusé les suggestions hors scope (C5/détaillé),
intégré le code et effectué la QA réelle. L'alerte C8b a été vérifiée contre
les dimensions réellement dérivées, pas neutralisée pour rendre le test vert.

## Inventaire statique des déclarations résiduelles

313 règles contenant encore une déclaration font/font-size/font-weight/line-height hors des quatre shorthands B5. Les chiffres ci-dessous décrivent le code résiduel, pas des régressions constatées sur les consommateurs certifiés. Les héritages et glyphes sont distingués des anciennes recettes textuelles. Aucun de ces reliquats n’est silencieusement migré.

| Source | Sélecteur | Déclaration | Classe | Motif |
|---|---|---|---|---|
| BuildPlanner/src/style.css:233 | button, input, .q-btn, .q-field, .q-badge | font: inherit | B | Héritage du rôle parent ; ne définit pas un cinquième rôle. |
| BuildPlanner/src/style.css:433 | .search-filter-button small | font-size: 9px; font-weight: 900; line-height: 1 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:494 | .item-search-filter-section-title > span | font-size: 11px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:502 | .item-search-filter-section-title > small | font-size: 10px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:575 | .item-search-filter-reset-button .q-icon | font-size: 17px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:592 | .item-search-filter-type | font: inherit | B | Héritage du rôle parent ; ne définit pas un cinquième rôle. |
| BuildPlanner/src/style.css:608 | .item-search-filter-type > .q-icon | font-size: 18px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:650 | .item-search-stat-group-title | font-size: 9px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:718 | .item-search-range-separator | font-size: 12px; font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:735 | .item-search-range-label | font-size: 11px; font-weight: 820 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:780 | .item-search-stat-reset > .q-icon | font-size: 18px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:806 | .item-search-range-label > .q-icon | font-size: 17px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:811 | .item-search-range-row input | font: inherit; font-size: 10px; font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:875 | .panel-heading h2 | font-size: 20px; font-weight: 520; line-height: 1 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:996 | .selection-chip .q-icon | font-size: 20px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:1045 | .result-icon .q-icon | font-size: 19px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:1075 | .result-row span, .selection-link span | font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1082 | .result-row span | font-size: 14px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1088 | .selection-link span | font-size: 14px; line-height: 1.08 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1095 | .result-row small, .selection-link small, .item-copy small | font-size: 11px; line-height: 1.25; font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1167 | .column-heading h2, .craft-heading h2 | font-size: 20px; font-weight: 520; line-height: 1 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1177 | .panel-heading .q-badge, .column-heading .q-badge, .craft-heading .q-badge | font-size: 12px; font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1353 | .selection-chip strong | font-size: 14px; font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1359 | .selection-chip small | font-size: 11px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1364 | .selection-chip input, .owned-input | line-height: 1 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1433 | .owned-input | font-size: 14px; font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1443 | .quantity-total | font-size: 14px; font-weight: 520; line-height: 1 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1466 | .alternative-card header span | font-size: 12px; font-weight: 520; line-height: 1.25 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1477 | .alternative-card header small | font-size: 10px; font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1575 | .alternative-separator | font-size: 10px; font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1607 | .image-fallback | font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1622 | .item-copy strong | font-size: 14px; font-weight: 520; line-height: 1.08 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1683 | .rail-title | font-size: 12px; font-weight: 520; line-height: 1.08 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1695 | .rail-badge | font-size: 12px; font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1726 | .craft-heading h2 | font-size: 22px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1760 | .choice-section > header h3, .craft-section > header h3 | font-size: 14px; font-weight: 520; line-height: 1 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1771 | .choice-section > header > span, .craft-section > header > span | font-size: 12px; font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1813 | .empty-state | font-size: 13px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1915 | .item-set-conflict-head h2 | font-size: 18px; font-weight: 950; line-height: 1 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1950 | .equipment-replacement-list > p | font-size: 12px; font-weight: 650 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1958 | .equipment-replacement-list > p strong | font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1985 | .item-set-conflict-row > header span | font-size: 13px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:1998 | .item-set-conflict-versus | font-size: 11px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2053 | .item-set-conflict-option small | font-size: 10px; font-weight: 750 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2067 | .item-set-conflict-option strong | font-size: 12px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2073 | .item-set-conflict-option em | font-size: 10px; font-weight: 650 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2096 | .item-set-conflict-actions .q-btn .q-icon, .build-library-head-actions > .q-btn .q-icon | font-size: 16px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:2101 | .item-set-conflict-action | font-size: 12px; font-weight: 800 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2144 | .item-set-dialog-head h2 | font-size: 24px; font-weight: 950; line-height: 1.12 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2201 | .item-set-piece-section h3, .item-set-bonus-section h3 | font-size: 14px; font-weight: 950 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2209 | .item-set-piece-section header > span, .item-set-bonus-section header > span | font-size: 12px; font-weight: 650 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2261 | .item-set-piece-check | font-size: 21px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2291 | .item-set-piece-copy strong | font-size: 13px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2297 | .item-set-piece-copy small, .item-set-piece-state | font-size: 11px; font-weight: 750 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2342 | .item-set-tier > header | font-size: 12px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2353 | .item-set-tier-effect | font-size: 11px; font-weight: 750 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2386 | .sync-card h2 | font-size: 22px; font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2393 | .sync-card p | font-size: 14px; font-weight: 520; line-height: 1.45 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2401 | .sync-card .update-progress | font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2433 | .sync-progress-head h2 | line-height: 1.25 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2439 | .sync-progress-head span | font-size: 11px; font-weight: 620 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2449 | .sync-progress-head strong | font-size: 24px; font-weight: 620; line-height: 1 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2490 | .sync-progress-row | font-size: 13px; font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2505 | .sync-progress-row strong | font-weight: 620 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2537 | .choice-kicker | font-size: 11px; font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2546 | .choice-card h2 | font-size: 24px; font-weight: 520; line-height: 1.08 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2554 | .choice-card p | font-size: 14px; font-weight: 520; line-height: 1.42 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2616 | .choice-visual .q-icon | font-size: 32px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:2635 | .choice-copy strong | font-size: 14px; font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2642 | .choice-copy small | font-size: 12px; font-weight: 520; line-height: 1.2 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2649 | .choice-copy em | font-size: 11px; font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2711 | .q-btn | font-weight: 520 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2848 | .sync-progress-details | font-size: 13px; font-weight: 560 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:2866 | .sync-progress-details strong | font-weight: 660 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3030 | .equipped-slot-details-head .q-btn | font-size: 11px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3090 | .slot-hover-preview > header strong | font-size: 15px; font-weight: 950 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3096 | .slot-hover-preview > header small | font-size: 11px; font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3102 | .slot-hover-preview > header span | font-size: 11px; font-weight: 750 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3113 | .slot-hover-preview .equipment-effect-row | font-size: 12px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3151 | .equipped-slot-item-card > header strong | font-size: 18px; font-weight: 950 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3157 | .equipped-slot-item-card > header small | font-size: 13px; font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3163 | .equipped-slot-item-card > header span | font-size: 13px; font-weight: 750 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3169 | .slot-picker-head | font-size: 12px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3217 | .q-btn.q-btn--round.slot-picker-close .q-icon, .q-btn.q-btn--round.item-set-dialog-close .q-icon | font-size: 16px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:3222 | .slot-picker-close .q-icon | line-height: 1 | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:3391 | .search-rich-card__section h4, .search-rich-card__section p, .search-rich-card__section strong:not(.dc-dense-data-value) | font: inherit | B | Héritage du rôle parent ; ne définit pas un cinquième rôle. |
| BuildPlanner/src/style.css:3562 | .equipment-choice-name | font-size: 14px; font-weight: 950; line-height: 1.12 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3569 | .equipment-choice-set | font-size: 11px; font-weight: 800 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3591 | .equipment-choice-meta | font-size: 11px; font-weight: 750 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3601 | .equipment-choice-meta em | font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3665 | .equipment-weapon-info-row | font-size: 11px; font-weight: 760; line-height: 1.25 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3680 | .equipment-weapon-info-row strong | font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3686 | .weapon-effect-icon | font-size: 20px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:3699 | .equipment-special-effect-row | font-size: 11px; font-weight: 760; line-height: 1.3 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3711 | .equipment-special-effect-row .q-icon | font-size: 17px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:3721 | .equipment-effects-title | font-size: 10px; font-weight: 950 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3730 | .equipment-effect-row | font-size: 11px; line-height: 1.15 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3761 | .equipment-effect-row strong | font-weight: 950 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3777 | .equipment-effect-row.tone-hunting > span:last-child | font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3786 | .equipment-effect-row > span:nth-child(3) | font-weight: 780 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3794 | .equipment-condition-row | font-size: 12px; line-height: 1.15 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3805 | .equipment-condition-row > img, .equipment-condition-row > .q-icon | font-size: 18px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:3814 | .equipment-condition-row > span | font-weight: 780 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3833 | .equipment-condition-row > .condition-expression > strong | font-weight: 950 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3838 | .equipment-condition-row > small | font-size: 11px; font-weight: 760 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3861 | .equipment-condition-joiner | font-size: 10px; font-weight: 900; line-height: 1 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3888 | .forgemagie-effect-input | font: inherit; font-size: 12px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3913 | .forgemagie-exotic-add-row > .q-icon | font-size: 19px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:3918 | .forgemagie-exotic-select | font: inherit; font-size: 12px; font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:3958 | .forgemagie-exotic-select .q-icon | font-size: 17px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:4014 | .forgemagie-exotic-option | font: inherit; font-size: 12px; font-weight: 780 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:4079 | .forgemagie-exotic-add .q-icon, .forgemagie-exotic-remove .q-icon | font-size: 17px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:4084 | .effect-range | font-size: 11px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:4092 | .equipment-effect-row small | font-size: 11px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:4126 | .level-pill | font-size: 14px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:4135 | .level-pill strong | font-size: 14px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:4155 | .build-summary p | font-size: 12px; line-height: 1.35 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:4168 | .summary-metrics span | font-size: 11px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:4179 | .summary-metrics strong | font-size: 18px; line-height: 1 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:4272 | .q-notification.build-copy-notice | font-size: 12px; font-weight: 760 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:4284 | .q-notification.build-copy-notice .q-icon | font-size: 16px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:4314 | .slot-card | font: inherit | B | Héritage du rôle parent ; ne définit pas un cinquième rôle. |
| BuildPlanner/src/style.css:4391 | .empty-slot | font-size: 12px; font-weight: 800 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:4405 | .icon-empty-slot | font-size: 11px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:4420 | .icon-empty-slot span | line-height: 1.08 | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:4567 | .inline-build-name | font: inherit; font-size: 13px; font-weight: 750 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:4704 | .build-library-close .q-icon | line-height: 1 | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:4746 | .build-library-filter-group > span | font-size: 10px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:4783 | .build-library-tag-filter-segment > .dc-library-tag-control > img, .build-library-tag-filter-segment > .dc-library-tag-control > .q-icon, .build-library-budget-filter > .dc-library-budget-control > img | font-size: 18px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:4949 | .build-library-filter-panel > h3, .build-library-filter-group > h3 | font-size: 11px; font-weight: 950; line-height: 1 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:4976 | .build-library-filter-reset .q-icon | font-size: 17px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:5066 | .saved-build-updated | font-size: 8px; font-weight: 700; line-height: 10px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:5141 | .saved-build-empty-marker | font-size: 9px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:5158 | .saved-build-tag-marker > img, .saved-build-technical-marker > img, .saved-build-tag-marker > .q-icon, .saved-build-technical-marker > .q-icon | font-size: 26px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:5169 | .saved-build-tag-marker > span | font-size: 10px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:5410 | .condition-issues-card__condition > img, .condition-issues-card__condition > .q-icon | font-size: 16px; line-height: 1 | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:5430 | .condition-issues-card__condition .condition-expression strong, .condition-issues-card__condition small | font: inherit | B | Héritage du rôle parent ; ne définit pas un cinquième rôle. |
| BuildPlanner/src/style.css:5443 | .build-library-empty | font-size: 13px; font-weight: 650 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:5475 | .build-name-dialog > .q-icon | font-size: 30px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:5529 | .build-name-dialog footer .q-btn .q-icon | font-size: 16px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:5730 | .portrait-rotate | font: 900 24px/1 var(--font-display) | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:5873 | .overview-stat-row .overview-level-icon | font-size: 17px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:5891 | .active-build-tags-panel > header | line-height: 1 | B | Conteneur sans texte direct ; enfant Body possède sa linebox. |
| BuildPlanner/src/style.css:6042 | .allocation-power-heading .q-icon | font-size: 15px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:6092 | .summary-card span | font-size: 11px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6099 | .summary-card strong | font-size: 22px; line-height: 1 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6106 | .summary-card small | font-size: 11px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6134 | .constraint-panel > header | font-size: 12px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6162 | .constraint-row strong | font-size: 12px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6170 | .constraint-row span | font-size: 12px; font-weight: 700; line-height: 1.25 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6187 | .stat-group h3 | font-size: 11px; font-weight: 950 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6215 | .stat-row strong | font-size: 14px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6222 | .stat-row span:last-child | font-size: 13px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6326 | .quick-exotic-toggle | font: inherit | B | Héritage du rôle parent ; ne définit pas un cinquième rôle. |
| BuildPlanner/src/style.css:6403 | .frost-action.frost-subpanel | font-size: 12px; font-weight: 760 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6446 | .frost-control, .frost-action.frost-subpanel | font: inherit | B | Héritage du rôle parent ; ne définit pas un cinquième rôle. |
| BuildPlanner/src/style.css:6519 | .active-build-tag-group > div > .dc-active-build-tag-control > img, .active-build-tag-group > div > .dc-active-build-tag-control > .q-icon | font-size: 18px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:6606 | .frost-tooltip.is-rich | font: 700 12px/1.42 var(--font) | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6637 | .app-global-tooltip-line.is-heading | font-size: 10px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6650 | .app-global-tooltip-value | font-weight: 950 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6698 | .app-loading-card strong | font-size: 15px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6703 | .app-loading-spinner | font-size: 28px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6709 | .app-loading-card span | font-size: 12px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6742 | .level-pill.frost-subpanel > span | font-size: 11px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6766 | .spell-preview-action | font-size: 13px; font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:6791 | .spell-preview-action .q-icon | font-size: 18px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/style.css:7104 | .item-set-dialog-head h2 | font-size: 14px; font-weight: 900; line-height: 1 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/style.css:7642 | .item-set-piece-state | font-size: 8px; font-weight: 700; line-height: 10px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2883 | .spell-simulator h1 | font-size: 21px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2884 | .spell-simulator h2 | font-size: 16px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2888 | .spell-simulator-back | font: inherit; font-size: 12px; font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2905 | .spell-simulator-back .q-icon | font-size: 18px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:2907 | .spell-toggle-all | font-size: 11px; font-weight: 750 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2910 | .spell-damage-display-toggle button | font: 800 12px var(--font) | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2921 | .spell-class-strip button | font: inherit; font-size: 9px; font-weight: 800 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2943 | .spell-view-tabs button | font: inherit; font-size: 11px; font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2944 | .spell-view-tabs .q-icon | font-size: 15px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:2950 | .spell-catalog-heading > div > span | font-size: 11px; font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2950 | .spell-catalog-heading p | font-size: 12px; font-weight: 700; line-height: 1.4 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2950 | .spell-count-badge | font-size: 11px; font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2951 | .spell-catalog-columns | font-size: 10px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2952 | .spell-catalog-empty .q-icon | font-size: 34px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:2952 | .spell-catalog-empty h3 | font-size: 14px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2952 | .spell-catalog-empty p | font-size: 12px; font-weight: 700; line-height: 1.5 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2953 | .spell-catalog-rows button | font: inherit; font-size: 12px; font-weight: 750 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2953 | .spell-catalog-rows strong | font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2957 | .spell-search .q-icon | font-size: 19px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:2958 | .spell-search input | font: inherit; font-size: 13px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2960 | .spell-list-empty .q-icon | font-size: 28px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:2962 | .spell-list-empty strong | font-size: 15px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2963 | .spell-list-empty p, .spell-list-panel footer | font-size: 12px; font-weight: 650; line-height: 1.45 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2964 | .spell-list-rows button | font: inherit | B | Héritage du rôle parent ; ne définit pas un cinquième rôle. |
| BuildPlanner/src/components/SpellSimulator.vue:2964 | .spell-list-rows strong | font-size: 12px; font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2964 | .spell-list-rows span | font-size: 10px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2969 | .spell-board-heading p | font-size: 12px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2970 | .spell-board-heading > span | font-size: 10px; font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2972 | .spell-cell | font: 900 10px/1 var(--font) | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2979 | .spell-board-legend | font-size: 11px; font-weight: 750 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2986 | .spell-inspector-title span | font-size: 11px; font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2986 | .spell-inspector-title h2 | line-height: 1.2 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2987 | .spell-summon-grade-buttons button | font: 800 11px var(--font) | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2988 | .spell-inspector-pending .q-icon | font-size: 31px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:2988 | .spell-inspector-pending p | font-size: 13px; font-weight: 700; line-height: 1.45 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2989 | .spell-details > p | font-size: 12px; font-weight: 650; line-height: 1.45 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2989 | .spell-level-select | font-size: 11px; font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2989 | .spell-level-select select | font: inherit; font-size: 11px; font-weight: 750 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2989 | .spell-details dt | font-size: 10px; font-weight: 750 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2989 | .spell-details dd | font-size: 11px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2989 | .spell-effects h3 | font-size: 12px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2989 | .spell-effects > p | font-size: 11px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2989 | .spell-effects > div | font-size: 11px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2990 | .spell-build-stats h3 | font-size: 12px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2990 | .spell-build-stats header span, .spell-build-stats > p | font-size: 11px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2990 | .spell-build-stat-list div | font-size: 12px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2993 | .spell-gallery-card | font: inherit | B | Héritage du rôle parent ; ne définit pas un cinquième rôle. |
| BuildPlanner/src/components/SpellSimulator.vue:2993 | .spell-gallery-card header strong | font-size: 13px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2993 | .spell-gallery-card header span, .spell-gallery-card > p | font-size: 10px; font-weight: 700; line-height: 1.32 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2993 | .spell-gallery-effects span | font-size: 10px; font-weight: 750 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2993 | .spell-damage-preview span, .spell-damage-preview small | font-size: 10px; font-weight: 800 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:2993 | .spell-damage-preview strong | font-size: 18px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3003 | .spell-list-toolbar .spell-damage-display-toggle button | font-size: 10px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3008 | .spell-filter-mode-toggle .q-icon | font-size: 16px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:3011 | .spell-filter-options button | font: 750 10px var(--font) | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3015 | .spell-filter-options img, .spell-filter-options .q-icon | font-size: 15px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:3025 | .spell-gallery-card header strong | font-size: 14px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3028 | .spell-gallery-card header span | font-size: 11px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3029 | .spell-description-help | font-size: 15px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3032 | .spell-card-levels button | font: 850 10px/1 var(--font) | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3037 | .spell-card-info span | font-size: 11px; font-weight: 750; line-height: 1.28 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3038 | .spell-card-info strong | font-size: 11px; font-weight: 900; line-height: 1.28 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3041 | .spell-gallery-effects .q-icon | font-size: 14px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:3047 | .spell-gallery-effects span | font-size: 11px; font-weight: 800; line-height: 1.3 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3049 | .spell-gallery-damage-lines .spell-damage-state-title | font-size: 9px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3050 | .spell-summon-damage-state-title | font-size: 9px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3052 | .spell-gallery-damage-lines .spell-damage-line-label, .spell-gallery-modifier-lines .spell-detail-label, .spell-gallery-modifier-lines .spell-buff-line em, .spell-summon-spell-line .spell-detail-label | font-size: 10px; font-weight: 700; line-height: 1.3 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3057 | .spell-gallery-damage-lines .spell-damage-line-label > span, .spell-gallery-modifier-lines .spell-detail-label > span, .spell-gallery-modifier-lines .spell-buff-line em > span, .spell-summon-spell-line .spell-detail-label > span | font-size: inherit; font-weight: inherit; line-height: inherit | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3065 | .spell-turn-detail | line-height: inherit | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3070 | .spell-gallery-damage-lines strong | font-size: 11px; font-weight: 850; line-height: 1.3 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3073 | .spell-gallery-modifier-lines > small | font-size: 10px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3077 | .spell-gallery-modifier-lines .spell-buff-line em | font-size: 10px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3079 | .spell-gallery-movement-lines > small, .spell-gallery-summon-lines > small | font-size: 10px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3083 | .spell-movement-line em | font-size: 10px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3084 | .spell-gallery-summon-lines > .spell-summon-button | font: inherit | B | Héritage du rôle parent ; ne définit pas un cinquième rôle. |
| BuildPlanner/src/components/SpellSimulator.vue:3089 | .spell-summon-details h3 | font-size: 11px; font-weight: 900; line-height: 1.2 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3095 | .spell-summon-heart strong | font-size: 17px; font-weight: 900; line-height: 1 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3102 | .spell-summon-resource strong | font-size: 13px; font-weight: 900; line-height: 1 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3105 | .spell-summon-utility-stats img, .spell-summon-utility-stats .q-icon, .spell-summon-resistance-grid img, .spell-summon-resistance-grid .q-icon | font-size: 16px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:3106 | .spell-summon-utility-stats strong, .spell-summon-resistance-grid strong | font-size: 11px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3110 | .spell-summon-spell h4 | font-size: 12px; line-height: 1.2 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3110 | .spell-summon-spell h4 .spell-description-help | font-size: 13px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3110 | .spell-summon-spell p | font-size: 10px; font-weight: 750; line-height: 1.25 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3110 | .spell-summon-spell-line | font-size: 10px; font-weight: 850; line-height: 1.35 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3110 | .spell-summon-spell-line .q-icon | font-size: 14px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:3110 | .spell-summon-spell-line em | font-size: 9px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3111 | .spell-inspector-title .spell-inspector-level | font-size: 11px; font-weight: 750 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3117 | .spell-summon-spell h4 | font-size: 12px; line-height: 1.2 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3117 | .spell-summon-spell h4 .spell-description-help | font-size: 13px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3117 | .spell-summon-spell-level | font-size: 10px; font-weight: 750; line-height: 1.25 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3117 | .spell-summon-spell-info span | font-size: 10px; font-weight: 750; line-height: 1.25 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3117 | .spell-summon-spell-info strong | font-size: 10px; font-weight: 850; line-height: 1.25 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3117 | .spell-summon-spell-line | font-size: 10px; font-weight: 850; line-height: 1.35 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3117 | .spell-summon-spell-line .q-icon | font-size: 14px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:3117 | .spell-summon-spell-line em | font-size: 9px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3137 | .spell-board-legend | font-size: 10px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3162 | .spell-summon-spell-section > small, .spell-gallery-damage-lines > small | font-size: 10px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3163 | .spell-summon-spell-section > .spell-summon-button | font: 850 10px/1.35 var(--font) | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3171 | .spell-summon-dialog-card h2 | font: 900 16px/1.2 var(--font) | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3198 | .spell-buff-search .q-icon | font-size: 16px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:3198 | .spell-buff-search input | font: 750 11px var(--font) | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3199 | .spell-buff-clear .q-icon | font-size: 17px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:3202 | .spell-buff-class-heading .q-icon | font-size: 19px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:3203 | .spell-buff-entry-copy strong | font-size: 11px; font-weight: 900 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3203 | .spell-buff-entry-copy small | font-size: 9px; font-weight: 700; line-height: 1.25 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3203 | .spell-buff-empty | font-size: 11px; font-weight: 700; line-height: 1.4 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3206 | .spell-buff-entry-main > img, .spell-buff-entry-main > .q-icon | font-size: 16px | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/components/SpellSimulator.vue:3207 | .spell-buff-stack-controls input | font: 850 10px var(--font) | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellSimulator.vue:3207 | .spell-buff-stack-controls span | font-size: 10px; font-weight: 850 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellZoneLab.vue:153 | .spellzone-lab-header span | font-size: 11px; font-weight: 950 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellZoneLab.vue:165 | .spellzone-lab-header h1 | font: 900 25px/1.1 var(--font-display) | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellZoneLab.vue:171 | .spellzone-lab-header p | font-size: 13px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellZoneLab.vue:178 | .spellzone-lab-close | font: 700 30px/1 var(--font-display) | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellZoneLab.vue:205 | .spellzone-lab-controls button | font: inherit | B | Héritage du rôle parent ; ne définit pas un cinquième rôle. |
| BuildPlanner/src/components/SpellZoneLab.vue:225 | .spellzone-lab-controls strong | font-size: 14px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellZoneLab.vue:226 | .spellzone-lab-controls small | font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellZoneLab.vue:244 | .spellzone-lab-caption strong | font-size: 16px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellZoneLab.vue:245 | .spellzone-lab-caption span | font-size: 12px; font-weight: 800 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellZoneLab.vue:260 | .spellzone-cell | font: 900 10px/1 var(--font-display) | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellZoneLab.vue:279 | .spellzone-lab-legend | font-size: 12px; font-weight: 800 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellZoneLab.vue:296 | .spellzone-lab-help | font-size: 12px; font-weight: 700 | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/components/SpellZoneLab.vue:303 | .spellzone-lab-header h1 | font-size: 21px | C | Recette historique hors rôle B5 ; non promue. |
| BuildPlanner/src/compositions/buildGeometry.css:57 | .app-shell .quick-exotic-toggle > .q-icon | font-size: var(--bp-geo-s19) | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/compositions/buildGeometry.css:125 | .app-shell .search-icon-button .q-icon | font-size: var(--bp-geo-s21) | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/compositions/buildGeometry.css:126 | .app-shell .build-search-row .q-field__prepend > .q-icon | font-size: var(--bp-geo-s24) | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| BuildPlanner/src/compositions/buildGeometry.css:127 | .app-shell .search-filter-button .q-icon | font-size: var(--bp-geo-s19) | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| DofusCompanionUI/src/materials/catalogEdgeBlurScrollLab.css:15 | .catalog-edge-blur-scroll-lab__heading h4, .catalog-edge-blur-scroll-lab__case > strong, .catalog-edge-blur-scroll-lab__variant > strong, .catalog-edge-blur-scroll-lab__state > strong | font: var(--dc-type-content) | B | Témoin expérimental historique conservé, pas un contrat typo canonique. |
| DofusCompanionUI/src/materials/catalogEdgeBlurScrollLab.css:20 | .catalog-edge-blur-scroll-lab__heading p, .catalog-edge-blur-scroll-lab__state | font: var(--dc-type-content); line-height: 1.5 | B | Témoin expérimental historique conservé, pas un contrat typo canonique. |
| DofusCompanionUI/src/materials/catalogEdgeBlurScrollLab.css:31 | .catalog-edge-blur-scroll-lab__v5-heading p | font: var(--dc-type-content); line-height: 1.5 | B | Témoin expérimental historique conservé, pas un contrat typo canonique. |
| DofusCompanionUI/src/materials/catalogEdgeBlurScrollLab.css:47 | .catalog-edge-blur-scroll-lab__card > strong, .catalog-edge-blur-scroll-lab__v2-card-inner > strong, .catalog-edge-blur-scroll-lab__v3-card-content > strong, .catalog-edge-blur-scroll-lab__v4-card-inner > strong | font: var(--dc-type-content) | B | Témoin expérimental historique conservé, pas un contrat typo canonique. |
| DofusCompanionUI/src/materials/catalogEdgeBlurScrollLab.css:51 | .catalog-edge-blur-scroll-lab__card > span:not(.catalog-edge-blur-scroll-lab__card-icon), .catalog-edge-blur-scroll-lab__v2-card-inner > span:not(.catalog-edge-blur-scroll-lab__card-icon):not(.catalog-edge-blur-scroll-lab__v2-card-edge), .catalog-edge-blur-scroll-lab__v3-card-content > span:not(.catalog-edge-blur-scroll-lab__card-icon), .catalog-edge-blur-scroll-lab__v4-card-inner > span | font: var(--dc-type-content); line-height: 1.5 | B | Témoin expérimental historique conservé, pas un contrat typo canonique. |
| DofusCompanionUI/src/materials/catalogEdgeBlurScrollLab.css:55 | .catalog-edge-blur-scroll-lab__card-icon | font: var(--dc-type-content); line-height: 1 | B | Témoin expérimental historique conservé, pas un contrat typo canonique. |
| DofusCompanionUI/src/materials/catalogEdgeBlurScrollLab.css:56 | .catalog-edge-blur-scroll-lab__fragment-row | font: var(--dc-type-content); line-height: 1.5 | B | Témoin expérimental historique conservé, pas un contrat typo canonique. |
| DofusCompanionUI/src/materials/catalogEdgeBlurScrollLab.css:57 | .catalog-edge-blur-scroll-lab__fragment-row > .material-icons | font-size: 18px; line-height: 1 | B | Témoin expérimental historique conservé, pas un contrat typo canonique. |
| DofusCompanionUI/src/materials/catalogEdgeBlurScrollLab.css:58 | .catalog-edge-blur-scroll-lab__fragment-row--dense > strong | font: var(--dc-type-content) | B | Témoin expérimental historique conservé, pas un contrat typo canonique. |
| DofusCompanionUI/src/materials/frost.css:97 | .dc-quasar-action-adapter.dc-frost-action:not(.frost-action) .q-icon | font-size: var(--dc-action-icon-size); line-height: 1 | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| DofusCompanionUI/src/materials/frost.css:104 | .dc-frost-action--icon:not(.frost-action) > .material-icons | font-size: var(--dc-action-icon-size); line-height: 1 | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| DofusCompanionUI/src/materials/frost.css:180 | .dc-quasar-action-adapter.dc-frost-action--text:not(.frost-action) .q-btn__content | line-height: inherit | C | Recette historique hors rôle B5 ; non promue. |
| DofusCompanionUI/src/materials/frost.css:191 | .dc-frost-action--text:not(.frost-action) > .material-icons, .dc-quasar-action-adapter.dc-frost-action--text:not(.frost-action) .q-icon | font-size: var(--dc-action-text-icon-size); line-height: 1 | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| DofusCompanionUI/src/materials/frost.css:227 | .dc-menu-action > .material-icons | font-size: var(--dc-action-icon-size); line-height: 1 | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| DofusCompanionUI/src/compositions/denseStatLine.css:43 | .dc-dense-stat-line__icon > .q-icon, .dc-dense-stat-line__icon > .material-icons | font-size: var(--dc-dense-stat-line-icon-track-size); line-height: 1 | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
| DofusCompanionUI/src/compositions/inlineAction.css:3 | .dc-inline-action | font: var(--dc-type-content); line-height: var(--dc-type-content-multiline-line-box) | B | Contrat C5 explicitement gelé ; compatibilité dépréciée, pas un rôle B5. |
| DofusCompanionUI/src/catalog/InlineActionSpecimen.vue:17 | .catalog-inline-action-specimen | font: var(--dc-type-content); line-height: 1.5 | B | Contrat C5 explicitement gelé ; compatibilité dépréciée, pas un rôle B5. |
| DofusCompanionUI/src/catalog/UiCatalog.vue:1334 | .catalog-eyebrow | font: 900 10px/1 var(--dc-font-ui) | C | Recette historique hors rôle B5 ; non promue. |
| DofusCompanionUI/src/catalog/UiCatalog.vue:1569 | .catalog-dense-stat-icon | font-size: 18px; line-height: 1 | B | Glyphe/repère de représentation hors texte B5 ; métrique existante conservée. |
