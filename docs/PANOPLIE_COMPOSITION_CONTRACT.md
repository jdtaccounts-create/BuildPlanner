# Panoplie — contrat de construction et décisions ouvertes

Date : 15 octobre 2026. Portée : sélecteur d'équipements et paliers Bonus de
la modale Panoplie. Ce document est une spécification de composition locale,
pas une recette de matériau ni un journal de migration. Il ne définit aucune
carte d'item universelle.

**Statut :** les règles héritées/explicitement décidées sont identifiées
ci-dessous ; les observations d'implémentation et propositions ne deviennent
pas normatives par leur présence dans ce document.
Acceptation humaine finale confirmée le15 octobre :
`HUMAN_PANOPLIE_VISUAL_QA = ACCEPTED`, `TITLE_FIX_VISUAL_QA = ACCEPTED`.
La géométrie Bonus L6 a été acceptée après réalisation :
`HUMAN_BONUS_GRID_QA = ACCEPTED`. Le correctif de parité du titre (§4.4) est
également accepté. `PRE_COMMIT_COMPLIANCE = READY`, publication en attente ; aucun statut
EXPERIMENTAL du package ni application entière n'est promu par cette clôture.

## 1. Autorités et classification

Autorité partagée inspectée : DofusCompanionUI
`91c56a8dc7eb675af34ddf34f70c7f6c9e5dde57`.

- **S1** — [Design System](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/91c56a8dc7eb675af34ddf34f70c7f6c9e5dde57/docs/DOFUS_APP_DESIGN_SYSTEM.md),
  §1 lignes18–26 : responsabilité de l'hôte, arête unique et géométrie entière ;
  §2 lignes45–61 : réserve Liquid et inset utile ; §3.1 lignes143–157 : Frost
  sans grille/hauteur/padding métier ; §4 lignes363–369 : dimensions du consumer ;
  §5 lignes436–502 : rôles des espacements ; §7.1 lignes660–683 : piste numérique ;
  §8 lignes777–810 : rail et edge-fade ; annexe lignes970–999 : projection.
- **S2** — [Playbook](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/91c56a8dc7eb675af34ddf34f70c7f6c9e5dde57/docs/DOFUS_APP_FRONTEND_PLAYBOOK.md),
  B/C/D/F/G : hiérarchie des sources, conformité complète, rôle avant apparence,
  absence de couverture automatique d'une composition par ses primitives.
- **S3** — registre `src/catalog/registry.ts` : Liquid lignes23–38, scroll69–75,
  Frost coloré131–142, `item-card`145–149 ; fondations `foundations.ts`196–208,
  228–233 et304–306 ; fiches `contracts.ts`96–111,246–261 et483–492.
  Le registre n'a pas de contrat stable universel de carte d'item.
- **S4** — `docs/GEOMETRY_METRICS.md` : références publiques, propriété du facteur
  et des restes chez l'hôte, exclusions matérielles. `src/materials/scroll.css`
  lignes4–15 et114–115 : padding rail / absence de padding edge-fade.
- **L1** — [BUILD_GEOMETRY.md](BUILD_GEOMETRY.md), sections Ownership,
  Référence/quantification/remainders et Fractions : politique géométrique de
  BuildPlanner ; son tableau de statuts historiques n'est pas le statut actuel.
- **L2** — [statut frontend](../FRONTEND_IMPLEMENTATION_STATUS.md), actualisations
  Panoplie des12/13 octobre : média, typographie, piste commune, deux enveloppes,
  corrections de fondation et limites. Ce statut fournit les décisions/preuves
  antérieures, mais n'est pas substitué au présent contrat de construction.
- **L3** — mandat de cette spécification : préserver deux véritables Liquid,
  un propriétaire modal, indépendance des largeurs et travail non publié ; ne
  décider ni grille Bonus finale, ni plancher148, ni stretch.
- **L4** — modèle rail déjà certifié : `FRONTEND_IMPLEMENTATION_STATUS.md`,
  ligne Forgemagie globale COMPOSITION COVERED ;
  `tests/global-forgemagie-layout-contract.test.ts`, contrat « gives its canonical
  inset and overflow to DcScrollArea » et fixture overflow sans shift.
  `.global-forgemagie-panel` possède son bord Frost et padding0 ; le scroll
  possède le couloir8. Modèle Liquid existant : UI `DcOverlayDialog.vue`11–25,
  réserve seule à la racine, marge structurelle du header séparée du couloir.
  Conditions/Bonus latéraux : certification humaine du5 septembre dans
  `research/frontend-audit/EDGE_FADE_CONSUMERS_CERTIFICATION_2026-09-05.md` ;
  ce sont maintenant des **edge-fade**, pas des précédents de rail courant.
- **L5** — mandat géométrique Bonus du14 octobre, postérieur à l'intégration
  rail : rendu courant accepté humainement ; hauteurs égales par rangée
  explicitement requises, Grid stretch autorisé. Arrêt obligatoire si retirer
  le minimum historique change sensiblement cette composition. Aucune nouvelle
  règle shared ni modification du scroll/Liquid n'est autorisée.
- **L6** — décision humaine suivante du14 octobre : largeur commune entière
  dérivée du contenu et adaptation de l'enveloppe inférieure autorisées ;
  retirer148 sans nouveau plancher arbitraire, réduire les colonnes avant de
  contraindre le wrap et conserver le stretch naturel par rangée (§4.3).

Classification propre à cet audit (ne pas confondre avec les lettres de
conformité du playbook) :

| Classe | Sens | Cas actuel |
| --- | --- | --- |
| A | Règle normative déjà présente et suivie | Arêtes uniques, rayons explicites, gap projeté, numérique commun, largeur indépendante |
| B | Violation normative identifiée par l'audit initial | Fractions Bonus corrigées selon L6 et acceptées ; titre impair corrigé §4.4 et accepté le15 octobre |
| C | Comportement historique remplacé localement | `auto-fit / 1fr` et plancher148 retirés selon L6 ; ancien cumul inset/couloir corrigé selon L4 |
| D | Règle ou arbitrage absent exigeant décision humaine | Extension partagée §7 toujours NON APPROUVÉE ; largeur/distribution locales décidées par L6, stretch par L5 |

