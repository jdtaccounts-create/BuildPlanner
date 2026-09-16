# Équipements de classe — sémantique et projection dédiée

13 septembre 2026 — **SEMANTIC_MAPPING_COMPLETE = OUI sur le snapshot audité**.
Implémentation locale, sans staging/commit/push. Search reste **NON COVERED**.
Les 95 équipements sont à conserver par décision humaine. Aucun calcul de
combat n'est modifié ; les autres files catalogue restent hors périmètre.

**État courant — 14 septembre 2026 : présentation actuelle VALIDÉE VISUELLEMENT
PAR L'HUMAIN**, sémantique descriptive et projection UI des 95 équipements /
616 modificateurs comprises. Voir la [clôture bornée](#validation-humaine-acquise--clôture-documentaire-bornée-du-14-septembre-2026).
Les attentes de validation consignées dans les anciennes passes sont conservées
comme historique ; elles ne restent pas bloquantes pour cette présentation.
Cette décision ne promeut ni Search globalement ni le contrat commun, et ne
valide aucune application des modificateurs au moteur de sorts/combat.

## Sources et gate avant code

- BuildPlanner HEAD `48deae85f88442879cb5e00019ac9eaf662e5128` ; les décisions
  d'offre locales précédentes restent intactes (4088 résultats, cinq retraits).
- UI consommée `806d41b738002a1e550ed772d6f6cf64b315bac3`, dépôt UI non modifié.
- `%LOCALAPPDATA%\DofusCompanionData\catalog\catalog.json` :
  SHA-256 `2bc456e55b8fa70541f1c1e3a5a478bf59c6bfd39b2d9563a985b3a224f72569`,
  21748 items ; schema2, Sync0.2.0, last_sync1788122516881.
- `effects.json:1785–1935` : définitions françaises281..297. `characteristics.json`
  confirme que characteristic0 existe aussi comme PV : la catégorie3 doit être
  interprétée avec la définition, jamais convertie en statistique S1.
- `DofusCompanionSync/src/main.rs:909` : `normalize_effects` conserve from/to,
  pas value. `:976–981` : `possibleEffects` reste intégralement disponible sous
  `possible_effects`. `:1129` : projection des définitions locales.
- `src/data/spellCatalog.ts` charge les données embarquées ;
  `src/data/generated/spellCatalog.ts` : source DofusDB, générée le
  `2026-08-08T09:37:06.467Z`. Noms issus des classes/variantes, pas d'une table
  manuelle. Ce millésime distinct est explicite ; aucune source live substituée.
- Ancienne perte : `itemVisibleEffects` refuse les caractéristiques non positives
  et `itemSpecialEffects` refuse les définitions sans show_in_tooltip. Ces deux
  fonctions restent inchangées. L'absence de tooltip n'est pas un motif d'exclusion.

L’inventaire réalisé avant tout code produit a établi95 équipements,616 lignes
et19 familles de modificateurs.
Contre-audit indépendant Terra/high, READ-ONLY, sans Git ni récursion ; toutes
les jointures, définitions et références critiques ont été recalculées par le main.
Aucune recherche externe nécessaire : les données locales suffisent pour l'affichage.

## Population et cohérence

95 items ; **19 panoplies × 5** ; **616 lignes et 616 sorts ciblés distincts**.
Chaque famille cible une seule classe, sans collision ni sort inconnu.

| Set | Famille | Classe | Items |
|---:|---|---|---:|
|81|Téméraire|Iop|5|
|82|Prince des voleurs|Crâ|5|
|83|Altruiste|Eniripsa|5|
|84|Innombrable|Osamodas|5|
|85|Vénérable|Enutrof|5|
|86|Intemporelle|Xélor|5|
|87|Exsangue|Sacrieur|5|
|88|Gouttière|Ecaflip|5|
|89|Criminelle|Sram|5|
|90|Sauvage|Sadida|5|
|91|Indestructible|Féca|5|
|92|Ethylique|Pandawa|5|
|217|Explosive|Roublard|5|
|218|Lunatique|Zobal|5|
|250|Submersible|Steamer|5|
|370|Transcendante|Eliotrope|5|
|392|Quadramentale|Huppermage|5|
|430|Enragée|Ouginak|5|
|515|Héritage|Forgelance|5|

### Paramètres communs prouvés sur 616/616

- Jointure `(item.id, effectId, from=diceNum)` : exactement une source brute.
- `#1` = sort ciblé via `from/diceNum`, pas un montant.
- `to=diceSide=0` partout : aucune plage numérique à interpréter.
- `#3` = `possible_effects.value`, pas `to`, ni `diceNum`.
- Pour282/288/289/297, value1 est une sentinelle ; le texte n'affiche pas +1.
- Le champ brut nommé `spellId` vaut **-1** partout ; il n'est pas la cible.
- `baseEffectId` n'est pas une clé fiable :293→402,295→524,297→501.
  L'ID de définition demeure `effectId`293/295/297.
- Tous les autres champs sont constants dans cette cohorte : duration/delay,
  effectTriggerDuration/modificator/random/order/targetId sont0, targetMask et
  triggers vides, triggerfalse ; mêmes flags et même zone technique. Aucune
  durée propre à un item ni paramètre variable supplémentaire à projeter.
  Ils restent dans les données brutes, sans application au combat.

## Table sémantique complète des IDs présents

Preuve commune : template local + jointure brute1:1 + nom/classe du catalogue
de sorts + recoupement des19 familles. **Confiance élevée pour la projection**,
pas certification des priorités/cumuls d'un moteur de combat.

| ID | Lignes | Définition brute | Opération / valeurs brutes | Exemple item → sort |
|---:|---:|---|---|---|
|281|217|`#1 : +#3 Portée maximale`|delta portée max +1/+2/+3|8619 →13139 Fracture : +2|
|282|80|`#1 : Portée modifiable`|flag activé ; sentinelle1|8629 →14742 Effraction|
|283|1|`#1 : +#3 Dommages`|bonus dommages +5, distinct des dégâts de base|8659 →24039 Main de Pandawa|
|286|62|`#1 : -#3 de relance`|delta délai -1/-2|8619 →13148 Conquête : -1|
|287|42|`#1 : +#3% Critique`|bonus critique25/30/35/40 ; % vient du template|8628 →12873 Lapement : +35%|
|288|35|`#1 : lancer en ligne désactivé`|contrainte désactivée ; sentinelle1|8629 →12943 Épidémie|
|289|97|`#1 : ligne de vue désactivée`|contrainte désactivée ; sentinelle1|8619 →13106 Pression|
|290|50|`#1 : +#3 lancer(s) par tour`|plafond +1|8632 →13529 Vent Empoisonné|
|291|26|`#1 : +#3 lancer(s) par cible`|plafond +1|8628 →12857 Réflexes|
|293|3|`#1 : +#3 dégâts de base`|delta dégâts de base +4/+6|8636 →32439 Flèche Ralentissante : +6|
|295|2|`#1 : -#3 Portée minimale`|delta portée min -3/-5|8660 →32438 Flèche d'Expiation : -5|
|297|1|`#1 : case occupée nécessaire désactivée`|contrainte désactivée ; sentinelle1|8645 →12724 Fulgurance|

Total616. Les définitions284/285/292/294/296 existent mais ont **zéro instance**
dans cette population. Aucun mapping produit de ces cas non attestés ajouté.
En particulier, aucune ligne coût PA actuelle ; ne pas en fabriquer une.

## Architecture et rendu — première projection, avant le prototype compact

`src/domain/itemSpellModifiers.ts` porte une projection pure dédiée :
identité de ligne, effectId, spellId/name, classId, kind, delta signé ou flag,
texte, état de résolution et sources normalisée/brutes. L'ordre est celui des
effets normalisés. Aucune conversion en S1 et aucune mutation de CatalogItem.

Le texte affiche le **template source intégral substitué**, y compris sa
ponctuation et `lancer(s)` ; aucune réécriture de vocabulaire ou unité. Le
catalogue est chargé paresseusement par l'import partagé existant (pas d'appel
réseau métier nouveau). Les lookup d'ItemSpecialEffect1175 restent indépendants.

