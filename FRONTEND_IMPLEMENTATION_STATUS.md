# État d'implémentation frontend — BuildPlanner

> **Autorité :** statut des occurrences et compositions de BuildPlanner. Le
> statut du package commun `STABLE` reste exclusivement dans DofusCompanionUI ;
> son `IMPLEMENTATION_STATUS.md` ne contient ni notre roadmap ni nos COVERED.

## Search — promotion formelle de la composition bornée, 26 septembre 2026

**SEARCH_GLOBAL_COMPOSITION = COMPOSITION COVERED.**
Search globale et par slot sont certifiées à 1920/2560/3840, en sombre et clair :
champ/requête et fermeture, 27 catégories tri-state, 51 caractéristiques + Hunter,
Niveau/Reset/suivi MAX, grille/chargement progressif 72→144/états vides,
cartes déjà certifiées, tooltips simples, clavier/focus et contexte build/slot.
L'audit final courant conclut CERTIFIABLE : 12/12 configurations rendues,
48 contrôles de focus sans clipping, aucun défaut fonctionnel/visuel/accessibilité
connu dans cette frontière. Les preuves humaines représentatives sont complètes ;
aucune nouvelle QA n'est requise par cette promotion sans changement de rendu.

Registre : `search-slot-workspace`, `search-global-workspace`,
`search-slot-results-scroll`, `search-global-results-scroll`. L'ownership
reste celui de la composition ; Search Item Card garde son jalon indépendant,
sans duplication de descendants ni du portal de tooltips simples. Les B métier
et contours include/exclude acceptés restent LOCAL JUSTIFIÉ, pas des fondations
communes ni de nouvelles permissions matérielles.

UI verrouillée actuelle : `779eea88a6c5031472d38fa86a87604a6095f34d`.
Priorité des noms/alias complets exacts, puis segmentation de la requête brute
sur virgules et normalisation indépendante : seul un segment entier égal à un
tag devient filtre. « pa » filtre ; « coiffe pa » et « grand pa wabbit » restent
littéraux ; « coiffe, pa » est mixte. Corpus courant : 4 288 chaînes /
4 287 formes normalisées, zéro divergence. Les deux noms contenant des virgules
sont protégés par la priorité exacte, sans bypass offre/filtres/ranking.

Les 23/23 familles simples contextuelles restent à 10 px ; les enveloppes
autonomes restent à 18 px, indépendamment du matériau. Info Arme a un vrai
hit-test pointeur, ouvre l'aide passive et équipe au clic sans nouveau Tab stop.
L'observation humaine d'Info Arme établit sa visibilité uniquement ; le reste
est prouvé automatiquement. Aucune tooltip riche/au niveau de la carte n'existe.
L'acceptation humaine bornée des icônes claires n'est pas une certification WCAG.

Le flake de couleur Search est démontré comme TEST_SYNCHRONIZATION_FLAKE :
état sémantique → résolution de style → transition pertinente terminée → frame
→ RGB exact inchangé. Aucun correctif production ni affaiblissement du test.
L'audit final a terminé par deux suites consécutives 410/410 et ciblés 135/135.
Un échec antérieur indépendant DcAction, dans un test inchangé à attente fixe,
a été investigué comme désynchronisation de transition ; aucun défaut Search
n'en est déduit. Promotion : 76/76 contrôles ciblés ; la nouvelle garde
d'ownership porte la suite de 410 à 411 tests sans supprimer ni exclure de test.
Deux exécutions canoniques consécutives sont exigées pour clôturer cette passe.

**SEARCH_CERTIFICATION_EXCLUSIONS = Replace ; Conflicts ; rich/complementary surfaces ; Library ; responsive outside 1920/2560/3840 ; unrelated consumers.**
Ces travaux futurs ne sont ni enregistrés ni couverts par analogie.
Les mentions NON COVERED / PARTIAL et anciens NEXT des jalons datés ci-dessous
décrivent leur état historique, supersédé pour Search par cette promotion ;
les tableaux de statut actuel portent la frontière certifiée.

### Conflicts C1 — transaction métier et annulation, 4 octobre 2026

Les arbitrages d'un ajout de panoplie sont préparés dans un plan temporaire,
puis appliqués ensemble uniquement quand toutes les lignes occupées sont
décidées. Escape, X ou annulation abandonnent le plan complet, restaurent
Panoplie avec sa sélection et son focus, et ne modifient ni slots ni FM. « Garder »
préserve l'objet et sa FM ; un remplacement confirmé applique l'objet entrant et
nettoie uniquement la FM de ce slot. Le choix multi-slot pris dans Replace est
stagé/réservé puis reprend Conflicts, où les collisions restantes sont arbitrées
avant toute mutation. Les règles existantes d'objets déjà équipés/ignorés sont
préservées. Tests domaine et navigateur couvrent l'annulation partielle, le
résultat mixte et le handoff Replace → Conflicts. **C1 techniquement validé.**

### Conflicts — baseline visuelle restaurée après rejet C3/C3R, 5 octobre 2026

`CONFLICTS_C1 = PASS` ; `CONFLICTS_C2_TECHNICAL_NONVISUAL = PASS` ;
`HUMAN_C2_QA = NOT_VALIDATED` ; `CONFLICTS_C3 = REJECTED` ;
`CONFLICTS_C3R = REJECTED` ; `CONFLICTS_VISUAL_BASELINE =
RESTORED_TO_HISTORICAL_PENDING_PRODUCT_REVIEW`.

La présentation Conflicts correspond exactement au HEAD
`3dc3ca556b48f3fa00ed919deeb3016b156819f7` : Panoplie reste visible sous le
dialogue, les cartes conservent tous leurs détails et le rayon de l'enveloppe
est 18 px. Cette baseline ne contient pas de colonne « VS » visible ; un ancien
sélecteur CSS correspondant reste sans élément DOM. Les noms accessibles par
choix, les interactions clavier et le focus suivant, ainsi que l'isolation du
geste sur la couche active, sont conservés sans ajout de libellés ni traitement
visuel. **Conflicts n'est ni couvert ni certifié. Search reste COMPOSITION
COVERED ; Replace reste EXPERIMENTAL / DEFERRED.**

### Replace — R2 mécanique et accessibilité, 27 septembre 2026

**REPLACE_R2 = IMPLEMENTED / TECHNICALLY VALIDATED.** Le flux produit existant
est préservé : depuis un slot occupé, « Remplacer » ouvre Search filtrée au slot
et un autre item s'applique immédiatement ; depuis Search globale, les
destinations Anneau/Dofus occupées gardent leur dialogue de choix. Aucun écran
de confirmation, comparaison, undo ou surface riche n'est ajouté.

La mutation canonique du domaine est idempotente pour le même ID dans le même
slot : IDs, FM/exos locaux, autres slots, exos globaux et BuildState restent
identiques. Un item différent remplace immédiatement sa destination et efface
uniquement sa FM ; les autres slots/FM et exos globaux sont conservés. Le
Replace par slot ne propose pas l'item déjà équipé comme action de remplacement,
sans filtrer la Search globale ni dupliquer le pipeline Search.

Le dialogue `aria-modal` focalise le premier choix de destination, contient
Tab/Shift+Tab en ignorant les contrôles non disponibles, et Échap ferme cette
modale sans fermer Search au même événement. Annulation, Échap et backdrop
rendent le focus au déclencheur valide ; appliquer conserve le parcours existant.
Le handoff Panoplie vers le mécanisme Conflicts existant est couvert. Un test
navigateur Edge réel couvre le remplacement direct, la FM, le no-op de domaine,
le focus clavier, annulation sans mutation, choix d'un anneau, les six destinations
Dofus (dont la dernière était atteinte après défilement dans l'ancienne composition,
élément de preuve de joignabilité historique uniquement) et le handoff Conflicts.

**REPLACE_STATUS = EXPERIMENTAL / DEFERRED ; REPLACE_COMPOSITION = NOT COVERED.**
Ce jalon mécanique n'est ni une QA visuelle humaine ni une conformité de
composition. Aucune valeur de rayon, matériau, typographie, espacement ou style
de destination n'a été migrée ; cela reste R3. Le comportement clavier est
automatisé, mais le petit contrôle humain R2 dans Tauri reste à faire.

### Replace — suspension Search globale acceptée, 4 octobre 2026

`HUMAN_SEARCH_SUSPENSION_QA = ACCEPTED`. Le choix multi-destination depuis Search
globale conserve le workspace monté (requête, filtres, résultats et défilement),
mais le retire du layout visible et des interactions pendant Replace. Le subtree
Search suspendu est exclu des surfaces Liquid et des receivers/émetteurs/occluders
mesurés ; aucune tooltip Search résiduelle ne reste. X/Échap restaurent Search
et son action déclencheuse ; le succès conserve le flux existant. Search par slot
et la reprise d'ajout Panoplie ne sont pas suspendus. R3A, Conflicts et
l'anti-click-through gardent leurs contrats. La géométrie/composition destination
et ce comportement local sont acceptés, sans certification visuelle Liquid globale.

Les audits WebView2 établissent `CURSOR_REFLECTION_CAUSE = NORMAL_ALPHA_DILUTION` :
même framebuffer aux points comparés, canvas Overlay straight-alpha cohérent,
source-over correct, sans double alpha ni mismatch premultiplied démontré. La
couleur du fond modifie normalement la chroma finale du reflet semi-transparent.
`CURSOR_CHROMA_COMPENSATION = NOT_PROMISING` : compensation fixe rejetée et
abandonnée, gains partiels non universels (cyan, noyau blanc clair, certains roses).
`SHARED_RENDERER_LIMITATION = background-independent semi-transparent cursor
reflection cannot preserve perceived chroma uniformly across arbitrary backgrounds.`
Cette limite partagée/future ne bloque plus le comportement accepté avec Search
suspendu. Aucun bug alpha/compositor local n'est démontré, aucun renderer n'est
déclaré corrigé ; shader, énergie, alpha, matériau et géométrie restent inchangés.
Ce statut supersède les attentes optiques historiques ci-dessous pour ce parcours.
**Search reste COMPOSITION COVERED ; Replace EXPERIMENTAL / DEFERRED, NOT COVERED.**

### Replace — composition des destinations par cartes Search, 1er octobre 2026