## 2. Familles distinctes : précédents réutilisables, pas modèle universel

Inventaire statique des familles répétées pertinentes ; seule Panoplie reçoit
ici une nouvelle mesure runtime. Les autres lignes ne constituent pas leur
recertification globale.

| Famille / tâche | Propriétaire de dimensions et distribution | Précédent réutilisable / limite |
| --- | --- | --- |
| Search : parcourir/comparer des résultats | `buildGeometry.ts` et `.css` ; tracks de cartes et espaces explicites ; `SearchRichItemCard.vue` pour l'intérieur | Mesure réelle, topologie et micro-grilles/subgrid ; aucune largeur Search imposée à Panoplie |
| Équipement porté : représenter un slot | Géométrie de slots et minis dans `buildGeometry` | Réserve matérielle / média ; silhouette et interaction de slot distinctes d'une carte descriptive |
| Bonus Pano latéraux : lire les sets actifs | Largeur projetée locale ; `setBonusLayout.ts` et ses tests pour le packing en deux piles | Contrat d'ordre/packing spécifique ; ni masonry ni largeur latérale à importer dans les paliers |
| Panoplie, pièces : sélectionner un sous-ensemble | mesure des noms/métadonnées réels dans `measureActiveItemSetPieceLayout` | Largeur commune intrinsèque quantifiée ; pas de largeur universelle d'item |
| Panoplie, paliers : comparer les seuils | `measureActiveItemSetBonusLayout`, tracks explicites selon L6 | Piste numérique commune ; largeur mesurée, reliquats extérieurs et stretch naturel par rangée ; QA Bonus L6 acceptée |
| Replace : choisir une destination | `deriveSearchCardRowGeometry`, compositions explicitement bornées2/6 et SearchRichItemCard réutilisé | Réutilisation produit explicite, pas preuve d'un modèle universel |
| Conflicts : choisir garder/remplacer, arbitrage anneaux | `measureConflictLayout` : cartes intrinsèques, groupes et réservations métier | Ne pas casser une paire pour fabriquer une colonne ; Frost de groupe distinct des cartes |
| Conditions : expliquer les items invalides | `conditionIssueGrid.ts` et contrats/tests dédiés | Bornes dérivées de capacité, colonnes et spacer nommés ; pas de cap numérique recopié |
| Bibliothèque / choix de classe / autres listes legacy | Workflows et layouts propres à ces familles | Aucun emprunt par simple ressemblance ; géométrie finale non décidée ici |

Le shared possède les primitives, références physiques et invariants génériques.
BuildPlanner possède les contenus, bornes produit, regroupements, largeurs,
ordre, espaces résiduels et stratégies responsive de chaque famille.

## 3. Structure et règles locales déjà décidées

```text
item-set-backdrop                         (une scène modale, pas une lentille)
item-set-dialog / contexte géométrique
└─ item-set-dialog-card                   (un dialog/aria-modal, une surface active)
   ├─ DcLiquidOverlay équipement          (une lentille et son voile partagés)
   │  ├─ header : titre + actions
   │  └─ DcScrollArea edge-fade
   │     └─ viewport → content → section → grille → boutons Frost
   └─ DcLiquidOverlay Bonus               (autre lentille/voile, largeur indépendante)
      └─ DcScrollArea rail
         └─ viewport → content → section → grille → articles Frost passifs
```

Le propriétaire modal reste neutre. Le renderer possède l'arête Liquid, sans
bord CSS de secours. Les primitives Frost possèdent leur unique bord ; l'hôte
possède leur contenu et leur layout. Le rayon est une décision de hiérarchie,
pas de matériau. Les deux lentilles autonomes utilisent le rôle enveloppe ;
cartes et titre le rôle interne. Un seul parcours X/Escape/extérieur restaure
le focus ; l'ajout/la sélection et les transactions Conflicts restent inchangés.

Notations : `q(X)` est la projection indépendante d'une référence publique,
`E` la réserve d'arête physique non projetée, `P` le rôle structurel, `G` le
gap fonctionnel, `I = E + q(P)`, `S` le couloir de scroll non projeté.
Ces identités ne dépendent pas de leurs valeurs numériques actuelles.

### Registre des relations décidées

Chaque ligne distingue le propriétaire de la relation et le fournisseur de sa
valeur. Les formules ne valident pas les relations encore ouvertes de §5.

