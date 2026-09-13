# Candidate B — capacités numériques, prototype temporaire

Statut : AUDIT / HUMAN VALIDATION REQUIRED. Aucune promotion, aucun contrat UI
modifié. Les styles du prototype ont été restaurés dans chaque contexte isolé.

## Sources et méthode

- BuildPlanner : `648f9d29938776a2aecc1f7f10000d3b476d904d` ; UI installée et
  dépôt UI : `6c4c43407af0047df0036c42cd2a9941f646bc47`.
- Startup réussi ; AGENTS, modèle opératoire V2, PROJECT_STATE, statut frontend,
  BUILD_GEOMETRY, audit Typography Foundations, DS/registre/catalogue/playbook
  et statut UI consultés. Aucun statut canonique modifié.
- Captures Edge headless 152.0.4191.66, DPR 1, **pas des captures Tauri/WebView2**.
  Contextes neufs : 1920×1040, 2560×1387, 3840×2080. Aucune prise de contrôle
  du bureau ; aucun accès à un profil utilisateur existant.
- Source : app réelle sur Vite 5175, garde DEV Sync déjà actif. Réseau limité
  aux GET/HEAD du serveur local. Aucun appel Sync, aucune écriture AppData.
- Même témoin assemblé en mémoire depuis les items du catalogue (21 748 entrées),
  dont Daïgoro et Comte Harebourg ; 87 lignes de relevé, 12 champs Allocation,
  champ Niveau, FM PA/PM, Tags ; Search « Dofus », 40 lignes S1 rendues.
- Les quatre quick filters montrés utilisent le **vrai composant**, avec des
  props de témoin `9999`, `-9999`, `0`, `120` injectées uniquement dans le contexte
  isolé. Ces props ne filtrent pas les résultats : les cartes restent identiques.
  Ce n'est pas un test fonctionnel de la requête « PA ≥ 9999 ».
- Fontes réellement sélectionnées vérifiées par CDP : Roboto-Bold 700,
  Roboto-Medium 500, Roboto-Black 900. Aucun 600/650/800 ajouté au prototype.
  A conserve le rendu canonique, dont le 800 existant résolu sur Black.
- Pistes et typographies temporaires par styles DOM seulement ; aucune modification
  de CSS produit, de node_modules ou de package. Gaps, pigments, bordures, rayons,
  filtres et dimensions d'images contrôlés sans différence non autorisée.
- Sous-agent Luna / high, lecture seule : inventaire indépendant des capacités,
  bornes et consumers. Résultat utile pour distinguer capacité et domaine ; preuves
  critiques relues par le main, qui a réalisé les mesures et l'intégration.

