# Durcissement du validateur frontend — 24 août 2026

> **Statut :** rapport d’audit technique non canonique. Il décrit les capacités
> de contrôle ; les contrats visuels restent définis par le design system et le
> registre.

## Périmètre strict

Le package `@dofus-companion/ui` est strict sur ses invariants de matière. Côté
BuildPlanner, seul un consommateur explicitement présent dans
`src/adapters/ui/coveredContracts.ts` est protégé, et uniquement pour les
propriétés de matériau/état que le contrat commun possède. Les layouts métier,
parents, enfants Quasar, contenus, images et zones `LEGACY` restent en simple
rapport.

La baseline `design-system.covered-baseline.json` contient les **16**
empreintes exactes d’overrides préexistants détectés dans les occurrences
`COVERED`. Elle est effectivement lue par le validateur : même source, ligne,
sélecteur, propriété et valeur restent signalés `legacy`; toute nouvelle
empreinte ou modification est une erreur stricte. Ce n’est pas une allowlist
générale.

## Capacités ajoutées

- Parseur de déclarations CSS multilignes : backgrounds, bords latéraux et
  logiques, shadows multiples, blur/filter, outline et rayon ; commentaires,
  fonctions imbriquées, gradients, `color-mix` et pseudo-éléments sont
  conservés.
- Analyse prudente des objets `:style` Vue littéraux. Les cas non prouvables
  produisent `DYNAMIC_STYLE_UNRESOLVED`, jamais une erreur stricte spéculative.
- Détection `covered-contract-local-override` et
  `covered-contract-forbidden-material-marker` sur les racines `COVERED`.
- Sortie JSON compatible (`errors`, `legacy`) et enrichie (`strictErrors`,
  `legacyWarnings`, `parserCoverageWarnings`, `dynamicUnresolved`,
  `coveredOverrideViolations`).

Les fixtures couvrent le multiline, les shorthands et longhands, le CSS scoped,
les pseudo-éléments, les fonctions imbriquées, les variables, les styles Vue
statiques/dynamiques et les frontières Field/Search, Niveau, Slot coloré et
accessoire legacy.

## Baseline après durcissement

| Mesure | Valeur |
| --- | ---: |
| Baseline historique (après bordures latérales) | 702 |
| Baseline courante | 791 |
| Delta | +89 |
| Erreurs strictes du code courant | 0 |
| `DYNAMIC_STYLE_UNRESOLVED` | 26 |
| Overrides COVERED préexistants, report-only | 16 |
| Fingerprints COVERED stale | 0 |

Le delta est une amélioration de détection, pas une régression applicative :
`+33` backgrounds multilignes, `+8` shadows multilignes, `+2` outlines,
`+2` constantes physiques, `+2` marqueurs directs, `+26` styles Vue dynamiques
non inférés et `+16` overrides COVERED préexistants. Ces catégories sont
mutuellement exclusives et totalisent bien `+89`. L’invariant Slot
`min-width: 0` est l’une de ces 16 empreintes COVERED : le compter une seconde
fois comme `+1` était une erreur documentaire, non une différence de baseline.

## Baseline COVERED auditable

La source de vérité demeure exclusivement la liste de hashes dans
`design-system.covered-baseline.json`. La commande
`node scripts/validate-design-system.mjs --strict --covered-baseline-report`
en produit la vue dérivée lisible : pour chacune des 16 empreintes, elle liste
le hash, fichier, ligne, sélecteur, propriété, valeur CSS, contrat et
occurrence `COVERED` concernés.

Une empreinte qui ne correspond plus à aucun override observé produit l’erreur
stricte `STALE_COVERED_BASELINE_FINGERPRINT`. Elle doit être retirée seulement
après preuve que la dette correspondante a réellement disparu ; elle ne peut
pas être remplacée ou recalculée pour faire repasser le validateur.

## Frontières testées

- `frost-colored` : gradient/glow/hover local, second contour, marker
  matériel direct et override inline sont strictement rejetés sur une racine
  Slot couverte.
- `frost-field` : la racine Search/Niveau couverte est stricte ; la coque
  Niveau et un accessoire clear legacy restent report-only.
- Les menus conservent leur contrôle visuel ; l’ARIA et le focus management
  restent hors de cette passe.

`coveredSlotGeometryClasses: ["slot-card"]` est une cible positive très
étroite pour l’invariant déjà certifié de largeur/hauteur Slot fixe. Elle ne
rend strictes que `width`, `height`, `min/max-width` et `min/max-height` sur la
racine `.slot-card` elle-même, avec états/pseudo-classes éventuels et sans
descendant. Elle n’autorise ni fond, ni bord, ni ombre, ni recette matérielle :
ces propriétés restent protégées par le contrat `frost-colored` indépendamment
de cette clé.

## Capacités explicitement absentes

Le validateur ne résout pas une cascade CSS complète, les styles calculés,
Quasar runtime, ARIA, Tab/Escape, dimensions/gaps/grilles génériques,
transitions ou géométrie métier. Ces sujets restent des contrôles dédiés ; ils
ne deviennent pas stricts par proximité.
