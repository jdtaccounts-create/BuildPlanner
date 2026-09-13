# Catalogue items — audit préalable à toute exclusion

Date : 2026-09-13. **AUDIT / HUMAN DECISION REQUIRED — aucune exclusion appliquée.**

## EXECUTIVE_SUMMARY

| Population / classification exclusive | Nombre |
| --- | ---: |
| Catalogue source local | 21 748 |
| Équipements réellement recherchables BuildPlanner | 4 093 |
| KEEP | 3 207 |
| DATA_ISSUE | 200 |
| REVIEW | 680 |
| EXCLUDE_HIGH_CONFIDENCE | 6 |

Les six derniers sont des **candidats documentés**, pas une blacklist. Quatre appartiennent à la cohorte MJ (dont deux par corroboration/inférence), deux sont explicitement décrits comme inutilisables et échangeables contre une version fonctionnelle. Aucun autre signal faible n'a été transformé en exclusion.

Deux découvertes importantes ne justifient surtout pas de supprimer les objets : les bonus de sorts de **95 équipements de classe** ne sont pas projetés, et **87 trophées** ont le critère non supporté `Pk<3`.

Le plus grand ensemble à arbitrer est celui des montures : **267 certificats**, dont **254** ont un homonyme de type monture/familier. Les **508 objets de ces paires** ont des données différentes. L'union des certificats et de leurs contreparties représente **521 items REVIEW**, pas 775.

## SOURCES, LINEAGE ET LIMITES

- BuildPlanner : `D:\GitHub\BuildPlanner`, HEAD `648f9d29938776a2aecc1f7f10000d3b476d904d`.
- DofusCompanionUI : HEAD `6c4c43407af0047df0036c42cd2a9941f646bc47` ; aucun travail UI dans cet audit.
- Working trees locaux B5 / SC2.x / Liquid autoritaires, conservés. Startup exécuté avec succès ; AGENTS, PROJECT_STATE, modèle opératoire, statut frontend et audit spécialisé Search SC2.5 lus.
- Source : `C:\Users\Moufle\AppData\Local\DofusCompanionData\catalog\catalog.json`, **87 508 436 octets**, SHA-256 `2bc456e55b8fa70541f1c1e3a5a478bf59c6bfd39b2d9563a985b3a224f72569`.
- Snapshot local schema 2 / Sync 0.2.0 ; `last_sync=1788122516881`. Pas de Sync, de rafraîchissement réseau ni de réécriture AppData.
- `effects.json`, `characteristics.json`, catalogue de sorts embarqué et code actuel de normalisation Sync relus. Les huit fichiers du répertoire catalogue sont identifiés et hashés dans `source-files.json`.
- `public/data/curated/catalog_overrides.json` existe mais ne contient **aucun override item/set**. Population identique avec/sans projection des overrides.
- Correction Liquid confirmée **humainement** pendant cet audit : « Oui, le comportement est corrigé ». Tauri reste ouvert ; Vite 5175 répond HTTP 200. Aucun contrôle du bureau ni mutation du build utilisateur.

Cet audit certifie les faits **du snapshot**, pas la disponibilité actuelle de chaque objet sur les serveurs du jeu. `KEEP` signifie absence de signal nécessitant une action dans ce périmètre, pas certification de disponibilité live. Les dates/anciens IDs et recettes absentes ne prouvent jamais l'obsolescence. Aucun moteur client de critères supplémentaire n'a été importé.

### Méthode et reproductibilité

