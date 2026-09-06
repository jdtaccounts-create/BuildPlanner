# BuildPlanner — point d'entrée des agents

Le dépôt est la mémoire durable de BuildPlanner : une conversation ou un
handoff ne crée jamais seul une décision durable.

Avant tout chantier substantiel :

1. confirmer que la racine Git est exactement `D:\GitHub\BuildPlanner` ;
2. exécuter `npm run agent:startup` ;
3. lire [PROJECT_STATE.md](PROJECT_STATE.md) ;
4. lire [BUILDPLANNER_PRODUCT_ROADMAP.md](BUILDPLANNER_PRODUCT_ROADMAP.md)
   pour tout travail produit ;
5. lire la source spécialisée du chantier ;
6. annoncer brièvement les sources effectivement chargées avant d'agir.

Avant toute modification frontend pertinente, lire ensuite dans cet ordre :

1. [DOFUS_APP_DESIGN_SYSTEM.md](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/docs/DOFUS_APP_DESIGN_SYSTEM.md)
2. [registry.ts](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/src/catalog/registry.ts) et [CATALOG.md](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/docs/CATALOG.md)
3. [DOFUS_APP_FRONTEND_PLAYBOOK.md](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/docs/DOFUS_APP_FRONTEND_PLAYBOOK.md)
4. [IMPLEMENTATION_STATUS.md](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/docs/IMPLEMENTATION_STATUS.md), pour le package commun uniquement ;
5. [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md), pour les occurrences et compositions BuildPlanner.

