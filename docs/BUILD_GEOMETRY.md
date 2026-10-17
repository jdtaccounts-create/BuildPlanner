# Géométrie canonique BuildPlanner

État au 11 septembre 2026 : **conformisation et recertifications validées humainement**.
UI_LOCAL_READY = OUI. BUILDPLANNER_LOCAL_READY = OUI.
CANONICAL_UI_REPIN = EFFECTUÉ, après commit/push UI autorisé :
`6c4c43407af0047df0036c42cd2a9941f646bc47`.
Ce checkpoint n'est ni une release ni une promotion globale de Search.
Les rapports V0→V5 restent historiques : leurs faits et métriques sont préservés ;
les références de fichiers externes sont exprimées sans chemin propre au poste.

## Ownership

- DofusCompanionUI possède les références : panel/content 8, compact 32,
  Action icon 32, Search 32, typographies, capacités génériques et matériaux.
  Sa liste publique fermée de propriétés projetables ne recopie aucun nombre.
- BuildPlanner possède la référence 1920, marge 12, panneaux 416/1048,
  slots 96, minis 40, EXO 128, cartes Search 192, quick 64 et pistes 28/36,
  leur topologie, le facteur viewport et la distribution des pixels résiduels.
- `src/compositions/buildGeometry.ts` est pur ; `useBuildGeometry.ts` lit
  les références UI calculées sur la racine non projetée. Les mesures doivent
  être des longueurs positives en px ; une référence invalide échoue visiblement.
- `buildGeometry.css` possède la topologie applicative. Les anciens modules
  et imports Geometry expérimentaux n'existent plus dans le runtime.
  Aucun flag Geometry, transform:scale, zoom ou scaling raster global.
- Les 34 px EXO décrivent un contrôle métier coloré distinct de DcAction.
  Les rails/couloirs 8/14 et DcMenuAction 34 ont des rôles physiques distincts.
  Les 28 px quick sont une piste d'icône, pas une ancienne hauteur compacte.
- Border/rim/réserve 1, rayons, shaders, blur/fade, ombres, pigments et focus
  ne sont pas projetés. Aucun contrat matière n'a été élargi.

## Budget extérieur possédé par la composition — formalisation du 15 octobre 2026

