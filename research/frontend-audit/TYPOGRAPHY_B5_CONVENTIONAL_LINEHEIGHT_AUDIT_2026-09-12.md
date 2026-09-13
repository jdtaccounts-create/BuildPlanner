# Typography B5 — couples conventionnels par rôle

Date : 2026-09-12. **PROTOTYPE TEMPORAIRE RESTAURÉ — aucune promotion.**
Verdict : **PASS_WITH_EXCEPTIONS**, exception Bibliothèque détaillée ci-dessous.
HUMAN_VALIDATION_REQUIRED = OUI, sur la densité/hiérarchie/confort seulement.

## Sources, autorité et périmètre

- BP HEAD / origin/master : `648f9d29938776a2aecc1f7f10000d3b476d904d`.
- UI HEAD et package consommé : `6c4c43407af0047df0036c42cd2a9941f646bc47`.
- Startup PASS ; AGENTS, PROJECT_STATE, modèle opératoire, roadmap, statut
  frontend et audits Foundations / Candidate B / B3 / B4 chargés. Sources UI :
  DS §7, registre/catalogue dense et typographie, playbook, IMPLEMENTATION_STATUS.
- La décision humaine autorise ce test, pas une réécriture de la règle stable
  mono/multiligne ni une nouvelle capacité canonique.
- Sous-agent **Luna / high**, lecture seule : repérage indépendant des accès
  Bibliothèque/dialogues et contraintes fixes/intrinsèques. Utile pour élargir
  les témoins ; sources critiques relues par le main, mesures et conclusion
  réalisées par le main. Aucune délégation récursive.

## Méthode et limites

Edge 152.0.4191.66 headless, DPR1, app réelle sur Vite5175, contexte neuf par
résolution : 1920×1040, 2560×1387, 3840×2080. **Ce ne sont pas des captures
Tauri/WebView2.** Aucune prise de contrôle du bureau.

Réseau autorisé seulement en GET/HEAD vers le serveur local. Pas de bridge
Tauri, de Sync, de profil réel, d'import ni d'écriture AppData. Les données
témoins et les changements d'état sont limités à ce navigateur jetable.
Le renderer existant reste actif et animé ; il n'est ni modifié ni figé.

Même équipement/cadrage que B4 : Daïgoro, Comte Harebourg, Allocation, FM PA/PM,
Tags ; Search « Dofus », dont Dofusteuse, Cauchemar, Ébène et Tacheté.
Les quatre quick filters réels ont les props témoins 9999, -9999, 0, 120,
sans modifier les filtres qui produisent la liste. Bibliothèque : un build
créé seulement en mémoire avec nom/date contrôlés, puis son menu. Dialogues
Renommer et Modifications non enregistrées, sans confirmation. Conditions :
même équipement au niveau1 dans ce contexte seulement, 16 cartes.

**7 scènes × 2 variantes × 3 résolutions = 42 instantanés mesurés.**
535 fragments par variante/résolution : Heading91, Data261, Body143, Compact40.
Ce sont des occurrences de texte, pas 535 composants distincts.
127 lignes Data complètes (87 panneaux/Bonus + 40 S1 Search) comparées par paire.

B4 avait certifié panneaux/Search, pas Bibliothèque/dialogues. Sur les témoins
supplémentaires, B4 désigne l'application des mêmes règles de rôle : Heading
14/14 ou14/21, Body12/12 ou12/18, Compact12/12. Le choix mono/multiligne reprend
la métrique d'origine ; ce n'est pas une nouvelle décision canonique de wrap.
Un état **canonique sans overrides** est aussi mesuré pour distinguer le
delta B4→B5 des conflits préexistants ou communs aux deux candidats.

Les expressions Conditions sont testées comme texte structuré Body, pas
reclassées en lignes S1. Les valeurs numériques interactives sont Compact.
C5, detailed filters, badges/renderer graphiques et <1920 restent hors test.
Les dialogues de conflit/import et les sous-vues Sorts ne sont pas certifiés.