Diagnostics dans `D:\Temp\BuildPlanner-catalog-audit-2026-09-13\` :

1. `audit.cjs` importe le **vrai** `createEquipmentSearchIndex` et `itemCompatibleSlots`. Il extrait les helpers purs actuels d'App.vue via l'AST TypeScript et les exécute en mémoire sur le catalogue lu, sans montage d'application, stockage ou chargement de données utilisateur. Le fallback de sorts utilise le même catalogue embarqué, préchargé en mémoire.
2. `details.cjs` calcule les contrôles de références, profils numériques, armes, effets techniques et placeholders source.
3. `classify.cjs` applique les **règles d'audit explicites** relues par le main ; ce script temporaire n'est ni importé ni consommé par le produit.

Commandes depuis la racine BuildPlanner :

```text
node --import tsx D:\Temp\BuildPlanner-catalog-audit-2026-09-13\audit.cjs
node D:\Temp\BuildPlanner-catalog-audit-2026-09-13\details.cjs
node D:\Temp\BuildPlanner-catalog-audit-2026-09-13\classify.cjs
```

L'inventaire couvre les 4 093 IDs exactement une fois. Priorité de classement exclusive : `EXCLUDE_HIGH_CONFIDENCE > REVIEW > DATA_ISSUE > KEEP`. Tous les motifs secondaires restent dans `inventory.json` ; les familles se chevauchent, leurs comptes ne doivent pas être additionnés. Les 886 non-KEEP figurent aussi dans `candidates.csv`.

L'analyse des conditions porte sur leur **couverture syntaxique**, pas sur leur satisfaction dans un build arbitraire. Les opérandes non numériques (`PN~Silaisie`, `PX=A`, tuples `PJ>2,40`) sont conservés. Les descriptions projetées proviennent du code actuel, pas d'une reconstitution manuelle de leur sens. Il ne s'agit pas de 4 093 captures DOM.

## HIGH_CONFIDENCE_EXCLUSION_FAMILIES

| ID | Objet | Preuves locales combinées | Limite / conclusion |
| ---: | --- | --- | --- |
| 6894 | Surpuissant Chacha de Combat (MJ) | Nom MJ ; description « réservé aux Maîtres de jeu » ; critère `PX=3\|PX=5` ; +1 000 Vitalité et +600 aux cinq caractéristiques | Destination MJ explicite ; candidat hors équipement joueur ordinaire |
| 6895 | Petit Chacha de Combat (MJ) | Nom MJ ; description destinée à un Maître de jeu ; même critère ; +300 aux caractéristiques, +2 PA/+1 PM | Même preuve de destination |
| 7913 | Le Diviseur (MJ) | Marqueur MJ, aucun effet/possible_effect, cohorte locale MJ corroborée | **Inférence** de destination administrative ; absence d'effets seule insuffisante |
| 9031 | Annobusé de Maître Jarbo | Même gate rare que les deux familiers MJ ; **10 effets identiques** au 6895 | **Inférence** par double concordance, pas par le seul nom « Maître » |
| 11733 | Ceinture Bine encrassée | Description dit « celle-ci est inutilisable » et indique l'échange ; zéro effet ; version saine 12068, même niveau 183/slot ceinture, 15 effets | Usage d'échange réel à préserver dans le catalogue source, mais version impropre à un build selon son propre texte |
| 13063 | Canne Hassukre Édulcorée | Description dit « est inutilisable » et échange « contre une version fonctionnelle » ; version saine 13245, même niveau 165/slot arme | Les 16 effets présents ne réfutent pas l'inutilisabilité explicitement décrite ; candidat de remplacement, pas suppression de données |

Preuves : JSON pointers `/items/<id>/description`, `/criterions`, `/effects`, `/possible_effects`, `/slot_positions`. Extraits sources aux lignes `catalog.json:2551142` (6894), `2551672` (6895), `2672257` (7913), `2858832` (9031), `259144` (11733), `400094` (13063).

Contre-épreuve MJ : le catalogue complet contient **8 noms `(MJ)`** : ces trois équipements explicitement nommés et cinq objets invisibles timers 30820–30824, déjà non recherchables. L'expression exacte `PX=3|PX=5` concerne seulement 6894, 6895, 9031. La signification détaillée des valeurs PX n'est pas implémentée localement : ne pas prétendre l'avoir décodée.

Si le seuil humain retenu impose la mention explicite « réservé aux MJ » sur chaque objet, 7913 et 9031 doivent rester REVIEW. Cette réserve est visible : ils ne sont pas présentés comme des faits de disponibilité live.

## REVIEW_FAMILIES

| Famille | Taille de la famille | Preuve et décision à prendre |
| --- | ---: | --- |
| Certificats + contreparties montures | 521 IDs distincts | 267 certificats et 254 contreparties homonymes. Choisir la représentation/version de statistiques voulue ; ne pas déduire la bonne version du plus grand ID |
| Variantes homonymes non montures | 20 IDs, 5 groupes | Vulbis, Cacao, Sylvestre, Crocobur, Patte d'Ecaflip : informations/dégâts/conditions/étapes réellement différents |
| Types masqués dans les boutons mais encore recherchables | 41 | 31 Outils, 6 Armes magiques, 4 Pioches ; décider quels usages quête/événement doivent exister dans un outil de build |
| Conditions source non prises en charge, hors trophées cohérents | 75 | 70 REVIEW, 5 déjà candidats HIGH ; noms personnels, événements, alignement probable, restrictions techniques : sémantique non certifiée |
| Sans effet ni ItemSpecialEffect | 33 | 31 REVIEW, 2 HIGH ; inclut mariage, alignement, certificats sauvages et objets dégradés : vide ne signifie pas inutile |
| Effets seulement techniques/titre, hors sorts de classe et dégâts | 41 | Titres, lien personnage, durabilité, acquisition ; usage joueur possible même sans bonus de stat |
| Variantes dégradées/exchange | 7 | 2 HIGH ci-dessus, 5 REVIEW ci-dessous ; aucune règle fondée sur « vieux/abîmé » seul |
| Restriction nominative PN | 5 | 2154,2155,2156,6713,8575 ; aucune preuve que PN équivaut systématiquement à MJ |
| Extrêmes d'arme à contre-vérifier | 3 | 9627 coûte 42 PA ; arcs2341/2361 portent à21/23. Extrêmes observés, pas valeurs déclarées impossibles |
| Déclencheur1175 sans description locale résolue | 9 | Capacité brute présente, aucun ItemSpecialEffect/fallback local exploitable ; ne pas les supprimer pour cela |

Les cinq variantes dégradées restant REVIEW sont **11603 Chapeau Tiche troué**, **11610 Pagniglou défectueux**, **11617 Bottes Hoktone usées**, **11748 Le Thanos rongé**, **11819 Marteau de Percimol ramolli**. Les trois premières mentions de détérioration ne prouvent pas toutes l'inutilisabilité : 11617 partage une description ordinaire avec 11667 ; 11819 est même décrit comme efficace et échangeable chez Latem Sa. Les remplaçants sains de 11603/11610/11748 existent (11706/11686/12057), mais leur exclusion demande un seuil produit distinct de l'inutilisabilité explicite.

Faux positifs exclus : **Cape Reski13197** mentionne Justin Dwa comme créateur, pas une panne ; **Alliance d'Elya Wood6998** est « presque inutilisable par les Iops » dans un texte humoristique ; **Amulette d'Haku12044** parle d'un maître de jeu dans son récit sans être un item administratif.

La cohorte Silaisie2154–2156 possède `PN~Silaisie&BI=1`, deux descriptions de porteur nommé, cinq résistances fixes100 sur l'anneau et +400 Vitalité/+4 PA sur l'amulette niveau1. Elle mérite REVIEW, **pas** une conclusion administrative inventée. Les autres PN sont Lorsotheuses6713 et Le Ramboton8575. Le sceau des Zewouan9396 a `PX=3|PX=5|PX=2` et aucun effet : REVIEW, pas assimilation automatique au gate MJ exact.

## DATA_ISSUES_NOT_EXCLUSIONS

Les **200 DATA_ISSUE finaux** se répartissent sans chevauchement comme suit :

| Famille | Nombre final | Fait / limite |
| --- | ---: | --- |
| Trophées `Pk<3` | 87 | Famille homogène de trophées mineur/normal/majeur, effets de stats cohérents ; critère absent du moteur actuel. Ne pas inventer ici sa règle d'évaluation |
| Équipements de classe, modificateurs de sorts | 95 | 19 panoplies ×5 ; **616 lignes** d'effets281..297, `category=3`, `characteristic=0` ; définitions tooltip masquées, aucun consommateur Search dédié |
| Objets avec stats réelles + titre724 non résolu | 10 | Des amulettes/capes/chapeaux/familier fonctionnels ; garder les statistiques et traiter la projection séparément |
| Références characteristic38 sans autre motif REVIEW | 2 | Flûte de Sarr Ys8627, Bague du hibou9919 ; totalité de la famille=4, les deux autres déjà REVIEW. Effets146/149 à zéro, non-tooltip : pas une preuve de stat perdue |
| Collision sémantique probable de `PO` | 6 | Critère Vampyre `PO!10119` interprété comme portée!=10119 par le moteur actuel ; références croisées source vers la malédiction Goulyfié10119 |

### Bonus de sorts invisibles : preuve indépendante

`src/App.vue:2330` ne conserve dans `itemVisibleEffects` que les caractéristiques positives pertinentes ; `src/App.vue:2663` élimine les définitions sans `show_in_tooltip`. Les modificateurs de classe sont category3/characteristic0 et leurs définitions sont non-tooltip. `itemWeaponEffects` est réservé aux armes (`src/App.vue:2575`), tandis que ces95 objets sont chapeaux/capes/ceintures/bottes/anneaux.

Exemples : Casque Keutumedi8619, Chapeau Leufère8628, Anneau Nos18615, Heaume Erik27551. **76** n'ont ni ligne de stat ni spécial projeté ; les **19 bottes** conservent leur ligne PM, mais pas leurs modificateurs de sorts. `src/domain/build.ts:377` ignore aussi characteristic<=0. Aucune réinterprétation de ces paramètres en stats S1 n'est proposée. Leur nature métier légitime est corroborée par19 panoplies structurées, pas par la seule présence d'un effet.

### PO : couverture syntaxique n'est pas couverture sémantique

IDs **10054,10055,10056,10058,10061,10102**, famille Vampyre. `CONDITION_STATUSES.PO` vaut `range` (`src/App.vue:2716`). Or l'item10119 s'appelle **Goulyfié**, type Malédiction, et son critère contient `POX` suivi précisément de ces six IDs. Cette correspondance fournit une **forte présomption de collision objet/portée**, à vérifier contre le moteur client avant correction. Les six restent comptés dans les451 expressions *syntaxiquement* supportées, pas déclarées sémantiquement correctes.

## KNOWN_CASES — EFFECT724

**317 objets** du catalogue complet portent724 ; **21** passent l'index BuildPlanner. L'effet vaut `category=7`, `characteristic=0`, et son champ `from` porte la valeur du titre ; la définition est `Titre : #3`, tooltip visible.

