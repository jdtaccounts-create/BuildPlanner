# Briefing Codex — moteur Liquid Glass web pour les apps Dofus

> **Date de recherche : 9 août 2026**
>
> **Projet-laboratoire audité :** `dofus-liquid-lab`
>
> **Objectif :** obtenir sur le Web / Electron un matériau visuellement et comportementalement beaucoup plus proche du **Liquid Glass d’Apple**, et non un simple effet de glassmorphism.
>
> Ce document est volontairement très détaillé. Il doit servir de **source de vérité technique** pour Codex afin d’éviter de consommer du quota à refaire les mêmes recherches ou à empiler des tweaks CSS sans direction.

---

# 0. Décision en une phrase

La bonne voie n’est **pas** de continuer à peaufiner `backdrop-filter`, les bordures blanches, les gradients et les ombres.

La bonne voie est de construire un **compositeur Liquid Glass partagé en WebGL2**, alimenté par une représentation du contenu situé derrière les contrôles, avec :

1. formes décrites en **SDF** ;
2. normales calculées depuis la géométrie ;
3. **réfraction/lensing** dépendante de la forme ;
4. blur multipass ;
5. dispersion chromatique très légère ;
6. Fresnel ;
7. glare/highlights dépendants de la géométrie ;
8. ombres et contraste **adaptatifs au contenu sous-jacent** ;
9. épaisseur matérielle dépendante de la taille et de l’état ;
10. interaction spring / illumination / déformation ;
11. fusion et morphing entre formes proches ;
12. variantes **Regular** et **Clear** ;
13. fallback et adaptations d’accessibilité.

Le prototype actuel est une bonne base de **laboratoire**, mais son moteur visuel principal devra être remplacé ou fortement forké.

---

# 1. Important : distinguer trois niveaux de certitude

Dans ce briefing :

### `APPLE — CONFIRMÉ`

Comportement explicitement décrit par Apple dans ses ressources officielles Liquid Glass / WWDC25 / HIG.

### `OBSERVÉ — CODE EXISTANT`

Comportement constaté directement dans :

- le prototype `dofus-liquid-lab` fourni ;
- `vendor/liquidGL-2.0.1.js` ;
- les dépôts open source étudiés.

### `RECOMMANDATION — NOTRE MOTEUR`

Architecture, équations ou heuristiques proposées pour reproduire le comportement sur le Web.

Ces recommandations sont conçues pour produire un résultat perceptuellement proche, mais **Apple ne publie pas son shader/compositeur interne complet**. Il ne faut donc jamais présenter nos équations comme étant « l’algorithme d’Apple ».

---

# 2. Résumé de ce qu’Apple appelle réellement Liquid Glass

## 2.1 `APPLE — CONFIRMÉ` : le cœur visuel est le lensing

Apple décrit Liquid Glass comme un **méta-matériau numérique** qui déforme et concentre la lumière en temps réel.

Sa signature principale est le **lensing** :

- la lumière / le contenu situé derrière est déformé ;
- la déformation donne une lecture intuitive de la forme du matériau ;
- l’interface reste extrêmement transparente sans perdre complètement sa silhouette.

C’est fondamental.

Un composant qui fait seulement :

```css
background: rgba(...);
backdrop-filter: blur(...);
border: 1px solid rgba(...);
box-shadow: ...;
```

peut être très beau, mais cela reste principalement du **glassmorphism**.

Liquid Glass demande une vraie **déformation spatiale du background**.

---

## 2.2 `APPLE — CONFIRMÉ` : le matériau est visuel ET dynamique

Apple explique que l’apparence et le mouvement ont été conçus ensemble.

Le matériau :

- fléchit lors de l’interaction ;
- semble s’énergiser avec de la lumière ;
- possède une souplesse de type gel ;
- peut apparaître temporairement à l’interaction ;
- change de forme entre différents contextes ;
- peut faire apparaître un menu comme une extension/morph du contrôle source ;
- ne doit pas simplement faire des fades conventionnels.

La partie « Liquid » n’est donc pas facultative.

---

## 2.3 `APPLE — CONFIRMÉ` : le matériau est adaptatif

Apple décrit plusieurs couches qui évoluent continuellement en fonction du contenu situé derrière.

Exemples documentés :

- l’ombre devient plus marquée lorsque du texte passe sous le verre ;
- elle devient plus discrète au-dessus d’un fond clair et uniforme ;
- la teinte et la plage dynamique évoluent pour préserver la lisibilité ;
- les petits éléments Regular peuvent passer d’une apparence claire à sombre ;
- les gros éléments s’adaptent sans effectuer de flip brutal clair/sombre ;
- la lumière colorée du contenu voisin peut contaminer légèrement la surface et l’ombre.

Cela signifie qu’un matériau dont tous les paramètres sont constants :

```text
shadowOpacity = toujours 0.22
tint = toujours blanc 8 %
highlight = toujours le même gradient
```

ne peut pas avoir le comportement complet de Liquid Glass.

---

## 2.4 `APPLE — CONFIRMÉ` : l’épaisseur change avec la taille

Lorsqu’un élément grossit ou se transforme en une surface plus importante, Apple indique que le matériau simule quelque chose de plus épais :

- ombre plus profonde ;
- lensing plus prononcé ;
- réfraction plus forte ;
- diffusion/scattering plus doux.

Il ne faut donc pas créer **un preset unique** de verre et l’appliquer à toutes les surfaces.

---

## 2.5 `APPLE — CONFIRMÉ` : highlights et ombres ne sont pas décoratifs

Apple décrit un environnement lumineux dont les sources produisent des highlights dépendants de la géométrie du matériau.

À l’interaction :

- le matériau s’illumine depuis la zone du toucher ;
- cette énergie lumineuse peut se propager sur la surface ;
- elle peut également toucher des éléments Liquid Glass voisins.

L’ombre, elle, est informée par le contenu qui passe derrière.

Donc :

```css
border: 1px solid white;
```

ou :

```css
background: linear-gradient(...);
```

ne sont pas des substituts suffisants à cette couche.

---

# 3. Règle de design essentielle pour nos apps

## `APPLE — CONFIRMÉ`

Liquid Glass forme un **plan fonctionnel** séparé du contenu.

Apple recommande de l’utiliser principalement pour :

- navigation ;
- contrôles ;
- toolbars ;
- tab bars ;
- sidebars ;
- search ;
- popovers / menus ;
- éléments transitoires interactifs.

Apple déconseille explicitement :

- d’en faire le matériau des surfaces de contenu ordinaires ;
- de mettre du verre partout ;
- de faire du **glass-on-glass**.

---

# 4. Audit du prototype actuel `dofus-liquid-lab`

L’archive contient seulement :

```text
dofus-liquid-lab/
├─ app.js
├─ index.html
├─ styles.css
└─ vendor/
   └─ liquidGL-2.0.1.js
```

C’est une bonne nouvelle : il n’y a presque rien à préserver architecturalement, donc le laboratoire peut être restructuré proprement sans dette importante.

---

# 5. Problème n°1 du prototype : contradiction entre le design annoncé et le code

Dans l’échantillon 02, l’interface indique correctement :

> le verre doit flotter au-dessus d’un contenu visuel et ne pas devenir la surface de toutes les cartes.

Mais `app.js` exécute ensuite :

```js
all('.sample.solid-panel, .sample.wide').forEach((panel) => {
  ...
  panel.classList.add('liquidGL', 'kit-panel');
});
```

Donc les panneaux de contenu deviennent justement des surfaces Liquid Glass.

## À supprimer

Cette conversion automatique doit disparaître.

Le laboratoire doit conserver des surfaces de contenu **opaques / standard**, afin que le verre puisse réellement apparaître comme un plan supérieur.

---

# 6. Problème n°2 : le mauvais snapshot est réfracté

Initialisation actuelle :

```js
liquidGL({
  target: '.liquidGL',
  snapshot: '.board',
  ...
});
```

Or le décor bleu/violet principal est défini sur :

```css
body {
  background:
    radial-gradient(...),
    radial-gradient(...),
    var(--bg);
}
```

et pas sur `.board`.

## Pourquoi c’est important

`liquidGL` rasterise le nœud donné à `snapshot` et ses descendants.