Les styles temporaires ne changent que taille/poids/line-height et les capacités
Data36/44 déjà autorisées. Aucun gap, padding, alignement, couleur, rayon,
matériau, icône, permission de wrap ou boîte de layout n'est corrigé.
La préparation des captures attend le rendu après les sondes DOM ; une première
capture B4 transitoire incomplète a été remplacée, pas interprétée comme produit.

Preuves et helpers hors repo : `D:/Temp/BuildPlanner-typography-b5-2026-09-12/` :
`compare.cjs`, `measurements-{1920,2560,3840}.json`, `summary.json`,
`summarize.cjs`, `evidence.cjs`, captures B4/B5 et sondes Prospection.

## PROFILE_B5 / projection

| Rôle | Face réelle | Référence1920 | 2560 | 3840 |
| --- | --- | --- | --- | --- |
| Heading | Roboto Black900 | 14 / 20 | 19 / 27 | 28 / 40 |
| Data | Roboto Bold700 | 14 / 18 | 19 / 24 | 28 / 36 |
| Body | Roboto Medium500 | 12 / 18 | 16 / 24 | 24 / 36 |
| Compact | Roboto Medium500 | 12 / 16 | 16 / 21 | 24 / 32 |

Font-size et line-box sont projetés **indépendamment**, avec les fonctions
Geometry réelles (`useBuildGeometry.ts:23`, `buildGeometry.ts`). Pas de taille
intermédiaire codée en dur ni de ratio calculé depuis une taille déjà arrondie.
CDP confirme les trois faces ; aucun 600/650/800 demandé par le candidat.
Les champs natifs ne livrent pas de glyphes via cette API CDP : leurs computed
styles sont contrôlés, Medium est également prouvé sur Genre/quick/menu.

La projection suit la frontière existante `.dc-geometry-context`. Bibliothèque,
menus, dialogues et Conditions sont **hors contexte scalé**, donc gardent les
métriques de référence aux trois viewports. Ne pas annoncer19/27 dans un portail
qui rend réellement14/20, ni ajouter un scaling absent de son contrat.

## ROLE_BY_ROLE — hauteurs réelles à1920

`Range` décrit la boîte typographique, pas l'encre exacte. Un input natif n'a
pas de Range textuel accessible. `display:contents` ne possède pas de rectangle
de rangée : notamment Conditions, il faut remonter à la grille réelle.

| Rôle / témoin | Fonte / poids / line-box | Élément texte | Range par ligne | Parent direct | Rangée/coque réelle |
| --- | --- | ---: | ---: | ---: | --- |
| Heading Total | 14/900/20 | 20 | 17 | 20 | header Allocation réservé, panneau330 inchangé |
| Heading Dofusteuse | 14/900/20 | 20 | 17 | identité72 | carte552, auparavant555 |
| Heading Comte Harebourg | 14/900/20 | 40 (2 lignes) | 17 | header intrinsèque | carte350, auparavant352 |
| Data Prospection | 14/700/18 | 18 | 17 | 18 | rangée18 |
| Body Points à répartir | 12/500/18 | 18 | 14 | 32 | footer Allocation32 |
| Body Dofusteuse spécial | 12/500/18 | 108 (6 lignes) | 14 | 108 | section136 |
| Compact Homme | 12/500/16 | bouton intérieur30 | 14 | 32 | segmented32 |
| Compact Niveau valeur | 12/500/16 | input30 | N/A natif | 32 | contrôle32 |
| Compact Base/Parcho | 12/500/16 | input32 | N/A natif | 32 | rangée32 |
| Compact quick -9 999 | 12/500/16 | piste32 | 14 | 32 | 64×32 |
| Compact Search | 12/500/16 | input16 | N/A natif | 32 | QField32 |
| Compact menu Renommer | 12/500/16 | 16 | 14 | 34 | MenuAction34 |
| Compact dialogue Annuler | 12/500/16 | 16 | 14 | contenu32 | QBtn34 |
| Body type Conditions | 12/500/18 | 18 | 14 | identité116 | carte134 avec slot116 |

