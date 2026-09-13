# Audit des fondations visuelles — 01 Typographie
Date : 2026-09-11. Audit sans migration ni décision de nouvelle valeur.

## Mandat, sources et méthode

- BuildPlanner `648f9d29938776a2aecc1f7f10000d3b476d904d`, UI consommée et workspace UI `6c4c43407af0047df0036c42cd2a9941f646bc47`.
- Sources réellement chargées : AGENTS des deux repos ; startup BP ; PROJECT_STATE ; AGENT_OPERATING_MODEL ; roadmap ; FRONTEND_IMPLEMENTATION_STATUS ; BUILD_GEOMETRY ; audit Search courant ; DS UI ; playbook ; IMPLEMENTATION_STATUS ; registry, catalogue, foundations/contracts ; tokens/compositions et scaler.
- Le rôle, sa provenance et la cascade priment sur une égalité numérique. A = CANONIQUE ; B = LOCAL JUSTIFIÉ ; C = LEGACY/NON CONFORME ; D = DÉCISION HUMAINE REQUISE. Ces catégories ne modifient aucun statut COVERED.
- Instrumentation extérieure aux repos, Edge headless **152.0.4191.66**, contextes éphémères, DPR 1, résolutions **1920×1080, 2560×1440, 3840×2160**. Pas de contrôle de la souris/fenêtre du PC utilisateur ; pas de profil Tauri réel.
- Le catalogue UI est mesuré via le harness public `/?ui-catalog` de BuildPlanner utilisant le package effectivement résolu, avec ses thèmes dark/light. C'est une preuve d'intégration sous Quasar, pas une certification indépendante d'un autre environnement CSS.
- Produit : scène avec équipement réel Daïgoro/Comte Harebourg et autres items ; identité/build témoin purement en mémoire ; Conditions invalides au niveau 1 ; Bibliothèque synthétique ; menus ; dialogues nom/modifications/suppression/import SANS leurs actions ; Search quick/detailed et huit requêtes ; tooltip simple/riche ; dialogue Panoplie ; Tags sans sauvegarde ; catalogue des sorts chargé.
- Requêtes : Dark Vlad, Bouclier du Stalak, Mauvaise Pioche, Dofusteuse, Dofus Tacheté, Crocobur, Kamapêche, état sans résultat. Les listes Search utilisent le vrai catalogue et sa pagination.
- Exhaustivité **statique** : propriétés ciblées dans tous les CSS, styles Vue et références TS/template de src, hors données générées/assets. Les signatures runtime couvrent les états documentés, pas toutes les combinaisons possibles du corpus, erreurs réseau, sous-vues du simulateur ou SpellZoneLab. Ces dernières restent inventoriées statiquement, NON MESURÉES au runtime. Aucun résultat de visibilité n'est inventé pour une règle non activée.
- Données de mesure temporaires : `D:/Temp/bp-typography-runtime.json`, `bp-typography-catalog.json`, `typography-static-inventory.json` et helpers associés. Les tableaux essentiels sont intégrés ici : le rapport ne dépend pas de la conservation des temporaires.
- Les compteurs sont des fragments de texte par instantané, pas des effectifs de composants uniques. Une apparition transitoire supplémentaire dans le premier état Search explique 5081 contre 5080 fragments BP ; elle n'ajoute aucune signature. Aucune comparaison d'effectifs n'est utilisée comme test de régression.

## CANONICAL_REFERENCES

| Rôle | Source | Référence 1920 taille/poids/line-box | 2560 | 3840 |
|---|---|---|---|---|
| Label mono | UI theme.css:26,155 | 14 / 800 / 14 | 19 / 800 / 19 | 28 / 800 / 28 |
| Label multiline | UI theme.css:31, composition type-label-ui-multiline | 14 / 800 / 21 | 19 / 800 / 28 | 28 / 800 / 42 |
| Content mono | UI theme.css:27,156 | 12 / 700 / 12 | 16 / 700 / 16 | 24 / 700 / 24 |
| Content multiline | UI theme.css:32, composition type-content-ui-multiline | 12 / 700 / 18 | 16 / 700 / 24 | 24 / 700 / 36 |

Famille : `--dc-font-ui`, Roboto puis fallbacks système (UI `src/tokens/theme.css:2`). Font-size et line-box sont quatre longueurs physiques indépendantes. Source de projection : BP `src/compositions/useBuildGeometry.ts:15–26`, lecture des références sur document root, puis Math.round(reference × scale), jamais line-box = taille déjà arrondie × ratio.

La portée Geometry est explicite par contexte : scène, panneaux denses, cartes Search, quick filters, Bonus Pano. Conditions, menus, tooltip, dialogues et catalogue UI restent à la référence s'ils ne consomment pas ce contexte. Leur absence de scaling n'est donc pas automatiquement un défaut.

### Fonte réellement sélectionnée, distincte du poids déclaré

BP charge `@quasar/extras/roboto-font/roboto-font.css` depuis `src/main.ts`. Font-faces disponibles : **100,300,400,500,700,900**, pas de face 800 et pas de variable font dans cet import.

Preuve CDP CSS.getPlatformFontsForNode :
- Label déclaré 800, titre Bonus : **Roboto-Black**, fonte custom.
- Content déclaré 700, donnée dense : **Roboto-Bold**, fonte custom.
- Nom Bibliothèque déclaré 900 : **Roboto-Black**.
- Date Bibliothèque déclarée 700 : **Roboto-Bold**.

Le 800 computed n'atteste donc pas d'un dessin natif de graisse 800. Il s'agit de la sélection de face disponible par le navigateur, pas d'une interpolation de la fonte. `font-synthesis:none` est actif via BP `src/style.css:75`. Aucune substitution de fichier de police pendant cet audit.

## Carte des rôles, sources et classification

| Occurrence / rôle | Source précise | Métrique à 1920 | Classe factuelle |
|---|---|---|---|
| Nom build | App.vue:5910, DcField text, UI frost.css:305 | Content 12/700/12 ; input natif une ligne | A |
| Genre Homme/Femme | App.vue:5902, DcSegmentedChoice, UI frost.css:348 | Content 12/700/12 ; centrage grid | A métriques ; pas d'autorisation wrap déduite de CSS normal |
| Niveau label/valeur | App.vue:5919, UI frost.css:394,404 | Content 12/700/12 | A |
| Colonnes Allocation Total/Base/Parcho | BP style.css:6010, denseData.css heading | Label 14/800/14 | A |
| Allocation « + » | BP style.css:6044–6048 + élément b | 14/900/14 fixe, bolder UA sur parent800 | C |
| Relevés principales/secondaires/dommages/résistances | denseData.css + denseStatLine.css + denseStatReadout.css | Content 12/700/12, mono, tabulaire | A |
| FM valeurs/libellés | App.vue:6220, mêmes dense-* | Content 12/700/12 ; valeur et libellé mono | A ; hauteur de rangée ≠ line-box |
| Base/Parcho | UI frost.css:439 + BP allocation-input | Content 12/700/12, input48×32 | A |
| Tags PvM/PvP | DcCompactControl, BP style.css:6526 | Content 12/700/12, contrôle compact | A métriques |
| Tags message non sauvegardé | BP style.css:5918 | Content 12/700/12 ; CSS normal | A métriques ; D pour permission de wrap non formalisée |
| Bonus titre | BP style.css:4473 | Label multiline14/800/21 | A |
| Bonus compteur / stats / unités | BP style.css:4478,4548 ; denseStatLine | Content mono12/700/12 ; % dans libellé | A |
| Conditions nom | BP style.css:5389, App.vue:2980 | Label multiline14/800/21, quatre lignes max | A |
| Conditions type/niveau/expression/actual | BP style.css:5398–5450 | Content mono12/700/12, largeur intrinsèque mesurée | A |
| Conditions header | BP style.css:5308 | Label14/800/14, tracking −0.11662 | C tracking hérité ; métriques A |
| Search titre | BP style.css:3376 | Label multiline14/800/21, complet, anywhere | A pour typographie ; Search NON COVERED |
| Search niveau/type/sections/descriptions/empty | BP style.css:3290–3403 | Content multiline12/700/18 | A métriques |
| Search Panoplie | UI inlineAction.css:12–13 | Content multiline12/700/18 | A ; focus C5 hors présent audit |
| Search S1 valeur | BP style.css:3449 ; denseData value | Content12/700/12, nowrap | A |
| Search S1 libellé | BP style.css:3454–3459 | Content12/700/12 mais wrap autorisé | C — contradiction wrap/line-box |
| Search armes valeur/libellé | BP style.css:3423–3429 | Content12/700/12 mais wrap naturel conservé | C — même contradiction ; famille distincte des S1 |
| Search quick valeur | CharacteristicFieldButton.vue:18,64 | Content12/700/12, piste36 | A typographie ; B composition locale |
| Search badge nombre filtres | BP style.css:445–823 | 9/900/9 | C |
| Search detailed historique | mêmes règles locales | 9–12px, 820/850/900, 13.5/15/16.5/18/normal | C |
| Search/Library QField | UI field + Quasar QField.sass:114 | Content mais tracking .00937em restant | C tracking |
| Bibliothèque titre | BP style.css:4913 | Label14/800/14 + tracking h2 | C tracking ; D wrap non explicité |
| Bibliothèque nom/classe/date/tags | BP style.css:5012–5184 | 14/900/21 ; 11/650/16.5 ; 8/700/10 ; 10/900/15 | C ; ne pas confondre tout le contenu avec le titre couvert |
| Actions texte Importer/Nouveau/ajouter sélection | DcQuasarActionAdapter → DcAction text | Label14/800/14, nowrap | A |
| DcMenuAction, menus allocation/build | UI nativeMenuAction + dense roles | Content12/700/12 | A |
| Tooltip simple | UI frost.css:31, BP style.css:6614 | Content multiline12/700/18 | A |
| Tooltip riche | BP style.css:6628 + equipment-effects | base12/700/1.42, titre15/950/21.3, lignes12/950 ou780/13.8 | C ; témoin legacy explicite dans catalogue |
| Dialogues nom/unsaved/delete/import | BP style.css:5468 et règles locales précédentes | 23/950/25.3 ; 13/650/17.55 ; boutons12/760/18 | C |
| Dialogue Panoplie titre | BP style.css:7268 | Label14/800/14 + tracking h2 | C tracking, A métriques |
| Dialogue Panoplie pièces/paliers | BP style.css:7127–7674 | 13/900/19.5, 11/750/16.5, valeurs11/900/16.5 | C ; distinct des cartes Bonus COVERED |
| Footer Prévisualisation | BP style.css, selector spell-simulator-open-button | 13/850/19.5, .01em | C |
| Catalogue des sorts + buffs | SpellSimulator.vue styles scoped | signatures B46–B62 ci-dessous, toutes locales | C ; hors Geometry |
| SpellZoneLab / états inactifs de sélection/craft/sync | inventaire statique en annexe | non mesurés au runtime | C* provenance locale ; aucune prétention de visibilité |

## WRAP

Le contrat de rôle prime sur le nombre de lignes effectivement observé. `white-space:normal` seul ne prouve pas une permission fonctionnelle de wrap : un input text est natif monoligne ; Total, Base, Parcho et les contrôles compacts ne deviennent pas multiline automatiquement.

| Rôle | Wrap autorisé | Maximum | Line-box runtime / projection | Contraintes réelles | Verdict |
|---|---|---|---|---|---|
| Bonus titre | OUI | pas de clamp contractuel | 21/28/42 | normal, word-break normal, pas ellipsis | A |
| Conditions nom | OUI | 4 lignes | 21 fixe hors Geometry | normal, largeur déterminée par mesure de mots complets | A |
| Search titre | OUI | intrinsèque | 21/28/42 | normal, anywhere, pas clamp/ellipsis | A |
| Content Search descriptions/meta | OUI | intrinsèque | 18/24/36 | normal, anywhere | A |
| Panoplie inline / tooltip simple | OUI | intrinsèque | 18/24/36 si contexte, sinon18 | normal | A |
| DenseStatLine labels/valeurs | NON | 1 | 12/16/24 | nowrap, label ellipsis, valeur alignée | A |
| Search valeur S1 | NON | 1 | 12/16/24 | nowrap | A |
| Search libellé S1 | OUI, commentaire explicite | non borné | **12/16/24 mono** | normal, anywhere | **C** |
| Search arme standard | OUI, commentaire explicite | non borné | **12/16/24 mono** | naturel dans deux tracks | **C** |
| Conditions expressions/valeurs | NON | 1 |12 fixe | nowrap ; ligne16px structurelle | A |
| Conditions type | NON dans composition mesurée intrinsèque | 1 |12 fixe | largeur dérivée du texte ; pas de wrap autorisé par son rôle | A |
| Library nom/classe | NON, ellipsis explicite |1 |21 /16.5 | nowrap/ellipsis | C : métriques multiline pour rôles mono, en plus des poids |
| Tooltip riche nom/meta/ranges | NON, ellipsis explicite |1 |21.3/15.62/12.65 | nowrap/ellipsis | C |
| Library titre / aide Tags non sauvé | NON ÉTABLI contractuellement | non établi |14 /12 | CSS permissif normal | D limité à permission wrap |
| Catalogue headings/nav/labels de preuve | mixte, source par selector en annexe | non borné sauf actions mono |14 ou12 souvent mono | plusieurs blocs de texte libre restent CSS normal | C si texte libre multiligne ; ne pas assimiler aux actions mono |

Sources de règle : UI Design System §7 ; foundations type-label-ui/type-label-ui-multiline/type-content-ui/type-content-ui-multiline. Le contraste Search S1/C9 est un conflit réel avec des choix précédemment acceptés ponctuellement, pas une autorisation de corriger pendant cet audit.

Preuves catalogue supplémentaires à1920 : « Ratio métier » (dark et light) est réellement réparti sur deux rangées séparées de12px dans `.catalog-dense-data-grid-footer` ; les titres de registre « frost-action » et « frost-compact-control » sont sur deux rangées séparées de14px. Ce sont des contraintes du specimen/chrome du catalogue, pas de nouveaux contrats canoniques. Sources UI `UiCatalog.vue:942,1519,1540`.

Faux positif exclu : les liens inline du registre (« Hauteur de contrôle compact », « Chiffres tabulaires », « Capacité numérique5 », « Gap fonctionnel ») ont un computed individuel12/12, mais se trouvent dans un paragraphe dont la line-box est18 ; leurs deux rects sont effectivement séparés de18px. On ne les compte donc pas comme des lignes rendues à12px sur la seule foi du computed enfant. Source UI `UiCatalog.vue:1275–1287`. Le rapport conserve les signatures individuelles, tout en attribuant la construction de la ligne à son vrai propriétaire.

## LINE_BOXES — interprétation

- Mono canonique : 12/14 à référence ; 16/19 à2560 ;24/28 à3840.
- Multiline canonique :18/21 ;24/28 ;36/42.
- Héritages réels : 1.5 du body Quasar sur diverses recettes locales ; 1.42 du tooltip riche ; 1.1/1.35 des dialogues ; 1.15 des effets riches ;1.25/1.28/1.3/1.32 des familles Sorts.
- `normal` est une vraie valeur computed de certains contrôles hérités. Pour `::placeholder`, elle ne permet PAS de conclure que le conteneur a une line-box “normal” : le QField Search réel est à12/16/24. Les entrées placeholder sont distinctes dans les signatures.
- Les dimensions structurelles ne sont pas la hauteur de glyphes : exemple Niveau, line-box12 mais piste30 à1920 ; Homme bouton30 avec Range texte14 ; quick valeur line-box12 mais cellule32.
- Aucun usage actif de la line-height comme unique centrage n'est établi pour les rôles canoniques contrôlés : grid/place-items/align-items possèdent ce centrage. Les valeurs locales des anciens contrôles sont bien listées ; ne pas transformer toute line-height héritée en “hack de centrage” sans preuve.
- Les fractions 13.5/16.5 du detailed demeurent même dans un ancêtre Geometry : ces recettes ne consomment pas les métriques projetées. Elles sont historiques/hors ownership de la quantification, PAS une dérivation fautive 19×1.5.
- Le chargement transitoire du simulateur a également été observé à14/400/50 via héritage h3 Quasar dans un premier essai. Il est **exclu des instantanés stabilisés et des compteurs**, conservé ici comme état transitoire connu, pas assimilé à une signature stable.

## LETTER_SPACING / QUASAR_INHERITANCE

| Origine | Consumers constatés | Valeur à1920 | Neutralisation | Classe |
|---|---|---:|---|---|
| Quasar h2, -.00833em | Conditions, Library, dialogue Panoplie | −0.11662px | NON, font shorthand ne réinitialise pas tracking | C |
| Même h2 sur titre23 | dialogues nom/unsaved/delete/import | −0.19159px | NON | C |
| Quasar QField .00937em | Search rempli, placeholders Search/Library |0.11244px ; Search2560=.14992,3840=.22488 | NON | C |
| Quasar h1 -.01562em | catalogue h1 UI dans harness |−0.21868px | NON | C |
| Quasar h4 .00735em | titres fiches de fondation catalogue |.1029px ; ancien lab titre12=.0882 | NON | C |
| Locale .01em | date8, état Équipé8, footer13 |.08 / .13px | voulue dans ancienne recette, non canonisée | C |
| Locale .04em | titres detailed9 |.36px | NON | C |
| Locale .12em | tooltip riche heading10 |1.2px | NON | C |
| Locale .08em | headings Sorts10/9, eyebrow catalogue10 |.8 / .72px | NON | C |

Les règles et calculs viennent de Quasar `src/css/variables.sass`, `src/css/core/typography.sass`, `src/components/field/QField.sass:114`, et des selectors BP/UI détaillés en annexe.

- Les nouvelles cartes Search h3/h4 ne portent pas le tracking Quasar grâce à leurs resets. Le **champ de recherche**, distinct de la carte, en conserve.
- UA `b/strong` peut introduire bolder : le « + » Allocation devient900, et certains témoins du catalogue deviennent900 sur parent700. Un font shorthand ne supprime pas un font-weight réappliqué sur l'enfant.
- Dans le catalogue, les `code` restent `monospace,monospace` (40 fragments). B : rôle de code/documentation distinct ; ce n'est pas une seconde police produit étendue silencieusement.
- Le specimen `font-ui` laisse taille/poids non spécifiés par définition ; son14/400/21 hérité est B comme témoin de famille, pas un rôle typographique stable supplémentaire.
- `font-variant-numeric:tabular-nums!important` global UI survit aux shorthands font ; confirmé sur tous les fragments retenus. Les autres attributs de fonte/line-height nécessitent toujours l'analyse de cascade.
- Material Icons exclus ; les chevrons du portrait et autres usages purement graphiques ne deviennent pas des rôles UI ordinaires.

## NUMERIC — capacités et structure

Source : UI theme.css:78–79,115–116 ; denseStatLine.css:10–24 ; BP CharacteristicFieldButton.vue ; formatEffectNumber/quantityFormatter App.vue:195,1804 ; SearchRichChoice.

| Capacité | Largeur1920/2560/3840 | Chaîne de borne testée | Largeur texte1920/2560/3840 | Marge1920/2560/3840 |
|---|---|---|---|---|
| capacity-4 |30/40/60 |9 999 |29.03125 /38.71875 /58.0625 |.96875 /1.28125 /1.9375 |
| capacity-5 |36/48/72 |99 999 |35.921875 /47.890625 /71.84375 |.078125 /.109375 /.15625 |
| quick filtre négatif |36/48/72 |-9 999 |33.765625 /45.015625 /67.53125 |2.234375 /2.984375 /4.46875 |
| field capacity-3 |48/64/96 extérieurs |999 |20.65625 /27.546875 /41.3125 |champ intérieur après padding/bord :30/40/62 ; reste9.34375 /12.453125 /20.6875 |

Capacity-3 promet trois chiffres, pas un signe/une décimale arbitraires (UI frost.css:437). Les autres chaînes signées du tableau DOM sont des probes comparatives, pas des extensions de contrat. Les bornes4/5 et les largeurs déclarées ne prouvent pas à elles seules un clamp métier : les plages autorisées de chaque consumer restent de sa responsabilité.

