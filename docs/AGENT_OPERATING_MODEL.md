# Modèle d'opération — ChatGPT, Codex et sous-agents

## Principe de continuité

Le repo, et non la mémoire croisée des conversations, porte l'état durable.
Une décision importante met à jour code ou document spécialisé, son statut,
[PROJECT_STATE.md](../PROJECT_STATE.md) si la reprise change, les validations,
puis le commit. Une nouvelle conversation ne déduit jamais ces faits d'un ancien
handoff collé.

## Rôles

| Rôle | Responsabilité |
| --- | --- |
| ChatGPT | Pilotage, arbitrage produit/DA/architecture et formulation des mandats. Toute décision durable rejoint le repo. |
| Codex main | Audit factuel, intégration, modifications, validations, statut canonique et opérations Git finales. |
| Sous-agent | Inventaire ou analyse isolable, par défaut en lecture seule. Son rapport est une preuve auxiliaire, jamais une autorité finale. |

## Politique modèle et Fast

### Configuration par défaut recommandée

- Codex main pour le travail BuildPlanner ordinaire : `gpt-5.6-terra`, effort
  **high**.
- L'utilisateur peut volontairement choisir un autre modèle ou effort pour une
  session ou un chantier, par exemple `gpt-5.6-sol` avec un effort supérieur
  (dont **ultra**) ou Terra avec `xhigh`. Cet override est légitime : ce n'est
  ni une violation de gouvernance, ni un warning, ni une configuration à
  corriger automatiquement. Il ne change ni les règles BuildPlanner, ni les
  sources de vérité, ni la politique de délégation.
- Sous-agent de lecture/inventaire : `gpt-5.6-luna` de préférence.
- Sous-agent Terra : seulement si son raisonnement autonome le justifie ; ne
  jamais escalader automatiquement vers Sol.
- **Fast : interdit.** Ne jamais sélectionner Fast, le demander comme fallback
  ou déléguer pour la seule vitesse.

### Capacité réellement observée le 31 août 2026

- L'environnement expose des sous-agents, le choix explicite Terra/Luna et les
  efforts de raisonnement pour les sous-agents ; sans choix, un sous-agent
  hérite du modèle et du contexte du main.
- Le CLI local accepte un modèle et des overrides de configuration par
  invocation. Aucun réglage persistant propre à ce dépôt n'a été trouvé ; la
  configuration locale de Codex est globale et n'a pas été modifiée.
- La configuration globale lue annonce Terra avec effort `xhigh`. Elle ne
  prouve pas le réglage de la conversation Desktop active et reste une
  configuration valide si l'utilisateur l'a choisie. Le repo ne peut ni imposer
  Terra High, ni corriger automatiquement le modèle ou l'effort du main.
- Fast est techniquement une capacité de l'application. Cette politique interdit
  toute sélection contrôlable par le projet ou l'agent, mais ne prétend pas
  contrôler une couche serveur non exposée.

La documentation officielle OpenAI décrit Terra comme le compromis
intelligence/coût et Luna comme l'option efficace pour le volume ; elle rend
aussi l'effort de raisonnement explicite. Voir [Model guidance](https://developers.openai.com/api/docs/guides/latest-model).

## Politique de sous-agents

Par défaut : **0 sous-agent**. Avant toute délégation, le main formule le gain
indépendant attendu. Sans réponse claire, il ne délègue pas.

Le modèle d'un sous-agent dépend de sa tâche, pas du modèle ou de l'effort du
main. Lorsqu'un choix explicite est disponible, ne pas recopier automatiquement
le modèle du main : Luna reste adapté à une grosse lecture/inventaire même avec
un main Sol, et Terra peut traiter un sous-problème indépendant plus exigeant
si cela est justifié.

| Cas | Fan-out par défaut |
| --- | --- |
| Tâche locale, moins d'environ cinq fichiers, changement séquentiel | 0 |
| Gros inventaire ou sous-arbre documentaire indépendant | 1 |
| Deux périmètres indépendants | 2 |
| Audit réellement multi-repo ou multi-famille | 3 maximum |

Plus de trois demande une justification explicite. Ne pas dupliquer les mêmes
lectures sans contre-audit défini.

Ne jamais déléguer décision DA/produit/humaine, commit, push, staging, reset,
rollback, suppression destructive, migration de données, secrets, release,
version, conflit Git ou modification concurrente d'un même fichier. QuestPlanner
curaté ne se délègue jamais sans mandat humain spécifique.

Une écriture par sous-agent est exceptionnelle : scope totalement disjoint,
changement mécanique, contrat déjà décidé et relecture intégrale du diff par le
main. Un sous-agent ne commit ni ne push.

## Contrat de délégation

Chaque demande précise : objectif, fichiers/dossiers autorisés, lecture ou
écriture, interdictions, question à résoudre, format attendu et incertitude.
Le rapport emploie : `FACTS`, `EVIDENCE path:line`, `INFERENCES`,
`DECISION_REQUIRED`, `UNRESOLVED`.

## Procédure pour une nouvelle conversation ChatGPT

Avant un mandat produit important, ChatGPT lit `PROJECT_STATE.md`, `AGENTS.md`,
la roadmap et la source spécialisée pertinente dans le repo actuel. Il ne se
fonde pas sur un ancien handoff. Toute décision prise est demandée à Codex main
avec le document de statut à mettre à jour ; elle n'est considérée durable
qu'après intégration et validation dans le repo.
