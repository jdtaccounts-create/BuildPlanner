# Experimental Geometry V5 — Quantized Global Scale

11 septembre 2026 — **EXPERIMENTAL / NON COVERED / HUMAN VALIDATION REQUIRED**.
**V5 implémentée, remplace V4 au runtime DEV.** V3 reste la source Full HD.

## Autorité, reprise et frontière du test

Le précontrôle avait arrêté l'implémentation devant le conflit parité1920 /
« zéro fraction partout ». La clarification humaine autorise désormais les
fractions historiques hors ownership V5 : détaillé, internals Quasar, centrage
des glyphes/images, contenu interne du portrait. Elles ne sont jamais utilisées
pour absorber les résidus. Ce rapport remplace l'état BLOQUÉ du précontrôle ;
les preuves originales restent dans bp-v5-preflight.*.

HEAD/master/origin : `f528abd657a684c758480eb14650e0d2ef1b5b94`.
UI installée et repo : `a15419b88cbf13ad20799514756ecdcae171be31`, inchangée.
Startup, gouvernance, roadmap, statuts, rapports V0→V4 et contrats UI pertinents
lus. Aucun staging/commit/push. Rapports V0→V4 byte-identical ; ils sont
historiques, pas des couches CSS simultanément actives.

**Périmètre entier :** shell/panneaux, espaces possédés par V5, slots/minis,
boîtes EXO, actions redimensionnées, cartes Search, quick filters/pistes,
groupes et positions découlant de ces sommes. Pas un audit de tous les
descendants du DOM, ni une nouvelle certification des compositions COVERED.

## Architecture implémentée

- `src/dev/experimentalGeometryV5.ts` : un facteur largeur/1920, une seule
  quantification `Math.round(base * scale)`. Clamp1920 sous la référence :
  comportement hors cible, pas une nouvelle solution responsive.
- `distributePixelRemainder` : parent exact → enfants fixes quantifiés →
  budget d'espaces → répartition entière uniforme, symétrique si possible.
  Écart maximal1 dans chaque groupe. Si groupe pair et budget impair :
  alternance déterministe gauche/droite pilotée par la largeur.
- `src/dev/useExperimentalGeometryV5.ts` : resize regroupé en RAF, variables
  locales calculées. Header intrinsèque : ResizeObserver, lectures de largeur
  avant calcul, puis une écriture de gutter. Son résidu impair va dans les
  deux espaces latéraux ; jamais dans le champ nom ni un translate.
- `src/dev/experimentalGeometryV5.css` : scope DEV unique V5, remplace V4.
  Les espaces sont des tracks explicites entières entre les pistes métier.
  Les enfants suivent les mêmes rangs/ordre DOM ; aucune redistribution métier.
- `src/App.vue` : activation DEV V5, style calculé, référence header ;
  `src/main.ts` : import de cette seule couche expérimentale.
- Aucun transform/zoom/scale raster. Pas de facteur par panneau ni scale de
  matériau. Les chiffres de ce prototype ne sont pas de nouveaux tokens DS.

Le centre est le reste exact du shell, explicitement prévu par le mandat ;
il n'est pas un enfant fixe arrondi indépendamment. Le cadre personnage est
dérivé de quatre colonnes slot et trois espaces, hauteur de cinq slots et
quatre gaps. Aucune taille indépendante ne sert d'ancre ou de sink.

## Mesures réelles et sommes

QA application réelle sur5175, Edge headless isolé, Roboto chargé, DPR1.
Largeurs1920/1921/2560/3840, hauteurs1040/1041/1387/2080 ; interactions
complémentaires à2560×1440. Même état équipé, sans sauvegarde/import utilisateur.

### Shell / centre

| Mesure | 1920 (scale1) | 2560 (scale4/3) | 3840 (scale2) |
| --- | ---: | ---: | ---: |
| Marge extérieure, chaque côté | 12 | 16 | 24 |
| Panneau latéral, chaque côté | 416 | 555 | 832 |
| Gap shell, chaque côté | 8 | 11 | 16 |
| Centre dérivé | 1048 | 1396 | 2096 |
| Somme shell exacte | 1920 | 2560 | 3840 |
| Slot principal | 96 | 128 | 192 |
| Mini-slot | 40 | 53 | 80 |
| Carte Bonus | 200 | 267 | 400 |
| EXO | 128×34 | 171×45 | 256×68 |
| Cadre résultant | 408×512 | 544×684 | 816×1024 |
| Action Geometry | 32×32 | 43×43 | 64×64 |

1920 : `12+416+8+1048+8+416+12=1920`.
3840 : `24+832+16+2096+16+832+24=3840`.
2560 : `16+555+11+1396+11+555+16=2560`.
Centre théorique1397,333 ; centre exact1396 après fermeture du shell.
Le slot128 et chaque autre brique fixe gardent leur nearest, pas une taille
différente pour chaque occurrence.