Garde-fous : jointure manquante/ambiguë, définition changée, opération inconnue,
paramètres non conformes, nom absent/collision donnent une ligne explicite
« Modificateur de sort non résolu. », diagnostic et source conservés.
Chargement en cours donne une ligne d'attente par effet ; échec de chargement
reste explicite. Aucun ID brut utilisé comme solution finale, aucun effet
silencieusement perdu. Un rechargement de l'application permet de retenter un
chargement ayant échoué ; pas de boucle de retry pendant le rendu.

- **Search globale et slot** : propriété `spellModifiers` séparée ; paragraphes
  dans `search-rich-card__section` / `__section-content`. Rôle descriptif Body
  canonique12/500/18, projeté ; pigment principal et rythme dense existants.
  Aucun CSS ajouté/changé, aucune icône/géométrie/recette nouvelle. Séparateurs
  SC2 fondés sur les seuls blocs présents. La carte grandit intrinsèquement
  pour rendre les informations jusque-là absentes, sans changer ses pistes.
- **Équipement actif, hover, deux côtés d'un conflit, candidat de remplacement** :
  `ItemSpellModifierList` réemploie le conteneur descriptif existant et
  `dc-type-body`, avec nom de région accessible. Aucun style propre ; pas de
  réemploi du titre legacy ni d'icône ItemSpecialEffect. Ces voisins historiques
  ne sont pas promus/certifiés globalement par cette intégration.
- Conditions, Weapon Info, S1, dégâts d'arme, ItemSpecialEffect,724, matériaux,
  layouts SC2.5 et filtres ne changent pas. Aucune primitive/token/variante UI.

## Témoins bruts → texte final

Les tuples ci-dessous sont `(effectId, diceNum/from, diceSide/to, value)`.

| Classe / équipement | Brut | Texte final |
|---|---|---|
|Iop — Casque Keutumedi8619|281,13139,0,2|Fracture : +2 Portée maximale|
|Ecaflip — Chapeau Leufère8628|287,12873,0,35|Lapement : +35% Critique|
|Sram — Chapeau Grave8629|282,14742,0,1|Effraction : Portée modifiable|
|Crâ — Coiffe de Robbie Capuche8636|293,32439,0,6|Flèche Ralentissante : +6 dégâts de base|
|Pandawa — Sangle Huée8659|283,24039,0,5|Main de Pandawa : +5 Dommages|
|Sacrieur — Cape Ytale8645|297,12724,0,1|Fulgurance : case occupée nécessaire désactivée|

## Preuves / limites de validation

- Fixture test-only95/19/616, extraite du snapshot avec hash de provenance,
  vérifiée contre les données réelles par `verify-product.cjs` ; jamais importée
  par le produit. Aucun catalogue runtime nouveau.
- `tests/item-spell-modifiers.test.ts` :7 tests ; population, intégralité,
  cohérence des classes, booléens/deltas, baseEffectId, ordre, absence de mutation,
  changements source, chargeur, inconnus et non-confusion avec les autres familles.
- Ciblés Search/compact/offre/modificateurs : **43/43**. Suite **269/269**.
- Build/typecheck PASS ; validate/strict **0 erreur**, legacy**697** et
  dynamic**29**, inchangés ; boundaries/governance/diff PASS. Aucun changement
  baseline/fingerprint/allowlist. Warnings build préexistants de taille de chunk
  et imports Tauri mixtes, pas d'erreur.
- QA sur Vite5175, Edge headless isolé, aucune prise de contrôle du bureau :
  **570 cartes de classe /3696 lignes** (95×6états), plus24 témoins ordinaires,
  dark/light aux1920/2560/3840 ; largeurs192/256/384 intactes, zéro overflow
  horizontal, texte intégral sans clamp ; **0/20088 fractions structurelles**.
- Références ordinaires Crocobur20353, Potin13194, L'Ami Léhunui2367 et
  Gelano27284 : textes spéciaux, S1/armes et échecs Conditions identiques au
  témoin de checkpoint ;724 reste « Titre : #3 ». Les URL blob de session ne
  sont pas des IDs d'asset et sont exclues de la comparaison sémantique.
- Aucun pageerror/framework overlay. Les18 routes optionnelles404 sont
  exactement les préexistantes ; aucune nouvelle404.
- Dix fonctions métier antérieures comparées au HEAD : corps inchangés.
  Offre4088, cinq anciens IDs toujours accessibles dans les données,12Pattes
  présentes ; tests d'hydratation/import précédents PASS.

Les captures/mesures ne constituent pas une validation optique humaine de
Tauri/WebView2. Le rendu Search a été inspecté en navigateur isolé ; les cinq
autres points d'intégration sont protégés par câblage/tests, sans prétendre
recertifier leurs interactions complètes. Vite5175 reste disponible.

## Statut et reprise

Famille95 corrigée **sur ce snapshot pour la projection descriptive**, pas pour
l'application au moteur de sorts. Le classement DATA_ISSUE du rapport catalogue
initial demeure un fait historique ; ne pas réécrire ses comptes rétroactivement.
Attendre le retour humain sur ce rendu. Aucun trophée,724,Vampyre, autres items
ou exclusions traités. Search NON COVERED ; DOCUMENTATION_DRIFT_PENDING OUI.
Roadmap utilisateur et DofusCompanionUI préservés ; aucun staging/commit/push.

## Prototype compact — 13 septembre 2026, validation humaine requise

**EXPERIMENTAL / NON COVERED.** La décision humaine autorise uniquement le
test de la grammaire ci-dessous ; elle ne valide pas encore son rendu. Aucun
ajustement supplémentaire n'a été fait pour obtenir artificiellement zéro wrap.
La projection sémantique décrite plus haut reste byte-identical : texte source
intégral, signe, magnitude, booléens, références et diagnostics conservés.

`src/compositions/itemSpellModifierPresentation.ts` projette les seules formes
résolues. `ItemSpellModifierRow.vue` est partagé par Search et les cinq fiches
déjà raccordées à `ItemSpellModifierList.vue`. Chargement/inconnu restent
explicitement visibles. Le nom accessible de chaque ligne est le texte source
complet ; l'icône est décorative, aucune sémantique perdue pour le lecteur d'écran.

| Effect ID | Icône existante | Texte compact exact, n = magnitude source |
|---:|---|---|
|281|PO|`+n : Nom du sort (Maximale)`|
|282|PO|`: Nom du sort (Modifiable)`|
|283|Dommages|`+n : Nom du sort`|
|286|Durée|`-n : Nom du sort`|
|287|Critique|`+n% : Nom du sort`|
|288|PO|`: Nom du sort (Ligne désactivée)`|
|289|PO|`: Nom du sort (LDV désactivée)`|
|290|Sort|`+n : Nom du sort (Tour)`|
|291|Sort|`+n : Nom du sort (Cible)`|
|293|Dommages|`+n : Nom du sort (Base)`|
|295|PO|`-n : Nom du sort (Minimale)`|
|297|Sort|`: Nom du sort (Case occupée)`|

Les cinq fichiers viennent de `DofusCompanionData/icons/effects/`, lus par
`loadEffectIcons`, jamais générés/copiés/modifiés : `po.png`, `dommages.png`,
`tour.png`, `critique.png`, `dmgSort.png`. Provenance sémantique :
`App.vue` / `STAT_ICON_FILES` pour Portée, Dommages et Critique ;
`SpellSimulator.vue` / effet1075 « tours d'envoûtements » pour `tour.png` ;
ItemSpecialEffect SC2.5 déjà validé pour l'usage Sort de `dmgSort.png`.

Le layout réutilise le flux existant des effets d'arme : piste icône dense,
gap dense, puis valeur et libellé dans le texte résiduel. Pas de piste S1
36/44 : ces contrats excluent signe plus et unité. Pas de minimum nouveau.
Piste18/24/36, gap4/5/8 ; alignement grid center ; valeur principale tabulaire,
libellé secondaire via dense-data. Réduire une relance/portée minimale n'est
pas un malus : aucun état Negative/Danger déduit du signe. Les booléens
n'affichent pas une fausse valeur1. Le % critique reste attaché à la valeur
conformément à cette décision, sans changer les pourcentages S1.