| Relation | OWNER | AUTHORITY | TOKEN | COMPOSITION_RULE | INVARIANT | TESTABLE_ASSERTION |
| --- | --- | --- | --- | --- | --- | --- |
| Arête Liquid | renderer partagé | S1 §2 | `--dc-liquid-edge-reserve` | une arête optique, pas une bordure CSS additionnelle | DOM/renderer même rect/rayon | border CSS nul, une lentille/voile par cible |
| Arête Frost | primitive Frost | S1 §3.1 | `--dc-material-border-width` | liseré de la coque, distinct du padding de contenu | un bord réel | border calculé = référence ; pas de pseudo-bord local |
| Enveloppe haute → rectangle logique intérieur | racine Liquid haute | S1 §2, L2 | `--dc-liquid-content-inset` | une réserve E et un inset q(P), pas E compté deux fois | distance = I | rect intérieur − border-box = somme des termes |
| Enveloppe basse → cartes Bonus | racine Liquid basse puis scroll rail ; grille pour le reliquat | S1 §8, S3 scroll-geometry, L4/L6 | `--dc-liquid-edge-reserve` puis `--dc-scroll-gap-8` ; reste local mesuré | le couloir réalise l'inset disponible, sans seconde réserve structurelle ; la parité appartient à l'extérieur de la grille | départ block = E + S ; inline = E + S + reste initial ; couloir physique non projeté | ledger complet de chaque ancêtre, comparaison FM et test négatif réinjectant I+S ; fermeture du reste §4.3 |
| Header → grille équipement | layout de l'enveloppe haute | L2 ; S1 §5 | `--dc-space-panel` | séparation de deux sections, pas micro-gap | début grille − bas header = q(P) | différence de rects, padding intermédiaire nul |
| Carte équipement → voisine / rangée suivante | grille équipement | L2 ; S1 §5 | `--dc-space-content` | le grid possède le gap, pas les marges des boutons | écart réel = q(G) | comparer border-box adjacentes de même ligne/colonne |
| Lentille haute → lentille basse | parent modal neutre | L3 ; S1 §5 | `--dc-space-panel` | séparation structurelle entre deux objets indépendants | bas/haut séparés par q(P) | lower.top − upper.bottom, marges enfants nulles |
| Bord de carte → contenu propre | composition de carte | L2 ; S1 §3.1/§5 | `--dc-space-panel` + bord Frost | le bord appartient à Frost, le padding à l'hôte | contenu après bord + padding, pas inset Liquid interne | mesurer contenu sans confondre bord→carte et bord→texte |
| Média équipement → identité | carte équipement | L2 ; S1 §5 | `--dc-space-content` | deux groupes fonctionnels dans la carte | écart réel = q(G) | rect copie.left − média.right |
| Nom → métadonnées | bloc identité | S1 §5 / L2 | `--dc-dense-row-gap` | micro-rythme d'un même bloc | un propriétaire, pas margin + gap | lire les deux line-boxes et leur intervalle |
| Heading Bonus → effets | carte Bonus | S1 §5 ; L2 | `--dc-space-content` | heading et contenu ne sont pas des lignes d'un bloc dense | gap fonctionnel, pas dense-row | bas heading → début effets |
| Effet → effet | bloc d'effets | S1 §5/§7.3 ; L2 | `--dc-dense-row-gap` | seul le bloc possède le rythme vertical dense | ni marge de ligne ni seconde grille ajoutée | rects de lignes successives |
| Icône → valeur → libellé | ligne statistique | S1 §7.3 | piste dense, `--dc-dense-inline-gap` | grammaire icon-first, unités hors valeur | ordre et largeur sémantiques | rects/ordre DOM, pas de signe placeholder |
| Valeurs numériques des paliers | composition Panoplie entière | S1 §7.1 ; L2 | variable locale mesurée, pas capacity universelle | ceil du maximum des valeurs réellement formatées avec la fonte chargée | même piste sur tous les paliers du set courant | oracle formatter/données indépendant, nouvelles mesures aux projections |
| Largeurs des deux Liquid | chacune de ses compositions | L3 / L2 | variables locales résolues | équipement depuis son corpus ; Bonus depuis ses effets | pas de largeur haute héritée en bas | perturber le header haut, vérifier largeur basse inchangée |
| Projection | contexte de l'hôte | S4 / L1 | liste publique `DC_GEOMETRY_METRIC_PROPERTIES` | lire référence non projetée ; projeter chaque longueur indépendamment | pas de double scale ni scaling des bords/rails | sentinelles de tokens et mesures de coques, pas glyphes arrondis |

### Mesures, budgets et reflow

- Sélecteur : après chargement des fontes, mesurer le maximum réel du groupe,
  quantifier la coque vers le haut et la borner au budget viewport entier.
  Le contenu textuel n'est tronqué que si la contrainte réelle l'exige.
  Le code actuel limite à quatre colonnes puis réduit leur nombre selon le
  budget ; ce comportement local documenté ne définit aucune grille générique.
- L'enveloppe peut s'élargir pour son header sans étirer les cartes. Le pixel
  impair de centrage va dans l'espace vide, pas dans une largeur de carte.
  Le snap pair du titre et les budgets verticaux sont des dérivations locales,
  non de nouveaux tokens. Conserver les axes horizontaux des deux lentilles.
- Le flex-shrink existant alloue le budget vertical ; sa quantification ne
  décide pas les hauteurs intrinsèques des cartes. Les viewports internes
  portent l'overflow. L5 autorise maintenant le stretch des cartes Bonus d'une
  même rangée, dont la hauteur reste déterminée par le contenu maximal.
- Sous la référence de projection, les métriques restent à facteur1 ; les
  budgets de viewport/reflow/scroll sont contrôlés à1280/1024. Cela ne crée
  pas un nouveau design mobile ou une nouvelle politique de distribution.
- Ordre : préserver l'ordre des pièces et les seuils Bonus croissants. Ne pas
  réordonner pour remplir des trous ni importer le packing des Bonus latéraux.
- Le sélecteur conserve ses boutons natifs et son trajet Tab. Le Bonus reste
  informatif ; son viewport rail est accessible au clavier. Préserver le focus
  visible, le reveal, le scroll et la fermeture sans mouvement des lentilles.

## 4. Audit mesuré : contributions réelles, pas seulement `gap`

Les mesures initiales ci-dessous précèdent L4 puis L6. Les résultats courants
de la grille entière sont en §4.3 ; les tableaux précédents restent historiques.

Témoin frais : Bouftou, dix configurations sombre/clair, DPR1, Chrome
155.0.8059.79, GaneshGL confirmé par CDP, ANGLE D3D11/RTX3080. Fontes réelles
confirmées : Roboto-Black (titre/nom), Roboto-Medium (métadonnées), Roboto-Bold
(valeurs). Les captures des six configurations desktop ont été ouvertes et
contrôlées. Ce n'est ni une nouvelle QA humaine ni une preuve WebView2.

Étapes :1 recherche d'un membre ;2 ouverture de Panoplie ;3 mesures des deux
enveloppes à chaque viewport/thème. Contenu visible, un dialog, deux lentilles,
un backdrop, pas de framework overlay. Aucun pageerror pendant les mesures ;
sept404 sur icônes stats/ressource de sorts hors de ces cartes sont observées
au chargement initial. La console n'est donc pas déclarée globalement propre.

