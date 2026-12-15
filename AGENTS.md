# BuildPlanner — point d'entrée des agents

Le dépôt est la mémoire durable de BuildPlanner : une conversation ou un
handoff ne crée jamais seul une décision durable.

Avant tout chantier substantiel :

1. confirmer que la racine Git est `D:\GitHub\BuildPlanner` sous Windows ou,
   dans Codex Cloud, un checkout sous `/workspace` vérifié par le marqueur
   `CODEX_ENVIRONMENT_ID`, `package.json.name = buildplanner` et l'origine Git
   canonique `https://github.com/jdtaccounts-create/BuildPlanner.git` ;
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

- Le chantier actif et son ordre de priorité sont ceux de
  [PROJECT_STATE.md](PROJECT_STATE.md) et de la roadmap ; ne pas figer ici un
  séquencement qui contredirait le focus courant.
- Le renderer de personnage est un chantier actif tant qu'il figure dans
  `PROJECT_STATE.md`. Poursuivre le diagnostic et les correctifs nécessaires
  jusqu'à obtenir une version que l'utilisateur peut essayer, en distinguant
  clairement les validations locales de celles qui restent à faire sur Windows.
- QuestPlanner et ses données curatées sont hors périmètre. Sync et Launcher
  ne sont touchés que par chantier explicite.
- Préserver tout changement utilisateur non lié. Ne jamais utiliser `git add .`,
  `git add -A`, `git reset --hard`, `git clean -fd` ou un force push.

## CODEX MODEL / QUOTA POLICY

Cette politique guide les recommandations et délégations du projet ; elle ne
change pas le modèle actif dans l'interface Codex. Le modèle est choisi par
l'humain dans Codex. Ne jamais prétendre l'avoir changé ou vérifier un réglage
UI inaccessible.

- `MODEL_POLICY_DEFAULT = GPT-6 Luna / Medium` — choix par défaut du projet.
- `MODEL_POLICY_LUNA = travail ordinaire, borné, lecture seule, documentation, tests et petits correctifs`.
- `MODEL_POLICY_SOL = escalade justifiée pour raisonnement, architecture, refactor, debug ou certification réellement complexes`; Medium par défaut, High seulement si la tâche le justifie.
- `MODEL_POLICY_ASTRA = exceptionnel, jamais par défaut; autorisation humaine explicite et fraîche avant usage` lorsque son bénéfice attendu face à Sol justifie réellement le coût/quota. L'importance ou la taille d'une tâche ne suffit pas.
- `MODEL_POLICY_GPT56 = fallback uniquement avec une raison concrète propre au modèle`; aucun GPT-6 Terra ne doit être supposé disponible.
- `MODEL_POLICY_FAST = interdit sauf demande humaine explicite`.
- `MODEL_POLICY_EFFORT = Low pour le mécanique simple; Medium par défaut; High pour la complexité réelle; xhigh/max seulement avec forte justification et accord humain préalable si coûteux ou soumis à autorisation`.
- `MODEL_POLICY_SUBAGENTS = aucun par défaut; déléguer seulement un sous-problème indépendant à valeur nette; éviter les contre-audits redondants; un enfant suffit généralement`.
- `MODEL_POLICY_CONTEXT = charger les sources requises, chercher d'abord de façon ciblée, éviter les relectures historiques redondantes et rapporter brièvement les faits`.

Si une escalade coûteuse est envisagée, annoncer d'abord le modèle/effort actuel si connu, la recommandation et sa justification, puis attendre l'autorisation requise. Toute capacité observée doit être vérifiée quand elle conditionne une action ; ne pas coder une disponibilité comme permanente. Le main vérifie les preuves critiques et reste intégrateur.

## PRE-COMMIT COMPLIANCE GATE — OBLIGATOIRE

Avant tout commit, checkpoint ou push, Codex main audite le delta exact destiné
à l'opération. Cette obligation s'applique aussi aux demandes « commit + push »,
« save/publish changes » et à toute formulation équivalente. La demande initiale
déclenche le gate, pas une autorisation de staging ou de publication immédiate.
Les commandes Git de lecture restent autorisées pour établir les preuves.

### Périmètre exact

- Comparer à HEAD les fichiers/hunks destinés au commit : modified, added ou
  untracked, deleted, assets, tests, docs et config. Énumérer explicitement les
  inclusions/exclusions ; un fichier partagé exige une inspection par hunk.
- Lire le contenu réel des untracked ; un simple `git diff` ne les couvre pas.
  Préserver le travail hors périmètre, y compris tout staging préexistant, sans
  le vider ni l'inclure implicitement.