Search reprend la taille SC1 :12/700/18,16/700/24,24/700/36 ; les autres
fiches utilisent Data B5 (14/700/18 à la référence). Aucun nouveau rôle UI,
matériau, token, ellipsis, crop, scale ou substitution de contenu par tooltip.
Les paragraphes devenus compacts sont le seul delta ; carte, autres sections,
rythme dense, séparateurs et style global restent inchangés.

### Mesures exhaustives réelles

Edge headless isolé, sans contrôle du bureau/profil utilisateur. Tous les616
textes comparés au helper réel,95 cartes ×3résolutions ×2thèmes ; dark/light
identiques. Largeur requise mesurée en DOM max-content avec la fonte réelle,
plus piste icône/gap ; nombre de lignes = hauteur du texte / line-box.
Les largeurs de glyphes fractionnaires ne sont pas des fractions structurelles.

| Viewport | Carte / ligne / texte utile | Avant 1/2 lignes | Après 1/2 lignes | >2 | Zéro wrap |
|---:|---|---|---|---:|---|
|1920|192 /174 /152|297 /319|414 /202|0|NON|
|2560|256 /232 /203|297 /319|417 /199|0|NON|
|3840|384 /350 /306|308 /308|420 /196|0|NON|

À1920 :117 wraps supprimés, zéro nouveau wrap, gain net36,68%. À2560 :
120 supprimés (37,62%) ; à3840 :112 (36,36%). Le gain ne vaut pas validation.
Zéro overflow/crop, aucun nom tronqué ; **0/49656 fractions structurelles**.

Causes exclusives à1920 : **A=1**, **B=0**, **C=201**, **D=0**.
A : Anneau Pwal8724, « La Surpuissante Transmutée » mesure154,421875px
pour152px utiles, avant ajout du signe/valeur/ponctuation. B signifie que le
qualificatif seul dépasserait la piste ; ce n'est jamais le cas. Les201C
dépassent par la combinaison entière. Pire ligne : Anneau Hell8722,
`: Concentration de Chakra (Ligne désactivée)`,264,203125px requis pour174,
soit90,203125px d'excès. Les textes/parenthèses restent inchangés après mesure.

| ID | Occurrences | Wraps1920 /2560 /3840 |
|---:|---:|---|
|281|217|78 /77 /76|
|282|80|29 /29 /29|
|283|1|0 /0 /0|
|286|62|4 /3 /3|
|287|42|0 /0 /0|
|288|35|26 /26 /26|
|289|97|49 /49 /48|
|290|50|8 /7 /6|
|291|26|3 /3 /3|
|293|3|2 /2 /2|
|295|2|2 /2 /2|
|297|1|1 /1 /1|

Blocs intrinsèques, gaps internes inclus, hors header/séparateur/padding :

| Item | 1920 avant→après | 2560 avant→après | 3840 avant→après |
|---|---|---|---|
|Cape Hulco8648|316→262|419→347|632→524|
|Heaume Erik27551|316→298|419→395|632→596|
|Chapeau Grave8629|298→280|395→371|596→560|
|Coiffe Ainte12385|298→280|395→371|596→560|
|Cape Sulhit8643|280→208|371→275|560→416|
|Cape Ytale8645|280→190|371→251|560→380|


### Validation et limites du prototype

- Modificateurs9/9, dont616formes exactes, immutabilité et fallback.
- Suite271/271 ; build/typecheck, validate/strict0, boundaries/governance/diff PASS.
- Legacy697/dynamic29 inchangés ; aucune baseline/fingerprint/allowlist modifiée.
- Snapshot/fixture95 identiques ; offre4088, cinq retraits et12Pattes préservés.
- Dix fonctions métier préexistantes inchangées ; Conditions, ItemSpecialEffect,
  724, S1/armes et Weapon Info protégés par suite et témoins runtime identiques.
- Aucun pageerror/overlay Vite/nouvelle404 ;18routes optionnelles404 antérieures.
- Les mesures exhaustives portent sur Search. Fiches : composant commun et
  câblage protégés, sans recertification globale de leurs interactions legacy.
- Tauri existant et Vite5175 conservés ; pas de contrôle du bureau ni de
  certification optique WebView2 prétendue. Le rendu final exige l'inspection humaine.

**HUMAN_VISUAL_VALIDATION_REQUIRED = OUI.** Aucun chantier suivant,
aucune promotion Search, aucun staging/commit/push. UI et roadmap préservés ;
DOCUMENTATION_DRIFT_PENDING OUI reste préexistant.

## Icône du sort à la place du nom — 13 septembre 2026

**PROTOTYPE VISUEL EXPÉRIMENTAL, NON COVERED, NON CLÔTURÉ.**
**HUMAN_VISUAL_VALIDATION_REQUIRED = OUI.** Ce mandat remplace seulement
le nom visible par l'icône du sort, sans valider définitivement cette grammaire.
L'alignement quatre pistes et les douze formes du tableau précédent restent
la référence. Aucun autre chantier catalogue ni correction des alias Search.

### Gate assets, avant modification du rendu

Recalcul sur le catalogue local de même SHA2bc456e… et les vrais helpers :
95 équipements, **616 références /616 résolues /0 manquante /0 ambiguë**.
616 spellId et616 iconId distincts ; chaque PNG est valide et mesure96×96.
Contre-inventaire indépendant Luna/high READ-ONLY : même mapping, digest trié
spellId:iconId `bfe82261d1d936473b362adf7a2598b8c1da9ddc2e3f225de261808b137e9e6b`.

Source réellement utilisée : **assets embarqués du repo**, pas le stockage
commun AppData pour cette famille. `public/spell-icons/{iconId}.png`, copiés
par le build Vite vers `dist/spell-icons/`, embarqué par Tauri. Réutilisation
exacte de la route locale `/spell-icons/{iconId}.png` de
`SpellSimulator.vue:spellIconPath`. Le catalogue de sorts conserve son origine
DofusDB et sa génération du8août2026. `sync-spell-catalog.mjs` documente le
téléchargement historique, mais **n'est ni exécuté ni appelé au runtime**.
Aucune nouvelle URL distante, copie d'asset, Sync ou donnée modifiée.
Le resolver Sorts existant n'a pas de fallback image : aucun pictogramme
générique n'est ajouté. Sans iconId résolu, le nom reste visible défensivement ;
un fichier futur manquant exige une nouvelle investigation, pas un remplacement
silencieux. Le test de contrat contrôle les616 PNG réellement embarqués.

### Projection visuelle et découverte

- Le domaine transmet seulement `spellIconId` en plus des références existantes.
  Les doublons identiques sont toujours fusionnés ; des iconId contradictoires
  restent ambigus. Texte source, noms, valeurs, signes et booléens sont conservés.
- `compactItemSpellModifier` conserve aussi sa chaîne complète ; il fournit
  seulement la route locale à la vue. Douze effectIds/qualificatifs inchangés.
- DOM : **icône effet | valeur | : | icône sort + qualificatif éventuel**.
  Valeur vide réelle pour les booléens, mêmes subgrid/pistes mesurées/indentation.
  Le qualificatif remplit le résiduel de la quatrième piste ; pas de fraction
  structurelle issue d'une largeur intrinsèque de glyphes ni de gap fantôme.
- Une seule taille testée : fondation dense18, projetée24/36. La taille roomy24
  de référence dépasserait la line-box18 ; elle n'est pas imposée à la rangée.
  Search12/700/18,16/700/24,24/700/36 et gap dense4/5/8 restent inchangés.
- Nom complet dans l'`aria-label` source de la ligne. Images décoratives,
  aucun nouveau bouton/Tab stop. `data-app-tooltip=spellName` réemploie le
  dispatcher global et **DcTooltip plain stable**, sans tooltip riche local.