### Distances extérieures, en pixels CSS

Même résultat dans les deux thèmes. A/C sont mesurées depuis le border-box
extérieur du Liquid jusqu'au border-box de la première carte, pas jusqu'au texte.

| Relation | 1920 | 2560 | 3840 | 1280 | 1024 |
| --- | ---: | ---: | ---: | ---: | ---: |
| A inline : bord Liquid haut → première carte | 9 | 12 | 17 | 9 | 9 |
| A block : sommet Liquid haut → première carte | 49 | 66 | 97 | 49 | 49 |
| B : carte équipement → carte voisine | 8 | 11 | 16 | 8 | 8 |
| C inline/block : bord Liquid bas → première carte | 17 | 20 | 25 | 17 | 17 |
| D : carte Bonus → carte voisine | 8 | 11 | 16 | 8 | 8 |
| E : Liquid haut → Liquid bas | 8 | 11 | 16 | 8 | 8 |

Décomposition prouvée par l'ascendance calculée :

- **A inline = E + q(P) + reste de centrage initial.** Bord CSS Liquid0,
  réserve optique1 incluse dans le padding9/12/17 ; padding rail0 en
  edge-fade ; viewport/content/section/grille padding0 ; marge initiale0
  dans ce témoin. À2560, un pixel de centrage reste à droite : inset droit13
  contre gauche12. Il n'est pas ajouté au gap ni aux cartes.
- **A block = I + hauteur du header + q(P).** Header32/43/64, gap8/11/16,
  padding du header0 ; donc9+32+8,12+43+11,17+64+16. Le titre n'est pas
  un inset caché. La réserve Liquid n'est pas comptée une seconde fois.
- **C = E + q(P) + S.** Même padding Liquid9/12/17, puis padding du root
  `DcScrollArea rail gap=8` :8 fixes sur chacun des quatre côtés, même sans
  overflow ; viewport/content/section/grille padding0. Aucun padding local
  additionnel de section, aucune marge initiale, aucun bord CSS Liquid.
- **B/D = q(G)** entre arêtes de cartes ; les grilles possèdent seules cet
  intervalle. Ni bord Frost1 ni padding intérieur de carte n'y sont ajoutés.
  B est aussi le gap des rangées ; à1024 D vertical vaut8 pour le retour6+1.
- **E = q(P)** dans le parent neutre ; padding0, bord0, marges block des
  lentilles0. Son margin-block de centrage concerne le viewport, pas leur écart.

**Audit initial : DOUBLE_SPACING_DETECTED = YES.** Sa conclusion d'intégration
encore à décider est remplacée par la vérification des modèles certifiés L4
ci-dessous. Les mesures avant correction sont conservées comme preuve causale.

### 4.1 Réutilisation des contrats de scroll existants — 14 octobre

Aucune extension shared n'est nécessaire. La fondation `scroll-geometry`
(`foundations.ts`232–233) place le rail dans l'inset déjà disponible ; DS §8
conserve son couloir lors de l'overflow. La FM certifiée applique ce modèle
avec padding de panneau0, bord Frost1 et couloir8. Le template Liquid stable
conserve E seul, puis header et scroll possèdent leurs réserves distinctes.
La migration rail→edge-fade Conditions documente historiquement E+S14, pas
E+P+S14 ; sa certification actuelle réserve l'espace block hors du masque.
Conditions et Bonus Pano edge-fade ne justifient donc **pas** de supprimer le
couloir du Bonus passif, ni de recopier leur exception d'accès clavier.

La divergence locale est le padding I de l'enveloppe basse, ajouté au couloir
qui possède déjà cet inset. Correction limitée : bas padding E ; borne de
largeur du contenu dérivée de E+S. Le dériveur de largeur/hauteur existant lit
ces paddings calculés ; aucune nouvelle constante, token, variante ou marge
négative. Le haut continue à utiliser I et son scroll edge-fade sans couloir.

| Contribution / distance après, sombre et clair | 1920 | 2560 | 3840 | 1280 | 1024 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Liquid bas → root scroll : E | 1 | 1 | 1 | 1 | 1 |
| Root scroll → viewport : S | 8 | 8 | 8 | 8 | 8 |
| Viewport → content → section → grille → première carte | 0 | 0 | 0 | 0 | 0 |
| Liquid bas → première carte, inline et block | 9 | 9 | 9 | 9 | 9 |
| Liquid haut → première carte inline, inchangé | 9 | 12 | 17 | 9 | 9 |
| Gaps cartes et lentilles, inchangés | 8 | 11 | 16 | 8 | 8 |
| Couloir / pouce / réserve de chaque côté du pouce | 8/4/2 | 8/4/2 | 8/4/2 | 8/4/2 | 8/4/2 |

Tous les ancêtres intermédiaires ont padding/marge/bord0 ; seule la carte
possède son bord Frost et son padding interne, hors de cette distance.
La grille garde son ordre, ses tracks et leurs fractions. À2560/3840, le
reliquat droit reste0,546875/0,359375 : distance droite9,546875/9,359375,
pas un second inset. Ce reste ne justifie pas de déclarer la grille entière.

Le bas Bouftou passe de1118×230/1366×300/2010×440/1118×230/962×434 à
1102×214/1344×278/1978×408/1102×214/946×418. Largeurs, hauteurs et rythme du
sélecteur supérieur sont inchangés ; le groupe se recentre verticalement après
réduction de la réserve basse. Deux lentilles/voiles autonomes et un owner sont
préservés, sans imposer une nouvelle position absolue au haut.