Il ne récupère pas automatiquement les backgrounds des ancêtres extérieurs au nœud rasterisé.

Donc :

```text
body
└─ background bleu/violet   ← hors snapshot
   └─ .board                ← snapshot commence ici
```

Le décor principal qui devrait être déformé par le verre peut être absent de la texture utilisée par le renderer.

---

## Effet aggravant

Pendant la capture, `liquidGL` masque les éléments qui sont eux-mêmes des lenses.

Donc lorsqu’une grande carte est transformée en `.liquidGL` :

1. la carte est masquée pour le snapshot ;
2. le background du `body` n’appartient pas à `.board` ;
3. il peut rester très peu de contenu intéressant derrière la lens.

Résultat possible :

- très peu de vraie réfraction visible ;
- mais les bordures, gradients et ombres donnent malgré tout quelque chose de « joli ».

C’est exactement le genre de situation qui produit :

> « ça ressemble à du verre, mais pas à Liquid Glass ».

---

## Correctif diagnostic immédiat

Pour le laboratoire actuel seulement :

```js
snapshot: 'body'
```

et ne conserver comme lenses que de véritables contrôles flottants.

Ce n’est pas encore l’architecture finale, mais cela permettra de tester correctement le moteur existant.

---

# 7. Problème n°3 : les paramètres actuels brident énormément `liquidGL`

Configuration actuelle :

```js
resolution: 1.5,
refraction: 0.004,
aberration: 0,
bevelDepth: 0.012,
bevelWidth: 0.075,
frost: 1.6,
shadow: true,
specular: false,
```

Les defaults du moteur fourni sont approximativement plus agressifs sur les propriétés de lentille :

```text
resolution   ≈ 2
refraction   ≈ 0.01
bevelDepth   ≈ 0.08
bevelWidth   ≈ 0.15
specular     = true
```

Le prototype :

- réduit fortement la profondeur de bevel ;
- réduit la réfraction ;
- désactive l’aberration ;
- désactive entièrement le spéculaire.

Donc même les capacités du moteur actuel ne sont pas réellement montrées.

---

## Attention

Il ne faut **pas** conclure :

> « remontons simplement toutes les valeurs et ce sera réglé ».

Cela permettra un meilleur diagnostic, mais le moteur `liquidGL` lui-même reste incomplet par rapport au comportement documenté par Apple.

---

# 8. Problème n°4 : le faux contour lumineux masque le matériau

Le CSS ajoute :

```css
.liquidGL::after {
  ...
  background:
    radial-gradient(...),
    linear-gradient(...);
  ...
}
```

avec une position pilotée par :

```text
--rim-x
--rim-y
```

selon la souris.

Visuellement, cela produit un contour :

- clair ;
- coloré ;
- très contrôlé ;
- assez « premium ».

Mais il n’est pas calculé à partir :

- de la normale réelle de la surface ;
- d’un champ de lumière ;
- d’un terme Fresnel ;
- de la couleur réellement située derrière ;
- de la forme optique du bevel.

## Conséquence

Le cerveau peut le lire comme :

- bordure néon ;
- glow UI ;
- cyber-glass ;
- glassmorphism haut de gamme ;

plutôt que comme la réponse lumineuse d’un matériau.

---

## Recommandation

Pendant la phase de calibration optique :

```css
.liquidGL::after {
  display: none;
}
```

Le contour doit être recréé **dans le shader**, comme conséquence de la géométrie.

---

# 9. Problème n°5 : deux systèmes de verre différents coexistent

Certains éléments utilisent `liquidGL`.

D’autres utilisent :

```css
.glass {
  backdrop-filter: blur(20px) saturate(1.15);
  ...
}
```

Par exemple :

- toolbar ;
- mode toggle.

On obtient donc deux familles visuelles :

```text
renderer WebGL
+
glassmorphism CSS
```

Cela rend très difficile d’évaluer la cohérence du matériau.

---

## Règle du laboratoire

Pendant l’évaluation :

- soit un élément est du **Liquid Glass shader** ;
- soit il est une surface standard ;
- le `.glass` CSS ne sert que de fallback ou d’élément témoin.

---

# 10. Problème n°6 : le mode Focus n’existe pas réellement

Le JS applique :

```js
document.body.classList.toggle('focus-mode', ...)
```

mais `styles.css` ne contient aucune vraie implémentation de :

```css
.focus-mode ...
```

Donc l’interface laisse penser qu’un mode est comparé alors que rien de substantiel ne change.

## Action

Soit :

- retirer ce toggle pendant la recherche ;

soit :

- le transformer plus tard en mode de comparaison :
  - `Current`
  - `Optical`
  - `Apple Reference`
  - `Debug`.

---

# 11. Ce que `liquidGL 2.0.1` fait BIEN

Il ne faut pas jeter tout le fichier.

Son architecture d’intégration DOM contient plusieurs choses très utiles.

---

## 11.1 Renderer partagé

`liquidGL` utilise un seul renderer/canvas partagé par page.

C’est une excellente décision.

Il ne faut surtout pas créer :

```text
1 bouton = 1 canvas WebGL
1 toolbar = 1 canvas WebGL
1 search = 1 canvas WebGL
```

Le futur moteur doit conserver le principe :

```text
1 compositor partagé
N surfaces déclarées
```

---

## 11.2 Rasterisation du DOM

Le moteur contient son propre rasterizer, `NaughtyDOM`.

Il sait reconstruire une partie importante de la page dans un canvas puis envoyer le résultat au GPU.

Il gère notamment :

- textes ;
- backgrounds ;
- images ;
- canvases ;
- certaines propriétés CSS ;
- clips ;
- ombres ;
- média/dynamic nodes.

C’est probablement la partie la plus précieuse du moteur actuel.

---

## 11.3 Masquage des lenses pendant le snapshot

Le renderer masque les surfaces Liquid Glass avant la capture.

C’est nécessaire pour empêcher :

```text
le verre capture le verre
→ récursion visuelle
→ feedback / artefacts
```

Cette logique doit être conservée.

---

## 11.4 Gestion des contenus dynamiques

Le moteur possède :

```js
liquidGL.registerDynamic(...)
```

et une gestion dédiée des vidéos / changements dynamiques.

Il utilise aussi :

- `OffscreenCanvas` ;
- Worker lorsque disponible ;
- logique de recapture ;
- synchronisation scroll/animations.

Ce sont des briques très utiles pour une vraie application.

---

# 12. Ce que `liquidGL 2.0.1` fait MOINS BIEN

C’est surtout ici que se trouve le plafond actuel.

---

# 13. Réfraction actuelle de `liquidGL`

Le shader actuel définit une distance à une rounded box puis calcule approximativement :

```text
edge = fonction(distance au bord)

offsetAmount =
    edge × refraction
  + edge^10 × bevelDepth
```

La direction est dérivée :

- d’une normale de coin approximative ;
- sinon d’une direction radiale vers le centre.

Puis le background est ré-échantillonné avec cet offset.

## Ce qui est bien

Il y a bien une vraie distorsion UV.

Donc ce n’est pas seulement du CSS.

## Ce qui limite le rendu

Le profil optique du bord reste très empirique.

Il n’existe pas de véritable modèle cohérent de :

```text
distance signée
→ profil d’épaisseur
→ pente
→ normale pseudo-3D
→ angle incident
→ réfraction
```

Cela donne de la distortion, mais pas encore une lecture extrêmement convaincante de volume optique.

---

# 14. Blur actuel de `liquidGL`

Avec `frost > 0`, le shader fait plusieurs samples pseudo-aléatoires autour de l’UV.

C’est pratique et compact.

Mais pour une matière propre et contrôlable, il est préférable de séparer le blur en passes dédiées.

## Recommandation

Passer à un Gaussian blur séparable :

```text
background
   ↓
blur horizontal
   ↓
blur vertical
   ↓
composite glass
```

Avantages :

- résultat stable ;
- paramètres reproductibles ;
- moins de grain / bruit ;
- meilleure calibration ;
- meilleure possibilité de downsample ;
- coût contrôlable.

---

# 15. « Specular » actuel de `liquidGL`

Le mode spéculaire existant crée deux hotspots qui bougent au cours du temps.