Le Body mono « Points à répartir » passe de12 à18 sans agrandir son footer.
Total passe de14 à20, centré dans sa réservation, sans agrandir Allocation.
Les types Conditions passent de12 à18 dans leur grille de116, sans agrandir
les cartes. Aucune compensation optique n'est utilisée.

## LAYOUT / WRAPS

### Panneaux : hauteurs B4 = B5

| Panneau | 1920 | 2560 | 3840 |
| --- | ---: | ---: | ---: |
| Principales | 124 | 164 | 246 |
| Secondaires | 102 | 135 | 202 |
| Dommages | 146 | 193 | 290 |
| Résistances | 190 | 251 | 378 |
| Allocation | 330 | 445 | 658 |
| FM, témoin PA/PM | 646 | 865 | 1298 |
| Tags, témoin dense | 376 | 498 | 760 |

Rangées Data :18/24/36 ; rangées Allocation et contrôles Tags :32/43/64.
Panneaux extérieurs, pistes, images et mini-slots inchangés. Les baselines
internes des 127 lignes Data restent identiques à B4, y compris2560.
Les placements descendants de Bonus suivent normalement son titre raccourci.

### Hauteurs intrinsèques modifiées, sans nouveau wrap

| Composition | B4→B5 à1920 | à2560 | à3840 |
| --- | --- | --- | --- |
| Bonus Daïgoro | 573→572 | 758→757 | 1146→1144 |
| Bonus Comte Harebourg | 352→350 | 467→465 | 704→700 |
| Search première rangée/Dofusteuse | 555→552 | 737→734 | 1108→1102 |
| Search deuxième rangée | 381→378 | 509→506 | 760→754 |
| Dialogue Renommer, non scalé | 195→194 | identique | identique |
| Dialogue Modifications, non scalé | 179→178 | identique | identique |

Cause : Heading multiligne21→20,28→27,42→40. Les cartes Search s'alignent par
rangée de grille ; ne pas attribuer toute hauteur à leur seul texte propre.
Les changements intrinsèques attendus ne sont pas un nouveau layout : aucune
largeur, track, marge ou hauteur fixe n'a été retouchée pour les obtenir.

- **Aucun nouveau wrap**, crop horizontal, ellipsis nouvelle/disparue, scrollbar
  ou collision relevée hors exception Bibliothèque, dans ces témoins.
- Body Dofusteuse :6 lignes,108/144/216 ; Cauchemar17 lignes ; Ébène16.
  Leurs paragraphes gardent leur nombre de lignes entre B4 et B5.
- Bibliothèque :1486×720 ; cartes280×378 ; hauteur34 des actions de menu ;
  Conditions1614×618 et cartes134 de haut restent identiques.
- Le témoin Tags emploie tous les tags pour l'inventaire. Leur encombrement dans
  la vieille carte Bibliothèque est déjà présent sans override ; ce n'est pas
  une régression de line-box ni un témoignage de confort produit normal.

## COMPACT / champs Quasar / capacités

| Viewport | Quick extérieur | Tracks icône/valeur | Compact | Largeur -9 999 | Marge |
| --- | --- | --- | --- | ---: | ---: |
| 1920 | 64×32 | 28/36 | 12/500/16 | 32,859375 | 3,140625 |
| 2560 | 85×43 | 37/48 | 16/500/21 | 43,8125 | 4,1875 |
| 3840 | 128×64 | 56/72 | 24/500/32 | 65,703125 | 6,296875 |

Niveau, Genre, champs Allocation et quicks restent centrés structurellement
par leurs contrôles existants. Pas de nouvelle taille de bouton ni de field.
La boîte interne native Search grandit14→16,19→21,29→32 mais son **QField
extérieur garde32/43/64**. Le QField Bibliothèque reste32 hors scaling.
Ce n'est pas une croissance du contrôle Quasar.

