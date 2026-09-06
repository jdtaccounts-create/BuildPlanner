# État actif — BuildPlanner

> **Mis à jour :** 6 septembre 2026. Ce fichier est le bâton de relais : il décrit
> l'état actif, pas l'historique détaillé ni le contrat de design.

## Reprise immédiate

- **Phase produit :** Phase 1 — conformité frontend BuildPlanner.
- **Dernier jalon certifié :** Bonus Pano est **COMPOSITION COVERED**, comme
  les sept compositions Frost latérales et le dialogue Conditions ; voir
  [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md).
- **Chantier clôturé, checkpoint poussé sur origin/master :** les décisions Bonus
  Pano D1 à D5 sont validées perceptuellement dans Tauri, puis la composition a été certifiée. D1
  surface/états, D2 typo/signes, D3 ligne `icône → valeur → libellé`, D4
  largeur/wrap et mini-cases, puis D5 accès vertical sont fermés.
- **Scrolls certifiés :** Recherche, les deux piles Bonus Pano et Conditions
  consomment `DcScrollArea` stable `visualCue="edge-fade"` : fade linéaire
  canonique 32 px, aucun rail, blur ou fragment expérimental. UI verrouillé sur
  `623e6d09c71f19ef6c7ef5657d14b30b1626c049`. Le rail reste le défaut du package.
  Les deux hosts Bonus Pano conservent la hauteur utile complète du stage et
  leur indépendance; le footer central reste indépendant. Conditions est
  **COMPOSITION COVERED recertifiée** : marge de composition haut/bas
  `var(--dc-space-panel)` extérieure au scroll, panneau à sa baseline et delta
  x/y/w/h des cartes nul. Validation humaine Tauri des trois consommateurs
  acquise; [preuve spécialisée](research/frontend-audit/EDGE_FADE_CONSUMERS_CERTIFICATION_2026-09-05.md).
  Le scroll Recherche est A / canonique, **pas la composition Recherche**.
- **Décisions D3/D4 conservées :** mini-slots locaux `40 × 40 px`, image locale
  `32 × 32 px`, largeur de carte dérivée (`4 × 40 + 3 × 8 + 2 × 8 + 2 × 1 =
  202 px`), hauteur intrinsèque et titre en wrap naturel. Une pièce non équipée
  reste `set-dominant` / `tinted` : seul son `img` réel consomme
  `grayscale(var(--dc-deemphasized-grayscale))`; le shell reste intact. Une
  pièce équipée reste `set-dominant` / `asserted`, sans désaturation. Le fallback
  texte sans image et son padding `3 px` sont **B — locaux justifiés**, filet
  défensif exceptionnel autorisé humainement, pas un bloqueur de certification
  ni un token commun.
- **Gate Bonus Pano : COMPOSITION COVERED.** D1–D5 restent fermés.
  **C1 fermé — A CANONIQUE** : la transition `filter` de l'image non équipée
  consomme `--dc-state-transition-duration/easing`, toujours 160 ms / ease.
  **C2 fermé** : bullet décoratif `•`, Contenu UI et pigment secondaire
  canoniques, dans la piste dense 18 px; aucun matériau local ni annonce
  redondante. **C3 fermé** : l'initiale de secours d'item consomme Contenu UI
  et le pigment secondaire, décision humaine « initiale discrète ». Le centrage
  grid reste intact, sans compensation; initiale et padding 3 px restent B.
  **C=0 / D=0 pour la composition auditée**. Les cartes, mini-coques, lignes de
  stats et deux scrolls sont enregistrés; strict passe sans exception. Le
  validateur attribue désormais les propriétés aux classes du nœud ciblé,
  pas à ses ancêtres : grayscale appartient à l'image, coque Frost sans filtre.
  Correctif générique testé, aucune allowlist ni baseline Bonus Pano.
- **NEXT Phase 1 : Recherche / choix / cartes d'équipement.** Ne pas commencer
  ce chantier dans la passe de certification. Edge-fade sera privilégié lors
  des futures migrations de scroll pertinentes, sans migration globale implicite.

## Bloqueurs et décisions humaines

- Bonus Pano : D1–D5 et C1–C3 fermés; **D : aucun élément restant**.
  Promotion complète acquise après correction générique de l'attribution
  cible/ancêtre du validateur. Les overrides directs des coques et les contrats
  propres des descendants restent protégés. Aucun nouveau rendu ni contrat UI.
  L'ancienne API Edge Blur reste EXPERIMENTAL / DEPRECATION CANDIDATE dans le
  package, avec zéro consommation runtime BuildPlanner.
- Sync, asset integrity, catalogue/import et Launcher restent **DEFERRED**, hors
  de la Phase 1 graphique; le fallback défensif n'ouvre aucun de ces chantiers.
- Le garde-fou DEV Bonus Pano est conditionnel et désactivé par défaut ; il
  suspend Sync et l’updater pendant un comparatif sans modifier la résolution
  Git canonique du package UI.
- Les minima natifs de fenêtre restent différés et exigent leur propre audit;
  leur déclenchement ne découle pas automatiquement de la clôture D5.

## Documentation en attente

**DOCUMENTATION_DRIFT_PENDING**

- **Fichier :** [BUILDPLANNER_PRODUCT_ROADMAP.md](BUILDPLANNER_PRODUCT_ROADMAP.md).
- **Information obsolète :** le bloc local « Reprise après clôture provisoire
  Sync » cite encore Bonus Pano comme prochain chantier ; le NEXT actif est
  celui de ce fichier.
- **Blocage :** ce bloc est entièrement non commité. Corriger sa phrase puis
  la stager seule par rapport à HEAD imposerait d'inclure du travail Sync
  préexistant, hors mandat. La roadmap est conservée intacte ; la clôture
  documentaire totale reste en attente.
- **Propriétaire / prochaine action :** chef de projet pour autoriser le sort
  documentaire du bloc Sync, puis Codex main pour son intégration ciblée.
  Remplacer alors la référence volatile par un renvoi à `PROJECT_STATE.md`,
  sans rouvrir Sync runtime.

## Lire pour ce chantier

1. [AGENTS.md](AGENTS.md), puis `npm run agent:startup`.
2. Ce fichier et [BUILDPLANNER_PRODUCT_ROADMAP.md](BUILDPLANNER_PRODUCT_ROADMAP.md).
3. Les documents UI communs dans l'ordre imposé par `AGENTS.md`.
4. [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md).
5. [BONUS_PANO_AUDIT_2026-08-30.md](research/frontend-audit/BONUS_PANO_AUDIT_2026-08-30.md), puis le code et les tests qu'il cite.

## Frontières à ne pas franchir

- Le package commun est consommé via `@dofus-companion/ui` ; `package.json` et
  `package-lock.json` sont l'autorité de sa version et de son SHA.
- Sync, QuestPlanner, le renderer et le Launcher sont hors périmètre de Bonus
  Pano et de la reprise frontend courante.
- Une valeur historique, une baseline ou un précédent rendu n'est pas une
  autorisation de créer un token, une variante ou une promotion COVERED.

Quand ce point de reprise change, mettre à jour ce fichier dans la même passe
que le statut spécialisé, les validations et le commit correspondant.