- Borne négative capacity-4 `-999` :25.390625/33.84375/50.765625 ; passe dans30/40/60.
- Séparateur fr-FR réellement rendu : **U+202F**, espace fine insécable. Le rapport conserve cette chaîne dans les mesures DOM ; les textes descriptifs normalisés des signatures ne servent pas à calculer les capacités.
- Signe réel des relevés et quick : **ASCII U+002D `-`**. Probe comparative U+2212 `−9 999` :35.6875 à12/700, distinct de33.765625 ; aucune substitution effectuée.
- S1 et Bonus : % porté par le **libellé**, pas ajouté dans la piste numérique. Armes/Sorts ont leurs propres valeurs, unités, signes et descriptions ; ne sont pas promus S1.
- Search S1 emploie sa piste **max-content** commune au bloc de stats, pas une capacité universelle copiée (style.css:3432). Armes : span valeur/plage + libellé dans la piste résiduelle ; aucune nouvelle largeur n'est déduite.
- Budgets `995 / 995`, champs Niveau et valeurs parenthésées Conditions : relevés séparés dans les signatures, pas assimilés à une unique valeur capacity-5.
- Avances de glyphes et coordonnées de texte fractionnaires sont normales. Elles ne sont pas des fractions structurelles à éliminer.

## MULTI_RESOLUTION — conclusion d'ownership

Les quatre métriques canoniques projetées sont entières et observées ; 2560 Label multiline = **19/28**, jamais19/28.5. Le test existant Geometry confirme la fermeture des boîtes/cartes/mini-slots et le déterminisme aux trois résolutions (8/8, dont fixture navigateur).

**Fractions structurelles introduites par les métriques typographiques Geometry contrôlées : 0.**
Cela ne signifie PAS “toute coordonnée DOM de l'application est entière” :
- centrage du texte et avance des glyphes fractionnaires ;
- largeur intrinsèque du titre Bonus151.8125 à1920 ;
- rangées historiques hors Geometry ;
- detailed13.5/16.5 et dialogues25.3/17.55/tooltip13.8 restent présents.
Ces catégories sont séparées, conformément à BUILD_GEOMETRY.md, sans utiliser le zéro comme alibi pour déclarer les recettes legacy conformes.

Les tableaux DOM suivants distinguent élément, Range de texte, ligne CSS et approximation d'encre. Ils ne confondent pas une piste32 ou une rangée18 avec line-height32/18.

## DIVERGENCES — liste exploitable, aucune correction

| ID | Rôle | Fait / provenance | Contrat applicable | Classe / impact |
|---|---|---|---|---|
| T01 | Label800 | face chargée900 Black ; aucun fichier800 dans import Roboto | UI Label weight800, theme.css:155 | D sur intention de face ; métriques actuelles mesurées sur Black |
| T02 | Headers h2 | tracking Quasar survit au font token | Label UI + tracking neutre attendu des rôles couverts | C ; −.11662px/lettre à14 |
| T03 | Search/Library champ | .00937em QField | champ Content canonique | C ; .11244/.14992/.22488 selon taille |
| T04 | Allocation + | bolder UA + taille14 locale non projetée | header Label parent14→19→28 | C ; + reste14/900/14 |
| T05 | Search S1 label | wrap autorisé + Content mono | règle wrap→multiline | C ; lignes12/16/24 au lieu de la famille multiline applicable |
| T06 | Search armes | même conflit, famille arme distincte | règle wrap→multiline | C ; retour possible avec mono ; aucun changement layout autorisé |
| T07 | Library contenu secondaire |8/10/11/14, poids650/900, line-box10/15/16.5/21 | références UI et rôle mono/nowrap | C ; fixe à toutes résolutions, petits textes et ellipsis |
| T08 | Dialogues historiques |23/950/25.3 ;13/650/17.55 ;12/760/18 | rôles UI communs, pas recette stable de dialogue | C ; line-boxes fractionnaires hors Geometry |
| T09 | Tooltip riche / dialogue Panoplie interne |15/950/21.3 ;13/900/19.5 ;11/750/16.5 etc. | riches explicitement non certifiés comme simple tooltip | C ; coexiste avec simple tooltip canonique |
| T10 | Detailed, badge, footer, Sorts | signatures locales listées intégralement | pas de promotion par Geometry | C ; plusieurs poids/ratios fixes, fractions historiques |
| T11 | Catalogue UI | tracking h1/h2/h4, eyebrow10/900, strong UA | catalogue doit distinguer preuve/fondation de sa propre présentation | C pour chrome hérité ; B pour témoin legacy/famille/code explicitement documentaire |
| T12 | Tags aide / Library titre | permission wrap non établie malgré CSS normal | choix mono/multiline par rôle | D ; pas de violation déduite d'une simple occurrence sur une ligne |
| T13 | alias --font-display | usages style.css:5763, SpellZoneLab.vue:168,188,269 ; pas de définition src | source de famille UI | C* statique : shorthand peut devenir invalide ; non activé/certifié pendant ce parcours |

## D_DECISIONS

Aucune nouvelle taille, graisse ou line-box proposée.

- **D1 — face Label.** Fait : le rôle800 est peint avec Roboto-Black900 disponible. Le système expose déjà le rôle800 et la face900, sans établir que leurs dessins doivent être assimilés. Question humaine pour la prochaine passe : ce résultat de sélection de fonte constitue-t-il l'intention validée du Label, ou faut-il exiger une face correspondant au poids déclaré avant de juger son rendu ? Aucun téléchargement/changement ici.
- **D2 — contrat wrap Search S1/armes.** Fait : choix local précédemment accepté de wrap naturel + mono, contradictoire avec la règle générale acquise. Les options de rôle existantes sont mono ou multiline, pas une nouvelle valeur. Question à arbitrer avant correction : quel contrat de wrap doit faire autorité pour ces deux familles ? Elles restent listées C en l'état.
- **D3 — rôles non explicités.** Aide Tags sans build sauvegardé et titre Library : aucune permission de wrap explicite démontrée ; le style normal ne suffit pas. Question : ces rôles sont-ils contractuellement mono ou autorisés à wrapper ? Aucun autre C historique n'est transformé automatiquement en D.

## FOLLOW_UP

02 Iconographie : seulement dépendance entre rangée/piste et boîte typographique, glyphes graphiques exclus. Pas de mesure de PNG, Renvoi, taille d'icône ou transparence.
03 Rayons : aucune investigation ni proposition. Aucune décision de C5 focus/padding/rayon.
Aucun autre chantier rouvert.

## VALIDATION / fiabilité

- Startup BP : PASS ; root/HEAD/UI SHA contrôlés.
- Tests existants `node node_modules/tsx/dist/cli.mjs --test tests/build-geometry.test.ts` : **8/8**.
- Premier essai de lancement de ces tests avec strip-types natif : échec de résolution des imports sans extension, **outil de lancement inadapté**, pas échec produit ; reprise avec le runner tsx du repo, succès. Aucun fichier changé.
- UI ui:validate:strict : **0 erreur, sans baseline**.
- BP ui:validate:strict : **0 erreur, 696 legacy, 28 dynamic unresolved**. Ces chiffres portent sur le validateur existant, pas sur le décompte des écarts typographiques de ce rapport.
- BP governance:check : PASS. Ne certifie ni DA ni sémantique COVERED.
- Pas de full build/suite inutile : aucune modification produit, Vite existant a servi les modules ; contrôles Geometry et strict proportionnés au mandat.
- Mesures runtime stabilisées : aucune pageerror, aucun Vite error overlay. **96 réponses404 /19 URLs d'assets** constatées dans le parcours BP, aucune de fonte ; anciennes demandes d'icônes/effets, pas corrigées. Elles limitent toute conclusion iconographique, pas les métriques des textes effectivement rendus. Catalogue : zéro pageerror.
- Fontes attendues chargées ; face réelle contrôlée via CDP. Les largeurs de capacité viennent d'un span DOM avec tabular-nums réel, non d'une chaîne approximée.
- Canvas standalone utilisé uniquement pour l'approximation d'encre. Le champ auxiliaire glyph.width des snapshots de collect n'est PAS utilisé comme preuve de capacité : la réaffectation Canvas de “normal” peut conserver un tracking antérieur. Les mesures exactes de largeur publiées viennent de DOM/Range ; table perceptuelle issue d'un Canvas distinct sans tracking.
- Pas de Sync, pas d'API Tauri ; endpoints locaux GET/HEAD uniquement ; aucune requête externe ni mutation réseau effectuée. Seuls le stockage éphémère du navigateur et les objets en mémoire du témoin ont pu évoluer. Aucune donnée AppData/profil réel manipulée.
- Ce n'est pas une capture de la vraie fenêtre WebView2 ni une validation optique humaine. Pas de prise de contrôle du PC. Le runtime bureau existant n'a pas été fermé.
- Contrôle final : processus BuildPlanner48164 encore présent, fenêtre titrée BuildPlanner ; Vite37040 répond HTTP200 sur5175.

## GIT / conservation

Seul fichier créé dans les repos par cette passe : ce rapport.
BuildPlanner : roadmap préexistante modifiée + rapport non suivi.
UI : working tree propre. Staging vide dans les deux repos ; aucun commit/push.
Roadmap avant/après : **49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63**.
DOCUMENTATION_DRIFT_PENDING reste OUI. Aucun changement de PROJECT_STATE, statuts, tests, baseline, fingerprint, allowlist ou tokens.

## SOUS_AGENTS

| Modèle | Branche lecture seule | Utilité réelle |
|---|---|---|
| Luna / high | inventaire statique transversal des deux src | localisation des recettes, variantes et aliases ; complété par extraction structurée PostCSS du main |
| Terra / high | contrats, héritages, wrap et ownership | distinction rôle/geometry, conflits Search S1/armes ; conclusions revues avec cascade computed par le main |

Deux sous-agents, aucune récursion, aucun FAST. Le main a relu les sources critiques et corrigé les surclassifications initiales : égalité à un token ≠ A ; hardcode équivalent ≠ B sans justification ; CSS normal ≠ permission wrap ; métrique Search canonique ≠ composition COVERED.
Skills frontend-testing-debugging / Playwright utilisés pour l'isolation et les preuves runtime ; aucune modification produit issue de leur application.

---

# Tableaux de preuve

## SIGNATURES — inventaire computed reproductible

BuildPlanner : **62** signatures à 1920, **69** à 2560, **69** à 3840. Catalogue UI consommé : **18** à chacune des trois résolutions. Union des signatures exactes, applications + catalogue + toutes résolutions : **94**. Les signatures projetées différentes ne sont pas de nouveaux rôles canoniques.

Comptages = fragments textuels DOM et valeurs/placeholders des contrôles, observés dans les états listés ; un même item parcouru dans deux recherches compte deux fois. Tout contenu mis en page dans un scroll est compté, y compris hors de sa portion visible à cet instant ; les éléments hidden/inert/sr-only et Material Icons sont exclus. Deux chevrons graphiques du portrait sont exclus séparément. Les chiffres ne représentent ni le nombre de composants uniques ni tout le corpus métier.

Famille abrégée **R** = Roboto, -apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif. Toutes les lignes ci-dessous ont font-variant-numeric=tabular-nums, font-style=normal, font-synthesis=none, word-break=normal. `ws/ow/to/tt` = white-space / overflow-wrap / text-overflow / text-transform. `n` = normal, `nw` = nowrap, `a` = anywhere, `c` = clip, `e` = ellipsis.

### BuildPlanner

| ID | n1920 | R : taille / poids / line-box | Tracking | ws / ow / to / tt | Projection taille/line-box 2560 → 3840 | Exemples / origine | Classe |
|---|---:|---|---|---|---|---|---|
| B1 | 141 | R 12px/700/12px | normal | nw/n/c/— | 16px/16px, 12px/12px → 24px/24px, 12px/12px | build: 3 390 ; build: 130 ; build: 10 | A métriques ; B adaptation locale ; portée wrap au § WRAP |
| B2 | 95 | R 12px/700/12px | normal | nw/n/e/— | 16px/16px, 12px/12px → 24px/24px, 12px/12px | build: Points de vie ; build: Prospection ; build: PA | A métriques ; B adaptation locale ; portée wrap au § WRAP |
| B3 | 3 | R 14px/800/14px | normal | n/n/c/— | 19px/19px → 28px/28px | build: Total ; build: Base ; build: Parcho | A métriques ; B adaptation locale ; portée wrap au § WRAP |
| B4 | 1 | R 14px/900/14px | normal | n/n/c/— | 14px/14px → 14px/14px | build: + | C — recette locale |
| B5 | 42 | R 12px/700/12px | normal | n/n/c/— | 16px/16px, 12px/12px → 24px/24px, 12px/12px | build: 0 ; build: 370 ; build: 210 | A métriques ; B adaptation locale ; portée wrap au § WRAP |
| B6 | 3 | R 12px/700/normal | 0.11244px | pre/n/c/— | 16px/normal, 12px/normal → 24px/normal, 12px/normal | build: Rechercher un équipement... ; library: Rechercher un build, une classe ou un t ; search-quick: Rechercher un équipement... | C — tracking local/hérité |
| B7 | 18 | R 14px/800/21px | normal | n/n/c/— | 19px/28px, 14px/21px → 28px/42px, 14px/21px | build: Panoplie de Daïgoro ; build: Panoplie du Comte Harebourg ; conditions: Bâton de Daïgoro | A métriques ; B adaptation locale ; portée wrap au § WRAP |
| B8 | 1 | R 13px/850/19.5px | 0.13px | n/n/c/— | 13px/19.5px → 13px/19.5px | build: Prévisualisation des dégâts | C — tracking local/hérité |
| B9 | 2 | R 14px/800/14px | -0.11662px | nw/n/e/— | 14px/14px → 14px/14px | conditions: Problèmes de conditions ; set-dialog: Panoplie de Daïgoro | C — tracking local/hérité |
| B10 | 1 | R 14px/800/14px | -0.11662px | n/n/c/— | 14px/14px → 14px/14px | library: Bibliothèque | C — tracking local/hérité |
| B11 | 3 | R 14px/800/14px | normal | nw/n/c/— | 14px/14px → 14px/14px | library: Importer ; library: Nouveau brouillon ; set-dialog: Ajouter la sélection | A métriques ; B adaptation locale ; portée wrap au § WRAP |
| B12 | 1 | R 8px/700/10px | 0.08px | nw/n/c/— | 8px/10px → 8px/10px | library: 14:00 · 11 sept. 2026 | C — tracking local/hérité |
| B13 | 45 | R 14px/900/21px | normal | nw/n/e/— | 14px/21px → 14px/21px | library: Témoin ÉQUILIBRE — accents français et  ; spell-simulator: Pression ; spell-simulator: Ferveur | C — recette locale |
| B14 | 1 | R 11px/650/16.5px | normal | nw/n/e/— | 11px/16.5px → 11px/16.5px | library: Iop · Niveau 200 | C — recette locale |
| B15 | 2 | R 10px/900/15px | normal | nw/n/c/— | 10px/15px → 10px/15px | library: PvM ; library: PvP | C — recette locale |
| B16 | 4 | R 23px/950/25.3px | -0.19159px | n/n/c/— | 23px/25.3px → 23px/25.3px | name-dialog: Nommer le build ; unsaved-dialog: Modifications non enregistrées ; delete-dialog: Supprimer ce build ? | C — recette locale/héritée |
| B17 | 4 | R 13px/650/17.55px | normal | n/n/c/— | 13px/17.55px → 13px/17.55px | name-dialog: Donne un nom à cette version avant de l ; unsaved-dialog: Ce build a été modifié. Veux-tu le sauv ; delete-dialog: Cette action retire définitivement « Té | C — recette locale/héritée |
| B18 | 1 | R 14px/750/21px | normal | n/n/c/— | 14px/21px → 14px/21px | name-dialog: Témoin accentué | C — recette locale/héritée |
| B19 | 7 | R 12px/760/18px | normal | n/n/c/— | 12px/18px → 12px/18px | name-dialog: Annuler ; name-dialog: Enregistrer ; unsaved-dialog: Annuler | C — recette locale/héritée |
| B20 | 1 | R 9px/900/9px | normal | n/n/c/— | 9px/9px → 9px/9px | search-quick: 1 | C — recette locale |
| B21 | 517 | R 12px/700/18px | normal | n/a/c/— | 16px/24px, 12px/18px → 24px/36px, 12px/18px | search-quick: Niveau 200 ; search-quick: Lance ; search-quick: Informations | A métriques ; B adaptation locale ; portée wrap au § WRAP |
| B22 | 89 | R 14px/800/21px | normal | n/a/c/— | 19px/28px → 28px/42px | search-quick: Aiguille de Psikopompe ; search-quick: Ailes du Chaos ; search-quick: Alliance Brûlâme | A métriques ; B adaptation locale ; portée wrap au § WRAP |
| B23 | 69 | R 12px/700/18px | normal | n/n/c/— | 16px/24px, 12px/18px → 24px/36px, 12px/18px | search-quick: Panoplie de Psikopompe ; search-quick: Panoplie Brûlâme ; search-quick: Panoplie de Corruption | A métriques ; B adaptation locale ; portée wrap au § WRAP |
| B24 | 1005 | R 12px/700/12px | normal | n/a/c/— | 16px/16px → 24px/24px | search-quick: 45 à 53 ; search-quick: Dommages ; search-quick: 14 à 18 | C — wrap + métrique mono |
| B25 | 928 | R 12px/700/12px | normal | nw/a/c/— | 16px/16px → 24px/24px | search-quick: 450 ; search-quick: 40 ; search-quick: 30 | A métriques ; B adaptation locale ; portée wrap au § WRAP |
| B26 | 1 | R 11px/820/16.5px | normal | nw/n/e/— | 11px/16.5px → 11px/16.5px | search-detailed: Niveau | C — recette locale/héritée |
| B27 | 2 | R 10px/850/15px | normal | n/n/c/— | 10px/15px → 10px/15px | search-detailed: 0 ; search-detailed: 200 | C — recette locale/héritée |
| B28 | 2 | R 12px/850/18px | normal | n/n/c/— | 12px/18px → 12px/18px | search-detailed: - ; spell-simulator: Retour au build | C — recette locale/héritée |
| B29 | 3 | R 9px/900/13.5px | 0.36px | n/n/c/uppercase | 9px/13.5px → 9px/13.5px | search-detailed: Effets ; search-detailed: Dommages ; search-detailed: Résistances | C — recette locale/héritée |
| B30 | 52 | R 10px/850/normal | normal | pre/n/c/— | 10px/normal → 10px/normal | search-detailed: — | C — recette locale/héritée |
| B31 | 8 | R 12px/700/12px | 0.11244px | n/n/c/— | 16px/16px → 24px/24px | search-Dark Vlad: Dark Vlad ; search-Bouclier du Stalak: Bouclier du Stalak ; search-Mauvaise Pioche: Mauvaise Pioche | C — tracking local/hérité |
| B32 | 4 | R 13px/900/19.5px | normal | nw/n/e/— | 13px/19.5px → 13px/19.5px | set-dialog: Coiffe de Daïgoro ; set-dialog: Collier Rouge de Daïgoro ; set-dialog: Pagne de Daïgoro | C — texte local (hors actions/titre canonique) |
| B33 | 4 | R 11px/750/16.5px | normal | nw/n/e/— | 11px/16.5px → 11px/16.5px | set-dialog: Niveau 83 · Chapeau ; set-dialog: Niveau 86 · Amulette ; set-dialog: Niveau 82 · Ceinture | C — texte local (hors actions/titre canonique) |
| B34 | 4 | R 8px/700/10px | 0.08px | n/n/c/— | 8px/10px → 8px/10px | set-dialog: Équipé | C — tracking local/hérité |
| B35 | 3 | R 12px/900/18px | normal | n/n/c/— | 12px/18px → 12px/18px | set-dialog: 2 items ; set-dialog: 3 items ; set-dialog: 4 items | C — texte local (hors actions/titre canonique) |
| B36 | 64 | R 11px/900/16.5px | normal | n/n/c/— | 11px/16.5px → 11px/16.5px | set-dialog: 50 ; set-dialog: 30 ; set-dialog: 6 | C — texte local (hors actions/titre canonique) |
| B37 | 64 | R 11px/750/16.5px | normal | n/n/c/— | 11px/16.5px → 11px/16.5px | set-dialog: Vitalité ; set-dialog: Puissance ; set-dialog: Prospection | C — texte local (hors actions/titre canonique) |
| B38 | 1 | R 15px/950/21.3px | normal | nw/n/e/— | 15px/21.3px → 15px/21.3px | rich-tooltip: Coiffe de Daïgoro | C — recette locale/héritée |
| B39 | 1 | R 11px/850/15.62px | normal | nw/n/e/— | 11px/15.62px → 11px/15.62px | rich-tooltip: Panoplie de Daïgoro | C — recette locale/héritée |
| B40 | 1 | R 11px/750/15.62px | normal | nw/n/e/— | 11px/15.62px → 11px/15.62px | rich-tooltip: Niveau 83 · Chapeau | C — recette locale/héritée |
| B41 | 1 | R 10px/950/14.2px | 1.2px | n/n/c/uppercase | 10px/14.2px → 10px/14.2px | rich-tooltip: Effets | C — recette locale/héritée |
| B42 | 10 | R 12px/950/13.8px | normal | n/n/c/— | 12px/13.8px → 12px/13.8px | rich-tooltip: 70 ; rich-tooltip: 30 ; rich-tooltip: 20 | C — recette locale/héritée |
| B43 | 10 | R 12px/780/13.8px | normal | nw/n/e/— | 12px/13.8px → 12px/13.8px | rich-tooltip: Vitalité ; rich-tooltip: Agilité ; rich-tooltip: Sagesse | C — recette locale/héritée |
| B44 | 10 | R 11px/700/12.65px | normal | nw/n/e/— | 11px/12.65px → 11px/12.65px | rich-tooltip: [51 à 70] ; rich-tooltip: [21 à 30] ; rich-tooltip: [16 à 20] | C — recette locale/héritée |
| B45 | 3 | R 12px/760/18px | normal | nw/n/c/— | 12px/18px → 12px/18px | import-dialog: Annuler ; import-dialog: Écraser ; import-dialog: Sauvegarder | C — recette locale/héritée |
| B46 | 2 | R 11px/850/16.5px | normal | n/n/c/— | 11px/16.5px → 11px/16.5px | spell-simulator: Catalogue ; spell-simulator: Prévisualisation | C — recette locale/héritée |
| B47 | 2 | R 10px/800/normal | normal | nw/n/c/— | 10px/normal → 10px/normal | spell-simulator: Base ; spell-simulator: Calculés | C — recette locale/héritée |
| B48 | 44 | R 11px/700/14.52px | normal | n/n/c/— | 11px/14.52px → 11px/14.52px | spell-simulator: Niveau 132 ; spell-simulator: Niveau 133 ; spell-simulator: Niveau 134 | C — recette locale/héritée |
| B49 | 91 | R 10px/850/10px | normal | n/n/c/— | 10px/10px → 10px/10px | spell-simulator: 1 ; spell-simulator: 2 ; spell-simulator: 3 | C — recette locale/héritée |
| B50 | 216 | R 11px/750/14.08px | normal | n/n/c/— | 11px/14.08px → 11px/14.08px | spell-simulator: Coût : ; spell-simulator: Portée : ; spell-simulator: Lancers par tour : | C — recette locale/héritée |
| B51 | 216 | R 11px/900/14.08px | normal | n/n/c/— | 11px/14.08px → 11px/14.08px | spell-simulator: 3 PA ; spell-simulator: 1–4 ; spell-simulator: 4 | C — recette locale/héritée |
| B52 | 62 | R 10px/900/15px | 0.8px | n/n/c/— | 10px/15px → 10px/15px | spell-simulator: DÉGÂTS / SOINS ; spell-simulator: BONUS / MALUS ; spell-simulator: DÉPLACEMENTS | C — recette locale/héritée |
| B53 | 76 | R 11px/850/14.3px | normal | n/a/c/— | 11px/14.3px → 11px/14.3px | spell-simulator: 202 à 221 (240 à 264) ; spell-simulator: + 10 % Érosion ; spell-simulator: 106 à 115 (134 à 143) | C — recette locale/héritée |
| B54 | 89 | R 10px/700/13px | normal | n/a/c/— | 10px/13px → 10px/13px | spell-simulator: ( ; spell-simulator: 2 ; spell-simulator: ) | C — recette locale/héritée |
| B55 | 13 | R 11px/900/14.3px | normal | n/a/c/— | 11px/14.3px → 11px/14.3px | spell-simulator: Repousse ; spell-simulator: Téléporte ; spell-simulator: Avance | C — recette locale/héritée |
| B56 | 20 | R 9px/900/13.5px | 0.72px | n/n/c/— | 9px/13.5px → 9px/13.5px | spell-simulator: Invocation : ; spell-simulator: Non chargé : ; spell-simulator: Chargé : | C — recette locale/héritée |
| B57 | 1 | R 11px/800/14.3px | normal | n/a/c/— | 11px/14.3px → 11px/14.3px | spell-simulator: Invoque : | C — recette locale/héritée |
| B58 | 1 | R 11px/750/normal | normal | pre/n/c/— | 11px/normal → 11px/normal | spell-simulator: Buff, sort ou classe… | C — recette locale/héritée |
| B59 | 254 | R 11px/900/16.5px | normal | nw/n/e/— | 11px/16.5px → 11px/16.5px | spell-simulator: + 5 PA ; spell-simulator: + 3 PM ; spell-simulator: + 20 % Vitalité | C — recette locale/héritée |
| B60 | 254 | R 9px/700/11.25px | normal | nw/n/e/— | 9px/11.25px → 9px/11.25px | spell-simulator: Précipitation ; spell-simulator: Agitation ; spell-simulator: Vitalité | C — recette locale/héritée |
| B61 | 254 | R 10px/850/normal | normal | n/n/c/— | 10px/normal → 10px/normal | spell-simulator: 0 | C — recette locale/héritée |
| B62 | 254 | R 10px/850/15px | normal | nw/n/c/— | 10px/15px → 10px/15px | spell-simulator: / 1 ; spell-simulator: / 2 ; spell-simulator: / 10 | C — recette locale/héritée |