| Data contractuelle | 1920 : largeur / piste | 2560 | 3840 |
| --- | --- | --- | --- |
| capacity4,9 999 | 33,875 /36 | 45,96875 /48 | 67,75 /72 |
| capacity5,99 999 | 41,90625 /44 | 56,875 /59 | 83,8125 /88 |
| capacity5,-9 999 | 39,390625 /44 | 53,453125 /59 | 78,78125 /88 |

PASS pour les enveloppes demandées, comme B4. `999` dans les champs Allocation
reste couvert : largeur20,46875 pour30 utiles à1920. Les nombres hors enveloppe
contractuelle ne sont pas certifiés ; les quicks n'ont pas une borne métier
universelle. Valeurs réelles fr-FR : moins ASCII U+002D, séparateur U+202F.

## CLIPPING / RESPONSIVE

- Prospection : **0 pixel récupéré** en levant temporairement son clipping,
  à1920/2560/3840, B4 comme B5. Pas de remise en cause du résultat B4.
- Sondes des labels Data réels :0 alerte ; contrôle des autres textes par
  Range, encre Canvas/baseline et ancêtres de clipping :0 alerte interne B5.
  Le clipping normal à l'extérieur d'un viewport scrollable est distingué.
- EXTREME_PROBE : É/À/Ç, gpqy, chiffres, U+202F, signes U+002D et U+2212,
  et99 999, dans chacun des quatre rôles projetés : aucune encre hors line-box.
- La preuve raster directe concerne Prospection ; les autres contrôles sont
  des mesures géométriques/typographiques, pas un diff raster exhaustif du corpus.
- Métriques projetées entières ; **0 fraction sur les briques Geometry
  instrumentées** (panneaux, stage, slots, Bonus, mini-slots, cartes Search,
  quicks). Pas de propagation nouvelle de fractions structurelles.
- Certains centrages internes restent demi-entiers : Body18 projeté24 dans
  footer43 à2560, par exemple y658,5. Les portails centrés dans viewport1387
  peuvent aussi avoir y demi-entier. Ce ne sont pas des longueurs projetées
  fractionnaires ni des défauts masqués par un offset. Géométrie hors ownership
  inchangée ; aucun arrondi ajouté.

## EXCEPTION — Bibliothèque, date hors flux

Source `src/style.css:5080` : `.saved-build-updated` est absolument positionné,
top2, centré en X, font8/700/10, largeur maximale limitée. Le nom commence dans
le header normal ; **aucune rangée dédiée n'est réservée à la date**.

À1920, identique aux autres viewports puisque ce portail n'est pas scalé :

| État | Date | Boîte date Y/H | Nom Y/H | Recouvrement vertical des enveloppes d'encre |
| --- | --- | --- | --- | ---: |
| Canonique | 8/700/10 | 300/10 | 306/21 | 1 |
| B4 étendu à Library | 12/500/18 | 300/18 | 306/21 | 6 |
| B5 | 12/500/18 | 300/18 | 306/20 | 7 |

Ces intersections d'enveloppes ne sont pas un comptage de pixels communs :
l'état canonique est déjà très serré ; les captures B4/B5 montrent nettement le
conflit. B5 avance d'un pixel l'encre du nom par rapport à B4. L'essentiel du
problème vient de l'application du rôle Body12/18 à cette ancienne date8/10,
pas du remplacement systématique d'un contrat mono par un contrat multiligne.

**Exception à une adoption en bloc : date/header de la carte Bibliothèque.**
Son ancien micro-format et son absence de réservation ne sont pas compatibles
avec l'application aveugle du profil. Il faut préserver cette occurrence hors
migration tant que son contrat/composition n'est pas décidé. Ni10, ni un nouveau
padding/offset/rayon ne sont proposés comme fondation. Aucune réparation faite.

