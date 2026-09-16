# Catalogue items — audit préalable à toute exclusion

Date : 2026-09-13. **État historique de l'audit : HUMAN DECISION REQUIRED — aucune exclusion appliquée pendant cet audit.**

La décision humaine ultérieure et son implémentation locale sont consignées
séparément dans [OFFER_DECISION_2026_09_13](#offer_decision_2026_09_13).
Les populations, classifications et recommandations de l'audit ci-dessous
décrivent son état initial ; elles ne sont pas réécrites rétroactivement.

État actif : [clôture technique, 16 septembre2026](#catalog_technical_closure_2026_09_16),
après l'exclusion finale7913. **3759 KEEP /334 exclus source-only /0 UNRESOLVED** ;
**CATALOG_AUDIT_RESOLUTION = 4093 / 4093**. Les tableaux des passes précédentes
ci-dessous sont historiques et ne constituent pas les comptes actifs.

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
- Source : `%LOCALAPPDATA%\DofusCompanionData\catalog\catalog.json`, **87 508 436 octets**, SHA-256 `2bc456e55b8fa70541f1c1e3a5a478bf59c6bfd39b2d9563a985b3a224f72569`.
- Snapshot local schema 2 / Sync 0.2.0 ; `last_sync=1788122516881`. Pas de Sync, de rafraîchissement réseau ni de réécriture AppData.
- `effects.json`, `characteristics.json`, catalogue de sorts embarqué et code actuel de normalisation Sync relus. Les huit fichiers du répertoire catalogue ont été identifiés et hashés lors de l'audit.
- `public/data/curated/catalog_overrides.json` existe mais ne contient **aucun override item/set**. Population identique avec/sans projection des overrides.
- Correction Liquid confirmée **humainement** pendant cet audit : « Oui, le comportement est corrigé ». Tauri reste ouvert ; Vite 5175 répond HTTP 200. Aucun contrôle du bureau ni mutation du build utilisateur.

Cet audit certifie les faits **du snapshot**, pas la disponibilité actuelle de chaque objet sur les serveurs du jeu. `KEEP` signifie absence de signal nécessitant une action dans ce périmètre, pas certification de disponibilité live. Les dates/anciens IDs et recettes absentes ne prouvent jamais l'obsolescence. Aucun moteur client de critères supplémentaire n'a été importé.

### Méthode et reproductibilité

Méthode employée lors de l’audit initial (sans dépendance durable aux diagnostics ponctuels) :

1. Import du **vrai** `createEquipmentSearchIndex` et de `itemCompatibleSlots`. Les helpers purs d'App.vue ont été extraits via l'AST TypeScript et exécutés en mémoire sur le catalogue lu, sans montage d'application, stockage ou chargement de données utilisateur. Le fallback de sorts utilisait le même catalogue embarqué, préchargé en mémoire.
2. Contrôle des références, profils numériques, armes, effets techniques et placeholders source.
3. Application des **règles d'audit explicites** relues par le main ; aucun diagnostic importé ou consommé par le produit.

L'inventaire couvre les 4 093 IDs exactement une fois. Priorité de classement exclusive : `EXCLUDE_HIGH_CONFIDENCE > REVIEW > DATA_ISSUE > KEEP`. Les familles de motifs secondaires se chevauchent ; leurs comptes ne doivent pas être additionnés. Les 886 non-KEEP ne constituent pas une liste à supprimer.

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

**Actualisation du14 septembre : ce paragraphe et les comptes ci-dessus sont
historiques.** La mauvaise interprétation est corrigée sous décision humaine :
les six objets sont KEEP et sortent du DATA_ISSUE actif de mapping. Le critère
de possession reste explicitement non évaluable, sans inventaire réel.
Voir [la correction bornée PO](#vampyre_po_unsupported_2026_09_14).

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

L'analyse distingue ces trois couches : texte visible, templates de définition et champs source.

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

Les résultats utiles de ces exports ont été transcrits dans les tableaux de cet audit.
Les diagnostics ponctuels ne constituent pas une dépendance de cet audit canonique.

**STOP — aucune exclusion ni correction produit avant décision humaine.**

## OFFER_DECISION_2026_09_13

### Décision humaine ultérieure — offre BuildPlanner uniquement

Mandat distinct, après l'audit et la phase KEEP. Baseline BuildPlanner :
`48deae85f88442879cb5e00019ac9eaf662e5128` ; UI consommée et inchangée :
`806d41b738002a1e550ed772d6f6cf64b315bac3`. Snapshot identique à l'audit :
SHA-256 `2bc456e55b8fa70541f1c1e3a5a478bf59c6bfd39b2d9563a985b3a224f72569`,
schema2 / Sync0.2.0 / last_sync1788122516881.

| Famille | KEEP dans l'offre | EXCLUDE_FROM_OFFER — décision humaine |
| --- | --- | --- |
| Crocobur | 20353, équipement avec dégâts/stats/spécial | 20210,20213, étapes de quête |
| Dofus Vulbis | 6980, version PM/passif | 21186, étape de quête |
| Dofus Sylvestre | 29136, version portée/spécial | 29134, étape de quête |
| Dofus Cacao | 20987, Bénédiction chocolatée | 20833, version sans cet effet spécial |

Ces cinq IDs sont décidés explicitement par l'humain, **pas déduits des noms,
de l'ancienneté, de conditions ou d'une classification d'audit automatique**.
Les six candidats historiques HIGH ne sont ni traités ni ajoutés à cette liste.

### Patte d'Ecaflip — 11 noms identiques, 12 objets dans la famille humaine

Conservation vérifiée des11 IDs **8941,8956,8957,8958,8959,8960,8961,8962,8963,8964,8965**,
strictement nommés `Patte d'Ecaflip`, avec onze plages distinctes de dégâts neutres
2–21 à22–41, par pas de2. La douzième est **8966 — `Patte d'Ecaflip Parfaite`**
(majuscule P dans le nom source), déjà recherchable avant cette passe.

Source `/items/8966` : Épée niveau100, slot arme1, critère `CS>140`, dégâts neutres
31–50 (effect100), Vitalité31–60, Force41–70, Sagesse21–40 ; coût6PA,
portée1, critique30%/+10, un lancer/tour. Sa description identifie explicitement
la « plus pure version » de la Patte. **12/12 présentes après filtrage**, données
et plages inchangées ; aucun autre nom de cette famille trouvé dans le snapshot.

### Mécanisme local et compatibilité

- `src/data/curated.ts` ne sait appliquer que des `Partial<CatalogItem>` et
  `Partial<ItemSet>` ; aucun contrat d'exclusion d'offre. Le JSON curaté reste
  vide et inchangé, sans détourner les champs de catégorie/positions/nom.
- `src/domain/build.ts` possède une liste privée explicite de cinq IDs,
  consommée **uniquement par `createEquipmentSearchIndex`**, après la
  compatibilité existante. Pas d'infrastructure supplémentaire ni condition UI.
- `App.vue` dérive la recherche globale, par slot et les tags de cet index ;
  la branche tags seuls ne réintroduit pas d'ID, son ensemble provenant de l'offre.
  Les cinq objets n'appartiennent à aucune panoplie dans ce snapshot.
- `isBuildEquipment`, `itemCompatibleSlots`, `resolveEquipmentSlot`,
  normalisation, catalogue et persistance restent inchangés. Les slots actifs
  (`slotItems`) et la bibliothèque (`savedBuildSlotItem`) lisent toujours
  `data.items[id]`, pas l'index filtré. Une ancienne référence conserve donc
  son objet, son nom, ses effets et son image ; aucune migration de build.
- `tests/equipment-offer.test.ts` verrouille les quatre arbitrages, les12 Pattes,
  le delta exact de cinq IDs sans déduplication implicite, l'absence de mutation
  et les round trips bibliothèque/BP1 avec stockage mémoire injecté.

### Preuves et validation de l'implémentation locale

- Contrôle par le vrai index et le chargeur d'overrides (réponse locale injectée), snapshots
  avant/après, aucun appel réseau/Sync ni chargement de bibliothèque utilisateur.
- **4093 → 4088**, IDs uniques ; différence exacte
  **{20210,20213,20833,21186,29134}** ; ajouts0, autre disparition0.
  Catalogue intégral : **21748 entrées**, inchangé. Aucun item source supprimé.
- Fixtures avec les cinq objets réels : bibliothèque/draft normalisés, slots et
  lookup d'affichage toujours résolus ; tests portables avec stockage mémoire
  et BP1. Pas de contrôle du bureau ni de certification visuelle revendiquée.
- Ciblés `equipment-offer.test.ts` + `build.test.ts` : **32/32**, dont7 nouveaux.
  `npm test` : **262/262**. `npm run build` : PASS, typecheck compris ;
  avertissements de bundling imports mixtes/chunks>500kB, sans échec.
  `npm run governance:check` et `git diff --check` : PASS.
  Aucun changement de rendu/CSS/contrat UI : pas de nouvelle QA frontend
  mécanique ni de recalcul de baseline/fingerprint pour cette logique d'offre.
- Intégrité : **21892 fichiers de données communes** comparés par SHA-256,
  taille/mtime ; UI137 fichiers et roadmap byte-identical. Aucun Sync.
- Cette passe est locale et non commitée. Search reste **NON COVERED** ;
  **DOCUMENTATION_DRIFT_PENDING OUI** maintenu, roadmap hors ownership.

**STOP : attendre le retour humain.** Aucun autre sujet démarré ; 724,
équipements de classe, trophées, Vampyre et les files restantes précédemment
désignées «672» restent différés. Les comptes historiques d'audit ne deviennent
pas une liste de suppressions. Aucune autorisation staging/commit/push acquise.

## CLASS_ITEMS_PROJECTION_2026_09_13

Actualisation séparée de l'audit initial et de la décision d'offre : le mandat
humain suivant a autorisé la résolution des seuls équipements de classe.
Les **95 équipements / 19 panoplies / 616 effets** ont maintenant une projection
descriptive dédiée, sans conversion S1 ni application au moteur de combat.
Leurs 12 effectIds présents, paramètres bruts et 616 noms de sorts sont résolus
avec les sources locales ; aucune ambiguïté bloquante dans le snapshot.

La famille n'est donc plus une perte de projection active après cette correction
locale. Les **200 DATA_ISSUE** et les autres comptes ci-dessus restent les résultats
historiques de l'audit, pas une nouvelle classification silencieusement recalculée.
Voir [l'audit sémantique et ses preuves](CLASS_ITEM_SPELL_MODIFIERS_2026-09-13.md).

Tests ciblés 43/43, suite 269/269, build/typecheck et validateurs PASS ;
legacy697/dynamic29 inchangés. QA Search isolée : 95 cartes × 6 états,
616 textes par état, zéro débordement horizontal et zéro nouvelle fraction.
Les cinq exclusions déjà validées et les douze Pattes restent intactes ;
aucune autre exclusion, correction de données, UI ou AppData.

**NEXT : attendre le retour humain sur cette projection.** Les trophées,724,
Vampyre et toutes les autres files restent différés ; Search NON COVERED,
roadmap préservée et DOCUMENTATION_DRIFT_PENDING OUI. Aucun staging/commit/push.

## PK_TROPHIES_CONDITIONS_2026_09_14

### Périmètre et décision acquise

Mandat borné : les **87 trophées sont KEEP par décision humaine**. Leur présence
n'est pas remise en question ; seule la condition non supportée est corrigée.
Snapshot actuel : **21776 items**, schema2 / Sync0.2.0,
`last_sync=1789385739003`, SHA-256
`61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`.
Les87 occurrences `Pk` du catalogue sont exactement `Pk<3`, toutes Trophée,
sans panoplie propre (`item_set_id=-1`). Leur ensemble d'IDs est identique à
l'inventaire du13 septembre ; liste exacte figée dans
`tests/search-compact-card.test.ts` (`PK_TROPHY_IDS`). Offre actuelle4088.

### Gate sémantique : OUI

Le corpus et Sync locaux ne contiennent pas la définition calculatoire de `Pk`.
La preuve complémentaire est le code public décompilé du client, dépôt
HadesFR/DofusInvoker, révision figée
`f224f6f0b3b9db8a554917b326d1d2bedaf3a795` :

- [ItemCriterionFactory](https://github.com/HadesFR/DofusInvoker/blob/f224f6f0b3b9db8a554917b326d1d2bedaf3a795/com/ankamagames/dofus/datacenter/items/criterion/ItemCriterionFactory.as) :
  `Pk` construit `BonusSetItemCriterion`, alors que `PK` construit le critère
  de Kamas. La casse est donc sémantique, jamais normalisée en majuscules.
- [BonusSetItemCriterion](https://github.com/HadesFR/DofusInvoker/blob/f224f6f0b3b9db8a554917b326d1d2bedaf3a795/com/ankamagames/dofus/datacenter/items/criterion/BonusSetItemCriterion.as),
  lignes35–69 : lit la vue `equipment`, regroupe les `itemSetId>0`, ignore la
  première pièce, compte1 à la seconde puis incrémente, et somme les compteurs
  positifs de **toutes** les panoplies. Le texte utilise `ui.criterion.setBonus`.
- [EquipmentView](https://github.com/HadesFR/DofusInvoker/blob/f224f6f0b3b9db8a554917b326d1d2bedaf3a795/com/ankamagames/dofus/logic/game/common/misc/inventoryView/EquipmentView.as) :
  vue des positions d'équipement, pas inventaire du sac.
- [ItemCriterionOperator](https://github.com/HadesFR/DofusInvoker/blob/f224f6f0b3b9db8a554917b326d1d2bedaf3a795/com/ankamagames/dofus/datacenter/items/criterion/ItemCriterionOperator.as) :
  comparaison `<` stricte de la valeur obtenue avec le seuil source.

Le même calcul a été relu dans le miroir scalexm/DofusInvoker ; ce n'est pas
une seconde autorité indépendante. Cette preuve technique externe ne remplace
aucune donnée locale et ne prétend pas certifier un serveur live actuel.

**PK_SEMANTIC_MAPPING_COMPLETE = OUI.**

```text
Pk = somme, par panoplie, de max(nombre de pièces équipées - 1, 0)
Pk<3 = cette somme est strictement inférieure à 3 (donc au plus 2)
```

Ce n'est ni le maximum de pièces d'une panoplie, ni le nombre de panoplies
actives, ni le nombre de lignes d'effets de bonus. Aucun `-1` n'est appliqué
au seuil. « Bonus de panoplie » nomme cette quantité métier ; ce libellé n'est
pas présenté comme une traduction française extraite d'un dictionnaire client.

| Pièces équipées par panoplie | Pk | `Pk<3` |
| --- | ---: | --- |
| Aucune /1 | 0 | satisfait |
| 2 | 1 | satisfait |
| 3 | 2 | satisfait |
| 4 | 3 | échoue |
| 5 | 4 | échoue |
| 2+2 | 2 | satisfait |
| 3+2 | 3 | échoue |
| 2+2+2 | 3 | échoue |
| 1+1+1+1 | 0 | satisfait |

Les objets sans panoplie, dont les trophées eux-mêmes, n'ajoutent rien.

### Implémentation locale et présentation

- `src/domain/build.ts` : `equippedSetBonusCount` compte les appartenances
  des items équipés, sans dépendre des lignes d'effets ou de `itemSets.effects`.
- `src/App.vue` : ajout de `Pk` au moteur existant, `setBonusCount` dans son
  contexte et reconnaissance sensible à la casse. Le parseur conserve les
  opérateurs et valeurs source, les autres codes et la logique à trois états.
  Le chemin Search utilise toujours `itemPreviewConditionContext` : build
  résultant après équipement/remplacement, pas le build avant équipement.
  Les libellés des caractéristiques restent délégués au registre canonique ;
  « Bonus de panoplie » est un critère distinct, pas une caractéristique S1.
- `src/compositions/searchRichChoice.ts` reconnaît désormais ce code connu.
- Aucun composant, template, CSS, token ou asset ajouté. SC2.5 : succès sans
  bloc Conditions ; échec avec le seul `error_outline` Danger existant et
  `aria-label="Conditions non respectées : Bonus de panoplie"`. Pas d'icône
  spécifique inventée, pas de présentation permanente. Déduplication,
  séparateurs, succès OU et inconnus sont inchangés.

**Statut actuel de cette famille : KEEP ; DATA_ISSUE de parsing `Pk` résolu
localement, 0 trophée restant bloqué par ce token.** Les200 DATA_ISSUE du rapport
initial sont une mesure historique, pas un total courant à réécrire. Aucun
autre DATA_ISSUE reclassé ou corrigé pendant cette passe.

### Preuves de non-régression et validation

- Tests ciblés Conditions/Search/offre/alias/modificateurs/C8b : **91/91**.
  Quatre nouveaux tests couvrent les contre-épreuves,87 IDs, frontières,
  équipement/remplacement, toutes les comparaisons, casse `Pk`/`PK`, autres
  tokens, OU/inconnu, accessibilité et absence de mutation du build.
- QA headless isolée, sans contrôle du bureau ni lecture/écriture de vrais
  builds utilisateur : **24 configurations /72 cartes** (1920/2560/3840,
  dark/light, Search globale/par slot, réussite/échec). Les87 vrais items sont
  évalués dans chaque configuration ; aucune fraction structurelle nouvelle,
  aucun overflow, aucun séparateur fantôme, aucune nouvelle erreur JavaScript.
  Les18 chemins404 observés existaient déjà dans la QA antérieure ; aucun
  nouveau chemin en échec, aucune correction d'asset hors mandat.
  Limbes180 : échec Sagesse puis succès avec
  allocation adaptée, comportement antérieur inchangé.
- Recalcul par le vrai index : **4088 mêmes IDs**, ajouts0/retraits0 ; les cinq
  IDs déjà retirés restent absents, les12 Pattes présentes,95 équipements de
  classe/616 modificateurs et leurs alias inchangés.724, ItemSpecialEffect,
  Weapon Info, S1 et données Vampyre non modifiés.
- Suite finale `npm test` : **311/312**, seul échec restant dans
  `tests/ui-runtime-certification.test.ts:71` : assertion documentaire attendant
  encore l'ancienne ligne Search entièrement NON COVERED. Le test et
  `FRONTEND_IMPLEMENTATION_STATUS.md` sont byte-identical à l'entrée de cette
  passe ; le statut préexistant distingue maintenant carte COVERED et Search
  global NON COVERED. Dette de test hors mandat, laissée intacte, pas une
  régression fonctionnelle `Pk`. Un contrôle de couleur intermittent lors du
  premier passage parallèle passe isolément et dans la suite finale.
- `npm run build` (typecheck inclus), `ui:validate`, `ui:validate:strict`,
  `ui:boundaries`, `governance:check` et `git diff --check` : **PASS**.
  **Strict0 / legacy698 / dynamic30**, inchangés. Avertissements de bundling
  historiques seulement. Aucune baseline/fingerprint/allowlist ni assertion
  hors mandat modifiée pour obtenir un résultat vert.

### Validation humaine encore requise

**Réserve d'intégrité des fichiers de suivi, découverte au contrôle final.**
Le catalogue source et les définitions characteristics/effects sont inchangés.
En revanche, la comparaison des huit JSON catalogue avec le relevé de contrôle
antérieur constate, à17:54 UTC pendant la passe :

| Fichier AppData `catalog/` | Résultat du contrôle |
| --- | --- |
| `catalog.json` | SHA-256 autoritaire et mtime inchangés ;21776 items |
| `characteristic-icons.json` | contenu SHA-256 inchangé, mtime réécrit |
| `effect-icons.json` | contenu SHA-256 inchangé, mtime réécrit |
| `failed-images.json` |151→1495 octets ; suivi de dix images en404 |
| `sync-manifest.json` |4190 octets ; champ `updated_at=1789408440374` |

Les trois autres JSON contrôlés sont byte-identical/mtime identiques. Ces
écritures n'ont pas été demandées par une commande Sync de cette passe. Le code
préexistant `App.vue` appelle `synchronizeCatalogIfNeeded` au montage hors mode
smoke ; dans Tauri cela peut invoquer `run_shared_sync_engine`. Le rechargement
HMR de l'app déjà ouverte est donc une origine probable ; aucun journal
d'attribution par PID n'établit ici la causalité certaine. La QA navigateur
isolée ne possède pas Tauri, bloque le réseau externe et n'utilise qu'un
middleware Vite en lecture seule. Aucun restore/nettoyage ni correctif Sync
n'a été tenté. **AppData entier byte-identical : NON certifiable** ; ne pas
confondre ce constat avec l'intégrité vérifiée du snapshot métier `Pk`.

**HUMAN_VISUAL_VALIDATION_REQUIRED = OUI** pour ce nouveau cas Conditions.
Témoins : Obstructeur16182, majeur16183, mineur16184, personnage niveau200.
Build synthétique satisfait : Coiffe2411 + Cape2414 + Amulette2425 du Bouftou
(`Pk=2`). Ajouter les Boufbottes2422 : `Pk=3`, warning attendu.
Aucun de ces builds n'a été écrit dans le stockage utilisateur.

Search Item Card conserve sa certification humaine antérieure ; cette passe
ne promeut pas Search global, toujours NON COVERED. UI et roadmap préservées,
DOCUMENTATION_DRIFT_PENDING OUI préexistant. Aucun staging/commit/push.

**NEXT : validation humaine du signal `Pk` uniquement, puis attendre un mandat
distinct.** Ne pas démarrer724, Vampyre ou les autres populations catalogue.

## EFFECT724_OFFER_DECISION_2026_09_14

Mandat humain ultérieur : implémentation bornée des retraits d'offre724 et de
son omission visuelle dans Search compact. Le NEXT historique ci-dessus est
supersédé, pas une autorisation de traiter les autres familles catalogue.

### Population et conservation

Snapshot actuel inchangé :21776 objets,
`61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`.
Le vrai `createEquipmentSearchIndex` passe de **4088 à4077** :

- retirés uniquement : **10158,10159,10160,10161,10162,10163,10164,10165,10166,10167,13424** ;
- cinq exclusions historiques maintenues :20210,20213,20833,21186,29134 ;
- ajout d'offre :0 ; différence d'ensemble : les onze IDs ci-dessus, rien d'autre ;
- douze Pattes toujours présentes ; les objets retirés restent source-résolvables
  et compatibles avec leurs slots, sans rupture d'hydratation bibliothèque/partage.

Les dix conservés restent identiques, statistiques comprises :

| ID | Objet | Lignes de statistiques conservées |
| --- | --- | ---: |
|10657|Chercheur d'Ogrines|2|
|11563|Amulette Ementaire|14|
|11792|Amulette Ementaire Deluxe|15|
|11794|Racine Hueuse|13|
|13095|Bandeau Rokwa|3|
|13135|Casque de Metag Robill|10|
|13170|Amulette de Pwâk|6|
|13194|Chapeau Potin|11|
|13197|Cape Reski|13|
|14810|Insigne de Keukeuf|8|

### Frontière produit

`EQUIPMENT_OFFER_EXCLUDED_IDS` dans `src/domain/build.ts` demeure l'unique
mécanisme local d'exclusion. Ce n'est ni une suppression source, ni un filtre
par nom, titre ou characteristic0. Les autres populations ne sont pas arbitrées.

`searchCompactSpecialEffects` dans `src/compositions/searchCompactCard.ts`
omet exactement `effect-724`, identifiant de l'effet ordinaire produit par
le helper App existant. La carte utilise la même liste pour décider de la
présence du bloc et pour ses lignes : aucun séparateur/gap réservé.
`spell-724` et les autres ItemSpecialEffect, descriptions, modificateurs et
effets ordinaires restent conservés. Le helper partagé `itemSpecialEffects`
et ses cinq consumers détaillés ne changent pas. Aucun titre résolu ajouté.

### Preuves et reprise

Contrôle avec le code produit et le catalogue local, sans mutation de la source.
Comparaison du snapshot et des21 objets avant/après : données strictement
identiques ; index4077, retraits11, ajouts0, exclusions totales16, Pattes12.
QA réelle headless Edge dans le navigateur isolé :120 rendus (dix objets ×globale/slot ×deux
thèmes ×trois résolutions), statistiques comparées au modèle complet,
aucun texte724, aucune section vide, séparateurs présents uniquement avec
leur bloc, aucun overflow, aucune fraction structurelle nouvelle ; clic équiper
fonctionnel dans le profil isolé. Zéro erreur JS ; mêmes18 routes404 optionnelles
préexistantes, aucun asset manquant dans les dix cartes mesurées.

Protection runtime : Vite5175 suspendu avant les modifications pour empêcher
une reconnexion/HMR de Tauri susceptible de relancer Sync. Aucun Sync lancé.
Tauri ouvert sur l'ancien état ; seules les captures dans le navigateur isolé prouvent ce delta.
Les huit fichiers catalogue sont byte-identical/mtime identiques dans cette
passe ; cette vérification n'efface pas la réserve historique de la passe `Pk`.

Validations : ciblés catalogue/Search/C6/Conditions/modificateurs/tooltips
**69/69** ; suite complète **315/316**. Seul échec :
`tests/ui-runtime-certification.test.ts:71`, assertion documentaire préexistante
sur l'ancien statut Search entièrement NON COVERED. Ce test et le document
FRONTEND_IMPLEMENTATION_STATUS sont inchangés dans cette passe ; pas de
contournement. Les assertions C6/SC2 liées au `v-for` sont adaptées au filtre
compact sans relâcher les garanties de projection détaillée.
Build/typecheck PASS ; ui:validate / strict **0**, legacy **698**, dynamic **30**
inchangés ; boundaries PASS. Aucune baseline/fingerprint/allowlist modifiée.

**HUMAN_VISUAL_VALIDATION_REQUIRED = OUI** : Amulette Ementaire Deluxe11792
et Chercheur d'Ogrines10657. Captures dark/light inspectées. Vérifier suppression propre
du titre, absence de trou et maintien des statistiques. Certification antérieure
Search Item Card conservée, nouveau delta non encore certifié visuellement.
Search global NON COVERED. Roadmap/UI préservées, drift préexistant conservé.
Aucun staging/commit/push. **NEXT : retour humain sur ce delta, puis STOP.**

## VAMPYRE_PO_UNSUPPORTED_2026_09_14

### Décision humaine et sémantique

Les six équipements **10054,10055,10056,10058,10061,10102** restent proposés.
`PO!10119` signifie ne pas posséder l'objet10119, **Goulyfié**, dans
l'inventaire réel du personnage. Ce n'est ni la Portée, ni un test limité aux
slots équipés. Le client public inspecté associe `PO` à
[ObjectItemCriterion](https://github.com/HadesFR/DofusInvoker/blob/f224f6f0b3b9db8a554917b326d1d2bedaf3a795/com/ankamagames/dofus/datacenter/items/criterion/ObjectItemCriterion.as)
et lit `InventoryManager.realInventory` ; avec `!` sans quantité explicite,
la quantité de cet objet doit être nulle. La factory distingue `PO` et `Po`.
Cette provenance historique n'est pas une certification d'un serveur live.

BuildPlanner ne possède aucun état fiable de cet inventaire. Le mandat humain
autorise donc **reconnu, non évaluable**, sans supposer Goulyfié absent.
`POX` et l'ajout d'un inventaire restent explicitement hors scope ; aucun
arbitrage sur eux n'est nécessaire à cette correction bornée.

### Implémentation et limites

- `CONDITION_STATUSES.PO` reconnaît `kind: 'object-possession'` avec
  `keyword: null`, à la place de `range`. Les gardes du moteur existant
  retournent `{ valid: null, issues: [] }`, jamais un succès ou un échec PO.
- Aucune ligne de comparaison numérique ni icône Portée n'est produite pour
  PO. Valeurs Portée, Weapon Info et les autres mappings de conditions restent
  identiques ; aucun autre token Portée pris en charge n'existait dans ce moteur.
- `searchNeedsConditionExpression` conserve cette expression non évaluable
  dans le modèle complet. Les critères source et `conditionExpression` restent
  disponibles ; aucune mutation d'item, suppression de Goulyfié, règle par ID,
  blacklist nouvelle, override ou migration Sync.
- Le compact SC2.5 consomme uniquement les échecs connus : **PO seul → aucun
  bloc, warning, texte technique, icône, séparateur ou gap réservé**. L'absence
  de signal signifie non évaluable, pas condition satisfaite. ET/OU/inconnu,
  échecs des autres critères, Danger, aria et déduplication restent inchangés.
- Aucun template, CSS, token, asset, helper de statistiques ou présentation
  spéciale n'est modifié. Les consumers détaillés ne sont pas recertifiés ici.

**Statut : six KEEP, DATA_ISSUE de mauvaise interprétation résolu localement.**
La non-évaluabilité faute d'inventaire est une limitation documentée voulue,
pas une nouvelle preuve de satisfaction. Les200 DATA_ISSUE du13 septembre
restent un compte historique ; aucun autre objet n'est reclassé dans cette passe.

### Preuves et validation

Snapshot21776, SHA-256
`61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`.
Vrai index avant/après : **4077 mêmes IDs**, aucun ajout/retrait ;16 exclusions,
12 Pattes,87 trophées `Pk<3`,95 équipements de classe/616 modificateurs et
dix objets conservés portant724 inchangés. Source et données utilisateur
contrôlées inchangées. UI `b297138a073cc1f00c1fdf026fdffdcfc375d1fa` conservée.

Trois nouveaux tests du moteur réel : PO générique indépendant des IDs et de
la Portée (dont valeur10119), six candidats après équipement, aucun résultat
artificiel, critères bruts conservés, absence de signal, mélanges ET/OU et Pk.
Le test antérieur qui assimilait PO à Range est corrigé, pas les autres tokens.
Ciblés **93/93** ; suite **318/319**, seul échec documentaire préexistant
`tests/ui-runtime-certification.test.ts:71` sur l'ancien statut Search.
Test stale, baseline/fingerprint/allowlist et FRONTEND_IMPLEMENTATION_STATUS
inchangés. Build/typecheck, validate/strict **0**, boundaries PASS ;
legacy **698** / dynamic **30**, inchangés.

QA Edge headless isolée dans le navigateur isolé, sans Tauri ni données de build utilisateur :
**72 rendus avant et72 après** (six items ×globale/slot ×dark/light
×1920/2560/3840). Texte, rectangles, sections et séparateurs strictement
identiques ; aucune fraction nouvelle, overflow ou erreur JS. Les captures
Anneau10054 avant/après sont byte-identical dans les deux thèmes. Clic équiper
fonctionnel. Les18 routes404 optionnelles sont préexistantes, aucune nouvelle.
**VISUAL_DELTA = NONE ; pas de nouvelle certification optique requise pour PO.**
Search Item Card conserve son jalon COMPOSITION COVERED ; Search global NON COVERED.


**Réserve de stockage runtime :** HMR de Tauri reste susceptible de réactiver
la maintenance Sync automatique préexistante. Aucun Sync lancé manuellement.
Pendant cette passe, `catalog/characteristic-icons.json` et `effect-icons.json`
sont réécrits à contenu identique ; `failed-images.json` et `sync-manifest.json`
changent d'empreinte, à taille constante151/4190. Chemins, SHA et mtime exacts
dans `after-product-delta.json`. `catalog.json` et tous les autres fichiers
communs contrôlés restent inchangés. Aucun correctif/restauration de ces fichiers.

Roadmap/UI et travail antérieur préservés ; DOCUMENTATION_DRIFT_PENDING OUI
préexistant. Aucun sous-agent : correction locale/séquentielle, gain indépendant
non identifié. Aucun staging/commit/push.
**NEXT : attendre un mandat humain distinct.** Les réserves visuelles Pk/724
antérieures ne sont ni levées ni rouvertes par cette passe sans delta visible.

## MOUNT_OFFER_DECISION_2026_09_14

### Décision humaine — population entièrement résolue

La revue humaine tranche les722 IDs de l'audit montures : **269 retraits
d'offre et453 conservations**. Aucun autre groupe catalogue traité.

| Population auditée | IDs | Décision d'offre |
| --- | ---: | --- |
| Certificats appariés à une monture actuelle | 254 | EXCLUDE |
| Certificat générique et certificats sauvages auparavant non résolus | 13 | EXCLUDE |
| Chachas MJ6894/6895 | 2 | EXCLUDE |
| Montures actuelles | 308 | KEEP |
| Familiers/montiliers normaux | 143 | KEEP |
| Kouin-Kouin6604 / Kouin-Kouin amélioré11104 | 2 | KEEP |

Les13 certificats sont7806,7807,7809,7864,17956,17957,17958,17959,17960,
19780,19781,19783,19784. Les267 IDs exhaustifs proviennent de la colonne
`representation = CERTIFICAT` de l'inventaire déjà vérifié, **pas d'une nouvelle
heuristique de nom/type**. Les différences de statistiques sauvages ne sont pas
effacées ni requalifiées en équivalence : la décision d'offre appartient à l'humain.
Les54 Muldos33255–33308 restent compris dans les308 montures conservées.

Source : inventaire des montures rapproché du catalogue autoritaire.
Catalogue21776, SHA-256
`61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`.
La fixture portable `tests/fixtures/mount-offer-audit.json` conserve seulement
les ensembles d'IDs et leur provenance, sans données utilisateur ni copie du corpus.

### Implémentation bornée et compatibilité

`src/domain/equipmentOfferPolicy.ts` centralise les IDs/politiques typés :
267 certificats,2 Chachas MJ,16 exclusions antérieures, total285 sans doublon.
`createEquipmentSearchIndex` conserve son filtre existant et appelle uniquement
`isEquipmentOfferExcluded`. Ni catalogue, ni `isBuildEquipment`, ni compatibilité
des slots, ni hydratation des builds sauvegardés ne consomment cette politique.
Aucun retrait physique de données ; les anciens269 IDs restent résolvables.
Les quatre autres candidats HIGH historiques ne sont pas décidés ici.

### Preuves et validation

Le vrai index sur le catalogue complet donne **4077 →3808**, exactement
les269 IDs autorisés retirés, **aucun ajout**. Certificats absents267/267 ;
Chachas absents2/2 ; montures présentes308/308 ; normaux143/143 ; Kouin-Kouin2/2.
Les16 exclusions précédentes,12 Pattes,87 trophéesPk, six Vampyre,
95 équipements de classe/616 modificateurs, dix724 conservés sont inchangés.
Search Item Card conserve sa certification antérieure ; aucun CSS, S1, Weapon
Info, Conditions, ItemSpecialEffect, alias ou tooltip n'est modifié.

Six tests nouveaux : population exhaustive, delta exact4077/3808, conservations,
source immuable, résolution/hydratation/partage des269 anciens IDs, absence
d'heuristique par nom/type. Le test de l'ancienne décision ne traite plus6894/6895
comme indécis ; ses16 exclusions historiques restent vérifiées séparément.
La fixture portable teste uniquement la politique d'IDs avec entrées éligibles ;
le diagnostic réel vérifie séparément types/slots et ensemble complet du catalogue.

Ciblés **87/87** ; `npm test` **324/325**, uniquement le test documentaire stale
connu `tests/ui-runtime-certification.test.ts:71` (ancien statut Search attendu).
Build/typecheck, validate/strict0 et boundaries PASS ; legacy698/dynamic30
inchangés. Aucun test stale, baseline, fingerprint ou allowlist corrigé.

`governance:check` et `git diff --check` PASS. Contrôle après rechargement :
les21910 fichiers de DofusCompanionData sont inchangés (SHA/taille/mtime),
DofusCompanionUI et roadmap byte-identical. Les changements antérieurs restent
préservés ; seuls politique/index, tests et documentation de cette décision
évoluent. Aucun staging résiduel.

### Validation humaine acquise — montures, 14 septembre 2026

**HUMAN_VISUAL_VALIDATION_REQUIRED = NON pour ce lot.** L'humain confirme dans
Tauri : « Certificat de Monture » absent, « Dragodinde Amande » présente,
« Kouin-Kouin » et « Kouin-Kouin amélioré » présents. La population722 est
entièrement résolue pour l'offre et ce changement visible est validé.

État technique à la fin de l'implémentation : Tauri laissé ouvert, sans contrôle
du bureau ; Vite5175 servait le code actualisé. Pour éviter le Sync automatique
au rechargement, le serveur temporaire `dev-preview.cjs` active en mémoire
le garde-fou `isSmokeMode` déjà existant. Aucun fichier/config produit modifié
pour ce garde-fou ; il disparaît au redémarrage Vite normal.

Recherches témoins :

- « Certificat de Monture » : aucun résultat,7806 absent.
- « Dragodinde Amande » :33001 présent ; ancien certificat7808 absent.
- « Kouin-Kouin » :6604 et11104 présents (Kouin-Kouin Noir11013 reste également normal).
- « Kouin-Kouin amélioré » :11104 présent.
- « Surpuissant Chacha de Combat » : aucun résultat.

Ces ensembles sont prouvés avec `searchEquipment` réel ; la confirmation optique
humaine porte sur les quatre recherches explicitement citées ci-dessus.
L'ancien NEXT de validation montures est clos ; voir le recalage ci-dessous.
Aucun autre groupe catalogue commencé, aucun staging/commit/push.
Roadmap/UI préservés ; DOCUMENTATION_DRIFT_PENDING OUI préexistant.
Sous-agents : aucun, modification locale/séquentielle sans gain indépendant.

## CATALOG_RECONCILIATION_2026_09_14

### Portée, provenance et méthode

Recalage documentaire/read-only de l'offre, **aucune nouvelle décision de KEEP
ou d'exclusion**, aucune correction de données/projection. Validation humaine
du lot montures enregistrée ci-dessus ; les autres décisions antérieures sont
réutilisées sans confondre statut d'offre et certification de rendu. Search Item
Card garde COMPOSITION COVERED ; Search global reste NON COVERED.

HEAD BuildPlanner `48deae85f88442879cb5e00019ac9eaf662e5128`, branche master,
UI consommée `b297138a073cc1f00c1fdf026fdffdcfc375d1fa`. Working tree local
préexistant conservé. Catalogue21776, SHA-256
`61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`.

Le vrai `isBuildEquipment` délimite **4093 IDs source concernés** ; les17683
autres objets du catalogue sont hors de cette partition, pas « exclus ».
Le vrai `createEquipmentSearchIndex` courant donne **3808 IDs proposés**.
La différence d'ensemble source éligible/offre correspond exactement aux285
IDs de `equipmentOfferPolicy.ts`. Les285 restent compatibles/résolvables dans
le catalogue : vérification effective par `normalizeBuildState` puis
`equippedItems`, sans écrire de build utilisateur.

L'inventaire du13 septembre sert de provenance des décisions, pas de compteur
de départ. Ses4093 IDs correspondent exactement à l'univers source courant.
Les empreintes des inventaires ont été vérifiées contre la provenance du
premier audit KEEP. **53209 comparaisons de
champs source :0 différence** sur les4093 équipements : identité/type/niveau,
slots/panoplie, description, effets, effets spéciaux, arme et critères.
La comparaison respecte les transformations explicites de l'ancien diagnostic :
critères trimés et effets spéciaux enrichis ramenés à leurs trois champs source.
Les flags/projections historiques ne sont pas pris pour le code courant.

### Reconstruction de l'union résolue

| Famille décidée | IDs de la famille | Déjà dans l'union précédente | Ajout net |
| --- | ---: | ---: | ---: |
| Baseline KEEP acceptée | 3207 | 0 | 3207 |
| Versions gardées Crocobur/Vulbis/Sylvestre/Cacao | 4 | 0 | 4 |
| Pattes d'Ecaflip | 12 | 1 | 11 |
| Équipements de classe /616 modificateurs | 95 | 0 | 95 |
| Trophées Pk<3 | 87 | 0 | 87 |
| Objets conservés portant724 | 10 | 0 | 10 |
| Vampyre/PO | 6 | 0 | 6 |
| Montures/familiers conservés | 453 | 197 | 256 |
| **Union RESOLVED_KEEP** | | | **3676** |

La Patte8966 est déjà dans la baseline. Les197 recouvrements montures/familiers
sont196 KEEP initiaux +10657 Chercheur d'Ogrines, déjà compté parmi les dix724.
Les sources décisionnelles sont les sections OFFER_DECISION, CLASS_ITEMS_PROJECTION,
PK_TROPHIES_CONDITIONS, EFFECT724_OFFER_DECISION, VAMPYRE_PO_UNSUPPORTED et
MOUNT_OFFER_DECISION de cet audit, ainsi que la clôture des modificateurs de sorts.
La baseline3207 signifie absence de signal dans l'audit initial, acceptée comme
base de conservation ; elle ne certifie pas l'obtenabilité live de chaque objet.

**RESOLVED_EXCLUDED_SOURCE_ONLY =285** : cinq versions déjà retirées
20210,20213,20833,21186,29134 ; onze724 (10158–10167,13424) ;267 certificats ;
6894/6895. Pas de nouvelle exclusion. **UNRESOLVED =132** :126 anciens REVIEW,
deux anciens DATA_ISSUE et quatre anciens HIGH sans décision acquise.

### Reste à auditer — partition exclusive et priorisation proposée

Chaque ID reçoit une cause principale de compte rendu ; tous ses signaux
secondaires restent dans l'export. La priorité de rattachement technique est
MJ → versions dégradées → armes extrêmes → types masqués →1175 → characteristic38
→ conditions → sans effet/techniques. Ce n'est ni une règle d'offre ni l'ordre
de traitement proposé dans le tableau.

| Ordre proposé | Catégorie exclusive | IDs | Difficulté | Risque de faux retrait | Intérêt produit |
| ---: | --- | ---: | --- | --- | --- |
| 1 | Types masqués dans les filtres, toujours recherchables | 41 | Moyenne | Élevé | Définir la place de31 outils,6 armes magiques,4 pioches |
| 2 | Conditions non résolues / restrictions personnelles | 55 | Élevée | Très élevé | Distinguer conditions évaluables, RP/quête/événement ; inclut les5 PN |
| 3 | Déclencheurs1175 sans description locale, hors types masqués | 4 | Élevée | Très élevé | Retrouver l'information d'effet potentiellement utile ; neuf cas transversaux |
| 4 | Références characteristic38, hors arme extrême | 2 | Moyenne à élevée | Élevé | Qualifier une possible dette de projection sans supprimer son porteur |
| 5 | Versions dégradées / échange | 7 | Moyenne | Élevé | Distinguer version, usage d'échange et remplacement fonctionnel |
| 6 | Valeurs extrêmes d'armes | 3 | Moyenne à élevée | Élevé | Vérifier la sémantique des valeurs, pas déduire une invalidité |
| 7 | Sans effet exploitable ou effets techniques seulement | 18 | Moyenne à élevée | Élevé | Établir l'usage RP/quête/échange ou autre, sans critère « pas de stats » |
| 8 | Cohorte MJ, décision encore absente | 2 | Faible à moyenne | Moyen | Clarifier deux candidats historiques, preuves de cohorte non décisionnelles |
| | **Total exclusif** | **132** | | | |

Repères d'IDs :

- 1175 :18853,29133,29135,30356 ici ;21506–21510 sont déjà parmi les41 types
  masqués. Les **neuf** déclencheurs non résolus ne sont donc pas perdus.
- characteristic38 :8627,9919 ici ;9627 reste dans les trois armes extrêmes.
- Versions dégradées/échange :11603,11610,11617,11733,11748,11819,13063.
- Armes extrêmes :2341,2361,9627.
- PN :2154,2155,2156,6713,8575, tous dans les55 conditions.
- Cohorte MJ :7913,9031.

Les motifs se recoupent : les67 équipements restants avec un signal historique
de condition non supportée ne forment pas une catégorie additionnelle ; plusieurs
sont déjà rangés dans les autres causes. De même, neuf1175 et trois
characteristic38 ne doivent pas être ajoutés aux132. Aucun certificat/monture,
Patte, équipement de classe, trophéePk, porteur724 gardé ou Vampyre décidé ne
reste UNRESOLVED. Les doublons nominaux déjà arbitrés ne sont pas rouverts.
Une validation frontend antérieure d'une carte/arme ne vaut pas décision
générale de présence produit de son type.

**Top3 proposé : types masqués → conditions → déclencheurs1175.** Ce choix vise
l'utilité de l'offre et les informations métier manquantes, pas le nombre de
retraits. La troisième étude devra relire ses neuf cas, dont cinq déjà vus au
premier lot, sans double comptage. Aucun de ces sujets n'est commencé ici.

### Six IDs historiques — statut actuel sans nouvel arbitrage

| ID | Statut actuel | Fait déjà disponible |
| ---: | --- | --- |
| 6894 | RESOLVED_EXCLUDED_SOURCE_ONLY | Chacha MJ retiré par décision montures ; source conservée |
| 6895 | RESOLVED_EXCLUDED_SOURCE_ONLY | Chacha MJ retiré par décision montures ; source conservée |
| 7913 | UNRESOLVED, toujours proposé | Le Diviseur (MJ), sans effet ; destination administrative inférée/corroborée, pas décidée |
| 9031 | UNRESOLVED, toujours proposé | Annobusé : gate rare et dix effets identiques au6895 ; inférence de cohorte, pas décision |
| 11733 | UNRESOLVED, toujours proposé | Description dit inutilisable/échange ; version fonctionnelle12068 |
| 13063 | UNRESOLVED, toujours proposé | Description dit inutilisable/échange ; version fonctionnelle13245 |

### Preuves reproductibles et préservation

Le recalage a comparé les4093 IDs au vrai index produit. Il a vérifié
les statuts exclusifs, les132 unresolved et leurs causes principales, ainsi que
la résolution des285 exclus depuis la source. Les résultats sont transcrits ici.

Assertions : **3676 +132 =3808 ;3808 +285 =4093 ; doublons0 ; manquants0**.
Hash catalogue recontrôlé ; aucune différence de population offerte, aucune
exclusion appliquée par ce recalage. Pas de build/suite frontend mécanique.
`npm run governance:check` et `git diff --check` **PASS** pour cette passe documentaire.
Contrôles d’intégrité avant/après réalisés lors de cette passe.
documentaires autorisées évoluent, roadmap/UI et données utilisateur préservées.
Staging vide ; aucun commit/push. Aucun sous-agent : rapprochement séquentiel
d'un registre unique, contrôles d'unicité/provenance réalisés par le main.
**NEXT : décision humaine sur l'ouverture du lot41 types masqués**, sans retrait
automatique ni lancement d'une autre étude dans cette passe.

## HIDDEN_TYPES_OFFER_DECISION_2026_09_15

Décision humaine suivante : **41/41 arbitrés, 31 KEEP /10 EXCLUDE**.
Elle supersède le NEXT historique du recalage, sans réécrire ses observations.
L’inventaire des41 types masqués est rapproché du snapshot
`61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21` (21776 objets).
La fixture versionnable `tests/fixtures/hidden-type-offer-audit.json` conserve
les41 fiches minimales, les trois listes décisionnelles et les hashes de l'audit.

| Cohorte de l'audit | Décision humaine | Nombre |
| --- | --- | ---: |
| A, armes légitimes | KEEP | 3 |
| B, outils métier | KEEP | 11 |
| C, équipement spécial | KEEP | 1 |
| D, techniques / non-build | EXCLUDE | 5 |
| E, Peluche-boules | EXCLUDE | 5 |
| E, autres, dont Balai rudimentaire | KEEP | 16 |

Les **dix retraits exacts** sont489,1505,6661,16343,21506,21507,21508,21509,
21510,25952. Les cinq Peluche-boules ne fondent aucune règle générale1175 ;
leur exclusion est une décision d'offre par ID, sans résolution de leur effet.
La Loupe489 reste documentée avec son dégât source : « sans mécanique d'arme »
n'est pas utilisé comme justification rétrospective automatique.

Les **31 KEEP** :1439,6856,10829,12512,14146,15282,15422,15505,15860,15886,
16541,16953,18279,18290,18350,18375,19415,19676,21878,22163,23578,25245,25248,
26058,26085,26099,26131,26198,27645,29024,30832.
Les catégories A/B/C/D/E de ce tableau sont celles de l'audit métier des41,
pas une classification de conformité frontend.

### Offre et conservation de la source

Extension bornée de `src/domain/equipmentOfferPolicy.ts` par la constante typée
`HIDDEN_TYPE_OFFER_EXCLUDED_IDS`. Le même Set local reste uniquement consommé
par l'index d'offre. Aucune dispersion de conditions, aucune heuristique de
nom, type, niveau, quête ou présence d'effets. Aucun autre refactor.

Recalcul avec **le vrai code d'index** :3808 →3798, différence d'ensemble exacte
égale aux dix IDs, **zéro ajout**. Source21776 et universe équipement4093 inchangés.
Les31 KEEP présents ;285 exclusions précédentes conservées ; les295 IDs exclus
restent accessibles depuis la source et hydratables dans un build ancien.
Montures/familiers,12 Pattes,87 trophéesPk,95 équipements de classe/616 modificateurs,
724, Vampyre/PO, aliases et autres décisions antérieures sont préservés.

| Statut exclusif | Avant | Après |
| --- | ---: | ---: |
| RESOLVED_KEEP | 3676 | 3707 |
| RESOLVED_EXCLUDED_SOURCE_ONLY | 285 | 295 |
| UNRESOLVED | 132 | 91 |
| Offre | 3808 | 3798 |

**3707 +91 =3798 ;3707 +295 +91 =4093 ; chevauchements0, pertes0.**
Les91 restants sont exactement l'ancien ensemble132 moins les41 IDs de ce lot,
sans nouvelle classification :55 conditions/restrictions,4 déclencheurs1175,
2 références characteristic38,7 versions dégradées/échange,3 armes extrêmes,
18 sans effet exploitable/techniques et2 candidats de cohorte MJ. Aucun traité ici.

### Boutons de types et QA

Seul changement App.vue de cette passe : retirer `outil` et `pioche` du Set de
masquage des **boutons**. La taxonomie source, les groupes, représentants,
ordre existant, sélection/désélection, reset, pagination et états sont réutilisés.
Outil27 et Pioche4 visibles ; Arme magique conserve son masquage, sans nouveau filtre.
Aucun CSS, layout, composant de carte ou fichier DofusCompanionUI modifié.

QA headless Edge, profil éphémère, aucun contrôle du bureau : six configurations
dark/light ×1920/2560/3840. Les deux boutons ont les dimensions des types voisins,
pas de débordement du panneau/row ; images disponibles ; états `active`/`aria-pressed`,
Tab/Espace, sélection OU27+4=31, désélection4, reset, niveau minimum100 et
Vitalité minimum1 (Kamapêche seule) vérifiés. Vingt-cinq types existants conservés.
Taille carrée calculée par la fonction préexistante :29px à1920,30px à2560/3840,
commune à tous les boutons. Aucune nouvelle métrique introduite. Les hauteurs
fractionnaires historiques du panneau de filtres ne sont ni corrigées ni certifiées ici.
Témoins de recherche : Balai27645, Mauvaise Pioche1439, Kamapêche10829 présents,
Peluche-boule sans résultat. La requête large « Loupe » conserve légitimement
un autre résultat17684 ; seule la Loupe489 arbitrée est retirée, pas le mot-clé.
Zéro erreur JS ;18 routes optionnelles404 préexistantes, aucun contournement.

Ciblés11/11 ; suite finale329/330 : uniquement le test documentaire stale connu
`tests/ui-runtime-certification.test.ts:71`. Premier run328/330 : un test
sentinelle de couleur DcAction échoue également ; il passe isolément puis dans
la seconde suite complète, sans changement produit ni adaptation de test.
Build/typecheck, validate/strict0, boundaries PASS ; legacy698/dynamic30 inchangés.
Aucune baseline/fingerprint/allowlist modifiée.


**HUMAN_VISUAL_VALIDATION_REQUIRED = OUI.** Vite5175 sert le code courant ;
le serveur temporaire active uniquement en mémoire le garde-fou anti-Sync existant.
Tauri n'a pas pu être relancé : commande de lancement refusée par l'environnement.
Aucun contrôle du bureau réel ni nouvelle validation visuelle humaine déclarée.
Search Item Card garde son jalon COMPOSITION COVERED ; Search global NON COVERED.
**NEXT : retour humain sur Outil/Pioche et les recherches témoins dans Tauri.**
Les autres91 cas attendent un mandat distinct. Aucun staging/commit/push.

## NON_BUILD_CONDITIONS_TECHNICAL_OFFER_2026_09_15

Décision humaine ultérieure : masquer les conditions non-build dans Search
compact, sans modifier données/parsing/évaluation ; trier uniquement les16
items des19 critères D selon leurs vraies statistiques/dégâts. La clarification
« option 1 » inclut SG/Sd uniquement dans cette projection. PG/PS validés
humainement ; PN/OS/Pm et tous les autres critères hors décision sont préservés.

KEEP du lot : **2154,2155,2156,8575,10830,10836,10846,10971,19637**.
EXCLUDE_FROM_OFFER : **9396,15157,15660,18145,18146,19639,19641**.
Ni statistiques ni dégâts sur ces sept : effets812/981/2818 techniques seuls
ou effets absents. Les neuf KEEP ont des statistiques réelles (Pods compris)
ou des dégâts/vol de vie. Aucune règle générale par nom/type/absence d'effet.
Liste déterministe dédiée dans `equipmentOfferPolicy.ts`, source et anciens
builds intacts. Les295 exclusions antérieures ne changent pas.

| Partition actuelle | Nombre |
| --- | ---: |
| RESOLVED_KEEP | 3741 |
| RESOLVED_EXCLUDED_SOURCE_ONLY | 302 |
| UNRESOLVED | 50 |
| Offre | 3791 |

**3798 →3791**, exactement sept retraits sans ajout. **3741 +50 =3791** et
**3741 +302 +50 =4093**, chevauchements/manquants0 ;302 IDs source-only hydratables.
Catalogue21776/hash `61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`
et UI `b297138a073cc1f00c1fdf026fdffdcfc375d1fa` inchangés.

Le recalage part de la correction sûre précédente (3713/295/85) et ajoute
28 KEEP décidés pour l'offre/compact, pas28 conditions devenues évaluables.
Reste :14 conditions (5 PN,8 OS,1 Pm) et36 autres unresolved inchangés.
PN reste notamment ouvert sur2154/2155/2156/8575 malgré leur conservation dans
ce lot. SG/Sd/Sc/PX de15157 ne sont pas décodés par son retrait.

[Détails,28 IDs, frontières et tests](ITEM_CONDITIONS_SAFE_FIX_2026-09-15.md#conditions-non-build-et-tri-des16--décision-du15-septembre-2026).
Ciblés69/69, suite340/341 (seul documentaire stale connu), build/typecheck,
validate/strict0/boundaries PASS ; legacy698/dynamic30 inchangés.
36 cartes avant/après : mêmes textes/géométries,0 nouvelle fraction/overflow,
sept retraits visibles dans les recherches. Aucun CSS/carte/UI modifié.

**NEXT : validation humaine du delta d'offre**, sans commencer une autre population.
Tauri/Vite5175 disponibles ; aucun contrôle du bureau ni Sync. Search Item Card
conserve son jalon COMPOSITION COVERED, Search global NON COVERED. Roadmap
préservée, drift préexistant maintenu. Aucun staging/commit/push.

## EMPTY_EFFECTS_OFFER_DECISION_2026_09_15

Décision humaine acquise après revue des18 items « sans effet exploitable /
effets techniques » : retirer uniquement ces IDs de l'offre BuildPlanner :

`1501,6800,6863,6886,7097,17627,17628,17629,17684,17961,19165,21009,21010,21711,21712,23094,23248,26366`.

Aucune vraie statistique, aucune ligne de dégâts ni autre bénéfice build
démontré dans le lot. Les usages sociaux, quête/accès et techniques ne justifient
pas leur présence dans l'offre selon cette décision. Quatre objets sans effet
(1501/6863/6886/23248) restent distingués des14 portant des effets techniques
812/981/2818. Ce constat ne devient **jamais un filtre dynamique global**.

La liste readonly `EMPTY_EFFECTS_OFFER_EXCLUDED_IDS` rejoint uniquement
`src/domain/equipmentOfferPolicy.ts`. Aucune logique de parsing, de projection
de stats, de résolution par ID ou de rendu n'est modifiée. Les302 exclusions
précédentes restent exactement identiques. Le catalogue source et ses effets
bruts restent intacts ; les18 IDs demeurent résolvables dans les anciens builds,
la bibliothèque et les partages BP1.

| Partition recalculée après cette décision | Nombre |
| --- | ---: |
| RESOLVED_KEEP | 3741 |
| RESOLVED_EXCLUDED_SOURCE_ONLY | 320 |
| UNRESOLVED | 32 |
| Offre | 3773 |

**3791 →3773**, différence d'ensemble exacte de18 retraits, zéro ajout.
**3741 +32 =3773** et **3741 +320 +32 =4093** ; chevauchements/manquants0.
Les32 restants sont les14 Conditions et18 autres : aucune nouvelle analyse
ni décision sur ces populations. Les453 montures/familiers conservés et les31
Outils/Pioches restent présents. Tous les320 exclus restent dans la source et
sont hydratables ; aucune donnée d'ancien build n'est retirée.

Source :21776 objets, SHA-256
`61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`.
UI `b297138a073cc1f00c1fdf026fdffdcfc375d1fa` inchangée.
Le recalcul importe le vrai index produit actuel, compare l'ensemble3791
à l'export de l'audit des18 dont la source et le code avant modification sont
vérifiés, puis reconstitue les trois ensembles disjoints depuis le recalage
précédent. Les anciens diagnostics datés ne sont pas écrasés.

Preuves nouvelles :

- `tests/fixtures/empty-effects-offer-audit.json` :18 fiches source verbatim,
  hash de provenance et302 exclusions précédentes ;
- `tests/empty-effects-offer.test.ts` : liste exacte, delta18/0, conservation
  source/bibliothèque/BP1, absence d'heuristique sur des IDs non listés ;
- tests historiques montures/types masqués/marqueurs : deltas de leurs décisions
  conservés, attente d'offre actuelle mise à jour à3773 ;

Ciblés d'offre26/26. Suite344/345 : seul échec documentaire stale déjà connu,
`tests/ui-runtime-certification.test.ts:71`, qui attend encore l'ancien statut
global des cartes Search. Aucun contournement ni modification de cette source.
Build/typecheck, ui:validate, strict0 et boundaries PASS ; legacy698/dynamic30
inchangés. Aucune baseline/fingerprint/allowlist modifiée.

**VISUAL_DELTA = OFFER_ONLY.** Aucun CSS, composant de carte, layout, tooltip,
alias ni moteur Conditions changé. PG/PS, Pk, PO, masquages non-build,724 et
équipements de classe sont préservés. Search Item Card conserve son jalon
COMPOSITION COVERED ; Search global reste NON COVERED. Pas de recertification
pixel complète ni nouvelle validation humaine déclarée.

Témoins calculés avec la recherche réelle : « Cape Banale » (6800) et
« Pandaclier » (23094) passent chacun d'un résultat à zéro. Vite5175 sert la
nouvelle politique et Tauri est actif ; aucun contrôle du bureau ni Sync lancé.
**NEXT : retour humain sur ces deux absences dans Search**, sans ouvrir un autre
lot. Roadmap et drift préexistant préservés. Aucun staging/commit/push.

## LAST18_NON_CONDITIONS_DECISION_2026_09_15

Décision humaine suivante, appliquée localement après l'audit des18 derniers
unresolved hors Conditions. La proposition historique de l'audit ne constitue
pas la politique ; les décisions effectives sont enregistrées ici et dans
[l'audit des18 mis à jour](ITEM_CATALOG_LAST18_DECISION_2026-09-15.md).

Gate d'identité : nom exact **Flûte de Sarr Ys =8627**, unique dans le catalogue.
8927 est Dagues Eudin et reste inchangé.

- Nouveaux RESOLVED_KEEP : **2341,2361,8627,9627**.
- Nouveaux EXCLUDE_FROM_OFFER :
  **9031,9919,11603,11610,11617,11733,11748,11819,13063,18853,29133,29135,30356**.
- Six contreparties utiles déjà KEEP restent présentes :
  **11667,11686,11706,12057,12068,13245** ; aucun double comptage.
- **7913 reste UNRESOLVED et proposé** : aucune paire normale démontrée.
- 11819 est retiré sans introduire12203, contrepartie d'apparat non éligible.
  13063 est retiré malgré ses stats/dégâts par décision explicite ;13245 conservé.

| Population recalculée | Avant | Après |
| --- | ---: | ---: |
| RESOLVED_KEEP | 3741 | 3745 |
| RESOLVED_EXCLUDED_SOURCE_ONLY | 320 | 333 |
| UNRESOLVED | 32 | 15 |
| Offre | 3773 | 3760 |

**13 retraits exacts, aucun ajout** ; **3745 +15 =3760** et
**3745 +333 +15 =4093**, sans chevauchement ni manquant.
Les15 unresolved sont les14 Conditions inchangées et7913.
Les320 exclusions antérieures,453 montures/familiers et31 Outils/Pioches
conservés sont préservés. Les333 IDs exclus restent résolvables dans le
catalogue, les anciens builds, la bibliothèque et les partages BP1.

Catalogue21776/hash
`61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`
inchangé. Seul fichier produit touché : `src/domain/equipmentOfferPolicy.ts`,
liste exacte readonly/frozen ; aucune heuristique globale, correction1175/38,
modification d'effet, condition, projection, stats, UI ou catalogue.

Preuves durables : fixture et tests `last-non-condition-offer`.
Ciblés d'offre **32/32** ; suite **350/351**, seul échec documentaire stale
préexistant `tests/ui-runtime-certification.test.ts:71` (ancien statut Search).
Build/typecheck, validate, strict **0** et boundaries PASS ; legacy **698** et
dynamic **30** inchangés. Aucune baseline/fingerprint/allowlist modifiée.

**VISUAL_DELTA = OFFER_ONLY**. Search Item Card conserve son jalon COMPOSITION
COVERED ; Search global reste NON COVERED. Témoins : Flûte8627 présente,
Bague du hibou9919 absente, Canne Hassukre13245 présente/13063 absente,
Arc de Mulic Bere2361 présent. Vite5175/Tauri actifs, sans contrôle du bureau.
**NEXT : retour humain sur ces résultats**, sans commencer les14 Conditions
ni décider pour7913. Roadmap/drift préexistants préservés. Aucun staging/commit/push.

## FINAL_CATALOG_OFFER_DECISION_2026_09_16

### Décision humaine et limite de portée

**EXCLUDE_FROM_OFFER :7913 — Le Diviseur (MJ).** Animagi (GM) est sa
localisation anglaise, pas un autre ID. Destination MJ/GM fortement corroborée
par les localisations du client ; aucune stat, aucun dégât, aucun effet build
démontré ; accessibilité joueur actuelle/historique non prouvée. L'absence de
recette seule n'a pas constitué une preuve d'exclusion.

L’audit descriptif préalable proposait **EXCLUDE_PROPOSED** sans l’appliquer.
Cette fiche historique portait EXCLUDE_PROPOSED : la présente décision humaine
la supersède pour l'offre, sans transformer les limites de preuve en certitudes.

Seul ajout produit : liste readonly/frozen **FINAL_CATALOG_OFFER_EXCLUDED_IDS =
[7913]** dans `src/domain/equipmentOfferPolicy.ts`, consommée par le mécanisme
existant. Aucun filtre dynamique par nom/type/MJ/effets absents. Les333 exclusions
antérieures et toutes les décisions KEEP restent inchangées.
Le catalogue, les critères bruts, la compatibilité anneau1/anneau2 et la
résolution des anciens IDs restent intacts. Bibliothèque et partages BP1 sont
testés sur les deux slots, sans toucher aux données utilisateur.

### Partition entièrement recalculée

Source21776, hash
`61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`.
Le diagnostic importe `isBuildEquipment`, `createEquipmentSearchIndex` et la
politique courants ; il reconstruit les4093 IDs compatibles depuis la source,
vérifie leur égalité d'ensemble avec l'univers audité puis partitionne les IDs.
La conservation est vérifiée contre les3759 IDs explicitement résolus du
registre OS/Pm, pas déduite d'un simple compteur ou de l'absence d'exclusion.
Provenance de ce registre vérifiée par SHA-256 :
`727b7729f6ade402f439adbb7fb2be6f0aad155c745ef326cb65014659c21f11`.

| Partition / offre | Avant | Après |
| --- | ---: | ---: |
| RESOLVED_KEEP | 3759 | 3759 |
| RESOLVED_EXCLUDED_SOURCE_ONLY | 333 | 334 |
| UNRESOLVED | 1 (7913) | 0 |
| Offre Search | 3760 | 3759 |
| Univers source audité | 4093 | 4093 |

**Retraits ={7913} ; ajouts ={} ;3759+334=4093 ; doublons0 ; manquants0.**
**CATALOG_AUDIT_RESOLUTION = 4093 / 4093. UNRESOLVED = 0.**
Les334 exclus restent présents/résolvables dans le catalogue. La source complète
21776 n'est ni réduite à3759 ni déclarée auditée intégralement. Cette clôture
porte sur les décisions de conservation/offre du périmètre4093, pas sur
l'obtenabilité live certifiée de chacun des KEEP ni toutes les dettes produit.

Contrôle d’ensemble réalisé avec le vrai code produit et le catalogue local.
Aucun Sync ni rafraîchissement source.
Tests portables : `tests/final-catalog-offer.test.ts` ; les tests des décisions
antérieures reconstruisent leurs checkpoints historiques sans modifier leurs
fixtures ni les preuves de leurs retraits exacts.

**VISUAL_DELTA = OFFER_ONLY.** « Le Diviseur » passe de[7913] à[] ; « Animagi »
reste[] (ce nom anglais n'était pas un alias de recherche du catalogue français).
Aucun changement de rendu de carte, layout, Conditions, S1, Weapon Info,
ItemSpecialEffect, modificateur de sort, tooltip ou alias. Search Item Card
COMPOSITION COVERED conservée ; Search global reste NON COVERED.

**NEXT = passe de clôture globale**, non démarrée. Aucun checkpoint Git dans ce
mandat. Roadmap et DOCUMENTATION_DRIFT_PENDING préexistants préservés.

### Validation de cette décision

- Ciblés offre/policy **35/35**, dont trois nouveaux tests : delta exact7913,
  recherche globale/anneaux et absence d'heuristique ; anciens builds,
  bibliothèque et partages BP1 dans les deux slots d'anneau.
- Suite complète **365/366** : seul échec documentaire stale préexistant
  `tests/ui-runtime-certification.test.ts:71`, reproduit avant modification
  (10/11 dans ce fichier). Aucune nouvelle régression observée ; le test stale
  n'est ni modifié ni neutralisé.
- Build/typecheck, ui:validate, ui:validate:strict et ui:boundaries PASS ;
  strict0, legacy698/dynamic30 inchangés. Aucune baseline/fingerprint/allowlist
  ni fixture historique modifiée.
- Aucun sous-agent : modification locale et séquentielle, sans branche
  indépendante utile. Aucun staging/commit/push.

## CATALOG_TECHNICAL_CLOSURE_2026_09_16

### Baseline finale et preuve de partition

Clôture technique locale, sans nouvelle décision ni modification produit.
HEAD `48deae85f88442879cb5e00019ac9eaf662e5128`, master ; UI consommée
`b297138a073cc1f00c1fdf026fdffdcfc375d1fa`. Catalogue21776, SHA-256
`61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`.

Le diagnostic importe le vrai code `isBuildEquipment`, l'index Search, la
policy et l'hydratation de build. Il reconstruit4093 IDs source compatibles,
les compare à l'univers audité portable, puis recoupe l'offre avec les3759
KEEP du registre de décisions OS/Pm dont le hash est contrôlé. Il vérifie la
différence exacte des exclusions précédentes plus7913, sans inférer KEEP
simplement depuis l'absence dans la policy.

| Partition exclusive | Nombre |
| --- | ---: |
| RESOLVED_KEEP / offre | 3759 |
| RESOLVED_EXCLUDED_SOURCE_ONLY | 334 |
| UNRESOLVED | 0 |
| Total source audité | 4093 |

**CATALOG_AUDIT_RESOLUTION = 4093 / 4093 ; UNRESOLVED = 0.**
3759+334=4093 ; zéro doublon/manquant/chevauchement. Les334 exclus sont
tous retrouvés par ID puis hydratés dans un slot compatible après sérialisation
et normalisation du build. Le catalogue en mémoire n'est pas muté.
L'offre ne change pas pendant cette clôture. Ce bilan n'affirme ni disponibilité
live certifiée de tous les KEEP ni résolution de toutes les sémantiques client.


### Architecture de la politique — PASS, aucun refactor

**EQUIPMENT_OFFER_POLICY_ARCHITECTURE = PASS.**

- Huit listes readonly/frozen, documentées par lot humain et provenance :
  certificats267, ChachasMJ2, décisions antérieures16, types masqués10,
  marqueurs techniques7, sans bénéfice build18, derniers non-Conditions13,
  Diviseur1. Somme334 ; unicité contrôlée **avant** dédoublonnage par Set.
- Un Set privé construit une fois ; lookup `has(id)` simple et efficace.
  Aucun filtrage par nom, ancienneté, type, condition ou absence de stats.
- Source de vérité produit unique : `src/domain/equipmentOfferPolicy.ts`.
  Un seul import/appel produit, dans `createEquipmentSearchIndex` de
  `src/domain/build.ts`, après la compatibilité équipement. Aucun second
  registre d'exclusion trouvé dans les sources produit.
- Compatibilité des slots, catalogue, `equippedItems`, bibliothèque et
  partages n'appliquent pas cette politique. Aucun filtrage destructif.
- Les fixtures de tests sont les preuves indépendantes des décisions,
  pas une seconde blacklist runtime. Aucun problème concret ne justifie
  de déplacer, fusionner ou réécrire ces listes.

### Test documentaire stale — cause et correction

L'ancien test Bonus Pano vérifiait sa promotion sans promouvoir Search, mais
exigeait une ancienne ligne unique « Recherche / choix / cartes d'équipement »
NON COVERED. La décision humaine du14 septembre a certifié **la carte seulement**
et scindé cette ligne ; le test gelait donc une forme documentaire devenue fausse.
Ce n'était pas une régression de carte ni une raison de promouvoir tout Search.

`ui-runtime-certification.test.ts` vérifie maintenant deux cellules de statut
distinctes, présentes chacune exactement une fois : Search Item Card =
COMPOSITION COVERED et Search global/choix/filtres = NON COVERED.
Les preuves et marqueurs Bonus restent protégés. Un nouveau test de sentinelles
rejette la promotion globale, la rétrogradation de carte, une ligne absente ou
une déclaration contradictoire. Un autre invariant vérifie les334 IDs uniques
des cohortes avant le Set ; aucun test neutralisé, fixture/baseline/fingerprint/
allowlist modifié. Les mentions d'échec dans les passes datées restent historiques.

### Couverture des grandes décisions

| Décisions vérifiées | Tests existants / invariant |
| --- | --- |
| Faux doublons, variantes choisies,12 Pattes | `equipment-offer.test.ts` : IDs, deltas et conservation des homonymes non décidés |
| 724 | `equipment-offer.test.ts`, `search-title-effect.test.ts` :11 retraits,10 conservés, omission compacte sans perte source |
| Montures/certificats, ChachasMJ, Kouin-Kouin | `mount-equipment-offer.test.ts` :267+2 retraits,308+143+2 conservés, hydratation |
| Types masqués, Outil/Pioche | `hidden-type-offer.test.ts` :10 retraits,31 conservés, boutons/OR/reset existants |
| Marqueurs techniques et objets sans bénéfice build | `technical-marker-offer.test.ts`, `empty-effects-offer.test.ts` : listes exactes7/18, aucune heuristique générale |
| Versions dégradées,1175, characteristic38, armes extrêmes | `last-non-condition-offer.test.ts` :13 retraits, quatre KEEP, contreparties et données intactes |
| Le Diviseur MJ | `final-catalog-offer.test.ts` : retrait exact7913, recherche et anciens builds/BP1 ; unicité globale334 |
| OS/Pm/PN/PG/PS/Pk/PO | `search-compact-card.test.ts`, `condition-issue-grid-contract.test.ts` : casse, tri-state, slots, remplacement, masquages bornés, wording |
| Classe95 /616 modificateurs, aliases | `item-spell-modifiers.test.ts`, `equipment-search-aliases.test.ts` : projections complètes et recherche |

### Cohérence documentaire, validations et limites

Les résumés actifs Catalogue, PROJECT_STATE, Search et Conditions sont recalés.
Les états3759/334/0 ne remplacent pas rétroactivement les tables des passes
datées. Effet724 : lot d'offre résolu et ligne cosmétique omise du compact,
source conservée, pas de noms de titres inventés. Vampyre/PO n'est pas Portée ;
Pk reste évalué ; OS/Pm et son wording sont validés humainement ; PN est masqué
sans satisfaction forcée. Montures résolues, Outil/Pioche visibles selon décision.

- Ciblés **152/152** ; suite complète **368/368**, aucun échec restant.
- Build/typecheck, ui:validate, ui:validate:strict **0** et ui:boundaries PASS.
  Legacy698/dynamic30 inchangés. Avertissements build de chunks/imports mixtes
  préexistants, non corrigés hors périmètre.
- Gouvernance/diff et empreintes finales : logs `governance.log`, `diff.log`,
  `before.json`, `after.json` et `delta.json` dans le dossier de clôture.
  Les écritures AppData éventuelles sont distinguées par hash/taille/mtime ;
  aucun Sync ni contrôle du bureau réel lancé par cette tâche.
- **VISUAL_DELTA = NONE** : uniquement deux tests et cinq documents modifiés,
  aucune source produit/CSS/UI modifiée. Pas de nouvelle QA optique nécessaire.
  Les anciennes réserves visuelles non explicitement levées (notamment724 et
  Outil/Pioche) ne deviennent pas acquises par ce simple passage des tests.
- **Search Item Card COMPOSITION COVERED ; Search global NON COVERED.**
  Les B restent locaux justifiés. PA/Wabbit, contraste light, tooltips riches,
  consumers dérivés et autres dettes hors catalogue restent différés.
- **DOCUMENTATION_DRIFT_PENDING = OUI** : roadmap utilisateur préservée,
  pas de déclaration de clôture documentaire totale. Aucun staging/commit/push.
- Sous-agents : aucun, tâche localisée et séquentielle sans gain indépendant.

**NEXT : prêt techniquement à soumettre un checkpoint Git borné à une nouvelle
autorisation humaine**, avec scope et réserves explicites, roadmap exclue.
Aucune opération Git ni prochain chantier commencé par cette clôture.