La destination affiche directement le composant `SearchRichItemCard` avec les
données de l'objet actuellement équipé ; son action principale choisit la
destination à écraser, sans déclencher l'action Search d'équipement. La panoplie
reste une action secondaire distincte. Aucun numéro/libellé de slot ni badge
n'est visible ; le nom accessible distingue les destinations répétées.
Les états multi-destination actuels sont gardés à `{2, 6}` : une rangée de deux
anneaux ou une rangée de six Dofus/Trophées. Les cartes consomment les largeurs et
tracks d'espacement Search projetés ; l'en-tête est invariant et porte le titre
« Quel item remplacer ? ». L'égalisation des cartes réutilise le sizing des
tracks CSS Grid et `align-items: stretch` de Search ; le contenu reste naturel et
aucune hauteur par carte n'est calculée. Les cartes les plus hautes observées
tiennent sans scroll interne dans les bornes de viewport projetées à
1920/2560/3840. Le contrôle navigateur confirme que le dialogue suit le maximum
naturel entre largeur intrinsèque de l'en-tête et largeur de rangée, avec l'inset
Liquid existant. L'audit de couches ne reproduit pas de double contour sur la
coque : bord, outline, ombre et pseudo-couches locales sont absents ; l'edge
visible appartient au renderer partagé et la réserve/inset 1+8 reste inchangée.
Le Frost du titre reste une surface interne distincte, avec son matériau partagé.
Le pointeur atteint
la référence du renderer, les canvas Liquid restent plein viewport sans
atténuation locale ; Replace est sur le plan contextuel requis par R3A, distinct
du plan de base de Search. Cette différence d'empilement ne constitue pas une
recette d'intensité différente. L'ancienne composition deux colonnes, le plafond
820 px, le scroll interne et ses réserves droite/bas sont retirés ; le R2 ci-dessus
reste une preuve historique d'accès à la dernière destination par défilement,
pas le comportement actuel. Le backdrop modal Replace reste transparent et
viewport-sized ; son `blur(10px)` plein écran est restauré sur décision humaine
du 2 octobre 2026 : la scène derrière une ouverture Liquid Overlay doit être
floutée. La suppression précédente est rejetée, l'ancienneté locale ne suffisant
pas à invalider le rôle produit. Le voile partagé du renderer, géométriquement
limité à la surface Liquid Replace, est conservé. Aucun renderer, matériau, plan ou réglage d'énergie
du pointeur n'est modifié. L'audit comparatif du 2 octobre à 1920 en sombre/clair
sur GaneshGL confirmé relève la même énergie à 8 px et les mêmes RGBA aux points
de bord échantillonnés dans les framebuffers base/contextual. Les composites
écran différaient dans ce témoin historique : `openItemSet` ferme Search, tandis
que le choix Replace garde sa surface source sous le backdrop contextuel.
Les voiles locaux ont la même
recette, une registration par surface, sans émetteur/occluder dans ce témoin.
Un Replace ouvert depuis Panoplie garde les mêmes rect/pointeur/RGBA, mais change
de pixels finaux avec son fond : la contribution de composition est démontrée,
pas une moindre énergie intrinsèque du plan contextuel. Ce témoin seul ne
certifiait pas le backend WebView2 ni toute perception humaine. Les audits
WebView2 ultérieurs établissent NORMAL_ALPHA_DILUTION ; la décision produit du
4 octobre accepte Search suspendu, sans fermeture/démontage ni compensation shader.
Replace demeure EXPERIMENTAL / DEFERRED, sans certification Liquid générale.

Tests navigateur rendent les deux compositions et témoins hauts aux trois
références, en sombre/clair, avec parité Search, absence de débordement/scroll,
invariance de l'en-tête, activation, annulation, contexte accessible et action
secondaire Panoplie. La QA humaine a accepté la géométrie/composition de
destination : titre invariant, rangées 2/6, hauteurs égales, absence de scroll
et réutilisation de `SearchRichItemCard`. Cette acceptation ne couvre pas le
rendu Liquid global. Le blocage optique historique est supersédé pour le parcours
global par la suspension Search acceptée, sans prétendre corriger le renderer.
**Search reste COMPOSITION COVERED ; Replace reste EXPERIMENTAL / DEFERRED et NOT COVERED.**

### Replace — historique optique Liquid, 3 octobre 2026 (statut supersédé ci-dessus)

La conformance de composition Replace suit les décisions produit actuelles :
titre invariant, deux anneaux sur une rangée, six Dofus/Trophées sur une
rangée, véritable `SearchRichItemCard`, hauteurs égales par le track partagé,
sans scroll interne. Le blur global du backdrop LiquidOverlay est restauré.
Les contrôles de géométrie et audits du renderer ne démontrent pas de bug local
Replace pour le contour ou l'illumination. Sur fond identique, le composite
local historique Panoplie/Replace correspond aux points mesurés ; la scène
complète varie avec le fond et la pile d'overlays.

Le blocage optique alors consigné ne bloque plus le parcours accepté avec Search
suspendu. NORMAL_ALPHA_DILUTION est établi ; la limite partagée reste future.
Le renderer GaneshGL partagé n'échantillonne pas réellement luminance, chroma ou détail du
fond pour adapter sa réponse. Les voies rasterisation/capture DOM et composition
destination-aware sont rejetées. La décomposition edge/pointeur testée en
WebView2 atténue le highlight Panoplie, n'améliore pas Replace et le stress
Search 3840×2160/DPR2 dépasse 15 s. Elle ne préserve pas le transfert RGB/alpha
historique comme composite final. Ce résultat n'est pas une validation visuelle
de Replace. Aucun correctif métier local ne doit compenser le renderer partagé.
Une éventuelle voie RGB/alpha conjointe avec sorties bornées/MRT relève d'un
chantier GaneshGL partagé séparé et n'est pas engagée.

**SEARCH = COMPOSITION COVERED. REPLACE = EXPERIMENTAL / DEFERRED.** Aucun
quatrième prototype renderer ni ajustement local Replace n'est ouvert par ce
constat.

### R3A — ownership partagé de la chaîne Replace, 27 septembre 2026

Une seule `createDcActiveSurfaceStack(document)` applicative consomme l'API
publique de l'UI `97d6cde2cf6e8b76476b3b3325d11e337cdf7edd` et se dispose au
démontage. Search / Replace / Panoplie / Conflicts s'enregistrent seulement
pendant leur présence réelle. La couche bloquante supérieure possède Tab,
Shift+Tab, focus, Échap et geste pointeur ; un Échap ou backdrop ne ferme pas
deux couches et ne déclenche pas le chrome couvert. La restauration suit le
déclencheur réel ou le contexte valide sous-jacent, sans BODY normal. Search
→ Panoplie reste un transfert et Replace → Conflicts garde sa frontière métier.

Les infobulles simples restent passives et hors stack : dans Search, leur
premier Échap les ferme seul, la même touche maintenue ne ferme pas Search et
la vraie sortie/rentrée réautorise l'aide. Le trap/Escape Replace local redondant
est remplacé par l'ownership partagé ; aucune logique métier/FM n'est déplacée.
Tests navigateur durables sombre/clair sur les quatre surfaces, backdrop,
clavier/chrome couvert, annulation et gestes non-clics. Les gardes Search et la
visibilité de destination restent actives. **Search COMPOSITION COVERED ;
Replace EXPERIMENTAL / DEFERRED, visuel R3 encore ouvert.** Aucun matériau,
rayon, espacement ou style de focus n'est migré. QA humaine d'interaction R3A
acceptée : les comportements Search/Replace et les parcours clavier/pointeur
testés sont corrects ; une action physique agit au plus sur la couche supérieure.
Le clic extérieur qui ferme une surface Liquid bloquante n'active pas le contrôle
placé dessous. Le routage du focus est accepté ; son traitement visuel reste en
attente de la conformité visuelle Replace R3. Les surfaces héritées/non
conformisées peuvent encore exposer un contour natif/sombre ; aucune acceptation
visuelle n'est revendiquée.
Library/confirmations, Conditions, simulation/invocation, Allocation et
sync/update restent hors migration ; ce n'est pas une conformité app-wide.
Validation R3A : 69/69 ciblés, 419/419 canoniques (416 + trois nouveaux scénarios
navigateur, sans perte/exclusion) ; build/typecheck, validate/strict (0 erreur),
boundaries, governance et diff-check PASS. Les gardes de SHA et de lifecycle
tooltips sont actualisées pour ce repin, sans changer leur contrat géométrique.

### Replace — correction R3 après refus visuel initial, 28 septembre 2026

La première version R3 n'a **pas** été acceptée par l'humain comme conformité
visuelle complète. La migration de matière, de typographie et d'anatomie de la
fiche d'item équipé n'avait pas été décidée : les classes Frost et la hiérarchie
textuelle antérieures sont restaurées. Seuls ses rayons internes 10 px, les
actions canoniques approuvées et la tooltip simple contextuelle 10 px restent.
Le dialogue autonome conserve 18 px ; titre, fermeture et cartes de destination
restent à 10 px, ces dernières étant des boutons natifs avec Focus partagé.
La largeur du dialogue dérive des pistes CSS ; les relations titre/contenu,
cartes entre elles et inset de carte suivent leurs rôles respectifs de 8 px,
sans « tout à 8 px ». Une réserve structurelle protège la barre et la fin du
défilement ; le faux espace de 11 px entre image et métadonnées est ramené au
gap fonctionnel de 8 px. Les anciens overrides de typographie des cartes de
destination ont été retirés, sans migration globale d'autres cartes.
Search répare séparément deux régressions : le bouton de caractéristique
composé reçoit le contour Focus canonique visible avec sa réserve optique de
2 px ; un clic intentionnel rouvre le champ Search encore focalisé après X ou
Échap. Le focus partagé des catégories et Niveau/Reset n'est pas remplacé.
Search demeure **COMPOSITION COVERED** sous ces gardes ; R2, R3A et la
visibilité de destination par slot restent inchangés. **Replace reste
EXPERIMENTAL / DEFERRED, NOT COMPOSITION COVERED** : le rendu R3 corrigé exige
une distinction de QA : la géométrie/composition destination a été acceptée par
l'humain ; le parcours global avec Search suspendu est également accepté.
La limitation optique partagée reste future, sans certification Liquid générale.

### Mini-chrome frameless — pilote local BuildPlanner, 24 septembre 2026

**LOCAL PILOT / HUMAN VISUALLY ACCEPTED = YES** pour l'état courant, jugé assez
abouti pour être conservé au checkpoint ; cette acceptation ne prétend pas à un
design final ni à une identité pixel-perfect. Thème à gauche, minimiser/
maximiser/fermer à droite, ancrage horizontal aux tangentes des panneaux
latéraux et placement vertical dans leur bande extérieure vide. Largeur 3u,
gaps 1u, barre fixe 2 px, sans mouvement au survol/focus ; le halo utilise les
couleurs propres aux contrôles et la hiérarchie locale 3/9/20/36 px. Boutons
sémantiques, toggle/persistance du thème existants, actions Tauri existantes,
hitboxes limitées et wrapper non-interceptant ; aucun doublon du contrôle thème.

Cette composition reste locale au pilote BuildPlanner : **pas de promotion
COVERED/STABLE et pas d'extraction DofusCompanionUI dans ce mandat**. Elle fournit
une base suffisamment explicite pour étudier ultérieurement une extraction
partagée ; celle-ci devra définir séparément son API réutilisable et n'est pas
présumée validée par l'acceptation visuelle locale. Le binding `uiGeometryStyle`
sur le wrapper fournit les métriques géométriques UI projetées consommées par
les pistes/gaps et ancrages ; le validateur les classe report-only comme un
31e style dynamique non résolu, pas comme une recette matérielle locale.

### Hiérarchie des rayons — intégration du contrat commun, 24 septembre 2026

BuildPlanner consomme le contrat publié par DofusCompanionUI
`57e789b3bb1479bd9c8f355ca346b65aa7434f5f` :
`--dc-radius-envelope` = 18 px pour les enveloppes indépendantes de niveau 1 ;
`--dc-radius-internal` = 10 px pour les surfaces secondaires internes et les
contrôles compacts. Le matériau ne détermine pas le rôle. Les coques locales
conformisées optent explicitement pour `--dc-surface-radius` sur la surface
cible ; les 23 familles actuelles de tooltips simples auditées comme extensions
contextuelles optent pour le rôle interne de 10 px, dans leur périmètre
d'ancrages fermé. Une surface réellement autonome garde le rôle d'enveloppe.
Le cadre personnage est Liquid mais interne
(10 px), et son décor intérieur à 9 px reste une dérivation géométrique de
10 px moins la réserve d'arête de 1 px.

Périmètre intégré : enveloppes Build et Search (18 px), tooltips simples
contextuelles auditées (10 px), cartes Search, cadre personnage, cartes Bonus Pano, slots,
stats internes, Allocation, Tags actifs, FM globale, rack de filtres de
bibliothèque, rack de classes, actions de menus et champ de recherche de
bibliothèque (10 px). Les consommateurs hors de ce périmètre gardent leurs
fallbacks historiques ; `--dc-radius-action` 14 px reste une compatibilité
legacy et n'est pas utilisé comme rôle par ce périmètre. Cette intégration ne
promeut pas Search global au statut COVERED. La recertification complète a
révélé six familles de consommateurs conformisés restées à 14 px ; elles sont
maintenant corrigées vers le rôle interne : groupes Dommages/Résistances, quatre actions
d'en-tête Build, champ Search, fermeture Search et action d'aperçu des dégâts.
La vérification de leurs styles calculés couvre sombre et clair ; Search global
reste NON COVERED. Le champ d'équipement au repos, découvert ensuite à 14 px,
reçoit aussi l'opt-in interne ; la recherche Bibliothèque conserve son opt-in.
Ces champs résolvent à 10 px dans les deux thèmes.