Ils dépendent essentiellement de positions lumineuses animées.

Ils ne dépendent pas réellement :

- de la normale de la surface ;
- d’un angle entre lumière et matériau ;
- du bevel ;
- d’un terme Fresnel.

## Verdict

C’est un effet de highlight décoratif.

Il peut être joli, mais ne constitue pas le système de lumière géométrique décrit par Apple.

---

# 16. Ombres actuelles de `liquidGL`

Le moteur applique surtout une ombre DOM conventionnelle.

Elle n’analyse pas le contenu situé derrière.

Or Apple décrit explicitement un comportement où l’ombre varie selon :

- texte sous la surface ;
- fond uniforme ;
- luminance ;
- contexte.

## Conclusion

Cette couche doit être reconstruite.

---

# 17. Référence open source n°1 — `iyinchao/liquid-glass-studio`

## Statut

C’est actuellement la référence technique la plus intéressante trouvée pour notre objectif.

Projet :

```text
iyinchao/liquid-glass-studio
```

Licence :

```text
MIT
```

Il propose WebGL2 et WebGPU.

---

## 17.1 Architecture multipass

Le projet possède un pipeline de type :

```text
PASS 0 — Background
      ↓
PASS 1 — Blur X
      ↓
PASS 2 — Blur Y
      ↓
PASS 3 — Main Glass Composite
```

Les framebuffers utilisent des textures flottantes sur WebGL2 lorsque disponibles.

C’est une base beaucoup plus saine pour le matériau recherché.

---

## 17.2 SDF

Le projet définit notamment :

- cercle ;
- rectangle arrondi ;
- coins superelliptiques ;
- smooth union / smooth-min.

Le cœur conceptuel est :

```text
forme
   ↓
Signed Distance Field
   ↓
distance au bord pour chaque pixel
```

Cela permet ensuite de déduire :

- intérieur / extérieur ;
- profondeur relative dans le bevel ;
- normale ;
- fusion de formes.

---

# 18. Pourquoi le SDF est la bonne représentation

Supposons une fonction :

```text
d(p)
```

où :

```text
d < 0  → intérieur du verre
d = 0  → bord
d > 0  → extérieur
```

La normale 2D peut être approximée par le gradient :

```text
∇d =
(
  d(x + ε, y) - d(x - ε, y),
  d(x, y + ε) - d(x, y - ε)
)
```

puis normalisée.

Cette normale devient la base commune pour :

- réfraction ;
- highlight ;
- Fresnel ;
- shadow edge ;
- anti-aliasing ;
- interaction de la lumière ;
- morphing.

Au lieu d’empiler plusieurs gradients CSS indépendants, toutes les couches visuelles parlent enfin de **la même géométrie**.

---

# 19. Fusion des formes — smooth-min

La référence utilise un smooth-min pour fusionner des SDF.

Conceptuellement :

```text
dMerged = smoothMin(dA, dB, k)
```

Cela permet :

```text
( ○ )        ( ○ )

       ↓ rapprochement

( ○ )    ( ○ )

       ↓

( ○~~~~○ )
```

sans faire deux rectangles HTML qui se chevauchent.

Cette technique est extrêmement importante pour reproduire l’idée d’un `GlassEffectContainer` Apple :

- surfaces rendues ensemble ;
- formes qui commencent à se mélanger avant le contact ;
- morphing continu.

---

# 20. Référence open source n°2 — `archisvaze/liquid-glass`

Ce projet est intéressant pour une autre raison :

il tente une réfraction plus explicitement inspirée de l’optique.

Il expose :

- thickness ;
- bezel ;
- IOR ;
- blur ;
- specular ;
- tint ;
- shadow.

---

## 20.1 Idée utile à reprendre

Son shader part grossièrement de :

```text
distance au bord
   ↓
profil de hauteur du verre
   ↓
dérivée du profil
   ↓
pente
   ↓
angle de surface
   ↓
réfraction inspirée de Snell
   ↓
offset UV
```

C’est une très bonne manière de raisonner sur le matériau.

---

# 21. Référence open source n°3 — `rdev/liquid-glass-react`

Ce projet contient plusieurs idées intéressantes :

- déplacement ;
- séparation RGB ;
- aberration chromatique ;
- interaction souris ;
- élasticité ;
- plusieurs modes de réfraction ;
- support de contenu enfant arbitraire.

Mais sa voie principale s’appuie beaucoup sur :

```text
SVG filter
feDisplacementMap
backdrop-filter
```

et sa documentation indique que la distortion est partielle sur certains navigateurs.

## Utilité pour nous

À utiliser comme :

- référence d’interaction ;
- référence de sensations hover/press ;
- source d’idées de déformation.

Pas comme fondation cross-browser principale.

---

# 22. Référence open source n°4 — exemples Three.js / mesh

Plusieurs démos reconstruisent le verre avec :

- meshes ;
- React Three Fiber ;
- géométrie 3D.

Cela peut fonctionner.

Mais pour notre usage UI :

```text
screen-space rounded controls
+
beaucoup de composants
```

une géométrie 3D par surface est généralement inutilement lourde.

## Décision

Éviter :

```text
1 mesh 3D par bouton
```

Tant qu’un shader SDF screen-space donne le résultat recherché.

---

# 23. Architecture cible

```text
┌─────────────────────────────────────────────────────┐
│                     APP DOM                          │
│                                                     │
│  contenu / Dofus / listes / images / canvas         │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│                BackgroundSource                     │
│                                                     │
│ DOM raster source / canvas source / media source    │
└──────────────────────┬──────────────────────────────┘
                       │ texture
                       ▼
┌─────────────────────────────────────────────────────┐
│                 Glass Compositor                    │
│                                                     │
│  SurfaceRegistry                                    │
│      ↓                                              │
│  SDF groups                                         │
│      ↓                                              │
│  background pass                                    │
│      ↓                                              │
│  adaptive analysis                                  │
│      ↓                                              │
│  blur X                                             │
│      ↓                                              │
│  blur Y                                             │
│      ↓                                              │
│  optical composite                                  │
│    - refraction                                     │
│    - dispersion                                     │
│    - Fresnel                                        │
│    - glare                                          │
│    - tint                                           │
│    - adaptive range                                 │
│    - shadow                                         │
│      ↓                                              │
│  shared WebGL canvas                                │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│                  DOM FOREGROUND                     │
│                                                     │
│ Texte, icônes, inputs, hit testing                  │
│ restent du vrai DOM au-dessus du matériau           │
└─────────────────────────────────────────────────────┘
```

---

# 24. Principe fondamental : le contenu reste du DOM

Le shader ne doit pas rasteriser les labels d’un bouton comme partie du verre final.

Il doit rendre :

```text
le matériau derrière
```

et le DOM garde :

- texte ;
- icône ;
- input ;
- focus ;
- sélection ;
- accessibilité ;
- hit testing.

Exemple :

```html
<button data-glass-surface="primary">
  <span class="icon">...</span>
  <span>Ajouter</span>
</button>
```

Le bouton fournit sa géométrie au compositor.

Le contenu DOM reste net par-dessus.

---

# 25. `SurfaceRegistry`

Proposition d’interface :

```ts
type GlassVariant = 'regular' | 'clear';

type GlassShape =
  | { type: 'circle' }
  | { type: 'capsule' }
  | { type: 'roundedRect'; radius: number }
  | { type: 'superellipse'; radius: number; exponent: number };

type GlassRole =
  | 'navigation'
  | 'control'
  | 'toolbar'
  | 'search'
  | 'popover'
  | 'sidebar'
  | 'transient';

type GlassState =
  | 'rest'
  | 'hover'
  | 'pressed'
  | 'expanding'
  | 'inactive';

interface GlassSurface {
  id: string;
  groupId?: string;

  rect: DOMRect;
  shape: GlassShape;

  variant: GlassVariant;
  role: GlassRole;
  state: GlassState;

  tint?: {
    r: number;
    g: number;
    b: number;
    strength: number;
  };

  interactive: boolean;
  prominence: number;
}
```

---

# 26. Ne pas exposer directement les paramètres physiques à toute l’app

L’app ne devrait pas définir :

```text
refraction = 0.018
fresnel = 0.42
shadow = 0.31
bevel = 27
```