- Particularité Search : le contenu est `pointer-events:none` au-dessus du
  bouton d'équipement. Seule l'image du sort devient survolable ; son clic
  remonte depuis la grille vers la commande `equip` existante. QA par vrai
  clic : Cape Hulco8648 équipée dans le navigateur jetable ; aucun brouillon
  Tauri/utilisateur touché. Panoplie, clic sur le reste de carte et clavier natif
  gardent leurs handlers. Aucune recette de pressed/focus n'est ajoutée.

### Mesures finales, comparaison à l'alignement précédent

95 cartes/616 lignes par état, Edge headless isolé, DPR1. Dark/light identiques.
Cartes192/256/384, quatre pistes et leurs largeurs, valeurs à droite, assets
d'effet, qualificatifs, textes accessibles et autres sections conservés.

| Viewport | Avant simples/doubles/triples | Après simples/doubles/triples/>3 | Zéro wrap |
|---:|---|---|---|
|1920|308/299/9|581/35/0/0|NON|
|2560|316/292/8|581/35/0/0|NON|
|3840|320/289/7|581/35/0/0|NON|

**ZERO_WRAP_1920 = NON.** Les35 doubles sont10 « Ligne désactivée » (288)
et25 « LDV désactivée » (289). Leurs textes restent intégraux ; aucune réduction
pour atteindre artificiellement zéro wrap. Zéro overflow/crop/ellipsis,
**0/106272 fractions structurelles** sur les six états (boîtes, pas glyphes).
Les images du sort commencent au même X dans chaque carte ; leur taille suit
la line-box existante. Le qualificatif wrappe après l'image dans la même piste.

Hauteur des blocs de modificateurs, gaps compris, avant→après :

| Témoin |1920|2560|3840|
|---|---|---|---|
|Cape Hulco8648|262→172|347→227|524→344|
|Heaume Erik27551|298→172|395→227|596→344|
|Chapeau Grave8629|298→172|371→227|560→344|
|Coiffe Ainte12385|316→172|395→227|560→344|
|Cape Sulhit8643|262→208|347→275|524→416|
|Cape Ytale8645|262→172|347→227|488→344|
|Anneau Hell8722|174→84|231→111|348→168|
|Anneau Pwal8724|222→150|294→198|444→300|

### Validation, limites et reprise

- Ciblés67/67 ; modificateurs13/13 ; suite305/305. Build/typecheck,
  validate/strict0, boundaries/governance/diff PASS ; legacy698/dynamic30
  inchangés. Aucune baseline/fingerprint/allowlist modifiée.
- `runtime.json` protège les616 projections et leurs textes accessibles,
  les axes/pistes, typographies, Qualificatifs et les témoins ordinaires
  Crocobur/Potin/L'Ami Léhunui/Gelano ; S1/armes, Conditions, ItemSpecialEffect,
  724, séparateurs et Weapon Info restent inchangés.
- `lifecycle.json` : resize1920→2560→3840→1920 sans remontage, remplacement
  des groupes puis retour, tooltip réel, clic sur icône→équipement PASS.
  Aucune pageerror, overlay Vite ou nouvelle404 ; les18 routes optionnelles
  préexistantes restent les seules404. Les captures `dark/light-{id}.png`
  montrent les huit témoins denses et les cas critique/dégâts/minimum ;
  `dark/light-tooltip.png` montre le nom retrouvé au survol.
- Reconnaissance des petites images, hiérarchie entre les deux icônes et
  confort sans nom visible : **jugement humain encore nécessaire**, pas
  déduit des dimensions96→18 ou des tests. Contraste des anciens assets en
  clair connu/différé, inchangé ; pas de certification optique automatique.
- Tauri existant et Vite/HMR5175 conservés, aucun contrôle du bureau réel.
  Les preuves visuelles sont issues du navigateur isolé ; les fiches réemploient
  le composant partagé sans recertification globale des vues legacy.
- Search aliases conservés, cinq retraits et12Pattes protégés par tests.
  **SEARCH_FILTER_TOKEN_COLLISION = PA / Panoplie du Blanc Pa Wabbit** reste
  DOCUMENTED + DEFERRED, sans correction. Roadmap/UI/AppData byte-identical ;
  DOCUMENTATION_DRIFT_PENDING OUI reste préexistant. Aucun staging/commit/push.

**NEXT historique supersédé par la grammaire sort → effet du14 septembre,
documentée en fin de ce fichier ; aucune clôture visuelle acquise.**
Ne pas clore les équipements de classe ni ouvrir une autre file catalogue.

## Alignement par carte — 13 septembre 2026

**EXPERIMENTAL / NON COVERED ; HUMAN_VISUAL_VALIDATION_REQUIRED = OUI.**
Décision humaine : conserver exactement les douze textes et les cinq assets du
prototype compact, accepter les wraps et aligner icône / valeur / `:` / libellé
sur quatre colonnes réelles. ZERO_WRAP n'est plus un critère de DONE.
Le contraste des icônes claires, notamment `tour.png`, reste connu, différé et
non bloquant ; aucun asset, filtre ou couleur n'est changé.

### Référence et ownership

- `src/style.css` / `.search-rich-card__stats`, `__stat-rows`, `__stat` :
  grille par carte avec piste numérique intrinsèque partagée par `subgrid`,
  valeur à droite/nowrap, libellé résiduel pouvant wrapper.
- `dense-stat-line` commun : ordre icon-first, alignement grid center,
  fondations icône dense et micro-gap. Ses capacités36/44 ne sont pas reprises :
  elles décrivent des nombres purs, sans `+` ni `%`, et son ellipsis ne convient
  pas à la présente famille. Les modificateurs ne deviennent pas S1.
- Design System §7.1 et `deriveConditionIssueColumns` : méthode
  `ceil(max(renderedWidth))` par groupe. Réutilisation de cette méthode, pas
  des constantes de géométrie spécifiques à Conditions.

`ItemSpellModifierRows.vue` possède une grille commune utilisée par Search et
`ItemSpellModifierList` (les cinq fiches déjà câblées). Chaque ligne garde son
paragraphe et son nom accessible source intégral. Quatre enfants dans l'ordre
DOM : icône décorative, valeur, ponctuation secondaire, libellé secondaire.
La valeur booléenne est une vraie cellule vide, sans caractère d'espacement,
valeur1 ni caractère invisible. Le `:` n'est plus dans le bloc qui wrappe.

Les pistes valeur/ponctuation sont les maxima des `Range` du texte réellement
rendu dans **cette carte**, arrondis à l'entier supérieur. Lecture groupée,
calcul, puis un binding de style idempotent. ResizeObserver, resize viewport,
changement des modificateurs et chargement des fontes invalident la mesure ;
RAF/listeners/observer sont nettoyés au démontage. Pas de polling, de largeur
en ch, de valeur physique arbitraire ni de table par effectId.

Les lignes utilisent `subgrid`, valeur à droite et libellé `minmax(0,1fr)`.
Les trois espaces inline consomment `--dc-dense-inline-gap`. La typographie
et les pigments ne changent pas : Search12/700/18 projeté, fiches Data B5,
valeur principale tabulaire, libellé/ponctuation secondaires. Aucun état Negative
déduit du signe. Le rythme vertical est hérité du conteneur déjà présent :
dense4 projeté dans Search ; gap historique des fiches conservé sans migration.

### Mesures exhaustives et comparaison au compact précédent

Edge headless isolé, DPR1, sans profil utilisateur ni contrôle du bureau.
95 cartes /616 lignes au total par état ; six états dark/light, trois largeurs.
Les résultats des deux thèmes sont identiques. Pour **chaque carte** :
`icon_x_unique=1`, `value_x_unique=1`, `value_width_unique=1`,
`colon_x_unique=1`, `label_x_unique=1`. Les lignes booléennes et numériques
partagent les mêmes bornes. Valeurs alignées à droite ; tous les rectangles
de lignes texte successives commencent exactement au X du libellé.
Aucune tolérance ajoutée : égalité stricte des axes et pixels structurels entiers.