**État intégré après recertification — validé visuellement par l'humain dans
Tauri le 24 septembre 2026.**
La régression temporaire de matière sur les trois grands panneaux Liquid est
résolue. Sa cause était la spécificité accrue d'un sélecteur local BuildPlanner,
qui faisait gagner les anciennes déclarations locales de bordure et d'ombre à
la neutralisation Liquid ; ce n'était pas une régression de matériau ou de
défaut dans le repin DofusCompanionUI. Les règles de style ont retrouvé leur
cascade compatible, tandis que l'opt-in du rôle d'enveloppe 18 px est isolé.
Les panneaux retrouvent leur bordure et leur ombre neutralisées ; la hiérarchie
18/10 reste active. L'humain accepte le rendu courant comme pouvant être
conservé ; le nouveau langage de rayons lui paraît encore inhabituel, sans
défaut nécessitant une correction et sans prétention de perfection esthétique
ni d'identité pixel-perfect avec des captures historiques.

## Preuves communes à toute occurrence déclarée

### Search — retour thème historique précédant le mini-chrome, 18 septembre 2026

**IMPLEMENTED ; HUMAN_VISUALLY_VALIDATED_FOR_CHECKPOINT = YES.**
**THEME_BUTTON_CURRENT_STATE = HISTORICAL_VERSION_RESTORED_FOR_CHECKPOINT**.
**THEME_BUTTON_HUMAN_VALIDATED_FOR_CHECKPOINT = YES** ;
**THEME_BUTTON_FINAL_DESIGN = OPEN**. L'humain a accepté visuellement cet état
historique comme transition pour le checkpoint. Cela ne certifie pas une
identité pixel-perfect avec l'ancienne version et ne clôt pas le design final.
DcAction a été refusé visuellement :
retour exact au bouton natif/recettes historiques,30/40/60 et glyphe21/28/42,
rayon999, même comportement. Exception locale transitoire autorisée pour ce
checkpoint uniquement ; retrait lors du futur chrome commun (thème, contrôles
fenêtre, drag frameless). Aucun contrat DS créé ni corrigé localement. Cet état
historique a été supersédé le 24 septembre par le pilote mini-chrome décrit
ci-dessus ; ses détails sont historiques et ne décrivent plus le placement
actuel du contrôle thème.

Validation humaine acquise : géométrie Search,27 catégories, tri-state et
include/exclude, Niveau/Reset, suivi MAX, nouvelle famille d'icônes/noms DofusDB,
Pièges/Puissance Pièges/Renvoi et deltas visibles concernés de Search Item Card.
L'état vide corrigé, la fixture SC1/SC2 et le nettoyage hors thème sont conservés.
Seules les assertions de migration thème refusée et de suppression de son CSS
sont remplacées ; les autres tests/contrats restent actifs.

