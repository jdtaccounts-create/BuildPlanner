# Modèle d'opération — ChatGPT, Codex et sous-agents

## Principe de continuité

Le repo, et non la mémoire croisée des conversations, porte l'état durable.
L'autorité des sources et la règle de clôture sont définies dans
[AGENTS.md](../AGENTS.md#autorité-documentaire-et-clôture-de-jalon) ;
[PROJECT_STATE.md](../PROJECT_STATE.md) porte la reprise et le NEXT actifs.
La clôture documentaire d'un checkpoint exige les mises à jour canoniques
requises et leurs validations, ou le signalement explicite de tout
`DOCUMENTATION_DRIFT_PENDING` restant : ce signalement permet un checkpoint
borné, pas de déclarer toute la documentation clôturée. Une nouvelle conversation
ne déduit jamais ces faits d'un ancien handoff collé.

## Rôles

| Rôle | Responsabilité |
| --- | --- |
| ChatGPT | Pilotage, arbitrage produit/DA/architecture et formulation des mandats. Toute décision durable rejoint le repo. |
| Codex main | Audit factuel, intégration, modifications, validations, statut canonique et opérations Git finales. |
| Sous-agent | Inventaire ou analyse isolable, par défaut en lecture seule. Son rapport est une preuve auxiliaire, jamais une autorité finale. |

## Politique durable V3 — décision humaine du 23 septembre 2026

La politique optimise qualité, quota, vitesse utile, traçabilité et simplicité.
Elle recommande des choix sans modifier les réglages Codex de l'utilisateur.

### Modèle du main et liberté utilisateur

- **Défaut du projet : GPT-6 Luna (`gpt-6-luna`), effort Medium.** Utiliser Luna
  pour le travail ordinaire, borné, lecture seule, documentaire, les tests et
  les petits correctifs.
- **Escalade justifiée : GPT-6 Sol (`gpt-6-sol`)** pour un raisonnement, une
  architecture, un refactor, un diagnostic ou une certification réellement
  complexes. Medium reste le défaut ; High seulement si la difficulté le
  justifie.
- **GPT-6 Astra (`gpt-6-astra`) : exceptionnel, jamais par défaut.** Son usage
  exige une autorisation humaine explicite et fraîche avant sélection, et un
  bénéfice attendu face à Sol qui justifie matériellement le coût/quota.
  L'importance, la taille du prompt ou le mot « audit/certification » ne sont
  pas des motifs suffisants.
- GPT-5.6 n'est qu'un fallback lorsqu'une raison concrète montre qu'un modèle
  précis de cette famille est plus adapté ou plus économique. Ne pas inventer
  de modèle GPT-6 Terra.
- Effort : Low pour une tâche mécanique simple ; Medium par défaut ; High pour
  une complexité réelle ; xhigh/max uniquement avec forte justification et
  autorisation humaine préalable lorsque l'usage est coûteux ou soumis à
  approbation. Ne jamais augmenter l'effort du seul fait que la demande est
  longue ou intitulée audit/certification.
- Le modèle actif est choisi par l'humain dans l'interface Codex. L'agent ne
  peut ni le changer ni prétendre l'avoir fait ; startup et governance ne
  cherchent pas à inspecter un réglage UI inaccessible. Si une escalade
  coûteuse est envisagée, rapporter d'abord le modèle/effort actuel si connu,
  la recommandation et son motif, puis attendre l'autorisation requise.
- **Fast : interdit sauf demande humaine explicite.** Cette règle concerne les
  choix contrôlables par le projet ou l'agent et ne prétend pas contrôler une
  couche serveur non exposée.

### Diagnostic de délégation

**Avant toute tâche substantielle, le main évalue brièvement s'il existe un
sous-problème réellement indépendant qui gagnerait à être délégué.** Il prend
en compte la preuve attendue, le coût de contexte et le travail d'intégration.
Le diagnostic ne requiert ni long exposé, ni raisonnement privé détaillé.

**0 sous-agent est un résultat parfaitement valide**, notamment pour une tâche
locale ou séquentielle. Ne pas déléguer sans gain indépendant identifiable ; ne
pas omettre le diagnostic au motif que le main peut tout réaliser seul.

### Routage des enfants

Lorsqu'une délégation est utile et qu'un modèle explicite peut être choisi,
choisir le modèle et l'effort selon la tâche. Ne pas laisser un enfant hériter
du main coûteux par simple commodité ; ne pas escalader automatiquement.

| Sous-problème indépendant | Modèle recommandé | Effort recommandé |
| --- | --- | --- |
| Lecture massive, recherche de références, inventaire filesystem/documentaire, extraction de faits, cartographie, historique simple, classification mécanique, comparaison volumineuse peu ambiguë | `gpt-6-luna` | medium par défaut ; high seulement si le volume/raisonnement le justifie |
| Analyse intermédiaire, compréhension de code non triviale, comparaison architecturale bornée, diagnostic de tests ou hypothèse technique à raisonner | `gpt-6-sol` | medium par défaut ; high si la difficulté le justifie |
| Problème réellement indépendant et exceptionnellement difficile dont le gain justifie le coût Astra | `gpt-6-astra`, uniquement après autorisation humaine explicite et fraîche | effort justifié par la tâche ; aucun héritage automatique |

Aucun sous-agent n'est le choix par défaut. Déléguer seulement lorsqu'un
sous-problème indépendant apporte un gain net ; ne pas multiplier les enfants
pour contre-audits redondants ou pour remplir un quota. Un sous-agent Astra
nécessite lui aussi une autorisation humaine explicite et fraîche.

Un main Astra ne justifie jamais, à lui seul, un enfant Astra. Les recommandations
restent subordonnées aux modèles, efforts et outils réellement disponibles.

### Contexte et contrat de délégation

Chaque demande transmet seulement le contexte nécessaire : objectif précis,
question à résoudre, fichiers/dossiers autorisés, contraintes, lecture ou
écriture, interdictions, format attendu et incertitudes pertinentes. Éviter la
copie automatique de tout l'historique du main ; préférer un contexte réduit
lorsque l'outil le permet.

**Isolation de contexte ne signifie pas isolation filesystem.** Les enfants
peuvent partager le workspace : les protections d'écriture s'appliquent même
avec un fork de contexte isolé.

Le rapport d'un enfant emploie : `FACTS`, `EVIDENCE path:line`, `INFERENCES`,
`DECISION_REQUIRED`, `UNRESOLVED`. Le main relit les fichiers critiques et
vérifie les éléments nécessaires à sa conclusion ; ce rapport reste une preuve
auxiliaire, jamais une source de vérité autonome.

### Fan-out et récursion

| Cas | Fan-out indicatif après diagnostic |
| --- | --- |
| Petite modification locale, moins d'environ cinq fichiers réellement pertinents, tâche séquentielle ou aucun sous-problème indépendant | 0 |
| Gros inventaire, recherche massive ou audit d'un sous-arbre indépendant | 1 |
| Deux branches réellement indépendantes | 2 |
| Vrai chantier multi-repo ou multi-famille | 3 maximum habituel |

Plus de trois exige une justification explicite du gain par le main, dans les
limites techniques de la session. Ce ne sont pas des quotas à remplir : aucun
fan-out massif « au cas où », ni lectures dupliquées sans contre-audit défini.

**Pas de récursion par défaut : un sous-agent ne crée pas ses propres
sous-agents.** Une exception exige l'autorisation explicite du main, pour un
sous-problème exceptionnel et borné. Le main fixe le périmètre et le nombre
total d'enfants, garde la responsabilité de leur coût et les inclut dans la
trace finale. Cette autorisation ne contourne aucune restriction de la session.

### Frontières et intégration

Sous-agents **READ-ONLY par défaut**. Ne jamais leur déléguer décision
DA/produit/humaine, staging, commit, push, release, changement de version,
reset, rollback, suppression destructive, migration de données, secrets,
conflit Git ou modification concurrente d'un même fichier. Les données
QuestPlanner curatées restent protégées : aucun mandat délégué sans autorisation
humaine spécifique, aucune autorité finale transférée à un enfant.

Une écriture par sous-agent est exceptionnelle : périmètre totalement disjoint,
modification mécanique, décision déjà prise, aucun conflit possible et relecture
intégrale du diff par le main. Un sous-agent ne commit ni ne push.

**Le main reste intégrateur et responsable** de la synthèse, de la lecture des
fichiers critiques, des décisions techniques permises, des demandes de décisions
humaines, de la modification finale, des tests, de l'inspection du diff et des
opérations Git autorisées. Ces responsabilités ne sont pas transférées aux enfants.

### Traçabilité obligatoire

Tout rapport final d'une tâche substantielle contient une courte section
**Sous-agents**, y compris sans délégation. Pour chaque enfant utilisé, indiquer
uniquement modèle, effort, scope, motif et utilité effective. Exemples :

- GPT-6 Luna/Medium — inventaire de 74 fichiers ; motif : lecture indépendante ;
  utile : références mortes identifiées.
- GPT-6 Sol/High — audit indépendant du parseur ; motif : diagnostic non trivial ;
  utile : hypothèse confirmée.
- Aucun — tâche séquentielle/localisée ; aucun gain de parallélisation attendu.

Ne pas exposer de chain of thought, de raisonnement privé détaillé ni les prompts
internes complets. La trace décrit les moyens utilisés et leur résultat.

### Tests proportionnés au risque

Pendant une petite itération locale, commencer par les tests ciblés pertinents.
Ne pas lancer mécaniquement toute la suite si elle n'apporte aucune preuve
supplémentaire utile.

Prévoir une validation plus large, voire complète selon le périmètre et le
risque, aux checkpoints, lors d'un changement transverse, de contrat partagé,
de validateur, d'infrastructure, d'un refactor large ou d'un risque élevé.
Avant commit, exécuter les contrôles exigés par la gouvernance ou le mandat.
Une passe purement documentaire peut se limiter aux contrôles documentaires et
de gouvernance pertinents, sans rebuild produit, sauf exigence contraire.

**Toute validation explicitement imposée par AGENTS.md, un mandat ou une source
canonique reste obligatoire.** La proportionnalité ne permet ni de sauter un
contrôle requis, ni d'affaiblir un test, une baseline ou une certification pour
obtenir un résultat vert.

## Capacités observées — distinctes de la politique

L'audit du 6 septembre 2026 a confirmé Astra et la délégation explicite à Luna
dans l'environnement de cette tâche. Ce constat daté n'est pas une contrainte
normative ni une garantie de disponibilité future.

Les versions CLI/Desktop, modèles, efforts, modes de fork et limites simultanées
changent. Vérifier les capacités exposées lorsqu'une action en dépend ; ne pas
encoder un numéro de version ou une limite de session comme vérité permanente.
Une configuration globale, un cache de modèles et les métadonnées effectives
d'une conversation sont des preuves distinctes, pas interchangeables. Ne pas
inventer une détection de modèle ni modifier automatiquement la configuration.

Les scripts de startup/gouvernance peuvent vérifier les sources et rappeler
la politique ; ils ne doivent imposer aucun modèle/effort, échouer selon le
modèle actif ni considérer zéro sous-agent comme une erreur.

Références officielles consultées le 6 septembre 2026 :
[modèles](https://learn.chatgpt.com/docs/models),
[sous-agents et héritage](https://learn.chatgpt.com/docs/agent-configuration/subagents),
[Astra : délégation et tests proportionnés](https://developers.openai.com/api/docs/guides/latest-model).
Le routage et les efforts recommandés ci-dessus sont la décision du projet,
pas une obligation universelle attribuée à OpenAI.

## Procédure pour une nouvelle conversation ChatGPT

Avant un mandat produit important, ChatGPT lit `PROJECT_STATE.md`, `AGENTS.md`,
la roadmap et la source spécialisée pertinente dans le repo actuel. Il ne se
fonde pas sur un ancien handoff. Toute décision prise est demandée à Codex main
avec le document de statut à mettre à jour ; elle n'est considérée durable
qu'après intégration et validation dans le repo.