- **10 boucliers-trophées**, titre seul : 10158,10159,10160,10161,10162,10163,10164,10165,10166,10167. Dark Vlad, Moon, Chêne Mou, Dragon Cochon, Minotoror, Kimbo, Wa Wabbit, Koulosse, Sphincter Cell, Bworker. Récompense/titre plausible, rôle de combat absent : REVIEW, pas HIGH.
- **10 objets à stats non nulles** : 10657 Chercheur d'Ogrines ; 11563 Amulette Ementaire ; 11792 Amulette Ementaire Deluxe ; 11794 Racine Hueuse ; 13095 Bandeau Rokwa ; 13135 Casque de Metag Robill ; 13170 Amulette de Pwâk ; 13194 Chapeau Potin ; 13197 Cape Reski ; 14810 Insigne de Keukeuf. DATA_ISSUE. Plusieurs ont une recette, et les deux Ementaire un lien de quête observable.
- **13424 Troma du Vieux John** : titre98, characteristic38=0,812,981 et critère événementiel ; REVIEW. Ne pas le compter comme un onzième objet à statistiques substantielles.

Cause locale : Sync conserve `ItemEffect.category` (`DofusCompanionSync/src/main.rs:909`) mais omet `category` dans `EffectDefinition` (`:1129`). La garde `definition?.category===7` dans `App.vue:2669` ne peut donc pas éliminer ces lignes. `specialEffectDescription` remplace #1/#2, pas #3. Cela explique la projection brute **sans démontrer que les objets doivent disparaître**. Aucun titre, effet ou donnée modifié.