### Catalogue UI dans le harness consommateur

| ID | n1920 | R : taille / poids / line-box | Tracking | ws / ow / to / tt | Projection taille/line-box 2560 → 3840 | Exemples / origine | Classe |
|---|---:|---|---|---|---|---|---|
| U1 | 1 | R 14px/800/14px | -0.21868px | n/n/c/— | 14px/14px → 14px/14px | ui-catalog: Dofus Companion UI — catalogue vivant | C — tracking catalogue/local ou hérité |
| U2 | 2343 | R 12px/700/18px | normal | n/n/c/— | 12px/18px → 12px/18px | ui-catalog: Référence visuelle, navigable et testab ; ui-catalog: Contrat canonique réutilisable. ; ui-catalog: Visible, mais non promu comme contrat. | A/B/C selon rôle : voir catalogue ci-dessous |
| U3 | 2724 | R 12px/700/12px | normal | n/n/c/— | 12px/12px → 12px/12px | ui-catalog: Fondations ; ui-catalog: Matériaux ; ui-catalog: Frost accentué | A/B/C selon rôle : voir catalogue ci-dessous |
| U4 | 19 | R 10px/900/10px | 0.8px | n/n/c/— | 10px/10px → 10px/10px | ui-catalog: FONDATIONS ; ui-catalog: THÈME ; ui-catalog: MATÉRIAUX | C — tracking catalogue/local ou hérité |
| U5 | 5 | R 14px/800/14px | -0.11662px | n/n/c/— | 14px/14px → 14px/14px | ui-catalog: Standards réellement réutilisables ; ui-catalog: Mode sombre ; ui-catalog: Mode clair | C — tracking catalogue/local ou hérité |
| U6 | 55 | R 14px/800/14px | normal | n/n/c/— | 14px/14px → 14px/14px | ui-catalog: Typographies ; ui-catalog: Action ; ui-catalog: Typographies spécifiques / à auditer | A/B/C selon rôle : voir catalogue ci-dessous |
| U7 | 115 | R 14px/800/14px | 0.1029px | n/n/c/— | 14px/14px → 14px/14px | ui-catalog: Police UI commune ; ui-catalog: Label UI ; ui-catalog: Contenu UI | C — tracking catalogue/local ou hérité |
| U8 | 40 | monospace 12px/700/18px | normal | n/n/c/— | 12px/18px → 12px/18px | ui-catalog: --dc-font-ui ; ui-catalog: --dc-type-label ; ui-catalog: --dc-type-content | B — code technique ; famille UA |
| U9 | 3 | R 14px/400/21px | normal | n/n/c/— | 14px/21px → 14px/21px | ui-catalog: Interface Dofus Companion ; ui-catalog: > | A/B/C selon rôle : voir catalogue ci-dessous |
| U10 | 1 | R 14px/800/21px | normal | n/n/c/— | 14px/21px → 14px/21px | ui-catalog: Un titre principal complet destiné à se | A/B/C selon rôle : voir catalogue ci-dessous |
| U11 | 1 | R 12px/700/17.04px | normal | n/n/c/— | 12px/17.04px → 12px/17.04px | ui-catalog: Référence de chantier — tooltip riche | B — témoin legacy explicite (pas stable) |
| U12 | 6 | R 14px/700/21px | normal | n/n/c/— | 14px/21px → 14px/21px | ui-catalog: Sous-panneau passif ; ui-catalog: Dialogue Frost ; ui-catalog: V5 — V4 bis 32 / 4 + fade alpha termina | A/B/C selon rôle : voir catalogue ci-dessous |
| U13 | 6 | R 12px/900/18px | normal | n/n/c/— | 12px/18px → 12px/18px | ui-catalog: Référence Structural dans le témoin Liq ; ui-catalog: Témoin Liquid Overlay · mode dialog ; ui-catalog: Témoin Liquid Overlay · mode workspace | A/B/C selon rôle : voir catalogue ci-dessous |
| U14 | 26 | R 14px/800/14px | normal | nw/n/c/— | 14px/14px → 14px/14px | ui-catalog: Voir Liquid Overlay · dark ; ui-catalog: Copier ; ui-catalog: Entrer au clavier | A/B/C selon rôle : voir catalogue ci-dessous |
| U15 | 30 | R 12px/700/12px | normal | nw/n/c/— | 12px/12px → 12px/12px | ui-catalog: Alertes (1) ; ui-catalog: Défilement horizontal neutre — contenu  ; ui-catalog: Libellé | A/B/C selon rôle : voir catalogue ci-dessous |
| U16 | 2 | R 12px/700/normal | 0.11244px | pre/n/c/— | 12px/normal → 12px/normal | ui-catalog: Rechercher… | C — tracking catalogue/local ou hérité |
| U17 | 2 | R 12px/700/12px | 0.0882px | n/n/c/— | 12px/12px → 12px/12px | ui-catalog: Scroll sans rail — indication par bord  | C — tracking catalogue/local ou hérité |
| U18 | 20 | R 12px/700/12px | normal | nw/n/e/— | 12px/12px → 12px/12px | ui-catalog: Libellé résiduel ; ui-catalog: Piste roomy ; ui-catalog: Normal | A/B/C selon rôle : voir catalogue ci-dessous |

## FONT_SIZES / FONT_WEIGHTS / LINE_BOXES — compteurs observés

### Tailles

| Valeur | BP1920 | BP2560 | BP3840 | UI catalogue1920 |
|---|---:|---:|---:|---:|
| 8px | 5 | 5 | 5 | 0 |
| 9px | 278 | 278 | 278 | 0 |
| 10px | 809 | 809 | 809 | 19 |
| 11px | 969 | 969 | 969 | 0 |
| 12px | 2843 | 113 | 113 | 5168 |
| 13px | 9 | 9 | 9 | 0 |
| 14px | 163 | 69 | 69 | 212 |
| 15px | 1 | 1 | 1 | 0 |
| 16px | 0 | 2729 | 0 | 0 |
| 19px | 0 | 94 | 0 | 0 |
| 23px | 4 | 4 | 4 | 0 |
| 24px | 0 | 0 | 2729 | 0 |
| 28px | 0 | 0 | 94 | 0 |

### Poids

| Valeur | BP1920 | BP2560 | BP3840 | UI catalogue1920 |
|---|---:|---:|---:|---:|
| 400 | 0 | 0 | 0 | 3 |
| 650 | 5 | 5 | 5 | 0 |
| 700 | 3210 | 3209 | 3209 | 5168 |
| 750 | 287 | 287 | 287 | 0 |
| 760 | 10 | 10 | 10 | 0 |
| 780 | 10 | 10 | 10 | 0 |
| 800 | 119 | 119 | 119 | 203 |
| 820 | 1 | 1 | 1 | 0 |
| 850 | 735 | 735 | 735 | 0 |
| 900 | 688 | 688 | 688 | 25 |
| 950 | 16 | 16 | 16 | 0 |

### Line-boxes

| Valeur | BP1920 | BP2560 | BP3840 | UI catalogue1920 |
|---|---:|---:|---:|---:|
| 12px | 2219 | 75 | 75 | 2776 |
| 14px | 10 | 7 | 7 | 202 |
| normal | 312 | 312 | 312 | 2 |
| 9px | 1 | 1 | 1 | 0 |
| 10px | 96 | 96 | 96 | 19 |
| 11.25px | 254 | 254 | 254 | 0 |
| 12.65px | 10 | 10 | 10 | 0 |
| 13px | 89 | 89 | 89 | 0 |
| 13.5px | 23 | 23 | 23 | 0 |
| 13.8px | 20 | 20 | 20 | 0 |
| 14.08px | 432 | 432 | 432 | 0 |
| 14.2px | 1 | 1 | 1 | 0 |
| 14.3px | 90 | 90 | 90 | 0 |
| 14.52px | 44 | 44 | 44 | 0 |
| 15px | 320 | 320 | 320 | 0 |
| 15.62px | 2 | 2 | 2 | 0 |
| 16px | 0 | 2143 | 0 | 0 |
| 16.5px | 390 | 390 | 390 | 0 |
| 17.04px | 0 | 0 | 0 | 1 |
| 17.55px | 4 | 4 | 4 | 0 |
| 18px | 601 | 17 | 17 | 2389 |
| 19px | 0 | 3 | 0 | 0 |
| 19.5px | 5 | 5 | 5 | 0 |
| 21px | 153 | 62 | 62 | 10 |
| 21.3px | 1 | 1 | 1 | 0 |
| 24px | 0 | 584 | 2143 | 0 |
| 25.3px | 4 | 4 | 4 | 0 |
| 28px | 0 | 91 | 3 | 0 |
| 36px | 0 | 0 | 584 | 0 |
| 42px | 0 | 0 | 91 | 0 |

## MULTI_RESOLUTION — témoins DOM identiques

| Témoin | Résolution | Taille / poids / line-box | Boîte élément L×H | Rects de texte L×H (CSS Range) |
|---|---:|---|---|---|
| Genre Homme | 1920 | 12px/700/12px | 64×30 | 42.515625×14 |
| Genre Homme | 2560 | 16px/700/16px | 85.5×41 | 56.6875×19 |
| Genre Homme | 3840 | 24px/700/24px | 129×62 | 85.03125×29 |
| Nom build | 1920 | 12px/700/12px | 338×32 | input natif : pas de Text node |
| Nom build | 2560 | 16px/700/16px | 450×43 | input natif : pas de Text node |
| Nom build | 3840 | 24px/700/24px | 672×64 | input natif : pas de Text node |
| Label Niveau | 1920 | 12px/700/12px | 64×30 | 37.265625×14 |
| Label Niveau | 2560 | 16px/700/16px | 86×41 | 49.6875×19 |
| Label Niveau | 3840 | 24px/700/24px | 130×62 | 74.53125×29 |
| Titre Bonus Daïgoro | 1920 | 14px/800/21px | 151.8125×21 | 127.28125×17 |
| Titre Bonus Daïgoro | 2560 | 19px/800/28px | 201.75×28 | 172.75×23 |
| Titre Bonus Daïgoro | 3840 | 28px/800/42px | 303.625×42 | 254.5625×34 |
| Titre Bonus long | 1920 | 14px/800/21px | 151.8125×42 | 119.765625×17 ; 66.96875×17 |
| Titre Bonus long | 2560 | 19px/800/28px | 201.75×56 | 162.546875×23 ; 90.890625×23 |
| Titre Bonus long | 3840 | 28px/800/42px | 303.625×84 | 239.53125×34 ; 133.9375×34 |
| Valeur dense fr-FR | 1920 | 12px/700/12px | 36×12 | 29.03125×14 |
| Valeur dense fr-FR | 2560 | 16px/700/16px | 48×16 | 38.71875×19 |
| Valeur dense fr-FR | 3840 | 24px/700/24px | 72×24 | 58.0625×29 |
| Titre Search Bouclier | 1920 | 14px/800/21px | 174×21 | 115.4375×17 |
| Titre Search Bouclier | 2560 | 19px/800/28px | 232×28 | 156.65625×23 |
| Titre Search Bouclier | 3840 | 28px/800/42px | 350×42 | 230.859375×34 |
| Tooltip simple | 1920 | 12px/700/18px | 67.953125×18 | 67.953125×14 |
| Tooltip simple | 2560 | 12px/700/18px | 67.953125×18 | 67.953125×14 |
| Tooltip simple | 3840 | 12px/700/18px | 67.953125×18 | 67.953125×14 |
| Titre Conditions | 1920 | 14px/800/14px | 154.453125×14 | 154.453125×17 |
| Titre Conditions | 2560 | 14px/800/14px | 154.453125×14 | 154.453125×17 |
| Titre Conditions | 3840 | 14px/800/14px | 154.453125×14 | 154.453125×17 |

## NUMERIC — mesures DOM exactes

| Résolution | Chaîne exacte | Largeur DOM | Line-box |
|---:|---|---:|---:|
| 1920 | 999 | 20.65625 | 12 |
| 1920 | -99 | 18.5 | 12 |
| 1920 | 9 999 | 29.03125 | 12 |
| 1920 | -999 | 25.390625 | 12 |
| 1920 | 99 999 | 35.921875 | 12 |
| 1920 | -9 999 | 33.765625 | 12 |
| 1920 | −9 999 | 35.6875 | 12 |
| 1920 | +999 | 27.203125 | 12 |
| 1920 | 3 % | 18.75 | 12 |
| 2560 | 999 | 27.546875 | 16 |
| 2560 | -99 | 24.671875 | 16 |
| 2560 | 9 999 | 38.71875 | 16 |
| 2560 | -999 | 33.84375 | 16 |
| 2560 | 99 999 | 47.890625 | 16 |
| 2560 | -9 999 | 45.015625 | 16 |
| 2560 | −9 999 | 47.59375 | 16 |
| 2560 | +999 | 36.265625 | 16 |
| 2560 | 3 % | 24.984375 | 16 |
| 3840 | 999 | 41.3125 | 24 |
| 3840 | -99 | 37 | 24 |
| 3840 | 9 999 | 58.0625 | 24 |
| 3840 | -999 | 50.765625 | 24 |
| 3840 | 99 999 | 71.84375 | 24 |
| 3840 | -9 999 | 67.53125 | 24 |
| 3840 | −9 999 | 71.375 | 24 |
| 3840 | +999 | 54.390625 | 24 |
| 3840 | 3 % | 37.484375 | 24 |

## MESURES GLYPHES — Canvas isolé, sans tracking

Approximations d’encre via actualBoundingBoxAscent/Descent ; pas une segmentation de capture ni une hauteur de ligne. Les largeurs contractuelles sont mesurées par DOM dans le tableau précédent, pas déduites de ces approximations.