Centre, topologie19 : `6 slots + 8 minis + 19 espaces`.
À1920 : `6×96+8×40+19×8=1048`.
À3840 : `6×192+8×80+19×16=2096`.
À2560 : fixes1192 ; espaces204 =14×11+5×10 ; total1396.
Écart−5 face aux19 gaps nearest11. Distribution hiérarchique :
- 9 espaces de la grille principale, insets compris :
  `10 / 11 / 10 / 11 / 10 / 11 / 10 / 11 / 10`.
- 5 espaces de chaque carte Bonus : `11 / 11 / 11 / 11 / 11`.
- cadre horizontal544 ; hauteur684 =5×128+4×11. Le nearest isolé de512×4/3
  serait683, mais ce nombre n'est pas une dimension indépendante du contrat.

EXO : contenu latéral400/533/800, gaps8/10/16. À2560 :
3×171+2×10=533 ; insets du panneau11/11. Bord physique1 soustrait de
l'inset extérieur pour calculer le padding, pas doublé ni résiduel.

### Search / quick filters

| Mesure | 1920 | 2560 | 3840 |
| --- | ---: | ---: | ---: |
| Search total | 1896 | 2528 | 3792 |
| 8 cartes homologues, chacune | 192 | 256 | 384 |
| Module des 8 cartes | 1592 | 2123 | 3184 |
| Quick filter, chacun | 64×32 | 85×43 | 128×64 |
| Pistes icône / valeur | 28 / 36 | 37 / 48 | 56 / 72 |
| Module des 4 colonnes quick | 280 | 372 | 560 |
| Somme des13 espaces | 104 | 140 | 208 |

Search =4 quick +8 cartes +13 espaces, sans reliquat.
1920 :4×64+8×192+13×8=1896.
3840 :4×128+8×384+13×16=3792.
2560 :4×85+8×256+140=2528.
Espaces théoriques10,666..., nearest11 ; différence−3 sur13 gaps.
Distribution runtime exacte (gauche→droite) :
`11 / 11 / 10 / 11 / 11 / 11 / 10 / 11 / 11 / 11 / 10 / 11 / 11`.
Donc insets11/11 ; quick11/10/11 ; séparation11 ; cartes11/10/11/11/11/10/11.
Aucune carte/filtres de largeur variable, aucune fraction cachée dans un fr.

Piste valeur prioritaire : q36 ; piste icône = q64−q36.
La vraie chaîne fr-FR `-9 999` (espace fine insécable) tient :
33,765625/36px,45,015625/48px,67,53125/72px.
Les largeurs de glyphes sont fractionnaires ; les pistes et coques sont entières.

### Header, contenu et matériaux

Contrôles genre130/173/260, niveau114/152/228 ; nom minimum200/267/400.
Groupe témoin460/614/920, hauteur32/43/64.
Actions32/43/64 ; icônes d'action20/27/40 ; texte contenu12/16/24 ;
Label14/19/28 ; hauteur de ligne multiligne21/28/42, quantifiée séparément
plutôt que19×1,5=28,5. Images de cartes48/64/96 ; minis32/43/64.
Class picker et ses contrôles/image/pistes suivent aussi leurs bases V3.

La QA4K a trouvé les champs Allocation restés48px face à la typo doublée.
Correction locale V5 de leurs capacités/padding, sans changement DS :
champs48×28 /64×37 /96×56. Base/Parcho tiennent ; budget ne chevauche plus
l'action. Aucun label dense tronqué dans le témoin équipé aux4 largeurs.
Le seuil/capacité du domaine n'a pas changé.

Le header intrinsèque centré produisait x730,5 à1921 ; deux gutters entiers
réconciliés suppriment cette fraction sans modifier le champ ni la parité1920.
Le centrage d'un glyphe/image dans sa boîte reste explicitement hors contrôle.

**Bord/rim1 reste1 aux3 références.** Aucun background, rayon, blur, shadow,
pigment ou état matériel réécrit. Un inset extérieur16 et un rim1 donnent
padding15 : correction du crédit géométrique de bord, pas une nouvelle
épaisseur matérielle. Les coordonnées de contenu ne sont donc pas toutes
la multiplication d'un ancien demi-pixel ; la charte porte sur les boîtes V5.

## Pixel integrity et parité

`V5_STRUCTURAL_FRACTIONS = 0` :
6192 vérifications x/y/width/height sur les états Build équipé et Search aux
1920/1921/2560/3840. Boîtes homologues identiques, somme exacte, rims1.
Test arithmétique complémentaire de toutes les largeurs1920→3840 et budgets
d'espaces ; ce n'est pas une certification optique de toutes ces largeurs.

**1920 : parité V3 mesurée sans différence**, même page, mêmes données,
mêmes états, permutation de la couche CSS de référence uniquement dans le
navigateur QA isolé. Build équipé, Search et détaillé : 0 différence
x/y/largeur/hauteur/font-size/font-weight/line-height sur les surfaces relevées.
Le CSS V3 n'est jamais ajouté au runtime Tauri ou aux fichiers produit.

