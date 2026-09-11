# EXPERIMENTAL GEOMETRY V1

11 septembre 2026 — LOCAL / RÉVOCABLE / NON COVERED / HUMAN VALIDATION REQUIRED.

## Autorité et périmètre

Mandat humain Geometry V1 : Full HD1920, algèbre globale et filtres rapides
permanents ; pas une finition DA des compositions. HEAD BuildPlanner
`f528abd657a684c758480eb14650e0d2ef1b5b94`, UI installée/verrouillée
`a15419b88cbf13ad20799514756ecdcae171be31`, sans modification UI.
Startup et gouvernance lus avant travail, staging vide. Aucun commit/push.

Roadmap hors ownership, SHA avant/après :
`49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
DOCUMENTATION_DRIFT_PENDING OUI. Aucun accès d'écriture au corpus/Sync utilisateur.

V1 remplace la feuille et le flag DEV V0, pas deux couches concurrentes.
`experimentalGeometryV1 = import.meta.env.DEV` et scope racine unique
`.bp-experimental-geometry-v1`. Le rapport V0 reste byte-identical :
SHA `73BBB2338A2827E6C14BE9B3361CBE6162B27BFE588B722948F60BDE0A9498AB`.
L'ancien témoin passif `GeometryFilterCapacity.vue` est remplacé par
`GeometryQuickFilters.vue`. Aucune primitive, valeur ou exception UI promue.
Les certifications sous-jacentes ne valent pas certification du runtime V1.

## Axiomes et propriété des dimensions

Une source physique locale `--bp-geo-u:8px` ; gap=u, marge=1,5u ; EXO16u,
slot11u, mini5,5u, carte Search24u, filtre8u, action/hauteur4u.
Les macros416/400/1048/1880/1896 ne sont pas des constantes indépendantes.
Toutes les dimensions d'implantation sont extérieures, border-box.
La bordure est comprise dans la boîte. Les insets extérieurs8 de surfaces
bordées créditent la bordure commune1 dans leur padding intérieur7 ; aucune
addition/soustraction de bordure dans les équations entre voisins.
La recette matérielle commune reste propriétaire des contours/fonds/états.

## Mesures 1920×1080, DPR1

Navigateur Edge headless isolé, application réelle sur5175, polices chargées.
Build témoin en mémoire isolée :16 slots équipés, dont2 pièces Daïgoro et2 Instable,
EXO PA/PM. Aucun import/enregistrement dans la bibliothèque utilisateur.

| Zone | Formule / attendu | Runtime |
| --- | --- | --- |
| Somme des trois panneaux |1920−2×12−2×8=1880|1880|
| Workspace avec deux gaps |1880+16=1896|x12→1908, largeur1896|
| Latéral gauche |3×128+4×8=416|x12→428,416|
| Centre |1880−2×416=1048|x436→1484,1048|
| Latéral droit |416|x1492→1908,416|
| Frost latéraux |416−2×8=400|x20→420 et1500→1900,400|
| EXO |128 chacun, gap8|x20/156/292,128×34 ; hauteur inchangée|
| Slots principaux |88×88|16/16 à88×88 ; ordre métier conservé|
| Mini-slots Bonus |44×44|7 visibles à44×44 ; images32 inchangées|
| Carte Bonus |4×44+5×8=216|216, inset extérieur8, hauteur intrinsèque|
| Portrait |4 slots +3 gaps /5 slots +4 gaps|376×472, x772/y163→1148/635|
| Search |1920−2×12=1896|x12→1908,1896|
| Module rapide |4×64+3×8=280|x20→300,280|
| Résultats |8×192+7×8=1592|x308→1900,1592|
| Search complète |8×192+4×64+13×8=1896|résiduel0 ; arêtes X entières|

### Centre : distinction entre équation et topologie réelle

L'égalité arithmétique demandée `6×88+8×44+21×8=1048` est vraie, mais
**l'occupation effective1048 /21 gaps n'est PAS obtenue** avec la topologie
conservée. Le code réel a deux colonnes Bonus et six colonnes principales,
sept gaps de grille, et chaque carte Bonus contient quatre mini-slots,
trois gaps et deux insets. Donc :

`2×(4×44+5×8)+6×88+7×8 = 1016`.

Cela représente17 unités de gap/inset, pas21. Il reste32 dans le panneau1048,
distribués par le centrage historique :16 de chaque côté, hosts x452/1252.
Ce résiduel est une cassure du contrôle de capacité demandé, pas un succès
masqué par une compensation. Aucune insertion arbitraire de quatre gaps,
aucun space-between, aucun changement de topologie pour falsifier l'égalité.
Le test de variable `center-capacity=1048` prouve seulement le calcul ; il ne
certifie pas la consommation spatiale du centre. Reprise humaine requise.

Le portrait occupe exactement les quatre colonnes et cinq lignes restantes,
sans taille ni ratio autonome :376×472 (ratio≈0,79661), à8 des slots gauche,
droite et bas. Les colonnes latérales de cinq slots ont aussi472 de haut.
Renderer non retouché : client374×470, étendue scroll436×475, overflow hidden.
Cette étendue excédentaire62×5 est conservée et signalée (voir cassures).

### Latéraux

Stats principales400×124 ; Allocation400×298 ; secondaires400×102 ;
Dommages400×146 ; Résistances400×190 ; FM400×668 sur le témoin équipé.
Les contrôles/pistes/labels internes restent ceux du mode sous-jacent.
Aucune troncature de libellé détectée sur ce témoin à1920, sans prétendre
avoir recertifié tous les états/corpus. Aucune réparation Allocation/FM/scrolls.

### Header et Search field

Genre130×32, Nom200×32 (largeur intrinsèque existante/minimum200, non figée
nouvellement), Niveau114×32. Groupe460=130+8+200+8+114 dans1018 disponibles,
résiduel558. Actions icon concernées32×32, non les EXO rectangulaires.

Fragments réellement mesurés en12/700 : Homme42,515625, Femme40,21875,
Niveau37,265625 ; placeholder Nom71,654297 à sa police réelle.
Minima de contenu du témoin avec pistes/paddings/bordures actuels :
Genre87,03125 ; Nom89,654297 ; Niveau103,265625. Marges dans130/200/114 :
42,96875 /110,345703 /10,734375. Aucun nouveau choix de largeur/confort.

Barre Search fermée1018×32, ouverte simple1040×32, détaillée1022×32 à1920 :
logique de largeur conservée ;1022 est le choix préexistant, non un nouveau
dimensionnement V1. Zones marginales prepend/append Quasar encore40 de haut,
y+1 dans le contrôle32 : bas dépassant de9. Champ natif14px de haut,
y+10 (géométrie interne non remise à l'échelle opportunistement).

### Coexistence Search et panneau détaillé

Quatre colonnes rapides toujours visibles, y66 sans panneau détaillé et
y290,5 avec lui. Huit cartes192, gap8, insets8 ; pas de mode principal10cartes.
Le panneau détaillé historique restauré garde ses catégories/minimums,
52 filtres dont `effect:795` Arme de chasse. Il est ouvrable par le bouton
existant, sans redesign. Sa hauteur216,5 produit le Y fractionnaire290,5,
non corrigé ; les X restent entiers. Espace rapide disponible769,5 en détaillé,
colonne maximale592 (15×32+14×8), marge177,5. Aucune entrée rapide perdue.
Pagination réelle vérifiée72→144, Search globale et slots gardent le même
branchement de filtres ; moteur commun inchangé hors interop décrite ci-dessous.

## Contrôle rapide et machine d'état

Bouton natif local64×32, une seule coque du contrat CSS public
`DC_COMPACT_LABELED_NUMBER_CLASS`. Le composant Vue commun rend un `<label>` :
il n'est pas détourné en commande. Pas de prop/primitive UI ajouté.
Deux pistes32/32 partitionnent la boîte extérieure, bordure incluse.
Icône20 canonique non optimisée ; valeur Contenu UI12/700/1, tabular-nums.
Pas d'input, pas de label visuel ni de nouvelle saisie numérique clavier.
Bouton clavier Entrée/Espace = même reset/cycle que le clic ; nom accessible
complet avec caractéristique/état/minimum/instructions et icône décorative.

Ordre humain exact :11/11/15/14 entrées,51 uniques. Le helper ne contient que
les clés, pas un second vocabulaire ni moteur. Labels et assets viennent des
descripteurs actuels. Cas réel `vitality` sans préfixe pris en compte, les autres
clés via `keyword:` ;51/51 icônes chargées. Arme de chasse reste hors quick.

La machine préexistante `characteristicFieldButton.ts` est réutilisée sans
changement : neutre none / exclusion none / numérique (0 inclus), clic cycle
et reset, molette depuis rouge/neutre, accélération `acceleratedWheelStep`,
detent0 dans les deux sens. Séquence native observée :1,0,−1,−2,−4.
Minimum partagé `itemSearchStatRanges`, exclusion `itemSearchExcludedStatKeys` :
édition numérique détaillée sort d'exclusion, quick numeric préserve un maximum
préexistant, quick reset efface la contrainte. Interop contrôlée :detailed12
→quick12 puis resetquick→detailed vide. L'exclusion n'a volontairement pas de
représentation dans le vieux panneau : aucune refonte pour l'y ajouter.

États runtime dark/light : fond respectivementrgb(24,24,24)/rgb(243,243,243),
inchangé entre neutre/exclusion/numérique. Contour vert `--success`, rouge
`--dc-danger`. Valeur négative `--dc-data-state-negative`, contour vert conservé.
Focus clavier commun prioritaire : bord blanc dark/noir light, sans second
outline. Aucune règle UA `:focus-visible` n'empêche le retour au contour
numérique en modalité pointeur. Pas de modification du focus UI.

| Valeur réellement formatée | Largeur texte | Piste | Résultat |
| --- | ---: | ---: | --- |
| none |0|32|vide, distinct de0|
|0|6,890625|32|actif, vert|
|1|6,890625|32|actif, vert|
|-120|25,390625|32|tient, valeur rouge et contour vert|
|-9 999|33,765625|32|dépasse1,765625 ; clipping par la coque, non réduit|

Le signe mesuré est celui du formatter actuel (`-`), séparateur de milliers
espace fine insécable. Aucune réduction typo, aucun scaling ou correctif local
pour faire rentrer la dernière valeur. Interaction correcte != capacité validée.

## Renvoi et assets

Correctif préexistant `effectIconUrl` vers le cache characteristic pour
`STAT_ICON_FILES.reflectDamage` conservé. Bouclier du Stalak contrôlé :
`tx_return.png` naturel32×32, CSS18×18 chargé. Transparence historique :
bbox21×19 dans le PNG, soit11,8125×10,6875 visibles à18 ; petite perception
toujours présente, pas de correction. Aucun asset inventé/téléchargé.
Le préchargement DEV des descripteurs lit les caches existants quand Search
s'ouvre, il ne lance pas Sync. QA :93 réponses404 de chemins locaux candidats
ou JSON optionnel, résolues par les fallbacks existants pour les51 icônes ;
aucune exception JavaScript ni overlay d'erreur Vite. Ce n'est pas une assertion
« console entièrement silencieuse », ni une passe de réparation assets.

## Breakage map — aucune correction DA automatique

| ID | Zone | Disponible / nécessaire | Nature, cause et impact | Suite possible, NON APPLIQUÉE |
| --- | --- | --- | --- | --- |
| V1-01 | Centre1920 |1048 / topologie1016|Vide32,16 de chaque côté ;17 unités réelles contre21 théoriques. L'égalité de remplissage n'est pas certifiée.|Décider où appartiennent les quatre unités manquantes, ou revoir l'équation, pas inventer des gaps.|
| V1-02 | Portrait résultant |client374×470 / scroll436×475|Crop de contenu renderer sous overflow hidden ; dimensions découlant des slots, ratio≈0,79661.|Auditer cadrage renderer séparément après validation du cadre résultant.|
| V1-03 | Search32 |hauteur32 / zones Quasar40|Prépend/append dépassent de9 en bas ; contenu interne hérité non redimensionné.|Décision séparée sur les réservations internes du champ32.|
| V1-04 | Piste rapide |32 / -9 99933,765625|Dépassement1,765625 ; coque masque la fin. -120 tient. Aucune limite artificielle du moteur.|Décider capacité/format/physique après jugement humain.|
| V1-05 | Detailed historique |Y entier souhaité / Y290,5|Hauteur216,5 héritée, coordonnées verticales fractionnaires, X entiers.|Refonte distincte du panneau si souhaitée, aucun arrondi ajouté.|
| V1-06 | Search sous1920 |à1919 :1895 /1896|Premier déficit1px dès1919. Colonnes fixes, aucun shrink. À1800 déficit120.|Décision responsive future, pas de breakpoint ici.|
| V1-07 | Centre sous1888 |à1887 :1015 /1016|Dernier bord déborde1 ; à1888 occupation exacte sans marge. Dès1903, réservations latérales8 non toutes préservées (8/7).|Réconcilier la capacité avant toute stratégie plus étroite.|
| V1-08 | Search2560/3840 |2536/3816 /1896|Vide supplémentaire640/1920 à droite au-delà de l'inset8 ; huit cartes fixes.|Stratégie grands écrans à décider, aucun scaling.|
| V1-09 | Icône Renvoi |CSS18 / alpha11,8125×10,6875|Perception petite due à transparence historique ; asset fonctionnel.|Audit iconographique distinct, aucun zoom spécifique.|

Sur le témoin1920 : slots88, mini44/image32, Frost400 et contrôles header
conservés n'ont pas de nouvelle collision détectée. Cela ne ferme pas une DA
ni un audit corpus exhaustif. Aucune compression/typo/layout interne réparé.

## Autres largeurs : observation seulement

| Largeur écran | Latéraux | Centre | Portrait | Search | Surplus Search |
| ---: | ---: | ---: | --- | ---: | ---: |
|1920|416 chacun|1048|376×472|1896|0|
|2560|416 chacun|1688|376×472|2536|640|
|3840|416 chacun|2968|376×472|3816|1920|

Topologie centrale1016 inchangée : marges336/976 à2560/3840.
Pas de scaling×4/3 ou×2, ni breakpoint/clamp ajouté. Aux trois références,
X importants entiers ; détaillé ouvert conserve le demi-pixel Y. À1919,
centrage historique snap : marge16/15 ; à1903 :8/7 ;1889 :1/0 ;1888 :0/0 ;
1887 :0/−1. Ne pas conclure à une géométrie universelle sans cassure.

## Validation et preuves exportées

- Ciblés :23/23 (machine d'état, ordre/mapping, géométrie, Search/Renvoi).
- Suite complète :232/232, contre230/230 en V0. Aucun ancien test COVERED
  affaibli ; les contrats sous-jacents restent testés sans classe V1.
- Build/typecheck PASS ; avertissements Vite de chunks/imports dynamiques
  existants, pas une erreur produit.
- ui:validate et ui:validate:strict :0 erreur stricte /692 legacy /14 dynamic,
  identiques à la référence V0. Aucune baseline/fingerprint/allowlist touchée.
- ui:boundaries, governance:check, git diff --check :PASS.
- QA application réelle via Edge isolé : thème dark/light,51 icônes, none/0,
  positif/négatif/exclusion, clic/Entrée/Espace, focus, roue+detent,
  interop détaillé/quick et pagination72→144. Aucune exception JS nouvelle.

Preuves hors repo : `bp-geometry-v1-runtime.json` (mesures/flows),
`bp-v1-detail.json` (header, dark/light, petits seuils), runners voisins
`.cjs`. Les deux erreurs initiales du complément étaient des erreurs de sonde
(clic dans zone transparente ; thème sans dataset racine), corrigées dans la
sonde uniquement. Le dernier passage dark/light et seuils réussit.

Captures1920 exportées :

- A : `bp-v1-equipped.png` (16 slots équipés).
- B : `bp-v1-center.png`.
- C : `bp-v1-left.png`, `bp-v1-right.png`.
- D : `bp-v1-search.png` (51 rapides permanents).
- E : `bp-v1-detailed.png` (détaillé52 + rapides51).
- F/G/H/I/J : `bp-v1-positive.png`, `bp-v1-negative.png`,
  `bp-v1-excluded.png`, `bp-v1-zero.png`, `bp-v1-long.png` dans le même dossier.
- Focus : `bp-v1-focus.png`, `bp-v1-light-focus.png`.

Tauri DEV lancé directement avec `VITE_BONUS_PANO_SURFACE_COMPARISON=1`,
garde-fou Sync/updater conservé ; Vite5175 et BuildPlanner desktop laissés ouverts.
Pas de pilotage/capture de la fenêtre native, donc validation optique WebView2
à faire par l'humain ; les témoins exportés sont du navigateur isolé.

## Fichiers et délégation

V1 : `src/App.vue`, `src/main.ts`, `src/components/CharacteristicFieldButton.vue`,
`src/dev/experimentalGeometryV1.css`, `src/dev/GeometryQuickFilters.vue`,
`src/dev/geometryQuickFilters.ts`, `tests/characteristic-field-button.test.ts`,
`tests/experimental-geometry-v1.test.ts`, `tests/geometry-quick-filters.test.ts`,
ce rapport, PROJECT_STATE et FRONTEND_IMPLEMENTATION_STATUS.
Les fichiers expérimentaux V0 non suivis `experimentalGeometryV0.css`,
`GeometryFilterCapacity.vue`, `experimental-geometry-v0.test.ts` sont remplacés,
pas conservés comme couches actives ; le rapport V0 reste historique intact.
`src/style.css`, `tests/search-rich-choice.test.ts`, l'audit Search et le helper
d'état préexistants sont conservés dans leur état d'entrée. App/main et les
statuts déjà sales ont reçu uniquement les changements V1 décrits ici.

Un sous-agent Terra/high READ-ONLY, sans récursion : topologie,51 mappings et
interop. Utile pour confirmer le résiduel32, la distinction51 rapides/52 détaillés
et la sortie d'exclusion lors d'édition détaillée ; preuves critiques relues par le main.
Aucun agent Fast. Le main reste intégrateur.

NEXT : validation humaine de l'algèbre et des cassures V1. Pas de promotion,
pas de correction DA automatique, UI inchangée, staging vide, aucun commit/push.