Garde rendue ajoutée à `panoply-bonus-tier-cards.test.ts` : oracle des tokens
publics et mesure FM réelle, ledger des contributions, rejet de l'ancien I+S
réinjecté uniquement dans le navigateur. Dix configurations avec fontes chargées
testent no-overflow puis ajout d'un contenu passif éphémère : le pouce apparaît
sans déplacer les cartes, le viewport ou les Liquid. Tab atteint le viewport,
PageDown/End/Home parcourent le contenu ; focus partagé visible dans les deux
thèmes, sans mouvement. Le ring du rail est intérieur (offset−1), contrairement
au focus externe des contrôles compacts. Une première capture du nouveau
root rectangulaire a révélé ses coins de focus coupés par le rayon Liquid.
L'intégration locale dérive donc la courbe intérieure18−E=17 (DS §5 autorise
ces rayons géométriques, pas un troisième rôle) sur le root du scroll. Les
quatre centres d'arcs sont concentriques avec le clip Liquid ; le ring partagé
reste entièrement dedans. Aucun outline/pigment/offset partagé n'est remplacé,
aucune coque ni bordure n'est ajoutée. La garde vérifie les quatre arcs calculés,
pas uniquement les rectangles. Captures claires avant/après inspectées.
Le test des deux lentilles conserve
la preuve WebGL réelle et la correspondance de leurs voiles.

Preuves isolées Chrome155/GaneshGL et Edge Playwright ; pas de contrôle du
bureau, ni nouvelle QA humaine. Les404 initiaux déjà signalés restent hors scope.
Le shared et la proposition §7 sont inchangés ; cette dernière reste **NON
APPROUVÉE** et n'est pas l'autorité du correctif.

### 4.2 Mandat géométrique Bonus — arrêt conditionnel, sans changement produit

**Historique : cet arrêt est levé uniquement par la décision L6, appliquée §4.3.**

Le rendu examiné est désormais **accepté humainement**. Ce fait ne certifie pas
les coordonnées fractionnaires. Les hauteurs égales par rangée sont décidées :
conserver `align-items: stretch`, comme les cartes Search et destinations
Replace (statut frontend, section de réutilisation Search). Le nombre de
colonnes Search et les bornes métier Conditions/Conflicts ne s'importent pas.

Précédents effectivement lus : `buildGeometry.ts`11–30 et
`BUILD_GEOMETRY.md`, distribution entière de **l'espace**, pas déformation des
cartes/gaps ; `buildGeometry.css`, tracks Search explicites entiers ;
`conditionIssueGrid.ts`, capacité mesurée et `ceil`, plafond4 spécifique ;
`App.vue`, `measureConflictLayout`, maximum intrinsèque quantifié puis nombre
de groupes compatible, sans compresser une paire. Le shared
`GEOMETRY_METRICS.md` laisse mesures, projection et reliquats à l'hôte.

**Origine148 :** première présence versionnée dans le snapshot initial
`da57ded7cf60e7d41636126cf7d2c727f79d9a3a`,25 août2026,
`chore(repo): establish audited BuildPlanner development baseline`,
`src/style.css .item-set-tier-list`. Aucun motif numérique ni décision de
capacité propre à ces paliers retrouvé. Ce n'est pas une preuve que toute
utilisation de148 est interdite : le minimum reste historique, sa justification
contractuelle est **UNKNOWN**, et non une fondation shared. Les148/198 des Bonus
latéraux appartiennent à une autre famille, explicitement migrée depuis lors.

Mesures fraîches Bouftou, mêmes fontes réellement chargées, cinq viewports et
deux thèmes. Le budget maximal modal et le viewport Bonus occupé sont distingués.
Les essais sont des clones DOM invisibles retirés immédiatement, sans source
persistante ni modification du vrai panneau.

| Viewport | Budget modal utile maximal | Viewport Bonus occupé | Colonnes actuelles | Largeur actuelle | Maximum max-content quantifié |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1920×1080 | 1854 | 1084 | 7 | 148 | 135 |
| 2560×1440 | 2494 | 1326 | 7 | 179,921875 | 180 |
| 3840×2160 | 3774 | 1960 | 7 | 266,234375 | 267 |
| 1280×720 | 1214 | 1084 | 7 | 148 | 135 |
| 1024×768 | 958 | 928 | 6+1 | 148 | 135 |

Le minimum technique `min-content` (avec le wrap actuel `anywhere`) vaut
54/73/106 px selon projection ; ce n'est **pas** une décision de lisibilité.
L'autre mesure, `ceil(max(max-content))`135/180/267, protège l'affichage naturel
sans wrap supplémentaire ; ce n'est pas non plus une capacité universelle.

**Condition d'arrêt L5 atteinte :** à1920/1280, un plancher dérivé135 ramène la
grille1084→993 px (−91), puis l'enveloppe1102→1012 après snap pair, sans changer
ses sept colonnes. À1024, cette stratégie donne six colonnes de135 et une
grille850 au lieu928. Une stratégie autorisant davantage de wrap, dérivée de
`min-content` plutôt que `max-content`, fait passer6+1→7 sur une ligne : cartes
130, grille958 et hauteur214 au lieu400 pour la grille. Aucune de ces mutations
de composition n'est appliquée silencieusement.

Un simple arrondi dans le budget courant a aussi une conséquence visible :
à2560, sept tracks180 + six gaps11 =1326, hauteur260 inchangée. À3840, sept
tracks266 + six gaps16 =1958, reliquat2 disponible pour les marges entières,
**mais la hauteur naturelle390→426** à cause du wrap supplémentaire. Sept
tracks267 préservent cette hauteur mais demandent1965 utiles, soit une enveloppe
1984 au lieu1978 après parité. Impossible de prétendre satisfaire à la fois
budget inchangé, sept colonnes, gaps inchangés, tracks entiers et même wrap.
La politique de remainder n'est donc pas implémentée avant arbitrage de largeur.

Quatre témoins catalogues supplémentaires, dix configurations chacun : Ankarton
(2 500), Abraknyde (−20), Kwak de Flammes (pourcentages), Ben le Ripate
(témoin issu des caractéristiques à noms longs). Sur ces40 configurations,
chaque hauteur de rangée égale le maximum naturel mesuré à la même largeur,
aucune ligne d'effet ne déborde horizontalement. Ankarton à1024 illustre le
wrap réel : hauteur de carte526→544 et overflow vertical parcourable, pas une
hauteur fixe choisie. Ces observations ne certifient pas le catalogue entier.

