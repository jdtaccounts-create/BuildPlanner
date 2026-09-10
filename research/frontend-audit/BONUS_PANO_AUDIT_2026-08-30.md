# Bonus Pano — audit de composition du 30 août 2026

> **ÉTAT ACTUEL — 9 septembre 2026 : D1–D5 FERMÉS, COMPOSITION COVERED conservée.**
> Inset inférieur VALIDÉ HUMAINEMENT ; géométrie technique vérifiée et conservée.
> Edge-fade UIa15419b : aucun arrêt Tab ni ring de zone, sans correctif local.
> C1, C2 et C3 fermés. Bullet neutre et initiale discrète sont canoniquement câblés.
> C=0 / D=0 ; recertification ciblée focus/inset obtenue en navigateur isolé.
> Aucun contour root au clic descendant ; enregistrement et strict verts après
> correction générique du validateur (propriété du descendant ≠ celle de sa coque).
> Le choix de l'initiale et le padding 3 px restent B.
> Aucun changement de token, baseline, fingerprint ou statut UI commun.

## Repin edge-fade canonique — UIa15419b — 9 septembre 2026

Package/lock/installation : `a15419b88cbf13ad20799514756ecdcae171be31`,
checkpoint commun poussé. Les deux props `viewport-tabbable=false` disparaissent :
le mode edge-fade impose lui-même tabindex-1 et aucun ring de zone, même au focus
programmatique. Les deux marqueurs COVERED suivent le markup sans changer leur
identité ou statut. Aucun override CSS, baseline, fingerprint ou allowlist ajouté.

QA frontend réel, Edge headless isolé : deux piles de vraies cartes, Tab/Maj+Tab,
reveal et molette indépendants. À1920×600, overflow495/459px, dernière carte
focalisée révélée au bas de chaque pile, aucun ring parent. Mini40×40/image32×32/
carte202, inset14 et fade32 mesurés inchangés ; aucun changement LPT ou métier.
Les cartes plus hautes que le viewport ne sont pas redimensionnées.
À1920×1080 : overflow15/0 ; à1920×1800 :0/0. Parcours Tab intégral et inverse
réussis sur chaque pile, cartes révélées, sortie sans piège, aucun ring parent.
Capture complémentaire inspectée : `D:/Temp/BuildPlanner-edge-fade-canonical-bonus.png`.

Ciblés79/79 et suite204/204, build/typecheck PASS, strict0,
legacy691/dynamic14 inchangés ; boundaries/governance/diff PASS. Runner isolé :
`D:/Temp/BuildPlanner-liquid-scroll-audit.cjs`. Aucun profil utilisateur modifié,
Tauri existant conservé, Vite5175 redémarré seul pour recharger le package avec
le garde DEV Sync/updater. Contrôle humain Tauri attendu ; pas de capture native.
**COMPOSITION COVERED conservée**, aucun nouveau choix DA.

## Historique : recertification ciblée Tab — UI78e7c4a — 8 septembre 2026

Décision humaine : Bonus Pano navigue vers ses cartes, pas vers la zone de
scroll. Package, lock et installation résolvent
`78e7c4af0a29b037d78296237cccc31d57e45afa`. Les deux `DcScrollArea` utilisent
la nouvelle API stable `:viewport-tabbable="false"` ; registre consommateur
mis à jour uniquement pour ces deux marqueurs exacts, sans changement de
statut, baseline, fingerprint ou allowlist. Aucun CSS Bonus modifié.

Le viewport reste `tabindex=-1`, `role=region`, avec son nom gauche/droite,
focus programmatique, scroll natif et reveal. Seul son Tab stop disparaît.
Search, Conditions et tous les autres scrolls gardent le défaut `true`.

Recertification dans le vrai frontend en navigateur isolé,1920×1080 DPR1,
Roboto chargé : Daïgoro229/Supervizœuf1011 à gauche, Aurore499/Instable283
à droite. Tab depuis le contrôle précédent atteint la première carte ;
parcours intégral et inverse Shift+Tab, sortie des deux côtés sans piège.
Chaque carte porte son focus-visible, root toujours `outline-style:none`.
Dernière carte révélée automatiquement : scroll63px gauche/107px droite ;
retour première carte :0px. Cartes entièrement visibles hors bande active
(fade bas retiré à la fin). À1920×1800, aucun overflow et parcours identique.

À1080 : hosts gauche466/173/202/878, droite1252/173/202/878, bas1051,
inset14 ; carte202, mini40×40, img32×32, fade32. Hauteurs553/380/490/487
inchangées depuis la recertification wrap. LPT, matériaux, fragments,
grayscale et actions métier préservés. Aucune donnée du build témoin changée.

Runner reproductible isolé : `D:/Temp/BuildPlanner-c5-tab-20260908.js` ;
capture inspectée : `D:/Temp/BuildPlanner-c5-bonus-20260908.png`.
Les tests source protègent les deux opt-outs seulement ; UI valide rail et
edge-fade, touches du viewport focalisé, molette/touch, reveal et garde-fous.
Ciblés BuildPlanner59/59, suite194/194, build/typecheck PASS ; strict0,
legacy691/dynamic14, boundaries/governance/diff PASS.

**COMPOSITION COVERED conservée**, C=0/D=0 pour ce périmètre.
Tauri33192/WebView2 restent ouverts ; Vite5175 redémarré seul avec garde-fou
DEV Sync/updater pour vider l'ancien cache de dépendance. Aucun nouveau
contrôle optique WebView2 automatisé revendiqué : validation humaine du
parcours/focus encore attendue, ainsi que des titres de la passe précédente.

## Recertification ciblée wrap — UI0424865 — 8 septembre 2026

Règle humaine figée dans le DS UI par le commit documentaire
`0424865df531751fda7869b1941404862bee48af`, poussé sur master. Package,
lock et installation BuildPlanner résolvent ce SHA. Wrap autorisé → 1.5,
wrap interdit → 1 : choix par contrat, pas par nombre de lignes rendu.

Le titre consomme `type-label-ui-multiline` : `font:var(--dc-type-label)`
et `line-height:1.5`, soit **14/800/21 px**, au lieu de 14/800/14 px.
Pigment, wrap, largeur, padding, header, mini-slots, états et dense-stat-line
ne changent pas. Les hauteurs restent intrinsèques : aucun offset compensatoire.

Vrai frontend dans le navigateur isolé, 1920×1080 DPR1, même witness avant/après :

| Panoplie | Titre avant → après | Carte avant → après |
| --- | --- | --- |
| Daïgoro | 14 → 21 px | 546 → 553 px |
| Supervizœuf | 28 → 42 px | 366 → 380 px |
| Instable | 14 → 21 px | 480 → 487 px |
| Aurore Pourpre | 28 → 42 px | 476 → 490 px |

Largeur202, padding8, bord1, mini40/image32 et hosts202×878 sont conservés.
La recette géométrique ne change pas, mais les hauteurs de contenu augmentent
de7/14px. Conséquence normale du LPT inchangé : Aurore490 passe avant Instable487
dans la pile droite. Aucune distribution forcée ou hauteur cachée.
Scroll gauche/droite max63/107 ; Arrow/Page/Home/End, focus viewport et reveal
dernière carte passent. Fade32 et focus carte sans ring racine conservés.

`tests/wrap-line-height-contract.test.ts` vérifie le rendu naturel mono/deux
lignes avec les CSS et fontes du package installé, dark/light, ainsi que les
noms Conditions jusqu'à quatre lignes. Les tests Bonus/Conditions/registry
restent verts, suite194/194, build/typecheck et validateurs verts, strict0,
legacy691/dynamic14 inchangés. Aucune baseline/fingerprint/allowlist modifiée.
Smokes isolés : `D:/Temp/BuildPlanner-wrap-rule-20260908.js`, captures
`D:/Temp/BuildPlanner-wrap-bonus-20260908.png` et
`D:/Temp/BuildPlanner-wrap-conditions-20260908.png`.
Pas de nouvelle erreur JavaScript pendant le smoke ; les404 d'assets du pont
navigateur existaient déjà et ne sont pas corrigés dans cette passe.

**COMPOSITION COVERED conservée après recertification technique ciblée.**
Tauri33192 reste ouvert ; contrôle perceptuel humain des nouveaux titres encore
à faire, aucune capture optique WebView2 nouvelle n'est revendiquée. Search
C1/C2/C8 et les dix rôles indéterminés de l'audit restent hors migration.

## Recertification ciblée focus/inset — UI11f730d — 7 septembre 2026

Le repin `11f730d56fcc864c8c827f1058fb87ecfedfd560` remplace l'ancienne règle
root `:focus-within` par le focus clavier du seul viewport direct. Package,
lock et installation concordent. Aucune règle CSS locale de suppression.

Vrai frontend, Chrome isolé1920×1080 DPR1, witness
Daïgoro3/Supervizœuf2/Instable2/Aurore2. Deux piles : pointer sur carte
`activeElement=article`, `:focus-visible=false`, root `outline-style:none`.
Tab sur carte : focus-visible=true, root toujours sans outline. Viewport
direct ciblé au clavier : outline canonique solid1px/-1. ArrowDown/Up,
PageDown/Up, End/Home donnent respectivement42/0,42/0,42/0 à gauche et
86/0,86/0,86/0 à droite. Focus dernière carte : scroll42/86, bas1051,
fade inférieur retiré à la fin ; carte entièrement hors de la bande active.

Hosts **466/173/202/878** et **1252/173/202/878**, intérieur panneau1065,
bas1051 : inset14 préservé. Cards202/mini40/image32, DOM, styles, LPT,
grayscale et D1–D5/C1–C3 inchangés par cette passe.

**COMPOSITION COVERED : recertification ciblée focus/inset prononcée.**
A : primitives/focus/fade32/fondations stables ; B : géométrie et métier locaux
validés ; C=0 / D=0 sur ce périmètre. Le sous-ensemble de tests ciblé passe47/47,
suite187/187, build/strict/boundaries verts, legacy691/dynamic14. La restitution
CSS du consommateur est protégée dans `tests/liquid-host-layering.test.ts`.
Smokes reproductibles hors repo : `D:/Temp/BuildPlanner-search-rich-20260907/focus-repin-gate.js`.
Tauri36232 actif ; aucune nouvelle capture optique WebView2 n'est revendiquée.
La validation humaine de l'inset est antérieure et conservée.

## Historique de reprise du 7 septembre — inset inférieur et ancien focus (résolu ci-dessus)

HEAD `a0a9a851c0f3bd22322f97743b454d75bfa45003`, UI consommée
`46d5265c25ec866f05cfe55acb62eaa6af5c5f82`, inchangée par cette passe.