**État des corrections mécaniques Search au 25 septembre 2026 :** minima de
caractéristiques bornés en entiers à ±4 000 (Hunter et Niveau inchangés),
survol/persistance de tooltip passive et fermeture Échap avec suppression de
réouverture jusqu'à sortie/rentrée, et focus-visible partagé de DcCompactControl
résolus techniquement. Le focus partagé a été vérifié sur les consumers BuildPlanner
réels (catégorie, Niveau, Reset), en thèmes sombre/clair et états neutre/sélectionné ;
outline Focus externe 1 px + offset 1 px, sans déplacement, aucun workaround local.
Le 25 septembre 2026, l’humain a inspecté dans Tauri Level et « Réinitialiser »
après la correction du clipping de l’outline externe : celui-ci est entièrement
visible et le rendu est accepté pour cette correction limitée, sans certification
visuelle globale de Search.
**SEARCH_GLOBAL_COMPOSITION = PARTIAL ;
Search global = NON COVERED** ; pas de nouvelle promotion par cette validation.
[Preuves et résultats de la passe](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#search--retour-thème-historique-pré-checkpoint-18-septembre-2026).

Ciblés73/73, suite394/394, build/typecheck, validate/strict0, boundaries,
governance/diff PASS ; legacy669→671 limité au retour historique, dynamic30.
Douze états aux1920/2560/3840 identiques à l'avant DcAction ; captures1920
sombre/clair byte-identical. Clic, Entrée/Espace, focus/persistance vérifiés.
Tauri5175 relancé sans console et laissé sur Bouftou ; retour humain acquis pour
ce seul état transitoire.

### Historique — easy wins locaux, 18 septembre 2026

La migration thème ci-dessous est refusée et supersédée par le retour ci-dessus.
Ses mesures et validations techniques restent historiques, pas un design final.

**IMPLEMENTED / TECHNICALLY_VALIDATED / HUMAN_VISUAL_VALIDATION_REQUIRED.**
État vide global corrigé : zéro résultat final suffit, avec/sans query ; même
message et espacement que la branche slot inchangée. Bouton thème `DcAction`
icon public, aucun CSS physique local ; taille32/43/64 et glyphe20/27/40 aux
1920/2560/3840. Handler, aria-label, dispatcher tooltip et stockage du thème
inchangés. Insertion compatible dans le prepend Search, sans workaround.

Nettoyage des sept groupes morts démontrés uniquement ; grille fermée, panneau
équipé et styles partagés encore consommés conservés. Fixture
`search-rich-choice.test.ts` actualisée : identité SC2 centrée/métadonnées inline,
sections sans h4, séparateur1/inset8, S1 local SC1 12/700/18, image projetée48.
Assertions métier, effets, Weapon Info, Conditions et modificateurs conservées.

Ciblés73/73, suite394/394 ; build/typecheck, validate/strict0, boundaries,
governance/diff PASS. Legacy671→669 ; dynamic30 inchangé, aucune baseline
modifiée. Douze comparaisons réelle app globale/slot ×dark/light ×3résolutions :
header/champ/scroll/cartes strictement identiques avant/après ; états vides,
clic et clavier du thème vérifiés,0erreur JS. Captures sombre/clair inspectées.
Tauri5175 avait été laissé sur Bouftou sans console ; migration ensuite refusée.

**Search global NON COVERED ; conformité complète encore PARTIAL.** Les
capacités numériques, Escape/survol tooltips et focus DcCompactControl restent
hors scope. Rendu/structure internes de carte PASS ; réserves sur ses tooltips
participants inchangées. Le jalon humain daté ci-dessous n'est pas une nouvelle
recertification de l'arbre utile actuel. Aucun consumer dérivé promu.
[Preuves détaillées](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#search--easy-wins-locaux-18-septembre-2026).

### Statut actuel — Search Item Card, 14 septembre 2026

**Search Item Card = COMPOSITION COVERED**, sur décision humaine explicite
après audit final : **A=11 / B=10 / C=0 / D=0**,
`SEARCH_ITEM_CARD_COMPLIANCE = PASS_WITH_LOCAL_JUSTIFICATIONS`.
UI réellement consommée : `b297138a073cc1f00c1fdf026fdffdcfc375d1fa`.
Les10 B restent **LOCAL JUSTIFIÉ** : notamment typo compacte SC1, anatomie et
capacités/pistes mesurées par carte, composition et projections métier locales.
Ils ne deviennent ni fondations ni nouvelle composition STABLE du package UI.

La certification couvre la carte et ses descendants participants en Search
globale et par slot : S1, Weapon Info, dégâts/effets d'arme, Conditions,
ItemSpecialEffect, effet724 dans son seul rendu actuel,616 modificateurs de
sorts, séparateurs, interactions/accessibilité et tooltips simples concernés.
Géométrie publique tooltip entière : `BORDERED_TOOLTIP_FRACTIONS = 0` ;
validation humaine Tauri acquise pour présentation, centrage, bords et thèmes.
Audit final :372 mesures tooltip (216 survols réels de sorts et156 contrôles
géométriques par dispatcher de métadonnées non interactives),168 rendus de
14 cartes dans12 configurations globale/slot ×3résolutions ×2thèmes.
Aucun nouveau wrap/crop/overflow, aucune régression des descendants ; ciblés
55/55, suite308/308, build/typecheck, validate/strict0, boundaries/governance/
diff PASS. Legacy698/dynamic30 inchangés. Preuves et limites dans
[l'audit final](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#search-item-card--composition-covered-14-septembre-2026).

**À la clôture de la carte le 14 septembre : Search global = NON COVERED.**
La promotion distincte du 26 septembre couvre les sous-zones Search actuelles ;
consumers dérivés, menus, conflits/remplacements et tooltips riches restent exclus.
PA/Wabbit est résolu techniquement par la priorité des noms/alias complets
exacts, sans modifier le parsing partiel. Le 26 septembre 2026, une revue
humaine ciblée a jugé acceptables pour l'instant les icônes de filtre/catégorie
Search en thème clair effectivement examinées ; leur réserve d'arbitrage est
close pour cette frontière de certification seulement. Aucune retouche, aucun
seuil produit de contraste ni aucune certification WCAG/non-textuelle n'en
découle. Cette acceptation ne certifie pas les autres réutilisations et
n'interdit pas une finition visuelle ultérieure. La certification Search
bornée est désormais acquise séparément au 26 septembre 2026 ; les refontes
futures Replace, Conflicts et tooltips riches restent exclues. Le déclenchement d'une action de carte ne
certifie pas le menu qu'elle ouvre.

### Actualisation catalogue — clôture technique du16 septembre2026

Offre3759,334 exclusions source-only,4093/4093 décisions résolues,0 unresolved.
L'effet724 n'est plus un lot d'offre à arbitrer :11 retraits décidés,10 objets
utiles conservés, ligne cosmétique omise du compact ; donnée source complète
conservée, pas de résolution des titres ni de mutation du corpus.
Outil/Pioche sont visibles par décision locale ; montures/certificats, Pk,
Vampyre/PO et les autres Conditions suivent leurs décisions documentées.
Les contrats visuels de carte ne sont ni modifiés ni promus par ce bilan.
La preuve de rendu datée du14 septembre ci-dessus reste celle de son périmètre ;
les deltas ultérieurs et leurs éventuelles réserves humaines restent dans les
audits spécialisés. Cette passe tests/docs n'en fabrique aucune validation.
Voir [clôture catalogue](research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#catalog_technical_closure_2026_09_16)
et [Conditions](research/frontend-audit/ITEM_CONDITIONS_SAFE_FIX_2026-09-15.md).

### Search — Catégories tri-state, 18 septembre 2026

**IMPLEMENTED / TECHNICALLY_VALIDATED / HUMAN_VISUALLY_VALIDATED.**
27 contrôles `DcCompactControl`, ordre et géométrie inchangés. Modèle partagé
globale/slot : deux Sets disjoints ; inclusion vide = wildcard/all ; les rouges
opposent toujours un veto. Cycle natif neutre→inclus→exclu→neutre. Reset central
vide ces deux Sets en plus des filtres existants, sans toucher au texte Search.
Aria-label catégorie/état, tooltip simple existant avec aide au clic ; aucun
nouveau système de tooltip, geste de molette/clic droit ou correction de focus.

La décision humaine réutilise localement les contours caractéristiques :
`--success` inclus, `--dc-danger` exclu, sans fond ni variation border-box.
Exception bornée à ces27 boutons, NON COVERED ; retrait lorsque remplacée par
un contrat commun include/exclude validé. Aucun token/variante UI nouveau.
Search global reste NON COVERED ; Search Item Card COMPOSITION COVERED inchangée.

Ciblés30/30, suite391/391, build/typecheck, validate/strict0,
boundaries/governance/diff PASS. Legacy671/dynamic30, baselines inchangés.
QA16 configurations globale/slot ×dark/light ×1920/2560/3840 et fenêtre1920×640 :
0overflow/erreur JS, contours/matériau et dimensions contrôlés dans les3 états.
1920 :27×32, gap8, largeur1072 ;2560 :27×43, gap11, largeur1447 ;
3840 :27×64, gap16, largeur2144. Search/Niveau/Reset/Fermer et52 stats inchangés.
Validation humaine acquise : cycle/états et modèle include/exclude, témoin Bouftou
avec Coiffe verte/Cape rouge. [Détail](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#search--categories-tri-state-18-septembre-2026).

### Search — Niveau + Reset filtres, 18 septembre 2026

**IMPLEMENTED / TECHNICALLY_VALIDATED / HUMAN_VISUALLY_VALIDATED.**
Géométrie, molette/accélération, clic Niveau, Reset filtres et query conservée
validés humainement, ainsi que la correction ultérieure de suivi MAX.
**LEVEL_CONTROL = IMPLEMENTED ; RESET_CONTROL = IMPLEMENTED.** La suppression
temporaire du jalon précédent est supersédée ; son bandeau est validé humainement.
Search global NON COVERED et Search Item Card COMPOSITION COVERED restent distincts.

- `SearchLevelRangeControl` : une coque `DcCompactControl` neutre, rôle Compact,
  deux zones de molette, séparateur texte ; aucun token/matériau/focus local.
  Aria-label MIN/MAX/aide et dispatcher tooltip canonique existant.
- `SearchQuickFilters` : rangée secondaire en bas par flex/margin-top:auto ;
  chaque contrôle traverse deux colonnes réelles avec leur piste de gap.
 1920 :136+8+136×32 ;2560 :181+10+181×43 ;3840 :272+16+272×64.
  Les gaps intermédiaires suivent la distribution entière existante, pas un
  scale manuel. En1920×640, scroll gauche indépendant et reveal clavier préservés.
- Plage initiale1→niveau du build hydraté, comparaison inclusive du niveau item
  déjà lu par Search. Clamp à la baisse inchangé ; à la hausse, MAX suit le
  nouveau niveau seulement s'il égalait l'ancien, reçu par le watcher Vue.
  Une borne inférieure personnalisée reste inchangée, sans mode/état ajouté.
  Moteur `acceleratedWheelStep` directement réutilisé, sans copie ni modification.
  Clic Niveau = plage seule ; reset central = stats/exclusions/types/plage.
  Query, build, slot et contexte hors filtres conservés ; pagination remise à72.
- Ciblés27/27, suite386/386, build/typecheck, validate/strict0, boundaries,
  governance/diff PASS ; legacy671/dynamic30 inchangés.16 états réels isolés,
  globale/slot ×dark/light ×3résolutions +fenêtre courte ;0erreur JS/overflow,
  géométrie entière, interactions/molette/tooltips/reset et pagination72→144.
  La QA guidée par frontend-testing/Playwright utilise Edge isolé (Browser
  plugin absent), sans contrôle du bureau réel ; captures sombre/clair inspectées.
- Suivi MAX :24 essais A–F globale/slot ×dark/light ; query (G), filtres et
  rectangles conservés,0erreur JS. Aucun changement CSS/composant/DS.
- Tauri5175 relancé sans console visible via `Start-Process -WindowStyle Hidden`,
  sur Lassay,140–194, autres filtres neutres ; build194/bibliothèque/localStorage
  préservés. Fenêtre2560×1392 inchangée, aucun contrôle du bureau.
  Suivi MAX validé humainement ; ancien NEXT satisfait, reprise dans PROJECT_STATE.

### Historique — bandeau 27 catégories et retrait des filtres avancés, 17 septembre 2026

**IMPLEMENTED / TECHNICALLY_VALIDATED / HUMAN_VISUALLY_VALIDATED.**
Validation acquise dans le mandat pré-checkpoint du18 septembre ; les mesures
ci-dessous décrivent la passe initiale, avant le retour Niveau/Reset.
Search global reste NON COVERED ; Search Item Card garde son jalon COVERED.
Cette section remplace les descriptions historiques du panneau détaillé et
des cinq rangées de catégories ; aucun ancien système avancé ne reste actif.

- `SearchTypeFilters` partage entre globale/slot une ligne intrinsèque de27
  `DcCompactControl`, ordre antérieur7+3+5+6+6 intact, mêmes images/aria/tooltips.
  Largeur des boutons/gaps issue des tokens UI projetés, pas de constante95u.
- Aux1920/2560/3840 : boutons32/43/64 ; gaps8/11/16 ; rangée1072/1447/2144 ;
  Search760/994/1520 puis un seul gap avant Fermer32/43/64.
  Input téléporté dans sa cellule résiduelle ; barre centrale non raccourcie.
- Ancien trigger/panneau/actions externes supprimés avec états, handlers,
  min/max, observers, styles et attentes de tests obsolètes. Aucun fallback.
  **LEVEL_CONTROL = TEMPORARILY_REMOVED ; RESET_CONTROL = TEMPORARILY_REMOVED**
  sur décision humaine, sans réimplémentation ni placeholder bas-gauche.
- `SearchQuickFilters` contient uniquement52 stats11/11/15/15 ; Hunter final,
  machine none/0/signé/exclusion et51 mappings/42PNG conservés. Scroll gauche
  indépendant conservé pour les fenêtres courtes ; fade absent sans overflow.
  Aux1920×1080, les stats finissent ày652, espace continu280×400 dèsy660.
- QA application réelle isolée :12 états globale/slot ×dark/light ×3résolutions,
  zéro erreur JS/overflow,27 catégories non coupées, boîtes du bandeau entières.
  Fixture rendue :10 états dont1920×640/1032, scroll clavier/molette indépendant.
  Suite380/380, build/typecheck, validate/strict0, boundaries/governance/diff PASS.
  Legacy698→671 par suppression réelle, dynamic30 inchangé ; aucune baseline,
  fingerprint ou allowlist modifiée. Aucun changement de contrat UI/focus.
- **Ancien NEXT satisfait : bandeau et espace libéré validés humainement.**
  Niveau/Reset implémentés depuis ; focus commun reporté explicitement.
  Roadmap/UI/AppData préservés ; DOCUMENTATION_DRIFT_PENDING OUI.

### Icônes standard — famille locale canonique, 17 septembre 2026

**IMPLEMENTED ; TECHNICALLY_VALIDATED ; HUMAN_VISUALLY_VALIDATED.**
L'humain valide les nouveaux visuels, notamment Renvoi/Pièges/Puissance Pièges
et la cohérence filtres/cartes. Aucun cadrage alpha réintroduit ; le jalon
Search Item Card COMPOSITION COVERED est conservé, sans promotion globale.
**Search global = NON COVERED.**

- Source canonique unique : `src/compositions/statIcons.ts`,51 clés métier
  distinctes → `public/stat-icons/*.png`. Chemins locaux namespacés, prioritaires
  et déterministes ; aucun appel/fallback aux caches pour ces51 stats.
- Import exact du JSON humain :51PNG,98167octets,42contenus distincts.
  Renommage validé du17 septembre :51 mappings DofusDB historiques retrouvés,
  42PNG physiques/78918octets après9 mutualisations byte-identical.
  Noms seulement : hash de chacune des51 sémantiques préservé dans le manifest.
  SHA-256 du JSON :`18fc74f7a0c217e78d3db3d26963b8bf1b9accf38a422ea04d46608c52450990`.
  Le manifest de test protège chaque hash, taille et dimension native.
  Aucun pixel modifié, crop/resize/alpha framing/base64 ou hotlink runtime.
- `searchStatIconFraming.ts`, métadonnées/props/SVG/styles dédiés et tests
  de cadrage supprimés. Les composants gardent les img et tokens natifs :
  filtres20/27/40, cartes18/24/36 aux1920/2560/3840.
- Hunter reste `armeChasse.png`,52e filtre, dernier en colonne4 ; Scale
  reste non mappé. Aucun sp/ps/chs importé ; aucune sémantique dédupliquée.
- Propagation naturelle : filtres/cartes, stats/allocation/FM, Conditions,
  tags, détail/survol/Bonus Pano et autres projections d'effets partagées.
  Les buffs de caractéristiques et relevés d'invocation utilisent aussi le
  registre ; résistance fixe/% réutilise le mapping métier déjà existant.
  Pas de changement CSS de ces surfaces, de calcul métier ou de filtre.
- Aucun ancien PNG physique supprimé : les42 anciens filenames des51stats
  sont dans le cache partagé AppData, pas des assets possédés par ce repo.
  Combat/dégâts élémentaires, déplacements, effets de sorts/modificateurs,
  pictogrammes composites d'invocation et resArme/resSort hors51 sont préservés.
  Ces images ne servent plus de secours aux51stats ; cache/Sync inchangés.
- Validation : ciblés72/72, suite379/379, build/typecheck, validate/strict0,
  boundaries/governance/diff PASS ; legacy698/dynamic30 inchangés.
  Aucun baseline/fingerprint/allowlist modifié.
- QA navigateur isolé :36 états avant/après, globale/slot ×dark/light
  ×1920/2560/3840, mêmes rectangles/textes,0 overflow/erreur JS.
  51images locales chargées + Hunter ; Pièges/Renvoi sans bullet ni SVG.
  Détail/survol Lassay : img19px et lignes inchangés même en vidant l'ancien
  cache de ces icônes. Les compétences frontend/Playwright ont servi à la
  comparaison du rendu ; Browser plugin non disponible, Edge isolé utilisé.
- Tauri/WebView2 réel sur5175 vérifié à1920×1032 : Sulik puis Dagues Lassay,
  51images locales, filtres20px/cartes18px,0overflow/erreur JS.
  Build/bibliothèque inchangés ; aucune prise de contrôle du bureau.
  Après HMR, le diagnostic utilise l'instance Vue montée, pas l'ancienne
  instance démontée restée dans `app._instance`. Aucun correctif produit
  nécessaire pour cette particularité de l'outil de diagnostic.
- Renommage seul :36 captures d'icônes témoins et228 lignes de stats
  pixel-identiques,36 états globale/slot ×dark/light ×1920/2560/3840 avec
  mêmes géométries. Les seuls écarts des captures de cartes complètes sont
  au fond animé visible à l'extérieur du coin arrondi, pas dans leurs stats.
- **NEXT = décision humaine sur la prochaine étape des filtres Search.**
  Tauri/Vite restent ouverts sur Lassay ; Sulik est le témoin Renvoi.
  Aucun nouveau chantier, promotion UI ou action Git.
  Roadmap utilisateur et package UI préservés ; DOCUMENTATION_DRIFT_PENDING OUI.

### Historique supersédé — Search filters et cadrage alpha, 16 septembre 2026

> Le cadrage décrit ci-dessous a été retiré lors du remplacement canonique
> du17 septembre. Ses validations ne certifient pas les nouveaux PNG.


Validation humaine acquise : 52 filtres en 11/11/15/15, Hunter dernier,
cinq rangées de types, géométrie bornée et scroll gauche indépendant.
Pas de promotion COVERED de Search global ni de son prototype de filtres.
Le défaut de focus commun DcCompactControl reste ouvert et séparé.

**Delta autorisé LOCAL JUSTIFIÉ, validé humainement le17 septembre2026 :**
seuls les trois PNG à padding excessif sont cadrés dans les quick filters
Search globale/par slot. `searchStatIconFraming.ts` (ancien nom
`searchQuickIconFraming.ts`, généralisé le17 septembre) porte la projection
locale ; CharacteristicFieldButton reçoit une métadonnée optionnelle.
Sans elle, le DOM `img` et son comportement sont conservés. Les descripteurs
existants fournissent le nom de fichier, sans mapping par libellé français.

Bornes alpha > 0 réellement mesurées, droite/bas exclusifs, sources 32×32 :

| PNG | Gauche/haut → droite/bas | Alpha source | Alpha à 1920 |
| --- | --- | --- | --- |
| tx_trap.png | 8/9 → 22/23 | 14×14 | 18×18 |
| tx_trapPercent.png | 8/6 → 24/26 | 16×20 | 14,4×18 |
| tx_return.png | 4/7 → 25/26 | 21×19 | 18×16,286 |

Le viewBox carré a pour côté `max(alphaWidth, alphaHeight) / (18/20)` et
pour centre celui des bornes alpha ; il affiche le PNG original avec une
échelle uniforme. Aucun dessin/vectorisation, nouveau fichier image, token
DS ou transform réglé à l'œil. Le viewport extérieur conserve
`--dc-action-icon-size` : **20/27/40** aux **1920/2560/3840**.
Les fractions internes de rasterisation ne modifient aucune boîte de layout.
Les bounds sont propres aux fichiers mesurés : les réauditer si ces sources
changent. Cette correction ne devient pas un traitement global des icônes.

`critique.png`, `puissance.png`, les 49 autres images, les valeurs/états,
les boutons64×32 de référence, tracks/gaps, Hunter, types et scroll restent
inchangés. Aucun PNG/cache utilisateur, Sync, DofusCompanionUI ou carte touché.
QA réelle isolée : **12 configurations**, globale/slot ×dark/light ×3résolutions,
centrage/ratio/alpha entièrement dans le viewport, 52 filtres/49 images natives,
aucune erreur JS ; clic/exclusion/molette/reset conservés.
Le test runtime des vrais composants protège aussi l'absence de métadonnée,
la géométrie, les cinq rangées et les scrolls indépendants sur16 configurations.
**HUMAN_VISUAL_VALIDATION_REQUIRED = NON** pour ce cadrage des filtres validé
le17 septembre ; le nouveau delta des cartes ci-dessous reste à valider.
Validation finale : ciblés **16/16**, suite **375/375**, build/typecheck,
validate/strict0, boundaries/governance/diff PASS ; legacy698/dynamic30
inchangés. Aucun baseline/fingerprint/allowlist modifié.
Tauri/WebView2 sur5175 reçoit le cadrage via HMR : trois icônes visibles20×20,
boutons64×32 ; build, bibliothèque, stockage et états de filtre préservés.

### Historique supersédé — cohérence filtres/cartes, 17 septembre 2026

> Ancien état technique conservé pour traçabilité ; module de framing et
> fallback stat/effect retirés de la famille canonique51. NEXT supersédé ci-dessus.


Inventaire exhaustif de l'offre3759 :43 filenames demandés par23049 lignes
d'effets visibles ; exactement trois effect MISS / stat HIT, sans collision :
tx_trap (8), tx_trapPercent (13), tx_return (9). Aucun filename demandé absent
des deux caches. Les21 premières lignes retrouvent une image ; les9 Renvoi
avaient déjà l'exception désormais remplacée par le resolver effect → stat → vide.

La projection transmet `iconFraming` explicitement à SearchRichItemCard ; aucune
table/cache/inférence de blob URL dans la carte. Même cadrage90% que les filtres,
mais viewport dense canonique18/24/36 (filtres20/27/40). À1920, alpha utile :
Pièges16,2×16,2 ; Puissance Pièges12,96×16,2 ; Renvoi16,2×14,657.
Le conteneur SVG existant ne fait qu'afficher le PNG original, sans vectorisation
ni nouvel asset. Typo, S1, Hunter, Scale, autres blocs, actions, caches et UI inchangés.

Les autres consumers `effectIconUrl` gardent leurs img/styles natifs : détail,
survol, Bonus Pano, conflits/remplacement. Effet naturel mesuré sur Dagues Lassay
en détail/survol : bullet14px → img19px, ligne14 →19px ; aucun framing ajouté.
Les bonus de panoplies n'ont que Renvoi dans ce triplet, déjà résolu auparavant.

Recertification technique : ciblés65/65, suite377/377, build/typecheck,
validate/strict0, boundaries/governance/diff PASS. Legacy698/dynamic30,
baselines/fingerprints/allowlists inchangés. QA réelle36 rendus avant/après,
globale/slot ×dark/light ×1920/2560/3840 : filtres/cartes/sections identiques
géométriquement, aucun overflow/erreur JS ; pistes extérieures entières.
Tauri/WebView2 vérifié à2560 : cartes24px, filtres27px ; build/bibliothèque
préservés, Dagues Lassay laissée ouverte sur5175, Sulik témoin Renvoi.

**HUMAN_VISUALLY_VALIDATED**, pour les trois icônes et leur famille actuelle,
sur décision explicite du mandat pré-checkpoint du18 septembre. L'ancien
cadrage alpha est supersédé par la famille canonique ci-dessus ; aucun retour
au framing. **Search global = NON COVERED**. LOCAL JUSTIFIÉ reste
local ; raster Trap et intégration DofusBook hors scope. Voir
[l'audit détaillé](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#search-stat-icons--cohérence-filtrescartes-17-septembre-2026).

### Preuves historiques — avant clôture de la Search Item Card

Les mentions NON COVERED de la carte et les attentes humaines ci-dessous
restent des faits de leur passe datée ; elles ne remplacent pas le statut
actuel ci-dessus. La non-couverture de Search global décrite dans cet historique est supersédée
par la promotion bornée du 26 septembre 2026.

**13 septembre — checkpoint B5 / Liquid / Search compact SC2.5, Search NON COVERED.**

UI poussée `806d41b738002a1e550ed772d6f6cf64b315bac3`, repin/install Git normal :
B5 canonique ; Liquid nullable-primary/identité DOM validé humainement.
Les décisions compact SC1→SC2.5 sont acquises. Conditions SC2.5 validées et
inchangées : uniquement échecs connus après équipement, warning Danger,
icônes dédupliquées, aria et comportement OU/inconnu préservés.
Unique delta final : `auto_awesome` remplacé par l'asset existant `dmgSort.png`
via le cache d'icônes ; `special.name` brut, descriptions complètes conservées.
Dimensions18/24/36, gaps4/5/8, texte12/700/18 projeté. Effect724 inchangé,
aucune confusion avec ItemSpecialEffect et aucun séparateur fantôme.

Validation sur le **package Git réellement installé**, sans injection : UI111/111,
Liquid19/19, runtime UI55 assertions ; BP255/255, ciblés Search/Bonus77/77,
build/typecheck, validate/strict0, boundaries/governance/diff PASS.
Legacy697/dynamic29 inchangés. QA108 cartes aux1920/2560/3840 dark/light,
0/2064 fractions structurelles,375 lignes S1/arme protégées, zéro overflow
nouveau ni nouvelle URL404 (18 routes optionnelles préexistantes).
Liquid : cinq cycles par thème en Edge isolé et cinq dans Tauri/WebView2,
targets recréées, temps GPU arrêté sans primary et repris à la fermeture.
Tauri affiche Crocobur avec asset chargé18×18, SHA identique au fichier source ;
warning Conditions/aria contrôlé sur Limbes. Pas d'erreur JS/WebGL/Vite.

Audit catalogue produit et versionné comme **audit seulement**, aucune exclusion.
NEXT appartient à PROJECT_STATE ; inspection humaine de la nouvelle icône utile,
aucune nouvelle promotion. Roadmap exclue et byte-identical ; drift OUI.
Preuves détaillées : audit Search, section checkpoint du13 septembre.

Les entrées datées ci-dessous décrivent les validations historiques de chaque passe ;
leurs attentes de retour humain/repin sont remplacées par le checkpoint ci-dessus.

**12 septembre — SC2.4, base antérieure conservée hors deltas SC2.5 ; NON COVERED.**

Gate PASS : rangée icône locale28 remplacée par la fondation dense qui taille
déjà son image, sans nouvelle métrique. Suppression du seul offset vertical
`sc21-icon-top` ; bloc50→40/66→53/100→80, gap réel4/5/8.
QA45 cartes,93 centres X égaux,0/2088 fractions,375 lignes S1/arme inchangées.
Séparateurs SC2.3, Conditions, header et géométrie horizontale préservés.
Audit sans écriture produit :21 lignes effect724 « Titre : #3 », une famille
de titres accordés, pas des ItemSpecialEffect privés de leur nom.75 vrais effets
nommés conservent nom et description ; aucune correction des21 descriptions.
Ciblés42/42, typecheck/strict0/boundaries PASS ; legacy697/dynamic29 inchangés.
Tauri/HMR5175 conservés ; validation humaine SC2.4 attendue, aucune promotion.
Sources et limites détaillées dans l'audit Search, section SC2.4.

**12 septembre — SC2.3, base antérieure conservée hors rangée Weapon Info ; NON COVERED.**

Deux seuls deltas : gap vertical Weapon Info via le dense-row-gap projeté4/5/8,
et séparateur SC2 appliqué aussi au premier bloc réel après le header.
Grille54→50/72→66/108→100 ; cellule fixe36/48/72 et géométrie horizontale intactes.
Rangée icône28 préservée : gap CSS4 mais distance image→ligne9 à1920.
Body absent :0 séparateur ; sinon un par bloc visible, sans ligne doublée/finale.
QA45 cartes aux trois résolutions,93 centres X égaux,0/2088 fractions et375
lignes S1/arme inchangées ; Conditions, spéciaux et header interne préservés.
Ciblés41/41, typecheck/strict0/boundaries PASS ; legacy697/dynamic29 inchangés.
Tauri/HMR5175 laissé actif ; pas de certification optique WebView2 automatique.
NEXT historique remplacé par SC2.4 ; aucun nouveau rendu Conditions / Effets spéciaux.

**12 septembre — SC2.2B, base antérieure conservée ; NON COVERED.**

Gate corpus769 validé : `20–21`35,109375px, Roboto12/700/18 tabulaire ;
31 formats, aucun inconnu. Cellules Weapon Info fixes36/48/72, icônes18/24/36,
aucune colonne Critique si probabilité source≤0. Gaps et rangée verticale inchangés.
À1920 :4 blocs168/marges3–3 ;3 blocs124/marges25–25, intérieur174.
QA66 cartes aux trois résolutions :150 centres communs exacts,0/2160 fractions,
3037 valeurs par résolution sans dépassement ;273 lignes S1/arme protégées.
Header, Conditions, effets spéciaux et modèles complets inchangés.
Ciblés47/47, typecheck/strict0/boundaries PASS ; legacy697/dynamic29 : retrait
du seul binding de placement individuel devenu inutile, sans baseline modifiée.
Tauri/HMR5175 conservés ; validation optique WebView2 réservée à l'humain.
UI et roadmap byte-identical. Détails et NEXT : audit spécialisé / PROJECT_STATE.

**12 septembre — SC2.1, témoin antérieur conservé dans les preuves ; NON COVERED.**

Coût/portée raccourcis au compact uniquement, vrais noms d'effets spéciaux
propagés sans supprimer les descriptions. Candidate icônes dense18 canonique,
sans changer pistes/gaps/rangées SC2 ; témoin28 conservé en captures isolées.
Ciblés38/38, typecheck/strict0/boundaries PASS ; legacy698/dynamic30 inchangés.
48 cartes aux trois résolutions : géométrie A/B égale, 273 lignes S1/arme et
Conditions inchangées, 0/1188 coordonnées fractionnaires. Tauri/HMR conservés ;
pas de certification optique WebView2 automatique ni nouvelle promotion.
Point de reprise dans PROJECT_STATE ; audit SC2 ci-dessous byte-identical.

**12 septembre — Search compact SC2 actif, NON COVERED, test humain attendu.**

Composition locale superposée à B5/SC1 : en-tête centré, séparateurs conditionnels,
mini-grille d'informations d'arme et résumé de conditions sans nouveau parser.
Pas de nouvelle fondation UI ni modification des relevés S1/arme SC1. Critique
condensé seulement à l'affichage ; formats source et bonus intégral conservés.
Ciblés26/26, typecheck/build/strict0/boundaries PASS ; QA réelle isolée aux trois
résolutions et aux deux thèmes. Legacy698/dynamic30 : +2 bindings géométriques
SC2 bornés signalés par le validateur, sans baseline/fingerprint/allowlist modifiée.
Tauri/Vite5175 conservés ; validation optique WebView2 réservée à l'humain.
[Preuves SC2](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#sc2--compact-local-12-septembre-2026).

**12 septembre — TYPOGRAPHY B5 CANONICAL : implémentation locale conservée.**

Heading14/900/20, Data14/700/18, Body12/500/18, Compact12/500/16 ;
projection indépendante des huit métriques physiques. Les consumers conformes
affectés (relevés, Allocation, FM, Tags/header, Bonus, Conditions et actions)
sont recontrôlés techniquement ; aucune promotion Search NON COVERED.
La validation perceptuelle finale B5 dans Tauri reste à faire par l'humain.
Library date8/700/10 reste C LEGACY / NON CONFORME (collision connue),
badges historiques conservés ; C5 focus et detailed filters hors périmètre.

QA réelle isolée : 21 états, 1596 fragments B5 conformes aux trois résolutions,
0/2700 fractions structurelles et Prospection0/0/0 pixel perdu. Data36/44,
quick64×32/pistes28/36, rangées/coques/espaces inchangés. La fixture C8b
pré-Geometry172px est remplacée par la géométrie publique réelle existante,
sans changement produit ni relâchement du test de capacité des libellés.
UI106/106, BP238/238, builds/typechecks/strict0/boundaries PASS ; legacy696,
dynamic28 inchangés. Aucun baseline/fingerprint/allowlist modifié.

Consommation pré-checkpoint explicitement autorisée : dist UI local copié
dans node_modules, 141/141 fichiers identiques. Le pin Git demeure6c4c434…,
sans prétendre identifier les bytes B5 locaux. Aucun staging/commit/push.
[Détails, reliquats et preuves](research/frontend-audit/TYPOGRAPHY_B5_CANONICALIZATION_2026-09-12.md).

### Checkpoint géométrique antérieur — avant B5 local

**11 septembre — GEOMETRY CANONIQUE : VALIDATION HUMAINE ET REPIN GIT.**

Le runtime utilise `compositions/buildGeometry`, sans variante expérimentale.
Le package UI canonique poussé est consommé depuis
`6c4c43407af0047df0036c42cd2a9941f646bc47` ; **CANONICAL_UI_REPIN EFFECTUÉ**.
L'exception locale DEV/QA n'est plus utilisée. Dist fonctionnel équivalent :
135 fichiers identiques, six écarts de génération scoped/minification du catalogue.
UI_LOCAL_READY = OUI ; BUILDPLANNER_LOCAL_READY = OUI.

Le D typographique est résolu : projection indépendante des références UI,
Label 14/21 → 19/28 → 28/42. **0/6 192 fractions structurelles** après correction
(123 avant), sans modifier bord/rim 1, matière, focus ou rayons. Search, Bonus,
mini-slots et titres mesurés dans l'app réelle aux 1920/1921/2560/3840.
Les centrages internes historiques et l'ancien détaillé restent hors ownership.

Les anciens COVERED touchés sont **recertifiés pour les impacts de cette migration** :
Bonus Pano, Conditions, Stats principales/secondaires, Dommages/Résistances,
Allocation, FM, Tags, header, bibliothèque et menus/actions. Preuves de l'app
réelle et fixtures DOM/CSS publiques distinguées dans
[BUILD_GEOMETRY.md](docs/BUILD_GEOMETRY.md#consumers--migration-et-recertification-locale).
Conditions : inset public 9, cartes 134 dérivées/slots 116 conservés,
16 témoins réels sans contradiction ; exception clavier inchangée.
FM : viewportTabbable=false intact. Tags : fixture quatre rangées de contrôles32,
hauteur170, ordre/workflow conservés. Bibliothèque : Search/Title32, rack38.
Validation humaine des consumers affectés acquise. Le rack Bibliothèque est
jugé trop haut et dégrade la relation gaps/boutons : dette visuelle non bloquante
du futur chantier Bibliothèque, **non corrigée** dans ce checkpoint.

Suite **238/238** (22 anciennes attentes/fixtures migrées), UI **101/101** ;
géométrie8/8, machine7/7, ordre/interop2/2, builds/typechecks PASS.
Validate/strict0, legacy696/dynamic28, boundaries/governance/diff PASS.
Le delta legacy692→696 est +13 bindings UI calculés moins9 constantes retirées ;
aucune baseline/fingerprint/allowlist modifiée, pas de nouvelle recette matière.
Search reste **NON COVERED** ; quick filters **B — LOCAL JUSTIFIÉ / NON COVERED**.
C5 focus/detailed filters/iconographie-Renvoi/renderer et <1920 restent différés.

NEXT après checkpoint : audit fondations visuelles **typographie → iconographie
→ rayons**, avant detailed filters et les autres sous-zones produit.
Checkpoint ciblé autorisé ; aucune nouvelle correction produit ni promotion Search.
Tauri/Vite5175 ouverts ; QA sans contrôle natif. DOCUMENTATION_DRIFT_PENDING OUI.

### Historique des certifications avant le diff géométrique local

**Geometry V5 — implémentée, EXPERIMENTAL / NON COVERED / HUMAN VALIDATION REQUIRED.**
Clarification acquise : seules les structures possédées par V5 doivent être
entières. Détaillé216,5/scrolls y290,5/h729,5 et centrages internes conservés.
V5 remplace V4 : facteur largeur/1920, nearest entier, résidus dans les seuls
gaps/gutters, border1 sans scale raster. Parité V3 fraîche1920 sans différence.
À2560 : shell16/555/11/1396/11/555/16, slots128, minis53, cartes256,
quick85×43/pistes37/48 ; centre19 espaces204, Search13 espaces140, sommes exactes.
À3840 : briques×2, gaps16, remainder0. V5_STRUCTURAL_FRACTIONS=0 sur6192
mesures incluant1921 ; fractions historiques exclues explicitement, pas effacées.
Filtres51/ordre, détaillé52/Hunter, interactions, Renvoi/pagination PASS.
Ciblés28/28, suite237/237, build/typecheck, strict0/legacy692/dynamic15,
boundaries/governance/diff PASS. Aucun statut COVERED sous-jacent promu par V5.
[Preuve et reprise V5](research/frontend-audit/EXPERIMENTAL_GEOMETRY_V5_2026-09-11.md).
NEXT : validation humaine dans Tauri sur écran2K. Tauri/Vite5175 conservés ;
QA isolée sans contrôle du bureau. UI/roadmap/rapports V0→V4 byte-identical.
Les validations V4 ci-dessous sont historiques, pas le runtime actif. Drift conservé.

**Geometry V4 — expérimentation DEV du 11 septembre 2026 : NON COVERED.**
V3 validée humainement à1920. V4 remplace uniquement sa couche runtime pour
centrer son canvas horizontal1920 commun à Build et Search, sans scaling.
`build-workspace` : largeur1920, marges inline auto, insets12 ; le shell natif
reste pleine largeur et conserve son fond. Aucun wrapper/offset par composant.
Aux1920/2560/3840 : offsets0/320/960 symétriques, Search x12/332/972 et w1896.
Parité exacte des mesures V3 à1920 pour Build équipé, Search et détaillé.
Positions relatives/dimensions inchangées sur les trois largeurs :
12/416/8/1048/8/416/12, centre1048, grille1032, cadre résultant408×512,
slots96, minis40, EXO128, actions32, Search cartes192, gaps8 et résiduel0.

**Filtres Search conservés — EXPERIMENTAL / HUMAN VALIDATION REQUIRED.**
51 boutons64×32, pistes28/36, ordre11/11/15/14, détaillé52 et machine inchangés.
QA isolée : états, molette/accélération/arrêt zéro, clic/Entrée/Espace et Tab,
interopérabilité détaillé, pagination72→144 et Renvoi conservés. La capacité
`-9999` reste tolérée pour le prototype, sans nouvelle décision ni correction.
Ciblés24/24, suite233/233, build/typecheck et validateurs verts ;
strict0/legacy693/dynamic14. Le +1 legacy correspond exclusivement à
`--bp-geo-canvas-width:1920px` (référence expérimentale autorisée).
[Preuve V4](research/frontend-audit/EXPERIMENTAL_GEOMETRY_V4_2026-09-11.md).
Aucune nouvelle cassure de centrage observée ; pas de travail vertical,
responsive<1920, renderer ou iconographie. Rapports V0/V1/V2/V3 byte-identical.
Tauri/Vite5175 laissés ouverts, sans contrôle natif ; V4 a ensuite été rejetée
humainement sur grand écran (mandat V5). Matériaux/UI, contrats, baselines et fingerprints
inchangés. Les certifications ci-dessous décrivent le mode sous-jacent SANS
expérience ; V4 ne les recertifie ni ne les promeut. Search reste NON COVERED.
DOCUMENTATION_DRIFT_PENDING OUI.

**Checkpoint Recherche riche — 10 septembre 2026 : validation humaine acquise.**
C1/C2/C3/C4/C6/C7/C8a/C8b/C9 validés selon leurs périmètres, sans audit global
de promotion. C5 : inline-action/rendu texte acquis, géométrie du focus différée.
Recherche reste **NON COVERED** ; filtres **NON COVERED**, prochain chantier
séparé. Bonus Pano et Conditions restent **COMPOSITION COVERED** ; exceptions
clavier Conditions / FM globale conservées. Section AC de l'audit Search fait
autorité sur les actualisations historiques ci-dessous.
UI package/lock/installation : `a15419b88cbf13ad20799514756ecdcae171be31`.
C9 : grammaire pilotée par icône, rôles12/700/1, valeur principale tabulaire,
libellé secondaire, description accessible complète ; aucune recomposition de
wrap. Preuve précédente :1 310 lignes aux179/243/371 sans crop/overflow.
Validation fraîche : ciblés101/101, suite220/220, build/typecheck, validate,
strict0/legacy691/dynamic14, boundaries, governance et diff verts.
DOCUMENTATION_DRIFT_PENDING OUI.

**FM / C8b — 9 septembre 2026 :** opt-out rail `viewportTabbable=false`
autorisé pour FM passive ; seul tabindex change, pas le layout/rail/texte.
Tab saute la zone ; molette et une/deux colonnes vérifiées en navigateur isolé.
Composition FM conservée avec l'exception clavier listée dans PROJECT_STATE.
**C8b FERMÉ sur les caractéristiques simples : Option A acquise**,55 noms
canoniques métier, unités/alias séparés, consumers migrés sans changement CSS.
Section X de l'audit Search supplante V/W : capacité dense/Bonus PASS,
7992 lignes de paliers,4093 items Search, aucun nouveau wrap S1 ; Conditions,
exos et invocations contrôlés (icônes découplées des noms, calculs inchangés).
Registre7/7, suite213/213, build, strict0/legacy691/dynamic14 et boundaries verts.
C8a validé ponctuellement et inchangé ; aucun D résiduel sur le registre C8b.
Recherche NON COVERED. Aucun changement UI, C1/C2/C5/C6/C7 ou Tags.
Les mentions C8b ouvert des actualisations historiques ci-dessous sont supplantées
par cet état ; C5/focus reste différé, DOCUMENTATION_DRIFT_PENDING OUI.

**Actualisation Liquid / C7 — 9 septembre 2026 : C7 FERMÉ, Search NON COVERED.**
Emprise trois colonnes et anatomie validées humainement. Dix pistes CSS égales,
gap8, sans helper floor/round : aux1920/2560/3840, viewport1862/2502/3782,
cartes179/243/371, reliquat0 et arêtes entières (filtres fermés). Hors références :
best-effort sur ce périmètre Search uniquement. Le masquage précédent est rejeté :
panneaux arrière peints et inert, mesure Bonus normale, émetteurs actifs et
Liquid blur10 restauré. Géométrie fermée et état métier inchangés en QA isolée.
X DcAction icon34 canonique : clic, focus, Entrée/Espace, global/slot, réouverture.
Tests204/204, build vert, strict0/legacy691/dynamic14 ; aucune baseline changée.
**C7 fermé sur sa grille :** filtres historiques NON COVERED hauts de216,5px,
viewport y307,5, explicitement hors clôture C7. Aucun changement des filtres.
**Edge-fade canonique intégré — 9 septembre :** UI
`a15419b88cbf13ad20799514756ecdcae171be31` poussée, package/lock/installation concordants.
Search globale/slot, Bonus gauche/droite et Conditions : viewport tabindex-1,
aucun ring de zone, même en focus programmatique ; props Bonus redondantes retirées.
Recertification ciblée Bonus et Conditions : **COMPOSITION COVERED conservée**.
Bonus Tab/Maj+Tab/reveal et molette verts,40/32/202, fade32/inset14 inchangés.
Search : parcours des contrôles du header vers les cartes sans arrêt viewport,
reveal, pagination72→144, molette et fermeture X opérationnels. Liquid reste peint
avec panneaux inert,22 émetteurs, un voile blur10, aucune modification des filtres.
Conditions passive : overflow242/362/1058px à1024×600/800×480/640×400 ; molette et
scroll programmatique intacts, aucun accès clavier de remplacement depuis Fermer.
Cette exception connue est acceptée, pas corrigée ni effacée de l'audit.
Suite204/204, build/typecheck, validate/strict0/legacy691/dynamic14, boundaries verts.
Section U de l'audit Search : preuves de migration ; S/T restent historiques.
QA headless sans contrôle du PC ; Tauri conservé pour validation humaine des trois
consommateurs, sans revendiquer une nouvelle certification optique WebView2.
C5/focus et C8/source globale des labels restent ouverts ;
DOCUMENTATION_DRIFT_PENDING OUI.

- Le registre BuildPlanner est `BUILDPLANNER_COVERED_CONTRACTS` dans
  [src/adapters/ui/coveredContracts.ts](src/adapters/ui/coveredContracts.ts).
- [tests/ui-runtime-certification.test.ts](tests/ui-runtime-certification.test.ts)
  vérifie que chaque marqueur enregistré est présent dans le code et cible un
  contrat package certifié.
- `npm run ui:validate:strict` protège les overrides matériels des occurrences
  COVERED ; `npm run ui:boundaries` vérifie la frontière des imports publics.
- Une preuve machine ne remplace pas une validation humaine de rendu lorsqu'une
  décision perceptuelle nouvelle est nécessaire.

## Compositions certifiées dans l'application

| Composition BuildPlanner | Statut actuel | Preuves BuildPlanner |
| --- | --- | --- |
| Search Item Card — Search globale et par slot | COMPOSITION COVERED | Décision humaine du14 septembre2026 ; A11/B10/C0/D0, PASS_WITH_LOCAL_JUSTIFICATIONS. Carte et descendants participants : S1, Weapon Info, effets d'arme, Conditions, ItemSpecialEffect, rendu724,616 modificateurs, séparateurs, interactions/accessibilité et tooltips simples Search. UI `b297138a073cc1f00c1fdf026fdffdcfc375d1fa`, géométrie tooltip entière ; typo compacte SC1 et autres B restent locaux justifiés. `search-compact-card.test.ts`, `search-rich-choice.test.ts`, `item-spell-modifiers.test.ts`, `simple-tooltip-geometry.test.ts` ; [audit final](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#search-item-card--composition-covered-14-septembre-2026). Ne certifie ni Search global ni les consumers dérivés. |
| Stats principales et secondaires | COMPOSITION COVERED | DOM réel `icône → valeur → libellé` via `dense-stat-line` dense/capacity-5, certifié avec le package Git UI `42294db`. `overview-frost-panels`, `four-dense-stat-readouts`, `dense-data-panels-contract.test.ts` |
| Allocation | COMPOSITION COVERED | Seul le premier triplet consomme `dense-stat-line` roomy/capacity-5, validé humainement ; bonus équipement, Base et Parcho restent inchangés. `characteristic-allocation-*`, `compact-control-contract.test.ts`, `field-contract.test.ts` |
| Tags actifs | COMPOSITION COVERED | `active-build-tags-*`, `compact-control-contract.test.ts` |
| Dommages et résistances | COMPOSITION COVERED | DOM réel `icône → valeur → libellé` via `dense-stat-line` dense/capacity-5, certifié avec le package Git UI `42294db`. `four-dense-stat-readouts`, `dense-data-panels-contract.test.ts` |
| Forgemagie globale | COMPOSITION COVERED | DOM réel `icône → valeur → libellé` via `dense-stat-line` dense/capacity-5 ; Exo/Overmage/Undermage locaux conservés et package Git UI `42294db` certifié. `global-forgemagie-*`, `global-forgemagie-layout-contract.test.ts`, `scroll-area-contract.test.ts` |
| Conditions | COMPOSITION COVERED — RECERTIFIÉE edge-fade | UI `95a886858181bd511513a1b61be49a4ba33e401b`, `character-condition-issues-*` inchangés en identité. `DcScrollArea` stable edge-fade, espacement haut/bas `var(--dc-space-panel)` extérieur au scroll sans inset de rail. Panneau baseline restauré, cartes delta x/y/w/h = 0, overflow accessible, validation humaine Tauri acquise. `condition-issue-grid-contract.test.ts`, `scroll-area-contract.test.ts`, `liquid-overlay-geometry-contract.test.ts`, `ui-runtime-certification.test.ts` et [preuve runtime](research/frontend-audit/EDGE_FADE_CONSUMERS_CERTIFICATION_2026-09-05.md). |
| Bonus Pano | COMPOSITION COVERED | D1–D5 et C1–C3 fermés, **C=0 / D=0**. UI `623e6d09c71f19ef6c7ef5657d14b30b1626c049` : matériaux/états, dense-stat-line dense/capacity-4, typo/pigments, grayscale image seule, timing160ms/ease, bullet et initiale discrets, edge-fade stable A. Dimensions40/32/202, grille4, hosts/LPT, wrap/hauteur intrinsèque, métier, initiale et padding3 restent B. Registre `bonus-pano-cards`, `bonus-pano-item-shells`, `bonus-pano-stat-lines`, `bonus-pano-scroll-left/right`; `set-bonus-layout.test.ts`, `ui-runtime-certification.test.ts` et [audit complet](research/frontend-audit/BONUS_PANO_AUDIT_2026-08-30.md). L'attribution générique du validateur distingue l'img filtré de sa coque sans filtre; strict vert, sans exception ni nouveau rendu. |

Ces statuts décrivent le périmètre explicitement enregistré et testé, pas tous
les voisins visuels de `App.vue`. Les détails d'audit restent dans les tests et
les sources citées ; aucune baseline COVERED n'est actuellement nécessaire.

**Actualisation ciblée Bonus Pano — 7 septembre 2026 :** UI
`11f730d56fcc864c8c827f1058fb87ecfedfd560`, package/lock/installation concordants.
**COMPOSITION COVERED, recertification ciblée focus/inset obtenue en navigateur.**
Pointer carte : aucun outline root ; clavier carte : son focus propre ; clavier
viewport : ring canonique1px/-1, Arrow/Page/Home/End opérationnels. Reveal et
deux scrolls conservés ; hosts202×878, bas1051, inset14 validé humainement,
cartes40/32/202 inchangées. A contrats UI, B géométrie/métier, C=0 / D=0 dans ce
périmètre. Aucun override local. Pas de nouvelle preuve optique WebView2 affirmée.
Preuve détaillée dans la section de reprise
du [rapport Bonus](research/frontend-audit/BONUS_PANO_AUDIT_2026-08-30.md).

## Chantier ouvert

### Reprise post-catalogue — 16 septembre 2026

**Instantané historique — ordre supersédé le 26 septembre 2026.** La décision
alors enregistrée de certifier Search après les refontes Replace, Conflicts et
tooltips riches ne décrit plus le séquencement actif. La composition Search
actuelle et bornée doit être certifiée avant ces chantiers futurs ; voir le
[NEXT actif](PROJECT_STATE.md#reprise-immédiate) et la [roadmap](BUILDPLANNER_PRODUCT_ROADMAP.md).

**Search Item Card = COMPOSITION COVERED ; Search global = NON COVERED.**
Les B de la carte restent LOCAL JUSTIFIÉ ; aucun statut n'est promu ici.
Filtres Search, flow Remplacer, gestion des Conflits et tooltips riches /
surfaces dérivées sont quatre chantiers distincts de **refonte UX/produit**,
dans cet ordre, avant la finition et la certification éventuelle de Search.
Chacun exige brainstorm humain, décision fonctionnelle/visuelle, spécification
bornée, implémentation, validation humaine puis audit/certification éventuelle.
Ce ne sont pas de simples corrections de conformité ; aucun design n'est figé.
Les tooltips simples conformisés restent hors de la refonte des branches riches.
Le [NEXT actif](PROJECT_STATE.md#reprise-immédiate) porte la vérification du retour
thème puis le futur chrome commun. Les filtres géométrie/catégories tri-state/
Niveau/Reset/icônes sont implémentés et validés humainement ; ancien système
avancé supprimé. Le reste de Search demeure PARTIAL/NON COVERED. L'ordre et les
frontières restent dans la [roadmap produit](BUILDPLANNER_PRODUCT_ROADMAP.md#5-frontend--design-system--phase-1-active),
sans ouverture automatique du responsive <1920 ni des consumers hors périmètre.

### Actualisations historiques des8–9 septembre2026

Leurs anciens NEXT, fontes, SHA et mentions de carte NON COVERED ne décrivent
pas l'état actif. Les statuts actuels figurent en tête et dans le tableau ci-dessous.

**Actualisation C6 — 9 septembre 2026 : FERMÉ sur les descriptions du corpus
actuel, sans promotion Recherche.** Les six marqueurs techniques de Dofusteuse
958 / sort7331 et Tacheté7112 / sort18888 sont projetés en texte métier :
Eau/Terre/Air/Feu, noms référencés par ID catalogue. Même projection pour Search,
équipement, hover et conflits ; les descriptions affichées du simulateur la
consomment aussi, sans changer ses dépendances brutes ni les formatters C8.
QA réelle Search + hover en navigateur isolé, pas certification WebView2.
Les inconnus restent signalés : item introuvable avec ID ; sprite inconnu
conservé intégralement. Source catalogue et UI inchangés. Voir section P de
l'audit Search ; aucun autre C fermé par cette passe.

**Actualisation C5 / Bonus Tab — 8 septembre 2026 :** UI installé
`78e7c4af0a29b037d78296237cccc31d57e45afa`, checkpoint commun poussé et propre.
Panoplie Search consomme `.dc-inline-action` sur un vrai bouton ; C5 fermé
techniquement, sans promouvoir Recherche (**NON COVERED**). Idle et hover
inchangés, Focus canonique ; clic/Entrée/Espace ouvrent sans équiper.
Bonus Pano conserve **COMPOSITION COVERED après recertification ciblée** :
seuls ses deux viewports ont `viewportTabbable=false`. Tab/Shift+Tab parcourent
les quatre cartes réelles, reveal haut/bas, aucun ring parent, sortie sans
piège. Overflow63/107px à1080 et aucun overflow à1800 ;40/32/202, fade32,
inset14 conservés. Search/Conditions/autres scrolls restent au défaut `true`.
Ciblés59/59, suite194/194, build/typecheck et validateurs PASS, strict0,
legacy691/dynamic14 inchangés. Preuves navigateur isolé ; Tauri/WebView2 ouverts,
contrôle humain Panoplie/focus Bonus encore attendu. C1/C2/C3/C4/C6/C7/C8
inchangés ; source de vérité globale des libellés toujours OUVERTE.
L'audit Search section O et l'audit Bonus ci-dessous font autorité sur cette
actualisation ; les preuves des passes précédentes restent historiques.

**Recertification wrap — 8 septembre 2026 :** package/lock/installation UI
`0424865df531751fda7869b1941404862bee48af` (checkpoint documentaire de la règle).
Bonus Pano et Conditions conservent leur statut **COMPOSITION COVERED** après
recertification technique ciblée. Leurs noms autorisés au wrap consomment
`type-label-ui-multiline`, 14/800/1.5, sans changer pigment ni largeur.
Bonus : mono21/deux lignes42, cartes intrinsèquement +7/+14px, mini40/image32/
carte202 et hosts inchangés ; le LPT suit normalement les nouvelles hauteurs.
Conditions : mesure du nombre de lignes par le `line-height` résolu21 et non
par14, plafond4 conservé ; identité116 en deux pistes `minmax(min-content,1fr)`.
Noms1/2/3/4 lignes :21/42/63/84px ; pistes58/58,58/58,63/53,84/32. Aucun
chevauchement ni troncature, carte146 et image-slot116 inchangés. La catégorie
reste en Contenu UI monoligne12/700/1 (largeur max-content protégée par le solver).
Grille réelle témoin10cartes : quatre colonnes, largeur entière383,
`hasGeometryContradiction=false`. Scroll normal et overflow à400px, focus,
fade32, indépendant des deux piles, testés dans le navigateur isolé.
CSS/fontes réels dark/light et wrap naturel1–4 testés dans
`tests/wrap-line-height-contract.test.ts` ; suite194/194, build/typecheck,
validate/strict0, boundaries et gouvernance verts ; legacy691/dynamic14.
Tauri ouvert, **validation optique humaine de ces noms encore nécessaire**.
Les preuves historiques ci-dessus restent historiques ; aucune nouvelle capture
WebView2 n'est revendiquée. Search C1/C2/C8 inchangés, Search NON COVERED,
chantier global labels et dix rôles indéterminés toujours ouverts.

### État courant et périmètres restant ouverts

**26 septembre 2026 — rayons contextuels des tooltips simples :** les 23 familles
auditées suivent désormais explicitement le rôle interne 10 px de l'objet
qu'elles prolongent ; l'interprétation Search précédente à 18 px est
supersédée. Les actions compactes de l'en-tête Bibliothèque, le menu d'un build
enregistré et la fermeture du dialogue Conditions optent également pour 10 px
sans changement de géométrie. Le fallback historique 14 px reste disponible
pour les occurrences hors de cette liste. Validation technique : 23/23 familles
en sombre/clair ; tooltips visibles, dans le viewport et de taille inchangée ;
Search global/slot vérifié aux références 1920/2560/3840 ; géométrie des cinq
actions migrées inchangée. Tests ciblés 67/67, suite canonique précédente 408/408
(avant la grammaire comma-segment), build/typecheck, validate, strict, boundaries,
governance et diff-check PASS. Le 26 septembre 2026, l'humain a accepté
visuellement le rayon contextuel de 10 px sur des occurrences représentatives
Search (infobulles de catégorie et de caractéristique), une infobulle de stat
principale et Bibliothèque (action d'en-tête et relation déclencheur/infobulle).
L'humain a aussi rencontré et accepté une infobulle simple d'icône de sort
modificateur dans une carte d'objet de classe. L'infobulle simple d'Info Arme
dans une carte Search n'a pas été rencontrée pendant cette revue représentative
du rayon. Après le correctif d'accès pointeur, l'humain a confirmé l'avoir vue ;
cette observation établit sa visibilité uniquement, sans validation visuelle
plus large de cette occurrence. Un test navigateur dédié prouve
désormais en sombre/clair le hit-testing réel de la cellule, son tooltip passif
à 10 px et la transmission du clic vers l'action d'équipement existante, sans
nouveau tab stop. Search ne possède actuellement aucune tooltip riche/au niveau
de la carte ; les futures surfaces d'informations complémentaires restent du
travail produit futur. Cette validation représentative ne constitue pas une
inspection manuelle des 23 familles. Ces preuves participent à la certification
bornée acquise le 26 septembre, sans promouvoir les futures surfaces riches.
**Search global/par slot actuel = COMPOSITION COVERED.**

| Famille | Statut | Faits et prochaine étape |
| --- | --- | --- |
| Search global / choix / filtres, hors Search Item Card certifiée | COMPOSITION COVERED | SEARCH_GLOBAL_COMPOSITION = COMPOSITION COVERED. Frontière globale/par slot actuelle aux références 1920/2560/3840 ; registre de composition et scrolls, descendants Item Card non dupliqués. Géométrie, 27 catégories tri-state, Niveau/Reset/suivi MAX et icônes restent implémentés/validés humainement ; ancien panneau avancé supprimé. Au 25 septembre 2026, minima de caractéristiques bornés en entiers à ±4 000 sur toutes les mutations prises en charge ; le contrôle est un bouton sans saisie texte/paste. Hunter `effect:795` et Niveau restent distincts. `−4 000` tient dans la piste Compact actuelle sans élargissement. L'hôte de tooltip passive garde l'ouverture pendant le survol/focus du déclencheur ou le survol de surface ; Échap ferme et supprime la réouverture jusqu'à sortie réelle puis rentrée. Le focus partagé DcCompactControl est vérifié dans les consumers réels (catégorie, Niveau, Reset), sombre/clair × neutre/sélectionné, sans workaround local. La réserve statique locale de 2 px autour de Niveau/Reset évite le clipping du focus ; l'humain a accepté visuellement ces deux contrôles dans Tauri le 25 septembre, uniquement pour cette correction. La fermeture clavier rend le focus à l'origine réelle (champ global / contrôle de slot). Le bouton clear porte le nom français Quasar canonique « Effacer » via le pack `fr`, sans patch DOM. Le chargement initial attend l'inventaire complet ; une requête Search précoce est conservée sans calcul avec des filtres incomplets. La grammaire Search approuvée sépare les segments par virgule : un tag implicite n'est reconnu que si le segment normalisé entier correspond à un tag. Le texte libre sans virgule, comme « coiffe pa », reste intact ; le filtre mixte s'écrit « coiffe, pa ». Les tags isolés restent des filtres et les noms/alias complets exacts gardent priorité avant segmentation. Après le correctif pointeur d'Info Arme, l'humain a confirmé que l'infobulle simple dans une carte Search est visible ; aucun jugement visuel plus large n'est revendiqué pour cette occurrence. Revue humaine ciblée du 26 septembre : les icônes de filtre Search en thème clair examinées sont acceptables pour l'instant dans cette frontière ; aucune retouche ni nouveau seuil produit n'est décidé et aucune certification WCAG/non-textuelle n'est revendiquée. Les mesures read-only du même jour restent des observations, pas un critère de conformité. Certification bornée acquise le 26 septembre 2026 ; les refontes Replace, Conflicts et tooltips riches sont hors périmètre et ne sont pas des prérequis. Thème historique transitoire, futur chrome commun distinct. |
| Carte compacte Panoplie — sélection des pièces | PASS_WITH_DEFERRED_BONUS | `HUMAN_PANOPLIE_QA = ACCEPTED` sur la version actuelle, y compris le média partagé 48 px et Search recâblé sans delta. Une seule surface bouton native consomme `DcColoredFrost` / Focus partagé ; rayon interne 10 px, Heading14/900/20 pour le nom, Body12/500/18 pour niveau/type et statut « Équipé » en ligne. L'image et sa piste consomment `--bp-geo-s48`, dont la référence vient de `--dc-item-media-primary-size-48` et dont la projection vaut 48/64/96 px à 1920/2560/3840 ; le gap image/texte et la grille utilisent `--dc-space-content`. La hauteur est intrinsèque au contenu, 66 px au témoin de référence, sans hauteur/min-height locale. La capsule Heading mesure 32 px, largeur intrinsèque et rayon interne 10 ; le header et les actions utilisent les contrats partagés sans hauteur historique 34/40. L'inset du header suit celui du panneau (9 px à 1920), puis 8 px jusqu'au contenu, sans double gap. Chaque groupe de pièces partage sa largeur intrinsèque maximale mesurée ; le dialogue suit la grille sans l'étirer, et le nombre de colonnes diminue seulement si nécessaire pour tenir dans le viewport. Le navigateur sombre/clair vérifie sélection, focus sans déplacement, nom accessible complet et responsive. Les actions sont 32×32 avec icônes 20 px ; le focus partagé est visible, le X n'affiche pas de tooltip à l'ouverture et les tooltips apparaissent au survol. « Ajouter la sélection » est icon-only. L'enveloppe Liquid et le plan contextual sont conformes. **Bonus/stats reste DEFERRED_VISUAL_FAMILY** et n'est pas promu ; Conflicts visuel reste hors de cette validation Panoplie. Ce statut ne définit pas une carte universelle.
| Fiches/cartes dérivées, menus, conflits/remplacements et tooltips riches | EXPERIMENTAL / DEFERRED | Remplacer, Conflits et tooltips riches/surfaces dérivées : refontes futures distinctes après la certification du périmètre Search actuel, sans solution UI prédéfinie. Dans Replace par slot, la destination canonique est persistante dans le prepend Search ; les catégories visibles sont disponibles uniquement si au moins un objet de l'offre courante passe `slot.accepts()`, sinon elles sont muettes, annoncées indisponibles et non cyclables. Reset conserve le slot actif ; la garde d'acceptation du domaine reste finale. Ce jalon mécanique ne certifie pas le visuel Replace : ownership R3A consommé dans la chaîne Search/Replace/Panoplie/Conflicts, conformité visuelle R3 toujours ouverte. Consumers hors de ces périmètres toujours différés ; aucune couverture par analogie ni promotion du contrat commun `item-card`. |
| Library — composition produit | NON COVERED | Futur chantier produit ; ses primitives/occurrences certifiées ne couvrent pas la composition par analogie. |
| Responsive global et minima de fenêtre | DEFERRED | Ne pas les dériver automatiquement de la clôture Bonus Pano; ils exigent leur propre audit et décision humaine. |

L'ancien `DcExperimentalEdgeBlurScrollArea` demeure EXPERIMENTAL / DEPRECATION
CANDIDATE dans le package, pas dans le runtime BuildPlanner : zéro import,
paramètre ou marqueur de fragment expérimental consommé. Edge-fade sera
privilégié pour les prochains scrolls pertinents; le rail reste le défaut
historique de `DcScrollArea`. L'audit d'offre4093/4093 est clos ; Sync, asset
integrity, orchestration catalogue/import et Launcher restent DEFERRED,
hors de cette clôture. Aucun changement de baseline,
fingerprint ni allowlist pour cette certification.

Les certifications antérieures des compositions restent référencées sans
promotion ni changement de statut. Le smoke navigateur des trois menus,
Conditions, bibliothèque et dialogues imbriqués valide les plans et les actions
sans duplication de voile par panneau. Conditions garde son backdrop modal,
son DOM et ses règles propres, ainsi que son statut COVERED. La nouvelle passe
Search exclut désormais le footer de son mode ouvert. L'inset Bonus est validé
humainement et inchangé dans cette passe ; le focus partagé est désormais couvert
par les nouveaux smokes UI11f730d décrits ci-dessus, pas par les anciennes preuves.

## Règles de mise à jour

Mettre ce fichier à jour dans la même passe qu'une vraie évolution de statut :

1. source et tests de la composition ;
2. preuve de contrat public et validation proportionnée ;
3. décision humaine lorsqu'elle est requise ;
4. [PROJECT_STATE.md](PROJECT_STATE.md) si le point de reprise change.

Un ancien chat, une apparence similaire ou le passage d'un validateur ne suffit
jamais à ajouter un statut COVERED.