Preuves détaillées et helper reproductible hors dépôt :
`D:\Temp\BuildPlanner-typography-capacity-2026-09-12\` :
`compare.cjs`, `measurements-1920.json`, `measurements-2560.json`,
`measurements-3840.json`, `summary.json`, six captures A/B/C.

## NUMERIC_TRACKS — contrats et consumers

Les largeurs suivantes sont à la référence 1920. Fonte actuelle Data12/700,
candidate Data14/700 ; séparateur fr-FR **U+202F**, signe négatif **ASCII U+002D**.
Les nombres tabulaires sont mesurés par Range/boîte DOM, sans remplacer la vraie
chaîne formatée par une approximation Canvas. Le `%` de S1/Bonus/relevés reste
dans le libellé, hors piste numérique.

| Consumer | Piste actuelle | Enveloppe réellement déclarée | Maximum typographique B à 1920 | Marge actuelle B | Test C |
| --- | ---: | --- | ---: | ---: | --- |
| Bonus Pano | 30 | +9 999 / -999 | 33,875 | -3,875 | 36 |
| Stats principales / secondaires | 36 | +99 999 / -9 999 | 41,90625 | -5,90625 | 44 |
| Dommages / Résistances | 36 | même capacity-5 | 41,90625 | -5,90625 | 44 |
| FM globale | 36 | même capacity-5 | 41,90625 | -5,90625 | 44 |
| Allocation Total (icône roomy 24) | 36 | même capacity-5 | 41,90625 | -5,90625 | 44 |
| Allocation équipement + puissance | 36 | piste partagée capacity-5 ; pas de clamp métier | 41,90625 pour l'enveloppe de piste | -5,90625 | 44 |
| Quick filter | 36 | pas de maximum métier déclaré ; témoin ±9 999 | 39,390625 | -3,390625 | 40, non suffisant à 2560 |
| DcField number-dense, Allocation | 48 extérieur / 30 utile | 3 chiffres ; signe non garanti | 24,109375 pour 999 | +5,890625 utile | 48 conservé |
| DcCompactLabeledNumber, Niveau | 48 numérique, sans padding | capacity-3 ; domaine réel 1…200 | 24,109375 pour 999/200 tabulaires | +23,890625 | 48 conservé |
| Search S1 | max-content, non bornée par 30/36 | pas d'enveloppe fixe | témoin 1 000 : 33,875 | piste intrinsèque 33,875 | aucune piste modifiée |
| Budget Allocation | intrinsic, nombre / nombre | deux quantités, pas une capacity-5 | format propre `995 / 995` | pas de piste fixe à augmenter | inchangé |
| Conditions | expression + valeur actuelle intrinsèques | pas de borne numérique de présentation | aucun pire cas contractuel fini certifiable | N/A | pas de nouveau prototype Conditions |

Sources vérifiées :

- UI `src/compositions/denseStatLineContract.ts:17` : enveloppes positives et
  négatives explicites ; `denseStatLine.css:8` et `:20` : mapping/pistes.
- UI `src/tokens/theme.css:78`, `:115` : champs 48, pistes 30/36 ;
  `src/materials/frost.css:381`, `:409`, `:437` : compact et champ number-dense.
- BP `src/App.vue:5414`, `:5459`, `:5472`, `:5520`, `:5919`, `:5989`,
  `:6215`, `:6231` : consumers et formats ; `:1804`, `:1808` : fr-FR.
- BP `src/style.css:3434` : Search max-content/subgrid ; `:6000` : Allocation.
- BP `src/compositions/characteristicFieldButton.ts:10` : nombres finis sans
  borne ; `src/components/CharacteristicFieldButton.vue:46` : partition extérieure.
- BP `src/compositions/buildGeometry.ts:45`,
  `src/compositions/useBuildGeometry.ts:24` : projection.

**Capacité contractuelle ≠ domaine métier ≠ valeur témoin.** Les totaux du build
et la FM ne sont pas globalement clampés aux enveloppes graphiques. Les maxima
de Buff/Capped ne constituent pas un clamp. Base Allocation est limitée au budget
lors de l'édition ; Parcho à 0…100 ; Niveau à 1…200 (`App.vue:3754`, `:3793`).
Un état importé/corrompu hors enveloppe ne devient pas garanti par cet audit.

Les valeurs issues du témoin (3 390 PDV, 2 340 Vitalité, 2 400 Pods, 1 000 Initiative
Search) tiennent déjà souvent en B brute. Cela **ne valide pas** les anciennes
pistes sur `99 999`. Les 21 748 entrées chargées ne sont pas un recensement exhaustif
de tous les builds atteignables : aucune borne de domaine n'est inventée.

Autres formats inventoriés, sans assimiler leurs contrats à Data : filtres détaillés
36px / 10/850 (`style.css:811`), éditeurs FM 66px / 12/900 (`:3890`), ranges d'arme
avec séparateurs/unités, durées/octets Sync. Ils restent hors retouche. Tags ne
déclare pas de piste numérique. Conditions est inventoriée mais non recertifiée
par les captures de ce test.

## Projection typographique

Chaque longueur part de sa référence, puis `round(reference × viewport/1920)` :
aucune dérivation depuis un font-size déjà arrondi.

| Rôle candidat | 1920 taille / mono / multi | 2560 | 3840 |
| --- | --- | --- | --- |
| Heading 900 et Data 700 | 14 / 14 / 21 | 19 / 19 / 28 | 28 / 28 / 42 |
| Body 500 | 12 / 12 / 18 | 16 / 16 / 24 | 24 / 24 / 36 |

A reste entièrement canonique. Aucun élargissement de line-box pour corriger
un clipping. Les comportements locaux Search S1/armes ne sont pas normalisés.

## CAPACITY_3

| Viewport | Champ extérieur | Padding horizontal par côté | Bordures totales | Place utile | `999` candidat | Marge |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1920 | 48 | 8 | 2 | 30 | 24,109375 | 5,890625 |
| 2560 | 64 | 11 | 2 | 40 | 32,703125 | 7,296875 |
| 3840 | 96 | 16 | 2 | 62 | 48,203125 | 13,796875 |

PASS : **conserver les champs**. La piste Niveau offre 48/64/96 sans padding
interne et sans bordure propre, donc davantage de marge. Le nombre est centré.
La coque Niveau 114 et les coques de champs restent inchangées à la référence.

`-999` mesuré séparément, hors garantie capacity-3 : 29,625 / 40,203125 /
59,234375. Il dépasserait le champ à 2560 de 0,203125, mais Base/Parcho/Niveau
ne l'autorisent pas. Ce n'est pas un motif d'élargissement de ces consumers.

## CAPACITY_4

Ancien 30 ; candidat **36**, plus petit multiple de 4 couvrant les trois mesures.
32 ne suffit pas. Les deux extrémités contractuelles ont été mesurées.

| Viewport | C piste | `9 999` réel | Marge | `-999` réel | Marge |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1920 | 36 | 33,875 | 2,125 | 29,625 | 6,375 |
| 2560 | 48 | 45,96875 | 2,03125 | 40,203125 | 7,796875 |
| 3840 | 72 | 67,75 | 4,25 | 59,234375 | 12,765625 |

PASS. `-9 999` est hors enveloppe capacity-4 et ne tient pas en 36 ; il n'est
pas omis des mesures, mais ne doit pas être transformé en exigence de ce contrat.

## CAPACITY_5

Ancien 36 ; candidat **44**, plus petit multiple de 4 couvrant les trois mesures.
40 ne couvre même pas `99 999` à 1920.

| Viewport | C piste | `99 999` réel | Marge | `-9 999` réel | Marge |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1920 | 44 | 41,90625 | 2,09375 | 39,390625 | 4,609375 |
| 2560 | 59 | 56,875 | 2,125 | 53,453125 | 5,546875 |
| 3840 | 88 | 83,8125 | 4,1875 | 78,78125 | 9,21875 |

PASS. `-99 999` est hors enveloppe : 47,421875 / 64,359375 / 94,84375,
supérieur aux pistes C. Ce n'est pas couvert par le nom capacity-5.

## QUICK_FILTER

| Viewport | Ancienne icône/valeur | Prototype icône/valeur | Coque inchangée | Image inchangée | `-9 999` réel | Marge C |
| --- | --- | --- | --- | --- | ---: | ---: |
| 1920 | 28/36 | 24/40 | 64×32 | 20×20 | 39,390625 | +0,609375 |
| 2560 | 37/48 | 32/53 | 85×43 | 27×27 | 53,453125 | **-0,453125** |
| 3840 | 56/72 | 48/80 | 128×64 | 40×40 | 78,78125 | +1,21875 |

Les images chargées restent entièrement dans leur piste, centrées avec
2 / 2,5 / 4px de réserve latérale. Pas de collision image/texte observée.
Le 20px est la taille réelle de l'icône d'action consommée ici, pas l'icône dense18.

Le shell partitionne sa largeur **extérieure** (bordure incluse). La marge du
texte négatif est déjà très faible à 1920. À 2560, `scrollWidth` arrondi peut
masquer l'échec de 0,453125 : le verdict repose sur la mesure subpixel réelle,
pas sur un arrondi de ce compteur.

Les valeurs 0, +9999, -9999 et 120 ont été mesurées avec le vrai formatter.
Le minimum multiple de 4 couvrant **ce témoin ±9999 aux trois résolutions**
serait **44**. Cela demanderait une autre partition du shell ; **non appliquée**,
la réduction icon-track autorisée étant seulement 28→24. Et 44 ne garantirait
toujours pas toutes les valeurs finies que la machine d'état accepte : aucune
borne métier générale n'est déclarée. Pas de clamp ajouté.

## Variantes et captures

Toutes à 1920×1040, mêmes données/cadrages ; seuls les métriques/poids de typo
et, pour C, les pistes autorisées changent. Les matériaux animés peuvent être
à des phases différentes, sans modification de leurs paramètres.

| Variante | Build / panneaux | Search / quick |
| --- | --- | --- |
| A — référence | [A build](D:/Temp/BuildPlanner-typography-capacity-2026-09-12/A-build.png) | [A Search](D:/Temp/BuildPlanner-typography-capacity-2026-09-12/A-search.png) |
| B — brute | [B build](D:/Temp/BuildPlanner-typography-capacity-2026-09-12/B-build.png) | [B Search](D:/Temp/BuildPlanner-typography-capacity-2026-09-12/B-search.png) |
| C — pistes 36/44/40 | [C build](D:/Temp/BuildPlanner-typography-capacity-2026-09-12/C-build.png) | [C Search](D:/Temp/BuildPlanner-typography-capacity-2026-09-12/C-search.png) |

A offre davantage de blanc autour des relevés. B rend les données plus présentes
mais sa valeur quick négative est serrée/coupée et les extrémités contractuelles
ne tiennent plus dans 30/36. C rétablit ces enveloppes denses sans tasser les
labels témoins ; il ne change pas l'espace vide de FM/Tags (peu de contenu).
La direction reste intéressante perceptuellement, malgré les deux réserves
techniques détaillées ici. Aucune variante n'est choisie à la place de l'humain.

## GEOMETRY_IMPACT

- Panneaux gauche/droit : 416×1016, 555×1355, 832×2032, identiques A/B/C
  pour chaque viewport. Gaps, nombre de colonnes, icônes, champs conservés.
- À 1920, hauteurs de blocs A=B=C : principales124, secondaires102, dommages146,
  résistances190, Allocation330, FM646, Tags376. Les lignes denses restent18,
  les lignes Allocation32 ; il ne faut pas confondre ces pistes avec le line-box14.
- Capacity-5 : place du label dense 125→117 à 1920, 167→156 à 2560,
  251→235 à 3840. Le plus exigeant du témoin, `% Do Distance`, fait
  89,25 / 121,109375 / 178,484375 : marges C 27,75 / 34,890625 / 56,515625.
- Allocation : les champs Base/Parcho restent ancrés, 48/64/96. L'augmentation
  de la piste équipement et du Total consomme deux fois de la place dans le
  triplet principal ; labels toujours intégraux sur les six lignes.
- Bonus : carte Daïgoro 200×573 à 1920, identique A/B/C ; mini-slots40,
  image/padding inchangés. La piste gagne6 et le label perd6 ; aucun nouveau wrap.
- Search : huit cartes de 192/256/384, positions/modules/coques quick inchangés.
  La hauteur intrinsèque de première rangée passe 549→555, 729→737,
  1096→1108 (A→B=C), issue de deux headings de section plus hauts,
  pas d'une nouvelle règle de layout. La capacité-fit ne l'augmente pas davantage.
- Search S1 conserve son max-content : valeur témoin1000 de 29,03125→33,875 à
  1920. Aucune substitution par capacity-4/5 ; aucune résolution du D wrap.
- 87 lignes de relevé et 40 S1 par résolution : pas de nouvelle ellipsis,
  troncature horizontale de label ni ligne S1 supplémentaire sur ces témoins.
  Cela ne certifie pas tous les labels/armes/imports possibles.
- Dofusteuse Body reste six lignes, line-box18 à 1920 ; la distribution des mots
  change avec Medium. Aucun contenu supprimé. Titres existants mono/multiligne
  conservent leur comportement naturel.
- **0 fraction sur les rectangles structurels contrôlés**, pour A/B/C et les
  trois résolutions : panneaux, stage, cartes, slots, mini-slots, quick filters.
  Les avances de glyphes et les pistes max-content Search restent naturellement
  fractionnaires et ne sont pas reclassifiées en erreur Geometry.

## ACCENTS / clipping : REAL_CORPUS ≠ EXTREME_PROBE

À 1920 : aucun clipping détecté sur les 127 libellés Data témoins, A/B/C.

À 2560, B et C : la sonde de baseline/encre signale 16 occurrences de libellés
denses (11 textes distincts) avec un bas d'encre 1px au-delà du line-box19 et
`overflow:hidden` : Prospection, Critique, Sagesse, Intelligence, Agilité,
Esquive PA, Esquive PM, % Critique, Ré Critique, Dommages, Do Critique.

Une vérification indépendante sur le **vrai élément Prospection** compare le
recadrage raster avec son overflow d'origine, puis overflow visible temporaire,
sans changer la hauteur, les métriques ni le placement. Résultats :

| Résolution | A pixels d'encre récupérés | B | C |
| --- | ---: | ---: | ---: |
| 1920 | 0 | 0 | 0 |
| 2560 | 0 | 4 | 4 |
| 3840 | 5 | 10 | 10 |

Ce sont de très petites différences d'encre/anticrénelage en bas de glyphes,
pas une ligne entière masquée. Elles empêchent néanmoins de certifier « aucun
clipping ». Le cas 3840 existe déjà dans A ; le 2560 est nouvellement exposé
par Data19. La sonde suggère 2px de débordement d'encre dans C à 3840.
Les autres occurrences signalées ne sont pas toutes certifiées pixel par pixel.
Search, dont le texte n'a pas le même clipping caché, n'est pas marqué coupé
par cette sonde. Les paires `*-Prospection-clipped.png` / `*-visible-probe.png`
sont conservées dans le dossier de preuves.

EXTREME_PROBE : `É À Ç` à14/700 a une encre de16px pour une line-box14 dans
la sonde. Ce cas est distinct du corpus réel ci-dessus. **Aucune line-box n'a
été agrandie**, ni pour cette sonde, ni pour les minuscules/descendantes réelles.

## VIABILITY

**Candidate B capacity-fit techniquement viable : NON, pas encore au sens
strict des critères multi-résolution demandés.** Ce n'est pas un rejet de Data14.

1. Capacity-4=36 et capacity-5=44 sont suffisantes sur leurs enveloppes et aux
   trois résolutions. Capacity-3 et Niveau ne nécessitent pas d'élargissement.
2. Quick40 échoue de0,453125px à2560 sur le témoin demandé -9999. Ne pas
   réduire silencieusement l'icône au-delà de l'autorisation24.
3. Le clipping réel très léger à2560 empêche la certification sans clipping,
   même indépendamment du quick. Le traiter demanderait une décision séparée ;
   aucun correctif de line-box/overflow introduit ici.
4. Aucun pire cas général fini n'est déclaré pour les quick filters et plusieurs
   valeurs métier. Les enveloppes graphiques restent des garanties bornées.

Pas de changement de DS, pas de promotion, pas de correction du wrap Search.

## Validation, restauration et Git

- 18 états mesurés : 3 variantes × 2 cadrages × 3 résolutions ; six captures finales.
- Aucun pageerror JS, aucun overlay d'erreur Vite, aucun nouvel échec réseau/console
  pendant A/B/C. Le chargement initial avait déjà 57 erreurs404 côté build,
  60 après ouverture Search ; nombre inchangé entre variantes, pas de404 de fonte.
  Elles ne sont ni masquées ni corrigées par ce prototype.
- 0 différence non autorisée dans les propriétés protégées. Styles originaux
  restaurés et métriques canoniques revérifiées avant fermeture de chaque contexte.
  Les props quick de témoin ont aussi été restaurées. Vite existant non arrêté.
- Aucune suite complète nécessaire : aucun fichier produit, package ou DS modifié.
- Seul ajout dans le repo : **ce rapport autorisé**. Aucun changement PROJECT_STATE,
  FRONTEND_IMPLEMENTATION_STATUS ou audit précédent.
- Roadmap SHA-256 avant/après :
  `49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
- Audit typo préexistant SHA-256 avant/après :
  `0475628EB2D55225BCFD57324F131122C3C11E449D121C160748122860F66C72`.
- UI inchangé/propre ; HEAD BP/UI inchangés ; staging vide ; aucun commit/push.

HUMAN_VALIDATION_REQUIRED : **OUI**, sur les captures comparatives. Toute adoption
ou nouvelle solution pour les réserves ci-dessus exige une passe distincte.