**Décision B locale autorisée :** les deux hosts doivent se terminer à l'inset
structurel du panneau. `.set-bonus-host` conserve son ancrage grid/absolute/top0
mais remplace hauteur héritée/bottomauto par `height:auto` et
`bottom:var(--dc-space-panel)`. Fondation14px existante, aucune valeur Bonus
inventée, aucun padding ajouté dans le root/viewport ou masque.

Chrome isolé, vrai front, 1920×1080 DPR1 : panneau428/14/1064/1052 (bas1066,
bord1, intérieur1065). Hosts gauche466/173/202/892 et droite1252/173/202/892
deviennent respectivement **466/173/202/878** et **1252/173/202/878**, bas1051 :
14px intérieurs,15px jusqu'au bord extérieur. Viewports identiques aux hosts,
padding0. Portrait772/173/376/472 inchangé. Cartes202, mini40, image32, grille4
de40px ; aucun changement des recettes, états, formatter, wrap ou LPT.

Witness réel en navigateur QA isolé : Daïgoro3/Supervizœuf2/Instable2/Aurore2.
Hauteurs de piles920/964. ScrollTop haut0/0, milieu21/43, bas42/86 ; les deux
dernières cartes terminent exactement à1051 au bas. Revenir gauche0 conserve
droite86. Fade32 bas/haut+bas/haut conforme ; aucune bande de padding simulée.

**Focus — comportement ancien découvert, non régression du stacking :** au
mousedown sur le titre de la première carte, `activeElement=ARTICLE.set-bonus-card`
(`role=button`,tabindex0), focus=true, focus-visible=false. Le root
`SECTION.dc-scroll-area.set-bonus-scroll-viewport` devient focus-within=true,
focus=false, focus-visible=false ; outline blanc solid1px, offset-1. Ni host,
viewport, pile, carte, border/box-shadow ou pseudos ne dessinent le grand rectangle.
Au clavier Tab, la carte devient focus-visible=true, avec le même outline root.

Propriétaire exact : UI `src/materials/scroll.css:98-100`,
`.dc-scroll-area[data-visual-cue='edge-fade']:focus-within`,
`outline:var(--dc-material-border-width) solid var(--dc-gray-255-000)` et offset
négatif du bord. `git blame` remonte à UI **95a88685** ; la migration stable
BuildPlanner **85ac9f0** contient déjà cet état avant le checkpoint COVERED.
Le rectangle existait donc avant cette passe et n'avait pas été validé comme
état perceptuel. **STOP correction focus côté BuildPlanner** : contrat UI stable,
aucun override/outline:none, aucune altération des interactions/clavier.
Une passe UI séparée doit résoudre la présentation de focus root vs descendants.

Classification de cette recertification ciblée : **A** primitives/typo/pigments/
edge-fade32 et fondations communes ; **B** choix métier,40/32/202,LPT et nouvel
inset des hosts ; **C** aucune nouvelle dette locale identifiée ; **D** résolution
UI du rendu focus humainement rejeté. La validation de l'inset est acquise.
Ne pas confondre cette réserve UI avec un override C local ni annoncer D=0 final.
**COVERED conservé, recertification finale non prononcée.**

**Retour humain suivant — footer Search hors mode :** inset inférieur Bonus
validé visuellement. Aucun DOM/style Bonus modifié pendant cette correction
Search ; hosts202×878, bas1051, scrolls gauche/droite et edge-fade32 conservés.
Le grand rectangle focus reste OPEN côté DofusCompanionUI/DcScrollArea ; aucune
suppression locale ni altération de l'indicateur clavier. D1–D5/C1–C3 restent fermés.

Preuves : tests Bonus/scroll/layering et reproduction du focus dans
`tests/liquid-host-layering.test.ts`, suite185/185, build/typecheck et validateurs
PASS ; strict0, legacy691, dynamic14, aucune baseline/fingerprint/allowlist.
Tauri PID36232/WebView2 actifs, Vite5175 répond200 ; aucune fenêtre native
ciblable retournée par Computer Use cette passe, aucune preuve optique native
nouvelle revendiquée. Artefacts QA hors repo dans
`D:/Temp/BuildPlanner-search-rich-20260907` (`bonus-focus-pointer.png`,
`bonus-focus-keyboard.png`, `bonus-bottom-after.png`, scripts de mesures).

## Certification de référence — consommateurs edge-fade stables

Autorité : certification du 5 septembre et mandats C1, C2 puis fermeture C3 /
promotion conditionnelle, puis mandat de correction du validateur du 6 septembre 2026,
`AGENTS.md`, code du working tree et tests. HEAD BuildPlanner
`afa94e0da7630ccb9fb45000aa93f24434f6f550`; package, lock et package installé UI
`623e6d09c71f19ef6c7ef5657d14b30b1626c049`.

La classification est celle de **BuildPlanner** : A canonique; B local justifié;
C legacy / non conforme; D décision humaine requise. Une décision D1–D5 fermée
ne certifie pas automatiquement toute la cascade CSS de ses descendants.

### Arbre actuel D1–D5 et provenance

| Zone / état | Valeur et source actuelle | Classe |
| --- | --- | --- |
| D1 coque des deux cartes | `DcColoredFrost`, `set-dominant`, `asserted`, rayon `action`, `pressable`; bord unique et émission du package. Profil depuis `setBonusAccentProfile`, couleur résolue par l'adaptateur Liquid à partir des pièces. Aucune recette matérielle de carte locale. | A pour le matériau; B pour l'association métier |
| D1 interaction carte | `role=button`, tabindex0, clic/Entrée/Espace ouvrent la même panoplie; focus conservé par ID lors du repartitionnement; aucun état disabled ajouté. | B |
| D2 titre | `--dc-type-label` (Roboto 14/800) et `--dc-gray-245-005`; pas de line-height/poids local sur le titre. | A |
| D2 compteur | `--dc-type-content` (Roboto 12/700), `--dc-gray-165-045`, tabulaire, nowrap; compteur métier équipé/total, alignement baseline avec le titre. | A pour les sources; B pour le header |
| D2/D3 effets | `dense-stat-line` : DOM icône → valeur → libellé; dense18, capacity-4 **30 px**, micro-gap `--dc-dense-inline-gap`4; rôles `dc-dense-data-value/label`. Valeur à droite, libellé résiduel mono-ligne/ellipsis. | A |
| D2 signes / pigments | `Intl.NumberFormat('fr-FR')` sur la valeur arrondie; négatif ASCII `-` U+002D, pas de `+`, `%` en tête du libellé. Normal via dense-data; négatif via `--dc-data-state-negative`, sans glow sur la valeur. | B formatter; A typo/pigments |
| D3 rythme et insets | Carte, header et grille pièces : `--dc-space-content`8; effets : `--dc-dense-stat-row-gap`4. Aucun séparateur. | A pour les sources; B pour leur composition |
| D4 dimensions | Sources locales uniques mini-slot40/image32; grille4; carte dérivée `4×40 + 3×8 + 2×8 + 2×1 = 202`; bord via `--dc-material-border-width`. | B dimensions; A bord/gaps/insets |
| D4 contenu variable | Hauteur intrinsèque, titre en wrap naturel, aucun shrinking local de carte; huit pièces au plus donnent deux rangées. L'enveloppe capacity-4 suit la méthode commune déjà auditée (`2 500` = 29,030273 px, ceil30), pas l'ancien candidat27. | B |
| D4 mini-pièce équipée | `DcColoredFrost` `set-dominant/asserted`, rayon `compact`, rim/émission canoniques, image couleur sans filtre. | A matière; B mapping |
| D4 mini-pièce non équipée | `set-dominant/tinted`; shell sans filtre; image seule `grayscale(var(--dc-deemphasized-grayscale))`0.8. Pas de brightness/opacity/disabled. | A fondation; B cible métier |
| C1 transition de désaturation | Propriété `filter` choisie par la composition; durée `--dc-state-transition-duration`160ms et courbe `--dc-state-transition-easing`ease du contrat stable de changement court d'état visuel. | A — CANONIQUE |
| C2 secours d'icône de stat | Bullet `•`, `aria-hidden=true`, `--dc-type-content` et `--dc-gray-165-045`; piste dense18 du package, sans background/rayon/halo/dimensions du glyphe. Libellé adjacent inchangé. | A sources; B choix défensif validé |
| D4 fallback texte d'item | Première lettre, représentation défensive exceptionnelle et `padding:3px` conservés; centrage grid existant, aucune géométrie modifiée. Seuls les typo/pigment C3 changent selon décision humaine « initiale discrète ». | B — non bloquant |
| C3 typo/pigment de cette initiale | `.set-bonus-items b` : `font:var(--dc-type-content)` et `color:var(--dc-gray-165-045)`. Le parent consomme aussi ce pigment. Aucun poids, line-height ou gris local. | A — CANONIQUE |
| D5 accès vertical | Deux `DcScrollArea visual-cue="edge-fade"` stables, fade linéaire32 via `--dc-scroll-edge-fade-depth`; sans rail, blur, fragment ni inset de rail. Neutralité sans overflow et accès au dernier contenu. | A |
| D5 hosts / footer | Colonnes1/2 et8/9 de la grid; top0/bottom `--dc-space-panel`, hauteur auto dans le layout traversant les deux rows du stage ; footer placé indépendamment. Actualisation7septembre décrite ci-dessus. | B structure; A token |
| D5 packing | `packMeasuredSetBonusCards` : LPT sur hauteurs DOM mesurées, gap calculé; égalité déterministe et aucune carte perdue; ResizeObserver, focus préservé. | B |

### C1 fermé — A CANONIQUE

L'ancien `transition: filter .16s ease`, hérité du checkpoint D3 `af09e937`,
consomme maintenant la fondation stable de **transition courte d'état visuel** :
`transition: filter var(--dc-state-transition-duration) var(--dc-state-transition-easing)`.
Ni alias menu, ni token applicatif nouveau. L'intensité grayscale, la cible
image et les propriétés animées sont inchangées. Package/lock/install sont
alignés sur le SHA623e6d0 publié; les preuves edge-fade du 5 septembre restent
conservées sans réécriture.

Vérification isolée sur l'image réelle (bascule temporaire de classe DOM,
aucune mutation du build Vue) : `none` est interpolé depuis `grayscale(0)`
vers `grayscale(0.8)`, animation effective160ms/ease. Shell sans filtre;
mini-slot40×40, image32×32 et carte202 inchangés. Vite5175 a été redémarré avec
le même garde DEV Sync/updater pour évacuer son ancien CSS de dépendance.
Ce contrôle technique Chromium ne remplace pas une validation optique Tauri.

### C2 fermé — fallback typographique neutre

**Secours d'icône de stat** — DOM identique dans les deux piles,
`src/App.vue:6132` et `6292` :

```html
<span class="dc-dense-stat-line__icon">
  <img v-if="effectIconUrl(effect)" :src="effectIconUrl(effect)" alt="">
  <span v-else class="set-bonus-stat-fallback" aria-hidden="true">•</span>
</span>
```

