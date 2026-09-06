# Consommateurs edge-fade — certification du 5 septembre 2026

## Autorité et portée

- Complément du 6 septembre : UI consommée `623e6d09c71f19ef6c7ef5657d14b30b1626c049`.
  C1, C2 et C3 Bonus Pano sont fermés. **COMPOSITION COVERED** après correction
  générique de la protection du validateur (cible img distincte de sa coque),
  enregistrement complet et strict vert sans exception. Les mesures et
  résultats du 5 septembre restent conservés comme preuves datées.
- HEAD BuildPlanner : `afa94e0da7630ccb9fb45000aa93f24434f6f550` + migration
  locale non commitée. UI package/lock/installé :
  `95a886858181bd511513a1b61be49a4ba33e401b`.
- Décision humaine acquise dans Tauri : Recherche longue liste, deux colonnes
  Bonus Pano débordantes et Conditions jugé identique à sa baseline restaurée.
- `DcScrollArea` edge-fade vertical est **STABLE**; fade linéaire32 via
  `--dc-scroll-edge-fade-depth`, aucun blur/fragment/inset de rail. Le rail reste
  le défaut historique. Le garde-fou technique sous hauteur<=64 appartient au
  package, pas à un nouveau minimum de fenêtre BuildPlanner.
- Cette passe ne change aucun rendu ni contrat commun. Les seules écritures
  de clôture sont la documentation et les tests de statut; les fichiers runtime
  de la migration précédente sont conservés byte-identiques.

## Recherche — scroll A, composition NON COVERED

`src/App.vue` contient deux branches (globale et par slot), utilisant
`DcScrollArea`, ref `searchScrollArea`, `visual-cue="edge-fade"` et
`@scroll.capture="loadMoreSearchResults"`. La pagination lit seulement
`searchScrollArea.value?.viewportElement`, vérifie la cible de l'événement,
conserve le seuil métier180 et les lots72. Pas de dépendance au DOM interne du
package. `slotPickerHasScroll`, `has-scroll`, les styles de scrollbar et leur
compensation ont disparu; les cartes et `equipItem` sont inchangés.

Rejeu isolé sur le vrai frontend : recherche globale72→144, compatible slot72→144,
hover et clic=équiper réussis. « ankarton » donne une carte, `no-overflow`,
`mask-image:none`. Viewport1032×966 : transitions top/middle/fin calculées par
le package; zéro fragment, zéro filtre blur. Ce constat certifie le **mécanisme
de scroll**, pas les cartes legacy ni toute la composition Recherche.
Aucune entrée Recherche ajoutée au registre COVERED.

## Conditions — COMPOSITION COVERED recertifiée

Identités déjà certifiées conservées : `character-condition-issues-trigger`,
`character-condition-issues-scroll`, `character-condition-issues-overlay-shell`.
Seul le marqueur de scroll a évolué vers le tag stable edge-fade; aucune
nouvelle composition, fingerprint, baseline ou allowlist.

Ownership : `.condition-issues-list { margin-block: var(--dc-space-panel) }`
porte les deux espaces14 **hors** du viewport et de son masque. La racine du
scroll et son viewport ont padding0; aucun inset horizontal artificiel pour
compenser la disparition du rail. La grille, ses gaps8, ses calculs métier et
les cartes padding14/hauteur146 restent inchangés.

### Parité avec la mesure rail antérieure à la migration

Mesures x/y/w/h en CSS px, témoin dix équipements,1920×1080/DPR1. La baseline
préexistante est une preuve comparée, pas une nouvelle baseline de validateur.

| Élément | Rail avant | Edge-fade restauré | Conclusion |
| --- | --- | --- | --- |
| Panneau | 167 / 274 / 1586 / 532 | 167 / 274 / 1586 / 532 | Delta0 |
| Première carte | 182 / 337 / 383 / 146 | 182 / 337 / 383 / 146 | Delta0 |
| Dernière carte | 964 / 645 / 383 / 146 | 964 / 645 / 383 / 146 | Delta0 |
| Dix cartes | Rows4/4/2, x182/573/964/1355, y337/491/645 | Identiques, dernière row centrée573/964 | Tous les deltas x/y/w/h = 0 |
| Zone de contenu | 182 / 337 / 1556 / 454 | 168 / 337 / 1584 / 454 | +28 de largeur utile sans déplacer les cartes centrées |

Sans overflow : pas de masque, pas de rail. Sur le vrai frontend isolé à
1920×400, overflow naturellement obtenu sans règle de layout ajoutée : panneau
y1/h398, viewporty64/h320, marges externes14/14, padding0, maximum scroll134.
PageDown/End atteignent le bas; dernière carte bottom384 = viewport bottom384.
Test complémentaire d'un viewport120 en instrumentation temporaire : top,
milieu167, bas334, masque bas/deux/haut et dernière carte entièrement accessible.
La hauteur120 n'est ni conservée ni un contrat de composition.