| Viewport | Pistes valeur observées | Piste `:` | Largeur libellé | Avant 1/2/3 lignes | Après 1/2/3 lignes |
|---:|---|---:|---|---|---|
|1920|12 /14 /30|4|110 à128|414 /202 /0|308 /299 /9|
|2560|16 /18 /39|5|149 à172|417 /199 /0|316 /292 /8|
|3840|24 /27 /59|7|224 à259|420 /196 /0|320 /289 /7|

Ces capacités sont des résultats de mesure, jamais des nouveaux tokens.
La cohérence par carte réserve le maximum numérique aux booléens et aux
petites valeurs ; le libellé conserve cette indentation sur toutes ses lignes.
Il dispose donc de moins de largeur que le flux inline antérieur :106/101/100
nouveaux wraps, aucun wrap supprimé ;115/109/107 lignes physiques ajoutées.
Ce delta est exposé pour jugement humain, pas compensé par une abréviation.
Aucune ligne ne dépasse trois lignes. Zéro crop/ellipsis/overflow ;
**0/94008 fractions structurelles**. Les largeurs de glyphes brutes restent
fractionnaires, sans contaminer les pistes ou leurs coordonnées.

Hauteurs du bloc de modificateurs, gaps compris, hors identité/séparateur :

| Item |1920 avant→après|2560 avant→après|3840 avant→après|
|---|---|---|---|
|Cape Hulco8648|262→262|347→347|524→524|
|Heaume Erik27551|298→298|395→395|596→596|
|Chapeau Grave8629|280→298|371→371|560→560|
|Coiffe Ainte12385|280→316|371→395|560→560|
|Cape Sulhit8643|208→262|275→347|416→524|
|Cape Ytale8645|190→262|251→347|380→488|

Anneau Hell8722 conserve « Concentration de Chakra (Ligne désactivée) »
sur trois lignes dans la piste label. Anneau Pwal8724 conserve son nom complet,
sans reprise du texte sous l'icône/valeur/ponctuation. Témoins mixtes réellement
présents : Sangle Holon8655, Charentaises à poils8664, Tong Aclou8669,
Chapeau Lithique8635, Anneau Raille8721, Chaussures Lepon-Davignon8726 ;
chacun combine valeur courte, %, négatif et booléen. Capture dédiée Holon.

### Validation, préservation et limites

- Modificateurs **12/12** :616 projections, douze formes exactes, fallback,
  immutabilité, calcul de pistes, vrai CSS/subgrid en Roboto dark/light et
  projection1920/2560/3840/1920. Harnais navigateur ajusté pour le helper
  `__name` émis par tsx, sans changement de règle produit ni tolérance.
- Suite **274/274**, build/typecheck, validate/strict0 et boundaries PASS.
- Legacy **697→698**, dynamic **29→30** : unique nouveau signal
  `ItemSpellModifierRows.vue`, `:style="columns"`, DYNAMIC_STYLE_UNRESOLVED.
  Il ne contient que les deux pistes géométriques mesurées ; aucune matière.
  Aucun changement baseline/fingerprint/allowlist, aucun nettoyage adjacent.
- QA réelle :616 textes compacts/source/aria exacts, mêmes cinq icônes chargées,
  cartes192/256/384 inchangées ; aucune erreur page/Vite ou nouvelle404.
  Les18 routes optionnelles404 préexistantes restent identiques.
- Resize réel1920→2560→3840→1920 sans remontage, puis remplacement des groupes
  via Search et remontage : recalcul automatique exact, aucune erreur runtime.
- Offre4088, cinq retraits et12Pattes conservés ; fixture95 identique au snapshot.
  Domaines métier, dix fonctions App préexistantes, Conditions, ItemSpecialEffect,
  724, Weapon Info, S1/armes et autres sections/styles SC2.5 inchangés.
- Les mesures exhaustives concernent Search. Les fiches partagent la même
  grille et gardent leur câblage, sans recertification globale des vues legacy.
- Tauri existant/Vite5175 conservés ; aucun contrôle de fenêtre/clavier/souris.
  La validation optique humaine WebView2 n'est pas remplacée par la QA Edge.

Aucun sous-agent :
finition locale séquentielle, sans branche indépendante utile.

**NEXT historique remplacé par le prototype icône du sort documenté plus haut :
alignement, booléens et indentation conservés ; nouveau retour humain requis.** Aucun autre chantier catalogue, aucune correction des
icônes claires, aucune promotion ni opération Git. Roadmap/UI préservés ;
DOCUMENTATION_DRIFT_PENDING OUI reste préexistant.

## Grammaire sort → effet → valeur optionnelle — 14 septembre 2026

**PROTOTYPE EXPERIMENTAL / NON COVERED / NON CLÔTURÉ.**
**HUMAN_VISUAL_VALIDATION_REQUIRED = OUI.** La décision humaine remplace
uniquement la grammaire du prototype d'icône précédent. Les sections précédentes
restent des preuves historiques, pas la description de son DOM actuel.

### Structure, rôles et sources

- `ItemSpellModifierRows.vue` : grille externe à deux pistes d'icône dense,
  puis résiduel `minmax(0,1fr)` ; chaque ligne partage ces axes par subgrid.
  Même gap inline et rythme vertical hérité de Search/fiches.
- `ItemSpellModifierRow.vue` : **sort → effet → contenu** en DOM et visuellement.
  Les403 lignes numériques rendent une grille interne valeur/qualificatif
  optionnel. La piste valeur est `ceil(max(Range.width))` des seuls nombres
  réellement rendus dans cette carte, signes ASCII et% compris, alignée à droite.
  Même capacité avant/après :12/14/30 à1920,16/18/39 à2560,24/27/59 à3840.
- Les213 booléens rendent directement un libellé block : aucun strong, aucune
  grille interne, aucun spacer ni piste valeur. Le texte commence au bord droit
  de l'icône d'effet + gap dense. Une variable héritée de capacité n'est pas
  consommée par leur layout. Retrait intégral de la piste/mesure/nœud `:`.
- `itemSpellModifierPresentation.ts` : mêmes12qualificatifs sans parenthèses,
  texte compact valeur+qualificatif ; aucun nom visible ni nouvelle abréviation.
  Texte sémantique source, signes, magnitudes, booléens, IDs, jointures et
  diagnostics du domaine restent byte-identical. La ponctuation source accessible
  reste légitime : seul le séparateur visuel de l'ancien prototype disparaît.
- Data principal tabulaire pour la valeur, secondaire pour le qualificatif ;
  Search SC1 **12/700/18 →16/700/24 →24/700/36**. Fontes imbriquées héritées
  de la ligne, sans retour accidentel à Data14 dans le numérique. Aucun état
  Negative déduit du signe. Fiches : Data B5 inchangé, composant partagé.
- Les deux icônes utilisent18/24/36, gaps4/5/8. Aucun matériau, couleur,
  offset, alignement spécifique à un effectId ou fondation ajouté.
- Wrap naturel conservé dans le seul libellé : une continuation reste sous
  son texte, jamais sous les deux icônes ou la valeur. Aucun br/clamp/ellipsis.

### Douze formes réellement projetées

Chaque ligne commence par l'icône du sort puis l'asset d'effet ci-dessous.
Les montants sont les variantes réellement présentes, pas de nouveaux formats.

| effectId | Nombre | Icône effet | Valeur | Texte secondaire |
|---:|---:|---|---|---|
|281|217|po.png|+1 /+2 /+3|Maximale|
|282|80|po.png|absente|Modifiable|
|283|1|dommages.png|+5|absent|
|286|62|tour.png|-1 /-2|absent|
|287|42|critique.png|+25% /+30% /+35% /+40%|absent|
|288|35|po.png|absente|Ligne désactivée|
|289|97|po.png|absente|LDV désactivée|
|290|50|dmgSort.png|+1|Tour|
|291|26|dmgSort.png|+1|Cible|
|293|3|dommages.png|+4 /+6|Base|
|295|2|po.png|-3 /-5|Minimale|
|297|1|dmgSort.png|absente|Case occupée|

### Mesure exhaustive par carte et ligne

Référence comparée :
95 cartes/616 lignes et581/35/0 aux trois résolutions dans les deux thèmes.
QA Edge headless jetable, DPR1, uniquement localhost GET/HEAD ; pas de pilotage
du bureau ni d'écriture du profil Tauri. Browser plugin non disponible.