La comparaison au JSON V3 historique avait un écart de hauteur totale des
résultats détaillés (5319/5231) dû à l'état de filtres. La comparaison fraîche
à état identique ci-dessus ne présente pas cet écart. Ne pas le présenter
comme régression géométrique V5.

`HISTORICAL_INTERNAL_FRACTIONS = AUTORISÉES / CONSERVÉES` :
- détaillé :216,5px ; Search/quick y290,5 et hauteur729,5 à1920 ;
- image EXO19 centrée :x74,5/y166,5 ;
- avances de glyphes, largeurs intrinsèques de texte et internals Quasar.
Le contrôle principal n'inclut pas l'état détaillé dans le décompte des
fractions : sa propagation verticale historique est expressément autorisée,
et sa parité1920 est testée séparément. Pas de nettoyage opportuniste.

1920 = PIXEL PERFECT expérimental / scale1.
3840 = PIXEL PERFECT expérimental / scale2 / remainder0.
2560 = QUANTIZED INTERMEDIATE, non pixel-perfect théorique mais sortie entière.
Ces termes ne promeuvent pas Geometry ou le package commun.

## Interactions et breakage map

51 filtres rapides, ordre11/11/15/14 ; détaillé52/Hunter uniquement dans ce
dernier. Clic reset/exclusion, Entrée/Espace, molette/accélération, arrêt0,
none distinct0, passage depuis exclusion, lien avec le détaillé : PASS.
Séquence molette constatée :1→0→−1→−2→−4.
Minimum Vitalité12 depuis le détaillé visible dans quick, reset quick vide le
détaillé. Renvoi Bouclier du Stalak chargé ; pagination72→144.

Nouveaux problèmes V5 trouvés puis corrigés : demi-pixel header1921,
capacité Allocation non redimensionnée. Aucun problème bloquant restant
observé sur le périmètre mesuré. Ce n'est pas une validation humaine du rendu.

Hors périmètre conservé : internals portrait ; détaillé historique ; géométrie
des contrôles non pilotés par V5 (notamment footer Prévisualisation).
Leur taille optique relative peut sembler différente sur grand écran : aucune
refonte opportuniste du rythme vertical/du portrait/footer dans cette passe.
404 d'assets déjà présents dans le témoin V3 : aucun nouvel URL/status en échec ;
aucun audit assets ni régénération. 0 pageerror /0 overlay d'erreur Vite.

## Validation et preuves

- Ciblés Geometry/quick/états/Search :28/28.
- `npm test` :237/237.
- `npm run build` : typecheck/build PASS (warnings de bundle déjà présents).
- `ui:validate`, `ui:validate:strict` : strict0, legacy692, dynamic15.
  Avant :693/14. −1 : suppression du canvas V4 fixe1920px ; +1 unresolved :
  style dynamique calculé de la racine V5, couvert par tests de dérivation/DOM.
  Aucune baseline/fingerprint/allowlist changée.
- `ui:boundaries`, `governance:check`, `git diff --check` : PASS.
- QA réelle isolée : `bp-geometry-v5-runtime.cjs` et JSON homonyme ;
  captures `bp-v5-{1920,1921,2560,3840}-{equipped,search}.png`.
  Capture Build4K et Search2560 relues ; observations et mesures ne prétendent
  pas certifier le backend optique WebView2.

Skills frontend-testing-debugging et Playwright appliqués : fallback sur
playwright-core/Edge déjà installés, contexte QA isolé ; aucune prise de
contrôle du bureau. Tauri/Vite5175 existants conservés, pas de seconde
instance, pas de Sync ni import/sauvegarde dans le profil utilisateur.

Terra/high READ-ONLY, sans récursion : revue indépendante du répartiteur et
des sommes ; a signalé le branchement nécessaire de la phase d'alternance
sur les groupes pairs. Corrigé et testé (1923/1924). Main intégrateur,
preuves critiques et résultats relus. Aucun Fast.

## Fichiers et état Git

V5 : nouveau dériveur/hook/CSS/test, App/main câblés, ce rapport et les deux
statuts de reprise actualisés. Anciens CSS/test V4 expérimentaux non suivis
remplacés par V5 ; historique V4 conservé dans son rapport, pas une couche active.
Les autres changements non commités de Search/filtres/Renvoi sont préexistants
et conservés. `src/style.css`, package/lock, contrats et corpus non modifiés
dans cette passe.

Roadmap SHA256 avant/après :
`49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
DOCUMENTATION_DRIFT_PENDING OUI ; UI inchangée/propre ; index vide ;
aucun staging, commit ou push.

## NEXT

**Validation humaine du prototype V5 sur l'écran2K dans Tauri**, puis retour.
V4 n'est plus chargée. Ne pas conformiser Geometry, ne pas promouvoir Search,
ne pas corriger le détaillé/portrait ou ouvrir un autre chantier sans mandat.
