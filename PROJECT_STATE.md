# État actif — BuildPlanner

> **Mis à jour :** 4 septembre 2026. Ce fichier est le bâton de relais : il décrit
> l'état actif, pas l'historique détaillé ni le contrat de design.

## Reprise immédiate

- **Phase produit :** Phase 1 — conformité frontend BuildPlanner.
- **Dernier jalon certifié :** les sept compositions Frost latérales et le
  dialogue Conditions disposent de preuves BuildPlanner actuelles ; voir
  [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md).
- **Chantier clôturé localement :** les décisions Bonus Pano D1 à D5 sont
  validées perceptuellement dans Tauri, sans promotion de la composition. D1
  surface/états, D2 typo/signes, D3 ligne `icône → valeur → libellé`, D4
  largeur/wrap et mini-cases, puis D5 accès vertical sont fermés.
- **D5 fermé :** deux viewports verticaux indépendants, un par pile latérale,
  accèdent à tout le contenu sans déplacer le personnage, les slots ou les
  Dofus. Ils consomment `DcExperimentalEdgeBlurScrollArea` avec
  `edgeDepth=32`, `maxBlur=4` et `edgeFadeDepth=12` : aucun rail ni thumb n'est
  visible, seuls les fragments de contenu sont progressivement floutés et
  estompés aux extrémités; les coques Frost restent nettes. Les viewports
  occupent toute la hauteur utile du stage; le footer central reste indépendant.
  Cette API UI est explicitement **EXPERIMENTAL**, sans token canonique 32/4/12
  ni remplacement de `DcScrollArea`. Les hosts, fragments et réglages 32/4/12
  sont des choix BuildPlanner **B — locaux justifiés** validés humainement; le
  fallback texte sans image et son padding `3 px` restent **C — legacy / non
  conforme**, différés au chantier transversal sans asset. Aucun D5 ne reste
  en **D — décision humaine requise**.
- **Décisions D3/D4 conservées :** mini-slots locaux `40 × 40 px`, image locale
  `32 × 32 px`, largeur de carte dérivée (`4 × 40 + 3 × 8 + 2 × 8 + 2 × 1 =
  202 px`), hauteur intrinsèque et titre en wrap naturel. Une pièce non équipée
  reste `set-dominant` / `tinted` : seul son `img` réel consomme
  `grayscale(var(--dc-deemphasized-grayscale))`; le shell reste intact. Une
  pièce équipée reste `set-dominant` / `asserted`, sans désaturation. D5 utilise
  `@dofus-companion/ui` verrouillé sur
  `1e0ad50f5f23bc09f12b348cc2eb003f75e7c33c`. Le fallback texte sans image,
  notamment son padding local `3 px`, reste explicitement différé au futur
  chantier transversal des représentations sans asset. Bonus Pano demeure
  **non promu et non COVERED**.
- **Suite réelle :** aucune nouvelle passe frontend n'est ouverte
  automatiquement par D5. La roadmap conserve la conformité frontend globale
  comme Phase 1 jusqu'à sa définition de DONE; seulement ensuite son prochain
  chantier nommé est la Phase 2 — finition fonctionnelle (combat, sorts,
  dégâts et zones). Ne pas la commencer ici.

## Bloqueurs et décisions humaines

- Bonus Pano : D1 à D5 sont fermés après validation humaine Tauri. D5 est une
  décision locale qui consomme une API UI expérimentale; il ne constitue ni une
  promotion de l'API, ni une promotion de Bonus Pano en COVERED. Le fallback
  texte sans image reste différé à un chantier transversal.
- Le garde-fou DEV Bonus Pano est conditionnel et désactivé par défaut ; il
  suspend Sync et l’updater pendant un comparatif sans modifier la résolution
  Git canonique du package UI.
- Les minima natifs de fenêtre restent différés et exigent leur propre audit;
  leur déclenchement ne découle pas automatiquement de la clôture D5.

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