L'ancienne règle locale 11×11 et son rattachement à `.stat-dot` ont disparu
uniquement des deux piles Bonus Pano. La recette globale demeure utilisée
ailleurs et n'est pas nettoyée opportunistement. Le nouvel élément ne consomme
que `font:var(--dc-type-content)` et `color:var(--dc-gray-165-045)`.
La piste canonique18×18 et `place-items:center` possèdent tout le centrage.
Le glyph n'a ni fond, ni bord, ni rayon, ni ombre, ni taille physique locale.
Il est décoratif, masqué de l'arbre accessible; le libellé métier reste présent.

Preuve sur le vrai frontend isolé 1920×1080/DPR1 : une URL d'effet (`pv.png`)
retirée du cache mémoire QA déclenche la vraie branche Vue; cache restauré après
mesure. Roboto12/700, line-height12, secondaire rgb(165,165,165) sombre et
rgb(45,45,45) clair. Boîte du glyph4,3125×12 centrée dans18×18 (mesure, pas token).
Captures `D:/Temp/bp-c2-final-dark.png` et `D:/Temp/bp-c2-final-light.png`
inspectées : pas de rendu inattendu. L'arbre accessible ne contient pas `•`.
Les cinq cartes, leurs hauteurs, les hosts et tous les libellés gardent leurs
rectangles/contenus avant/après. Aucun build ou stockage utilisateur modifié.

`effectIconUrl` (`App.vue:3433`) dépend du fichier résolu par `effectIconFile`
(2301), puis uniquement de `cachedEffectIconUrls` (initialement vide à142).
Mapping vide, chargement en attente ou échec toléré par `ensureVisibleEffectIconUrls`
(3310) donnent la branche de secours. Une URL déjà obtenue mais une image
ultérieurement cassée ne déclenche pas ce `v-else` : aucun handler error ici.
`visibleEffectIconFiles` ne parcourt pas directement `setBonusCards.effects`;
le préchargement dépend aussi des autres occurrences. Aucun loader n'est modifié.

Mesures QA1920×1080/DPR1 après chargement : cinq cartes,65 lignes, **0 point**
et0 image de stat cassée. Lecture seule du catalogue chargé :929 panoplies,
7992 entrées de paliers après le filtre réel des cartes
(`characteristic` fini>0, `effectValue` non nul), **0 mapping vide**.
Sept entrées Renvoi (Prespic, Laikteur, à plumes) résolvent `tx_return.png`
mais n'ont pas d'URL dans le cache courant. Ce n'est pas une preuve d'absence
sur disque ni un taux d'échec en production; aucun audit/réparation d'assets lancé.
La branche a été mesurée temporairement dans le DOM QA puis restaurée.

Le choix humain du bullet ferme D/C2. Typo/pigment/piste sont A; représentation
défensive hôte B. Aucun composant commun « missing icon » ni extension du package.

### C3 fermé — initiale discrète canonique

Avant : `.set-bonus-items b` (`src/style.css:4368`) rendait12px/900/18px et
`var(--muted)` (#a1a1a6 sombre / #6e6e73 clair). Après : uniquement
`font:var(--dc-type-content)` et `color:var(--dc-gray-165-045)`; le parent
mini-slot remplace également son pigment local par la même source secondaire.
Le DOM des deux piles reste `<b v-else>{{ entry.item.name.slice(0, 1) }}</b>`.

Précision structurelle : l'initiale n'est **pas** dans le wrapper image.
Elle est enfant direct de la mini-coque grid `place-items:center`; bord1 et
padding3 donnent une piste utile32×32. La branche avec image garde son wrapper
explicite32×32 et padding0. Aucun wrapper ou décalage n'est ajouté.

Preuve réelle dans le profil QA isolé,1920×1080/DPR1 : retrait temporaire en
mémoire de l'URL du Bâton de Daïgoro (12677), rendu du `B`, puis cache et thème
restaurés. Aucun build, fichier de données ou AppData utilisateur modifié.

| Mesure CSS px | Avant | Après |
| --- | --- | --- |
| Roboto taille / poids / line-height | 12 / 900 / 18 | 12 / 700 / 12, Contenu UI |
| Pigment sombre | rgb(161,161,166) | rgb(165,165,165) |
| Pigment clair | rgb(110,110,115) | rgb(45,45,45) |
| Boîte élément initiale x/y/w/h | 491,125 / 215 / 7,75 / 18 | 491,15625 / 218 / 7,671875 / 12 |
| Boîte Range du glyphe x/y/w/h | 491,125 / 217 / 7,75 / 14 | 491,15625 / 217 / 7,671875 / 14 |
| Centre du glyphe | 495 / 224 | 494,9921875 / 224 |
| Mini-slot x/y/w/h | 475 / 204 / 40 / 40 | Identique |
| Piste utile / padding | 32×32 / 3 | Identiques |
| Carte témoin x/y/w/h | 466 / 173 / 202 / 546 | Identique |

Le centre vertical du glyphe ne bouge pas. Le delta horizontal−0,0078125px
est inférieur à une unité de layout1/64px, conséquence de l'arrondi de centrage
avec la largeur du poids700. Aucune compensation optique. Rectangles des cinq
cartes, deux hosts et tous les wrappers32×32 identiques avant/après, dans les
deux thèmes. Captures `D:/Temp/bp-c3-1-dark.png`, `bp-c3-2-dark.png` et
`bp-c3-2-light.png` inspectées : aucun rendu inattendu.

**C : aucun élément restant. D : aucun élément restant** dans le périmètre
D1–D5/C1–C3 audité. Initiale, padding3, géométrie et métier restent B.

### Attribution corrigée — enregistrement COMPOSITION COVERED

Avant correction, la tentative d'enregistrement complète (cartes, mini-coques,
dense-stat-line, scroll gauche/droite) a reproduit exactement une erreur stricte :

```text
src/style.css:4364 — covered-contract-local-override
consumer: bonus-pano-item-shells / frost-colored
.set-bonus-items > .set-bonus-item:not(.equipped).set-bonus-item--image img
filter: grayscale(var(--dc-deemphasized-grayscale))
```

Cause démontrée : `coveredOccurrencesForSelector` du validateur collecte toute
classe du sélecteur, même celle d'un ancêtre; `isCoveredOwnedProperty` classe
ensuite tout `filter` comme propriété matérielle de cette coque. La cible
réelle est pourtant l'**img**, pas `.set-bonus-item`; le shell a `filter:none`.
Le filtre est la fondation stable autorisée et sa cible est le B métier validé.
Il ne devient pas un nouveau C visuel parce que le détecteur confond l'ownership.

La reproduction provisoire a été retirée intégralement avant correction,
registre revenu au SHA256 `44A6F81B694BA20D5C26060762C982AAFC4A13B9320CA930E144A69B34ABEB82`.
Le bug est **B — matching de sélecteur trop large** parmi les hypothèses du
mandat (distinct des catégories de conformité A/B/C/D) : aucun parcours du
sous-arbre DOM, ni manque de métadonnées du contrat dans ce cas.

Chemin exact : marker `class="set-bonus-item"` → tag `DcColoredFrost` →
`collectCoveredSelectors` → index de classes → `coveredOccurrencesForSelector`
→ `isCoveredOwnedProperty(filter)` → `covered-contract-local-override`.
L'ancien matching recherchait les classes sur **tout** le sélecteur; l'img
héritait ainsi à tort de l'identité `bonus-pano-item-shells` / `frost-colored`.

`scripts/css-selector-subject.mjs` résout maintenant les classes du sujet
(dernier composé de chaque branche), en respectant combinators, groupes,
attributs quotés et échappements. `:is`/`:where` et `nth-child(... of ...)`
participent au sujet; `:not`/`:has` n'attribuent pas leurs classes à celui-ci.
Les pseudo-éléments `::before/after` restent rattachés à leur nœud matériel.
Ce même résolveur alimente les protections COVERED et primitive, sans nom
Bonus Pano, changement de propriété interdite ou exception de filtre.
Il s'agit d'une analyse statique des classes ciblées, pas d'un moteur de cascade
ou d'héritage DOM; aucun descendant n'est exempté des autres contrôles.

Preuve de propriété en lecture seule sur le frontend QA existant : **23 coques**,
toutes `filter:none`; 10 images équipées sans filtre, 13 images non équipées
`grayscale(0.8)`. Source publique stable `--dc-deemphasized-grayscale` =0.8,
aucune autre recette ajoutée. `set-dominant/tinted` et `set-dominant/asserted`
restent intacts. Ni App.vue ni style.css ne sont modifiés par cette correction.

Après tests génériques, enregistrement complet des cinq entrées
`bonus-pano-cards`, `bonus-pano-item-shells`, `bonus-pano-stat-lines`,
`bonus-pano-scroll-left` et `bonus-pano-scroll-right`. **COMPOSITION COVERED**,
strict0, C=0/D=0, aucune baseline/fingerprint/allowlist. Les gardes négatifs
conservent les interdictions directes filter, shadow, background, border/radius,
les pseudo-éléments et les propriétés propres d'un descendant COVERED.

### Preuves actuelles et limites

- Mesures complémentaires dans le navigateur isolé, 1920×1080/DPR1 : hosts
  `(466,173,202,892)` et `(1252,173,202,892)`; stage/layout
  `(429,173,1062,892)`, footer `(820,1017,280,34)`. Contenus1082/964,
  maxima de scroll190/72; Home/milieu/End et indépendance vérifiés. Cartes202,
  mini-slots40, wrapper/image32; mapping tinted/asserted et grayscale image seul
  vérifiés. Aucun rail/blur/fragment expérimental.
- Témoin : Daïgoro, Supervizœuf, Roks Or, Instable, Aurore Pourpre. LPT actuel
  gauche546/366/154, droite480/476, gaps8. Ce sont des mesures, pas des tokens.
- Validation humaine des deux colonnes dans **Tauri acquise par le mandat**.
  L'automatisation isolée n'est pas une certification optique de WebView2.
- Les gardes `set-bonus-layout.test.ts` couvrent D1–D5, la structure actuelle,
  le formatter, la géométrie et le packing; `ui-runtime-certification.test.ts`
  protège l'enregistrement complet des deux piles et le maintien de Recherche
  NON COVERED. Les fixtures génériques de `design-system-validator.test.ts`
  protègent l'attribution shell/descendant sans recette propre à Bonus Pano.
- Les aperçus riches d'items, le dialogue Panoplie ouvert, le bouton du footer
  et les slots d'équipement voisins ne sont pas promus avec Bonus Pano. Sync,
  asset integrity, catalogue/import et Launcher restent DEFERRED, hors Phase1.
- [Recertification Conditions et scroll Recherche](EDGE_FADE_CONSUMERS_CERTIFICATION_2026-09-05.md).
  NEXT : **Recherche / choix / cartes d'équipement**, sans le commencer ici.
