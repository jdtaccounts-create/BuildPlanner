# Recherche équipements — alias panoplie et classe

13 septembre 2026 — implémentation locale bornée, **HUMAN_SEARCH_VALIDATION_REQUIRED = OUI**.
Search reste **NON COVERED**. Le chantier visuel des modificateurs de classe est
**en pause, non clôturé**, et n'est pas modifié par cette passe.

## Sources et baseline

- Racine `D:\GitHub\BuildPlanner`, master / origin/master, HEAD
  `48deae85f88442879cb5e00019ac9eaf662e5128`, ahead/behind0/0 ; staging vide.
- 17 chemins préexistants modifiés/non suivis : offre cinq retraits, classe95/616,
  rendu compact et alignement par carte, tests/docs, roadmap utilisateur.
- UI package/lock/install `806d41b738002a1e550ed772d6f6cf64b315bac3`, inchangé.
- Catalogue local :21748 items,929 itemSets ; SHA-256
  `2bc456e55b8fa70541f1c1e3a5a478bf59c6bfd39b2d9563a985b3a224f72569`.
- Catalogue de sorts embarqué : génération `2026-08-08T09:37:06.467Z`, aucune
  substitution live ni Sync. L'écart de millésime est explicite.
- Sources relues : AGENTS/startup, PROJECT_STATE, modèle opératoire V2, roadmap,
  audit catalogue et audit des modificateurs de classe ; domaines build/catalog/
  types/itemSpellModifiers, itemSets, classes/sorts et consommateurs/tests Search.
- Les anciens rapports gardent leurs faits historiques ; le NEXT actif appartient
  à PROJECT_STATE. DOCUMENTATION_DRIFT_PENDING OUI, roadmap hors ownership.

## Gate préalable — 19/19, 95/95, 616/616

Preuve **P**, commune à chaque ligne : `/items/<id>/item_set_id` concorde avec
`/itemSets/<setId>/item_ids` ; la projection réelle `projectItemSpellModifiers`
résout toutes les références `(effectId, from/diceNum)` ;
`createItemSpellReferenceIndex` attribue chaque sort à une classe unique dans
le catalogue de sorts. Les cinq items de chaque set ciblent la même classe.
Les noms concordent avec le catalogue et les classes existantes d'App.vue.
Aucune attribution à partir d'un nom d'équipement ou d'une restriction supposée.

| Classe canonique | item_set_id | Nom source de panoplie | Cinq item IDs | Preuve |
|---|---:|---|---|---|
|Iop|81|Panoplie Téméraire|8619,8639,8651,8663,8717|P,30 lignes|
|Crâ|82|Panoplie du Prince des voleurs|8636,8648,8660,8714,8728|P,33|
|Eniripsa|83|Panoplie Altruiste|8631,8643,8655,8667,8720|P,33|
|Osamodas|84|Panoplie de l'Innombrable|8634,8646,8658,8670,8716|P,37|
|Enutrof|85|Panoplie Vénérable|8638,8650,8662,8719,8726|P,33|
|Xélor|86|Panoplie Intemporelle|8630,8642,8654,8666,8723|P,30|
|Sacrieur|87|Panoplie Exsangue|8633,8645,8657,8669,8725|P,38|
|Ecaflip|88|Panoplie de Gouttière|8628,8640,8652,8664,8715|P,34|
|Sram|89|Panoplie Criminelle|8629,8641,8653,8665,8722|P,29|
|Sadida|90|Panoplie Sauvage|8632,8644,8656,8668,8724|P,29|
|Féca|91|Panoplie Indestructible|8637,8649,8661,8718,8727|P,26|
|Pandawa|92|Panoplie Ethylique|8635,8647,8659,8713,8721|P,33|
|Roublard|217|Panoplie Explosive|12385,12387,12389,12391,12393|P,35|
|Zobal|218|Panoplie Lunatique|12386,12388,12390,12392,12394|P,35|
|Steamer|250|Panoplie Submersible|13261,13262,13263,13264,13265|P,37|
|Eliotrope|370|Panoplie Transcendante|16140,16141,16142,16143,16144|P,32|
|Huppermage|392|Panoplie Quadramentale|17448,17449,17450,17451,17452|P,33|
|Ouginak|430|Panoplie Enragée|18615,18616,18617,18621,18622|P,31|
|Forgelance|515|Panoplie de l'Héritage|27551,27552,27553,27554,27555|P,28|