à chaque composant.

Elle doit déclarer **l’intention**.

Puis le moteur dérive le matériau :

```ts
interface DerivedGlassMaterial {
  thickness: number;
  bevelWidth: number;
  refractionStrength: number;
  scattering: number;
  blurRadius: number;

  fresnelStrength: number;
  glareStrength: number;

  shadowDepth: number;
  shadowOpacity: number;

  chromaticDispersion: number;
}
```

---

# 27. Matériau dépendant de la taille

`APPLE — CONFIRMÉ`

Plus la surface grossit / s’ouvre, plus elle doit paraître substantielle.

## `RECOMMANDATION`

Définir une métrique normalisée de taille :

```text
sizeMetric =
  clamp(
    sqrt(width × height) / referenceSize,
    0,
    1
  )
```

Puis dériver progressivement :

```text
thickness            ↑
refractionStrength   ↑
shadowDepth          ↑
scattering           ↑
blur                  légèrement ↑
```

Il ne faut pas faire de saut brutal.

---

# 28. Pipeline optique recommandé

## Pass A — background source

Entrée :

```text
texture de ce qui est situé sous le verre
```

## Pass B — analyse adaptative

Produire une représentation low-resolution de :

- luminance ;
- chroma ;
- détail/fréquence locale.

## Pass C — blur X

Gaussian blur horizontal.

## Pass D — blur Y

Gaussian blur vertical.

## Pass E — composite Liquid Glass

Pour chaque pixel de surface :

1. SDF ;
2. normal ;
3. profil de bevel ;
4. réfraction ;
5. sampling ;
6. dispersion ;
7. blur mix ;
8. Fresnel ;
9. glare ;
10. tint adaptatif ;
11. contrast/dynamic range ;
12. alpha edge ;
13. shadow.

---

# 29. Forme SDF

Pour un rectangle arrondi, partir d’une formulation classique de signed distance.

Pour les grandes surfaces, prévoir des coins **superelliptiques** afin de mieux reproduire des formes très régulières et concentriques.

Codex doit écrire des tests visuels pour :

- cercle ;
- capsule ;
- rectangle arrondi ;
- superellipse.

---

# 30. Anti-aliasing

Ne pas utiliser seulement :

```text
d < 0
```

pour créer le masque.

Utiliser une zone de transition dépendante des dérivées écran :

```glsl
float aa = max(fwidth(d), epsilon);
float alpha = 1.0 - smoothstep(-aa, aa, d);
```

Le bord du verre doit rester propre :

- en DPR 1 ;
- en DPR 1.25 ;
- en DPR 1.5 ;
- en DPR 2.

---

# 31. Profil d’épaisseur

`RECOMMANDATION`

Construire une fonction :

```text
h(t)
```

où :

```text
t = 0 → bord
t = 1 → fin du bevel / plateau
```

Le but n’est pas de modéliser un vrai bloc physique de verre en 3D.

Le but est de produire une surface pseudo-3D cohérente.

Exemples à expérimenter :

```text
smoothstep
quartic
spherical-ish
superellipse-inspired
```

Le critère est perceptuel :

- bord optiquement bombé ;
- centre beaucoup plus plat ;
- aucune impression de fisheye exagéré.

---

# 32. Normale pseudo-3D

On dispose :

```text
normal2D = normalize(∇SDF)
```

et :

```text
slope = dh/dt
```

On peut construire une normale conceptuelle :

```text
Nx = normal2D.x × slope
Ny = normal2D.y × slope
Nz = 1
```

puis normaliser.

Cette normale alimente :

- réfraction ;
- Fresnel ;
- glare ;
- interaction lumineuse.

---

# 33. Réfraction

`RECOMMANDATION`

Deux implémentations doivent être comparées.

---

## Option A — modèle inspiré de Snell

Utiliser :

```text
IOR
angle d’incidence
angle transmis
```

pour obtenir un offset.

Avantage :

- paramètres interprétables ;
- réponse naturellement liée à la pente.

Inconvénient :

- ce n’est pas forcément ce qu’Apple utilise ;
- un modèle trop physique peut être visuellement moins proche d’un matériau numérique stylisé.

---

## Option B — modèle calibré

Définir :

```text
offset =
  normal2D
  × refractionCurve(bevelDepth)
  × materialThickness
```

Avantage :

- contrôle précis ;
- plus facile à calibrer visuellement.

## Décision recommandée

Implémenter les deux derrière une option de debug et comparer.

Ne pas choisir par dogme physique.

---

# 34. Dispersion chromatique

La séparation RGB doit être :

- petite ;
- liée au vecteur de réfraction ;
- maximale près du bevel ;
- quasiment nulle au centre.

Conceptuellement :

```text
uvR = uv + offset × (1 - δ)
uvG = uv + offset
uvB = uv + offset × (1 + δ)
```

avec `δ` faible.

## Anti-pattern

Un contour :

```text
rouge d’un côté
bleu de l’autre
```

visible en permanence.

Cela ferait plus « lentille gaming / chromatic aberration demo » que Liquid Glass.

---

# 35. Fresnel

`RECOMMANDATION`

Un bon point de départ est une approximation de type Schlick :

```text
R0 = ((n1 - n2) / (n1 + n2))²

F =
  R0
  +
  (1 - R0)
  ×
  (1 - cosTheta)^5
```

Puis **calibrer le résultat**.

Il ne faut pas traiter cette équation comme « le shader Apple ».

Son intérêt est d’obtenir naturellement :

```text
plus de réflexion sur les angles rasants
```

ce qui est précisément la lecture attendue d’un matériau transparent.

---

# 36. Glare géométrique

Le highlight doit dépendre au minimum de :

```text
normal de surface
direction de lumière
géométrie
état interaction
```

Par exemple :

```text
N = pseudo normal
L = direction lumière

specular =
  pow(
    max(dot(N, H), 0),
    shininess
  )
```

où `H` peut être une half-vector simplifiée.

Une autre solution 2D plus stylisée est acceptable tant que le highlight :

- suit la géométrie ;
- varie autour de la silhouette ;
- répond à une lumière cohérente.

---

# 37. Light environment

`APPLE — CONFIRMÉ`

Apple décrit un environnement où la lumière environnante influence les gros éléments.

## `RECOMMANDATION`

Créer un petit modèle de lumière :

```ts
interface GlassLightEnvironment {
  primaryDirection: [number, number, number];
  primaryIntensity: number;

  ambientColor: [number, number, number];
  ambientIntensity: number;

  pointerEnergy?: {
    position: [number, number];
    intensity: number;
  };
}
```

---

# 38. Adaptivité : luminance

Il faut connaître grossièrement ce qui se trouve sous chaque lens.

Faire une passe de réduction / mip / downsample permettant d’obtenir :

```text
average luminance
```

localement.

Une luminance standard peut partir de :

```text
Y ≈
0.2126 R +
0.7152 G +
0.0722 B
```

en travaillant correctement dans l’espace couleur choisi.

Le but n’est pas la perfection colorimétrique au premier prototype.

Le but est d’avoir une réponse **contextuelle**.

---

# 39. Adaptivité : détecter texte / détail

Apple décrit une ombre plus prononcée lorsque du texte passe dessous.

On peut approximer cela par la complexité locale.

Possibilités :

```text
variance de luminance
Sobel
gradient magnitude
high-frequency energy
```

Exemple conceptuel :

```text
detailEnergy =
  moyenne(
    abs(∂L/∂x) +
    abs(∂L/∂y)
  )
```

Puis :

```text
shadowOpacity =
  baseShadow
  + detailEnergy × extraSeparation
```

---

# 40. Regular : comportement adaptatif

Le variant `regular` doit être le mode principal.

## Petites surfaces

Exemples :

- bouton ;
- tab ;
- toolbar item.

On peut permettre :

```text
light appearance
↕ avec hysteresis
dark appearance
```

selon le fond.

Important : utiliser une **hystérésis** afin d’éviter un flicker lorsque la luminance oscille autour du seuil.

---

## Grandes surfaces

Exemples :

- menu ;
- popover ;
- sidebar.

Ne pas faire de flip brutal clair/sombre.

Adapter progressivement :