## VERDICT / décision restante

**PASS_WITH_EXCEPTIONS.** B5 fonctionne sur les panneaux, Search, contrôles,
menus et dialogues mesurés, sans hacks de compensation. La seule exception
constatée est la carte Bibliothèque, déjà contrainte et aggravée par le profil.
Les réductions intrinsèques de hauteur liées aux titres sont explicites et
à accepter perceptuellement ; elles ne sont pas dissimulées.

Le système simple est donc **une base techniquement plausible, pas une
fondation globalement adoptable sans réserve**. Les mesures ne démontrent pas
la nécessité de conserver une séparation mono/multiligne pour tous les rôles.
Elles démontrent la nécessité d'un traitement contractuel préalable de
l'ancienne occurrence date/header Bibliothèque. L'adoption esthétique et la
stratégie de cette exception restent humaines ; aucun standard n'est décidé ici.

## Captures comparatives1920×1040

| Scène | B4 | B5 |
| --- | --- | --- |
| Panneaux | [B4](D:/Temp/BuildPlanner-typography-b5-2026-09-12/B4-build.png) | [B5](D:/Temp/BuildPlanner-typography-b5-2026-09-12/B5-build.png) |
| Search + quicks | [B4](D:/Temp/BuildPlanner-typography-b5-2026-09-12/B4-search.png) | [B5](D:/Temp/BuildPlanner-typography-b5-2026-09-12/B5-search.png) |
| Bibliothèque | [B4](D:/Temp/BuildPlanner-typography-b5-2026-09-12/B4-library.png) | [B5](D:/Temp/BuildPlanner-typography-b5-2026-09-12/B5-library.png) |
| Renommer | [B4](D:/Temp/BuildPlanner-typography-b5-2026-09-12/B4-name-dialog.png) | [B5](D:/Temp/BuildPlanner-typography-b5-2026-09-12/B5-name-dialog.png) |
| Conditions | [B4](D:/Temp/BuildPlanner-typography-b5-2026-09-12/B4-conditions.png) | [B5](D:/Temp/BuildPlanner-typography-b5-2026-09-12/B5-conditions.png) |

## VALIDATION / GIT

- Helpers syntaxe/exécution PASS ;42 états mesurés ; restaurations explicites
  des styles, capacités et props vérifiées ; contextes isolés ensuite fermés.
- `validate.cjs` PASS :1 605 mesures de texte B5 vérifiées (taille, poids,
  line-box, projection, overflow, wrap), capacités, rangées et quicks protégés ;
  l'exception Bibliothèque est exigée explicitement, pas ignorée par les assertions.
- `git diff --check` PASS ; aucun fichier produit modifié.
- 0 exception JavaScript, 0 overlay Vite ; aucune nouvelle erreur réseau due
  au changement de variante. Les57 échecs d'assets initiaux, puis60 après Search,
  sont présents avant les comparaisons, pas une régression B5. Pas d'erreur fonte.
- Comparaison des paddings/gaps/pigments/filtres/focus et dimensions d'icônes :
 0 changement. Aucun formatter ni contenu source changé.
- Pas de build ni suite produit relancés : seul le présent rapport est ajouté
  au repo ; toutes les manipulations typographiques sont hors fichiers produit.
- Vite5175 répond200 ; le runtime servi reste canonique. Aucun Tauri lancé par
  cette passe et aucune interaction avec le bureau utilisateur.
- Staging vide ; aucun commit/push ; BP et UI HEAD inchangés, UI working tree propre.
- Roadmap et quatre audits locaux antérieurs préservés byte-identical.
  Roadmap SHA256 : `49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
- Aucun changement de PROJECT_STATE, FRONTEND_IMPLEMENTATION_STATUS, des sources
  produit, des dépendances ou du DS. DOCUMENTATION_DRIFT_PENDING préexistant intact.

HUMAN_VALIDATION_REQUIRED = OUI. Prototype intégralement retiré du runtime de test.
