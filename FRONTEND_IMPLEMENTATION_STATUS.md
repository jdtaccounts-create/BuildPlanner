# État d'implémentation frontend — BuildPlanner

> **Autorité :** statut des occurrences et compositions de BuildPlanner. Le
> statut du package commun `STABLE` reste exclusivement dans DofusCompanionUI ;
> son `IMPLEMENTATION_STATUS.md` ne contient ni notre roadmap ni nos COVERED.

## Preuves communes à toute occurrence déclarée

### Statut actuel — Search Item Card, 14 septembre 2026

**Search Item Card = COMPOSITION COVERED**, sur décision humaine explicite
après audit final : **A=11 / B=10 / C=0 / D=0**,
`SEARCH_ITEM_CARD_COMPLIANCE = PASS_WITH_LOCAL_JUSTIFICATIONS`.
UI réellement consommée : `b297138a073cc1f00c1fdf026fdffdcfc375d1fa`.
Les10 B restent **LOCAL JUSTIFIÉ** : notamment typo compacte SC1, anatomie et
capacités/pistes mesurées par carte, composition et projections métier locales.
Ils ne deviennent ni fondations ni nouvelle composition STABLE du package UI.

La certification couvre la carte et ses descendants participants en Search
globale et par slot : S1, Weapon Info, dégâts/effets d'arme, Conditions,
ItemSpecialEffect, effet724 dans son seul rendu actuel,616 modificateurs de
sorts, séparateurs, interactions/accessibilité et tooltips simples concernés.
Géométrie publique tooltip entière : `BORDERED_TOOLTIP_FRACTIONS = 0` ;
validation humaine Tauri acquise pour présentation, centrage, bords et thèmes.
Audit final :372 mesures tooltip (216 survols réels de sorts et156 contrôles
géométriques par dispatcher de métadonnées non interactives),168 rendus de
14 cartes dans12 configurations globale/slot ×3résolutions ×2thèmes.
Aucun nouveau wrap/crop/overflow, aucune régression des descendants ; ciblés
55/55, suite308/308, build/typecheck, validate/strict0, boundaries/governance/
diff PASS. Legacy698/dynamic30 inchangés. Preuves et limites dans
[l'audit final](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#search-item-card--composition-covered-14-septembre-2026).

**Search global = NON COVERED.** Les autres sous-zones/filtres et les consumers
dérivés, menus, conflits/remplacements, tooltips riches restent hors promotion.
Collision `PA / Panoplie du Blanc Pa Wabbit` et contraste de certaines icônes en
clair restent différés, sans correction ni validation implicite.
Le déclenchement d'une action de carte ne certifie pas le menu qu'elle ouvre.

### Actualisation catalogue — clôture technique du16 septembre2026

Offre3759,334 exclusions source-only,4093/4093 décisions résolues,0 unresolved.
L'effet724 n'est plus un lot d'offre à arbitrer :11 retraits décidés,10 objets
utiles conservés, ligne cosmétique omise du compact ; donnée source complète
conservée, pas de résolution des titres ni de mutation du corpus.
Outil/Pioche sont visibles par décision locale ; montures/certificats, Pk,
Vampyre/PO et les autres Conditions suivent leurs décisions documentées.
Les contrats visuels de carte ne sont ni modifiés ni promus par ce bilan.
La preuve de rendu datée du14 septembre ci-dessus reste celle de son périmètre ;
les deltas ultérieurs et leurs éventuelles réserves humaines restent dans les
audits spécialisés. Cette passe tests/docs n'en fabrique aucune validation.
Voir [clôture catalogue](research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#catalog_technical_closure_2026_09_16)
et [Conditions](research/frontend-audit/ITEM_CONDITIONS_SAFE_FIX_2026-09-15.md).

### Preuves historiques — avant clôture de la Search Item Card

Les mentions NON COVERED de la carte et les attentes humaines ci-dessous
restent des faits de leur passe datée ; elles ne remplacent pas le statut
actuel ci-dessus. La non-couverture de Search global demeure en vigueur.

**13 septembre — checkpoint B5 / Liquid / Search compact SC2.5, Search NON COVERED.**

UI poussée `806d41b738002a1e550ed772d6f6cf64b315bac3`, repin/install Git normal :
B5 canonique ; Liquid nullable-primary/identité DOM validé humainement.
Les décisions compact SC1→SC2.5 sont acquises. Conditions SC2.5 validées et
inchangées : uniquement échecs connus après équipement, warning Danger,
icônes dédupliquées, aria et comportement OU/inconnu préservés.
Unique delta final : `auto_awesome` remplacé par l'asset existant `dmgSort.png`
via le cache d'icônes ; `special.name` brut, descriptions complètes conservées.
Dimensions18/24/36, gaps4/5/8, texte12/700/18 projeté. Effect724 inchangé,
aucune confusion avec ItemSpecialEffect et aucun séparateur fantôme.

Validation sur le **package Git réellement installé**, sans injection : UI111/111,
Liquid19/19, runtime UI55 assertions ; BP255/255, ciblés Search/Bonus77/77,
build/typecheck, validate/strict0, boundaries/governance/diff PASS.
Legacy697/dynamic29 inchangés. QA108 cartes aux1920/2560/3840 dark/light,
0/2064 fractions structurelles,375 lignes S1/arme protégées, zéro overflow
nouveau ni nouvelle URL404 (18 routes optionnelles préexistantes).
Liquid : cinq cycles par thème en Edge isolé et cinq dans Tauri/WebView2,
targets recréées, temps GPU arrêté sans primary et repris à la fermeture.
Tauri affiche Crocobur avec asset chargé18×18, SHA identique au fichier source ;
warning Conditions/aria contrôlé sur Limbes. Pas d'erreur JS/WebGL/Vite.

Audit catalogue produit et versionné comme **audit seulement**, aucune exclusion.
NEXT appartient à PROJECT_STATE ; inspection humaine de la nouvelle icône utile,
aucune nouvelle promotion. Roadmap exclue et byte-identical ; drift OUI.
Preuves détaillées : audit Search, section checkpoint du13 septembre.

Les entrées datées ci-dessous décrivent les validations historiques de chaque passe ;
leurs attentes de retour humain/repin sont remplacées par le checkpoint ci-dessus.

**12 septembre — SC2.4, base antérieure conservée hors deltas SC2.5 ; NON COVERED.**

Gate PASS : rangée icône locale28 remplacée par la fondation dense qui taille
déjà son image, sans nouvelle métrique. Suppression du seul offset vertical
`sc21-icon-top` ; bloc50→40/66→53/100→80, gap réel4/5/8.
QA45 cartes,93 centres X égaux,0/2088 fractions,375 lignes S1/arme inchangées.
Séparateurs SC2.3, Conditions, header et géométrie horizontale préservés.
Audit sans écriture produit :21 lignes effect724 « Titre : #3 », une famille
de titres accordés, pas des ItemSpecialEffect privés de leur nom.75 vrais effets
nommés conservent nom et description ; aucune correction des21 descriptions.
Ciblés42/42, typecheck/strict0/boundaries PASS ; legacy697/dynamic29 inchangés.
Tauri/HMR5175 conservés ; validation humaine SC2.4 attendue, aucune promotion.
Sources et limites détaillées dans l'audit Search, section SC2.4.

**12 septembre — SC2.3, base antérieure conservée hors rangée Weapon Info ; NON COVERED.**

Deux seuls deltas : gap vertical Weapon Info via le dense-row-gap projeté4/5/8,
et séparateur SC2 appliqué aussi au premier bloc réel après le header.
Grille54→50/72→66/108→100 ; cellule fixe36/48/72 et géométrie horizontale intactes.
Rangée icône28 préservée : gap CSS4 mais distance image→ligne9 à1920.
Body absent :0 séparateur ; sinon un par bloc visible, sans ligne doublée/finale.
QA45 cartes aux trois résolutions,93 centres X égaux,0/2088 fractions et375
lignes S1/arme inchangées ; Conditions, spéciaux et header interne préservés.
Ciblés41/41, typecheck/strict0/boundaries PASS ; legacy697/dynamic29 inchangés.
Tauri/HMR5175 laissé actif ; pas de certification optique WebView2 automatique.
NEXT historique remplacé par SC2.4 ; aucun nouveau rendu Conditions / Effets spéciaux.

**12 septembre — SC2.2B, base antérieure conservée ; NON COVERED.**

Gate corpus769 validé : `20–21`35,109375px, Roboto12/700/18 tabulaire ;
31 formats, aucun inconnu. Cellules Weapon Info fixes36/48/72, icônes18/24/36,
aucune colonne Critique si probabilité source≤0. Gaps et rangée verticale inchangés.
À1920 :4 blocs168/marges3–3 ;3 blocs124/marges25–25, intérieur174.
QA66 cartes aux trois résolutions :150 centres communs exacts,0/2160 fractions,
3037 valeurs par résolution sans dépassement ;273 lignes S1/arme protégées.
Header, Conditions, effets spéciaux et modèles complets inchangés.
Ciblés47/47, typecheck/strict0/boundaries PASS ; legacy697/dynamic29 : retrait
du seul binding de placement individuel devenu inutile, sans baseline modifiée.
Tauri/HMR5175 conservés ; validation optique WebView2 réservée à l'humain.
UI et roadmap byte-identical. Détails et NEXT : audit spécialisé / PROJECT_STATE.

**12 septembre — SC2.1, témoin antérieur conservé dans les preuves ; NON COVERED.**

Coût/portée raccourcis au compact uniquement, vrais noms d'effets spéciaux
propagés sans supprimer les descriptions. Candidate icônes dense18 canonique,
sans changer pistes/gaps/rangées SC2 ; témoin28 conservé en captures isolées.
Ciblés38/38, typecheck/strict0/boundaries PASS ; legacy698/dynamic30 inchangés.
48 cartes aux trois résolutions : géométrie A/B égale, 273 lignes S1/arme et
Conditions inchangées, 0/1188 coordonnées fractionnaires. Tauri/HMR conservés ;
pas de certification optique WebView2 automatique ni nouvelle promotion.
Point de reprise dans PROJECT_STATE ; audit SC2 ci-dessous byte-identical.

**12 septembre — Search compact SC2 actif, NON COVERED, test humain attendu.**

Composition locale superposée à B5/SC1 : en-tête centré, séparateurs conditionnels,
mini-grille d'informations d'arme et résumé de conditions sans nouveau parser.
Pas de nouvelle fondation UI ni modification des relevés S1/arme SC1. Critique
condensé seulement à l'affichage ; formats source et bonus intégral conservés.
Ciblés26/26, typecheck/build/strict0/boundaries PASS ; QA réelle isolée aux trois
résolutions et aux deux thèmes. Legacy698/dynamic30 : +2 bindings géométriques
SC2 bornés signalés par le validateur, sans baseline/fingerprint/allowlist modifiée.
Tauri/Vite5175 conservés ; validation optique WebView2 réservée à l'humain.
[Preuves SC2](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#sc2--compact-local-12-septembre-2026).

**12 septembre — TYPOGRAPHY B5 CANONICAL : implémentation locale conservée.**

Heading14/900/20, Data14/700/18, Body12/500/18, Compact12/500/16 ;
projection indépendante des huit métriques physiques. Les consumers conformes
affectés (relevés, Allocation, FM, Tags/header, Bonus, Conditions et actions)
sont recontrôlés techniquement ; aucune promotion Search NON COVERED.
La validation perceptuelle finale B5 dans Tauri reste à faire par l'humain.
Library date8/700/10 reste C LEGACY / NON CONFORME (collision connue),
badges historiques conservés ; C5 focus et detailed filters hors périmètre.

QA réelle isolée : 21 états, 1596 fragments B5 conformes aux trois résolutions,
0/2700 fractions structurelles et Prospection0/0/0 pixel perdu. Data36/44,
quick64×32/pistes28/36, rangées/coques/espaces inchangés. La fixture C8b
pré-Geometry172px est remplacée par la géométrie publique réelle existante,
sans changement produit ni relâchement du test de capacité des libellés.
UI106/106, BP238/238, builds/typechecks/strict0/boundaries PASS ; legacy696,
dynamic28 inchangés. Aucun baseline/fingerprint/allowlist modifié.

Consommation pré-checkpoint explicitement autorisée : dist UI local copié
dans node_modules, 141/141 fichiers identiques. Le pin Git demeure6c4c434…,
sans prétendre identifier les bytes B5 locaux. Aucun staging/commit/push.
[Détails, reliquats et preuves](research/frontend-audit/TYPOGRAPHY_B5_CANONICALIZATION_2026-09-12.md).

### Checkpoint géométrique antérieur — avant B5 local

**11 septembre — GEOMETRY CANONIQUE : VALIDATION HUMAINE ET REPIN GIT.**

Le runtime utilise `compositions/buildGeometry`, sans variante expérimentale.
Le package UI canonique poussé est consommé depuis
`6c4c43407af0047df0036c42cd2a9941f646bc47` ; **CANONICAL_UI_REPIN EFFECTUÉ**.
L'exception locale DEV/QA n'est plus utilisée. Dist fonctionnel équivalent :
135 fichiers identiques, six écarts de génération scoped/minification du catalogue.
UI_LOCAL_READY = OUI ; BUILDPLANNER_LOCAL_READY = OUI.

Le D typographique est résolu : projection indépendante des références UI,
Label 14/21 → 19/28 → 28/42. **0/6 192 fractions structurelles** après correction
(123 avant), sans modifier bord/rim 1, matière, focus ou rayons. Search, Bonus,
mini-slots et titres mesurés dans l'app réelle aux 1920/1921/2560/3840.
Les centrages internes historiques et l'ancien détaillé restent hors ownership.

Les anciens COVERED touchés sont **recertifiés pour les impacts de cette migration** :
Bonus Pano, Conditions, Stats principales/secondaires, Dommages/Résistances,
Allocation, FM, Tags, header, bibliothèque et menus/actions. Preuves de l'app
réelle et fixtures DOM/CSS publiques distinguées dans
[BUILD_GEOMETRY.md](docs/BUILD_GEOMETRY.md#consumers--migration-et-recertification-locale).
Conditions : inset public 9, cartes 134 dérivées/slots 116 conservés,
16 témoins réels sans contradiction ; exception clavier inchangée.
FM : viewportTabbable=false intact. Tags : fixture quatre rangées de contrôles32,
hauteur170, ordre/workflow conservés. Bibliothèque : Search/Title32, rack38.
Validation humaine des consumers affectés acquise. Le rack Bibliothèque est
jugé trop haut et dégrade la relation gaps/boutons : dette visuelle non bloquante
du futur chantier Bibliothèque, **non corrigée** dans ce checkpoint.

Suite **238/238** (22 anciennes attentes/fixtures migrées), UI **101/101** ;
géométrie8/8, machine7/7, ordre/interop2/2, builds/typechecks PASS.
Validate/strict0, legacy696/dynamic28, boundaries/governance/diff PASS.
Le delta legacy692→696 est +13 bindings UI calculés moins9 constantes retirées ;
aucune baseline/fingerprint/allowlist modifiée, pas de nouvelle recette matière.
Search reste **NON COVERED** ; quick filters **B — LOCAL JUSTIFIÉ / NON COVERED**.
C5 focus/detailed filters/iconographie-Renvoi/renderer et <1920 restent différés.

NEXT après checkpoint : audit fondations visuelles **typographie → iconographie
→ rayons**, avant detailed filters et les autres sous-zones produit.
Checkpoint ciblé autorisé ; aucune nouvelle correction produit ni promotion Search.
Tauri/Vite5175 ouverts ; QA sans contrôle natif. DOCUMENTATION_DRIFT_PENDING OUI.

### Historique des certifications avant le diff géométrique local

**Geometry V5 — implémentée, EXPERIMENTAL / NON COVERED / HUMAN VALIDATION REQUIRED.**
Clarification acquise : seules les structures possédées par V5 doivent être
entières. Détaillé216,5/scrolls y290,5/h729,5 et centrages internes conservés.
V5 remplace V4 : facteur largeur/1920, nearest entier, résidus dans les seuls
gaps/gutters, border1 sans scale raster. Parité V3 fraîche1920 sans différence.
À2560 : shell16/555/11/1396/11/555/16, slots128, minis53, cartes256,
quick85×43/pistes37/48 ; centre19 espaces204, Search13 espaces140, sommes exactes.
À3840 : briques×2, gaps16, remainder0. V5_STRUCTURAL_FRACTIONS=0 sur6192
mesures incluant1921 ; fractions historiques exclues explicitement, pas effacées.
Filtres51/ordre, détaillé52/Hunter, interactions, Renvoi/pagination PASS.
Ciblés28/28, suite237/237, build/typecheck, strict0/legacy692/dynamic15,
boundaries/governance/diff PASS. Aucun statut COVERED sous-jacent promu par V5.
[Preuve et reprise V5](research/frontend-audit/EXPERIMENTAL_GEOMETRY_V5_2026-09-11.md).
NEXT : validation humaine dans Tauri sur écran2K. Tauri/Vite5175 conservés ;
QA isolée sans contrôle du bureau. UI/roadmap/rapports V0→V4 byte-identical.
Les validations V4 ci-dessous sont historiques, pas le runtime actif. Drift conservé.

**Geometry V4 — expérimentation DEV du 11 septembre 2026 : NON COVERED.**
V3 validée humainement à1920. V4 remplace uniquement sa couche runtime pour
centrer son canvas horizontal1920 commun à Build et Search, sans scaling.
`build-workspace` : largeur1920, marges inline auto, insets12 ; le shell natif
reste pleine largeur et conserve son fond. Aucun wrapper/offset par composant.
Aux1920/2560/3840 : offsets0/320/960 symétriques, Search x12/332/972 et w1896.
Parité exacte des mesures V3 à1920 pour Build équipé, Search et détaillé.
Positions relatives/dimensions inchangées sur les trois largeurs :
12/416/8/1048/8/416/12, centre1048, grille1032, cadre résultant408×512,
slots96, minis40, EXO128, actions32, Search cartes192, gaps8 et résiduel0.

**Filtres Search conservés — EXPERIMENTAL / HUMAN VALIDATION REQUIRED.**
51 boutons64×32, pistes28/36, ordre11/11/15/14, détaillé52 et machine inchangés.
QA isolée : états, molette/accélération/arrêt zéro, clic/Entrée/Espace et Tab,
interopérabilité détaillé, pagination72→144 et Renvoi conservés. La capacité
`-9999` reste tolérée pour le prototype, sans nouvelle décision ni correction.
Ciblés24/24, suite233/233, build/typecheck et validateurs verts ;
strict0/legacy693/dynamic14. Le +1 legacy correspond exclusivement à
`--bp-geo-canvas-width:1920px` (référence expérimentale autorisée).
[Preuve V4](research/frontend-audit/EXPERIMENTAL_GEOMETRY_V4_2026-09-11.md).
Aucune nouvelle cassure de centrage observée ; pas de travail vertical,
responsive<1920, renderer ou iconographie. Rapports V0/V1/V2/V3 byte-identical.
Tauri/Vite5175 laissés ouverts, sans contrôle natif ; V4 a ensuite été rejetée
humainement sur grand écran (mandat V5). Matériaux/UI, contrats, baselines et fingerprints
inchangés. Les certifications ci-dessous décrivent le mode sous-jacent SANS
expérience ; V4 ne les recertifie ni ne les promeut. Search reste NON COVERED.
DOCUMENTATION_DRIFT_PENDING OUI.

**Checkpoint Recherche riche — 10 septembre 2026 : validation humaine acquise.**
C1/C2/C3/C4/C6/C7/C8a/C8b/C9 validés selon leurs périmètres, sans audit global
de promotion. C5 : inline-action/rendu texte acquis, géométrie du focus différée.
Recherche reste **NON COVERED** ; filtres **NON COVERED**, prochain chantier
séparé. Bonus Pano et Conditions restent **COMPOSITION COVERED** ; exceptions
clavier Conditions / FM globale conservées. Section AC de l'audit Search fait
autorité sur les actualisations historiques ci-dessous.
UI package/lock/installation : `a15419b88cbf13ad20799514756ecdcae171be31`.
C9 : grammaire pilotée par icône, rôles12/700/1, valeur principale tabulaire,
libellé secondaire, description accessible complète ; aucune recomposition de
wrap. Preuve précédente :1 310 lignes aux179/243/371 sans crop/overflow.
Validation fraîche : ciblés101/101, suite220/220, build/typecheck, validate,
strict0/legacy691/dynamic14, boundaries, governance et diff verts.
DOCUMENTATION_DRIFT_PENDING OUI.

**FM / C8b — 9 septembre 2026 :** opt-out rail `viewportTabbable=false`
autorisé pour FM passive ; seul tabindex change, pas le layout/rail/texte.
Tab saute la zone ; molette et une/deux colonnes vérifiées en navigateur isolé.
Composition FM conservée avec l'exception clavier listée dans PROJECT_STATE.
**C8b FERMÉ sur les caractéristiques simples : Option A acquise**,55 noms
canoniques métier, unités/alias séparés, consumers migrés sans changement CSS.
Section X de l'audit Search supplante V/W : capacité dense/Bonus PASS,
7992 lignes de paliers,4093 items Search, aucun nouveau wrap S1 ; Conditions,
exos et invocations contrôlés (icônes découplées des noms, calculs inchangés).
Registre7/7, suite213/213, build, strict0/legacy691/dynamic14 et boundaries verts.
C8a validé ponctuellement et inchangé ; aucun D résiduel sur le registre C8b.
Recherche NON COVERED. Aucun changement UI, C1/C2/C5/C6/C7 ou Tags.
Les mentions C8b ouvert des actualisations historiques ci-dessous sont supplantées
par cet état ; C5/focus reste différé, DOCUMENTATION_DRIFT_PENDING OUI.

**Actualisation Liquid / C7 — 9 septembre 2026 : C7 FERMÉ, Search NON COVERED.**
Emprise trois colonnes et anatomie validées humainement. Dix pistes CSS égales,
gap8, sans helper floor/round : aux1920/2560/3840, viewport1862/2502/3782,
cartes179/243/371, reliquat0 et arêtes entières (filtres fermés). Hors références :
best-effort sur ce périmètre Search uniquement. Le masquage précédent est rejeté :
panneaux arrière peints et inert, mesure Bonus normale, émetteurs actifs et
Liquid blur10 restauré. Géométrie fermée et état métier inchangés en QA isolée.
X DcAction icon34 canonique : clic, focus, Entrée/Espace, global/slot, réouverture.
Tests204/204, build vert, strict0/legacy691/dynamic14 ; aucune baseline changée.
**C7 fermé sur sa grille :** filtres historiques NON COVERED hauts de216,5px,
viewport y307,5, explicitement hors clôture C7. Aucun changement des filtres.
**Edge-fade canonique intégré — 9 septembre :** UI
`a15419b88cbf13ad20799514756ecdcae171be31` poussée, package/lock/installation concordants.
Search globale/slot, Bonus gauche/droite et Conditions : viewport tabindex-1,
aucun ring de zone, même en focus programmatique ; props Bonus redondantes retirées.
Recertification ciblée Bonus et Conditions : **COMPOSITION COVERED conservée**.
Bonus Tab/Maj+Tab/reveal et molette verts,40/32/202, fade32/inset14 inchangés.
Search : parcours des contrôles du header vers les cartes sans arrêt viewport,
reveal, pagination72→144, molette et fermeture X opérationnels. Liquid reste peint
avec panneaux inert,22 émetteurs, un voile blur10, aucune modification des filtres.
Conditions passive : overflow242/362/1058px à1024×600/800×480/640×400 ; molette et
scroll programmatique intacts, aucun accès clavier de remplacement depuis Fermer.
Cette exception connue est acceptée, pas corrigée ni effacée de l'audit.
Suite204/204, build/typecheck, validate/strict0/legacy691/dynamic14, boundaries verts.
Section U de l'audit Search : preuves de migration ; S/T restent historiques.
QA headless sans contrôle du PC ; Tauri conservé pour validation humaine des trois
consommateurs, sans revendiquer une nouvelle certification optique WebView2.
C5/focus et C8/source globale des labels restent ouverts ;
DOCUMENTATION_DRIFT_PENDING OUI.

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
| Search Item Card — Search globale et par slot | COMPOSITION COVERED | Décision humaine du14 septembre2026 ; A11/B10/C0/D0, PASS_WITH_LOCAL_JUSTIFICATIONS. Carte et descendants participants : S1, Weapon Info, effets d'arme, Conditions, ItemSpecialEffect, rendu724,616 modificateurs, séparateurs, interactions/accessibilité et tooltips simples Search. UI `b297138a073cc1f00c1fdf026fdffdcfc375d1fa`, géométrie tooltip entière ; typo compacte SC1 et autres B restent locaux justifiés. `search-compact-card.test.ts`, `search-rich-choice.test.ts`, `item-spell-modifiers.test.ts`, `simple-tooltip-geometry.test.ts` ; [audit final](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#search-item-card--composition-covered-14-septembre-2026). Ne certifie ni Search global ni les consumers dérivés. |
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

**Actualisation ciblée Bonus Pano — 7 septembre 2026 :** UI
`11f730d56fcc864c8c827f1058fb87ecfedfd560`, package/lock/installation concordants.
**COMPOSITION COVERED, recertification ciblée focus/inset obtenue en navigateur.**
Pointer carte : aucun outline root ; clavier carte : son focus propre ; clavier
viewport : ring canonique1px/-1, Arrow/Page/Home/End opérationnels. Reveal et
deux scrolls conservés ; hosts202×878, bas1051, inset14 validé humainement,
cartes40/32/202 inchangées. A contrats UI, B géométrie/métier, C=0 / D=0 dans ce
périmètre. Aucun override local. Pas de nouvelle preuve optique WebView2 affirmée.
Preuve détaillée dans la section de reprise
du [rapport Bonus](research/frontend-audit/BONUS_PANO_AUDIT_2026-08-30.md).

## Chantier ouvert

### Actualisations historiques des8–9 septembre2026

Leurs anciens NEXT, fontes, SHA et mentions de carte NON COVERED ne décrivent
pas l'état actif. Les statuts actuels figurent en tête et dans le tableau ci-dessous.

**Actualisation C6 — 9 septembre 2026 : FERMÉ sur les descriptions du corpus
actuel, sans promotion Recherche.** Les six marqueurs techniques de Dofusteuse
958 / sort7331 et Tacheté7112 / sort18888 sont projetés en texte métier :
Eau/Terre/Air/Feu, noms référencés par ID catalogue. Même projection pour Search,
équipement, hover et conflits ; les descriptions affichées du simulateur la
consomment aussi, sans changer ses dépendances brutes ni les formatters C8.
QA réelle Search + hover en navigateur isolé, pas certification WebView2.
Les inconnus restent signalés : item introuvable avec ID ; sprite inconnu
conservé intégralement. Source catalogue et UI inchangés. Voir section P de
l'audit Search ; aucun autre C fermé par cette passe.

**Actualisation C5 / Bonus Tab — 8 septembre 2026 :** UI installé
`78e7c4af0a29b037d78296237cccc31d57e45afa`, checkpoint commun poussé et propre.
Panoplie Search consomme `.dc-inline-action` sur un vrai bouton ; C5 fermé
techniquement, sans promouvoir Recherche (**NON COVERED**). Idle et hover
inchangés, Focus canonique ; clic/Entrée/Espace ouvrent sans équiper.
Bonus Pano conserve **COMPOSITION COVERED après recertification ciblée** :
seuls ses deux viewports ont `viewportTabbable=false`. Tab/Shift+Tab parcourent
les quatre cartes réelles, reveal haut/bas, aucun ring parent, sortie sans
piège. Overflow63/107px à1080 et aucun overflow à1800 ;40/32/202, fade32,
inset14 conservés. Search/Conditions/autres scrolls restent au défaut `true`.
Ciblés59/59, suite194/194, build/typecheck et validateurs PASS, strict0,
legacy691/dynamic14 inchangés. Preuves navigateur isolé ; Tauri/WebView2 ouverts,
contrôle humain Panoplie/focus Bonus encore attendu. C1/C2/C3/C4/C6/C7/C8
inchangés ; source de vérité globale des libellés toujours OUVERTE.
L'audit Search section O et l'audit Bonus ci-dessous font autorité sur cette
actualisation ; les preuves des passes précédentes restent historiques.

**Recertification wrap — 8 septembre 2026 :** package/lock/installation UI
`0424865df531751fda7869b1941404862bee48af` (checkpoint documentaire de la règle).
Bonus Pano et Conditions conservent leur statut **COMPOSITION COVERED** après
recertification technique ciblée. Leurs noms autorisés au wrap consomment
`type-label-ui-multiline`, 14/800/1.5, sans changer pigment ni largeur.
Bonus : mono21/deux lignes42, cartes intrinsèquement +7/+14px, mini40/image32/
carte202 et hosts inchangés ; le LPT suit normalement les nouvelles hauteurs.
Conditions : mesure du nombre de lignes par le `line-height` résolu21 et non
par14, plafond4 conservé ; identité116 en deux pistes `minmax(min-content,1fr)`.
Noms1/2/3/4 lignes :21/42/63/84px ; pistes58/58,58/58,63/53,84/32. Aucun
chevauchement ni troncature, carte146 et image-slot116 inchangés. La catégorie
reste en Contenu UI monoligne12/700/1 (largeur max-content protégée par le solver).
Grille réelle témoin10cartes : quatre colonnes, largeur entière383,
`hasGeometryContradiction=false`. Scroll normal et overflow à400px, focus,
fade32, indépendant des deux piles, testés dans le navigateur isolé.
CSS/fontes réels dark/light et wrap naturel1–4 testés dans
`tests/wrap-line-height-contract.test.ts` ; suite194/194, build/typecheck,
validate/strict0, boundaries et gouvernance verts ; legacy691/dynamic14.
Tauri ouvert, **validation optique humaine de ces noms encore nécessaire**.
Les preuves historiques ci-dessus restent historiques ; aucune nouvelle capture
WebView2 n'est revendiquée. Search C1/C2/C8 inchangés, Search NON COVERED,
chantier global labels et dix rôles indéterminés toujours ouverts.

### Périmètres restant ouverts actuellement

| Famille | Statut | Faits et prochaine étape |
| --- | --- | --- |
| Search global / choix / filtres, hors Search Item Card certifiée | NON COVERED | La clôture de la carte n'est pas celle de l'ensemble Search. UI `b297138a073cc1f00c1fdf026fdffdcfc375d1fa` installée ; sous-zones/chantiers restants à certifier sous mandat distinct. Collision PA/Wabbit et autres dettes différées non traitées ; NEXT dans PROJECT_STATE. |
| Fiches/cartes dérivées, menus, conflits/remplacements et tooltips riches | EXPERIMENTAL / DEFERRED | Hors du périmètre Search Item Card certifié ; aucune couverture par analogie ni promotion du contrat commun `item-card`. |
| Responsive global et minima de fenêtre | DEFERRED | Ne pas les dériver automatiquement de la clôture Bonus Pano; ils exigent leur propre audit et décision humaine. |

L'ancien `DcExperimentalEdgeBlurScrollArea` demeure EXPERIMENTAL / DEPRECATION
CANDIDATE dans le package, pas dans le runtime BuildPlanner : zéro import,
paramètre ou marqueur de fragment expérimental consommé. Edge-fade sera
privilégié pour les prochains scrolls pertinents; le rail reste le défaut
historique de `DcScrollArea`. L'audit d'offre4093/4093 est clos ; Sync, asset
integrity, orchestration catalogue/import et Launcher restent DEFERRED,
hors de cette clôture. Aucun changement de baseline,
fingerprint ni allowlist pour cette certification.

Les certifications antérieures des compositions restent référencées sans
promotion ni changement de statut. Le smoke navigateur des trois menus,
Conditions, bibliothèque et dialogues imbriqués valide les plans et les actions
sans duplication de voile par panneau. Conditions garde son backdrop modal,
son DOM et ses règles propres, ainsi que son statut COVERED. La nouvelle passe
Search exclut désormais le footer de son mode ouvert. L'inset Bonus est validé
humainement et inchangé dans cette passe ; le focus partagé est désormais couvert
par les nouveaux smokes UI11f730d décrits ci-dessus, pas par les anciennes preuves.

## Règles de mise à jour

Mettre ce fichier à jour dans la même passe qu'une vraie évolution de statut :

1. source et tests de la composition ;
2. preuve de contrat public et validation proportionnée ;
3. décision humaine lorsqu'elle est requise ;
4. [PROJECT_STATE.md](PROJECT_STATE.md) si le point de reprise change.

Un ancien chat, une apparence similaire ou le passage d'un validateur ne suffit
jamais à ajouter un statut COVERED.