| Texte | Taille / poids déclaré | Avance Canvas | Encre au-dessus + dessous baseline | Emprise fonte |
|---|---|---:|---|---|
| Équilibre | 12/700 | 47.16796875 | 12+2 | 11+3 |
| MAJUSCULES | 12/700 | 77.068359375 | 9+0 | 11+3 |
| Éàçœ | 12/700 | 30.263671875 | 12+3 | 11+3 |
| 99999 | 12/700 | 34.423828125 | 9+0 | 11+3 |
| Équilibre | 14/800 | 55.7060546875 | 13+3 | 13+4 |
| MAJUSCULES | 14/800 | 90.5419921875 | 10+0 | 13+4 |
| Éàçœ | 14/800 | 35.1640625 | 13+3 | 13+4 |
| 99999 | 14/800 | 40.5712890625 | 10+0 | 13+4 |
| Équilibre | 16/700 | 62.890625 | 15+3 | 15+4 |
| MAJUSCULES | 16/700 | 102.7578125 | 12+0 | 15+4 |
| Éàçœ | 16/700 | 40.3515625 | 15+4 | 15+4 |
| 99999 | 16/700 | 45.8984375 | 12+0 | 15+4 |
| Équilibre | 19/800 | 75.60107421875 | 18+4 | 18+5 |
| MAJUSCULES | 19/800 | 122.87841796875 | 14+0 | 18+5 |
| Éàçœ | 19/800 | 47.72265625 | 18+4 | 18+5 |
| 99999 | 19/800 | 55.06103515625 | 14+0 | 18+5 |
| Équilibre | 24/700 | 94.3359375 | 23+5 | 23+6 |
| MAJUSCULES | 24/700 | 154.13671875 | 17+0 | 23+6 |
| Éàçœ | 24/700 | 60.52734375 | 23+5 | 23+6 |
| 99999 | 24/700 | 68.84765625 | 17+0 | 23+6 |
| Équilibre | 28/800 | 111.412109375 | 26+6 | 27+7 |
| MAJUSCULES | 28/800 | 181.083984375 | 20+0 | 27+7 |
| Éàçœ | 28/800 | 70.328125 | 26+7 | 27+7 |
| 99999 | 28/800 | 81.142578125 | 20+0 | 27+7 |

## ANNEXE — inventaire statique complet des déclarations ciblées

Extraction PostCSS des CSS/styles Vue + références TS/template : **928** entrées dans **20** fichiers pertinents. Ce comptage de déclarations/références diffère du premier balayage Luna (555/77 lignes de texte contenant les motifs) : plusieurs déclarations peuvent partager une ligne. Aucun statut mort/actif n’est déduit de la simple présence d’une ligne. Une règle locale peut être écrasée plus bas dans le fichier : les signatures runtime, et non cette annexe, font foi pour le rendu.

Classe de provenance par déclaration : A = token/contrat UI explicite ; B = projection Geometry ou témoin catalogue explicitement documentaire ; C* = recette locale/héritage non canonique à confronter à la cascade et au rôle, pas une preuve autonome de défaut visible ; D = question de rôle seulement dans les décisions explicites du rapport. Les déclarations de wrap/overflow locales sont listées comme contraintes, pas implicitement promues. Icônes repérées par sélecteur sont marquées HORS TEXTE ; aucune mesure iconographique ici.