- Validation de certification du 5 septembre : ciblés58/58, suite169/169, build/typecheck
  OK, ui:validate et strict0/legacy702/dynamiques17, boundaries/governance/diff
  OK. Résultats détaillés dans la preuve liée ci-dessus; ils ne lèvent pas les C.
- Revalidation C1 du 6 septembre, UI `623e6d09c71f19ef6c7ef5657d14b30b1626c049` :
  ciblés 58/58, suite 169/169, build/typecheck OK; ui:validate et strict OK,
  0 erreur stricte, 702 legacy et 17 dynamiques; boundaries/governance/diff OK.
  Le test du repin et le garde de transition consomment le nouveau contrat.
  Ce jalon fermait C1 seulement; les clôtures C2/C3 sont documentées ci-dessus.
- Revalidation C2 du 6 septembre, même SHA UI623e6d0 : ciblés **60/60**, suite
  **171/171**, build/typecheck OK; ui:validate et strict OK, **0 erreur stricte,
  702 legacy, 17 dynamiques**; boundaries/governance/diff OK. Deux gardes ajoutés
  protègent le DOM décoratif et le rendu canonique sombre/clair du bullet.
  Les mesures C2/C3 utilisent un profil navigateur QA isolé, pas Tauri; aucune
  nouvelle validation optique Tauri n'est revendiquée. À ce jalon C2, C3 restait
  ouvert; il est maintenant fermé, et le blocage technique distinct est résolu ci-dessus.

- Revalidation C3 du 6 septembre, même SHA UI623e6d0 : **62/62 ciblés,
  173/173 suite complète**, build/typecheck OK; ui:validate/strict **0 erreur,
  702 legacy, 17 dynamiques** dans l'état final **sans** les entrées provisoires
  Bonus Pano. Avec ces entrées, la tentative stricte a échoué sur l'unique
  faux rattachement décrit ci-dessus (legacy702/dynamiques17 inchangés).
  Boundaries, governance et diff OK. Deux tests nouveaux protègent C3,
  sombre/clair, centrage structurel, padding3 et mutation des tokens.
  Source runtime : seuls les pigments parent/initiale et le shorthand font
  de l'initiale changent; App.vue, package/lock, registre, Recherche/Conditions,
  roadmap Sync et DofusCompanionUI préservés. Aucun staging/commit/push.

- Validation finale de la correction générique et de la promotion du 6 septembre :
  `design-system-validator.test.ts` **8/8** (dont quatre gardes existants inchangés),
  ciblés validateur/Bonus Pano/Recherche/Conditions/scroll/certification **70/70**,
  `npm test` **177/177**. `npm run build` (typecheck + Vite) OK, warnings
  historiques de chunks/imports mixtes seulement. `ui:validate` et
  `ui:validate:strict` : **0 erreur, 702 legacy, 17 dynamiques**, maintenant
  **avec les cinq entrées Bonus Pano**. La liste des 702 findings legacy est
  identique à celle de la reproduction; aucune dette n'est reclassée/masquée.
  `ui:boundaries`, `governance:check` et `git diff --check` OK. Aucune fingerprint,
  baseline ou allowlist modifiée. App.vue, style.css, package/lock et roadmap
  Sync byte-identiques au début de cette passe; DofusCompanionUI non modifié.
  Les tests ne changent aucun contrat matériel ni fichier de rendu.

## Journal historique — ne pas utiliser comme état courant

Les sections A à L ci-dessous conservent les mesures et décisions successives
depuis le 30 août. Les anciens « actif », « restant » et recettes expérimentales
décrivent leur jalon daté, pas le runtime courant. La gate ci-dessus et les
sections de clôture D4/D5 mises à jour font autorité aujourd'hui.

## A. Périmètre, sources et méthode

- Repo : `D:\GitHub\BuildPlanner`, branche `master`, HEAD de départ
  `522346bc4c7521569316293f70a1cac1ddbe9bdd`.
- Dirty initial : uniquement `BUILDPLANNER_PRODUCT_ROADMAP.md`, modification
  documentaire Sync préexistante, laissée intacte. SHA-256 avant/après :
  `0B2DF7F2234932658A4330172A439607ACFD54A91811B89F6568155A07C58F0A`.
- Fondation historique à la clôture D4 : `@dofus-companion/ui` v0.1.1,
  SHA `42294dbcaf91742f43d40f0d4706450e85b662a1`. Le prototype D5 consommait
  l'API expérimentale du SHA `1e0ad50f5f23bc09f12b348cc2eb003f75e7c33c`;
  ce n'est plus la version ni le mécanisme courant.
- Références lues : `AGENTS.md`, roadmap, design system, registry, catalogue,
  playbook et implementation status de la fondation, documentation Ganesh/Graphite.
- Les sept Frost latéraux, Conditions, les minima de fenêtre, Sync et les
  autres applications ne sont pas rouverts.
- Mesures DOM du vrai `App.vue` à **1920 × 1080 CSS px / DPR1**, puis 1800,
  1766, 1450 et 1280 px de large. Police Roboto réellement chargée. Les
  mesures textuelles recopient les propriétés typographiques individuelles,
  pas un shorthand `font` incomplet.
- Scénarios injectés seulement dans l'origine navigateur isolée
  `http://127.0.0.1:5187/`, avec les vrais IDs et calculateurs produit.
  Aucun lancement Tauri/Craft/Quest, aucune synchronisation ni mutation AppData.
- Limite : l'accès à la page GPU du navigateur d'audit a été refusé par la
  couche d'outil. Son backend Skia n'est donc pas certifié Ganesh. Les résultats
  sont des preuves géométriques/DOM et comportementales, **pas une validation
  humaine ou optique Tauri/Ganesh**. Aucun contournement de ce refus.

### Chaîne réelle

```text
DofusCompanionData/catalog/catalog.json (lecture seule)
  -> src/data/storage.ts et normalisation du catalogue
  -> équipements courants / src/domain/build.ts::selectedSetBonuses
  -> App.vue::setBonusCards (pièces, équipement, effets, accent)
  -> setBonusColumns -> deux <aside> / <article role="button">
  -> src/style.css + tokens importés de @dofus-companion/ui
  -> DOM, grille centrale et adaptateur Liquid BuildPlanner
```