- Ne pas exiger la résolution de toute la dette historique hors delta.
  Une dette préexistante hors delta bloque uniquement si le delta l'aggrave,
  en dépend de manière non conforme ou prétend à tort l'avoir résolue.
- Un push seul inclut également l'audit des commits sortants et de leur delta
  exact vers l'upstream cible : un worktree propre ne prouve pas leur conformité.

### Conditions de READY

Toutes les conditions suivantes doivent être démontrées sur le périmètre final :

- conformité aux contrats applicables et décisions produit humaines ;
- validations techniques et tests pertinents réussis, avec leurs résultats ;
- validation humaine acquise pour les changements UI visibles qui l'exigent ;
- aucun changement visuel explicitement refusé dans le delta proposé ;
- documentation canonique cohérente avec le résultat et les limites réelles ;
- aucun artefact temporaire/debug, capture, log ou chemin local de chantier
  embarqué dans le delta destiné au commit ;
- contrôles governance, boundaries, strict et diff-check valides, ainsi que les
  autres validations imposées par le mandat ou les contrats applicables.

Ne pas modifier de baseline/fingerprint/allowlist pour fabriquer un READY.
Un contrôle automatique vert ne remplace ni l'audit du delta ni la preuve des
décisions et validations humaines requises.

### Verdict et blocage

Avant toute opération Git d'écriture, annoncer exactement un de ces verdicts :

- `PRE_COMMIT_COMPLIANCE = READY`
- `PRE_COMMIT_COMPLIANCE = BLOCKED`
- `PRE_COMMIT_COMPLIANCE = READY_WITH_EXCLUSIONS`

**BLOCKED : aucun git add, staging, commit ou push.** Pour chaque bloqueur,
indiquer fichier(s)/hunk(s), changement concerné, raison, correction minimale et
`HUMAN_VALIDATION_REQUIRED = OUI/NON`. Ne pas corriger silencieusement dans la
même demande de commit ; attendre un mandat de correction explicite.

**READY_WITH_EXCLUSIONS : identifier les fichiers/hunks à exclure.** Aucun
staging tant que le périmètre final n'est pas clair. Confirmer explicitement ce
périmètre avec l'humain, revalider le delta réduit et les preuves applicables,
puis publier le verdict correspondant à ce seul périmètre. Ne jamais inclure
les exclusions dans l'opération ni les supprimer du worktree.

### Autorisation Git et publication

Le gate vérifie le delta et la qualité ; il ne crée pas à lui seul un nouveau
palier de permission. Utiliser les autorisations explicites déjà données par
l'utilisateur et ses préférences persistantes dans le fil. Si l'utilisateur a
autorisé à terminer et publier un chantier, cette autorisation couvre les
opérations Git nécessaires à ce périmètre (staging explicite, commit, push de
la branche et du tag, puis publication de la release signée). Ne pas redemander
la même autorisation pour chaque version ou chaque delta nécessaire au même
chantier.

Le mandat actif BuildPlanner comprend la reprise autonome du renderer de
personnage et la publication de releases stables prêtes à essayer. Tant que ce
mandat reste actif, les correctifs du renderer, leurs incréments de version et
la publication via la branche de travail et les tags `v*` peuvent être
committés, poussés et publiés après un verdict READY, sans nouvelle demande de
permission. Les limites du mandat restent celles du chantier : cela n'autorise
pas une fusion vers `master`, l'écrasement/suppression d'un tag ou d'une
release, un force push, une réécriture d'historique, la suppression d'une
branche ni le changement de secrets ou de permissions.

Demander une autorisation seulement si aucune autorisation active ne couvre
l'opération, si le périmètre ou la cible sort du mandat, ou si une opération
destructive/non réversible est nécessaire. Après READY et autorisation applicable :
stager explicitement les chemins/hunks validés, inspecter
`git diff --cached` et `git diff --cached --check`, puis vérifier qu'ils
correspondent exactement au delta audité. Tout changement inattendu du delta,
de HEAD ou de la cible Git invalide le verdict précédent : reprendre le gate.
Aucun ajout opportuniste.

`agent:startup` rappelle ce gate ; `governance:check` vérifie seulement la présence
de ses clauses essentielles dans cette source canonique. Aucun des deux scripts
ne délivre READY ni n'autorise une opération Git à la place de l'humain.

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
Zéro sous-agent est le défaut valide ; ne déléguer que si un sous-problème
indépendant apporte un gain net. Appliquer la section
[CODEX MODEL / QUOTA POLICY](#codex-model--quota-policy) ; Fast reste interdit
sauf demande humaine explicite. Le main reste intégrateur.
Tout rapport substantiel indique les sous-agents utilisés (modèle, effort,
scope, motif, utilité), ou l'absence justifiée de délégation.