| Viewport | Icône /gap | Texte booléen utile | Gain vs réserve précédente | Avant1/2/3 | Après1/2/3 |
|---:|---|---:|---|---|---|
|1920|18 /4|130|24 /26 /42|581/35/0|616/0/0|
|2560|24 /5|174|31 /33 /54|581/35/0|616/0/0|
|3840|36 /8|262|47 /50 /82|581/35/0|616/0/0|

Dark/light identiques. Les35 wraps disparaissent :288 Ligne10→0 ;289 LDV25→0.
Les textes des132 occurrences de ces deux familles restent intégraux.
Gain de largeur = ancienne valeur + ancienne ponctuation + deux anciens gaps,
sans compter la suppression des parenthèses comme une largeur structurelle.
Chaque carte conserve son unique X de sort et son unique X d'effet. Les bornes
gauche/droite des cellules numériques sont communes **entre numériques seulement**.
Le texte booléen remplit toute la troisième piste, sans alignement artificiel
sur les qualificatifs numériques. **Zéro overflow/crop/ellipsis ;0/93528
fractions structurelles** (boîtes, pas largeurs intrinsèques des glyphes).

### Hauteurs intrinsèques des blocs, gaps compris

Ces hauteurs ne sont pas la hauteur totale d'une carte, qui dépend aussi de
son contenu et du stretch historique de la grille Search. Largeurs carte et
sections voisines inchangées ; aucun compactage supplémentaire appliqué.

| Témoin |1920 avant→après|2560 avant→après|3840 avant→après|
|---|---|---|---|
|Cape Hulco8648|172→172|227→227|344→344|
|Heaume Erik27551|172→172|227→227|344→344|
|Chapeau Grave8629|172→172|227→227|344→344|
|Coiffe Ainte12385|172→172|227→227|344→344|
|Cape Sulhit8643|208→172|275→227|416→344|
|Cape Ytale8645|172→172|227→227|344→344|
|Anneau Hell8722|84→84|111→111|168→168|
|Anneau Pwal8724|150→150|198→198|300→300|
|Sangle Holon8655, mixte|182→128|241→169|364→256|

Holon combine+1,+35%,-1, booléens, Tour et lignes sans qualificatif.

### Accessibilité, validation et frontières

- 616/616 icônes PNG locales96×96, mêmes spellId/iconId/assets ; aucun téléchargement,
  Sync, fallback nouveau ou changement du resolver. `aria-label=modifier.text`
  conserve le nom complet et toute la description source ; images décoratives.
- Tooltip stable existant retrouvé par vrai hover : Flèche Paralysante.
  Aucun Tab stop ajouté. Clic sur l'image équipe bien Hulco dans le seul brouillon
  du navigateur jetable ; `SearchRichItemCard.vue` et son forwarding restent intacts.
- Resize1920→2560→3840→1920, retrait/remontage via Search, tooltip et clic PASS.
  Aucun pageerror, overlay Vite, warning pertinent ou nouvelle404 ; les18 routes
  optionnelles404 préexistantes sont identiques. Vite5175 HTTP200, Tauri conservé.
- Ciblés **67/67**, dont modificateurs13/13 ; suite **305/305**.
  Build/typecheck, validate/strict0, boundaries, governance et diff-check PASS.
  **Legacy698 /dynamic30 inchangés** ; aucune baseline/fingerprint/allowlist touchée.
- Non-régression : aliases panoplie/classe,4088offre/cinq retraits/12Pattes,
  Conditions, ItemSpecialEffect,724, S1/armes, Weapon Info et autres sections
  protégés par suite et comparaison runtime. Domaine, App.vue, SearchRichItemCard,
  fixtures, assets, UI et données communes inchangés ; roadmap byte-identical.
- Six fichiers de cette passe : Row, Rows, présentation, tests modificateurs,
  cet audit et PROJECT_STATE. Tous les autres changements locaux sont préservés.
  Aucun sous-agent : tâche locale séquentielle, sans gain indépendant utile.

**NEXT : uniquement verdict humain dans Tauri sur cette nouvelle grammaire.**
Reconnaissance des sorts/effets, densité et confort ne sont pas certifiés par
zéro wrap. Contraste des icônes en clair toujours différé ; collision
`PA / Panoplie du Blanc Pa Wabbit` DOCUMENTED + DEFERRED, sans correction.
Search NON COVERED, DOCUMENTATION_DRIFT_PENDING OUI, aucune clôture/promesse
de standard final. Aucun autre chantier catalogue, staging, commit ou push.

## Ajustement des libellés et valeurs — 14 septembre 2026

**État historique : wording et NEXT supersédés par la section Libellés
explicites ci-dessous. Les mesures restent celles de cette passe antérieure.**

**EXPERIMENTAL / NON COVERED / NON CLÔTURÉ.**
**HUMAN_VISUAL_VALIDATION_REQUIRED = OUI.** L'humain juge la structure précédente
bien meilleure ; elle reste byte-identical. Cette section supplante uniquement
son wording visible et son NEXT, sans réécrire les preuves historiques.

### Delta borné de présentation

Seul code produit modifié : `src/compositions/itemSpellModifierPresentation.ts`.
`LDV désactivée` → `Ligne de vue`, `Ligne désactivée` → `Lancer en ligne`,
`Tour` → `Lancer par tour`, `Cible` → `Lancer par cible`, ajout de `Relance`.
La valeur visible est `String(modifier.value)` pour les numériques seulement :
pas de `+` ni `%`, signe négatif ASCII conservé. Ni `:` ni parenthèses.
Le critique n'est pas reconverti : sa magnitude est inchangée et le texte source
accessible porte toujours son unité. Les booleans restent sans cellule valeur.
`modifier.text`, données brutes, domaine, aria, tooltip du nom du sort, mappings,
assets, composants Row/Rows/List et CSS sont inchangés. Aucun libellé S1 touché.

| effectId | Lignes | Icône après celle du sort | Valeurs visibles | Libellé visible |
|---:|---:|---|---|---|
|281|217|po.png|1 / 2 / 3|Maximale|
|282|80|po.png|aucune|Modifiable|
|283|1|dommages.png|5|aucun|
|286|62|tour.png|-1 / -2|Relance|
|287|42|critique.png|25 / 30 / 35 / 40|aucun|
|288|35|po.png|aucune|Lancer en ligne|
|289|97|po.png|aucune|Ligne de vue|
|290|50|dmgSort.png|1|Lancer par tour|
|291|26|dmgSort.png|1|Lancer par cible|
|293|3|dommages.png|4 / 6|Base|
|295|2|po.png|-3 / -5|Minimale|
|297|1|dmgSort.png|aucune|Case occupée|

### Mesures avant/après, sans changement de layout

Les1 640 empreintes de la baseline précédente ont été comparées à
son contrôle final.
Browser plugin non disponible ; Edge headless isolé, DPR1, GET/HEAD localhost
uniquement, aucune interaction avec le bureau réel ou profil natif Tauri.

| Viewport | Lignes1/2/3 avant → après | Capacités par carte avant → après | Gain dans94/95 cartes | Hauteurs des95 blocs |
|---:|---|---|---|---|
|1920|616/0/0 → 616/0/0|12,14,30 → 7,12,14|2,7 ou16 px|inchangées|
|2560|616/0/0 → 616/0/0|16,18,39 → 10,16,19|2,8 ou20 px|inchangées|
|3840|616/0/0 → 616/0/0|24,27,59 → 14,24,28|3,13 ou31 px|inchangées|

Dark/light identiques.403 numériques et213 booléens. Les pistes sont remesurées
par l'algorithme existant avec le DOM réel, jamais une nouvelle constante.
Booléens : mêmes130/174/262 px utiles, aucune réservation numérique nouvelle.
Valeurs alignées à droite entre numériques ; axes des deux icônes communs.
Aucun overflow/crop/ellipsis, **0/96504 fractions structurelles** ; l'augmentation
du nombre de mesures vient des62 libellés Relance désormais présents par état.
Le test de continuation reste exercé séparément sur une fixture volontairement
étroite (`Lancer en ligne`, trois lignes), sans rétrécir le layout produit.
Les cartes restent192/256/384, typo Search12/700/18 →16/700/24 →24/700/36,
icônes18/24/36 et gaps4/5/8. Aucun réglage optique pour forcer zéro wrap.