Sources : `src/App.vue` (view-model, deux occurrences, ouverture Panoplie,
aperçu d'item), `src/domain/build.ts` (bonus du palier équipé),
`src/compositions/setBonusLayout.ts` (répartition mesurée), `src/style.css`
(`.character-stage`, `.character-layout`, `.set-bonus-*`, Frost coloré),
`src/adapters/liquid/BuildPlannerLiquidAdapter.ts` (palettes/emitters).

Les cartes Bonus Pano sont une **composition HTML métier**. Elles consomment
désormais `DcColoredFrost` avec le profil générique `set-dominant` et le niveau
`asserted`; elles ne sont pas des lentilles Liquid. Leur accent peut alimenter
un emitter de la scène Liquid sous-jacente et les marqueurs palette/emitter
historiques sont conservés.

## B. Corpus et cas limites

Catalogue audité :
`C:\Users\Moufle\AppData\Local\DofusCompanionData\catalog\catalog.json`.
SHA-256 : `2BC456E55B8FA70541F1C1E3A5A478BF59C6BFD39B2D9563A985B3A224F72569`.

| Périmètre | Nombre |
| --- | ---: |
| Panoplies du catalogue brut | 929 |
| Items du catalogue | 21 748 |
| Items avec appartenance à une panoplie | 3 595 |
| Membres équipables distincts | 1 825 |
| Panoplies activables selon les slots du produit | 521 |
| Paliers équipés atteignables selon ces slots | 1 290 |

Méthode : énumération des affectations item/slot admissibles, programmation
dynamique sur les masques des slots, puis recalcul par les fonctions produit.
Les comptes portent sur les IDs métier. Les variantes « sans conditions »
excluent les items portant une expression de condition ; les variantes
« slots seulement » ne prouvent pas l'équipabilité en jeu d'une condition
spéciale non interprétée.

### Sélection et contenu réellement affichés

- Une carte par panoplie avec plus d'une pièce équipée et un palier de bonus
  non vide. Le palier courant est `effects[equippedCount - 1]` : les paliers
  ne sont **pas additionnés** pour produire la carte.
- Toutes les pièces de la panoplie sont affichées, pas uniquement les pièces
  équipées ; pièces équipées en premier, puis tri français par nom.
- Les effets visibles ont une caractéristique finie, positive et une valeur
  non nulle, puis suivent l'ordre d'affichage existant.
- Vide ou une seule pièce : aucune carte. Aucun palier atteignable ne devient
  vide après ce filtre ; aucune collision de clé Vue d'effet trouvée.
- Les montants utilisent le format français, dont l'espace fine insécable
  des milliers. Les pourcentages suivent le formateur existant ; pas de `+`
  artificiel. Les effets exclus du readout ne sont pas réintroduits.

### Extrêmes prouvés

| Dimension | Résultat / witness |
| --- | --- |
| Cartes simultanées | **5**. Dix slots peuvent porter des membres de panoplie, deux pièces minimum par carte : borne 5 atteinte. Les six slots Dofus n'ont aucun membre de panoplie dans ce catalogue. |
| Witness 5 sans condition | Bouftou (1), Kwak de Flammes (2), Abraknyde (3), Bouftou Royal (4), Roks Or (151), deux pièces chacun. Niveau d'item maximal 53. |
| Pièces visibles par carte | **8**, Ankarton et plusieurs autres panoplies. Le brut contient une apparat de 21 pièces sans slot équipable/bonus : hors corpus Bonus Pano. |
| Pièces visibles simultanées | **37**, IDs 1/20/4/34/151, deux pièces chacun, sans condition. |
| Effets par carte | **22**, Ankarton à partir de trois pièces et Daïgoro à quatre pièces. |
| Effets simultanés sans condition | **70** : Ogivol (245, 16), Daïgoro (229, 21), Instable (283, 18), Aurore Pourpre (499, 15), deux pièces chacun. |
| Effets simultanés, slots seulement | **77**, avec Ankarton ; réserve `OS=505`, non certifiée comme équipabilité en jeu. |
| Carte courte | Roks Or (151), 2/5, un effet. Pikoplie (318), 2/3, nom court et cinq effets. |
| Négatifs | Ogivol ; Blop Griotte (98), notamment `-60% Résistance Eau`. |
| Carte la plus haute à 198 px | **Ankarton : 588,796875 px**, huit pièces et 22 effets ; Daïgoro complet : 543,296875 px. |

IDs d'équipement reproductibles du witness cinq cartes sans condition :
`hat=2411, cloak=2414, weapon=2415, ring1=2418, ring2=2420, boots=2423,
amulet=2443, shield=30687, belt=10688, pet=10802`.

Ankarton reste un extrême de hauteur/pièces/effets, **pas de largeur textuelle**.
Ses 143 effets cumulés entre paliers ne sont pas 143 lignes simultanées.
Sa condition spéciale `OS=505` reste signalée ; aucune donnée métier corrigée.

### Largeurs réellement rendues, pas nombres de caractères

Mesure exhaustive des 1 290 paliers avec le DOM/CSS actuel à largeur de carte
198 px. Les valeurs sont propres à cette typographie legacy, pas des futures
bornes canoniques.

| Contenu | Largeur CSS px | Conséquence actuelle |
| --- | ---: | --- |
| `Panoplie du Sanctuaire des Jardins éternels` (1090) | 238,9375 | Deux lignes dans la carte 198 ; titre seul mesuré en 12/900. |
| Mot `Cauchemardesque` (234) | 101,234375 | Avec compteur et insets actuels : carte 152,34375, soit 153 px entiers pour ne pas dépasser sa track de titre. |
| `Résistances Critiques` | 108,65625 | Libellé le plus large, en 11/900 effectivement calculé. |
| `12% Résistance Distance` (507, Malédiction de Cire Momore) | 20,921875 + 101,09375 | Ligne complète la plus exigeante : `17 + 4 + 20,921875 + 4 + 101,09375 = 147,015625` px. |
| Montant `2 000` / `2 500` | 26,875 | Instable / Ankarton, chiffres tabulaires. |

La ligne d'effet complète ci-dessus impose **167,015625 px de carte, soit 168
px entiers sûrs**, si et seulement si typo, tracks et insets legacy sont
conservés. Le titre complet sans wrap demanderait
`238,9375 + 7 + 24,109375 + 20 = 290,046875` px, soit 291. Ce n'est pas une
recommandation de carte 291 : le wrap du titre existe déjà.
L'estimation historique d'environ144 px ne suffit donc pas à garantir la
lecture complète du corpus avec le CSS actuel.

À 198 px : aucun libellé d'effet tronqué sur ces 1 290 paliers. À 165 px :
71 lignes tronquées dans 71 paliers. À 148 px : 639 lignes tronquées dans 480
paliers ; quatre paliers dépassent la track du titre avec leur mot le plus
large. Ce dépassement empiète sur le gap ; il ne prouve pas à lui seul une
collision avec le compteur.

### Combinaisons de hauteur

Une seconde optimisation utilise les **hauteurs DOM** de chaque palier à 198
px, et maximise leur somme sous la contrainte des slots. Elle ne maximise pas
exactement le résultat d'une heuristique de placement en deux piles.

| Périmètre | Panoplies / paliers | Somme des cartes hors gaps | Piles rendues, gaps inclus |
| --- | --- | ---: | ---: |
| Sans condition | Daïgoro 2, Roks Or 2, Supervizœuf 2, Instable 2, Aurore Pourpre 2 | **1 944,28125** | **1 039,890625 / 928,390625** |
| Slots seulement | Ankarton 3, Daïgoro 2, Instable 2, Aurore Pourpre 2 | **2 031,984375** | **1 055,890625 / 992,09375** |

IDs du premier witness : `weapon=12677, shield=31751, hat=12674, cloak=10686,
amulet=26019, ring1=14067, ring2=31753, belt=14069, boots=26022, pet=10802`.

La première pile du witness sans condition descend jusqu'à y=1212,890625,
soit 146,890625 px sous le bord extérieur bas du panneau central (y=1066).
Le clipping est donc réel, sans invoquer Ankarton ni son `OS=505`.
La valeur historique 2572 px n'est utilisée ni comme maximum actuel certifié
ni comme minimum de fenêtre.

Anomalie de données sans effet sur ce corpus : les apparats Stroud 703/732
référencent les mêmes items 11854/13089, dont l'appartenance pointe sur 732.
Aucun palier équipable ; signalé, non modifié, Sync hors scope.

## C. Géométrie et comportements observés

### Chaîne horizontale à 1920 × 1080

```text
1920 - 2 × 400 - 4 × 14 = panneau central extérieur 1064
1064 - 2 × border/edge 1 = parent character-layout 1062
1062 - 2 × inset structurel 14 = 1034 disponibles pour les tracks
198 + 6 × 88 + 198 + 7 × gap8 = 980 utilisés
1034 - 980 = 54 résiduels, justify-content:center -> 27 de chaque côté
carte198 - 2 × border1 - 2 × padding9 = contenu178
```

| Élément | Rect x / y / largeur / hauteur |
| --- | --- |
| Coque centrale | 428 / 14 / 1064 / 1052 |
| Character stage | 429 / 173 / 1062 / 892 |
| Grille des équipements + Bonus | 429 / 173 / 1062 / 568 |
| Pile gauche | x470 / y173 / largeur198 / track hauteur568 |
| Pile droite lorsqu'affichée | x1252 / y173 / largeur198 / track hauteur568 |

Constantes canoniques : latéraux400, panel14, content8, slots88 du contrat
desktop existant. **198/148 sont des bornes legacy D**. 1064, 1062, 568,
27 et les positions sont des conséquences runtime, pas des tokens.

Les piles ne sont pas adjacentes : elles sont séparées par les six colonnes
d'équipement. Distance entre leurs bords intérieurs : `6 × 88 + 7 × 8 = 584`.
Le « gap8 entre stacks » historique désigne en réalité les gaps de la grille
et les gaps entre cartes **dans** une pile, pas un vide de 8 entre les piles.
`--build-slot-gap` dérive déjà de `--dc-space-content`.

Les cartes remplissent leur track, sans width/min/max locale indépendante ;
`min-width:0` permet de contraindre le texte. Leur largeur ne dépend pas de
leur max-content. Aucun estimateur JS de largeur.

### Anatomie d'une carte

| Zone / propriété | Source et valeur actuelle | Classification après passe |
| --- | --- | --- |
| Radius extérieur | `var(--dc-radius-action)` = 14 | A, raccordement corrigé |
| Bord, fond, ombre, rayon matériel | `DcColoredFrost`, profil `set-dominant`, niveau `asserted`, rayon `action` | A ; D1 fermé et validé humainement |
| Padding carte | 9 px | D3 ; pas une source canonique reconnue |
| Gap entre header/pièces/effets | 7 px | D3 |
| Header | `minmax(0,1fr) auto`, align-start, gap7 | Structure métier B ; spacing D3 |
| Titre / compteur | Titre `--dc-type-label` + principal ; compteur `--dc-type-content` + secondaire + tabulaire/nowrap | D2 câblé ; géométrie header D3/D4 |
| Titre | Wrap normal, sans nombre de lignes imposé | B existant ; largeur finale D4 |
| Pièces | Quatre colonnes égales dérivées, carrés de 41,5 à carte198 | B existant, famille visuelle D3 |
| Pièce interne | Padding3, border1, radius8, fond local | C/D3 ; ne pas assimiler au slot équipement88 |
| Grille pièces | Gap4 horizontal/vertical | D3, pas automatiquement dense-inline |
| Séparation effets | Border-top1 + padding-top6 | C/D3 |
| Ligne d'effet | `16px 27px minmax(0,1fr)` ; icône/valeur/libellé | Première sous-décision D3 validée humainement ; capacité locale mesurée, autres relations ouvertes |
| Deux micro-gaps inline | `var(--dc-dense-inline-gap)` = 4 | A, raccordement corrigé |
| Rythme vertical effets | Gap4 local | D3 ; ne pas emprunter le token vertical dense-stat-readout |
| Texte effet | Valeur et libellé `--dc-type-content` ; valeur principale, libellé secondaire | D2 câblé ; rythme/géométrie D3 |
| Icône | 16×16 ; fallback point11 avec marge gauche2 | Famille icônes hors scope ; relation locale D3 |
| Valeurs | Format fr-FR sans `+` positif, minus ASCII négatif préservé ; `% ` porte le libellé selon `effectUsesPercent()` existant ; valeur tabulaire alignée à droite dans la capacité locale 27 px | Première sous-décision D3 validée humainement ; largeur/wrap globaux D4 |
| Libellé effet | Résiduel, nowrap, ellipsis | B existant ; lecture acceptable D4 |
| Positif / négatif | principal `--dc-gray-245-005` / Negative `--dc-data-state-negative` | D2 câblé ; contribution négative explicitement une donnée Negative |

Le header courant réserve 24,109375 px au compteur et 146,890625 px au titre.
La grille de huit pièces mesure `2 × 41,5 + 4 = 87` px.
Le bloc de 22 effets mesure
`22 × 16,5 + 21 × 4 + padding6 + border1 = 454` px.
Ankarton : `border2 + padding18 + header13,796875 + gaps14 + pièces87 +
effets454 = 588,796875` px. La valeur historique ~577,8 n'est donc pas reprise
comme mesure actuelle à 198 px.

### Hauteur et overflow

- La grille fait `6 × 88 + 5 × 8 = 568` px ; les piles occupent ses six rangées
  et commencent en haut. Les cartes ont une hauteur intrinsèque, sans budget
  tronquant leur contenu.
- Le stage dispose de 892 px, divisés actuellement en track844 + footer34 +
  inset bas14. Le footer et le personnage restent des voisins, pas une réserve
  illimitée pour les cartes.
- `overflow:visible` sur stage, grille et piles ; **`overflow:hidden` sur
  `.build-panel`**. Aucun scroll Bonus Pano, aucun scroll central compensateur
  à la taille canonique.
- Ankarton dépasse sa pile de **20,796875 px**, sans dépasser le panneau central.
  Les grandes combinaisons dépassent aussi le panneau et deviennent partiellement
  inaccessibles. Les gaps séparent les cartes d'une même pile ; pas de collision
  carte/carte mesurée, mais un débordement vers les zones inférieures.
- Aucun overflow, masquage, scroll, hauteur native ou largeur forcée ajouté.

### Répartition 1 à 5 cartes

Witness progressif de cinq panoplies sans conditions, même géométrie198.
Hauteurs utiles des piles = somme des cartes + gaps8 entre cartes.

| Cartes | IDs gauche / droite | Hauteur gauche / droite |
| ---: | --- | ---: |
| 1 | 3 / — | 178,796875 / 0 |
| 2 | 1 / 3 | 199,296875 / 178,796875 |
| 3 | 1,3 / 4 | 386,09375 / 199,296875 |
| 4 | 2,3 / 1,4 | 399,890625 / 406,59375 |
| 5 | 2,3,151 / 1,4 | 566,1875 / 406,59375 |

L'algorithme existant reste : cartes les plus hautes d'abord, pile actuellement
la plus courte, égalité à gauche, tri stable. Il utilise désormais les mesures
réelles. **Ce n'est pas un optimiseur global de hauteur.** Sur le témoin cinq
cartes, l'ancien estimateur produisait 420,390625 / 552,390625 px : le maximum
mesuré devient donc légèrement plus grand, malgré un calcul physiquement exact.
La correction ne prétend pas résoudre ni optimiser systématiquement l'overflow.

### Responsive existant, non canonisé

| Viewport | Parent intérieur central | Largeur carte | Ankarton | Observation |
| ---: | ---: | ---: | ---: | --- |
| 1920 | 1062 | 198 | 588,796875 | Aucun libellé tronqué dans le corpus mesuré |
| 1800 | 942 | 165 | 572,296875 | Pièces plus petites, premiers libellés tronqués |
| 1766 | 908 | 148 | 577,59375 | Titre wrap davantage, nombreuses ellipses |
| 1450 | 592 | 148 | 577,59375 | Grille minimale déborde horizontalement le parent |
| 1280 | 572 | 74 | 540,59375 | Override legacy ; carte gauche x269 hors panneau central x348 |

Le breakpoint 1450 agit sur la zone classe/centre ; **le 74 px est introduit
à 1280**, pas à 1450. À 1280, le shell passe à 320/574/330, contradictoire avec
les latéraux400 du contrat desktop. Les branches1180 (hauteur/overflow document)
et820 (empilement mobile) restent legacy hors scope. Les règles1040 du catalogue
et780/720 des dialogues ne sont pas une solution Bonus Pano. Rien supprimé.

### Interactions

- Carte entière : bouton sémantique, focusable ; clic et Entrée ouvrent le
  panneau Panoplie. Espace ouvre désormais la même action au relâchement,
  sans scroller la page ; aucune nouvelle action produit.
- La carte n'est pas un toggle ; aucun selected/disabled/context-menu autonome
  identifié. Pas de recette hover/pressed propre fermée ; focus navigateur
  existant, apparence canonique à décider avec la surface.
- Pièces : état équipé vs non équipé (filtre gris .82, brightness .58, opacity
  .48 ; équipées sans filtre, opacity1 ; transition160ms). Pas de bouton
  indépendant d'équipement à l'intérieur de la carte.
- Survol de pièce : aperçu item historique après180ms, largeur320 ; apparition
  et fermeture mesurées. Chantier tooltip/item-card universel différé.
- Clic, Entrée et Espace : vrai dialogue Bouftou ouvert et refermé en runtime.
- Focus conservé par ID lors du changement de pile causé par le resize,
  sans vol de focus ni scroll. Défaut de perte de focus reproduit avant garde.
- Drag natif non lancé : le filtre existant `[role="button"]` protège la carte
  et ses descendants via `closest`. Le système drag/click-outside est inchangé.

## D. Décisions humaines restantes

Les propriétés C sont des dettes avérées ; leur solution est D quand plusieurs
recettes canoniques produisent des rendus différents. Aucun token local inventé.

### D1 — Surface colorée et états visuels de la carte — FERMÉE

**Décision humaine appliquée :** les cartes utilisent `DcColoredFrost` avec
`profile="set-dominant"`, niveau `asserted` et rayon `action`. La couleur
d'association est résolue depuis les vraies pièces par l'adaptateur Liquid,
puis fournie au profil générique. Le Frost coloré homogène, son rim,
l'intensité et son contraste ont été validés dans Tauri; l'ancien spot radial
local n'est pas conservé. Ce n'est pas une matière BuildPlanner distincte :
coque, rayon, arête et états restent ceux de Frost coloré.

Dark/light, pressed, Danger, Focus et hover suivent les états `DcColoredFrost`
déjà contractuels. Les réglages pressed ne sont pas rouverts.

**Frontière historique D1 :** D1 a fermé seulement la surface et les états;
les décisions D2 à D5 ont été traitées dans des passes ultérieures. Bonus Pano
reste non promu.

**Application produit :** les deux occurrences de `set-bonus-card` consomment
désormais `DcColoredFrost` en profil `set-dominant`, niveau `asserted`. La
dominante reste calculée par `BuildPlannerLiquidAdapter` depuis les pièces
réelles puis résolue par `--bp-accent-color`. L'ancien fond, liseré, ombre et
rayon matériels locaux ont été retirés ; les règles de layout restent hors D1.

### D2 — Hiérarchie typographique et sens des couleurs de valeur — FERMÉE

**Décision humaine appliquée :** titre `--dc-type-label` et pigment principal ;
compteur `--dc-type-content`, pigment secondaire et chiffres tabulaires ;
valeur d'effet `--dc-type-content`/principal, valeur négative
`--dc-data-state-negative`, libellé `--dc-type-content`/secondaire. Le vert
local positif et Danger négatif sont retirés. `Buff` ne décrit pas un bonus
positif de panoplie ; une contribution négative est explicitement la donnée
Negative validée pour ce contexte.

**Format métier maintenu :** le formatter `fr-FR` affiche les positifs sans
`+`, conserve le signe moins des négatifs et ajoute `%` uniquement aux
caractéristiques exprimées en pourcentage.

**Frontière :** aucune track, largeur, wrap, padding, gap, séparateur, carte de
pièce ou stratégie d'overflow n'est modifié. Ces sujets restent D3–D5.

**Validation humaine :** les vraies cartes de Sram Terre ont été validées dans
Tauri (titre, compteur, valeurs, libellés et pourcentages). Une vraie
panoplie à malus a ensuite confirmé le pigment Negative. Le seul problème
restant concernait l'alignement spatial du signe moins, donc D3 — pas D2.

### D3 — Groupement intérieur et grille des pièces — ACTIF

**Première sous-décision D3 validée humainement dans Tauri :** chaque ligne d'effet est
`icône → valeur → libellé`. L'icône occupe sa piste 16 px, la valeur sa piste
locale 27 px et s'aligne à droite; les deux relations consomment
`--dc-dense-inline-gap`. Pour les caractéristiques déjà reconnues par
`effectUsesPercent()`, `% ` est déplacé au début du libellé, sans modifier ce
mapping. Le signe moins ASCII (`-`, U+002D) reste dans la valeur : aucune
colonne, marge ou pseudo-caractère fantôme n'est réservé aux positifs.
Le mapping actuel n'inclut pas `damagePercent` : `Puissance` reste donc sans
préfixe `%` dans ce prototype. Étendre cette sémantique serait une décision
métier distincte, hors de cette passe.

**Réconciliation Puissance :** le palier 6 de la Panoplie Champêtre porte
`characteristic: 25`, `effectId: 138`, `from: 30`, `to: 0`. La caractéristique
consommée est `damagePercent` / `Puissance`; la définition d'effet générée
porte `is_in_percent: false`. `effectUsesPercent()` n'a jamais inclus
`damagePercent` dans l'historique Git disponible : le DOM réel est donc
`30 Puissance`. L'ancienne affirmation `30% Puissance` provenait d'un rapport
erroné, non d'un ancien formatter, d'une transformation Sync ou d'une donnée
différente.

**Capacité du prototype :** le corpus actuel (SHA catalogue inchangé
ci-dessus) contient 7 992 lignes d'effets atteignables. Après retrait de `%`
des fragments numériques, son maximum reste une valeur non-% `2 000`/`2 500`
(**26,875 px**) ; le malus `-60` conserve le caractère ASCII U+002D. Retirer
`%` ne peut pas élargir les 1 080 autres fragments. La plus large chaîne
numérique du corpus reste donc **26,875 px**. Elle reste dans la capacité documentée de
36 px issue de `99 999` = 35,921875 px et `-9 999` = 33,75 px en Roboto
12/700 tabulaire. Cette capacité commune reste correcte pour
`dense-stat-readout`, mais Bonus Pano emploie son enveloppe propre :
`ceil(26,875) = 27 px`. La sémantique est la même pour le micro-gap
icône → valeur → libellé, pas pour la capacité numérique : seul
`--dc-dense-inline-gap` est donc partagé.

**Reste ouvert :** padding9, gaps7, padding séparateur6, pièces
padding3/radius8, gap4 de grille et vertical d'effets : aucun contrat exact ni
décision D3 n'est encore établi pour ces relations.

- Option liste fonctionnelle compacte : inset/gaps fonctionnels8 selon les
  relations validées, grille des pièces dérivée. Apparence plus régulière,
  dimensions différentes ; effet total sur la hauteur à calculer après typo.
- Option sous-zones structurelles distinctes : réserves14 entre vraies
  compositions ; séparation plus forte, carte plus haute et éventuellement
  plus large. Accroît le besoin d'overflow, pas une autorisation de min-height.
- Les carrés de pièces peuvent rester dérivés de quatre colonnes, ou converger
  vers une variante item déjà pertinente après décision ; ni slot88 ni carte
  Conditions116 imposés par analogie numérique.

**Recommandation non appliquée :** garder une seule carte compacte, choisir les
relations fonctionnelles réelles avant de substituer8/14 ; ne pas créer de
token7/9/17 pour légaliser les nombres historiques. Le besoin de minimum dépend
des pièces, textes et insets effectivement retenus.

### D4 — Largeur et lecture des textes

**Problème :** `minmax(148px,198px)` borne les tracks indépendamment du contenu.
Le DS ne choisit pas la largeur de cette composition. 148 entraîne des ellipses
réelles, 198 laisse parfois du vide ; aucun des deux ne devient un token.

- Tracks égales dérivées, bornées fonctionnellement : symétrie autour du
  personnage, variation avec le centre ; titres wrappés, seuil de lisibilité
  calculé après D2/D3. Une borne incompressible se répercute alors sur CENTER_MIN.
- Largeur intrinsèque bornée : moins de vide pour petites cartes, largeurs ou
  piles potentiellement asymétriques ; hauteur variable, calcul central plus
  complexe et décision d'alignement requise.
- Largeur commune issue du corpus : déterministe pour un corpus/police donnés,
  plus stable ; peut réserver trop de place et augmente directement le minimum
  central. Le catalogue doit être défini, pas confondu avec tout Dofus brut.
- Ellipsis conservée versus wrap des effets : compact mais contenu abrégé,
  versus texte complet avec augmentation de hauteur. Le titre wrap déjà.

**Recommandation non appliquée :** commencer par les tracks symétriques
résiduelles déjà présentes, puis dériver une borne de lecture de la typo et
des insets choisis. 168 est seulement une borne conditionnelle de l'ancien
texte complet ; 291 seulement la largeur sans wrap du titre extrême.

### D5 — Surplus vertical / accès à tout le contenu

**Problème :** piles intrinsèques débordantes dans une coque qui coupe le
surplus ; le calcul de répartition ne peut pas rendre toute combinaison visible.
Le DS définit l'apparence de `DcScrollArea`, pas quel espace produit doit scroller.

- Scroll local des piles : personnage/slots fixes, accès complet ; rail et
  espace utile à définir dans un hôte conforme, hauteur bornée au stage utile.
  Évite de dériver un min-height natif d'un corpus extrême.
- Scroll central commun : relation spatiale globale conservée, mais déplacement
  du personnage et/ou des équipements ; impact plus large sur la composition
  centrale et la hauteur fonctionnelle.
- Tout visible par croissance/recomposition : pas de rail, mais scènes très
  hautes ou nouvelle répartition ; incompatible avec un simple minimum natif
  raisonnable dans les witnesses observés. Nouvelle DA nécessaire.

**Recommandation non appliquée :** étudier en premier un viewport local de
Bonus Pano conservant le personnage, sans décider maintenant gap8/gap14 ni
hauteur. La règle des deux piles n'est pas redessinée dans cette passe.

## E. Corrections déterministes appliquées

| Avant | Après | Justification / fichier |
| --- | --- | --- |
| Radius carte `--radius-md` | `--dc-radius-action` | Même14, source canonique Frost ; `src/style.css` |
| Deux gaps inline d'effet `4px` | `--dc-dense-inline-gap` | Même microrelation dense icône/valeur/libellé ; CSS |
| Inset horizontal `--scroll-edge`, bas `--space-14` | `--dc-space-panel` | Même14, rôle structurel démontré, pas un rail ; CSS |
| Estimation `86 + pièces×10 + effets×21` et gap JS8 | Hauteur DOM + rowGap CSS résolu | Dépend réellement de la largeur, du wrap, des rangées de pièces et des fontes ; `App.vue` + helper local |
| Focus perdu lorsqu'une carte change de v-for/pile | Restauration par ID si et seulement si le focus a été perdu | Préserve le bouton existant ; aucun vol de focus/scroll ; `App.vue` |
| Bouton clavier Entrée seulement | Espace également, activation au relâchement | Complète le rôle bouton sans nouvelle action ; deux occurrences `App.vue` |
| Trois recettes `.set-bonus-card.set-accent` entièrement écrasées | Retirées | Spécificité finale démontrée, A/B styles calculés identiques en sombre/clair ; CSS |
| Gap pièces dupliqué et tabular locaux redondants | Retirés | Gap commun déjà actif ; tabular imposé par thème partagé ; CSS |
| Effet `valeur → icône → libellé`, capacité Bonus Pano27 / icône16 / libellé résiduel | `icône → valeur → libellé`, capacité Bonus Pano27 / icône16 / libellé résiduel ; `% ` dans le libellé selon le mapping existant | Première sous-décision D3 validée humainement ; micro-gap commun, capacité dérivée du corpus sans réserve de signe ; `App.vue`, `src/style.css` |

La source canonique du gap entre cartes reste CSS. La mesure post-render monte
toutes les cartes avant de les répartir, sans hauteur de secours inventée.
`ResizeObserver` suit layout et cartes ; callbacks coalescés, comparaison avant
mise à jour, nettoyage à l'unmount et réobservation après reparenting.
Le helper valide ses entrées et conserve chaque carte/objet/effet ; aucun budget
de hauteur, aucune limite arbitraire de contenu.

Différence assumée et explicitée : l'ordre/affectation résultant peut changer
parce que les hauteurs réelles remplacent une estimation fausse. Le nombre de
piles, la règle de tri/placement, leurs tracks et leur overflow ne changent pas.
Les dimensions des cartes (largeur/hauteur) et leurs contenus sont conservés
avant/après pour les19 witnesses communs ; leurs positions changent avec la
répartition. Deux witnesses de somme de hauteur ont été ajoutés.

## F. Legacy conservé et frontières

- **D5 :** fermé après validation humaine Tauri; voir la section dédiée à la
  fin de ce document. D3.7b — géométrie coque→représentation — reste fermé par
  D4.
- **C hors scope :** responsive global, notamment74 et latéraux320/330 à1280.
- **Familles différées :** icônes, aperçu d'item/tooltip riche, item-card
  universelle, renderer3D. Leurs interfaces sont inventoriées, pas redessinées.
- **Couplage local conservé :** palette d'association et emitters passent encore
  par les marqueurs historiques du DOM ; une migration de primitive doit
  préserver cette interface explicitement. Aucun changement du shader/Liquid.
- Aucune nouvelle constante de spacing, couleur, largeur, hauteur ou breakpoint.
- Aucun changement des sept Frost, Conditions, contrôle de fenêtre, source de
  données, dépendance UI ou roadmap Sync.

## G. Validation finale

| Vérification | Résultat |
| --- | --- |
| `npx tsx --test tests/set-bonus-layout.test.ts` | **27/27**, sans échec/skip ; inclut le garde-fou du prototype D3 icône→valeur→libellé et `% ` porté par le libellé |
| `npm test` | **157/157**, sans échec/skip |
| `node_modules/.bin/vue-tsc -b` | OK |
| `npm run build` | OK, Vite5.4.21,112 modules,19,52s |
| `npm run ui:validate` | 0 strict,703 legacy,17 dynamic unresolved |
| `npm run ui:validate:strict` | OK ; mêmes compteurs |
| COVERED violations / fingerprints / stale | 0 / 0 / 0 |
| `npm run ui:boundaries` | OK, consommation via exports publics externes |
| `git diff --check` | OK ; avertissements LF/CRLF uniquement |
| Runtime | 21 witnesses réels, vide/partiel,1→5 cartes,22 effets,largeurs/resize,clavier/preview/focus vérifiés |
| A/B CSS retirée | Propriétés calculées de5 cartes identiques, sombre et clair |
| Derniers raccordements panel14 | Rects inchangés à1920 et1766 ; aucune erreur Vite affichée |

Legacy **726 → 718 (-8)** durant la passe initiale : trois bordures, deux
fonds, deux ombres et un rayon non canonique retirés des findings. Le relevé
actuel est **703 legacy**, 0 strict et 17 dynamic unresolved. Aucune
rebaseline/fingerprint.
Warnings build préexistants : imports Tauri statiques/dynamiques et gros chunks.

Les tests comprennent les témoins de répartition et les garde-fous de source,
dont celui de D3 :
tokens, vraie mesure, bootstrap sans perte, lifecycle/ResizeObserver, clavier,
exclusion drag et focus. Ils ne sanctuarisent pas148/198/74 ni la recette legacy.
Les essais frontend isolés ne valent pas une certification du drag Windows ou
de l'optique Ganesh/Tauri. La première sous-décision D3 a toutefois été validée
perceptuellement dans la vraie fenêtre Tauri; D3 global reste ouvert.

### Pièces de mesure locales

Dossier : `D:\Temp\BuildPlanner-bonus-pano-2026-08-30\`.
`runtime-before.json`, `runtime-after.json`, `runtime-final.json`,
`corpus-dom-198.json`, `corpus-dom-viewport-*.json`, `resize-measures.json`,
`runtime-1280.json`, `counts-and-focus.json`, `dead-css-proof.json`,
`interactions.json`, logs `baseline-*` / `final-*`,
`final-validation-summary.md`.

Corpus reproductible : `D:\Temp\bonus-pano-corpus-20260830.mts` / `.json` ;
optimisation sur hauteurs mesurées :
`D:\Temp\bonus-pano-measured-height-20260830.mts` / `.json`.
L'instrumentation est temporaire, hors sources produit. Les mesures ne sont pas
des baselines visuelles à promouvoir. Les IDs utiles et formules sont aussi
conservés dans ce rapport pour ne pas dépendre uniquement de fichiers Temp.

## H. Statut

**NON PROMUE — DÉCISIONS HUMAINES RESTANTES.**

Choix minimaux : surface d'association et états ; typo/sémantique des valeurs ;
composition interne ; largeur/wrap ; overflow. Aucun registry changé.

## I. Contraintes pour la suite, sans chantier minima

La largeur centrale dépend des six slots88, des gaps8, des insets14 et de deux
tracks Bonus dont la borne fonctionnelle reste à fixer. La hauteur dépend
fortement du nombre d'effets, des pièces et du wrap, pas seulement d'Ankarton.
Le witness historique CENTER_MIN≈910 / fenêtre1766 ne garantit pas la lecture
complète des libellés actuels. Ni910,168,198,588,8,1039,9 ni2572 ne devient
une constante ou un minimum natif.

**Ne pas commencer les minima de fenêtre.** D'abord décisions D, puis mesures
du contrat retenu et des autres contraintes centrales. `minWidth/minHeight`
Tauri restent inchangés.

## J. Git et intégrité

Fichiers Bonus Pano :

- `src/App.vue`
- `src/style.css`
- `src/compositions/setBonusLayout.ts` (nouveau)
- `tests/set-bonus-layout.test.ts` (nouveau)
- `research/frontend-audit/BONUS_PANO_AUDIT_2026-08-30.md` (ce rapport)

Séparément : `BUILDPLANNER_PRODUCT_ROADMAP.md` reste la modification Sync
préexistante, byte-identique à son état d'entrée de passe.
Aucun staging, commit, push, remplacement de binaire ou modification d'autre
repo/donnée utilisateur. Aucun nettoyage d'archive ou de model-qa.

## K. Migration transverse `dense-stat-line` — 1er septembre

La grammaire validée `icône → valeur → libellé` est désormais portée par la
micro-composition commune `dense-stat-line`. Les lignes Bonus Pano consomment
le profil `dense/capacity-4` : la mesure canonique avec Roboto réellement
chargée et séparateur fr-FR donne `2 500 = 29,030273 px`, donc `30 px`. Le
relevé historique `26,875 → 27 px` ci-dessus reste une trace de l’audit, mais
est invalidé comme capacité par cette mesure canonique. Le micro-gap reste
`--dc-dense-inline-gap`; le pourcentage reste dans le libellé selon le mapping
déjà validé. L’icône commune passe de `16 px` à `18 px` ; la piste `30 px` et
cette icône ont été validées perceptuellement dans Tauri. La clôture D3 ajoute
le rythme vertical partagé et valide D3.7a ; seule D3.7b est transférée à D4.
D4 largeur/wrap est fermé après validation humaine Tauri. D5 est fermé dans la
section dédiée ci-dessous. Bonus Pano demeure non promu et non COVERED.

## L. D3 — décisions appliquées et audit ciblé du 1er septembre

### Décisions appliquées

| Point | Avant | Après | Source |
| --- | --- | --- | --- |
| D3.2 header | `gap: 7px`, alignement haut | baseline structurelle, gap `8 px` | `--dc-space-content` + baseline CSS Grid |
| D3.3 contenu carte | padding `9 px` | padding `8 px` | `--dc-space-content` |
| D3.4 groupements carte | gap `7 px` | gap `8 px` | `--dc-space-content` |
| D3.6 grille pièces | 4 colonnes, gap `4 px` | 4 colonnes, gap `8 px` | `--dc-space-content` |
| D3.8 pièces → effets | bord local et padding haut `6 px` | aucun séparateur ; group gap `8 px` seul | relation fonctionnelle de carte |

Le `4 px` de la liste d'effets relève du rythme vertical de lignes
`dense-stat-line` répétées ; son câblage commun est clôturé en D3.5 ci-dessous.

### D3.5 — ownership du row-gap

Les trois occurrences ont le même rôle précis : le rythme vertical entre
lignes `dense-stat-line` répétées, sans rapport avec le micro-gap inline ni
avec la séparation fonctionnelle des groupes.

| Occurrence | Source actuelle | Rôle |
| --- | --- | --- |
| `dense-stat-readout` | `--dc-dense-stat-row-gap: 4px` du package UI | lignes d'une colonne de relevé dense |
| Forgemagie globale | `row-gap: var(--dc-dense-stat-row-gap)` | lignes `dense-stat-line` de la liste FM |
| Bonus Pano | `gap: var(--dc-dense-stat-row-gap)` | lignes `dense-stat-line` de la liste d'effets |

Le nom recommandé reste `--dc-dense-stat-row-gap` : il décrit une
micro-géométrie dense de ligne, sans la limiter au wrapper
`dense-stat-readout`. Il ne devient pas un spacing global et ne couvre ni
Allocation, ni Tags, ni `--dc-dense-inline-gap`.

La fondation a été promue dans DofusCompanionUI, puis BuildPlanner a été repinné
sur `d3be9e161d4c5f22977849fedf1f48e695b422f1`. Les consommateurs FM et Bonus
Pano consomment désormais cette source sans étendre son rôle à Allocation,
Tags ou au micro-gap inline.

### D3.7 — mini-cases, mesures et résultat

| Surface | Taille extérieure | Inset image | Taille utile | Source / statut |
| --- | ---: | ---: | ---: | --- |
| Slot principal | `88 px` | `6 px` coque, puis `6 px` du wrapper image | `64 px` image dans la chaîne actuelle | slot d'équipement `DcColoredFrost`, composition distincte |
| Mini-case Bonus Pano avant D3.6 à carte 198 | `41.5 px` | `3 px` | `35.5 px` | CSS local legacy |
| Mini-case Bonus Pano après D3.6 à carte 198 | `39 px` | `3 px` | `33 px` | CSS local legacy ; quatre colonnes, gap8 |
| Preview build sauvegardé | `40 px` | `3 px` | `34 px` | miniature proportionnelle legacy documentée |

La relation `88 / 6` et `40 / 3` ne suffit pas à dériver le `3 px` Bonus
Pano : les tailles, les chaînes de wrappers et les rôles diffèrent. Le
padding3 Bonus Pano est classé **C — invariant local legacy non justifié**,
pas `--dc-space-compact-inset`, dont l'ownership reste le Rack compact.

Le rayon compact `10 px` est désormais porté par `DcColoredFrost` : une seule
arête matérielle et une matière neutre non équipée. La validation humaine D3.7a
retient pour une pièce équipée le profil `set-dominant`, le niveau `asserted`
et l'émetteur canonique ; elle ne retient aucune recette locale de fond, bord
ou émission.

`stacked` n'est pas applicable : il appartient aujourd'hui à `DcCompactControl`
dans un Rack et ne décrit pas une mini-case d'item. La mini-case ne doit pas
hériter de cette profondeur par proximité visuelle.

**Statut après clôture D3 :** D3.2, D3.3, D3.4, D3.5, D3.6, D3.7a et D3.8 sont
appliqués et validés. D3.7b est transféré à D4 largeur/wrap; D5 est fermé dans
la section dédiée ci-dessous. Bonus Pano demeure non promu et non COVERED.

### D3.7a — coque / matière / états — VALIDÉE HUMAINEMENT, RECETTE TRANSITOIRE

Chaque mini-pièce utilise `DcColoredFrost` avec `radius="compact"` : la
primitive possède l'unique bord, le fond Frost et le rayon compact. La
validation humaine D3.7a retient le profil `set-dominant`, `asserted` et
l'émetteur canonique pour une pièce équipée. Une pièce non équipée reste
neutre, sans profil ni `accentLevel`, et son shell complet reçoit
`var(--dc-deemphasized-opacity)` ; ce n'est ni l'état sémantique `disabled` ni
un contrat Bonus Pano. Sa recette locale d'atténuation est entièrement
remplacée par D4.

La géométrie de l'image n'est pas décidée ici : pour une image disponible,
elle reste en parité `shell - 8 px` via le mécanisme D3.7 existant. Le fallback
texte conserve son padding et ne consomme pas cette règle d'image. **D3.7b —
taille coque → représentation : différée à D4**, après décision largeur/wrap.

**D3.5 :** le row-gap dense de `4 px` est fourni par
`--dc-dense-stat-row-gap` et consommé par les listes répétées Bonus Pano et FM.

### D4 — largeur, mini-cases et atténuation — FERMÉ APRÈS VALIDATION HUMAINE TAURI

La piste latérale Bonus Pano est désormais une largeur locale dérivée, non une
borne `minmax` : `4 × 40 px` de mini-cases, `3 × 8 px` de gaps contenu,
`2 × 8 px` d'insets de carte et `2 × 1 px` de bord matériel donnent une carte
de `202 px` avec les valeurs actuelles. Les sources locales uniques sont
`--bp-set-bonus-mini-slot-size: 40px` et
`--bp-set-bonus-item-image-size: 32px`; elles appartiennent à la composition
BuildPlanner, sans promotion en token UI. La grille a quatre colonnes, donc le
maximum courant de huit pièces occupe au plus deux rangées. La hauteur de carte
reste entièrement intrinsèque et le titre conserve son wrap naturel.

Une mini-pièce non équipée consomme `DcColoredFrost` `set-dominant` /
`tinted`. Son fond et son rim restent non filtrés; seul son `img` réel applique
`filter: grayscale(var(--dc-deemphasized-grayscale))`. Elle n'est ni disabled
ni opacity/brightness-traitée. Une pièce équipée reste `set-dominant` /
`asserted`, sans grayscale : rim accentué et émission canoniques, image couleur
normale. Cette consommation explicite utilise la fondation physique UI; elle ne
modifie pas `DcColoredFrost` et ne fait pas du grayscale un état de la primitive.

Le fallback texte sans image conserve son `padding: 3px`. La décision humaine
de certification du 5 septembre le classe **B — LOCAL JUSTIFIÉ**, filet défensif
exceptionnel non bloquant, pas token commun ni état produit à embellir. Son
rendu est conservé. L'ancienne classification C/dette transversale de ce
fallback est obsolète; aucun chantier assets/Sync n'est ouvert par ce constat.

**Statut :** conformité mécanique et validation perceptuelle Tauri acquises.
D4 est fermé. Les deux findings legacy D4,
`--bp-set-bonus-mini-slot-size: 40px` et
`--bp-set-bonus-item-image-size: 32px`, sont des dimensions applicatives
locales justifiées : aucune promotion DS, baseline, fingerprint ou allowlist.
La largeur `202 px` reste une conséquence de la formule, jamais une constante
autorisatrice. Aucun responsive ou minimum de fenêtre n'est décidé ici. Bonus
Pano demeure non promu/non COVERED. D5 accès vertical / overflow est documenté
dans la section dédiée ci-dessous.

### D5 — accès vertical / overflow — FERMÉ APRÈS VALIDATION HUMAINE TAURI

Chaque pile latérale est accueillie par son viewport local et indépendant.
Depuis la migration stable, les deux instances de `DcScrollArea` consomment
`visual-cue="edge-fade"` : profondeur canonique32, fade linéaire spatial,
aucun rail, blur ni fragment expérimental. L'API précédente Edge Blur
32/4/12 n'est plus consommée. Le test humain a validé le débordement simultané
des deux piles dans Tauri, sans déplacement du personnage, des slots ou Dofus.

Le wrapper d'image ne porte plus de marqueur expérimental; il conserve
uniquement sa piste géométrique32. L'image non équipée garde son grayscale D4,
sans filtrer le fond ou le rim `tinted` de `DcColoredFrost`. En absence
d'overflow le masque est neutre; aux extrémités seul le contenu hors bande
disponible s'estompe, sans flou.

La géométrie conserve les colonnes D4. Les hosts gauche et droit occupent les
colonnes une et huit de `character-layout`; le layout s'étend sur la première
ligne jusqu'au footer afin que les deux viewports atteignent toute la hauteur
utile du stage. Le stage ne porte qu'une colonne explicite : le layout et le
footer y sont explicitement placés, ce qui évite toute piste implicite et tout
décalage horizontal. L'inset bas structurel n'est pas perdu : le stage reste
pleinement disponible pour les hosts et le footer porte sa marge basse de
`var(--dc-space-panel)`. Aucun hardcode de hauteur, aucune barre de défilement
natif visible et aucune compensation locale de scrollbar ne sont introduits.

| Élément D5 | Classification | Statut factuel |
| --- | --- | --- |
| `--dc-space-panel` pour l'inset bas du footer | A — canonique | Fondation structurelle stable consommée telle quelle; D5 ne lui attribue aucune nouvelle valeur ni sémantique. |
| Deux hosts et deux scrolls indépendants gauche/droite | B — local justifié | Géométrie et besoin d'accès propres à la composition Bonus Pano, validés humainement. |
| Placement des hosts sur les grid lines BuildPlanner et hauteur utile complète | B — local justifié | Construction structurelle locale; l'inset bas est porté par le footer sans hardcode de hauteur. |
| Deux `DcScrollArea` edge-fade verticaux | A — canonique | API stable UI `95a886858181bd511513a1b61be49a4ba33e401b`, sans inset de rail. |
| `--dc-scroll-edge-fade-depth`32 | A — canonique | Source du contrat edge-fade stable, sans profondeur locale, blur ou fragment. |
| Wrapper image32 conservé | B — local justifié | Piste D4 et cible image seule pour le grayscale; plus aucun rôle de blur. |
| Fallback texte sans asset et `padding: 3px` | B — local justifié | Filet défensif exceptionnel autorisé humainement, non bloquant et non canonisé. |
| Décision humaine D5 restante | D — décision humaine requise | **Aucun élément restant** : toutes les décisions produit/DA D5 ont été validées dans Tauri. |

**Statut final :** D1 à D5 sont fermés comme décisions produit locales,
validées dans Tauri. Bonus Pano reste **NON PROMOTED / NON COVERED** : aucun
registre Bonus Pano, token local promu, baseline ni certification de composition
n'est ajouté. Le refus actuel est dû aux **deux C résiduels détaillés dans la
gate**, pas au scroll stable ni au fallback texte3. L'ancienne API Edge Blur
demeure EXPERIMENTAL / DEPRECATION CANDIDATE dans le package, avec **zéro
consommateur runtime BuildPlanner**. Le rail reste le défaut de `DcScrollArea`;
le choix edge-fade est explicite pour ces occurrences.