- luminance ;
- tint ;
- blur ;
- shadow ;
- contraste du contenu.

---

# 41. Clear : comportement distinct

Le variant `clear` doit rester :

- beaucoup plus transparent ;
- moins adaptatif ;
- davantage orienté vers la visibilité du média dessous.

Il doit être réservé aux backgrounds riches.

Prévoir un dimming indépendant :

```text
clearDimming
```

afin d’assurer la lisibilité du foreground.

Ne pas mélanger `Regular` et `Clear` dans un même groupe de verre sans raison explicite.

---

# 42. Tint Liquid Glass

Apple décrit un tint qui ne devient pas simplement une surface opaque.

## `RECOMMANDATION`

Au lieu de :

```glsl
final = mix(final, tintColor, tintStrength);
```

seulement,

faire dépendre la teinte :

- de la luminance de l’échantillon ;
- éventuellement de sa saturation ;
- du besoin de contraste.

Une approche perceptuelle type OKLab / OKLCH ou Lab/LCH est préférable au mélange RGB naïf.

Le projet `liquid-glass-studio` contient déjà une logique colorimétrique intéressante à étudier.

---

# 43. Ambient color spill

`APPLE — CONFIRMÉ`

Les gros éléments peuvent refléter subtilement les couleurs proches.

## `RECOMMANDATION`

Échantillonner une zone légèrement plus grande que la surface :

```text
surface rect
+
margin ambiant
```

Puis calculer :

```text
ambientColor
```

Cette couleur doit affecter très subtilement :

- glare ;
- Fresnel ;
- tint ;
- shadow coloration.

## Important

Subtil signifie subtil.

Si l’ombre devient violette dès qu’un pixel violet est à proximité, le résultat paraîtra artificiel.

---

# 44. Shadow shader

Ne pas garder une simple box-shadow comme vérité finale.

La shadow devrait dépendre de :

```text
SDF déplacé
+
épaisseur
+
taille
+
detailEnergy du fond
+
luminance
+
ambientColor
```

Conceptuellement :

```text
shadowShape =
  SDF(
    p - shadowOffset
  )

shadow =
  expFalloff(shadowShape)
  × opacity
```

Puis moduler `opacity`.

---

# 45. Interaction pointer / touch

À l’appui :

```text
pointer position
      ↓
interaction field
      ↓
spring
      ↓
déformation locale + lumière
```

Le champ d’interaction peut modifier légèrement :

- centre local du SDF ;
- thickness ;
- normale ;
- glare ;
- shadow ;
- refraction.

---

# 46. Spring

Ne pas faire simplement :

```css
transition: all 200ms ease;
```

Le matériau doit posséder un petit état dynamique.

Exemple conceptuel :

```text
velocity += (target - current) × stiffness
velocity *= damping
current += velocity
```

ou utiliser un solver spring existant.

Important :

- faible amplitude ;
- très réactif ;
- amortissement rapide ;
- pas d’effet slime/cartoon.

---

# 47. Press state

Au press :

- légère compression ;
- légère hausse d’énergie lumineuse ;
- petite déformation dirigée vers le point de pression ;
- shadow momentanément modifiée ;
- éventuellement refraction un peu plus marquée.

Au release :

- retour spring.

---

# 48. Materialization

Apple décrit une apparition qui module le lensing plutôt qu’un simple fade.

## `RECOMMANDATION`

Animer ensemble :

```text
shape scale
thickness
refraction
Fresnel
shadow
scattering
```

de :

```text
quasi identity
```

vers :

```text
full glass
```

On peut garder une légère interpolation alpha, mais elle ne doit pas être l’unique animation.

---

# 49. Morphing

Pour deux états :

```text
bouton
↓
popover
```

éviter :

```text
bouton opacity 0
popover opacity 1
```

Préférer :

```text
une même surface/group SDF
qui change de taille et de contour
```

Le contenu du popover peut ensuite s’animer dans la surface.

---

# 50. Groupes Liquid Glass

Créer :

```ts
interface GlassGroup {
  id: string;
  surfaces: GlassSurface[];
  mergeDistance: number;
  mergeStrength: number;
}
```

Les surfaces appartenant au même groupe peuvent :

- fusionner ;
- partager un champ de lumière ;
- partager une énergie d’interaction.

Cela reproduit conceptuellement le rôle d’un container de verre.

---

# 51. Propagation d’énergie

Lorsqu’une surface reçoit un press :

```text
energy = 1
```

Les surfaces voisines du même group peuvent recevoir :

```text
neighborEnergy =
  energy
  × exp(-distance / radius)
```

Cette énergie affecte principalement :

- glare ;
- illumination interne ;
- très légère déformation.

Pas toute la surface de l’écran.

---

# 52. Concentricité des formes

Les contrôles Apple modernes utilisent fortement des courbes imbriquées/concentriques.

Règle pratique :

```text
childRadius ≈ parentRadius - padding
```

lorsqu’un rectangle est réellement imbriqué dans un autre.

Pour les contrôles très courts :

```text
capsule
```

plutôt que des coins arbitraires.

---

# 53. BackgroundSource : abstraction obligatoire

Le futur moteur ne doit pas dépendre uniquement d’une capture DOM.

Définir :

```ts
interface BackgroundSource {
  update(frame: FrameContext): void | Promise<void>;
  getTexture(): WebGLTexture;
  getSize(): { width: number; height: number };
}
```

Implémentations :

```text
DOMRasterSource
CanvasSource
MediaSource
```

---

# 54. Pourquoi c’est important pour les apps Dofus

Une application Dofus peut contenir :

- UI DOM ;
- images ;
- vidéos ;
- canvas 2D ;
- renderer WebGL ;
- personnage animé rendu dans un canvas.

Le rasterizer actuel sait tenter de dessiner un élément `<canvas>` dans son snapshot.

Mais un canvas WebGL peut introduire des contraintes :

- CORS ;
- tainted canvas ;
- buffer de dessin ;
- comportement dépendant du moteur ;
- timing de capture.

## Architecture robuste

Si un background important est déjà rendu en canvas :

```text
CanvasSource
```

doit permettre au moteur d’utiliser directement ce canvas / sa sortie plutôt que de dépendre exclusivement de la rasterisation DOM.

---

# 55. CORS

Toute source média destinée à entrer dans la texture de fond doit être compatible avec le pipeline canvas/WebGL.

Surveiller :

- images externes ;
- vidéo ;
- CDN ;
- canvases ayant eux-mêmes consommé des ressources cross-origin.

Le laboratoire doit contenir au moins un test CORS volontaire.

---

# 56. WebGL2 d’abord, WebGPU ensuite

`liquid-glass-studio` possède un backend WebGPU.

C’est intéressant pour la suite.

Mais pour notre projet :

## Phase initiale

```text
WebGL2
```

## Ensuite seulement

```text
WebGPU
```

lorsque le résultat visuel WebGL2 est déjà validé.

Pourquoi :

- réduire les variables ;
- debugger plus facilement ;
- éviter de maintenir deux shaders pendant la phase de calibration ;
- obtenir une vérité visuelle avant la portabilité du backend.

---

# 57. Framebuffer format

Lorsque supporté :

```text
RGBA16F
```

est intéressant pour les buffers intermédiaires.

Fallback :

```text
RGBA8
```

doit rester possible.

Tester explicitement :

```text
EXT_color_buffer_float
```

avant d’en dépendre.

---

# 58. DPR

Le moteur actuel cappe déjà le DPR de canvas autour de 2.

Bonne idée à conserver au départ.

Ne pas rendre aveuglément en :

```text
devicePixelRatio = 4
```

sur tous les écrans.

Prévoir :

```text
quality policy
```

basée sur :

- DPR ;
- surface écran ;
- performance GPU.

---

# 59. Blur et résolution

Pour la première version :

```text
blur full-resolution
```

afin de privilégier la justesse.

Une fois le rendu validé :

```text
downsample
→ blur
→ upscale
```

pour améliorer les performances.

Ne pas optimiser trop tôt au prix d’une différence visuelle impossible à diagnostiquer.

---

# 60. Scissor / viewport

Le canvas peut être full-screen tout en limitant les calculs aux zones pertinentes.

Pour chaque groupe ou surface :

```text
scissor rect
```