### Quatre témoins : couverture minimale exacte

| ID | Item | Classe / panoplie | effectIds présents | Apport au jeu témoin |
|---:|---|---|---|---|
|8645|Cape Ytale|Sacrieur / Exsangue|281,286,288,289,297|Case occupée unique, deux nouveaux booléens et Relance|
|8656|Ceinture Luthe|Sadida / Sauvage|282,286,288,291|Lancer par cible, absent des trois témoins obligatoires|
|8659|Sangle Huée|Pandawa / Ethylique|281,282,283,286|Dommages283 unique, positif sans qualificatif|
|8660|Sangle Cible|Crâ / Prince des voleurs|281,287,290,293,295|Critique, Lancer par tour, Base et négatifs Minimale|

Sources : catalogue local `items`/`itemSets`, fixtures95, projection métier réelle
et références classes du catalogue de sorts embarqué. `witnesses.cjs` calcule
une couverture exacte par programmation dynamique sur4096 masques/95 items.
Minimum4, union12/12. Preuve courte :283 n'existe que sur8659,297 que sur8645,
les deux lignes295 sur8660 ; ces trois items obligatoires ne couvrent pas291.
Luthe ajoute291 et complète la couverture. Pas besoin d'une seconde liste plus
grande ; captures des quatre disponibles en dark/light. Hauteurs de blocs :
Ytale172/227/344, les trois ceintures128/169/256, identiques à la baseline.

### Validation et point de reprise

- Ciblés67/67, dont modificateurs13/13 ; suite complète305/305.
- Scripts npm exécutés à l'identique via leurs commandes Node développées :
  test, build (`vue-tsc -b` puis Vite), ui:validate, ui:validate:strict,
  ui:boundaries, governance:check ; diff-check PASS.
- Strict0, legacy698/dynamic30 inchangés ; aucun baseline/fingerprint/allowlist.
- Resize1920→2560→3840→1920, retrait/remontage Search, tooltip réel
  Flèche Paralysante et clic d'équipement en brouillon jetable PASS.
- Aucun pageerror/overlay Vite/warning pertinent ;18 routes optionnelles404
  préexistantes inchangées. Vite5175/HMR répond et Tauri reste actif pendant QA.
- Aliases, cinq retraits,12 Pattes, Conditions, ItemSpecialEffect,724, Weapon Info,
  S1/armes : tests et comparaison DOM des sections protégées sans régression.
- Scope fichiers : présentation, test modificateurs, cet audit, PROJECT_STATE.
  UI et AppData préservés, roadmap byte-identical. Aucun sous-agent : micro-delta
  local séquentiel, sans gain indépendant. Aucun staging/commit/push.

**NEXT : uniquement verdict visuel humain dans Tauri** sur les nouveaux mots,
disparition de `+` et `%`, lisibilité de Relance, densité et ordre des informations.
Pas de clôture automatique. `SEARCH_FILTER_TOKEN_COLLISION = PA / Panoplie du
Blanc Pa Wabbit` et contraste imparfait des icônes claires restent DOCUMENTED +
DEFERRED. DOCUMENTATION_DRIFT_PENDING OUI. Aucun autre chantier démarré.

## Libellés explicites — 14 septembre 2026

**PRÉSENTATION VALIDÉE HUMAINEMENT — 14 septembre 2026.**
**HUMAN_VISUAL_VALIDATION_REQUIRED = NON pour cette présentation validée.**
Search reste EXPERIMENTAL / NON COVERED, sans promotion de contrat commun.
La passe de libellés ci-dessous et ses preuves techniques sont conservées ;
son attente de verdict est levée par la décision humaine enregistrée en fin
de section. Les anciens prototypes restent historiques, pas des attentes actives.

### Baseline et périmètre

BuildPlanner master/HEAD/origin : `48deae85f88442879cb5e00019ac9eaf662e5128`,
ahead/behind 0/0. UI package/lock/install :
`806d41b738002a1e550ed772d6f6cf64b315bac3`. Startup PASS, staging vide ;
21 chemins locaux préexistants (8 suivis modifiés, 13 non suivis) conservés.
Les 1640 hashes BuildPlanner et l'état UI au départ correspondent au contrôle
final de la passe précédente. Aucun fichier de preuve ajouté
au repo, aucune donnée source modifiée, aucun nouveau chantier catalogue.

Seul code produit modifié : `src/compositions/itemSpellModifierPresentation.ts`.
Ni CSS ni DOM/layout changés. Row/Rows/List, domaine, fixtures, mappings et
icônes inchangés ; valeur signée, source complète, tooltip et aria conservés.
Les tests de présentation et les deux documents de reprise sont les seuls
autres fichiers modifiés dans cette passe.

### Douze formes et relance

| effectId | Occurrences | Valeur visible | Libellé visible | Icône après le sort |
|---:|---:|---|---|---|
|281|217|1 / 2 / 3|Portée maximale|po.png|
|282|80|aucune|Portée modifiable|po.png|
|283|1|5|Dommages|dommages.png|
|286|62|-1 / -2|Tour de relance / Tours de relance|tour.png|
|287|42|25 / 30 / 35 / 40|% Critique|critique.png|
|288|35|aucune|Sans lancer en ligne|po.png|
|289|97|aucune|Sans ligne de vue|po.png|
|290|50|1|Lancer par tour|dmgSort.png|
|291|26|1|Lancer par cible|dmgSort.png|
|293|3|4 / 6|Dégâts de base|dommages.png|
|295|2|-3 / -5|Portée minimale|po.png|
|297|1|aucune|Sans case occupée|dmgSort.png|

Pluriel borné à `cooldown`, avec `Math.abs(modifier.value) > 1` ; aucune règle
générique de pluralisation. Le fragment réellement rendu (`qualifier`) et le
texte compact partagent ce libellé. **60** lignes `-1 Tour de relance`, par exemple
Bague Houx8715 / Seconde Chance ; **2** lignes `-2 Tours de relance`, par exemple
Sangle Hans8657 / Épée Vorace. Les textes sémantiques restent respectivement
`Seconde Chance : -1 de relance` et `Épée Vorace : -2 de relance`.
Les 42 critiques gardent leur nombre sans `+` ni `%` dans le `strong` numérique ;
le `%` visible est uniquement dans le libellé secondaire. Aucun `:`, parenthèse
ou nom de sort visible ; nom intégral conservé dans tooltip/accessibilité.

### Mesures du corpus, sans adaptation de layout

95 cartes / 616 lignes, avec les mêmes données et géométries que la baseline.
Edge headless isolé, DPR1, trois viewports × deux thèmes, GET/HEAD localhost
uniquement. Aucun contrôle clavier/souris du bureau réel ni du profil Tauri.
Roboto chargé ; chaînes exactes mesurées via DOM Range. Pour la largeur
intrinsèque, sonde hors flux avec les propriétés typographiques calculées
copiées séparément : la propriété raccourcie `font` peut être vide avec les
variantes numériques. Chaque mesure de sonde est aussi comparée à la largeur
réelle du texte mono-ligne. Aucune approximation par nombre de caractères.

| Viewport | Simples | Doubles | Triples | >3 | Avant → après |
|---:|---:|---:|---:|---:|---|
|1920|616|0|0|0|inchangé|
|2560|616|0|0|0|inchangé|
|3840|616|0|0|0|inchangé|

Résultats et largeurs identiques dark/light ; aucune famille responsable de wrap.
Dans la table suivante : **largeur intrinsèque / espace utile le plus contraint**,
en px. Nombres arrondis à trois décimales pour lecture ; précision complète et
item/sort de chaque pire cas dans `summary.json`. Chaque formulation a **0 wrap
à chacune des trois résolutions et 0 px d'excès**.