Validation humaine Tauri acquise explicitement : panneau identique, aucun
problème perceptible. **COMPOSITION COVERED maintenue et recertifiée**.

## Bonus Pano — COMPOSITION COVERED

Les deux scrolls sont stables; hosts202×892, gauche max190, droite max72,
indépendance Home/End et géométrie40/32/202 confirmées. Zéro consommation runtime
de l'API Edge Blur, de ses paramètres ou de ses marqueurs. Le wrapper image32
conservé n'est plus un fragment expérimental.

La [gate D1–D5 actuelle](BONUS_PANO_AUDIT_2026-08-30.md) atteint
**COMPOSITION COVERED** après fermeture de C1 (transition canonique)
et C2 (bullet neutre), puis C3 (initiale discrète). `.set-bonus-items b`
consomme désormais Contenu UI et le pigment secondaire. Le choix de l'initiale
et son padding3 restent B; centrage structurel et géométrie40/32/202 inchangés.
**C=0 / D=0** dans l'arbre audité. Le faux `covered-contract-local-override`
attribuant le grayscale de l'img à son ancêtre `frost-colored` est corrigé
génériquement : les classes du sujet CSS déterminent le propriétaire, pas
les ancêtres. Shell sans filtre, image seule désaturée; contrôles des coques
et contrats propres des descendants conservés. Cinq entrées complètes
`bonus-pano-*` enregistrées, strict vert sans exception ni changement de rendu.
Voir la reproduction exacte et les gardes négatifs dans l'audit lié ci-dessus.

## Méthode, tests et limites

Rejeu Playwright sur `http://127.0.0.1:5175/`, profil navigateur QA isolé, pas le
stockage Tauri utilisateur. Browser plugin indisponible; skills frontend-testing-
debugging / Playwright, scripts temporaires hors repo. Aucun lancement Sync,
aucune réparation catalogue ni mutation AppData. Tauri laissé ouvert.

Page BuildPlanner non blanche, sans overlay Vite ni exception JavaScript dans
les interactions ciblées. Des réponses404 d'assets existaient déjà dans ce
profil QA; elles ne sont pas masquées et ne sont pas résolues dans cette passe.
La qualification optique Tauri repose sur la validation humaine, non sur le
backend du navigateur de mesure. Captures locales de Conditions vérifiées :
`D:\Temp\bp-conditions-spacing-normal.png` et
`D:\Temp\bp-conditions-spacing-overflow.png` (preuves auxiliaires non versionnées).

Gardes : `search-edge-blur-scroll.test.ts` (nom historique, tests stables),
`set-bonus-layout.test.ts`, `scroll-area-contract.test.ts`,
`condition-issue-grid-contract.test.ts`, `liquid-overlay-geometry-contract.test.ts`,
`ui-runtime-certification.test.ts`. La gate de statut est testée séparément de
la conformité de chaque primitive; un strict vert ne suffit pas à promouvoir.

### Validation finale exécutée

Node24.19.0, package installé au SHA95a8868 ci-dessus :

| Commande / périmètre | Résultat |
| --- | --- |
| `npx --no-install tsx --test` sur les six fichiers ciblés ci-dessus | 58/58 |
| `npm test` | 169/169 |
| `npm run build` (`vue-tsc -b` + Vite) | OK; warnings historiques de chunks/imports mixtes uniquement |
| `npm run ui:validate` | 0 strict, 702 legacy, 17 dynamiques non résolus |
| `npm run ui:validate:strict` | OK, mêmes compteurs; aucune exception ajoutée |
| `npm run ui:boundaries` | OK, imports publics |
| `npm run governance:check` | OK |
| `git diff --check` | OK |

La baisse artificielle du compteur n'est pas un objectif : les C de la
gate ne sont pas effacés par ces résultats verts. Aucun staging/commit/push;
roadmap Sync conservée (SHA256
`49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`).

### Complément validateur et promotion — 6 septembre 2026

UI623e6d0 inchangé. Validation générique8/8, ciblés comprenant les six familles
ci-dessus et le validateur70/70; suite177/177, build/typecheck OK. Validations
normale/stricte0, legacy702 et dynamiques17 inchangés; boundaries/governance/diff
OK. Les cinq identités Bonus Pano sont présentes dans le registre; pas de
baseline/fingerprint/allowlist. La correction porte sur l'attribution CSS,
pas sur le rendu : App.vue/style.css préservés, aucune nouvelle DA ni validation
perceptuelle demandée. Les preuves runtime datées ci-dessus restent intactes.

NEXT Phase1 : **Recherche / choix / cartes d'équipement**, sans le commencer.
Edge-fade privilégié pour les futures migrations pertinentes, pas nouveau
défaut global. Sync, asset integrity, catalogue/import et Launcher DEFERRED.