## CONDITION_TOKEN_MAP

| Couverture de l'expression | Source brute | Après projection `itemConditions` |
| --- | ---: | ---: |
| Aucune expression | 3 480 | 3 491 |
| Tous les critères syntaxiquement supportés | 451 | 451 |
| Aucun critère supporté | 160 | 149 |
| Partielle | 2 | 2 |

Les **11 expressions supplémentaires disparues** sont des Q retirés par la projection déjà existante, non de nouveaux succès : IDs8513,19415,19482,22027,23501,23522,25235,29110,29133,29134,29135. Les deux partielles sont L'Ami Léhunui2367 (`CW>49&Ps=1`) et Ramoume l'Eternelle2368 (`CW>49&Ps=2`). SC2.5 masque volontairement unknown-only dans le compact ; cela ne les valide pas.

Compte ci-dessous : **nombre d'items dont l'expression brute contient le token**, dédupliqué par item/token. Tokens sensibles à la casse, groupes chevauchants. Le détail complet, opérandes exacts et tous les IDs sont dans `condition-tokens.json`.

| Token(s) | Items | Support local / exemples |
| --- | ---: | --- |
| PL | 264 | Niveau ; dont certificats PL>59 |
| CS / CI / CA / CC | 65 / 59 / 52 / 49 | Force / Intelligence / Agilité / Chance |
| CP / CM / CV / CW | 46 / 40 / 7 / 4 | PA / PM / Vitalité / Sagesse |
| PO | 6 | Syntaxe reconnue, sémantique suspecte Vampyre décrite ci-dessus |
| Pk | 87 | Non supporté ; trophées Obstructeur, etc., tous Pk<3 |
| BI | 14 | Non supporté ; Silaisie, Couteaux sacrés, objets dégradés ; ne pas lui attribuer une seule signification |
| Qa | 14 | Quêtes selon le commentaire du moteur ; Langue de Feu, Crocobur ; retrait Q non exhaustif selon parenthèses |
| Ps | 10 | Non supporté ; Cape du Justicier/Mori Arty, L'Ami Léhunui |
| Qo | 8 | Quêtes selon le code ; Langue de Feu, Gants de Zrid |
| OS | 8 | Non supporté ; famille Ankarton, OS=505 |
| Sc | 7 | Non supporté ; Kamapêche, Banana Cape, Boufbamu, Troma, Casquête |
| PS | 6 | Non supporté ; Chapeau du Marié/Mariée, Yingnitié ; distinct de Ps |
| PX | 6 | Inclut les trois gates MJ exacts, Zewouan et deux PX=A ; opérandes non numériques conservés |
| PN | 5 | Silaisie2154–2156, Lorsotheuses6713, Ramboton8575 ; `~` et noms propres conservés |
| Qf | 5 | Amourlettes, Nécronyx, objets d'entraînement |
| PG | 4 | L'Enutrofion, Anneau du Mineur Gogorifiant, Yingnitié/Yanguru ; sens client non implémenté |
| PJ | 4 | Sacs de récolte ; tuples d'opérandes intacts, pas seulement le premier nombre |
| Pm | 4 | Langue de Feu/Réanimée, Boufballe, Balai rudimentaire ; valeurs techniques conservées |
| Pa | 3 | Justicier/Mori Arty/Médaille Oly ; non supporté |
| PZ | 3 | Crocobur20210/20213, Boufballe25952 ; pas Crocobur20353 |
| PE | 2 | Dragouf12541, Kroliméa13230 |
| SG / Sd | 2 / 2 | Troma/Casquête ; conserver les opérandes08/03 et les branches PX=A |
| PK | 1 | Bouclier Fi'Squale18691, PK>49999 ; distinct de Pk |
| Pn | 1 | Boufballe ; distinct de PN |