afin d’éviter de faire un composite coûteux sur tout l’écran lorsque seules quelques capsules sont présentes.

---

# 61. Éviter les snapshots complets à chaque frame

La rasterisation DOM complète est potentiellement bien plus coûteuse que le shader.

Le moteur doit suivre une stratégie :

```text
static content
→ capture seulement lorsqu’il change

scroll
→ mise à jour synchronisée

video
→ update dynamique dédié

small dynamic element
→ update partielle / dirty rect si possible
```

La logique existante de `liquidGL` vaut la peine d’être conservée ou adaptée ici.

---

# 62. Accessibility

## Reduced Transparency

`APPLE — CONFIRMÉ`

Le verre devient davantage obscurcissant/frosty.

Sur le Web :

```css
@media (prefers-reduced-transparency: reduce) { ... }
```

lorsque disponible.

Le renderer doit recevoir un état :

```text
reducedTransparency
```

et augmenter :

- blur/scattering ;
- opacité de séparation ;
- contraste.

---

## Reduced Motion

`APPLE — CONFIRMÉ`

Les propriétés élastiques doivent être réduites/désactivées.

Le projet possède déjà :

```css
@media (prefers-reduced-motion: reduce)
```

Mais actuellement, le JS évite entièrement d’initialiser `liquidGL`.

Ce n’est probablement pas le meilleur fallback.

### Recommandation

Conserver le matériau, mais désactiver :

- spring ;
- elasticity ;
- moving highlights ;
- morph exagéré.

---

## Increased Contrast

Si une préférence équivalente peut être détectée :

- augmenter la séparation foreground/background ;
- border/edge plus contrasté ;
- réduire les ambiguïtés de couleur.

Toujours garder un fallback explicite lorsque la media query n’est pas supportée.

---

# 63. Regular vs Clear : API proposée

```ts
const glassVariants = {
  regular: {
    adaptive: true,
    allowAppearanceFlip: true,
    transparency: 'medium',
  },

  clear: {
    adaptive: false,
    allowAppearanceFlip: false,
    transparency: 'high',
    needsDimmingEvaluation: true,
  },
};
```

La taille de la surface peut ensuite modifier certains paramètres.

---

# 64. Pas de « preset Apple » magique

Éviter :

```ts
const APPLE_PRESET = {
  blur: 17,
  refraction: 0.019,
  shadow: 0.27,
};
```

et penser que le problème est réglé.

Liquid Glass est contextuel.

Les presets doivent définir des **plages/comportements**, pas seulement des constantes.

---

# 65. Laboratoire de calibration

Le lab doit devenir un banc de test, pas une mini UI décorative.

Ajouter plusieurs backgrounds synthétiques.

---

## Scene A — checkerboard

Montre immédiatement :

- déplacement ;
- anisotropie ;
- artefacts ;
- continuité aux coins.

---

## Scene B — lignes noires/blanches

Versions :

```text
verticales
horizontales
diagonales
```

Parfait pour mesurer le lensing.

---

## Scene C — texte dense

Permet de tester :

- shadow adaptative ;
- blur ;
- contraste ;
- lisibilité.

---

## Scene D — fond blanc uniforme

Permet de tester :

- contour ;
- shadow ;
- apparition du matériau sans richesse visuelle.

---

## Scene E — fond noir uniforme

Même test dans l’autre extrême.

---

## Scene F — gradient saturé

Tester :

- color spill ;
- tint ;
- dispersion ;
- clipping.

---

## Scene G — photo

Tester le comportement naturel.

---

## Scene H — vidéo

Tester :

- dynamique ;
- performance ;
- update de texture.

---

## Scene I — vraie UI Dofus

C’est la scène finale utile.

Mais elle ne doit pas être utilisée comme **seul** outil de calibration, car il est beaucoup plus difficile de détecter quel phénomène optique est faux sur une scène complexe.

---

# 66. Matrice de formes

Tester au minimum :

```text
44×44 circle
44px-high capsule
small rounded rect
segmented toolbar
search bar
popover
large sidebar-like surface
```

---

# 67. Matrice d’états

Chaque forme doit être capturée dans :

```text
rest
hover
pressed
materializing
expanding
morphing
inactive
```

---

# 68. Debug renderer obligatoire

Créer un contrôle :

```text
debugStage
```

avec :

```text
0 source
1 blurred source
2 SDF
3 SDF normals
4 bevel profile
5 refraction vector
6 refracted background
7 dispersion
8 Fresnel
9 glare
10 local luminance
11 detail energy
12 shadow mask
13 adaptive tint
14 final
```

Sans cela, Codex risque de régler le composite final à l’aveugle.

---

# 69. Comparaison Apple

Pour s’approcher réellement du rendu Apple, il faut arrêter de comparer « de mémoire ».

Créer un jeu de références.

Idéalement :

- iOS 26 / iPadOS 26 / macOS Tahoe ;
- app Apple ou petit projet SwiftUI natif ;
- mêmes backgrounds synthétiques que notre lab ;
- mêmes formes et tailles approximatives.

Capturer :

```text
image
ou vidéo
```

pour chaque état important.

---

# 70. Gold-standard native harness

Si possible, créer en parallèle un petit projet SwiftUI de référence :

```swift
GlassEffectContainer {
    ...
        .glassEffect(.regular.interactive())
}
```

Ce projet n’est pas destiné à l’app finale.

Il sert uniquement de **référence de laboratoire**.

Comparer ensuite :

```text
SwiftUI natif
vs
WebGL
```

sur des scènes similaires.

---

# 71. Métriques de comparaison

Les métriques seules ne suffisent pas.

Mais elles peuvent aider.

Idées :

```text
SSIM
edge displacement
optical flow
difference image
local contrast curves
```

Pour les lignes synthétiques, on peut mesurer directement le déplacement apparent.

Exemple :

```text
ligne verticale originale x = 100
ligne réfractée près du bord x = 106

déplacement = +6 px
```

Cela permet une calibration objective.

---

# 72. Le fond d’écran doit bouger derrière la lens

Une UI complètement statique cache la qualité du lensing.

Le lab doit permettre :

- drag du verre ;
- scroll du contenu dessous ;
- animation du background ;
- vidéo.

Le matériau est conçu pour prendre tout son sens en mouvement.

---

# 73. Ce qu’il faut garder du projet actuel

## Garder

- contenu des échantillons comme base de test ;
- variables de palette ;
- quelques surfaces opaques ;
- vraie UI DOM ;
- gestion focus visible ;
- media query reduced motion/transparency ;
- `liquidGL` comme référence et source de briques d’intégration ;
- principe d’un canvas partagé.

---

# 74. Ce qu’il faut retirer ou remplacer

## Retirer

```text
conversion automatique de toutes les cards en liquidGL
```

## Retirer pendant la calibration

```text
.liquidGL::after faux rim
```

## Ne plus utiliser comme matériau principal

```text
.glass backdrop-filter
```

## Corriger

```text
snapshot: '.board'
```

## Remplacer à terme

```text
shader optique liquidGL actuel
```

## Implémenter réellement ou retirer

```text
focus-mode
```

---

# 75. Stratégie de migration technique

Le projet actuel est vanilla HTML/CSS/JS.

Ne pas transformer immédiatement le lab en une app React complexe.

---

## Phase 0

Rester vanilla.

Objectif :

```text
prouver le matériau
```

---

## Phase 1

Lorsque le moteur devient modulaire, migrer le **lab seulement** vers :

```text
Vite
TypeScript
GLSL imports
```

React n’est pas nécessaire pour le renderer.

---

## Phase 2

Créer une bibliothèque framework-agnostic.

Exemple :

```ts
import { GlassEngine } from '@dofus/glass-engine';

const glass = new GlassEngine({...});

glass.register(element, {
  variant: 'regular',
  group: 'toolbar',
});
```

---

## Phase 3

Créer des adapters selon l’app :

```text
React
Vue
vanilla
Electron
```

sans réécrire le cœur GPU.

---

# 76. Structure de fichiers proposée