**Résultat : PARTIAL / aucun changement produit ou test durable dans cette
passe.** La correction entière reste ouverte. Décision requise : autoriser la
largeur commune dérivée du contenu et l'ajustement correspondant de l'enveloppe
basse, ou arbitrer explicitement le maintien de ses dimensions et le wrap.
Le148 n'est ni retiré ni requalifié en contrat approuvé par inertie.
La proposition §7 demeure **NON APPROUVÉE**. QA du rendu précédent acceptée,
QA finale géométrique en attente si le rendu change ; aucune certification globale.

### Distribution et fractions — mesures historiques avant arbitrage

| Témoin | Équipements : largeur commune | Bonus : largeur d'une carte | Grille Bonus utilisée | Viewport Bonus | Inset droit final |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1920 | 236 | 148 | 1084 | 1084 | 17 |
| 2560 | 319 | 179,921875 | 1325,453125 | 1326 | 20,546875 |
| 3840 | 470 | 266,234375 | 1959,640625 | 1960 | 25,359375 |

Le besoin intrinsèque de la grille Bonus est fractionnaire avec la typographie
réelle ; la mesure supérieure arrondit l'enveloppe/parité, pas son budget interne.
`auto-fit / minmax(148px, 1fr)` répartit ce budget en tracks fractionnaires.
Les tracks vides calculés à0 sont collapsés, pas des cartes supplémentaires.
Le reliquat extérieur0,546875/0,359375 demeure à droite ; les origines des
cartes successives accumulent aussi des fractions. Il y a13 champs x/largeur
fractionnaires par thème à2560 comme à3840 ; écart au pixel le plus proche
jusqu'à0,46875 px. **Violation normative confirmée de S1/S3**, non simple
préférence esthétique. Les deux enveloppes entières ne prouvent pas leurs
descendants. Aucun changement de grille effectué pendant cet audit.

### 4.3 Construction entière autorisée — décision L6

Le maximum des largeurs `max-content` de **tous** les paliers de la Panoplie
ouverte, mesurés après `document.fonts.ready` avec la piste numérique courante,
détermine la largeur commune préférée. Son `ceil` inclut bordure et padding
Frost réels : aucune constante de largeur ni capacité typographique nouvelle.
Le `min-content` demeure une borne technique de non-débordement, pas un choix
de lisibilité : son wrap `anywhere` ne justifie pas de compresser sept cartes.
La largeur préférée conserve le wrap naturel ; si une carte seule dépasse
le budget réel du viewport, elle peut se contraindre à ce budget et wrapper.
Aux cinq viewports vérifiés, même les témoins atypiques conservent leur largeur
préférée, supérieure à leur minimum technique mesuré.

Le budget vient du viewport moins l'inset modal, la réserve Liquid et les
deux couloirs rail **existants**. La parité du rectangle Liquid est réservée
avant le calcul. Le nombre de colonnes est le minimum entre le nombre de
paliers et `floor((budget + gap) / (largeur + gap))`, avec au moins une colonne.
On réduit donc d'abord les colonnes ; aucun plafond7 ni plancher148.
Les tracks CSS explicites gardent cette largeur entière, le gap suit toujours
le rôle projeté `--dc-space-content`. Une ligne incomplète reprend les mêmes
origines de colonnes, sans étirer ses cartes.

L'enveloppe inférieure ajuste sa largeur au budget tracks + gaps + réserves,
puis à la parité de centrage déjà utilisée par les deux lentilles. Le reliquat
est distribué par `distributePixelRemainder(rest, 2)` dans deux espaces **hors
grille** (`margin-inline` positives). Pour un pixel : début1, fin0. Ce n'est
ni un padding de contenu ni un couloir supplémentaire. Le rail reste E1 + S8
jusqu'au viewport ; la première carte est ensuite à9 + espace initial, soit
9 ou10 px de l'arête. L'écart d'axe de la grille est au plus0,5 px, les cartes
restent sur pixels entiers et les deux Liquid gardent exactement l'axe viewport.

`align-items: stretch` est conservé. La hauteur de chaque rangée est le maximum
naturel du contenu de ses cartes à la largeur retenue. Aucune hauteur de carte
n'est imposée en JavaScript ou par constante CSS. La quantification verticale
existante des enveloppes et l'accès rail au contenu passif ne changent pas.

Mesures rendues Bouftou identiques en sombre/clair, avec fontes chargées :

| Viewport | Largeur carte | Rangées | Hauteur par rangée | Gap | Largeur Liquid inférieur | Reliquat début/fin |
| --- | ---: | --- | --- | ---: | ---: | --- |
| 1920×1080 | 135 | 7 | 196 | 8 | 1012 | 1/0 |
| 2560×1440 | 180 | 7 | 260 | 11 | 1344 | 0/0 |
| 3840×2160 | 267 | 7 | 390 | 16 | 1984 | 1/0 |
| 1280×720 | 135 | 7 | 196 | 8 | 1012 | 1/0 |
| 1024×768 | 135 | 6+1 | 196/196 | 8 | 868 | 0/0 |

Témoins atypiques : Ankarton (2 500), Abraknyde (négatif), Kwak de Flammes
(pourcentage), Ben le Ripate (libellés longs), chacun aux cinq viewports et
deux thèmes. À1024 Ankarton choisit5+2 cartes de155 au lieu de comprimer six
colonnes, conservant la hauteur naturelle526 ; le rail permet de parcourir
les rangées. Ce sont des preuves sur ces témoins, pas le catalogue entier.
Les quatre tests rendus de `panoply-bonus-tier-cards.test.ts` sont conservés
et renforcés : oracle de clones max/min-content indépendant des variables
testées, x/y/w/h entiers exacts, colonnes, fermeture du budget et marges,
stretch mesuré, données/états, absence de clipping horizontal, sélection sans
shift, overflow/clavier et deux vrais passages Liquid. L'ancien diagnostic
de fractions est devenu une assertion bloquante.