Toutes les feuilles de critères du périmètre sont inventoriées ; zéro feuille non couverte par le diagnostic lexical. Cela n'ajoute aucune prise en charge au moteur produit.

## DUPLICATES

**260 groupes de noms normalisés**, dont254 paires montures et6 groupes hors montures. **25 groupes /68 items** ont une signature identique sur type/niveau/set/conditions brutes/weapon/effets/specials, mais pas nécessairement nom/description/usage. Aucun groupe n'autorise automatiquement un dédoublonnage.

| Groupe | IDs / volume | Différence probante |
| --- | --- | --- |
| Dragodindes | 68 paires ; 72 certificats au total | Exemple7808 : 0–300 Vitalité/0–100 Agilité ; 33020 :400/120. Types, effet de monture et métriques différents |
| Muldos | 66 paires ; 71 certificats au total | 120 nouveaux objets Muldo ;54 sans certificat homonyme dans ce corpus |
| Volkornes | 120 paires ;124 certificats au total | Certificats sauvages en plus ; objets de monture accompagnés d'effets3829..3836 |
| Nomoon | 272 Arc /6716 Familier | Homonymie entre types, pas doublon ; KEEP pour ce signal |
| Patte d'Ecaflip | 8941,8956–8965 | 11 paliers de dégâts, autres stats proches ; pas copies identiques à supprimer |
| Crocobur | 20210,20213,20353 | Deux étapes niveau100 à critères de quête et lien ; version légendaire200 avec dégâts/stats/special |
| Dofus Vulbis | 6980,21186 | Niveau180 avec PM/spécial vs niveau100/lien, descriptions différentes |
| Dofus Cacao | 20833,20987 | Même résistance10 mais effet981 vs984, descriptions différentes |
| Dofus Sylvestre | 29134,29136 | Étape à Qa/lien vs objet avec portée2 et spécial |