```text
src/
├─ glass/
│  ├─ GlassEngine.ts
│  ├─ GlassSurfaceRegistry.ts
│  ├─ GlassGroupRegistry.ts
│  ├─ types.ts
│  │
│  ├─ background/
│  │  ├─ BackgroundSource.ts
│  │  ├─ DOMRasterSource.ts
│  │  ├─ CanvasSource.ts
│  │  └─ MediaSource.ts
│  │
│  ├─ interaction/
│  │  ├─ SpringState.ts
│  │  ├─ InteractionField.ts
│  │  └─ NeighborEnergy.ts
│  │
│  ├─ adaptivity/
│  │  ├─ LuminanceAnalyzer.ts
│  │  ├─ DetailAnalyzer.ts
│  │  ├─ AmbientColorAnalyzer.ts
│  │  └─ MaterialPolicy.ts
│  │
│  ├─ renderer/
│  │  ├─ WebGLGlassRenderer.ts
│  │  ├─ RenderPass.ts
│  │  ├─ Framebuffer.ts
│  │  └─ QualityPolicy.ts
│  │
│  ├─ shaders/
│  │  ├─ fullscreen.vert.glsl
│  │  ├─ background.frag.glsl
│  │  ├─ blur-x.frag.glsl
│  │  ├─ blur-y.frag.glsl
│  │  ├─ analysis.frag.glsl
│  │  ├─ glass.frag.glsl
│  │  └─ lib/
│  │     ├─ sdf.glsl
│  │     ├─ color.glsl
│  │     ├─ optics.glsl
│  │     └─ noise.glsl
│  │
│  └─ debug/
│     ├─ GlassDebugPanel.ts
│     └─ CaptureHarness.ts
│
└─ lab/
   ├─ scenes.ts
   ├─ reference.ts
   └─ controls.ts
```

Ne pas créer tous les fichiers immédiatement.

Cette structure indique la destination finale.

---

# 77. Ordre d’implémentation recommandé

---

## PHASE 0 — nettoyer le lab actuel

### Modifications

1. `snapshot: 'body'`
2. arrêter de transformer toutes les cards en lenses
3. désactiver `.liquidGL::after`
4. créer une seule search capsule Liquid Glass
5. créer une toolbar Liquid Glass séparée
6. ajouter checkerboard + lignes + texte en backgrounds
7. ajouter debug values visibles
8. comparer paramètres actuels avec defaults de liquidGL

### Critère de sortie

Nous devons pouvoir dire :

> « voilà exactement le maximum que peut donner liquidGL actuel dans de bonnes conditions ».

---

# 78. PHASE 1 — conserver l’intégration DOM, remplacer l’optique

Fork local propre de la partie nécessaire de `liquidGL`.

Ne pas modifier le vendor miné/non structuré indéfiniment.

Extraire :

- shared canvas ;
- lens metrics ;
- snapshot lifecycle ;
- rasterizer DOM ;
- dynamic media ;
- dynamic node handling ;
- scroll sync.

Créer un nouveau renderer optique derrière cette infrastructure.

### Critère de sortie

Même fonctionnalité d’intégration que liquidGL, mais shader entièrement sous notre contrôle.

---

# 79. PHASE 2 — SDF + refraction

Implémenter :

- SDF rounded rect ;
- circle ;
- capsule ;
- superellipse ;
- normal debug ;
- bevel profile ;
- deux modèles de refraction :
  - Snell-inspired ;
  - calibrated.

### Critère de sortie

Sur une grille de test :

- le verre possède une courbure visuellement cohérente ;
- pas de halo ;
- pas de tearing aux coins ;
- centre stable ;
- bord lisible.

---

# 80. PHASE 3 — blur multipass

Implémenter :

```text
blur X
blur Y
```

avec Gaussian kernel pré-calculé.

### Critère de sortie

Aucune instabilité/grain visible lors du déplacement.

---

# 81. PHASE 4 — Fresnel + glare

Implémenter :

- normal-based Fresnel ;
- directional glare ;
- lumière globale.

Supprimer définitivement les faux rims CSS.

### Critère de sortie

Sur fond uniforme :

- le matériau reste identifiable ;
- le contour n’est pas uniformément blanc ;
- la lumière suit la géométrie.

---

# 82. PHASE 5 — adaptivité

Implémenter :

```text
local luminance
detail energy
ambient color
```

Puis :

```text
adaptive shadow
adaptive tint
adaptive dynamic range
small-surface appearance flip
```

### Critère de sortie

Déplacer la même lens entre :

```text
texte dense
fond blanc
fond noir
image colorée
```

doit produire des changements subtils mais évidents du matériau.

---

# 83. PHASE 6 — material thickness policy

Faire dépendre le matériau :

- de la taille ;
- de la transition ;
- du rôle.

### Critère de sortie

Un bouton et un popover ne semblent pas être « exactement le même shader agrandi ».

---

# 84. PHASE 7 — interaction

Implémenter :

- press field ;
- spring ;
- illumination interne ;
- légère déformation ;
- release.

### Critère de sortie

L’interaction paraît :

```text
instantanée
organique
légère
```

et non :

```text
gélatineuse
lente
cartoon
```

---

# 85. PHASE 8 — groups + morph

Implémenter :

- SDF smooth union ;
- group registry ;
- merge distance ;
- neighbor energy ;
- morph bouton → menu.

### Critère de sortie

Une transformation entre deux états peut être perçue comme :

```text
un seul matériau qui change de forme
```

et non deux composants qui crossfadent.

---

# 86. PHASE 9 — Regular + Clear

Créer deux policies distinctes.

Ne pas simplement faire :

```text
clear = regular avec opacity plus faible
```

### Critère de sortie

Les deux variantes ont un comportement clairement différent.

---

# 87. PHASE 10 — accessibility

Implémenter policies :

```text
normal
reduced motion
reduced transparency
increased contrast
```

### Critère de sortie

Aucune préférence utilisateur n’entraîne une interface illisible.

---

# 88. PHASE 11 — performance

Seulement après validation visuelle :

- dirty capture ;
- partial snapshot ;
- downsample blur ;
- scissor ;
- DPR quality ;
- WebGPU ;
- cache ;
- batching.

---

# 89. Première expérience que Codex doit faire

Avant de toucher au gros moteur :

### Expérience A

Dans le lab actuel :

```text
snapshot = body
```

et uniquement :

```text
.floating-search
```

en lens.

Retirer le faux rim.

Tester :

```text
refraction 0.01
bevelDepth 0.05–0.08
bevelWidth 0.12–0.18
specular true
aberration très faible
frost faible
```

### But

Établir une baseline honnête de `liquidGL`.

---

# 90. Deuxième expérience

Créer une nouvelle page :

```text
optical-test.html
```

avec :

```text
checker
bars
text
gradient
photo
```

et une seule lens draggable.

Aucune UI décorative.

C’est cette page qui devient la référence visuelle du moteur.

---

# 91. Troisième expérience

Porter uniquement dans un shader de test :

```text
SDF
+
normal
+
surface profile
+
Snell-inspired refraction
```

sans :

- tint ;
- shadow ;
- glare ;
- interaction.

## But

Valider la réfraction seule.

---

# 92. Ne jamais debugger toutes les couches ensemble

Ordre strict :

```text
geometry
→ refraction
→ blur
→ Fresnel
→ glare
→ shadow
→ adaptivity
→ tint
→ interaction
→ morph
```

Si le matériau final paraît faux, il faut pouvoir isoler la couche responsable.

---

# 93. Tests visuels à automatiser

Créer des captures fixes :

```text
tests/visual/
```

pour :

```text
checker-circle
checker-capsule
bars-roundedrect
text-regular
white-regular
black-regular
gradient-regular
photo-clear
pressed-capsule
morph-toolbar-menu
```

Utiliser une position et une taille déterministes.

---

# 94. Tests numériques utiles

Quelques invariants :

```text
SDF au centre < 0
SDF hors forme > 0
normal ≈ longueur 1
pas de NaN
pas d’UV infinie
refraction center ≈ faible
refraction bevel > center
dispersion = 0 → R/G/B même UV
reduced-motion → elasticity = 0
```

---

# 95. Numerical robustness

Dans les shaders :

- clamp des entrées `asin` ;
- `safeNormalize` lorsque le vecteur peut être zéro ;
- limites d’UV ;
- epsilon DPR-aware ;
- aucune propagation NaN.