CatalogItem et ItemSet n'ont pas de champ classe. Le catalogue de sorts est
volumineux et chargé paresseusement : il ne devient pas une dépendance de la
recherche initiale. La petite table curatée `equipmentSearchAliases.ts`,
autorisée après ce gate, contient seulement setId → classId/nom ; ses19 liens
sont vérifiés contre la fixture indépendante95/616 et le catalogue embarqué.
Une évolution de cette table exige les mêmes preuves, pas une heuristique de nom.

## Contrat et architecture

`createEquipmentSearchIndex(items, itemSets)` garde les règles de compatibilité
et les cinq exclusions d'offre. L'argument itemSets est facultatif pour les
anciens consommateurs/tests nom-seul. Dans App.vue, seul le paramètre
`data.value.itemSets` est ajouté à la construction de l'index existant.

Chaque row conserve l'objet source et ses termes de nom propres, puis possède
éventuellement `setAlias` et `classAlias`. Le nom de la panoplie est lié par ID.
L'alias classe exige aussi que l'item appartienne à la liste de membres du set
curaté. Aucun alias classe sur un item sans set, un set ordinaire ou une
relation incohérente. Aucun nom visible/carte/catalogue muté.

Tous les alias utilisent `normalizeText` / `compactText` existants, lors de la
création de l'index, avec termes partagés par set. Aucun parcours d'itemSets,
lookup de sorts ou normalisation d'alias par frappe. Les nouveaux alias partent
du **nom réel**, pas des caches amont : pour « Chalœil », ces caches produisent
`oe` alors que la normalisation Search actuelle ne le fait pas. Le même nom
dans l'alias et la requête doit passer par la même fonction. La normalisation
historique des noms d'items reste strictement inchangée, limites comprises.

Scores, du meilleur au moins bon :

| Source | Exact | Préfixe | Contient | Compact |
|---|---:|---:|---:|---:|
|Nom item|0|1|2|3|
|Nom panoplie|4|5|6|7|
|Nom classe|8|9|10|11|

Une row conserve son meilleur score, jamais deux résultats. À égalité :
niveau décroissant puis nom français, inchangés. Limite domaine80, appel UI1000,
pagination72 et filtrage par slot conservés. Les classes ne deviennent pas des
restrictions d'équipement. Les descriptions, effets, statistiques et filtres
avancés ne sont pas ajoutés à cet index.

Les recherches globale et par slot partagent cet index. Le helper générique
`searchCatalog` n'a pas de consommateur produit actif trouvé et reste inchangé.

## Vérifications fonctionnelles

- Offre **4088**, même ordre/IDs que l'index au début de cette passe ; cinq IDs
  **20210,20213,21186,29134,20833** absents, douze Pattes8941/8956–8966 présentes.
- **8176 requêtes** (nom exact + compact de chaque équipement) : tous les
  anciens résultats conservent exactement leur ordre et précèdent les nouveaux
  résultats d'alias. Aucune régression de score direct ni de limite.
- **521 panoplies ayant une offre /1825 membres** : le nom source complet
  retrouve toute l'intersection set∩offre au niveau `searchEquipment`.
- Témoins ordinaires : Bouftou set1 **8/8**, Chêne Mou set66 **7/7**,
  Aurore Pourpre set499 **6/6** ; nom complet/fragment/compact/casse testés.
  Tests défensifs : même si un futur snapshot associait un des cinq IDs exclus
  à une panoplie de classe, son alias ne le réintroduirait pas.
- **19 classes /95 items**, noms canoniques/accents/casse/espaces ; Crâ et cra.
  Les noms d'items directement concordants restent devant : Iop7résultats
  dont5classe, Crâ34 dont5classe, Ecaflip22 dont5classe. Ce ne sont pas des
  résultats parasites d'alias classe : les autres sont des matches de nom.