Les **254 paires de montures ont toutes des signatures de caractéristiques différentes**, pas seulement des flags techniques. Les deux versions doivent rester distinguées dans la décision. Les54 nouveaux Muldos sans homonyme ne sont pas pénalisés par association.

Exemples de faux doublons statistiques : Nomoon/Pykur/Snouffle et autres familiers de prospection ; Bracelet Ming/Minotoboule ; Alliance et DiviseurMJ sans effet. Une signature statistique seule n'est jamais un identifiant d'objet.

## PLACEHOLDERS

- **128 familles de templates de définitions**, utilisées par4032 items : #1, #2, #3 et macros de pluriel/plage `{{~ps}}`, `{{~1~2 à }}`, etc. Les templates ne sont pas tous rendus et ne sont pas tous des défauts.
- **Un seul texte technique brut encore projeté dans le compact** : `Titre : #3`, **21 items**. Aucun autre #1/#2/#4+ ni markup non résolu détecté dans les champs textuels visibles projetés.
- **616 lignes de modificateurs de sorts** : templates avec #1/#3 conservés en source/dictionnaire mais **absents de l'affichage**, pas « résolus ». Famille DATA_ISSUE95 décrite plus haut.
- **Deux items avec markup dans leurs propres champs source**, tous deux déjà normalisés par `projectItemDescription` : Dofusteuse958 (quatre `<sprite name="eau/terre/air/feu">`, devenant Eau/Terre/Air/Feu), Dofus Tacheté7112 (références23408 Dorigami et23237 Domakuro). Aucun incident de résolution. SC2.5 affiche les vrais noms de special ; descriptions complètes restent conservées.
- Templates812 `#2 / #3`, modificateurs de classe, noms de sorts/valeurs de paramètres : inventorier leur rôle, **ne pas faire de stripping**. 812 est explicitement caché par le produit.
- Zéro nom d'item vide ; zéro placeholder #n dans les noms/critères/description ordinaire des searchable. Aucun nouveau défaut d'asset :4093/4093 fichiers images présents (existence/taille, pas certification visuelle pixel par pixel).

Les exports `placeholder-groups.json` (visible), `supplementary.json.definitionPlaceholderFamilies` (templates), `inventory.json.sourcePlaceholders` (champs source) distinguent ces trois couches.

## TYPE_SLOT_ANOMALIES

L'index réel est `createEquipmentSearchIndex` (`src/domain/build.ts:284`), consommé dans `src/App.vue:598`. Il filtre `isBuildEquipment` et les slots acceptés (`build.ts:157`, `:171`, `:260`). Le helper générique category0/5 ne représente pas la Search BuildPlanner.

| Catégorie source | Total | Searchable |
| --- | ---: | ---: |
| 0 | 4 356 | 4 093 |
| 1 /2 /3 /4 | 3 278 /3 639 /3 901 /4 154 | 0 |
| 5 | 2 420 | 0 |

Les263 objets category0 hors index (Percepteurs/Compagnons) et2420 category5 cosmétiques sont déjà exclus par la compatibilité locale. Les considérer comme4093 items à retirer serait un faux diagnostic.

**4093/4093 ont une destination technique acceptée** ; aucune panoplie référencée absente, aucun membre incohérent dans sa panoplie ; niveaux1..200. Cette destination est une conséquence du filtre d'index, **pas une preuve de pertinence produit**. Les mêmes positions de supertype sont attribuées à une arme normale et à un outil de quête.

`HIDDEN_ITEM_SEARCH_TYPE_NAMES` (`App.vue:247`) intervient pour fabriquer les boutons de filtre (`:610`), pas pour retirer les résultats (`:700`, `:2068`). Les41 passent réellement :

- Pioches4 :1439 Mauvaise Pioche,14146 Pioche Vibrante,16541 Pioche Réquisitionnée,26198 Pioche à usage unique.
- Armes magiques6 :21506–21510 Peluche-boule,25952 Boufballe.
- Outils31 :489,1505,6661,6856,10829,12512,15282,15422,15505,15860,15886,16343,16953,18279,18290,18350,18375,19415,19676,21878,22163,23578,25245,25248,26058,26085,26099,26131,27645,29024,30832. Exemples Kamapêche, Électrofoudre, Gants de Zrid, Balai rudimentaire.

