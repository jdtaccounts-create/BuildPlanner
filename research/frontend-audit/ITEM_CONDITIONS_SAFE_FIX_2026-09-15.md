# Conditions sûres — correction bornée du 15 septembre 2026

## État courant — clôture documentaire du16 septembre2026

Les décisions d'offre/projection sont entièrement résolues : **4093/4093,
3759 KEEP,334 exclus source-only,0 UNRESOLVED**, selon le
[registre final](ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#catalog_technical_closure_2026_09_16).
Cela ne signifie ni que tous les critères client sont décodés, ni que les
conditions inconnues deviennent satisfaites. True/false/null restent distincts.

| Critère / famille | Décision courante appliquée |
| --- | --- |
| PG / PS | Classe/sexe existants, sensibles à la casse ; évaluation tri-state après équipement |
| Pk | Nombre de pièces supplémentaires de panoplie ;87 trophées, wording existant conservé volontairement |
| PO Vampyre | Possession inventaire, pas Portée ; six objets conservés, donnée brute et inconnu préservés |
| Quêtes/alignement/métiers/kamas/calendrier et BI/Sc/PX | Masquage compact des codes exacts déjà décidés ; aucune suppression de feuille ni nouvel état |
| PN | Cinq objets conservés, nom du personnage masqué au compact ; pas de correction sémantique historique |
| OS | Égalité de panoplie sur les neuf slots occupés0–7/15 ; Dofus/trophées/pet libres, contexte après remplacement |
| Pm | Masqué uniquement pour19105, expression et null conservés ; pas de contexte carte ajouté |

Validation humaine OS Ankarton/Pm/wording OS acquise ; wording Pk volontairement
conservé. Aucun delta produit dans cette clôture, aucune nouvelle validation
optique affirmée. Search Item Card COMPOSITION COVERED / Search global NON COVERED.

**Historique ci-dessous :** chaque section décrit sa propre passe datée.
Ses compteurs, NEXT, réserves et résultats de tests ne sont pas l'état courant ;
le NEXT actif appartient à PROJECT_STATE. Le dernier7913 hors Conditions est
désormais exclu par sa décision séparée, pas par une règle Conditions.
DOCUMENTATION_DRIFT_PENDING reste OUI ; roadmap hors ownership.

## Mandat et provenance

Décision humaine : uniquement PG/PS, conservation true/false/null jusqu'aux
consommateurs et maintien des critères de quête dans l'expression. Aucun autre
token évalué, aucune exclusion, aucune source d'état nouvelle. Aucun commit/push.

- HEAD de départ : `48deae85f88442879cb5e00019ac9eaf662e5128`, master.
- UI consommée : `b297138a073cc1f00c1fdf026fdffdcfc375d1fa`, inchangée.
- Catalogue local :21776 objets ; SHA-256
  `61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`.
- Offre3798, universe équipement4093, dont295 exclusions source-only.
  Répartition de l'audit initial55 : A0/B6/C24/D11/E14.
- Recalage antérieur : section `HIDDEN_TYPES_OFFER_DECISION_2026_09_15` de
  [l'audit catalogue](ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md).

Sources client identifiées par l'audit précédent :
[BreedItemCriterion.as](https://github.com/HadesFR/DofusInvoker/blob/f224f6f0b3b9db8a554917b326d1d2bedaf3a795/com/ankamagames/dofus/datacenter/items/criterion/BreedItemCriterion.as)
(SHA-256 `20df593db8ae0ae0da895c044a0c5c63979cf602c6d9c42c22b26ac8f81cc6e6`) et
[SexItemCriterion.as](https://github.com/HadesFR/DofusInvoker/blob/f224f6f0b3b9db8a554917b326d1d2bedaf3a795/com/ankamagames/dofus/datacenter/items/criterion/SexItemCriterion.as)
(SHA-256 `77214cd178b506ee0909d4ec6353802fd44e0eedcb244bb25e893a6255dedaef`),
révision `f224f6f0b3b9db8a554917b326d1d2bedaf3a795`. Lecture locale, aucun réseau
ni Sync pour cette correction. PG lit `infos.breed` ; PS lit `infos.sex`,
1=femme,0=homme. PS ne doit jamais être confondu avec Ps (alignement).

## Correction et frontière

`src/App.vue`, moteur déjà utilisé par les conditions équipées et les previews :

- PG → classe, dérivée de `state.classKey` via les IDs de `CHARACTER_CLASSES` ;
- PS → sexe, dérivé de `state.gender` (`male=0`, `female=1`) ;
- classe/sexe indisponible → null, sans inventer un zéro ni un état enregistré ;
- aucune nouvelle entrée de `BuildState`, aucun changement de formatter C8 ;
- contexte de preview après équipement/replacement inchangé, y compris les
  caractéristiques apportées par l'item lui-même, Pk et les autres stats.

Le parseur récursif ET/OU existant est conservé. `itemConditions` ne retire plus
les atomes Qa/Qf/Qo : opérateurs, parenthèses et valeurs restent dans la chaîne
source, décomposée par le même moteur. Aucun AST alternatif ni moteur de quête.
Les feuilles de quête retournent null ; elles ne deviennent jamais satisfaites
par simple omission. Une expression réellement absente n'impose pas de condition.

`itemConditionEvaluation` expose le résultat complet et les issues, avec les
critères séparés du seuil de niveau préexistant. `itemConditionIssues` demeure
sa projection d'échecs connus pour les alertes équipées : liste vide ne signifie
pas « tout satisfait ». La classe de preview dépend explicitement du tri-state :
true → satisfied, false → failed, null → aucune de ces classes.

Les lignes connues ont un booléen nullable ; les quatre consommateurs détaillés
comparent `=== true` / `=== false`. Une valeur absente n'est pas formatée comme0.
Les lignes restent une projection partielle, pas l'expression complète : pas de
nouveau rendu des feuilles inconnues. Aucun connecteur et/ou orphelin vers une
feuille filtrée, ni liaison inventée à travers elle.

Le modèle complet Search conserve `conditionExpression` et `conditionValidity`,
dont null explicitement ; les champs sont conservés dans le modèle, pas affichés
comme une nouvelle section. Le compact reçoit seulement `criteria.issues` :

- inconnu seul ou vrai connu ET inconnu → aucun signal ;
- faux connu ET inconnu → uniquement le faux connu ;
- vrai connu OU inconnu → satisfait ; faux connu OU inconnu → inconnu ;
- le niveau trop élevé garde son signal séparé, sans devenir un faux échec de quête.

Ni CSS, ni `SearchRichItemCard.vue`, ni Conditions compact, ni UI commune modifiés.
Le Danger, l'aria, les séparateurs et les icônes existants sont réutilisés. Pas
d'icône de classe/sexe inventée : le warning commun et son nom accessible suffisent.

## Populations réellement résolues

Vérification de chaque atome des55 items avec le code produit actuel, puis
2090 contextes =55 ×19 classes existantes ×2 sexes. Parmi les10 atomes PG/PS
nouvellement pris en charge (8 IDs), seuls six items n'ont aucun autre critère
inconnu. Chacun a un cas satisfait et un cas échoué ; aucun cas null sur ce domaine.

| ID | Nom | Expression entièrement prise en charge |
| ---: | --- | --- |
| 1499 | L'Enutrofion | PG=3 |
| 6506 | Anneau du Mineur Gogorifiant | PG=3 |
| 6660 | Chapeau du Marié | PS=0 |
| 6662 | Chapeau de la Mariée | PS=1 |
| 6839 | Épée de Yingnitié | PG=6&PS=0 |
| 6840 | Épée de Yanguru | PG=6&PS=1 |

Ces six items passent de B à A dans **la classification sémantique de l'audit
conditions**, pas dans une nouvelle certification frontend. Les12237/12238
(Amourlettes Hernel/Hernelle) restent unresolved : leur PS est évalué mais
Qf=714 reste inconnu. Le retrait du stripping n'est pas une résolution de quête.

| Partition exclusive | Avant | Après |
| --- | ---: | ---: |
| RESOLVED_KEEP | 3707 | 3713 |
| UNRESOLVED | 91 | 85 |
| RESOLVED_EXCLUDED_SOURCE_ONLY | 295 | 295 |
| Offre | 3798 | 3798 |

**3713 +85 =3798 ; +295 =4093**, chevauchements0, manquants0, aucun ajout/retrait.
Le lot conditions devient A6/B0/C24/D11/E14 :49 non résolus dans ce lot,36 ailleurs.
Les295 exclus
restent résolvables/hydratables depuis la source. Aucun autre groupe reclassé.

Quêtes conservées :8513,12237,12238,19105,19482,22027,23501,23522,25235,29110.
Les sept auparavant vidées :8513,19482,22027,23501,23522,25235,29110. Leurs
expressions sont désormais non vides et évaluées null, structure ET/OU intacte.

## Validation technique et visuelle

- Ciblés Search/compact/titres/labels :52/52 ; six nouveaux tests Conditions.
  Corpus10 quêtes, sept anciennes expressions vides, table complète ET/OU,
  missing-state, self-satisfying, PG/PS, niveau séparé, aria, Pk87 et PO6 protégés.
- Suite avant :329/330 ; finale :335/336. Seul échec final : test documentaire
  stale `tests/ui-runtime-certification.test.ts:71`, déjà présent avant la passe.
  Un run intermédiaire a relevé l'extraction d'un helper de libellés incompatible
  avec la sentinelle C8 : extraction retirée, appels canoniques conservés,
  aucune modification du registre ni de ce test pour masquer l'échec.
- Build/typecheck PASS ; avertissement de taille de chunks existant non traité.
- ui:validate et ui:validate:strict PASS :0 erreur, legacy698/dynamic30 inchangés.
- ui:boundaries PASS. Aucune baseline/fingerprint/allowlist modifiée.
- governance:check et git diff --check PASS après documentation.
- Diagnostic `verify.cjs` importe le vrai index et extrait les vrais helpers
  App pour certifier provenance, ensembles et comportements, sans logique copiée.
- QA Edge headless isolée, aucune commande souris/clavier sur le bureau réel :
  42 captures avant et42 après, dark/light ×1920/2560/3840 ; aucune erreur JS,
  aucun overflow horizontal,0 fraction parmi168 métriques de cartes après.
  Treize scénarios runtime supplémentaires vérifient les changements de classe/
  sexe, null au modèle, absence du bloc pour inconnus seuls, présence/aria pour
  les vrais échecs et contenu Sagesse mixte inchangé.

**VISUAL_DELTA = PRESENT ; HUMAN_VISUAL_VALIDATION_REQUIRED = OUI.**
Treize des42 captures comparées sont byte-identical, donc aucune affirmation
globale NONE. Delta fonctionnel certain : Danger apparaît désormais pour PG/PS
incompatibles, avec le contrat compact existant. Les autres écarts optiques
mineurs ne constituent pas une certification byte-identical.

Amourlette Hernel, PS vrai/Qf inconnu :0 section Conditions, contenu112px inchangé
à1920. Sa coque peut s'étirer112→147px parce que la même ligne de grille contient
Hernelle, désormais PS faux avec signal. C'est l'étirement de grille existant,
pas un bloc Conditions vide ni un nouveau padding ; aucun layout modifié.

Tauri9600 et Vite5175 sont restés disponibles ; aucun contrôle du bureau.
Le serveur temporaire préexistant garde l'anti-Sync en mémoire lors du HMR.
Témoins humains : L'Enutrofion (Enutrof/Iop), Chapeau du Marié (homme/femme),
Amourlettes (échec sexe ou inconnu quête), Scalpel de Bworknroll (inconnu seul).

## Intégrité et suite

Roadmap, UI, catalogue/AppData, offre et changements antérieurs préservés.
Empreintes avant/après et liste des seuls fichiers de cette passe dans les
diagnostics. Aucun staging/commit/push. DOCUMENTATION_DRIFT_PENDING reste OUI.

Contre-relecture indépendante Terra/high en READ-ONLY, sans récursion :
consommateurs tri-state et connecteur orphelin ; preuves relues et intégrées par
le main. Guide frontend-testing-debugging utilisé pour la QA isolée.

NEXT : retour humain sur le signal existant déclenché par les critères désormais
évalués. Aucun autre critère/état de quête, aucune exclusion ni autre population
catalogue à traiter sans nouveau mandat.

## Conditions non-build et tri des16 — décision du15 septembre 2026

Cette nouvelle passe supersède le NEXT précédent. La validation humaine PG/PS
est acquise dans le mandat. Aucun autre comportement du moteur n'est modifié.

### Frontière de projection compacte

Décision humaine : conditions non-build conservées dans les données mais masquées
du compact. Liste exacte et sensible à la casse dans
`src/compositions/searchCompactCard.ts` :

| Famille | Codes masqués uniquement dans Search compact |
| --- | --- |
| Quêtes / objectifs | Qa, Qf, Qo |
| Alignement | Pa, Ps — pas PS |
| Métiers / kamas | PJ, PK — pas Pk |
| Calendrier | SG, Sd |
| Marqueurs techniques/contextuels audités | BI, Sc, PX |

**Clarification humaine « option 1 » : SG/Sd sont inclus dans ce seul masquage.**
Leur parsing, leurs valeurs brutes et leur évaluation restent inchangés. Aucune
horloge ni état de quête/alignement/métier/kamas ajouté. PN, OS, Pm et tout autre
code restent hors de la politique ; aucun filtre générique des inconnus.

La politique filtre les échecs exposés au signal compact avant dédoublonnage
et construction de l'aria. Zéro échec pertinent → null : le `v-if` préexistant
retire intégralement le bloc, sans texte, warning, séparation ou gap réservé.
Le modèle complet reste intact pour les autres consumers. App.vue, parseur,
moteur tri-state et tous les contextes après équipement sont byte-identical.
Un inconnu reste null ; un vrai échec utile reste visible selon le moteur ET/OU
existant. Les codes internes Sc/PX ne sont toujours pas décodés.

Dans le snapshot actuel, ces codes étaient déjà non évaluables et silencieux.
La politique rend cette omission explicite sans nouvel état ou succès artificiel.
Les tests injectent aussi des échecs non-build pour protéger le filtrage et son
aria indépendamment de cette absence actuelle d'issues.

### Tri borné des16

Population exacte : les16 fiches couvrant les19 atomes D de l'audit technique,
pas seulement les11 items initialement classés D. Aucune généralisation au catalogue.
La présence de stats/dégâts décide ce lot, jamais le nom, la condition ou le scénario.

| Décision | IDs | Preuve de contenu utile / absence |
| --- | --- | --- |
| KEEP — statistiques | 2154,2155,10830,10836,10846,10971 | Résistances ; Vitalité/PA ; stats de capes/amulette ; Pods réels du Sac ripant |
| KEEP — dégâts/vol de vie d'arme | 2156,8575,19637 | Vol Neutre41–60 ; dommages/vol Feu et stats ; dommages Neutre2–3 |
| EXCLUDE — aucun effet | 9396,15660,18145,18146 | Aucun bonus ni dégâts ; la seule fiche d'arme des Couteaux ne constitue pas une ligne de dégâts |
| EXCLUDE — effets techniques seuls | 15157,19639,19641 | 812 compteur /981 liaison personnage ;2818 fabrication coopérative impossible |

Les sept IDs exclus rejoignent uniquement la liste typée
`TECHNICAL_MARKER_OFFER_EXCLUDED_IDS` dans `equipmentOfferPolicy.ts`.
Aucune règle dynamique « sans stats = exclure ». Les295 exclusions antérieures
et tous les KEEP antérieurs sont conservés. Source21776/hash61169e5d…c1f21,
UI b297138a…d1fa et résolution des anciens builds inchangés.

### Recalcul exclusif

| Partition | Avant | Après |
| --- | ---: | ---: |
| RESOLVED_KEEP | 3713 | 3741 |
| RESOLVED_EXCLUDED_SOURCE_ONLY | 295 | 302 |
| UNRESOLVED | 85 | 50 |
| Offre | 3798 | 3791 |

**3741 +50 =3791 ; +302 =4093 ; doublons0, manquants0.** Différence d'offre
exactement9396,15157,15660,18145,18146,19639,19641 ; aucun ajout.
Les302 exclus restent dans la source et sont hydratables dans les slots existants.

Les28 nouveaux RESOLVED_KEEP :758,778,1331,1698,1702,1703,1704,2118,2119,
2367,2368,3204,3205,8513,10830,10836,10846,10971,12237,12238,18691,19482,
19637,22027,23501,23522,25235,29110. Il s'agit de la **résolution produit de
leur conservation et projection compacte**, pas d'une résolution du sens client
ni de leur évaluation, toujours nullable si une condition non-build intervient.

Quatorze items du lot conditions restent unresolved :

- PN :2154,2155,2156,6713,8575 ; quatre appartiennent aux neuf KEEP techniques ;
- Pm :19105, dont les Qa/Qo sont masqués mais dont Pm reste hors décision ;
- OS :27265,27266,27267,27268,27278,27280,27282,27284.

Les36 autres unresolved ne changent pas. SG/Sd,BI,Sc,PX de Casquête sont toujours
conservés et inconnus dans la source ; son exclusion pour absence de stats/dégâts
n'est pas une résolution de leur sémantique. La portée reste distincte.

### Validations et témoins

- Diagnostics source/index réel :16/16, différence7,0 ajout,302 hydratations,
  partition4093 exhaustive ; les453 montures/familiers gardés restent proposés.
- Tests ciblés69/69 ; suite340/341. Unique échec documentaire stale connu
  `tests/ui-runtime-certification.test.ts:71`, non modifié.
- Build/typecheck, validate/strict0, boundaries PASS ; legacy698/dynamic30
  inchangés. Aucune baseline/fingerprint/allowlist touchée.
- Tests : liste exacte de codes, casse PS/Ps et PK/Pk, filtrage/aria, null,
  AND/OR, quêtes brutes, PG/PS, Pk, PO, self-satisfying, source/hydratation.
  Deux tests historiques d'offre sont recalés pour isoler leur ancien delta,
  sans réécrire leurs fixtures ni changer leurs populations validées.
- Edge headless isolé, Browser plugin absent :36 cartes avant/après sur
 1920/2560/3840 ×dark/light. Textes, rectangles et présence des blocs identiques,
 0 fraction sur144 métriques de cartes,0 overflow/bloc vide,32/36 captures
 byte-identical. Aucune nouvelle erreur JS/warning ;404 optionnels préexistants.
 Les sept recherches retirées passent de1 à0 carte, les sept IDs restent en source.
- Le nom complet « Fléau d'armes » ne retrouve déjà pas sa carte avant modification ;
  témoin « Fléau » utilisé sans correction du parseur Search hors mandat.

Le guide frontend-testing-debugging a guidé la QA isolée, sans nouveau package,
serveur ni contrôle du bureau. Aucun sous-agent : passe locale/séquentielle.

**HUMAN_VISUAL_VALIDATION_REQUIRED = OUI** pour le delta d'offre. Pas de preuve
globale VISUAL_DELTA=NONE : seulement mêmes textes/géométries des cartes conservées.
Tauri9600/Vite5175 laissés disponibles ; anti-Sync temporaire préexistant conservé,
aucune donnée AppData ni UI commune modifiée. Témoins : Fléau (BI), Banana Cape
(Sc), Scalpel de Bworknroll (quête), L'Ami Léhunui (Sagesse KO + alignement
masqué), Enutrofion en Iop (PG KO), Chapeau de la Mariée en homme (PS KO).
Aucun PX conservé dans les16 après leur tri ; pas de témoin inventé.

NEXT : retour humain sur ces seuls résultats Search. PN/OS/Pm, les36 autres
unresolved, PA/Wabbit et les tooltips riches ne sont pas démarrés. Aucun
staging/commit/push ; roadmap byte-identical, DOCUMENTATION_DRIFT_PENDING OUI.

<a id="pn_compact_decision_2026_09_15"></a>

## PN — décision humaine de conservation et masquage compact, 15 septembre 2026

Les cinq objets restent proposés. Seul `PN` (casse exacte) est ajouté à
`SEARCH_COMPACT_HIDDEN_CONDITION_CODES` dans `src/compositions/searchCompactCard.ts`.
Filtrage avant dédoublonnage, construction du signal et de son aria : aucun texte,
Danger ou message PN. Le `v-if` existant ne rend pas le bloc s'il est vide ;
aucun séparateur/gap réservé. Aucun changement de composant, CSS, icône ou layout.

| ID | Nom exact | Critère brut conservé | Blocage restant après décision |
| --- | --- | --- | --- |
| 2154 | Bague De Sendar | `PN~Silaisie&BI=1` | Aucun ; BI déjà masqué |
| 2155 | Amulette de Jiva | `PN~Silaisie&BI=1` | Aucun ; BI déjà masqué |
| 2156 | Épée de Justice | `PN~Silaisie&BI=1` | Aucun ; BI déjà masqué |
| 6713 | Lorsotheuses | `PN~Lordsoth` | Aucun |
| 8575 | Le Ramboton | `PN~xxramboplxx&BI=1` | Aucun ; BI déjà masqué |

Le parseur, les feuilles PN, les opérateurs/valeurs et les expressions complètes
restent intacts. L'évaluation réelle des cinq expressions reste `null`, avec
aucun échec connu ; ce n'est pas une satisfaction forcée. L'incohérence du client
historique n'est pas corrigée. OS/Pm, PG/PS, Pk, PO et les autres critères ne
changent pas. Les autres consommateurs conservent leur projection intégrale.

### Registre recalculé

Source : catalogue21776, SHA-256
`61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`.
Le diagnostic compare l’index produit au registre de la passe précédente.
Il vérifie chaque expression brute, l'absence de critère restant non décidé et
les cinq présences dans l'offre, sans déduire une décision de leur silence actuel.

| Partition | Avant | Après |
| --- | ---: | ---: |
| RESOLVED_KEEP | 3745 | 3750 |
| RESOLVED_EXCLUDED_SOURCE_ONLY | 333 | 333 |
| UNRESOLVED | 15 | 10 |
| Offre | 3760 | 3760 |

**3750+10=3760 ; +333=4093 ; doublons0/manquants0.** Aucun ajout/retrait ; les333
exclus restent dans la source. Les cinq passent en KEEP par décision produit de
conservation/affichage, pas par résolution de leur condition dans le client.
Restent neuf Conditions : OS27265,27266,27267,27268,27278,27280,27282,27284,
et Pm19105 ; plus7913 hors Conditions. Aucun autre statut changé.

### Validation bornée

- Ciblés54/54 : Search compact, offre et projection riche ; cinq fixtures PN,
  conservation du brut/arbre, null, AND/OR, absence de Danger/aria, casse,
  mélange PN+autres échecs ; PG/PS, Pk, PO et OS/Pm protégés.
- Suite352/353 : seul échec documentaire stale
  `tests/ui-runtime-certification.test.ts:71`, également reproduit avant la passe.
  Aucune baseline/fingerprint/allowlist ni ce test modifié.
- Build/typecheck, validate/strict0, boundaries PASS ; legacy698/dynamic30.
- Edge headless isolé sur Vite5175 : les cinq vraies cartes en dark/light,
  mêmes textes/aria/blocs/rectangles avant/après ;0 bloc Conditions,0 overflow,
  0 bloc vide, aucune nouvelle erreur JS/warning. Aucun contrôle du bureau.
  Huit captures sur dix byte-identical ; les deux autres diffèrent seulement
  sur27/34 pixels du coin supérieur droit de la coque, pas du contenu.
  Aucune modification visuelle PN observée ; cette mesure n'est pas une
  certification d'identité pixel globale. PN était déjà inconnu et silencieux.
- Témoin facultatif : « Lorsotheuses » (6713), toujours proposé, sans signal PN.
  Pas de nouvelle validation humaine requise pour ce delta compact nul.
  Tauri/Vite conservés, garde anti-Sync temporaire préexistante inchangée.
- Guides de test frontend/Playwright utilisés pour la comparaison isolée.
  Aucun sous-agent : modification locale/séquentielle sans gain de délégation.

Source/AppData, UI, roadmap et autres modifications préexistantes préservés.
Search Item Card COMPOSITION COVERED / Search global NON COVERED inchangés.
DOCUMENTATION_DRIFT_PENDING OUI. Aucun staging/commit/push.
**NEXT : OS/Pm sous mandat distinct ; non démarrés.**7913 reste hors périmètre.

<a id="os_pm_implementation_2026_09_16"></a>

## OS / Pm — décision humaine et implémentation bornée, 16 septembre 2026

Cette section supersède le NEXT OS/Pm et les compteurs précédents, sans réécrire
les décisions historiques. Aucun retrait d'offre, aucune migration source/UI.

### OS : propriété des neuf slots occupés, après équipement candidat

Source sémantique : implémentation archivée de `OnlySetCriterion`.
La collection Equipment est parcourue ; entrées nulles ignorées, positions
**0–7 ou15** seulement, comparaison du `itemSetId` au set attendu.

| Slots BuildPlanner | Traitement OS |
| --- | --- |
| weapon,hat,cloak,amulet,ring1,ring2,belt,boots,shield | Occupé : appartenance exacte au set demandé ; vide valide |
| dofus1–dofus6 | Libres : Dofus et trophées non contrôlés |
| pet | Libre : familier, montilier et monture non contrôlés |

L'évaluateur existant dans `App.vue` prend en charge l'égalité `OS=<setId>`
positive, générique : aucun test d'ID Ankarton ni set505 hardcodé. Sans
panoplie (`undefined/null/0/-1`) ou autre set dans un slot contrôlé = false.
Un ID équipé introuvable ou une appartenance malformée = donnée inconnue,
donc null si aucune violation connue ne suffit déjà à conclure false.
L'ensemble vide est valide ; aucun minimum de pièces, aucune contrainte sur
les slots libres. Les autres opérateurs OS restent inconnus, non inventés.

Le contexte est construit depuis la simulation existante du build après
équipement/remplacement. Les deux anneaux sont indépendamment contrôlés.
En Search globale, un anneau remplit d'abord le slot libre : l'autre anneau
hors set reste alors fautif. En Search par slot, seul l'ancien objet du slot
explicitement remplacé disparaît de la vérification. Aucun changement de cette
politique de sélection ou du build vivant par la preview.

Les huit expressions brutes `OS=505` et présences dans l'offre ont été revérifiées :
**27265,27266,27267,27268,27278,27280,27282,27284**.
Succès = true, échec = false ; ET/OU tri-state inchangés. L'échec utilise le
signal Danger existant, sans nouvelle icône ou CSS, aria
« Conditions non respectées : Panoplie exclusive ». Message complet disponible
dans l'évaluation ; dédoublonnage compact par code OS conservé.

### Pm : décision compacte limitée à Réanimée19105

`Pm=181404680&Qa=1865&Qo>12441&Qo<12443` est conservé intégralement, avec ses
quatre feuilles. MapCriterion ne devient ni vrai ni évaluable sans carte.
L'expression actuelle reste null ; aucun contexte carte ajouté à BuildState.
Le filtre compact existant omet **Pm uniquement pour l'ID19105**, avant aria
et dédoublonnage. Les autres Pm ne sont pas implicitement décidés.
Qa/Qo restent régis par leur précédente décision de masquage.
Sans autre échec connu, aucun bloc, texte, aria, Danger, gap ni séparateur réservé.
L'item reste proposé ; les autres consumers gardent leurs données complètes.

### Registre recalculé, pas recopié

Le diagnostic importe l'index courant et le véritable évaluateur/preview App
via le harness des tests. Il compare le registre PN précédent au catalogue
21776/hash`61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`.
Les huit OS sont testés en succès, échec connu et remplacement.19105 garde ses
quatre feuilles/null ; son seul blocage restant Pm reçoit la décision compacte.

| Partition | Avant | Après |
| --- | ---: | ---: |
| RESOLVED_KEEP | 3750 | 3759 |
| RESOLVED_EXCLUDED_SOURCE_ONLY | 333 | 333 |
| UNRESOLVED | 10 | 1 |
| Offre | 3760 | 3760 |

**3759+1=3760 ; +333=4093 ; doublons0/manquants0 ; retraits0/ajouts0.**
Les333 exclusions restent résolvables depuis la source. **7913 seul reste
unresolved, inchangé et hors mandat.** Pm est résolu pour l'offre/affichage,
pas déclaré satisfait ou évalué. Aucun autre statut modifié.

### Validation bornée et reprise humaine

- Ciblés60/60 : Search compact/projection/offre. CasA–I, neuf slots exacts,
  deux anneaux, valeurs absentes/malformées, tri-state ET/OU, set777 témoin de
  généricité, toutes les données conservées, Pm borné19105, aria/dédoublonnage.
  PG/PS, Pk, PO, PN et les masquages antérieurs sont protégés par la suite.
- Suite358/359 : seul test documentaire stale préexistant
  `tests/ui-runtime-certification.test.ts:71`, observé avant modification
  (baseline352/353). Aucun contournement, baseline ou fingerprint changé.
- Build/typecheck, validate/strict0, boundaries PASS ; legacy698/dynamic30
  inchangés. Aucun composant/CSS/tooltip/alias/politique d'offre modifié.
- Tauri/WebView2, fenêtre2560 : six scénarios réels, aucun warning/erreur JS
  durant le parcours. Broche27265 seule valide ; +Chapeau Pointu629 échoue ;
  +Dofus694 et trophée12622, familier1711 ou Dragodinde33001 ne créent aucun
  échec OS ; Réanimée19105 reste inconnue, sans bloc Conditions ni trou.
  Textes/aria/blocs contrôlés, pas d'overflow ni bloc vide.
- Edge headless isolé :72 cas, Search globale/par slot ×dark/light
  ×1920/2560/3840 ;288 métriques de carte entières, aucun overflow/bloc vide,
  aucun écran d'erreur framework ni erreur JS. Les six scénarios ci-dessus
  ont le résultat attendu dans chaque combinaison. Captures1920 dark/light
  et six captures Tauri inspectées lors de cette QA.
  Un warning réseau404 est relevé en headless, sans échec du parcours.
- Tauri/Vite5175 laissés actifs sur Ankarton avec Broche équipée et coiffe629
  hors set ; Dofus/trophée/monture sont également présents et libres.
  Les témoins sont éphémères : hôte de QA isolé désactivant Sync,
  mise à jour et sauvegarde automatique du brouillon dans le code servi,
  sans modifier le repo ni les sauvegardes de l'utilisateur.
- Guides frontend-testing-debugging/Playwright utilisés pour la QA isolée ;
  Browser plugin absent, CLI Playwright absente sans installation : réemploi
  de playwright-core déjà présent. Aucun contrôle du bureau réel.
  Aucun sous-agent : travail local/séquentiel, pas de branche indépendante utile.

**Validation humaine acquise le 16 septembre 2026** : le comportement OS
Ankarton, le masquage Pm sur19105 et le wording modale
`Panoplie exclusive : Ankarton` sont validés. Le wording Pk existant
`Bonus de panoplie < 3 (3)` est conservé volontairement, sans correction.
**HUMAN_VISUAL_VALIDATION_REQUIRED = NON** pour ces seuls deltas Conditions.
Cette validation humaine ne constitue pas une déclaration VISUAL_DELTA=NONE.
Search Item Card conserve son jalon COMPOSITION COVERED ; Search global reste
NON COVERED. Roadmap/UI/AppData et autres changements préexistants préservés.
DOCUMENTATION_DRIFT_PENDING OUI. Aucun staging/commit/push.
**NEXT : décision humaine sur7913 après son audit read-only distinct.**
Les compteurs ci-dessus sont inchangés ; aucune exclusion ni résolution de7913
n'est décidée par la validation Conditions.