Validation finale de cette construction :4/4 tests rendus Panoplie et47/47
tests voisins ; suite canonique `npm test` à quatre workers454/454, zéro
skip/retry/exclusion. Build/typecheck, validate, strict (zéro erreur), boundaries,
gouvernance et diff-check PASS. Dette651/dynamique34 inchangés. Captures et
mesures isolées aux cinq viewports, sélection sans shift ; sept404 initiaux
préexistants hors de ces cartes, aucun pageerror dans le parcours mesuré.

La QA humaine de cette nouvelle géométrie Bonus L6 est **ACCEPTED**, après
réalisation. Le correctif ultérieur du seul titre (§4.4) est accepté le15 octobre.
Pas de promotion de conformité globale ; proposition shared §7 toujours
**NON APPROUVÉE**, sans modification du package partagé ni de la roadmap.

### 4.4 Parité du titre — correctif borné après l'audit indépendant

La capsule conserve sa largeur intrinsèque et sa hauteur. Le header demeure
sur l'axe du viewport ; les colonnes et les actions ne sont pas déplacées.
La mesure existante lit la largeur réellement rendue du titre et résout
`idealX = (viewportWidth - titleWidth) / 2`, puis la seule position relative
`floor(idealX) - idealX`. Le reste est laissé dans l'espace vide, selon le
précédent `round(down)` du sélecteur, pas absorbé par une carte ou un gap.
Pour toutes les combinaisons de parités entières, l'origine est entière et
l'écart au centre idéal vaut0 ou0,5px. La politique fonctionne aussi pour un
titre impair, sans présumer que la capsule paire actuelle soit universelle.
Aucun transform, zoom, marge arbitraire, token ou contrat partagé n'est ajouté.

La garde rendue ajoute1921×1080,2561×1440 et1025×768 aux cinq tailles existantes,
en sombre/clair àDPR1, avec retours pair→impair→pair. Une fixture navigateur
de largeur intrinsèque impaire couvre l'autre parité du titre ; elle ne modifie
ni le contenu ni la recette produit. Le test compare le snap activé/désactivé :
dimensions du titre, boutons, lentilles, sélecteur et Bonus doivent être
identiques ; seul x du titre peut être quantifié. Fontes réelles et absence de
clipping sont également vérifiées. Le test est ajouté sans retirer les quatre
tests rendus existants ; il explique à lui seul454→455 tests canoniques.

Mesures indépendantes avant→après, identiques sombre/clair, DPR1 et vrais glyphes
Roboto Black ; y/largeur/hauteur du titre, sélecteur, Bonus et deux enveloppes
identiques aux relevés précédant ce correctif :

| Viewport | x avant | x après | Largeur × hauteur conservées |
| --- | ---: | ---: | --- |
| 1920×1080 | 887 | 887 | 146×32 |
| 1921×1080 | 887,5 | 887 | 146×32 |
| 2561×1440 | 1182,5 | 1182 | 196×43 |
| 1025×768 | 439,5 | 439 | 146×32 |

Huit tailles distinctes et trois retours pairs par thème dans le témoin isolé ;
aucun pageerror ni overlay Vite, sept404 initiaux préexistants inchangés.
Validation finale :11/11 ciblés,455/455 canoniques à quatre workers, zéro
échec/skip ;454 existants +1 garde de parité, aucun retrait. Build/typecheck,
UI validate/strict zéro erreur, boundaries, gouvernance et diff-check PASS ;
dette651/dynamique34. Le delta complet a été revérifié ; seuls le snap du
titre, sa garde et les statuts changent dans cette passe. La QA ciblée du titre
a ensuite été acceptée le15 octobre, sans annuler l'acceptation Bonus acquise.

Historique du14 octobre, avant cette acceptation :
`HUMAN_PANOPLIE_VISUAL_QA = ACCEPTED_FOR_PREVIOUS_RENDER`,
`TITLE_FIX_VISUAL_QA = PENDING`, `PRE_COMMIT_COMPLIANCE = NOT_READY`.

Statut du15 octobre : `HUMAN_PANOPLIE_VISUAL_QA = ACCEPTED`,
`TITLE_FIX_VISUAL_QA = ACCEPTED`. Aucun défaut résiduel connu dans le périmètre
Panoplie audité. Gate final : revue complète des13 fichiers,11/11 ciblés et
455/455 canoniques frais à quatre workers, zéro échec/skip ; build/typecheck,
UI validate/strict (zéro erreur), boundaries, gouvernance et diff-check PASS.
`PRE_COMMIT_COMPLIANCE = READY`. Aucun code produit ni test changé dans ce gate.
Publication toujours en attente d'une autorisation Git fraîche. La proposition
§7 reste NON APPROUVÉE/NON APPLIQUÉE.

## 5. Décisions de composition et limites actuelles

| Sujet | État / décision requise |
| --- | --- |
| Intégration inset Liquid / scroll rail | Modèle L4 conservé ; géométrie Bonus L6 acceptée, sans nouvelle modification du scroll. |
| Capsule titre / parité | §4.4 : origine entière, taille conservée, écart au centre idéal≤0,5px ; QA ciblée du titre acceptée le15 octobre. |
| Tracks Bonus entiers | L6 appliquée §4.3 : largeur mesurée quantifiée, restes uniquement extérieurs. |
| Colonnes, sept paliers Bouftou, ligne incomplète | L6 : budget réel, réduction des colonnes avant compression, origines explicites identiques. |
| Minimum148 / largeur maximale des cartes | Minimum historique retiré ; maximum intrinsèque réel et budget du viewport, pas de nouvelle constante. |
| Hauteurs / stretch | L5 approuve explicitement la hauteur maximale naturelle commune à chaque rangée Bonus ; conserver stretch sans hauteur fixe. Vérifications rendues §4.2 PASS. |
| Backdrop et styles dormants | Blur10 et CSS inactif préservés ; aucun nouveau verdict ni nettoyage dans cette passe. |

## 6. Tests de construction et limites des preuves