Source de cette classification : Sync `normalize_item` (`DofusCompanionSync/src/main.rs:927`) reprend supertype, catégorie et positions ; aucun filtre de disponibilité utilisateur normal dans cette normalisation.

## WEAPON_SANITY

**769** objets `raw_type=Arme`, **769** objets `weapon!=null`, **769** position1 : aucune discordance. Pas de champ numérique manquant, de portée min>max, de coût/portée/nombre de lancers négatif ni de probabilité critique hors0..100. Pas de borne de jeu inventée.

| Champ | Min–max | Zéros | Commentaire |
| --- | --- | ---: | --- |
| ap_cost | 0–42 | 2 | Couteaux sacrés15660 et Boufballe25952 ;42=Bâton de l'apprenti pélerin9627 |
| min_range /max_range | 0–20 /0–23 | 1 /1 | Zéro=Boufballe ; arcs2341/2361 extrêmes à examiner |
| critical_hit_probability | 0–100 | 36 | 100=Ciseaux du Destin20354, aucune exclusion pour ce seul extrême |
| critical_hit_bonus | 0–30 | 40 | Zéro peut être normal sans critique |
| max_cast_per_turn | 0–3 | 3 | Boufballe, Balai rudimentaire27645, Bounihimée30828 ; sens de0 non décrété impossible |

Cast ligne :270 true/499 false ; diagonale77/692 ; ligne de vue769 true ; deux mains1/768 (Balai rudimentaire). `raw_zone` : P479, T1,10,1=94, X1,0,10,1=99, V1,10,2=61, U1,10,1=16, L3,10,3=20. Ces familles proviennent du type source (`main.rs:992`), pas d'une validation manuelle de chaque mécanique.

Les trous éventuels dans la source amont ne sont pas prouvables à partir des0/false déjà produits par les valeurs par défaut Sync. Pas de conclusion « impossible » pour un coût0, un cast0 ou un maximum élevé seul. Les extrêmes par caractéristique sont exportés dans `supplementary.json.extrema`, avec témoins positifs et négatifs ; aucun mélange de signes impossible détecté dans les bornes non nulles.

## SPECIAL_EFFECTS / SPELL LINKS

**75 items /75 ItemSpecialEffect** ; tous ont un `spell_id>0`, un nom et une description non vides, et une référence dans le catalogue embarqué. Zéro `spell_id=-1`, zéro multiple sur ce snapshot, zéro référence manquante **parmi les75**. SC2.5 garde nom et description séparés ;724 n'est pas reclassé ItemSpecialEffect.

Ne pas confondre avec **9 autres objets à déclencheur1175 sans description résolue** :18853→8862 ;21506→14812 ;21507→14813 ;21508→14814 ;21509→14815 ;21510→14816 ;29133→28355 ;29135→28364 ;30356→30679. Ils n'ont pas de `special_effects` et ne sont pas trouvés dans le fallback `triggeredSpells` embarqué. Exemples Épée Langue de Feu, Peluche-boule, Ménologium béni, Dofus Verdoyant, Jyfus. REVIEW, pas affirmation que le sort n'existe pas dans le jeu.

Sync extrait les liens depuis `possibleEffects.baseEffectId=428`/diceNum (`main.rs:762`), puis ne crée une description que si elle est récupérée ; App cherche1175/diceNum (`App.vue:2623`), puis charge le catalogue embarqué (`src/data/spellCatalog.ts:3`). Aucun chargement réseau ni régénération tenté pour combler ces9 cas. Les `possible_effects.spellId=-1` ordinaires ne sont pas un ItemSpecialEffect invalide : l'ID référencé ici est diceNum.

## ENCYCLOPEDIA_FLAG_CORRELATION

**21 748 false /0 true /0 null**, dont4093 false dans Search. Même résultat dans les31 types recherchables, toutes les catégories et chacune des quatre classifications finales.

| Classe | false | true/null |
| --- | ---: | ---: |
| KEEP | 3 207 | 0 |
| DATA_ISSUE | 200 | 0 |
| REVIEW | 680 | 0 |
| EXCLUDE_HIGH_CONFIDENCE | 6 | 0 |