Certaines compositions BuildPlanner possèdent un **budget extérieur B**, mesuré
depuis le border-box du panneau jusqu'au border-box du contenu. Ce budget inclut
l'arête physique déjà réservée par la coque Liquid du panneau ou d'un ancêtre :
`E = --dc-liquid-edge-reserve`. Le padding utile (ou la marge d'un enfant)
vaut alors `B - E`, pour conserver exactement `E + (B - E) = B`.
À la référence, un budget latéral de8 donne donc `1 + 7 = 8`, sans `7px` fixe.
La réserve reste physique/non projetée ; B provient de la quantification et de
la distribution des remainders de `buildGeometry.ts`, pas d'un matériau.

C'est une **adaptation locale justifiée**, pas une règle universelle
Structural/Overlay. Elle ne redéfinit ni `--dc-space-panel`, ni
`--dc-liquid-structural-inset`, ni le défaut partagé `E + P` (1+8=9 à référence).
Elle ne s'applique qu'aux budgets explicitement possédés ci-dessous ; elle
n'autorise aucune compensation automatique sur les autres surfaces Liquid.

| Consumer / axe | Budget B | Arête créditée / calcul |
|---|---|---|
| `.build-panel`, vertical | `--bp-geo-s1` | Propre arête Liquid ; padding `B - E` |
| `.characteristic-panel-content`, `.stats-list`, horizontal | `--bp-geo-side-inset-left/right` | Arête du panneau Liquid latéral ; padding `B - E` |
| `.global-forgemagie-panel`, horizontal | Mêmes budgets latéraux | Arête du parent Liquid ; marge `B - E`, **pas** sa propre bordure Frost |
| `.character-layout`, horizontal | `--bp-geo-center-inset-left/right` | Arête du panneau Liquid central ; padding `B - E` |
| `.set-bonus-card`, deux axes | `--bp-geo-bonus-inset-left/right` | Propre bordure Frost `M = --dc-material-border-width` ; padding `B - M` conservé |

La compensation Frost demeure indépendante : E et M valent actuellement1px,
mais ne sont ni des alias ni des responsabilités interchangeables. Les quatre
règles Liquid ont été recâblées de M vers E, sans nouvelle valeur physique.
Les espacements verticaux des statistiques restent P, sans soustraction.

**Provenance et acceptation :** [V0, « Algèbre et boîtes »](../research/frontend-audit/EXPERIMENTAL_GEOMETRY_V0_2026-09-10.md#algèbre-et-boîtes)
définit les dimensions border-box et le partage8−1 ;
[V3, « Implémentation bornée » et « Mesures réelles »](../research/frontend-audit/EXPERIMENTAL_GEOMETRY_V3_2026-09-11.md#implémentation-bornée)
prouve explicitement bord parent1 + padding7 =8. Ces rapports sont historiques,
pas des flags runtime. Leur canonicalisation et l'acceptation humaine des
anciens consumers affectés sont consignées ici dans « Consumers » et
« Validation finale » (checkpoint `648f9d29938776a2aecc1f7f10000d3b476d904d`).
La présente formalisation conserve cette géométrie acceptée, sans promotion.

**Overlays et scrolls :** leurs responsabilités restent distinctes. Replace
et Conflicts utilisent leur inset de contenu `E + P` ; le sélecteur supérieur
Panoplie aussi. Le Liquid inférieur Panoplie réserve E et délègue le couloir8
physique à son `DcScrollArea` rail. Conditions réserve E au template, P au
header et à sa composition de contenu ; son edge-fade n'ajoute aucun couloir.
Ni la présence de Liquid, ni le positionnement overlay ne déterminent seuls
le propriétaire ou la projection de ces espaces.

Gardes actives : `tests/build-geometry.test.ts` vérifie la fermeture entière et
l'indépendance E/M avec des valeurs volontairement différentes, en sombre et
clair ; `dense-data-panels-contract.test.ts` et `set-bonus-layout.test.ts`
protègent les sources des axes concernés. Les contrats Overlay/Conditions
restent protégés séparément, sans migration de leurs insets.

Preuve comparative du15 octobre, navigateur isolé, DPR1, sombre/clair :
30 états avant et30 après (Structural, Replace, Conflicts, Panoplie, Conditions
aux trois projections), zéro écart de boîtes, padding, marges, bords ou rayons.
Un A/B non persistant sur la même page montée confirme aussi l'identité des
styles calculés, fonds et ombres compris, aux six configurations. Deux relevés
initiaux de fond Bonus différaient entre chargements ; cet écart n'est pas
attribué au recâblage : le témoin A/B à état constant est strictement identique.
Les surcharges de test sont retirées après mesure.

| Mesure, avant = après (px) | 1920 | 2560 | 3840 |
|---|---:|---:|---:|
| Largeurs panneaux gauche / centre / droit |416 /1048 /416|555 /1396 /555|832 /2096 /832|
| Padding horizontal stats / marge FM |7|10|15|
| Distance extérieure Liquid → contenu stats / FM |8|11|16|
| Padding horizontal grille centrale |7|9|15|
| Distance extérieure Liquid → Bonus latéral |8|10|16|
| Padding propre carte Bonus Frost |7|10|15|
| Padding vertical panneau central |0|0|1|
| Replace : inset de contenu non projeté |9|9|9|
| Conflicts / Panoplie supérieur : inset de contenu projeté |9|12|17|
| Panoplie inférieur : réserve Liquid + couloir rail |1+8|1+8|1+8|
| Conditions : réserve template + espace du header |1+8|1+8|1+8|

La différence10/11 du centre à2560 provient des remainders, pas d'un nouveau
spacing. L'origine du premier palier Panoplie peut ajouter0/1px de centrage
entier hors grille ; ce reliquat ne devient pas un inset matériel. Les tests
ciblés Geometry/Liquid/Conditions/Bonus et voisins Replace/Panoplie passent
77/77 à quatre workers ; la suite globale n'est pas rejouée dans cette passe
de provenance à rendu inchangé. Build/typecheck et validate/strict (zéro
erreur), boundaries, gouvernance et diff-check passent ; dette651/dynamique34
préexistants inchangés. Aucune nouvelle QA optique native ni promotion globale.

Dette shared hors de cette passe : le commentaire de `src/materials/liquid.css`
mentionne encore1+14=15. Une correction documentaire séparée vers le défaut
actuel1+8=9 est nécessaire ; elle ne doit ni généraliser B−E, ni créer de règle
physique. Le package partagé, ses tokens et ses contrats sont inchangés ici.

## Référence, quantification et remainders

`scale = max(1920, round(viewportWidth)) / 1920`.
La zone sous 1920 n'est pas un nouveau contrat responsive.

À 1920 : shell `12 | 416 | 8 | 1048 | 8 | 416 | 12`.
Le centre vaut `6×96 + 8×40 + 19×8 = 1048`.
Search vaut `4×64 + 8×192 + 13×8 = 1896`.
Les briques sont arrondies indépendamment, puis seuls les gaps/gutters
autorisés absorbent le remainder. Le portrait est dérivé du centre restant.

`distributePixelRemainder` produit des entiers équilibrés (écart ≤ 1),
symétriques lorsque possible ; le pixel impair inévitable d'un groupe pair
alterne de côté avec une phase déterministe. Aucun slot/carte n'est un sink.
Les tests parcourent toutes les largeurs entières 1920→3840 et vérifient
fermeture des sommes, déterminisme et absence de dérive.

| Largeur | Centre | Slot | Mini | Carte Search | Quick | Pistes icône / valeur |
|---|---:|---:|---:|---:|---:|---:|
|1920|1048|96|40|192|64×32|28 / 36|
|2560|1396|128|53|256|85×43|37 / 48|
|3840|2096|192|80|384|128×64|56 / 72|

À 2560, les espaces du centre sont 10/11, ceux de Search 10/11 ; aucune
correction de largeur d'une brique. À 3840, briques et espaces sont ×2 exact ;
le bord reste 1 px.

## Projection typographique — décision humaine résolue

Source UI unique : Label 14, Contenu 12, line-boxes multilignes 21 et 18.
Le wrap autorisé conserve le **ratio de référence** 1.5 ; sans wrap, référence 1.
Chaque longueur physique est projetée depuis sa référence non arrondie.

| Rôle | 1920 : taille / ligne | 2560 | 3840 |
|---|---|---|---|
| Label sans wrap |14 / 14|19 / 19|28 / 28|
| Label multiligne |14 / 21|19 / 28|28 / 42|
| Contenu sans wrap |12 / 12|16 / 16|24 / 24|
| Contenu multiligne |12 / 18|16 / 24|24 / 36|

Le rendu 19/28 n'est pas un nouveau rôle ou ratio canonique. La ligne vient
de `round(21×4/3)`, jamais de `round(14×4/3)×1.5`. Aucun override local
19/28, aucune compensation de padding ou de position.
Les shorthands mono en /1 donnent naturellement la même projection
indépendante, puisque taille et ligne de référence sont égales.

Sont raccordés : titres Bonus/Search, textes multilignes Search/Conditions/FM,
witness de mesure Conditions, inline-action et Tooltip simple communs.
Graisses, tabular-nums, famille, pigments, unités et états restent inchangés.
Les overlays hors contexte Geometry conservent leurs références non scalées.

## Fractions et preuves fraîches

Avant décision : 123 coordonnées/dimensions structurelles fractionnaires sur
6 192, uniquement à 2560 (line-box 28.5 propagée aux cartes et mini-slots).
Après : **V5_STRUCTURAL_FRACTIONS = 0 / 6 192** ; ce nom de compteur historique
désigne la même enveloppe d'ownership, pas un runtime V5 encore actif.

Witnesses réels : Bonus hauteur 729.5→729 à 2560 ; carte Search 853.5→853.
Les mini-coques retrouvent des coordonnées entières. Les quatre rôles sont
testés à 1920/2560/3840 puis retour 1920 avec Roboto effectivement chargé.
Ne sont pas artificiellement arrondis : centrages internes des images/glyphes.
L'ancien panneau détaillé était hors ownership dans ce relevé historique ;
il est entièrement supprimé le17 septembre2026, pas conservé en fallback.
Les coques/cartes/hosts restent dans les assertions. Le nouveau bandeau
Search27 catégories + champ résiduel + Fermer utilise les contrôles/gaps UI
projetés : Search760/994/1520 aux1920/2560/3840, sans constante95u.

## Consumers : migration et recertification locale

| Consumer | Migration / preuve actuelle | Statut de cette passe |
|---|---|---|
| Shell, centre, Search pleine zone | Briquettes quantifiées, colonnes/spacers explicites ; app réelle aux trois résolutions et 1921 | Géométrie canonique BuildPlanner |
| Header personnage, Genre/Nom/Niveau, actions, Search | Contrôles 32, champs Quasar internes 32 ; pistes/insets projetés, nom intrinsèque conservé | Recertification ciblée PASS |
| Bonus Pano | Cartes 200 à référence, minis 40/images 32, titre 14/21 ; edge-fade, capacité, grayscale, focus/packing préservés | COVERED recertifié pour les impacts Geometry |
| Stats principales/secondaires, Dommages/Résistances | Insets 8 et pistes UI projetées ; aucune troncature des libellés du witness réel aux trois résolutions | COVERED recertifié pour les impacts des fondations |
| Allocation | Compact 32, champs Base/Parcho et grille métier conservés ; calculs/contrôles et menu testés | COVERED recertifié pour ces impacts |
| FM globale | Lignes intrinsèques 18/24/36 avec icônes ; rail et viewportTabbable=false conservés | COVERED recertifié ; exception clavier intacte |
| Tags | Contrôles 28→32, quatre rangées : hauteur fixture 154→170, même ordre et workflow | Recertification fixture DOM/CSS et tests de contrat PASS |
| Conditions | Insets Liquid 1+8=9, cartes padding/gap 8 ; dériveur JS lit les fondations et fonts publiques | COVERED recertifié, exception clavier conservée |
| Bibliothèque | Titre/action 32, Search Quasar 32, rack 38 =32+2×3, gaps structurels 8 | Recertification app réelle et tests ciblés PASS |
| Menus/dialogs/actions | Close 32, inset 9 ; menu conserve ligne 34 et limites/anchoring | Contrats et runtime ciblés PASS |
| Search rich cards | 8 cartes, nouveau contexte sur les deux headers ; contenu S1/C8/C9 inchangé | Géométrie vérifiée ; Search toujours NON COVERED |
| Quick filters | Une coque publique, géométrie métier 64×32, machine validée | B — LOCAL JUSTIFIÉ, NON COVERED |

Recertification ne signifie pas nouveau design ni certification exhaustive des
anciens consumers non touchés. Les preuves historiques ne sont pas recyclées
comme preuves principales. Tags est testé via fixture réelle des classes et
styles publics (pas bibliothèque utilisateur modifiée pour le peupler).

La validation humaine des anciens consumers touchés est acquise. Observation
Bibliothèque non bloquante : le rack paraît trop haut et dégrade la relation
gaps/boutons. Cette dette appartient au futur chantier Bibliothèque ; aucune
correction de hauteur, inset ou gap n'a été faite pendant le checkpoint.

Conditions a nécessité une adaptation réelle, pas seulement un changement
d'attentes : suppression des constantes JS 14/15 de calcul, lecture des deux
termes publics de l'inset Liquid et des fonts résolues, hauteur de carte dérivée
`116 + 2×(8+1) = 134` au lieu de 146. Les slots 116/images 90 restent distincts.
Dans l'app QA : 16 cartes réelles, quatre colonnes, aucune contradiction
géométrique, action close 32 et viewport Tab -1, aux trois largeurs.
Le niveau est abaissé uniquement dans le contexte navigateur éphémère pour
produire les contraintes, puis rétabli ; aucun profil utilisateur touché.

## Quick filters et interopérabilité

51 boutons, répartition 11/11/15/14, detailed 52 avec Hunter : inchangés.
Clic/Entrée/Espace, wheel/accélération, detent à zéro, none≠0,
neutre/numeric/exclusion, valeur négative et rim actif, état partagé avec
detailed, Renvoi et pagination 72→144 : PASS.

| Largeur | Texte réellement formaté | Largeur du texte | Capacité |
|---|---|---:|---:|
|1920|-9 999|33.765625|36|
|2560|-9 999|45.015625|48|
|3840|-9 999|67.53125|72|

Aucune nouvelle largeur n'a été inventée. Capacité actuelle proche de la limite,
à recertifier lors du chantier iconographie/présentation ; pas un token UI métier.

## Legacy / analyse dynamique

Avant canonicalisation : strict 0, legacy 692, dynamic 15.
Après : **strict 0, legacy 696, dynamic 28**.

Le delta +4 est exactement +13 bindings publics de projection dynamique,
moins 9 constantes CSS supprimées/remplacées par leur propriétaire :
`--space-14`, `--build-search-field-height`, `--build-slot-size`,
`--bp-set-bonus-mini-slot-size`, `--bp-set-bonus-item-image-size`,
`--build-slot-image-track`, `--library-filter-category-gap`,
`--class-choice-gap`, `--class-choice-size`.
Le binding racine a été renommé, sans effet net sur le compteur.

Rejeu différentiel du même validateur sur les sources App/style avant/après :
509→513 findings, dynamic 14→27 ; le reste des consumers explique le total
global et est inchangé. Les 13 projections sont bornées par la liste publique
UI et testées sans projection de matière ; le parseur statique ne résout pas
ces objets calculés. Aucun contournement par écritures impératives pour réduire
le compteur, aucune baseline/fingerprint/allowlist modifiée.
Ce résultat ne signifie pas disparition du legacy historique de l'application.

## Validation finale

- UI : `npm test` **101/101** ; `npm run build` (typecheck, JS, déclarations)
  PASS ; `ui:validate`, `ui:validate:strict` : 0 erreur ; `ui:boundaries`
  et `git diff --check` PASS.
- BuildPlanner : 22 anciennes attentes/fixtures migrées ; `npm test`
  **238/238**, aucun skip. Géométrie 8/8, machine quick 7/7, ordre/interop 2/2,
  Search, Bonus, Conditions, FM, header/compact, menus, Liquid et matières inclus.
- Post-repin Git : ciblés **81/81**, suite **238/238**, build/typecheck et tous
  les validateurs réexécutés avec succès. QA app aux quatre largeurs :
  **0/6 192 fractions**, interactions/pagination/Renvoi PASS ; série Conditions,
  bibliothèque/panneaux aux trois résolutions PASS, aucune nouvelle erreur JS.
- `npm run build` : typecheck/build PASS, avertissements préexistants de
  chunks/imports Tauri uniquement. Validate/strict 0, boundaries, governance,
  diff PASS. Aucun changement du validateur ou des fingerprints.
- QA fraîche de l'app : Edge headless isolé, largeurs 1920/1921/2560/3840,
  équipé/Search/detailed ; seconde série Conditions/bibliothèque/panneaux
  aux 1920/2560/3840. Aucune erreur JS ni nouvelle requête échouée dans
  l'enveloppe Geometry. Captures fraîches contrôlées, texte net/boîtes séparées.
- Le mandat humain de checkpoint confirme la validation visuelle Geometry et
  des anciens consumers affectés. La QA automatique reste une preuve navigateur
  isolée, pas une capture WebView2. Tauri/Vite 5175 restent ouverts sans prise
  de contrôle du bureau.
  Garde DEV Sync/updater conservé ; aucune sync, aucun AppData utilisateur écrit.

## Repin Git et équivalence avec la validation locale

UI poussée : `6c4c43407af0047df0036c42cd2a9941f646bc47`.
`package.json`, `package-lock.json`, le verrou installé et `npm ls` résolvent
exactement ce commit Git. `npm install --no-audit --no-fund` a remplacé un seul
package ; aucune autre dépendance n'a changé dans le lock. Aucun lien, override,
chemin absolu ni tarball local ne pilote désormais BuildPlanner.

Comparaison des 141 fichiers dist installés avec les hashes de la preuve locale :

- 135 byte-identical, dont tous les composants produit et déclarations publiques ;
- quatre wrappers de catalogue (`CatalogComponentCard`, `CatalogContractDetails`,
  `InlineActionSpecimen`, `UiCatalog`) : identifiants scoped et noms internes minifiés ;
- `catalog/UiCatalog2.vue.js` et `styles.css` : ces mêmes identifiants scoped uniquement.

Provenance démontrée : Vite calcule le scope depuis le chemin relatif + la source.
Le checkout Git Windows en CRLF produit exactement les quatre hashes installés,
alors que la validation locale utilisait LF. Après substitution bijective des seuls
identifiants scoped, le CSS et le module catalogue sont identiques ; les quatre
wrappers conservent imports, appel et export. **Aucun delta fonctionnel ni métrique.**
Node 24.19.0 ; comparaison faite avant les validations fraîches post-repin.

### Ancienne preuve locale — historique, non consommée

Source UI HEAD : `a15419b88cbf13ad20799514756ecdcae171be31`.
Identité déterministe des fichiers du diff UI :
`9AD3D2EDF0253C0B796E548F7BCB1D22C858EC0A0993E3234292510FC1F9F79D`.
Algorithme et liste exacte des fichiers/hashes : `LOCAL_UI_VALIDATION.json`.

Archive externe : `dofus-companion-ui-0.1.1.tgz`.
Taille : 101674 octets.
SHA-256 : `B72B67A9BFE74B309318CE169E08342B386584B77ADEA3EAD56A7D70B3538EEF`.
Les **141/141 fichiers dist** du build UI sont byte-identical à ceux
installés dans BuildPlanner ; aucune autre version de dépendance ne diffère du lock.

Méthode : réinstallation du lock via `npm ci --ignore-scripts --no-audit --no-fund`,
puis `npm install --no-save --ignore-scripts --no-audit --no-fund <archive>`.
La dernière opération change uniquement un package.
Un essai initial avec `--package-lock=false` avait recalculé 35 dépendances ;
il a été annulé par réinstallation du lock AVANT les validations finales.
Node 24.19.0. Aucun lien source UI, faux SHA, version modifiée ou dépendance
absolue ajoutée aux manifestes du repo ; avant ce checkpoint, les deux manifestes
restaient au SHA Git a15419b… Cette installation est maintenant remplacée.

Cette ancienne installation était une exception **TEMPORAIRE DEV/QA ONLY** :
elle n'est plus active. Son manifest reste uniquement une preuve externe.

## Statut des instruments de validation

Le package local provisoire, les helpers, mesures brutes et captures ponctuelles
ne sont pas des dépendances produit. Leur conservation n'est plus nécessaire
après le repin canonique. Les contrats,
résultats chiffrés et limites de validation sont conservés dans ce document et
les audits datés V0→V5 ; les tests Geometry restent les protections actives.

## Classification et sortie

A : fondations/contrats UI effectivement consommés.
B : géométrie/quantification et quick filters métier BuildPlanner justifiés.
C : dettes historiques hors Geometry (detailed, renderer, présentation).
D : aucun nouveau arbitrage non couvert ; le D typographique a été résolu.

Ancien COVERED touché : recertifié pour la migration locale documentée.
Search/quick filters : NON COVERED ; pas de promotion globale automatique.
C5 focus, detailed filters, audit iconographie/Renvoi, renderer personnage,
responsive sous 1920 restent différés. Aucun de ces chantiers n'est commencé.
Le rack Bibliothèque reste une dette visuelle explicitement non bloquante.

Roadmap SHA-256 inchangé :
`49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
DOCUMENTATION_DRIFT_PENDING = OUI. Roadmap exclue du checkpoint autorisé.

**NEXT après les checkpoints autorisés** : audit des fondations visuelles,
**typographie → iconographie → rayons** (rôles, capacités, projection ; pistes,
assets et Renvoi ; cohérence des rayons par famille). Ensuite seulement :
detailed filters et autres sous-zones produit. Ne rien commencer dans ce checkpoint.

## Sous-agents / méthode QA

Checkpoint UI → repin → BuildPlanner : aucun sous-agent, séquence Git dépendante
gardée par le main. Les délégations ci-dessous appartiennent à la conformisation
précédente, pas à ce checkpoint.

Luna/high : inventaire indépendant des consumers de fondations.
Terra/high : revue ownership/scaler et risques ; lecture seule, sans récursion.
Ces résultats ont aidé à distinguer rail/EXO/typo des spacings ; main intégrateur
et vérificateur. À la reprise, une demande Terra de revue des fixtures a échoué
sur limite d'usage, sans nouveau résultat ; la migration a été réalisée par le main.
Aucun FAST. Les skills frontend-testing-debugging et Playwright ont guidé les
preuves par navigateur isolé et les non-régressions, sans contrôle natif du PC.