- Source immuable, objets retournés par référence ; fixture21items ordinaires
  et22sets comparée champ par champ au snapshot, fixture95 vérifiée de nouveau.

### QA dans le vrai frontend, navigateur isolé

Edge headless / Playwright existant (`Browser plugin not available`),
`http://127.0.0.1:5175/`,1920×1040, contexte mémoire sans profil utilisateur.
Aucune prise de contrôle bureau/Tauri, aucune requête métier en écriture ou
hors localhost. Page BuildPlanner non vide, aucun overlay framework/pageerror
ou nouveau message console ;18routes optionnelles404 identiques à la baseline.

26 requêtes saisies dans la vraie barre :19classes +cra +noms/fragments des
trois témoins ; les95 équipements attendus apparaissent réellement dans le DOM.
Slot Chapeau→Iop : Perruque14506 puis Casque Keutumedi8619 ; filtrage compatible
inchangé. Scroll de `panoplie` :72→144 cartes, pagination réelle conservée.
Capture inspectée : deux noms directs puis cinq équipements Téméraire.
Ce contrôle fonctionnel ne clôture pas le chantier optique des modificateurs.

### Limite préexistante du parseur de tags — non corrigée

Le moteur `parseItemSearchQuery` d'App.vue consomme les tags de stats avant
d'envoyer le texte restant à `searchEquipment`. Il est byte-identical ;
modifier sa priorité toucherait les filtres, interdits par ce mandat.
Deux noms de sets de l'offre rencontrent cette branche :

| Requête UI | Tag extrait | Résultat constaté |
|---|---|---|
|Panoplie du Kwak de Terre, set14|terre|7/7 membres, aucun manquant sur ce snapshot|
|Panoplie du Blanc Pa Wabbit, set295|pa|0/3 :14494,14495,14496 manquants|

Le second nom devient `panoplie du blanc wabbit`, qui ne correspond plus à
l'alias source. L'appel domaine avec le nom intégral retrouve bien3/3.
**Ne pas prétendre que tous les noms de panoplies passent déjà de bout en bout
dans l'UI.** Cette interaction texte/tag est signalée conformément au mandat,
pas corrigée par une exception UI ou une deuxième normalisation. Les familles,
statistiques et filtres ne sont ni renommés ni migrés.

## Coût mesuré

4088 rows ;1825 références d'alias panoplie +95 d'alias classe ; **540 paires de
termes distinctes retenues** (521sets +19classes),20196 caractères normalisés/
compacts, soit environ40ko de payload texte UTF-16 hors overhead moteur/objets.
Mesure indicative sous charge de validation : construction289→505ms ; requête
moyenne5,15→6,60ms sur12requêtes ×100. Pas de benchmark isolé ni garantie de
latence ; la preuve structurale importante est l'absence de jointure par frappe.


## Validation et reprise

- Ciblés recherche/offre/build **62/62**, dont30 tests alias (19classes incluses).
- Suite complète **304/304** ; build/typecheck PASS.
- validate/strict0, legacy**698**, dynamic**30** inchangés ; boundaries,
  governance et diff PASS. Aucune baseline/fingerprint/allowlist modifiée.
- Le diff App est exactement un ajout de paramètre ; aucun composant/style/
  filtre/projection de classe modifié. Rendu local précédent intégralement conservé.
- Préservation contrôlée par SHA-256 : dépôt UI, package/lock, roadmap et
  fichiers du chantier visuel inchangés ; données communes inchangées.
- Aucun sous-agent : chaîne locale dépendante, aucun gain autonome identifié.
  Main intégrateur ; aucun Fast. Aucun staging/commit/push.

**NEXT : retour humain sur le comportement Search uniquement**, avec la limite
Blanc Pa Wabbit ci-dessus explicitement connue. **HUMAN_SEARCH_VALIDATION_REQUIRED = OUI**.
Search NON COVERED ; visuel classe toujours en pause/non clôturé. Aucun autre
chantier repris ; DOCUMENTATION_DRIFT_PENDING OUI, roadmap préservée.