`main.rs:973` lit `type.inEncyclopedia` avec défautfalse. Ce champ concerne le **type**, pas une preuve individuelle d'accessibilité actuelle ; le snapshot ne permet pas de distinguer valeur amontfalse et propriété absente. **Aucune capacité discriminante** ici. Un filtrefalse ferait disparaître tout le catalogue BuildPlanner.

Autres signaux non exclusifs :941 items sans recette,101 utilisés par au moins une quête,9 récompensés par au moins une quête. Les listes de quête ne prouvent pas l'exhaustivité de tous les modes d'obtention. Recettes et liens de quête sont disponibles individuellement dans l'inventaire.

## RECOMMENDED_NEXT_DECISIONS

1. Trancher les **6 candidats fortement étayés** : cohorteMJ4 (inférences7913/9031 explicites), versions déclarées inutilisables11733/13063. Une éventuelle exclusion devra être locale à l'offre BuildPlanner, pas supprimer le catalogue commun ni les objets déjà sauvegardés.
2. Trancher la **représentation des montures** et les versions/statistiques à proposer :521 IDs dans cette file,254 paires non équivalentes. Audit ciblé complémentaire si la version actuelle du jeu doit devenir le critère d'autorité.
3. Définir le sort des **objets de quête, échange, RP et types spéciaux** :41 types masqués encore proposés, variantes PN, titres-trophées et objets dégradés ambigus. Ne pas créer une blacklist par token de condition.
4. Séparer les futures corrections de projection :95 équipements de classe,87 trophées Pk, titres724, collisionPO et9 liens de sorts non résolus. Aucune correction entreprise dans cet audit.

## VALIDATION / PRÉSERVATION

- `npm run agent:startup` : PASS.
- Diagnostics déterministes : populations4093, IDs uniques, classifications exclusives total4093, listes de familles et liens vérifiés. Contrôles effectués sans charger la bibliothèque utilisateur.
- `git diff --check` : PASS ; aucune suite frontend relancée, aucun produit/test modifié par cette passe.
- Staging vide dans les deux repos ; HEAD inchangés ; aucun commit/push.
- Contrôle SHA-256 : **32 chemins locaux BuildPlanner préexistants** et **33 chemins UI préexistants** conservés byte-identical ; un seul nouveau rapport repo, celui-ci, non suivi. Données communes inchangées.
- Roadmap SHA-256 conservé : `49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
- Tauri laissé ouvert, aucune modification du runtime ; correction Liquid confirmée humainement.

### Délégation et intégration

| Agent / modèle | Scope effectif utile | Contrôle du main |
| --- | --- | --- |
| catalog_inventory — Luna/high | Contre-inventaire des95 équipements de classe,19 panoplies,absence de consommateur de leurs bonus | Recalcul des95/616 lignes, lecture des filtres/projection et des témoins source |
| catalog_semantic_review — Terra/high | Source Sync/index, 724, cohorteMJ, objets défectueux et contre-exemples | Lecture des champs/définitions, rectification10+10+1 de724 ; choix conservateur HIGH uniquement pour2 défectueux explicitement inutilisables |

Deux branches READ-ONLY, pas de récursion, pas de Fast, pas de mutation Git. Le main a réalisé le profilage des4093, relu les preuves critiques, limité les faux positifs et produit le classement final.

### Exports temporaires

Répertoire : `D:\Temp\BuildPlanner-catalog-audit-2026-09-13\`.

- `inventory.json` : 4093 objets, champs/conditions/effets/projections, classification et tous les motifs.
- `candidates.csv` : 886 non-KEEP, pas une liste à supprimer.
- `families.json`, `classification-summary.json` : groupes, IDs, chevauchements et comptes exclusifs.
- `duplicate-groups.json` :260 groupes de noms et25 équivalences de signatures.
- `condition-tokens.json` : expressions brutes et projetées,31 tokens, opérandes conservés.
- `placeholder-groups.json` : textes techniques projetés ; `supplementary.json` : templates source, armes, références, extrêmes et cas spéciaux.
- `profile.json`, `source-files.json` : provenance, populations, SHA-256 des sources.
- `audit.cjs`, `details.cjs`, `classify.cjs` : diagnostics reproductibles, non intégrés au produit.

**STOP — aucune exclusion ni correction produit avant décision humaine.**