Les tests actuels protègent déjà des sous-contrats :
`panoply-header-actions.test.ts` (inset/header/actions),
`panoply-bonus-tier-cards.test.ts` (données, Frost, deux lentilles/scroll,
gap/pigments/fonte et coques quantifiées), `replace-browser.test.ts` (largeurs
intrinsèques et indépendance header/cartes), `build-geometry.test.ts`
(projection/reliquats), `set-bonus-layout.test.ts` (packing latéral distinct),
tests shared de géométrie/scroll et certification des primitives.

**Limite des preuves antérieures :** les fractions étaient seulement
diagnostiquées dans le test partiel. L6 remplace ce diagnostic par des assertions
strictes et l'oracle de contenu décrit §4.3. Aucun succès de suite ne vaut QA
humaine de la nouvelle composition ni approbation de la proposition shared.

Matrice de contrôle (les gardes locales réalisées sont précisées §4.1/§4.3 ;
elle ne certifie pas par elle-même toutes les familles citées) :

1. Oracle extérieur : références publiques non projetées + facteur de l'hôte,
   décisions locales explicitement approuvées + formatter/corpus ; jamais le
   nouveau CSS testé comme seul oracle. Choisir la famille par sa tâche.
2. Pour chaque relation du registre, relever les deux border-box et toute
   l'ascendance intermédiaire. Chaque padding/marge/gap/track/reliquat doit
   figurer dans le ledger ; vérifier distance réelle = somme autorisée, pas
   seulement le nombre de wrappers avec un padding non nul.
3. Test de mutation : ajouter un padding parasite et une marge négative de
   compensation dans deux wrappers doit échouer même si la distance finale
   reste identique. Changer seulement un alias legacy doit rester sans effet ;
   changer le rôle partagé doit suivre la relation qu'il possède.
4. Vérifier les intervalles réels cartes/cartes et rangées, axes des lentilles,
   bornes viewport et identité des largeurs entre cartes de même groupe.
   Fermer explicitement budget = tracks + gaps + espaces/réserves + restes.
   Aucun seuil de tolérance ne remplace l'exigence d'entiers x/y/w/h des coques.
5. Inset/rail : garde existante §4.1 fondée sur les autorités déjà certifiées,
   avant/après overflow sans réservation conditionnelle ni shift ; pas une
   simple assertion numérique17 ou9 et pas un nouveau contrat shared.
6. Vérifier les hauteurs naturelles ou le groupe de stretch approuvé ; la ligne
   incomplète, l'ordre et le reflow ne sont pas déduits de `auto-fit` par défaut.
7. Sombre/clair,1920/2560/3840 puis1280/1024, fonte réelle chargée, sélection
   active/inactive, texte long, nombreux effets, négatifs/percentages. Préserver
   piste numérique commune et données métier, sans nouvelle capacité arbitraire.
8. Tab/Shift+Tab, focus/reveal, wheel/Page/Home, X/Escape/extérieur et retour
   de Conflicts ; aucune mutation de données ni interception de la couche dessous.
   Retester une composition déjà couverte (Search et Bonus Pano), sans migrer
   les familles legacy par analogie.

## 7. Proposition d'extension partagée — À APPROUVER, NON NORMATIVE

Cible suggérée : Design System **§5.1 Construction des compositions**, avec
renvoi depuis §8 ; playbook C/G pour la preuve et le catalogue pour la
traçabilité. Aucun composant, token, API ou modification shared n'est requis
pour proposer cette règle. Ne pas dupliquer les valeurs des fondations.

Texte proposé exactement, en complément des invariants existants :

> Toute composition de surfaces répétées DOIT déclarer son rôle sémantique et
> les propriétaires de son enveloppe, de ses matériaux, de ses dimensions et
> de ses relations d'espacement. Une primitive stable ne certifie pas cette
> construction. Aucune famille universelle de carte d'item n'est présumée.
>
> Chaque relation géométrique nommée DOIT avoir un propriétaire d'allocation
> unique et une autorité explicite. Plusieurs contributions additives ne sont
> admises que si leurs rôles distincts sont nommés et justifiés. Une réserve
> d'arête matérielle, un inset de contenu, un couloir de scroll et un gap ne
> sont pas interchangeables, même si leurs valeurs sont égales. Un wrapper
> neutre n'ajoute pas de compensation implicite à la même relation.
>
> L'intégration d'un viewport de scroll DOIT préciser si son couloir réalise
> l'inset de contenu ou s'ajoute à une réserve distincte. Elle DOIT identifier
> les contributions de chaque couche et leur stabilité avec ou sans overflow.
> Elle ne déduit pas cette décision de l'égalité numérique de deux tokens.
>
> La composition DOIT déclarer le mode de dimensionnement des cartes, les
> justifications de ses bornes, les groupes d'alignement et les conditions
> autorisant l'étirement. Ni le matériau ni le défaut CSS stretch ne prennent
> cette décision. Les choix de colonnes, d'ordre, de reflow, de ligne incomplète
> et de scroll restent propres à la tâche du consumer.
>
> L'hôte DOIT fermer son budget physique après projection et identifier le
> destinataire de chaque reste. Les coques bordées respectent l'invariant
> entier existant ; un reliquat ne redimensionne pas une brique fixe ni ne
> change une égalité de cartes sans règle déclarée. Aucune méthode de partage
> universelle ni aucune valeur de viewport n'est imposée au package.
>
> La preuve DOIT comparer les distances réellement rendues et leurs
> contributions à ces autorités indépendantes. Elle couvre les états,
> thèmes, fontes, overflow et projections annoncés. Tester seulement une
> valeur CSS ou un nom de token ne prouve ni l'ownership ni la conformité.

Justification : rendre auditables les relations actuellement dispersées sans
inventer de matériau, géométrie Panoplie commune ou composant partagé. Cette
proposition n'est pas une décision humaine acquise et ne modifie aucun fichier
DofusCompanionUI. Les corrections futures attendent les arbitrages pertinents.