### BuildPlanner — src/App.vue

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 2969 | TS/template | reference: function measureConditionText(text: string, font: string): number { | C* / contrainte locale |
| 2996 | TS/template | reference: 'line-height:var(--dc-type-label-multiline-line-box)', | A |
| 2997 | TS/template | reference: 'white-space:normal', | C* / contrainte locale |
| 2998 | TS/template | reference: 'overflow-wrap:normal', | C* / contrainte locale |
| 2999 | TS/template | reference: 'word-break:normal', | C* / contrainte locale |
| 3004 | TS/template | reference: const lineHeight = Number.parseFloat(getComputedStyle(witness).lineHeight) | C* / contrainte locale |
| 3005 | TS/template | reference: if (!Number.isFinite(lineHeight) \|\| lineHeight <= 0) return Math.ceil(naturalWidth) | C* / contrainte locale |
| 3011 | TS/template | reference: const lineCount = Math.ceil(witness.getBoundingClientRect().height / lineHeight) | C* / contrainte locale |

### BuildPlanner — src/components/CharacteristicFieldButton.vue

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 67 | .characteristic-field-button__value | white-space: nowrap | C* / contrainte locale |

### BuildPlanner — src/components/SpellSimulator.vue

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 2883 | .spell-simulator h1 | font-size: 21px | C* / contrainte locale |
| 2883 | .spell-simulator h1 | font-weight: 900 | C* / contrainte locale |
| 2883 | .spell-simulator h1 | white-space: nowrap | C* / contrainte locale |
| 2884 | .spell-simulator h2 | font-size: 16px | C* / contrainte locale |
| 2884 | .spell-simulator h2 | font-weight: 900 | C* / contrainte locale |
| 2899 | .spell-simulator-back | font: inherit | C* / contrainte locale |
| 2900 | .spell-simulator-back | font-size: 12px | C* / contrainte locale |
| 2901 | .spell-simulator-back | font-weight: 850 | C* / contrainte locale |
| 2905 | .spell-simulator-back .q-icon | font-size: 18px | HORS TEXTE |
| 2907 | .spell-toggle-all | font-size: 11px | C* / contrainte locale |
| 2907 | .spell-toggle-all | font-weight: 750 | C* / contrainte locale |
| 2910 | .spell-damage-display-toggle button | font: 800 12px var(--font) | C* / contrainte locale |
| 2910 | .spell-damage-display-toggle button | white-space: nowrap | C* / contrainte locale |
| 2933 | .spell-class-strip button | font: inherit | C* / contrainte locale |
| 2934 | .spell-class-strip button | font-size: 9px | C* / contrainte locale |
| 2935 | .spell-class-strip button | font-weight: 800 | C* / contrainte locale |
| 2943 | .spell-view-tabs button | font: inherit | C* / contrainte locale |
| 2943 | .spell-view-tabs button | font-size: 11px | C* / contrainte locale |
| 2943 | .spell-view-tabs button | font-weight: 850 | C* / contrainte locale |
| 2944 | .spell-view-tabs .q-icon | font-size: 15px | HORS TEXTE |
| 2950 | .spell-catalog-heading > div > span | font-size: 11px | C* / contrainte locale |
| 2950 | .spell-catalog-heading > div > span | font-weight: 850 | C* / contrainte locale |
| 2950 | .spell-catalog-heading p | font-size: 12px | C* / contrainte locale |
| 2950 | .spell-catalog-heading p | font-weight: 700 | C* / contrainte locale |
| 2950 | .spell-catalog-heading p | line-height: 1.4 | C* / contrainte locale |
| 2950 | .spell-count-badge | font-size: 11px | C* / contrainte locale |
| 2950 | .spell-count-badge | font-weight: 850 | C* / contrainte locale |
| 2951 | .spell-catalog-columns | font-size: 10px | C* / contrainte locale |
| 2951 | .spell-catalog-columns | font-weight: 900 | C* / contrainte locale |
| 2951 | .spell-catalog-columns | text-transform: uppercase | C* / contrainte locale |
| 2951 | .spell-catalog-columns | letter-spacing: .04em | C* / contrainte locale |
| 2952 | .spell-catalog-empty .q-icon | font-size: 34px | HORS TEXTE |
| 2952 | .spell-catalog-empty h3 | font-size: 14px | C* / contrainte locale |
| 2952 | .spell-catalog-empty p | font-size: 12px | C* / contrainte locale |
| 2952 | .spell-catalog-empty p | font-weight: 700 | C* / contrainte locale |
| 2952 | .spell-catalog-empty p | line-height: 1.5 | C* / contrainte locale |
| 2953 | .spell-catalog-rows button | font: inherit | C* / contrainte locale |
| 2953 | .spell-catalog-rows button | font-size: 12px | C* / contrainte locale |
| 2953 | .spell-catalog-rows button | font-weight: 750 | C* / contrainte locale |
| 2953 | .spell-catalog-rows strong | font-weight: 900 | C* / contrainte locale |
| 2957 | .spell-search .q-icon | font-size: 19px | HORS TEXTE |
| 2958 | .spell-search input | font: inherit | C* / contrainte locale |
| 2958 | .spell-search input | font-size: 13px | C* / contrainte locale |
| 2958 | .spell-search input | font-weight: 700 | C* / contrainte locale |
| 2960 | .spell-list-empty .q-icon | font-size: 28px | HORS TEXTE |
| 2962 | .spell-list-empty strong | font-size: 15px | C* / contrainte locale |
| 2963 | .spell-list-empty p, .spell-list-panel footer | font-size: 12px | C* / contrainte locale |
| 2963 | .spell-list-empty p, .spell-list-panel footer | font-weight: 650 | C* / contrainte locale |
| 2963 | .spell-list-empty p, .spell-list-panel footer | line-height: 1.45 | C* / contrainte locale |
| 2964 | .spell-list-rows button | font: inherit | C* / contrainte locale |
| 2964 | .spell-list-rows strong | font-size: 12px | C* / contrainte locale |
| 2964 | .spell-list-rows strong | font-weight: 850 | C* / contrainte locale |
| 2964 | .spell-list-rows span | font-size: 10px | C* / contrainte locale |
| 2964 | .spell-list-rows span | font-weight: 700 | C* / contrainte locale |
| 2969 | .spell-board-heading p | font-size: 12px | C* / contrainte locale |
| 2969 | .spell-board-heading p | font-weight: 700 | C* / contrainte locale |
| 2970 | .spell-board-heading > span | font-size: 10px | C* / contrainte locale |
| 2970 | .spell-board-heading > span | font-weight: 850 | C* / contrainte locale |
| 2972 | .spell-cell | font: 900 10px/1 var(--font) | C* / contrainte locale |
| 2979 | .spell-board-legend | font-size: 11px | C* / contrainte locale |
| 2979 | .spell-board-legend | font-weight: 750 | C* / contrainte locale |
| 2986 | .spell-inspector-title span | font-size: 11px | C* / contrainte locale |
| 2986 | .spell-inspector-title span | font-weight: 850 | C* / contrainte locale |
| 2986 | .spell-inspector-title h2 | line-height: 1.2 | C* / contrainte locale |
| 2987 | .spell-summon-grade-buttons button | font: 800 11px var(--font) | C* / contrainte locale |
| 2988 | .spell-inspector-pending .q-icon | font-size: 31px | HORS TEXTE |
| 2988 | .spell-inspector-pending p | font-size: 13px | C* / contrainte locale |
| 2988 | .spell-inspector-pending p | font-weight: 700 | C* / contrainte locale |
| 2988 | .spell-inspector-pending p | line-height: 1.45 | C* / contrainte locale |
| 2989 | .spell-details > p | font-size: 12px | C* / contrainte locale |
| 2989 | .spell-details > p | font-weight: 650 | C* / contrainte locale |
| 2989 | .spell-details > p | line-height: 1.45 | C* / contrainte locale |
| 2989 | .spell-level-select | font-size: 11px | C* / contrainte locale |
| 2989 | .spell-level-select | font-weight: 850 | C* / contrainte locale |
| 2989 | .spell-level-select select | font: inherit | C* / contrainte locale |
| 2989 | .spell-level-select select | font-size: 11px | C* / contrainte locale |
| 2989 | .spell-level-select select | font-weight: 750 | C* / contrainte locale |
| 2989 | .spell-details dt | font-size: 10px | C* / contrainte locale |
| 2989 | .spell-details dt | font-weight: 750 | C* / contrainte locale |
| 2989 | .spell-details dd | font-size: 11px | C* / contrainte locale |
| 2989 | .spell-details dd | font-weight: 900 | C* / contrainte locale |
| 2989 | .spell-effects h3 | font-size: 12px | C* / contrainte locale |
| 2989 | .spell-effects > p | font-size: 11px | C* / contrainte locale |
| 2989 | .spell-effects > p | font-weight: 700 | C* / contrainte locale |
| 2989 | .spell-effects > div | font-size: 11px | C* / contrainte locale |
| 2989 | .spell-effects > div | font-weight: 700 | C* / contrainte locale |
| 2990 | .spell-build-stats h3 | font-size: 12px | C* / contrainte locale |
| 2990 | .spell-build-stats h3 | font-weight: 900 | C* / contrainte locale |
| 2990 | .spell-build-stats header span, .spell-build-stats > p | font-size: 11px | C* / contrainte locale |
| 2990 | .spell-build-stats header span, .spell-build-stats > p | font-weight: 700 | C* / contrainte locale |
| 2990 | .spell-build-stat-list div | font-size: 12px | C* / contrainte locale |
| 2990 | .spell-build-stat-list div | font-weight: 700 | C* / contrainte locale |
| 2990 | .spell-build-stat-list strong | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 2993 | .spell-gallery-card | font: inherit | C* / contrainte locale |
| 2993 | .spell-gallery-card header strong | font-size: 13px | C* / contrainte locale |
| 2993 | .spell-gallery-card header strong | font-weight: 900 | C* / contrainte locale |
| 2993 | .spell-gallery-card header strong | text-overflow: ellipsis | C* / contrainte locale |
| 2993 | .spell-gallery-card header strong | white-space: nowrap | C* / contrainte locale |
| 2993 | .spell-gallery-card header span, .spell-gallery-card > p | font-size: 10px | C* / contrainte locale |
| 2993 | .spell-gallery-card header span, .spell-gallery-card > p | font-weight: 700 | C* / contrainte locale |
| 2993 | .spell-gallery-card header span, .spell-gallery-card > p | line-height: 1.32 | C* / contrainte locale |
| 2993 | .spell-gallery-effects span | font-size: 10px | C* / contrainte locale |
| 2993 | .spell-gallery-effects span | font-weight: 750 | C* / contrainte locale |
| 2993 | .spell-gallery-effects span | text-overflow: ellipsis | C* / contrainte locale |
| 2993 | .spell-gallery-effects span | white-space: nowrap | C* / contrainte locale |
| 2993 | .spell-damage-preview span, .spell-damage-preview small | font-size: 10px | C* / contrainte locale |
| 2993 | .spell-damage-preview span, .spell-damage-preview small | font-weight: 800 | C* / contrainte locale |
| 2993 | .spell-damage-preview strong | font-size: 18px | C* / contrainte locale |
| 3003 | .spell-list-toolbar .spell-damage-display-toggle button | font-size: 10px | C* / contrainte locale |
| 3008 | .spell-filter-mode-toggle .q-icon | font-size: 16px | HORS TEXTE |
| 3011 | .spell-filter-options button | font: 750 10px var(--font) | C* / contrainte locale |
| 3015 | .spell-filter-options img, .spell-filter-options .q-icon | font-size: 15px | HORS TEXTE |
| 3025 | .spell-gallery-card header strong | font-size: 14px | C* / contrainte locale |
| 3028 | .spell-gallery-card header span | font-size: 11px | C* / contrainte locale |
| 3029 | .spell-description-help | font-size: 15px | C* / contrainte locale |
| 3032 | .spell-card-levels button | font: 850 10px/1 var(--font) | C* / contrainte locale |
| 3037 | .spell-card-info span | font-size: 11px | C* / contrainte locale |
| 3037 | .spell-card-info span | font-weight: 750 | C* / contrainte locale |
| 3037 | .spell-card-info span | line-height: 1.28 | C* / contrainte locale |
| 3038 | .spell-card-info strong | font-size: 11px | C* / contrainte locale |
| 3038 | .spell-card-info strong | font-weight: 900 | C* / contrainte locale |
| 3038 | .spell-card-info strong | line-height: 1.28 | C* / contrainte locale |
| 3041 | .spell-gallery-effects .q-icon | font-size: 14px | HORS TEXTE |
| 3047 | .spell-gallery-effects span | font-size: 11px | C* / contrainte locale |
| 3047 | .spell-gallery-effects span | font-weight: 800 | C* / contrainte locale |
| 3047 | .spell-gallery-effects span | line-height: 1.3 | C* / contrainte locale |
| 3047 | .spell-gallery-effects span | overflow-wrap: anywhere | C* / contrainte locale |
| 3047 | .spell-gallery-effects span | text-overflow: clip | C* / contrainte locale |
| 3047 | .spell-gallery-effects span | white-space: normal | C* / contrainte locale |
| 3049 | .spell-gallery-damage-lines .spell-damage-state-title | font-size: 9px | C* / contrainte locale |
| 3049 | .spell-gallery-damage-lines .spell-damage-state-title | font-weight: 900 | C* / contrainte locale |
| 3049 | .spell-gallery-damage-lines .spell-damage-state-title | letter-spacing: .08em | C* / contrainte locale |
| 3050 | .spell-summon-damage-state-title | font-size: 9px | C* / contrainte locale |
| 3050 | .spell-summon-damage-state-title | font-weight: 900 | C* / contrainte locale |
| 3050 | .spell-summon-damage-state-title | letter-spacing: .08em | C* / contrainte locale |
| 3055 | .spell-gallery-damage-lines .spell-damage-line-label, .spell-gallery-modifier-lines .spell-detail-label, .spell-gallery-modifier-lines .spell-buff-line em, .spell-summon-spell-line .spell-detail-label | font-size: 10px | C* / contrainte locale |
| 3055 | .spell-gallery-damage-lines .spell-damage-line-label, .spell-gallery-modifier-lines .spell-detail-label, .spell-gallery-modifier-lines .spell-buff-line em, .spell-summon-spell-line .spell-detail-label | font-weight: 700 | C* / contrainte locale |
| 3055 | .spell-gallery-damage-lines .spell-damage-line-label, .spell-gallery-modifier-lines .spell-detail-label, .spell-gallery-modifier-lines .spell-buff-line em, .spell-summon-spell-line .spell-detail-label | line-height: 1.3 | C* / contrainte locale |
| 3055 | .spell-gallery-damage-lines .spell-damage-line-label, .spell-gallery-modifier-lines .spell-detail-label, .spell-gallery-modifier-lines .spell-buff-line em, .spell-summon-spell-line .spell-detail-label | white-space: nowrap | C* / contrainte locale |
| 3060 | .spell-gallery-damage-lines .spell-damage-line-label > span, .spell-gallery-modifier-lines .spell-detail-label > span, .spell-gallery-modifier-lines .spell-buff-line em > span, .spell-summon-spell-line .spell-detail-label > span | font-size: inherit | C* / contrainte locale |
| 3060 | .spell-gallery-damage-lines .spell-damage-line-label > span, .spell-gallery-modifier-lines .spell-detail-label > span, .spell-gallery-modifier-lines .spell-buff-line em > span, .spell-summon-spell-line .spell-detail-label > span | font-weight: inherit | C* / contrainte locale |
| 3060 | .spell-gallery-damage-lines .spell-damage-line-label > span, .spell-gallery-modifier-lines .spell-detail-label > span, .spell-gallery-modifier-lines .spell-buff-line em > span, .spell-summon-spell-line .spell-detail-label > span | line-height: inherit | C* / contrainte locale |
| 3065 | .spell-turn-detail | line-height: inherit | C* / contrainte locale |
| 3065 | .spell-turn-detail | white-space: nowrap | C* / contrainte locale |
| 3070 | .spell-gallery-damage-lines strong | font-size: 11px | C* / contrainte locale |
| 3070 | .spell-gallery-damage-lines strong | font-weight: 850 | C* / contrainte locale |
| 3070 | .spell-gallery-damage-lines strong | line-height: 1.3 | C* / contrainte locale |
| 3073 | .spell-gallery-modifier-lines > small | font-size: 10px | C* / contrainte locale |
| 3073 | .spell-gallery-modifier-lines > small | font-weight: 900 | C* / contrainte locale |
| 3073 | .spell-gallery-modifier-lines > small | letter-spacing: .08em | C* / contrainte locale |
| 3077 | .spell-gallery-modifier-lines .spell-buff-line em | font-size: 10px | C* / contrainte locale |
| 3077 | .spell-gallery-modifier-lines .spell-buff-line em | font-weight: 700 | C* / contrainte locale |
| 3079 | .spell-gallery-movement-lines > small, .spell-gallery-summon-lines > small | font-size: 10px | C* / contrainte locale |
| 3079 | .spell-gallery-movement-lines > small, .spell-gallery-summon-lines > small | font-weight: 900 | C* / contrainte locale |
| 3079 | .spell-gallery-movement-lines > small, .spell-gallery-summon-lines > small | letter-spacing: .08em | C* / contrainte locale |
| 3083 | .spell-movement-line em | font-size: 10px | C* / contrainte locale |
| 3083 | .spell-movement-line em | font-weight: 700 | C* / contrainte locale |
| 3084 | .spell-gallery-summon-lines > .spell-summon-button | font: inherit | C* / contrainte locale |
| 3089 | .spell-summon-details h3 | font-size: 11px | C* / contrainte locale |
| 3089 | .spell-summon-details h3 | font-weight: 900 | C* / contrainte locale |
| 3089 | .spell-summon-details h3 | letter-spacing: .06em | C* / contrainte locale |
| 3089 | .spell-summon-details h3 | line-height: 1.2 | C* / contrainte locale |
| 3089 | .spell-summon-details h3 | text-transform: uppercase | C* / contrainte locale |
| 3095 | .spell-summon-heart strong | font-size: 17px | C* / contrainte locale |
| 3095 | .spell-summon-heart strong | font-weight: 900 | C* / contrainte locale |
| 3095 | .spell-summon-heart strong | line-height: 1 | C* / contrainte locale |
| 3095 | .spell-summon-heart strong | letter-spacing: -.03em | C* / contrainte locale |
| 3102 | .spell-summon-resource strong | font-size: 13px | C* / contrainte locale |
| 3102 | .spell-summon-resource strong | font-weight: 900 | C* / contrainte locale |
| 3102 | .spell-summon-resource strong | line-height: 1 | C* / contrainte locale |
| 3105 | .spell-summon-utility-stats img, .spell-summon-utility-stats .q-icon, .spell-summon-resistance-grid img, .spell-summon-resistance-grid .q-icon | font-size: 16px | HORS TEXTE |
| 3106 | .spell-summon-utility-stats strong, .spell-summon-resistance-grid strong | font-size: 11px | C* / contrainte locale |
| 3106 | .spell-summon-utility-stats strong, .spell-summon-resistance-grid strong | font-weight: 900 | C* / contrainte locale |
| 3110 | .spell-summon-spell h4 | font-size: 12px | C* / contrainte locale |
| 3110 | .spell-summon-spell h4 | line-height: 1.2 | C* / contrainte locale |
| 3110 | .spell-summon-spell h4 .spell-description-help | font-size: 13px | C* / contrainte locale |
| 3110 | .spell-summon-spell p | font-size: 10px | C* / contrainte locale |
| 3110 | .spell-summon-spell p | font-weight: 750 | C* / contrainte locale |
| 3110 | .spell-summon-spell p | line-height: 1.25 | C* / contrainte locale |
| 3110 | .spell-summon-spell-line | font-size: 10px | C* / contrainte locale |
| 3110 | .spell-summon-spell-line | font-weight: 850 | C* / contrainte locale |
| 3110 | .spell-summon-spell-line | line-height: 1.35 | C* / contrainte locale |
| 3110 | .spell-summon-spell-line .q-icon | font-size: 14px | HORS TEXTE |
| 3110 | .spell-summon-spell-line em | font-size: 9px | C* / contrainte locale |
| 3110 | .spell-summon-spell-line em | font-weight: 700 | C* / contrainte locale |
| 3111 | .spell-inspector-title .spell-inspector-level | font-size: 11px | C* / contrainte locale |
| 3111 | .spell-inspector-title .spell-inspector-level | font-weight: 750 | C* / contrainte locale |
| 3117 | .spell-summon-spell h4 | font-size: 12px | C* / contrainte locale |
| 3117 | .spell-summon-spell h4 | line-height: 1.2 | C* / contrainte locale |
| 3117 | .spell-summon-spell h4 .spell-description-help | font-size: 13px | C* / contrainte locale |
| 3117 | .spell-summon-spell-level | font-size: 10px | C* / contrainte locale |
| 3117 | .spell-summon-spell-level | font-weight: 750 | C* / contrainte locale |
| 3117 | .spell-summon-spell-level | line-height: 1.25 | C* / contrainte locale |
| 3117 | .spell-summon-spell-info span | font-size: 10px | C* / contrainte locale |
| 3117 | .spell-summon-spell-info span | font-weight: 750 | C* / contrainte locale |
| 3117 | .spell-summon-spell-info span | line-height: 1.25 | C* / contrainte locale |
| 3117 | .spell-summon-spell-info strong | font-size: 10px | C* / contrainte locale |
| 3117 | .spell-summon-spell-info strong | font-weight: 850 | C* / contrainte locale |
| 3117 | .spell-summon-spell-info strong | line-height: 1.25 | C* / contrainte locale |
| 3117 | .spell-summon-spell-line | font-size: 10px | C* / contrainte locale |
| 3117 | .spell-summon-spell-line | font-weight: 850 | C* / contrainte locale |
| 3117 | .spell-summon-spell-line | line-height: 1.35 | C* / contrainte locale |
| 3117 | .spell-summon-spell-line .q-icon | font-size: 14px | HORS TEXTE |
| 3117 | .spell-summon-spell-line em | font-size: 9px | C* / contrainte locale |
| 3117 | .spell-summon-spell-line em | font-weight: 700 | C* / contrainte locale |
| 3131 | .spell-description-tooltip | white-space: pre-line | C* / contrainte locale |
| 3137 | .spell-board-legend | font-size: 10px | C* / contrainte locale |
| 3162 | .spell-summon-spell-section > small, .spell-gallery-damage-lines > small | font-size: 10px | C* / contrainte locale |
| 3162 | .spell-summon-spell-section > small, .spell-gallery-damage-lines > small | font-weight: 900 | C* / contrainte locale |
| 3162 | .spell-summon-spell-section > small, .spell-gallery-damage-lines > small | letter-spacing: .08em | C* / contrainte locale |
| 3163 | .spell-summon-spell-section > .spell-summon-button | font: 850 10px/1.35 var(--font) | C* / contrainte locale |
| 3171 | .spell-summon-dialog-card h2 | font: 900 16px/1.2 var(--font) | C* / contrainte locale |
| 3198 | .spell-buff-search .q-icon | font-size: 16px | HORS TEXTE |
| 3198 | .spell-buff-search input | font: 750 11px var(--font) | C* / contrainte locale |
| 3199 | .spell-buff-clear .q-icon | font-size: 17px | HORS TEXTE |
| 3202 | .spell-buff-class-heading .q-icon | font-size: 19px | HORS TEXTE |
| 3203 | .spell-buff-entry-copy strong | font-size: 11px | C* / contrainte locale |
| 3203 | .spell-buff-entry-copy strong | font-weight: 900 | C* / contrainte locale |
| 3203 | .spell-buff-entry-copy strong | text-overflow: ellipsis | C* / contrainte locale |
| 3203 | .spell-buff-entry-copy strong | white-space: nowrap | C* / contrainte locale |
| 3203 | .spell-buff-entry-copy small | font-size: 9px | C* / contrainte locale |
| 3203 | .spell-buff-entry-copy small | font-weight: 700 | C* / contrainte locale |
| 3203 | .spell-buff-entry-copy small | line-height: 1.25 | C* / contrainte locale |
| 3203 | .spell-buff-entry-copy small | text-overflow: ellipsis | C* / contrainte locale |
| 3203 | .spell-buff-entry-copy small | white-space: nowrap | C* / contrainte locale |
| 3203 | .spell-buff-empty | font-size: 11px | C* / contrainte locale |
| 3203 | .spell-buff-empty | font-weight: 700 | C* / contrainte locale |
| 3203 | .spell-buff-empty | line-height: 1.4 | C* / contrainte locale |
| 3206 | .spell-buff-entry-main > img, .spell-buff-entry-main > .q-icon | font-size: 16px | HORS TEXTE |
| 3207 | .spell-buff-stack-controls input | font: 850 10px var(--font) | C* / contrainte locale |
| 3207 | .spell-buff-stack-controls span | font-size: 10px | C* / contrainte locale |
| 3207 | .spell-buff-stack-controls span | font-weight: 850 | C* / contrainte locale |
| 3207 | .spell-buff-stack-controls span | white-space: nowrap | C* / contrainte locale |

### BuildPlanner — src/components/SpellZoneLab.vue

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 155 | .spellzone-lab-header span | font-size: 11px | C* / contrainte locale |
| 156 | .spellzone-lab-header span | font-weight: 950 | C* / contrainte locale |
| 157 | .spellzone-lab-header span | letter-spacing: .06em | C* / contrainte locale |
| 168 | .spellzone-lab-header h1 | font: 900 25px/1.1 var(--font-display) | C* / contrainte locale |
| 174 | .spellzone-lab-header p | font-size: 13px | C* / contrainte locale |
| 175 | .spellzone-lab-header p | font-weight: 700 | C* / contrainte locale |
| 188 | .spellzone-lab-close | font: 700 30px/1 var(--font-display) | C* / contrainte locale |
| 214 | .spellzone-lab-controls button | font: inherit | C* / contrainte locale |
| 225 | .spellzone-lab-controls strong | font-size: 14px | C* / contrainte locale |
| 226 | .spellzone-lab-controls small | font-weight: 700 | C* / contrainte locale |
| 244 | .spellzone-lab-caption strong | font-size: 16px | C* / contrainte locale |
| 245 | .spellzone-lab-caption span | font-size: 12px | C* / contrainte locale |
| 245 | .spellzone-lab-caption span | font-weight: 800 | C* / contrainte locale |
| 269 | .spellzone-cell | font: 900 10px/1 var(--font-display) | C* / contrainte locale |
| 286 | .spellzone-lab-legend | font-size: 12px | C* / contrainte locale |
| 287 | .spellzone-lab-legend | font-weight: 800 | C* / contrainte locale |
| 296 | .spellzone-lab-help | font-size: 12px | C* / contrainte locale |
| 296 | .spellzone-lab-help | font-weight: 700 | C* / contrainte locale |
| 303 | .spellzone-lab-header h1 | font-size: 21px | C* / contrainte locale |

### BuildPlanner — src/compositions/buildGeometry.css

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 57 | .app-shell .quick-exotic-toggle > .q-icon | font-size: var(--bp-geo-s19) | HORS TEXTE |
| 125 | .app-shell .search-icon-button .q-icon | font-size: var(--bp-geo-s21) | HORS TEXTE |
| 126 | .app-shell .build-search-row .q-field__prepend > .q-icon | font-size: var(--bp-geo-s24) | HORS TEXTE |
| 127 | .app-shell .search-filter-button .q-icon | font-size: var(--bp-geo-s19) | HORS TEXTE |

### BuildPlanner — src/style.css

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 3 | :root | --font: Roboto, -apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif | C* / contrainte locale |
| 74 | :root | font-family: var(--font) | C* / contrainte locale |
| 75 | :root | font-synthesis: none | C* / contrainte locale |
| 238 | button, input, .q-btn, .q-field, .q-badge | font: inherit | C* / contrainte locale |
| 239 | button, input, .q-btn, .q-field, .q-badge | font-family: var(--font) | C* / contrainte locale |
| 243 | button | letter-spacing: 0 | C* / contrainte locale |
| 299 | .panel-heading h2, .column-heading h2, .craft-heading h2, .choice-section h3, .craft-section h3 | letter-spacing: 0 | C* / contrainte locale |
| 445 | .search-filter-button small | font-size: 9px | C* / contrainte locale |
| 446 | .search-filter-button small | font-weight: 900 | C* / contrainte locale |
| 447 | .search-filter-button small | line-height: 1 | C* / contrainte locale |
| 496 | .item-search-filter-section-title > span | font-size: 11px | C* / contrainte locale |
| 497 | .item-search-filter-section-title > span | font-weight: 900 | C* / contrainte locale |
| 498 | .item-search-filter-section-title > span | letter-spacing: .03em | C* / contrainte locale |
| 499 | .item-search-filter-section-title > span | text-transform: uppercase | C* / contrainte locale |
| 506 | .item-search-filter-section-title > small | font-size: 10px | C* / contrainte locale |
| 507 | .item-search-filter-section-title > small | font-weight: 700 | C* / contrainte locale |
| 508 | .item-search-filter-section-title > small | text-overflow: ellipsis | C* / contrainte locale |
| 509 | .item-search-filter-section-title > small | white-space: nowrap | C* / contrainte locale |
| 576 | .item-search-filter-reset-button .q-icon | font-size: 17px | HORS TEXTE |
| 602 | .item-search-filter-type | font: inherit | C* / contrainte locale |
| 609 | .item-search-filter-type > .q-icon | font-size: 18px | HORS TEXTE |
| 653 | .item-search-stat-group-title | font-size: 9px | C* / contrainte locale |
| 654 | .item-search-stat-group-title | font-weight: 900 | C* / contrainte locale |
| 655 | .item-search-stat-group-title | letter-spacing: .04em | C* / contrainte locale |
| 656 | .item-search-stat-group-title | text-transform: uppercase | C* / contrainte locale |
| 720 | .item-search-range-separator | font-size: 12px | C* / contrainte locale |
| 721 | .item-search-range-separator | font-weight: 850 | C* / contrainte locale |
| 742 | .item-search-range-label | font-size: 11px | C* / contrainte locale |
| 743 | .item-search-range-label | font-weight: 820 | C* / contrainte locale |
| 744 | .item-search-range-label | text-overflow: ellipsis | C* / contrainte locale |
| 745 | .item-search-range-label | white-space: nowrap | C* / contrainte locale |
| 783 | .item-search-stat-reset > .q-icon | font-size: 18px | HORS TEXTE |
| 808 | .item-search-range-label > .q-icon | font-size: 17px | HORS TEXTE |
| 820 | .item-search-range-row input | font: inherit | C* / contrainte locale |
| 821 | .item-search-range-row input | font-size: 10px | C* / contrainte locale |
| 822 | .item-search-range-row input | font-weight: 850 | C* / contrainte locale |
| 823 | .item-search-range-row input | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 879 | .panel-heading h2 | font-size: 20px | C* / contrainte locale |
| 880 | .panel-heading h2 | font-weight: 520 | C* / contrainte locale |
| 881 | .panel-heading h2 | line-height: 1 | C* / contrainte locale |
| 997 | .selection-chip .q-icon | font-size: 20px | HORS TEXTE |
| 1046 | .result-icon .q-icon | font-size: 19px | HORS TEXTE |
| 1079 | .result-row span, .selection-link span | font-weight: 520 | C* / contrainte locale |
| 1083 | .result-row span | font-size: 14px | C* / contrainte locale |
| 1084 | .result-row span | text-overflow: ellipsis | C* / contrainte locale |
| 1085 | .result-row span | white-space: nowrap | C* / contrainte locale |
| 1089 | .selection-link span | font-size: 14px | C* / contrainte locale |
| 1090 | .selection-link span | line-height: 1.08 | C* / contrainte locale |
| 1091 | .selection-link span | overflow-wrap: anywhere | C* / contrainte locale |
| 1092 | .selection-link span | white-space: normal | C* / contrainte locale |
| 1099 | .result-row small, .selection-link small, .item-copy small | font-size: 11px | C* / contrainte locale |
| 1100 | .result-row small, .selection-link small, .item-copy small | line-height: 1.25 | C* / contrainte locale |
| 1101 | .result-row small, .selection-link small, .item-copy small | font-weight: 520 | C* / contrainte locale |
| 1107 | .result-row small | text-overflow: ellipsis | C* / contrainte locale |
| 1108 | .result-row small | white-space: nowrap | C* / contrainte locale |
| 1172 | .column-heading h2, .craft-heading h2 | font-size: 20px | C* / contrainte locale |
| 1173 | .column-heading h2, .craft-heading h2 | font-weight: 520 | C* / contrainte locale |
| 1174 | .column-heading h2, .craft-heading h2 | line-height: 1 | C* / contrainte locale |
| 1185 | .panel-heading .q-badge, .column-heading .q-badge, .craft-heading .q-badge | font-size: 12px | C* / contrainte locale |
| 1186 | .panel-heading .q-badge, .column-heading .q-badge, .craft-heading .q-badge | font-weight: 520 | C* / contrainte locale |
| 1349 | .selection-chip strong, .selection-chip small | text-overflow: ellipsis | C* / contrainte locale |
| 1350 | .selection-chip strong, .selection-chip small | white-space: nowrap | C* / contrainte locale |
| 1355 | .selection-chip strong | font-size: 14px | C* / contrainte locale |
| 1356 | .selection-chip strong | font-weight: 520 | C* / contrainte locale |
| 1361 | .selection-chip small | font-size: 11px | C* / contrainte locale |
| 1374 | .selection-chip input, .owned-input | line-height: 1 | C* / contrainte locale |
| 1436 | .owned-input | font-size: 14px | C* / contrainte locale |
| 1437 | .owned-input | font-weight: 520 | C* / contrainte locale |
| 1438 | .owned-input | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 1445 | .quantity-total | font-size: 14px | C* / contrainte locale |
| 1446 | .quantity-total | font-weight: 520 | C* / contrainte locale |
| 1447 | .quantity-total | line-height: 1 | C* / contrainte locale |
| 1448 | .quantity-total | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 1450 | .quantity-total | white-space: nowrap | C* / contrainte locale |
| 1468 | .alternative-card header span | font-size: 12px | C* / contrainte locale |
| 1469 | .alternative-card header span | font-weight: 520 | C* / contrainte locale |
| 1470 | .alternative-card header span | line-height: 1.25 | C* / contrainte locale |
| 1471 | .alternative-card header span | overflow-wrap: anywhere | C* / contrainte locale |
| 1472 | .alternative-card header span | white-space: normal | C* / contrainte locale |
| 1480 | .alternative-card header small | font-size: 10px | C* / contrainte locale |
| 1481 | .alternative-card header small | font-weight: 520 | C* / contrainte locale |
| 1482 | .alternative-card header small | text-overflow: ellipsis | C* / contrainte locale |
| 1483 | .alternative-card header small | white-space: nowrap | C* / contrainte locale |
| 1581 | .alternative-separator | font-size: 10px | C* / contrainte locale |
| 1582 | .alternative-separator | font-weight: 520 | C* / contrainte locale |
| 1583 | .alternative-separator | text-transform: uppercase | C* / contrainte locale |
| 1612 | .image-fallback | font-weight: 520 | C* / contrainte locale |
| 1625 | .item-copy strong | font-size: 14px | C* / contrainte locale |
| 1626 | .item-copy strong | font-weight: 520 | C* / contrainte locale |
| 1627 | .item-copy strong | line-height: 1.08 | C* / contrainte locale |
| 1628 | .item-copy strong | text-overflow: ellipsis | C* / contrainte locale |
| 1629 | .item-copy strong | white-space: nowrap | C* / contrainte locale |
| 1635 | .item-copy small | text-overflow: ellipsis | C* / contrainte locale |
| 1636 | .item-copy small | white-space: nowrap | C* / contrainte locale |
| 1686 | .rail-title | font-size: 12px | C* / contrainte locale |
| 1687 | .rail-title | font-weight: 520 | C* / contrainte locale |
| 1688 | .rail-title | letter-spacing: 0 | C* / contrainte locale |
| 1689 | .rail-title | line-height: 1.08 | C* / contrainte locale |
| 1691 | .rail-title | text-transform: uppercase | C* / contrainte locale |
| 1692 | .rail-title | white-space: normal | C* / contrainte locale |
| 1709 | .rail-badge | font-size: 12px | C* / contrainte locale |
| 1710 | .rail-badge | font-weight: 520 | C* / contrainte locale |
| 1727 | .craft-heading h2 | font-size: 22px | C* / contrainte locale |
| 1765 | .choice-section > header h3, .craft-section > header h3 | font-size: 14px | C* / contrainte locale |
| 1767 | .choice-section > header h3, .craft-section > header h3 | font-weight: 520 | C* / contrainte locale |
| 1768 | .choice-section > header h3, .craft-section > header h3 | line-height: 1 | C* / contrainte locale |
| 1783 | .choice-section > header > span, .craft-section > header > span | font-size: 12px | C* / contrainte locale |
| 1784 | .choice-section > header > span, .craft-section > header > span | font-weight: 520 | C* / contrainte locale |
| 1821 | .empty-state | font-size: 13px | C* / contrainte locale |
| 1918 | .item-set-conflict-head h2 | font-size: 18px | C* / contrainte locale |
| 1919 | .item-set-conflict-head h2 | font-weight: 950 | C* / contrainte locale |
| 1920 | .item-set-conflict-head h2 | line-height: 1 | C* / contrainte locale |
| 1953 | .equipment-replacement-list > p | font-size: 12px | C* / contrainte locale |
| 1954 | .equipment-replacement-list > p | font-weight: 650 | C* / contrainte locale |
| 1960 | .equipment-replacement-list > p strong | font-weight: 850 | C* / contrainte locale |
| 1987 | .item-set-conflict-row > header span | font-size: 13px | C* / contrainte locale |
| 1988 | .item-set-conflict-row > header span | font-weight: 900 | C* / contrainte locale |
| 2002 | .item-set-conflict-versus | font-size: 11px | C* / contrainte locale |
| 2003 | .item-set-conflict-versus | font-weight: 900 | C* / contrainte locale |
| 2055 | .item-set-conflict-option small | font-size: 10px | C* / contrainte locale |
| 2056 | .item-set-conflict-option small | font-weight: 750 | C* / contrainte locale |
| 2063 | .item-set-conflict-option strong, .item-set-conflict-option em | text-overflow: ellipsis | C* / contrainte locale |
| 2064 | .item-set-conflict-option strong, .item-set-conflict-option em | white-space: nowrap | C* / contrainte locale |
| 2069 | .item-set-conflict-option strong | font-size: 12px | C* / contrainte locale |
| 2070 | .item-set-conflict-option strong | font-weight: 900 | C* / contrainte locale |
| 2075 | .item-set-conflict-option em | font-size: 10px | C* / contrainte locale |
| 2077 | .item-set-conflict-option em | font-weight: 650 | C* / contrainte locale |
| 2098 | .item-set-conflict-actions .q-btn .q-icon, .build-library-head-actions > .q-btn .q-icon | font-size: 16px | HORS TEXTE |
| 2107 | .item-set-conflict-action | font-size: 12px | C* / contrainte locale |
| 2108 | .item-set-conflict-action | font-weight: 800 | C* / contrainte locale |
| 2109 | .item-set-conflict-action | letter-spacing: 0 | C* / contrainte locale |
| 2148 | .item-set-dialog-head h2 | font-size: 24px | C* / contrainte locale |
| 2149 | .item-set-dialog-head h2 | font-weight: 950 | C* / contrainte locale |
| 2150 | .item-set-dialog-head h2 | line-height: 1.12 | C* / contrainte locale |
| 2153 | .item-set-dialog-head h2 | text-overflow: ellipsis | C* / contrainte locale |
| 2154 | .item-set-dialog-head h2 | white-space: nowrap | C* / contrainte locale |
| 2205 | .item-set-piece-section h3, .item-set-bonus-section h3 | font-size: 14px | C* / contrainte locale |
| 2206 | .item-set-piece-section h3, .item-set-bonus-section h3 | font-weight: 950 | C* / contrainte locale |
| 2212 | .item-set-piece-section header > span, .item-set-bonus-section header > span | font-size: 12px | C* / contrainte locale |
| 2213 | .item-set-piece-section header > span, .item-set-bonus-section header > span | font-weight: 650 | C* / contrainte locale |
| 2263 | .item-set-piece-check | font-size: 21px | C* / contrainte locale |
| 2287 | .item-set-piece-copy strong, .item-set-piece-copy small | text-overflow: ellipsis | C* / contrainte locale |
| 2288 | .item-set-piece-copy strong, .item-set-piece-copy small | white-space: nowrap | C* / contrainte locale |
| 2293 | .item-set-piece-copy strong | font-size: 13px | C* / contrainte locale |
| 2294 | .item-set-piece-copy strong | font-weight: 900 | C* / contrainte locale |
| 2300 | .item-set-piece-copy small, .item-set-piece-state | font-size: 11px | C* / contrainte locale |
| 2301 | .item-set-piece-copy small, .item-set-piece-state | font-weight: 750 | C* / contrainte locale |
| 2348 | .item-set-tier > header | font-size: 12px | C* / contrainte locale |
| 2349 | .item-set-tier > header | font-weight: 900 | C* / contrainte locale |
| 2360 | .item-set-tier-effect | font-size: 11px | C* / contrainte locale |
| 2361 | .item-set-tier-effect | font-weight: 750 | C* / contrainte locale |
| 2373 | .item-set-tier-effect strong | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 2389 | .sync-card h2 | font-size: 22px | C* / contrainte locale |
| 2390 | .sync-card h2 | font-weight: 520 | C* / contrainte locale |
| 2396 | .sync-card p | font-size: 14px | C* / contrainte locale |
| 2397 | .sync-card p | font-weight: 520 | C* / contrainte locale |
| 2398 | .sync-card p | line-height: 1.45 | C* / contrainte locale |
| 2403 | .sync-card .update-progress | font-weight: 520 | C* / contrainte locale |
| 2434 | .sync-progress-head h2 | white-space: normal | C* / contrainte locale |
| 2435 | .sync-progress-head h2 | overflow-wrap: anywhere | C* / contrainte locale |
| 2436 | .sync-progress-head h2 | line-height: 1.25 | C* / contrainte locale |
| 2443 | .sync-progress-head span | font-size: 11px | C* / contrainte locale |
| 2444 | .sync-progress-head span | font-weight: 620 | C* / contrainte locale |
| 2445 | .sync-progress-head span | letter-spacing: .02em | C* / contrainte locale |
| 2446 | .sync-progress-head span | text-transform: uppercase | C* / contrainte locale |
| 2457 | .sync-progress-head strong | font-size: 24px | C* / contrainte locale |
| 2458 | .sync-progress-head strong | font-weight: 620 | C* / contrainte locale |
| 2459 | .sync-progress-head strong | line-height: 1 | C* / contrainte locale |
| 2501 | .sync-progress-row | font-size: 13px | C* / contrainte locale |
| 2502 | .sync-progress-row | font-weight: 520 | C* / contrainte locale |
| 2507 | .sync-progress-row strong | font-weight: 620 | C* / contrainte locale |
| 2508 | .sync-progress-row strong | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 2509 | .sync-progress-row strong | white-space: nowrap | C* / contrainte locale |
| 2514 | .sync-progress-card p | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 2516 | .sync-progress-card p | white-space: normal | C* / contrainte locale |
| 2517 | .sync-progress-card p | overflow-wrap: anywhere | C* / contrainte locale |
| 2541 | .choice-kicker | font-size: 11px | C* / contrainte locale |
| 2542 | .choice-kicker | font-weight: 520 | C* / contrainte locale |
| 2543 | .choice-kicker | text-transform: uppercase | C* / contrainte locale |
| 2549 | .choice-card h2 | font-size: 24px | C* / contrainte locale |
| 2550 | .choice-card h2 | font-weight: 520 | C* / contrainte locale |
| 2551 | .choice-card h2 | line-height: 1.08 | C* / contrainte locale |
| 2557 | .choice-card p | font-size: 14px | C* / contrainte locale |
| 2558 | .choice-card p | font-weight: 520 | C* / contrainte locale |
| 2559 | .choice-card p | line-height: 1.42 | C* / contrainte locale |
| 2617 | .choice-visual .q-icon | font-size: 32px | HORS TEXTE |
| 2632 | .choice-copy strong, .choice-copy small, .choice-copy em | text-overflow: ellipsis | C* / contrainte locale |
| 2637 | .choice-copy strong | font-size: 14px | C* / contrainte locale |
| 2638 | .choice-copy strong | font-weight: 520 | C* / contrainte locale |
| 2639 | .choice-copy strong | white-space: nowrap | C* / contrainte locale |
| 2644 | .choice-copy small | font-size: 12px | C* / contrainte locale |
| 2645 | .choice-copy small | font-weight: 520 | C* / contrainte locale |
| 2646 | .choice-copy small | line-height: 1.2 | C* / contrainte locale |
| 2656 | .choice-copy em | font-size: 11px | C* / contrainte locale |
| 2658 | .choice-copy em | font-weight: 520 | C* / contrainte locale |
| 2659 | .choice-copy em | white-space: nowrap | C* / contrainte locale |
| 2719 | .q-btn | font-weight: 520 | C* / contrainte locale |
| 2720 | .q-btn | letter-spacing: 0 | C* / contrainte locale |
| 2721 | .q-btn | text-transform: none | C* / contrainte locale |
| 2853 | .sync-progress-details | font-size: 13px | C* / contrainte locale |
| 2854 | .sync-progress-details | font-weight: 560 | C* / contrainte locale |
| 2855 | .sync-progress-details | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 2863 | .sync-progress-details span | white-space: nowrap | C* / contrainte locale |
| 2868 | .sync-progress-details strong | font-weight: 660 | C* / contrainte locale |
| 3034 | .equipped-slot-details-head .q-btn | font-size: 11px | C* / contrainte locale |
| 3086 | .slot-hover-preview > header strong, .slot-hover-preview > header small, .slot-hover-preview > header span | text-overflow: ellipsis | C* / contrainte locale |
| 3087 | .slot-hover-preview > header strong, .slot-hover-preview > header small, .slot-hover-preview > header span | white-space: nowrap | C* / contrainte locale |
| 3092 | .slot-hover-preview > header strong | font-size: 15px | C* / contrainte locale |
| 3093 | .slot-hover-preview > header strong | font-weight: 950 | C* / contrainte locale |
| 3098 | .slot-hover-preview > header small | font-size: 11px | C* / contrainte locale |
| 3099 | .slot-hover-preview > header small | font-weight: 850 | C* / contrainte locale |
| 3104 | .slot-hover-preview > header span | font-size: 11px | C* / contrainte locale |
| 3105 | .slot-hover-preview > header span | font-weight: 750 | C* / contrainte locale |
| 3114 | .slot-hover-preview .equipment-effect-row | font-size: 12px | C* / contrainte locale |
| 3147 | .equipped-slot-item-card > header strong, .equipped-slot-item-card > header small, .equipped-slot-item-card > header span | text-overflow: ellipsis | C* / contrainte locale |
| 3148 | .equipped-slot-item-card > header strong, .equipped-slot-item-card > header small, .equipped-slot-item-card > header span | white-space: nowrap | C* / contrainte locale |
| 3153 | .equipped-slot-item-card > header strong | font-size: 18px | C* / contrainte locale |
| 3154 | .equipped-slot-item-card > header strong | font-weight: 950 | C* / contrainte locale |
| 3159 | .equipped-slot-item-card > header small | font-size: 13px | C* / contrainte locale |
| 3160 | .equipped-slot-item-card > header small | font-weight: 850 | C* / contrainte locale |
| 3165 | .equipped-slot-item-card > header span | font-size: 13px | C* / contrainte locale |
| 3166 | .equipped-slot-item-card > header span | font-weight: 750 | C* / contrainte locale |
| 3177 | .slot-picker-head | font-size: 12px | C* / contrainte locale |
| 3178 | .slot-picker-head | font-weight: 900 | C* / contrainte locale |
| 3179 | .slot-picker-head | text-transform: uppercase | C* / contrainte locale |
| 3180 | .slot-picker-head | letter-spacing: .02em | C* / contrainte locale |
| 3205 | .slot-picker-head strong | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 3219 | .q-btn.q-btn--round.slot-picker-close .q-icon, .q-btn.q-btn--round.item-set-dialog-close .q-icon | font-size: 16px | HORS TEXTE |
| 3223 | .slot-picker-close .q-icon | line-height: 1 | HORS TEXTE |
| 3292 | .search-choice-empty | font: var(--dc-type-content) | A |
| 3293 | .search-choice-empty | line-height: var(--dc-type-content-multiline-line-box) | A |
| 3301 | .search-rich-card | font: var(--dc-type-content) | A |
| 3302 | .search-rich-card | line-height: var(--dc-type-content-multiline-line-box) | A |
| 3303 | .search-rich-card | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 3322 | .search-rich-card__content | overflow-wrap: anywhere | C* / contrainte locale |
| 3352 | .search-rich-card__initial | font: var(--dc-type-content) | A |
| 3379 | .search-rich-card__identity h3 | font: var(--dc-type-label) | A |
| 3380 | .search-rich-card__identity h3 | line-height: var(--dc-type-label-multiline-line-box) | A |
| 3399 | .search-rich-card__section h4, .search-rich-card__section p, .search-rich-card__section strong:not(.dc-dense-data-value) | font: inherit | C* / contrainte locale |
| 3406 | .search-rich-card__section h4 | letter-spacing: normal | C* / contrainte locale |
| 3427 | .search-rich-card__weapon-standard | font: var(--dc-type-content) | A |
| 3428 | .search-rich-card__weapon-standard | line-height: 1 | C* / contrainte locale |
| 3451 | .search-rich-card__stat-value | white-space: nowrap | C* / contrainte locale |
| 3471 | .search-rich-card__bullet | font: var(--dc-type-content) | A |
| 3490 | .search-rich-card__sr-only | white-space: nowrap | C* / contrainte locale |
| 3564 | .equipment-choice-name, .equipment-choice-set, .equipment-choice-meta, .equipment-choice-meta > span | text-overflow: ellipsis | C* / contrainte locale |
| 3565 | .equipment-choice-name, .equipment-choice-set, .equipment-choice-meta, .equipment-choice-meta > span | white-space: nowrap | C* / contrainte locale |
| 3570 | .equipment-choice-name | font-size: 14px | C* / contrainte locale |
| 3571 | .equipment-choice-name | font-weight: 950 | C* / contrainte locale |
| 3572 | .equipment-choice-name | line-height: 1.12 | C* / contrainte locale |
| 3577 | .equipment-choice-set | font-size: 11px | C* / contrainte locale |
| 3578 | .equipment-choice-set | font-weight: 800 | C* / contrainte locale |
| 3603 | .equipment-choice-meta | font-size: 11px | C* / contrainte locale |
| 3604 | .equipment-choice-meta | font-weight: 750 | C* / contrainte locale |
| 3610 | .equipment-choice-meta em | font-weight: 900 | C* / contrainte locale |
| 3677 | .equipment-weapon-info-row | font-size: 11px | C* / contrainte locale |
| 3678 | .equipment-weapon-info-row | font-weight: 760 | C* / contrainte locale |
| 3679 | .equipment-weapon-info-row | line-height: 1.25 | C* / contrainte locale |
| 3689 | .equipment-weapon-info-row strong | font-weight: 850 | C* / contrainte locale |
| 3698 | .weapon-effect-icon | font-size: 20px | HORS TEXTE |
| 3712 | .equipment-special-effect-row | font-size: 11px | C* / contrainte locale |
| 3713 | .equipment-special-effect-row | font-weight: 760 | C* / contrainte locale |
| 3714 | .equipment-special-effect-row | line-height: 1.3 | C* / contrainte locale |
| 3719 | .equipment-special-effect-row .q-icon | font-size: 17px | HORS TEXTE |
| 3724 | .equipment-special-effect-row > span:last-child | white-space: pre-line | C* / contrainte locale |
| 3730 | .equipment-effects-title | font-size: 10px | C* / contrainte locale |
| 3731 | .equipment-effects-title | font-weight: 950 | C* / contrainte locale |
| 3732 | .equipment-effects-title | letter-spacing: .12em | C* / contrainte locale |
| 3733 | .equipment-effects-title | text-transform: uppercase | C* / contrainte locale |
| 3743 | .equipment-effect-row | font-size: 11px | C* / contrainte locale |
| 3744 | .equipment-effect-row | line-height: 1.15 | C* / contrainte locale |
| 3770 | .equipment-effect-row strong | font-weight: 950 | C* / contrainte locale |
| 3772 | .equipment-effect-row strong | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 3785 | .equipment-effect-row.tone-hunting > span:last-child | font-weight: 900 | C* / contrainte locale |
| 3795 | .equipment-effect-row > span:nth-child(3) | text-overflow: ellipsis | C* / contrainte locale |
| 3796 | .equipment-effect-row > span:nth-child(3) | white-space: nowrap | C* / contrainte locale |
| 3797 | .equipment-effect-row > span:nth-child(3) | font-weight: 780 | C* / contrainte locale |
| 3807 | .equipment-condition-row | font-size: 12px | C* / contrainte locale |
| 3808 | .equipment-condition-row | line-height: 1.15 | C* / contrainte locale |
| 3817 | .equipment-condition-row > img, .equipment-condition-row > .q-icon | font-size: 18px | HORS TEXTE |
| 3823 | .equipment-condition-row > span | text-overflow: ellipsis | C* / contrainte locale |
| 3824 | .equipment-condition-row > span | white-space: nowrap | C* / contrainte locale |
| 3825 | .equipment-condition-row > span | font-weight: 780 | C* / contrainte locale |
| 3836 | .equipment-condition-row > .condition-expression > span | text-overflow: clip | C* / contrainte locale |
| 3840 | .equipment-condition-row > .condition-expression > strong | font-weight: 950 | C* / contrainte locale |
| 3841 | .equipment-condition-row > .condition-expression > strong | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 3846 | .equipment-condition-row > small | font-size: 11px | C* / contrainte locale |
| 3847 | .equipment-condition-row > small | font-weight: 760 | C* / contrainte locale |
| 3848 | .equipment-condition-row > small | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 3871 | .equipment-condition-joiner | font-size: 10px | C* / contrainte locale |
| 3872 | .equipment-condition-joiner | font-weight: 900 | C* / contrainte locale |
| 3873 | .equipment-condition-joiner | letter-spacing: .08em | C* / contrainte locale |
| 3874 | .equipment-condition-joiner | line-height: 1 | C* / contrainte locale |
| 3875 | .equipment-condition-joiner | text-transform: uppercase | C* / contrainte locale |
| 3886 | .equipment-condition-row.condition-unknown > small | text-overflow: ellipsis | C* / contrainte locale |
| 3887 | .equipment-condition-row.condition-unknown > small | white-space: nowrap | C* / contrainte locale |
| 3903 | .forgemagie-effect-input | font: inherit | C* / contrainte locale |
| 3904 | .forgemagie-effect-input | font-size: 12px | C* / contrainte locale |
| 3905 | .forgemagie-effect-input | font-weight: 900 | C* / contrainte locale |
| 3906 | .forgemagie-effect-input | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 3921 | .forgemagie-exotic-add-row > .q-icon | font-size: 19px | HORS TEXTE |
| 3934 | .forgemagie-exotic-select | font: inherit | C* / contrainte locale |
| 3935 | .forgemagie-exotic-select | font-size: 12px | C* / contrainte locale |
| 3936 | .forgemagie-exotic-select | font-weight: 850 | C* / contrainte locale |
| 3960 | .forgemagie-exotic-select > span | text-overflow: ellipsis | C* / contrainte locale |
| 3961 | .forgemagie-exotic-select > span | white-space: nowrap | C* / contrainte locale |
| 3965 | .forgemagie-exotic-select .q-icon | font-size: 17px | HORS TEXTE |
| 4031 | .forgemagie-exotic-option | font: inherit | C* / contrainte locale |
| 4032 | .forgemagie-exotic-option | font-size: 12px | C* / contrainte locale |
| 4033 | .forgemagie-exotic-option | font-weight: 780 | C* / contrainte locale |
| 4052 | .forgemagie-exotic-option span:last-child | text-overflow: ellipsis | C* / contrainte locale |
| 4053 | .forgemagie-exotic-option span:last-child | white-space: nowrap | C* / contrainte locale |
| 4087 | .forgemagie-exotic-add .q-icon, .forgemagie-exotic-remove .q-icon | font-size: 17px | HORS TEXTE |
| 4092 | .effect-range | font-size: 11px | C* / contrainte locale |
| 4093 | .effect-range | font-weight: 700 | C* / contrainte locale |
| 4095 | .effect-range | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 4101 | .equipment-effect-row small | font-size: 11px | C* / contrainte locale |
| 4102 | .equipment-effect-row small | font-weight: 700 | C* / contrainte locale |
| 4103 | .equipment-effect-row small | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 4105 | .equipment-effect-row small | text-overflow: ellipsis | C* / contrainte locale |
| 4106 | .equipment-effect-row small | white-space: nowrap | C* / contrainte locale |
| 4137 | .level-pill | font-size: 14px | C* / contrainte locale |
| 4138 | .level-pill | font-weight: 900 | C* / contrainte locale |
| 4148 | .level-pill strong | font-size: 14px | C* / contrainte locale |
| 4150 | .level-pill strong | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 4164 | .build-summary p | font-size: 12px | C* / contrainte locale |
| 4165 | .build-summary p | line-height: 1.35 | C* / contrainte locale |
| 4181 | .summary-metrics span | font-size: 11px | C* / contrainte locale |
| 4188 | .summary-metrics strong | font-size: 18px | C* / contrainte locale |
| 4189 | .summary-metrics strong | line-height: 1 | C* / contrainte locale |
| 4286 | .q-notification.build-copy-notice | font-size: 12px | C* / contrainte locale |
| 4287 | .q-notification.build-copy-notice | font-weight: 760 | C* / contrainte locale |
| 4292 | .q-notification.build-copy-notice .q-icon | font-size: 16px | HORS TEXTE |
| 4328 | .slot-card | font: inherit | C* / contrainte locale |
| 4407 | .empty-slot | font-size: 12px | C* / contrainte locale |
| 4408 | .empty-slot | font-weight: 800 | C* / contrainte locale |
| 4415 | .icon-empty-slot | font-size: 11px | HORS TEXTE |
| 4429 | .icon-empty-slot span | text-overflow: ellipsis | HORS TEXTE |
| 4430 | .icon-empty-slot span | white-space: normal | HORS TEXTE |
| 4431 | .icon-empty-slot span | line-height: 1.08 | HORS TEXTE |
| 4473 | .set-bonus-card h3 | font: var(--dc-type-label) | A |
| 4475 | .set-bonus-card h3 | line-height: var(--dc-type-label-multiline-line-box) | A |
| 4482 | .set-bonus-card header > span | font: var(--dc-type-content) | A |
| 4483 | .set-bonus-card header > span | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 4484 | .set-bonus-card header > span | white-space: nowrap | C* / contrainte locale |
| 4545 | .set-bonus-items b | font: var(--dc-type-content) | A |
| 4556 | .set-bonus-effects .set-bonus-stat-fallback | font: var(--dc-type-content) | A |
| 4587 | .inline-build-name | font: inherit | C* / contrainte locale |
| 4588 | .inline-build-name | font-size: 13px | C* / contrainte locale |
| 4589 | .inline-build-name | font-weight: 750 | C* / contrainte locale |
| 4607 | .build-header-actions | white-space: nowrap | C* / contrainte locale |
| 4683 | .build-library-head h2, .build-name-dialog h2 | font-size: 23px | C* / contrainte locale |
| 4684 | .build-library-head h2, .build-name-dialog h2 | font-weight: 950 | C* / contrainte locale |
| 4685 | .build-library-head h2, .build-name-dialog h2 | line-height: 1.1 | C* / contrainte locale |
| 4716 | .build-library-close .q-icon | line-height: 1 | HORS TEXTE |
| 4759 | .build-library-filter-group > span | font-size: 10px | C* / contrainte locale |
| 4760 | .build-library-filter-group > span | font-weight: 900 | C* / contrainte locale |
| 4761 | .build-library-filter-group > span | letter-spacing: .04em | C* / contrainte locale |
| 4762 | .build-library-filter-group > span | text-transform: uppercase | C* / contrainte locale |
| 4801 | .build-library-tag-filter-segment > .dc-library-tag-control > img, .build-library-tag-filter-segment > .dc-library-tag-control > .q-icon, .build-library-budget-filter > .dc-library-budget-control > img | font-size: 18px | HORS TEXTE |
| 4916 | .build-library-head h2 | font: var(--dc-type-label) | A |
| 4965 | .build-library-filter-panel > h3, .build-library-filter-group > h3 | font-size: 11px | C* / contrainte locale |
| 4966 | .build-library-filter-panel > h3, .build-library-filter-group > h3 | font-weight: 950 | C* / contrainte locale |
| 4967 | .build-library-filter-panel > h3, .build-library-filter-group > h3 | line-height: 1 | C* / contrainte locale |
| 4968 | .build-library-filter-panel > h3, .build-library-filter-group > h3 | letter-spacing: .03em | C* / contrainte locale |
| 4970 | .build-library-filter-panel > h3, .build-library-filter-group > h3 | text-transform: uppercase | C* / contrainte locale |
| 4988 | .build-library-filter-reset .q-icon | font-size: 17px | HORS TEXTE |
| 5012 | .saved-build-open strong | font-size: 14px | C* / contrainte locale |
| 5013 | .saved-build-open strong | font-weight: 900 | C* / contrainte locale |
| 5014 | .saved-build-open strong | text-overflow: ellipsis | C* / contrainte locale |
| 5015 | .saved-build-open strong | white-space: nowrap | C* / contrainte locale |
| 5021 | .saved-build-open small | font-size: 11px | C* / contrainte locale |
| 5022 | .saved-build-open small | font-weight: 650 | C* / contrainte locale |
| 5023 | .saved-build-open small | text-overflow: ellipsis | C* / contrainte locale |
| 5024 | .saved-build-open small | white-space: nowrap | C* / contrainte locale |
| 5086 | .saved-build-updated | font-size: 8px | C* / contrainte locale |
| 5087 | .saved-build-updated | font-weight: 700 | C* / contrainte locale |
| 5088 | .saved-build-updated | line-height: 10px | C* / contrainte locale |
| 5089 | .saved-build-updated | letter-spacing: .01em | C* / contrainte locale |
| 5090 | .saved-build-updated | white-space: nowrap | C* / contrainte locale |
| 5154 | .saved-build-empty-marker | font-size: 9px | C* / contrainte locale |
| 5155 | .saved-build-empty-marker | font-weight: 900 | C* / contrainte locale |
| 5156 | .saved-build-empty-marker | letter-spacing: .08em | C* / contrainte locale |
| 5157 | .saved-build-empty-marker | text-transform: uppercase | C* / contrainte locale |
| 5177 | .saved-build-tag-marker > img, .saved-build-technical-marker > img, .saved-build-tag-marker > .q-icon, .saved-build-technical-marker > .q-icon | font-size: 26px | HORS TEXTE |
| 5182 | .saved-build-tag-marker > span | font-size: 10px | C* / contrainte locale |
| 5183 | .saved-build-tag-marker > span | font-weight: 900 | C* / contrainte locale |
| 5184 | .saved-build-tag-marker > span | white-space: nowrap | C* / contrainte locale |
| 5311 | .condition-issues-dialog-title h2 | font: var(--dc-type-label) | A |
| 5312 | .condition-issues-dialog-title h2 | line-height: 1 | C* / contrainte locale |
| 5314 | .condition-issues-dialog-title h2 | text-overflow: ellipsis | C* / contrainte locale |
| 5315 | .condition-issues-dialog-title h2 | white-space: nowrap | C* / contrainte locale |
| 5391 | .condition-issues-card__identity strong | font: var(--dc-type-label) | A |
| 5393 | .condition-issues-card__identity strong | line-height: var(--dc-type-label-multiline-line-box) | A |
| 5394 | .condition-issues-card__identity strong | overflow-wrap: normal | C* / contrainte locale |
| 5395 | .condition-issues-card__identity strong | word-break: normal | C* / contrainte locale |
| 5400 | .condition-issues-card__identity small | font: var(--dc-type-content) | A |
| 5401 | .condition-issues-card__identity small | line-height: 1 | C* / contrainte locale |
| 5402 | .condition-issues-card__identity small | overflow-wrap: normal | C* / contrainte locale |
| 5403 | .condition-issues-card__identity small | word-break: normal | C* / contrainte locale |
| 5423 | .condition-issues-card__condition | font: var(--dc-type-content) | A |
| 5424 | .condition-issues-card__condition | line-height: 1 | C* / contrainte locale |
| 5431 | .condition-issues-card__condition > img, .condition-issues-card__condition > .q-icon | font-size: 16px | HORS TEXTE |
| 5432 | .condition-issues-card__condition > img, .condition-issues-card__condition > .q-icon | line-height: 1 | HORS TEXTE |
| 5443 | .condition-issues-card__condition .condition-expression | text-overflow: clip | C* / contrainte locale |
| 5444 | .condition-issues-card__condition .condition-expression | white-space: nowrap | C* / contrainte locale |
| 5449 | .condition-issues-card__condition .condition-expression strong, .condition-issues-card__condition small | font: inherit | C* / contrainte locale |
| 5456 | .condition-issues-card__condition small | white-space: nowrap | C* / contrainte locale |
| 5468 | .build-library-empty | font-size: 13px | C* / contrainte locale |
| 5469 | .build-library-empty | font-weight: 650 | C* / contrainte locale |
| 5495 | .build-name-dialog > .q-icon | font-size: 30px | HORS TEXTE |
| 5506 | .build-name-dialog p | font-size: 13px | C* / contrainte locale |
| 5507 | .build-name-dialog p | font-weight: 650 | C* / contrainte locale |
| 5508 | .build-name-dialog p | line-height: 1.35 | C* / contrainte locale |
| 5520 | .build-name-dialog input | font: inherit | C* / contrainte locale |
| 5521 | .build-name-dialog input | font-size: 14px | C* / contrainte locale |
| 5522 | .build-name-dialog input | font-weight: 750 | C* / contrainte locale |
| 5543 | .build-name-dialog footer .q-btn | font-size: 12px | C* / contrainte locale |
| 5544 | .build-name-dialog footer .q-btn | font-weight: 760 | C* / contrainte locale |
| 5548 | .build-name-dialog footer .q-btn .q-icon | font-size: 16px | HORS TEXTE |
| 5566 | .build-import-dialog footer .q-btn__content | white-space: nowrap | C* / contrainte locale |
| 5763 | .portrait-rotate | font: 900 24px/1 var(--font-display) | C* / contrainte locale |
| 5893 | .overview-stat-row .overview-level-icon | font-size: 17px | HORS TEXTE |
| 5915 | .active-build-tags-panel > header | line-height: 1 | C* / contrainte locale |
| 5921 | .active-build-tags-panel > header > small | font: var(--dc-type-content) | A |
| 5922 | .active-build-tags-panel > header > small | line-height: 1 | C* / contrainte locale |
| 5988 | .allocation-footer-controls > strong | white-space: nowrap | C* / contrainte locale |
| 6052 | .allocation-power-heading b | font-size: 14px | C* / contrainte locale |
| 6053 | .allocation-power-heading b | line-height: 1 | C* / contrainte locale |
| 6062 | .allocation-power-heading .q-icon | font-size: 15px | HORS TEXTE |
| 6107 | .summary-card span, .summary-card small | text-overflow: ellipsis | C* / contrainte locale |
| 6108 | .summary-card span, .summary-card small | white-space: nowrap | C* / contrainte locale |
| 6113 | .summary-card span | font-size: 11px | C* / contrainte locale |
| 6114 | .summary-card span | font-weight: 900 | C* / contrainte locale |
| 6115 | .summary-card span | text-transform: uppercase | C* / contrainte locale |
| 6120 | .summary-card strong | font-size: 22px | C* / contrainte locale |
| 6121 | .summary-card strong | line-height: 1 | C* / contrainte locale |
| 6122 | .summary-card strong | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 6127 | .summary-card small | font-size: 11px | C* / contrainte locale |
| 6128 | .summary-card small | font-weight: 700 | C* / contrainte locale |
| 6159 | .constraint-panel > header | font-size: 12px | C* / contrainte locale |
| 6160 | .constraint-panel > header | font-weight: 900 | C* / contrainte locale |
| 6161 | .constraint-panel > header | text-transform: uppercase | C* / contrainte locale |
| 6183 | .constraint-row strong | font-size: 12px | C* / contrainte locale |
| 6185 | .constraint-row strong | text-overflow: ellipsis | C* / contrainte locale |
| 6186 | .constraint-row strong | white-space: nowrap | C* / contrainte locale |
| 6191 | .constraint-row span | font-size: 12px | C* / contrainte locale |
| 6192 | .constraint-row span | font-weight: 700 | C* / contrainte locale |
| 6193 | .constraint-row span | line-height: 1.25 | C* / contrainte locale |
| 6210 | .stat-group h3 | font-size: 11px | C* / contrainte locale |
| 6211 | .stat-group h3 | font-weight: 950 | C* / contrainte locale |
| 6212 | .stat-group h3 | letter-spacing: .03em | C* / contrainte locale |
| 6213 | .stat-group h3 | text-transform: uppercase | C* / contrainte locale |
| 6236 | .stat-row strong | font-size: 14px | C* / contrainte locale |
| 6238 | .stat-row strong | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 6244 | .stat-row span:last-child | text-overflow: ellipsis | C* / contrainte locale |
| 6245 | .stat-row span:last-child | white-space: nowrap | C* / contrainte locale |
| 6247 | .stat-row span:last-child | font-size: 13px | C* / contrainte locale |
| 6248 | .stat-row span:last-child | font-weight: 700 | C* / contrainte locale |
| 6304 | .global-forgemagie-panel .empty-state.compact | font: var(--dc-type-content) | A |
| 6305 | .global-forgemagie-panel .empty-state.compact | line-height: var(--dc-type-content-multiline-line-box) | A |
| 6316 | .global-forgemagie-row strong, .global-forgemagie-row span | text-overflow: ellipsis | C* / contrainte locale |
| 6317 | .global-forgemagie-row strong, .global-forgemagie-row span | white-space: nowrap | C* / contrainte locale |
| 6356 | .quick-exotic-toggle | font: inherit | C* / contrainte locale |
| 6431 | .frost-action.frost-subpanel | font-size: 12px | C* / contrainte locale |
| 6432 | .frost-action.frost-subpanel | font-weight: 760 | C* / contrainte locale |
| 6473 | .frost-control, .frost-action.frost-subpanel | font: inherit | C* / contrainte locale |
| 6545 | .active-build-tag-group > div > .dc-active-build-tag-control > img, .active-build-tag-group > div > .dc-active-build-tag-control > .q-icon | font-size: 18px | HORS TEXTE |
| 6622 | .frost-tooltip | font: var(--dc-type-content) | A |
| 6624 | .frost-tooltip | line-height: var(--dc-type-content-multiline-line-box) | A |
| 6631 | .frost-tooltip.is-rich | font: 700 12px/1.42 var(--font) | C* / contrainte locale |
| 6649 | .app-global-tooltip-line | overflow-wrap: anywhere | C* / contrainte locale |
| 6662 | .app-global-tooltip-line.is-heading | font-size: 10px | C* / contrainte locale |
| 6663 | .app-global-tooltip-line.is-heading | font-weight: 900 | C* / contrainte locale |
| 6664 | .app-global-tooltip-line.is-heading | letter-spacing: .055em | C* / contrainte locale |
| 6665 | .app-global-tooltip-line.is-heading | text-transform: uppercase | C* / contrainte locale |
| 6674 | .app-global-tooltip-value | font-weight: 950 | C* / contrainte locale |
| 6675 | .app-global-tooltip-value | font-variant-numeric: tabular-nums | C* / contrainte locale |
| 6721 | .app-loading-card strong | font-size: 15px | C* / contrainte locale |
| 6722 | .app-loading-card strong | font-weight: 900 | C* / contrainte locale |
| 6727 | .app-loading-spinner | font-size: 28px | C* / contrainte locale |
| 6733 | .app-loading-card span | font-size: 12px | C* / contrainte locale |
| 6734 | .app-loading-card span | font-weight: 700 | C* / contrainte locale |
| 6766 | .level-pill.frost-subpanel > span | font-size: 11px | C* / contrainte locale |
| 6767 | .level-pill.frost-subpanel > span | font-weight: 900 | C* / contrainte locale |
| 6808 | .spell-preview-action | font-size: 13px | C* / contrainte locale |
| 6809 | .spell-preview-action | font-weight: 850 | C* / contrainte locale |
| 6810 | .spell-preview-action | letter-spacing: .01em | C* / contrainte locale |
| 6814 | .spell-preview-action .q-icon | font-size: 18px | HORS TEXTE |
| 7127 | .item-set-dialog-head h2 | font-size: 14px | C* / contrainte locale |
| 7128 | .item-set-dialog-head h2 | font-weight: 900 | C* / contrainte locale |
| 7129 | .item-set-dialog-head h2 | line-height: 1 | C* / contrainte locale |
| 7268 | .item-set-dialog-head h2 | font: var(--dc-type-label) | A |
| 7270 | .item-set-dialog-head h2 | text-overflow: ellipsis | C* / contrainte locale |
| 7271 | .item-set-dialog-head h2 | white-space: nowrap | C* / contrainte locale |
| 7374 | .equipment-replacement-title h2 | font: var(--dc-type-label) | A |
| 7376 | .equipment-replacement-title h2 | text-overflow: ellipsis | C* / contrainte locale |
| 7377 | .equipment-replacement-title h2 | white-space: nowrap | C* / contrainte locale |
| 7511 | .item-set-conflict-title h2 | font: var(--dc-type-label) | A |
| 7513 | .item-set-conflict-title h2 | text-overflow: ellipsis | C* / contrainte locale |
| 7514 | .item-set-conflict-title h2 | white-space: nowrap | C* / contrainte locale |
| 7671 | .item-set-piece-state | font-size: 8px | C* / contrainte locale |
| 7672 | .item-set-piece-state | font-weight: 700 | C* / contrainte locale |
| 7673 | .item-set-piece-state | line-height: 10px | C* / contrainte locale |
| 7674 | .item-set-piece-state | letter-spacing: .01em | C* / contrainte locale |

### DofusCompanionUI — src/catalog/CatalogComponentCard.vue

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 54 | .catalog-component-heading h4 | font: var(--dc-type-label) | A |
| 55 | .catalog-component-heading > p, .catalog-component-role, .catalog-component-states p | font: var(--dc-type-content) | A |
| 55 | .catalog-component-heading > p, .catalog-component-role, .catalog-component-states p | line-height: 1.5 | B témoin / C* recette |
| 58 | .catalog-component-states h5 | font: var(--dc-type-content) | A |
| 59 | .catalog-status | font: var(--dc-type-content) | A |

### DofusCompanionUI — src/catalog/CatalogContractDetails.vue

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 65 | .catalog-contract-group-title | font: var(--dc-type-content) | A |
| 66 | .catalog-contract dt | font: var(--dc-type-content) | A |
| 66 | .catalog-contract dd | font: var(--dc-type-content) | A |
| 66 | .catalog-contract dd | line-height: 1.5 | B témoin / C* recette |
| 68 | .catalog-contract-trace | font: var(--dc-type-content) | A |

### DofusCompanionUI — src/catalog/contracts.ts

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 194 | TS/template | reference: specific('spacing', 'Alignement', 'Texte à gauche ; centrage vertical par le layout Quasar, jamais par line-height.'), | B témoin / C* recette |
| 226 | TS/template | reference: specific('spacing', 'Alignement', 'Valeur centrée horizontalement ; centrage vertical par layout, jamais par grand line-height.'), | B témoin / C* recette |

### DofusCompanionUI — src/catalog/foundations.ts

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 24 | TS/template | reference: fontSize?: string | B témoin / C* recette |
| 25 | TS/template | reference: fontWeight?: string | B témoin / C* recette |
| 26 | TS/template | reference: lineHeight?: string | B témoin / C* recette |
| 86 | TS/template | reference: specimen: { kind: 'typography', text: 'Action', fontSize: '14px', fontWeight: '800', lineHeight: '1', colourFoundationIds: ['text-primary', 'text-muted'] }, | B témoin / C* recette |
| 93 | TS/template | reference: specimen: { kind: 'typography', text: 'Description', fontSize: '12px', fontWeight: '700', lineHeight: '1', colourFoundationIds: ['text-primary', 'text-muted'] }, | B témoin / C* recette |
| 96 | TS/template | reference: id: 'numeric-tabular', category: 'Typographies', name: 'Chiffres tabulaires', definition: 'font-variant-numeric: tabular-nums', | B témoin / C* recette |
| 99 | TS/template | reference: properties: [inherited('Famille', 'font-ui'), { label: 'Propriété', dark: 'font-variant-numeric: tabular-nums' }, { label: 'Portée', dark: 'Chiffres 0–9 visibles dans toute l’interface' }, { label: 'Effet', dark: 'Ne transforme pas Roboto en monospace' }], | B témoin / C* recette |
| 100 | TS/template | reference: specimen: { kind: 'typography', text: '7 75 750 995', fontSize: '12px', fontWeight: '700', lineHeight: '1', colourFoundationId: 'text-primary' }, | B témoin / C* recette |
| 103 | TS/template | reference: id: 'type-content-ui-multiline', category: 'Typographies', name: 'Contenu UI multiligne', definition: 'Contenu UI + line-height de lecture', | B témoin / C* recette |
| 107 | TS/template | reference: specimen: { kind: 'typography', text: 'Une aide détaillée peut se répartir proprement sur plusieurs lignes.', fontSize: '12px', fontWeight: '700', lineHeight: '1.5', colourFoundationIds: ['text-primary', 'text-muted'] }, | B témoin / C* recette |
| 110 | TS/template | reference: id: 'type-label-ui-multiline', category: 'Typographies', name: 'Label UI multiligne', definition: 'Label UI + line-height de lecture 1.5', | B témoin / C* recette |
| 114 | TS/template | reference: specimen: { kind: 'typography', text: 'Un titre principal complet destiné à se répartir naturellement sur plusieurs lignes.', fontSize: '14px', fontWeight: '800', lineHeight: '1.5', colourFoundationIds: ['text-primary', 'text-muted'] }, | B témoin / C* recette |
| 121 | TS/template | reference: specimen: { kind: 'typography', text: 'Référence de chantier — tooltip riche', fontSize: '12px', fontWeight: '700', lineHeight: '1.42', colourFoundationId: 'text-primary' }, | B témoin / C* recette |

### DofusCompanionUI — src/catalog/InlineActionSpecimen.vue

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 17 | .catalog-inline-action-specimen | font: var(--dc-type-content) | A |
| 17 | .catalog-inline-action-specimen | line-height: 1.5 | B témoin / C* recette |

### DofusCompanionUI — src/catalog/UiCatalog.vue

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 1236 | .dc-ui-catalog | font-family: var(--dc-font-ui) | A |
| 1268 | .catalog-heading h1, .catalog-section-heading h2, .catalog-section-heading h3, .catalog-foundation h4 | font: var(--dc-type-label) | A |
| 1277 | .catalog-heading > p, .catalog-section-heading > p, .catalog-component-role, .catalog-component-states p, .catalog-work-row p, .catalog-registry-row p | font: var(--dc-type-content) | A |
| 1278 | .catalog-heading > p, .catalog-section-heading > p, .catalog-component-role, .catalog-component-states p, .catalog-work-row p, .catalog-registry-row p | line-height: 1.5 | B témoin / C* recette |
| 1289 | .catalog-navigation a, .catalog-registry-row a | font: var(--dc-type-content) | A |
| 1301 | .catalog-status-legend dd | font: var(--dc-type-content) | A |
| 1302 | .catalog-status-legend dd | line-height: 1.5 | B témoin / C* recette |
| 1307 | .catalog-status | font: var(--dc-type-content) | A |
| 1339 | .catalog-eyebrow | font: 900 10px/1 var(--dc-font-ui) | A |
| 1340 | .catalog-eyebrow | letter-spacing: 0.08em | B témoin / C* recette |
| 1352 | .catalog-foundation-group > h3 | font: var(--dc-type-label) | A |
| 1377 | .catalog-foundation-details dt | font: var(--dc-type-content) | A |
| 1381 | .catalog-foundation-details dd | font: var(--dc-type-content) | A |
| 1382 | .catalog-foundation-details dd | line-height: 1.5 | B témoin / C* recette |
| 1406 | .catalog-typography-specimen > span, .catalog-live-inline > span, .catalog-tooltip-trigger > span | font: var(--dc-type-content) | A |
| 1418 | .catalog-swatch code | font: var(--dc-type-content) | A |
| 1424 | .catalog-liquid-notice | font: var(--dc-type-content) | A |
| 1425 | .catalog-liquid-notice | line-height: 1.5 | B témoin / C* recette |
| 1437 | .catalog-live-surface span | font: var(--dc-type-content) | A |
| 1444 | .catalog-component-states h5 | font: var(--dc-type-content) | A |
| 1454 | .catalog-state-grid > span | font: var(--dc-type-content) | A |
| 1461 | .catalog-number-dense-states | font: var(--dc-type-content) | A |
| 1478 | .catalog-scroll-specimen > strong, .catalog-scroll-row, .catalog-scroll-horizontal-content | font: var(--dc-type-content) | A |
| 1491 | .catalog-scroll-horizontal-content | white-space: nowrap | B témoin / C* recette |
| 1494 | .catalog-number-dense-states > strong | font: var(--dc-type-content) | A |
| 1521 | .catalog-registry-row h3, .catalog-work-row h3 | font: var(--dc-type-label) | A |
| 1559 | .catalog-dense-data-row > strong, .catalog-dense-data-grid-footer > strong | white-space: nowrap | B témoin / C* recette |
| 1576 | .catalog-dense-stat-icon | font-size: 18px | HORS TEXTE |
| 1577 | .catalog-dense-stat-icon | line-height: 1 | HORS TEXTE |
| 1582 | .catalog-dense-data-links | font: var(--dc-type-content) | A |
| 1583 | .catalog-dense-data-links | line-height: 1.5 | B témoin / C* recette |
| 1620 | .catalog-accent-lab-card strong | font: var(--dc-type-content) | A |
| 1625 | .catalog-accent-lab-card > .dc-frost-colored | font: var(--dc-type-content) | A |
| 1632 | .catalog-accent-lab-card p, .catalog-accent-lab-notice | font: var(--dc-type-content) | A |
| 1633 | .catalog-accent-lab-card p, .catalog-accent-lab-notice | line-height: 1.5 | B témoin / C* recette |
| 1644 | .catalog-accent-lab-notice strong | font: var(--dc-type-content) | A |
| 161 | TS/template | reference: fontFamily: "var(--dc-font-ui)", | A |
| 162 | TS/template | reference: fontSize: specimen.fontSize, | B témoin / C* recette |
| 163 | TS/template | reference: fontWeight: specimen.fontWeight, | B témoin / C* recette |
| 164 | TS/template | reference: lineHeight: specimen.lineHeight, | B témoin / C* recette |

### DofusCompanionUI — src/compositions/denseData.css

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 7 | .dc-dense-data-heading | font: var(--dc-type-label) | A |
| 8 | .dc-dense-data-heading | line-height: 1 | A structure du contrat ; voir wrap |
| 9 | .dc-dense-data-heading | text-transform: none | A structure du contrat ; voir wrap |
| 10 | .dc-dense-data-heading | letter-spacing: normal | A structure du contrat ; voir wrap |
| 16 | .dc-dense-data-label, .dc-dense-data-footer-label | font: var(--dc-type-content) | A |
| 17 | .dc-dense-data-label, .dc-dense-data-footer-label | line-height: 1 | A structure du contrat ; voir wrap |
| 23 | .dc-dense-data-value, .dc-dense-data-budget | font: var(--dc-type-content) | A |
| 24 | .dc-dense-data-value, .dc-dense-data-budget | line-height: 1 | A structure du contrat ; voir wrap |
| 25 | .dc-dense-data-value, .dc-dense-data-budget | font-variant-numeric: tabular-nums | A structure du contrat ; voir wrap |

### DofusCompanionUI — src/compositions/denseStatLine.css

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 45 | .dc-dense-stat-line__icon > .q-icon, .dc-dense-stat-line__icon > .material-icons | font-size: var(--dc-dense-stat-line-icon-track-size) | HORS TEXTE |
| 46 | .dc-dense-stat-line__icon > .q-icon, .dc-dense-stat-line__icon > .material-icons | line-height: 1 | HORS TEXTE |
| 52 | .dc-dense-stat-line__value | white-space: nowrap | A structure du contrat ; voir wrap |
| 58 | .dc-dense-stat-line__label | text-overflow: ellipsis | A structure du contrat ; voir wrap |
| 59 | .dc-dense-stat-line__label | white-space: nowrap | A structure du contrat ; voir wrap |

### DofusCompanionUI — src/compositions/inlineAction.css

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 12 | .dc-inline-action | font: var(--dc-type-content) | A |
| 13 | .dc-inline-action | line-height: var(--dc-type-content-multiline-line-box) | A |
| 14 | .dc-inline-action | font-variant-numeric: tabular-nums | A structure du contrat ; voir wrap |
| 15 | .dc-inline-action | letter-spacing: normal | A structure du contrat ; voir wrap |
| 17 | .dc-inline-action | white-space: normal | A structure du contrat ; voir wrap |
| 18 | .dc-inline-action | overflow-wrap: normal | A structure du contrat ; voir wrap |
| 19 | .dc-inline-action | word-break: normal | A structure du contrat ; voir wrap |

### DofusCompanionUI — src/materials/catalogEdgeBlurScrollLab.css

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 18 | .catalog-edge-blur-scroll-lab__heading h4, .catalog-edge-blur-scroll-lab__case > strong, .catalog-edge-blur-scroll-lab__variant > strong, .catalog-edge-blur-scroll-lab__state > strong | font: var(--dc-type-content) | A |
| 21 | .catalog-edge-blur-scroll-lab__heading p, .catalog-edge-blur-scroll-lab__state | font: var(--dc-type-content) | A |
| 21 | .catalog-edge-blur-scroll-lab__heading p, .catalog-edge-blur-scroll-lab__state | line-height: 1.5 | B témoin / C* recette |
| 31 | .catalog-edge-blur-scroll-lab__v5-heading p | font: var(--dc-type-content) | A |
| 31 | .catalog-edge-blur-scroll-lab__v5-heading p | line-height: 1.5 | B témoin / C* recette |
| 50 | .catalog-edge-blur-scroll-lab__card > strong, .catalog-edge-blur-scroll-lab__v2-card-inner > strong, .catalog-edge-blur-scroll-lab__v3-card-content > strong, .catalog-edge-blur-scroll-lab__v4-card-inner > strong | font: var(--dc-type-content) | A |
| 54 | .catalog-edge-blur-scroll-lab__card > span:not(.catalog-edge-blur-scroll-lab__card-icon), .catalog-edge-blur-scroll-lab__v2-card-inner > span:not(.catalog-edge-blur-scroll-lab__card-icon):not(.catalog-edge-blur-scroll-lab__v2-card-edge), .catalog-edge-blur-scroll-lab__v3-card-content > span:not(.catalog-edge-blur-scroll-lab__card-icon), .catalog-edge-blur-scroll-lab__v4-card-inner > span | font: var(--dc-type-content) | HORS TEXTE |
| 54 | .catalog-edge-blur-scroll-lab__card > span:not(.catalog-edge-blur-scroll-lab__card-icon), .catalog-edge-blur-scroll-lab__v2-card-inner > span:not(.catalog-edge-blur-scroll-lab__card-icon):not(.catalog-edge-blur-scroll-lab__v2-card-edge), .catalog-edge-blur-scroll-lab__v3-card-content > span:not(.catalog-edge-blur-scroll-lab__card-icon), .catalog-edge-blur-scroll-lab__v4-card-inner > span | line-height: 1.5 | HORS TEXTE |
| 55 | .catalog-edge-blur-scroll-lab__card-icon | font: var(--dc-type-content) | HORS TEXTE |
| 55 | .catalog-edge-blur-scroll-lab__card-icon | line-height: 1 | HORS TEXTE |
| 56 | .catalog-edge-blur-scroll-lab__fragment-row | font: var(--dc-type-content) | A |
| 56 | .catalog-edge-blur-scroll-lab__fragment-row | line-height: 1.5 | B témoin / C* recette |
| 57 | .catalog-edge-blur-scroll-lab__fragment-row > .material-icons | font-size: 18px | HORS TEXTE |
| 57 | .catalog-edge-blur-scroll-lab__fragment-row > .material-icons | line-height: 1 | HORS TEXTE |
| 58 | .catalog-edge-blur-scroll-lab__fragment-row--dense > strong | font: var(--dc-type-content) | A |
| 58 | .catalog-edge-blur-scroll-lab__fragment-row--dense > strong | font-variant-numeric: tabular-nums | B témoin / C* recette |

### DofusCompanionUI — src/materials/catalogLiquidOverlay.css

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 2 | .catalog-liquid-scene | font: var(--dc-type-content) | A |
| 3 | .catalog-liquid-scene p | line-height: 1.5 | B témoin / C* recette |

### DofusCompanionUI — src/materials/catalogScrollAreaSpecimens.css

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 2 | .catalog-scroll-cues | font: var(--dc-type-content) | A |
| 3 | .catalog-scroll-cues p | line-height: 1.5 | B témoin / C* recette |
| 4 | .catalog-scroll-cues h4 | font: var(--dc-type-label) | A |
| 10 | .catalog-scroll-cues__large | line-height: 1.5 | B témoin / C* recette |
| 14 | .catalog-scroll-cues__focus-card | font: var(--dc-type-content) | A |
| 14 | .catalog-scroll-cues__focus-card | line-height: 1.5 | B témoin / C* recette |

### DofusCompanionUI — src/materials/frost.css

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 16 | .dc-frost-panel:not(.frost-subpanel) | font-family: var(--dc-font-ui) | A |
| 43 | .dc-frost-tooltip:not(.frost-tooltip) | font: var(--dc-type-content) | A |
| 44 | .dc-frost-tooltip:not(.frost-tooltip) | line-height: var(--dc-type-content-multiline-line-box) | A |
| 63 | .dc-frost-action:not(.frost-action) | font: var(--dc-type-label) | A |
| 101 | .dc-quasar-action-adapter.dc-frost-action:not(.frost-action) .q-icon | font-size: var(--dc-action-icon-size) | HORS TEXTE |
| 102 | .dc-quasar-action-adapter.dc-frost-action:not(.frost-action) .q-icon | line-height: 1 | HORS TEXTE |
| 108 | .dc-frost-action--icon:not(.frost-action) > .material-icons | font-size: var(--dc-action-icon-size) | HORS TEXTE |
| 109 | .dc-frost-action--icon:not(.frost-action) > .material-icons | line-height: 1 | HORS TEXTE |
| 134 | .dc-frost-action--text:not(.frost-action) | font: var(--dc-type-label) | A |
| 135 | .dc-frost-action--text:not(.frost-action) | white-space: nowrap | A structure du contrat ; voir wrap |
| 154 | .dc-frost-colored-action.dc-frost-action--text:not(.frost-action) | font: var(--dc-type-content) | A |
| 156 | .dc-frost-colored-action.dc-frost-action--text:not(.frost-action) | white-space: nowrap | A structure du contrat ; voir wrap |
| 183 | .dc-quasar-action-adapter.dc-frost-action--text:not(.frost-action) .q-btn__content | line-height: 1 | A structure du contrat ; voir wrap |
| 196 | .dc-frost-action--text:not(.frost-action) > .material-icons, .dc-quasar-action-adapter.dc-frost-action--text:not(.frost-action) .q-icon | font-size: var(--dc-action-text-icon-size) | HORS TEXTE |
| 197 | .dc-frost-action--text:not(.frost-action) > .material-icons, .dc-quasar-action-adapter.dc-frost-action--text:not(.frost-action) .q-icon | line-height: 1 | HORS TEXTE |
| 217 | .dc-menu-action | font: var(--dc-type-content) | A |
| 218 | .dc-menu-action | line-height: 1 | A structure du contrat ; voir wrap |
| 220 | .dc-menu-action | white-space: nowrap | A structure du contrat ; voir wrap |
| 233 | .dc-menu-action > .material-icons | font-size: var(--dc-action-icon-size) | HORS TEXTE |
| 234 | .dc-menu-action > .material-icons | line-height: 1 | HORS TEXTE |
| 240 | .dc-menu-action__label | text-overflow: ellipsis | A structure du contrat ; voir wrap |
| 290 | input.dc-frost-field--search | font: var(--dc-type-content) | A |
| 291 | input.dc-frost-field--search | line-height: 1 | A structure du contrat ; voir wrap |
| 317 | input.dc-frost-field--text | font: var(--dc-type-content) | A |
| 318 | input.dc-frost-field--text | line-height: 1 | A structure du contrat ; voir wrap |
| 362 | .dc-segmented-choice__option | font: var(--dc-type-content) | A |
| 363 | .dc-segmented-choice__option | line-height: 1 | A structure du contrat ; voir wrap |
| 399 | .dc-compact-labeled-number__label | font: var(--dc-type-content) | A |
| 400 | .dc-compact-labeled-number__label | line-height: 1 | A structure du contrat ; voir wrap |
| 401 | .dc-compact-labeled-number__label | white-space: nowrap | A structure du contrat ; voir wrap |
| 417 | .dc-compact-labeled-number > input | font: var(--dc-type-content) | A |
| 418 | .dc-compact-labeled-number > input | line-height: 1 | A structure du contrat ; voir wrap |
| 452 | input.dc-frost-field--number-dense | font: var(--dc-type-content) | A |
| 453 | input.dc-frost-field--number-dense | line-height: 1 | A structure du contrat ; voir wrap |
| 500 | .dc-quasar-field-adapter.dc-frost-field--search .q-field__native, .dc-quasar-field-adapter.dc-frost-field--search .q-field__input, .dc-quasar-field-adapter.dc-frost-field--search .q-field__prefix, .dc-quasar-field-adapter.dc-frost-field--search .q-field__suffix | font: var(--dc-type-content) | A |
| 501 | .dc-quasar-field-adapter.dc-frost-field--search .q-field__native, .dc-quasar-field-adapter.dc-frost-field--search .q-field__input, .dc-quasar-field-adapter.dc-frost-field--search .q-field__prefix, .dc-quasar-field-adapter.dc-frost-field--search .q-field__suffix | line-height: 1 | A structure du contrat ; voir wrap |
| 544 | .dc-frost-compact-button:not(.frost-control) | font: var(--dc-type-content) | A |

### DofusCompanionUI — src/tokens/theme.css

| Ligne | Sélecteur / composant | Déclaration / source | Classe de provenance |
|---:|---|---|---|
| 2 | :root | --dc-font-ui: Roboto, -apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif | A |
| 6 | :root | font-variant-numeric: tabular-nums | A |
| 26 | :root | --dc-type-label-size: 14px | A |
| 27 | :root | --dc-type-content-size: 12px | A |
| 31 | :root | --dc-type-label-multiline-line-box: 21px | A |
| 32 | :root | --dc-type-content-multiline-line-box: 18px | A |
| 155 | :root, .dc-geometry-context | --dc-type-label: 800 var(--dc-type-label-size)/1 var(--dc-font-ui) | A |
| 156 | :root, .dc-geometry-context | --dc-type-content: 700 var(--dc-type-content-size)/1 var(--dc-font-ui) | A |
| 173 | :root, :root * | font-variant-numeric: tabular-nums | A |