| Formulation | Occurrences | 1920 | 2560 | 3840 |
|---|---:|---:|---:|---:|
|Portée maximale|217|91,703 / 112|122,266 / 150|183,391 / 226|
|Portée modifiable|80|96,375 / 130|128,500 / 174|192,750 / 262|
|Dommages|1|61,297 / 114|81,719 / 153|122,578 / 230|
|Tour de relance|60|83,344 / 112|111,109 / 150|166,672 / 226|
|Tours de relance|2|89,500 / 114|119,328 / 153|179,000 / 230|
|% Critique|42|54,484 / 112|72,641 / 150|108,969 / 226|
|Sans lancer en ligne|35|108,734 / 130|144,969 / 174|217,453 / 262|
|Sans ligne de vue|97|94,578 / 130|126,109 / 174|189,156 / 262|
|Lancer par tour|50|82,094 / 112|109,453 / 150|164,188 / 226|
|Lancer par cible|26|86,141 / 112|114,844 / 150|172,266 / 226|
|Dégâts de base|3|82,813 / 112|110,406 / 150|165,609 / 226|
|Portée minimale|2|89,078 / 112|118,766 / 150|178,141 / 226|
|Sans case occupée|1|103,703 / 130|138,266 / 174|207,391 / 262|

Marge minimale du corpus : **20,296875 / 27,734375 / 42,609375 px**, sur
Portée maximale (ex. Anneau Bhli8714 / Flèche de Barrage). Aucun raccourcissement
automatique et aucun CSS destiné à forcer zéro wrap. Le test de continuation
exerce séparément `Sans lancer en ligne` sur quatre lignes dans une fixture
volontairement étroite ; cela n'altère pas le layout produit.

### Densité et témoins

**95/95 hauteurs de blocs, toutes les dimensions de cartes et toutes les pistes
numériques inchangées** avant/après dans les six états. 403 numériques,
213 booléens ; aucune cellule valeur ni espace factice sur ces derniers.
Capacités par carte : 7/12/14 à1920, 10/16/19 à2560, 14/24/28 à3840.
Booléens : 130/174/262 px utiles. Typo12/700/18 →16/700/24 →24/700/36 ;
icônes18/24/36 et gaps4/5/8 inchangés. Zéro overflow/crop/ellipsis et
**0/98568 fractions structurelles** ; le nombre de mesures augmente car les
43 lignes Dommages/Critique ont désormais un vrai libellé visible.

Le minimal cover set reste exactement quatre items, preuve DP réexécutée :

| ID | Item | effectIds | Hauteurs de bloc 1920 / 2560 / 3840 |
|---:|---|---|---|
|8645|Cape Ytale|281,286,288,289,297|172 / 227 / 344|
|8656|Ceinture Luthe|282,286,288,291|128 / 169 / 256|
|8659|Sangle Huée|281,282,283,286|128 / 169 / 256|
|8660|Sangle Cible|281,287,290,293,295|128 / 169 / 256|

Union12/12 : 283 impose Huée,297 impose Ytale,295 impose Cible ; ces trois
items ne couvrent pas291, apporté par Luthe. **Minimum4** inchangé.
Pour voir la forme plurielle en complément (pas un treizième type), utiliser
Sangle Hans8657. Aucun remplacement des quatre témoins demandés.

### Validation, préservation et point de reprise

- Ciblés **68/68**, dont modificateurs **14/14** ; suite complète **306/306**.
  Douze formes, singulier/pluriel observés, critique séparé, absence de `+`,
  projection616 immuable, dimensions et source accessibles protégées.
- Scripts npm exécutés via leurs commandes Node développées : test, build
  (`vue-tsc -b` + Vite), ui:validate, ui:validate:strict, ui:boundaries,
  governance:check ; diff-check PASS. Build/typecheck PASS, strict0 ;
  **legacy698/dynamic30 inchangés**. Aucune baseline/fingerprint/allowlist éditée.
- Resize1920→2560→3840→1920, démontage/remontage Search, tooltip réel Flèche
  Paralysante, absence de Tab stop ajouté et clic équipement en brouillon
  navigateur jetable PASS. Aucune erreur runtime nouvelle ; mêmes18 routes
  optionnelles404 qu'avant (réessais compris), aucun overlay d'erreur Vite.
- 616 mappings,616 assets de sorts, tooltips/aria byte-identical ; aliases,
  cinq exclusions et12Pattes testés. Conditions, ItemSpecialEffect,724,
  Weapon Info,S1/armes protégés par tests et comparaison des sections réelles.
- 21892 fichiers de données communes et137 fichiers UI comparés avant/après ;
  catalogue SHA-256 `2bc456e55b8fa70541f1c1e3a5a478bf59c6bfd39b2d9563a985b3a224f72569`.
  Roadmap SHA-256 `49f055f4b7eafbc64d07a4fa06d273a1ede45401a0902ecd6230fc841b3b0d63`.
  Aucun Sync ni changement de stockage ; tous les fichiers hors quatre autorisés
  restent byte-identical. Aucun sous-agent : micro-delta local séquentiel.
- Vite5175 HTTP200, source servie contenant les nouveaux libellés ; session
  Tauri existante laissée ouverte. Aucune nouvelle instance, aucun contrôle du
  bureau ; les mesures browser ne sont pas une certification optique WebView2.

### Validation humaine acquise — clôture documentaire bornée du 14 septembre 2026

Décision humaine explicite reçue après la passe technique : **la présentation
actuelle des modificateurs de sorts des 95 équipements de classe est VALIDÉE
VISUELLEMENT**. La densité et la hiérarchie sont jugées satisfaisantes.
La validation couvre la sémantique descriptive des616 lignes, leur projection
UI actuelle et leur rendu dans les cartes concernées, pas le moteur de combat.

Format acquis : **ICÔNE DU SORT | ICÔNE D'EFFET | [VALEUR SI PRÉSENTE] |
[LIBELLÉ SI PRÉSENT]**, avec les12 familles exactes du tableau ci-dessus.
Le nom complet du sort reste disponible au tooltip/accessibilité ; aucun `+`
positif visible, `-` négatif conservé, `%` dans le libellé Critique et jamais
dans la valeur. Les booléens ne réservent aucune piste numérique vide ;
l'alignement des valeurs concerne uniquement les lignes numériques par carte.
Les résultats techniques antérieurs **616/616 mono-lignes à1920/2560/3840**
en dark/light restent acquis comme mesures, distinctes du verdict humain.

**HUMAN_VISUAL_VALIDATION_REQUIRED = NON pour cette présentation validée.**
La clôture porte uniquement sur cette validation et son enregistrement :

- aucune application des modificateurs au moteur de sorts/combat validée ;
- Search reste **NON COVERED** ; aucune promotion STABLE/COVERED ou de primitive ;
- `SEARCH_FILTER_TOKEN_COLLISION = PA / Panoplie du Blanc Pa Wabbit` reste
  **DOCUMENTED + DEFERRED**, sans correction ;
- le contraste imparfait de certaines icônes en thème clair reste
  **DOCUMENTED + DEFERRED**, pas certifié parfait par cette validation.

Seuls cet audit et PROJECT_STATE sont actualisés. FRONTEND_IMPLEMENTATION_STATUS
est examiné et conservé byte-identical : aucun statut canonique d'occurrence ou
de composition n'évolue. Historique des prototypes et preuves techniques
conservés ; aucune modification produit, UI, données, baseline ou fingerprint.
Contrôles documentaires : governance:check et diff-check ; aucun rebuild/QA
produit supplémentaire requis pour enregistrer la décision humaine.

**NEXT : attendre le choix humain d'un nouveau sujet, sous mandat distinct.**
La reprise catalogue demeure séparée ; trophées `Pk<3`, effet724, Vampyre,
les668 objets restants et bug Search PA ne sont pas démarrés dans cette passe.
**DOCUMENTATION_DRIFT_PENDING = OUI** reste préexistant : roadmap conservée,
pas de clôture documentaire totale revendiquée. Aucun staging/commit/push ;
un éventuel checkpoint exige une nouvelle autorisation humaine après ce rapport.