Les contrats communs appartiennent au dépôt externe privé
[`DofusCompanionUI`](https://github.com/jdtaccounts-create/DofusCompanionUI).
BuildPlanner les consomme uniquement par les exports publics du package
`@dofus-companion/ui`. Ne jamais recréer un workspace local
`packages/dofus-companion-ui`, importer `@dofus-companion/ui/src/*` ni traiter
`node_modules` comme une source éditable. Toute évolution commune est validée,
commitée et poussée dans le dépôt UI avant la mise à jour du SHA verrouillé par
BuildPlanner.

Le design system est la seule source d’autorité pour les matériaux, les rayons,
les espacements, les couleurs de surface, les contours, les halos, la
typographie UI et les états interactifs.

## Audit de conformité complète

Pour toute demande d’« audit de conformité complète », appliquer la définition
détaillée du playbook. Une valeur runtime ressemblant à une valeur canonique ne
suffit pas : l’audit vérifie le rendu, le câblage vers la source de vérité et
tous les états pertinents de l’arbre UI utile. Une coque seule ne permet de
conclure qu’à « **COQUE COVERED** » ; « **COMPOSITION COVERED** » exige aussi
l’audit conforme de ses descendants participants.

Classer chaque propriété auditée : **A. CANONIQUE** (valeur et provenance
canoniques), **B. LOCAL JUSTIFIÉ** (raison structurelle démontrée), **C.
LEGACY / NON CONFORME** (duplication, alias, hack ou valeur sans justification)
ou **D. DÉCISION HUMAINE REQUISE**. Ne jamais créer un token, une variante ou
une promotion COVERED/STABLE à partir d’une simple répétition visuelle.

## Règle de décision

- Utiliser une primitive `@dofus-companion/ui` lorsqu’elle couvre le besoin.
- Les CSS métier de mise en page restent autorisés dans BuildPlanner : grille,
  positionnement, largeur/hauteur dictés par le contenu, responsive et logique
  de domaine.
- Ne pas redéfinir localement une valeur physique de matériau (`background`,
  `border`, `border-radius`, `box-shadow`, `backdrop-filter`, filtre lumineux,
  couleur de contour) pour contourner une primitive.
- Ne jamais écrire directement les attributs de rendu Liquid/Frost dans une
  nouvelle vue applicative. Ils sont la responsabilité des primitives.
- Les cartes d’items restent `EXPERIMENTAL` tant que leur chantier de
  standardisation est ouvert dans le cahier des charges.

## Si une demande n’est pas conforme

Lorsqu’une demande frontend ne peut pas être satisfaite avec une primitive, un
template, un token ou une variante déjà `stable` et autorisée, Codex doit :

1. ne pas implémenter de nouvelle recette visuelle ;
2. ne pas créer automatiquement une primitive, variante, exception ou token ;
3. expliquer pourquoi la demande n’est pas conforme au contrat actuel ;
4. proposer la primitive ou variante conforme la plus proche ;
5. s’il n’existe aucune solution conforme, s’arrêter et demander explicitement
   validation avant toute extension du design system.

Le fait qu’une évolution générique puisse être utile dans une autre app ne
constitue jamais, à lui seul, une autorisation de modifier le design system.

Codex doit donc pouvoir répondre explicitement : « non, cette demande n’est
pas conforme au système actuel ; voici ce que tu peux utiliser à la place ».

Une exception doit mentionner : motif, composants concernés, portée, tokens ou
valeurs, statut temporaire/permanent et condition de retrait. Ne pas inventer
une exception silencieuse dans une règle CSS locale.

Une fingerprint `COVERED` de baseline est une exception de dette historique,
non une autorisation de contourner le contrat. Ne jamais l’ajouter, la modifier,
la remplacer ou la recalculer après un changement pour faire repasser
`ui:validate:strict` sans validation humaine explicite. Une fingerprint stale
ne peut être retirée qu’après preuve que l’override correspondant a réellement
disparu.

## Sécurité de migration

Classer la sémantique d'une famille avant toute généralisation. Toute migration
préserve le DOM utile, le comportement métier et les classes de compatibilité.
Le rendu legacy est préservé par défaut ; un delta visuel est permis seulement
s'il est explicitement décidé dans une passe DA, validé humainement puis promu
dans le contrat canonique. Ne pas supprimer de CSS legacy sans migration
explicitement validée. Une famille en généralisation n'est jamais considérée
comme terminée sans son audit de clôture exhaustif.

## Portée et sécurité

- L'ordre produit est frontend, puis finition fonctionnelle, puis renderer.
- QuestPlanner et ses données curatées sont hors périmètre. Sync, renderer,
  Launcher, releases et versions ne sont touchés que par chantier explicite.
- Préserver tout changement utilisateur non lié. Ne jamais utiliser `git add .`,
  `git add -A`, `git reset --hard`, `git clean -fd` ou un force push.

## Autorité documentaire et clôture de jalon

| Source | Autorité et déclencheur de mise à jour |
| --- | --- |
| [PROJECT_STATE.md](PROJECT_STATE.md) | Reprise actuelle, dernier jalon certifié, chantier ouvert, NEXT concret, bloqueurs/décisions actuels ; dès que le point de reprise réel change. |
| [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md) | Statuts et preuves des compositions/occurrences frontend BuildPlanner ; lorsqu'un statut réel évolue. |
| [BUILDPLANNER_PRODUCT_ROADMAP.md](BUILDPLANNER_PRODUCT_ROADMAP.md) | Ordre produit global, phases, priorités et jalons produit ; seulement si l'un d'eux change, pas à chaque micro-itération. |
| Documents spécialisés | Contrats, détails et preuves de leur domaine propre ; lorsque ce domaine évolue. |
| `AGENTS.md` / [AGENT_OPERATING_MODEL.md](docs/AGENT_OPERATING_MODEL.md) | Gouvernance et fonctionnement des agents uniquement ; lorsqu'une règle change. |

Le NEXT actif appartient à `PROJECT_STATE.md`, pas à la roadmap. Renvoyer à la
source compétente plutôt que recopier ses faits dans plusieurs documents.

Lorsqu'un jalon change :

1. mettre à jour la source spécialisée concernée ;
2. mettre à jour `PROJECT_STATE.md` si le point de reprise change ;
3. mettre à jour la roadmap seulement si l'ordre, une phase, une priorité ou
   un jalon produit global change ;
4. exécuter les validations requises ;
5. seulement ensuite considérer la documentation du checkpoint comme clôturée,
   sous réserve du drift explicitement signalé ci-dessous.

Si une mise à jour canonique nécessaire est bloquée par un changement local
préexistant, un conflit ou une ownership incertaine : préserver ce travail et
signaler **DOCUMENTATION_DRIFT_PENDING**, dans `PROJECT_STATE.md` et le rapport,
avec fichier, information obsolète, raison du blocage et propriétaire/prochaine
action nécessaire. Ne pas prétendre que la documentation est totalement clôturée
tant que ce drift reste ouvert.

## Fonctionnement Codex

Avant toute tâche substantielle, évaluer brièvement l'intérêt d'une délégation
indépendante et suivre [docs/AGENT_OPERATING_MODEL.md](docs/AGENT_OPERATING_MODEL.md).
Zéro sous-agent reste valide ; Fast est interdit ; le main reste intégrateur.
Tout rapport substantiel indique les sous-agents utilisés (modèle, effort,
scope, motif, utilité), ou l'absence justifiée de délégation.