Cela devient encore plus important si un backend WebGPU est ajouté ensuite.

---

# 96. Licence / provenance

## `liquidGL`

Le fichier fourni indique une licence MIT.

Si une partie significative est forkée :

- conserver la notice de copyright/licence ;
- documenter la provenance.

## `iyinchao/liquid-glass-studio`

Licence MIT confirmée.

La licence autorise l’utilisation/modification sous réserve de conserver la notice correspondante.

## Autres dépôts

Avant de copier du code :

- vérifier leur licence actuelle ;
- ne pas supposer qu’un dépôt public = code réutilisable.

## Apple

Ne pas redistribuer des assets Apple.

Le but est de reproduire un comportement / langage visuel, pas de présenter le moteur comme une implémentation officielle Apple.

---

# 97. Sources principales de recherche

## Apple

- **Meet Liquid Glass — WWDC25**\
  `https://developer.apple.com/videos/play/wwdc2025/219/`

- **Human Interface Guidelines — Materials**\
  `https://developer.apple.com/design/human-interface-guidelines/materials`

- **Applying Liquid Glass to custom views**\
  `https://developer.apple.com/documentation/SwiftUI/Applying-Liquid-Glass-to-custom-views`

- **GlassEffectContainer**\
  `https://developer.apple.com/documentation/swiftui/glasseffectcontainer`

- **Glass / glassEffect**\
  `https://developer.apple.com/documentation/swiftui/glass`\
  `https://developer.apple.com/documentation/swiftui/view/glasseffect(_:in:)`

- **Get to know the new design system — WWDC25**\
  `https://developer.apple.com/videos/play/wwdc2025/356/`

---

## Open source étudié

### Référence principale optique

`https://github.com/iyinchao/liquid-glass-studio`

À étudier particulièrement :

```text
src/shaders/
src/shaders-wgsl/
src/utils/GLUtils.ts
src/utils/GPUUtils.ts
src/Controls.tsx
openspec/specs/glass-rendering/
```

### Réfraction / profil

`https://github.com/archisvaze/liquid-glass`

### Référence interaction / SVG

`https://github.com/rdev/liquid-glass-react`

### Moteur DOM déjà présent dans le lab

`vendor/liquidGL-2.0.1.js`

---

# 98. Ce que Codex NE DOIT PAS faire

1. Ne pas passer des heures à ajuster seulement du CSS.
2. Ne pas ajouter 12 gradients pour « simuler » des highlights.
3. Ne pas garder le faux rim comme cache-misère.
4. Ne pas appliquer Liquid Glass à toutes les cartes.
5. Ne pas faire de glass-on-glass.
6. Ne pas créer un canvas par composant.
7. Ne pas créer une scène Three.js complète par bouton.
8. Ne pas optimiser avant d’avoir une baseline visuelle.
9. Ne pas implémenter WebGPU avant que WebGL2 soit validé.
10. Ne pas mélanger refactor de l’app et recherche optique dans la même étape.
11. Ne pas prétendre connaître les paramètres internes Apple.
12. Ne pas considérer un résultat « joli » comme validé sans tester les scènes synthétiques.
13. Ne pas comparer uniquement sur une capture statique.
14. Ne pas rendre le texte dans le shader si du vrai DOM peut rester au-dessus.
15. Ne pas réécrire le rasterizer DOM sans d’abord mesurer ce qu’on peut récupérer de `liquidGL`.

---

# 99. Critères de réussite finale

Le moteur n’est pas considéré terminé simplement parce que :

```text
« ça fait verre »
```

Il faut pouvoir observer :

### Optique

- le fond se courbe réellement ;
- le bevel possède un volume cohérent ;
- le centre n’est pas un fisheye ;
- les coins ne cassent pas ;
- les highlights dépendent de la géométrie ;
- la dispersion reste subtile.

### Adaptivité

- ombre différente sur texte et fond uniforme ;
- apparence différente sur clair/sombre ;
- teinte informée par le fond ;
- gros élément plus épais qu’un petit contrôle.

### Dynamique

- press lumineux ;
- déformation spring légère ;
- materialization par lensing ;
- morphing cohérent ;
- groupes qui peuvent se fusionner.

### Design

- verre réservé au plan fonctionnel ;
- contenu lisible et stable ;
- pas de glass-on-glass ;
- shapes concentriques.

### Performance

- compositor partagé ;
- interaction fluide ;
- snapshot ne bloque pas constamment le main thread ;
- plusieurs contrôles peuvent coexister.

---

# 100. Prompt exact conseillé pour Codex

Copier ce fichier dans le projet, par exemple :

```text
docs/briefing-liquid-glass.md
```

puis donner à Codex :

> Lis intégralement `docs/briefing-liquid-glass.md`, puis inspecte l’état actuel du laboratoire.\
> Commence par la **PHASE 0 uniquement** : valide ou invalide chaque constat fait sur `app.js`, `styles.css`, `index.html` et `vendor/liquidGL-2.0.1.js`.\
> Ensuite, crée une baseline expérimentale propre permettant de mesurer le maximum du moteur liquidGL actuel : un seul contrôle flottant, snapshot correct, aucun faux rim CSS, backgrounds synthétiques et paramètres clairement exposés.\
> **Ne construis pas encore le nouveau moteur complet.**\
> Avant toute modification architecturale importante, présente-moi :
>
> 1. ce que tu confirmes du briefing ;
> 2. ce que tu contestes éventuellement et pourquoi ;
> 3. les fichiers exacts que tu proposes de modifier ;
> 4. le test visuel minimal que tu veux obtenir ;
> 5. les critères permettant de décider si liquidGL doit être forké ou remplacé.
>
> Une fois la baseline validée, la direction prévue est : **conserver l’infrastructure DOM/snapshot utile de liquidGL, remplacer progressivement son cœur optique par un pipeline WebGL2 SDF + refraction + multipass blur + Fresnel + glare + adaptivity**, puis seulement ajouter interaction, morphing et WebGPU.

---

# 101. Prompt pour la phase suivante, une fois la baseline validée

> La baseline liquidGL est maintenant validée.\
> Passe à la phase de conception du nouveau cœur optique sans toucher encore à l’intégration finale de l’app.
>
> Je veux un prototype isolé avec :
>
> - un seul canvas partagé ;
> - une source background contrôlée ;
> - une rounded-rect SDF ;
> - un mode debug SDF ;
> - un mode debug normal ;
> - un profil de bevel ;
> - deux modèles de refraction comparables : Snell-inspired et calibrated ;
> - une grille/noir-blanc comme scène principale ;
> - aucune bordure CSS ;
> - aucun gradient décoratif ;
> - aucun tint ;
> - aucune interaction ;
> - aucune optimisation prématurée.
>
> Le but de cette étape est uniquement de prouver que la géométrie et le lensing sont nettement plus convaincants que le shader actuel de liquidGL.
>
> Utilise `iyinchao/liquid-glass-studio` et `archisvaze/liquid-glass` comme références techniques, en respectant leurs licences et sans recopier du code sans provenance.

---

# 102. Conclusion technique

Le lab actuel n’est pas un échec.

Il a déjà permis d’identifier une chose très importante :

```text
glassmorphism premium
≠
Liquid Glass
```

La différence ne se joue pas principalement dans :

```text
blur 18 vs 22
opacity 0.18 vs 0.21
border white 0.3 vs 0.4
```

Elle se joue dans l’existence d’un **système optique et adaptatif cohérent**.

Notre cible doit donc être pensée comme un moteur de matériau :

```text
GEOMETRY
   +
OPTICS
   +
LIGHT
   +
CONTEXT
   +
MOTION
```

et non comme une feuille de style.

La meilleure combinaison trouvée à ce stade est :

```text
liquidGL
→ pour l’infrastructure DOM / snapshot / dynamic content

liquid-glass-studio
→ pour l’architecture shader SDF / multipass / Fresnel / glare / merge

archisvaze/liquid-glass
→ pour réfléchir à un profil de surface et une réfraction inspirée de l’optique

Apple WWDC/HIG/native SwiftUI
→ comme vérité comportementale et référence de calibration
```

La prochaine étape doit donc être **expérimentale et mesurable**, pas esthétique au hasard.
