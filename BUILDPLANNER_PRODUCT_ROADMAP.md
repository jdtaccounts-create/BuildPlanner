# BuildPlanner — Product Roadmap

> **Statut :** roadmap produit maîtresse. Dernière mise à jour : **20 août 2026**.
>
> Elle synthétise l’ordre produit et renvoie vers les sources spécialisées. Elle ne crée ni statut ni engagement absent de ces sources.

## 1. Rôle du document

Cette roadmap est le point de reprise produit maître. Les détails fonctionnels, techniques et visuels restent dans leurs sources spécialisées. Elle ne remplace pas le design system, le frontend playbook, IMPLEMENTATION_STATUS.md, les rulebooks/checklists ou les briefings détaillés.

## 2. Priorité globale

1. **Phase 1 — frontend :** terminer la conformité frontend de BuildPlanner selon le [frontend playbook](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/docs/DOFUS_APP_FRONTEND_PLAYBOOK.md), le design system et son registre communs, puis son statut d'occurrences [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md). Le [status UI](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/docs/IMPLEMENTATION_STATUS.md) décrit uniquement le package commun.
2. **Phase 2 — finition fonctionnelle :** une fois le frontend déclaré conforme selon sa définition de DONE, terminer les travaux combat, sorts, dégâts et zones encore ouverts.
3. **Phase 3 — renderer personnage :** reprendre ensuite le renderer 3D animé des personnages.

Le renderer personnage n’est pas concurrent de la conformité frontend ni de la finition fonctionnelle.

## 3. État fonctionnel confirmé

- **Construction de build :** équipement par slots, jets maximums, forgemagie, over/exo, conditions, bonus de panoplie, bibliothèque locale, sauvegarde/duplication, tags, import/export, recherche et filtres avancés. Voir [DEVELOPMENT_HANDOFF.md](DEVELOPMENT_HANDOFF.md).
- **Données locales :** synchronisation commune, assets locaux et effets spéciaux Dofus/Prysmaradites/légendaires sont documentés dans le handoff.
- **Sorts :** catalogue de sorts, buffs appliqués, sources de statistiques au survol et sources Dofus/Prysmaradites/légendaires sont indiqués comme en place. Le contrat détaillé reste [SPELL_RULEBOOK.md](SPELL_RULEBOOK.md).
- **Audit de données :** l’audit couvre les 19 classes et les effets principaux connus ; ses limites assumées sont archivées dans [SPELL_AUDIT_REPORT.md](SPELL_AUDIT_REPORT.md).

Cette synthèse reprend uniquement des réalisations explicitement affirmées par les sources ; elle ne les déduit pas du code.

## 4. Fonctionnalités actives à terminer en Phase 2

### Combat / dégâts

- Finaliser la formule de dégâts sur mannequin.
- Connecter la bascule **Base / Calculés** à ce calcul.
- Finaliser les derniers contrôles de buffs : exclusions liées au lanceur et validation des buffs conditionnels d’équipements.
- Stabiliser ensuite les contrôles temporaires de la page Sorts.

Source : [ROADMAP.md](ROADMAP.md).

### Zones

- Fiabiliser puis intégrer le laboratoire de zone à la prévisualisation.
- Ajouter la mini-prévisualisation lanceur / portée / zone dans l’en-tête des cartes de sorts, si cette priorité est toujours retenue au moment de la Phase 2.

Source : [ROADMAP.md](ROADMAP.md). Le laboratoire reste expérimental dans le [handoff](DEVELOPMENT_HANDOFF.md).

### Données de sorts / combat

- Vérifier en jeu les durées et effets internes restant dans [SPELL_IN_GAME_CHECKLIST.md](SPELL_IN_GAME_CHECKLIST.md).
- Résoudre les cas ciblés de [SPELL_FOLLOWUP_ISSUES.md](SPELL_FOLLOWUP_ISSUES.md).
- Finir l’audit des invocations, notamment les PV/grades Osamodas, et les effets internes Huppermage/Forgelance.

Le [SPELL_RULEBOOK.md](SPELL_RULEBOOK.md) reste le contrat fonctionnel ; il ne transforme pas ces incertitudes en règles inventées.

## 5. Frontend / design system — Phase 1 active

L’avancement détaillé des occurrences et compositions BuildPlanner est exclusivement dans [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md). Le [status UI](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/docs/IMPLEMENTATION_STATUS.md) décrit l'état du package commun, sans occurrence ni dette applicative. La méthode, la validation humaine et le DONE frontend sont dans le [frontend playbook](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/docs/DOFUS_APP_FRONTEND_PLAYBOOK.md). Cette roadmap ne les recopie pas.

## 6. Renderer personnage — Phase 3 / Deferred

Un POC isolé existe déjà : Look local, pose statique, huit directions, équipement de démonstration et monture. Les détails techniques restent dans [research/dofus-renderer-poc/README.md](research/dofus-renderer-poc/README.md).

La permission écrite pour l’usage BuildPlanner décrit dans [l’issue #2](https://github.com/PyDofus/d3-ts-renderer/issues/2) a été obtenue : le mainteneur souff a répondu « Yes you can use it. ». Cette permission couvre l’application desktop non commerciale, locale, sans redistribution des assets client ni appel runtime à un service de rendu distant, tels que décrits dans l’issue. Le dépôt d3-ts-renderer ne possède toutefois pas encore de licence générale explicite ; cette permission spécifique ne vaut ni licence générale ni autorisation pour d’autres usages.

Le chantier est **DEFERRED** uniquement par ordre produit volontaire : frontend → finition fonctionnelle → renderer personnage. Les travaux restant, à reprendre seulement en Phase 3, sont le mapping local objet/familier/monture vers skins et les mesures d’assets, cache, mémoire et coût des canvases.

## 7. Recherche et travaux différés

- **Liquid Glass avancé : RECHERCHE / DEFERRED.** SDF, raffinements optiques, blur multipass, Fresnel, morphing et WebGPU du [briefing Liquid Glass](research/liquid-glass/lab/docs/briefing-liquid-glass.md) ne sont pas un prérequis pour terminer BuildPlanner. Les contrats canoniques actuels restent la référence jusqu’à l’ouverture explicite d’un chantier technique dédié.
- **Skin Studio : intention / idéation.** Les données de corps, visages et palettes sont préparées, mais aucun périmètre produit n’est validé.
- Les portails Eliotrope, réseaux de bombes Roublard, logiques Écaflip très contextuelles et l’API Barbofus restent volontairement différés selon [ROADMAP.md](ROADMAP.md).

## 8. Documents sources et autorité

| Document | Rôle après consolidation |
| --- | --- |
| Ce document | Ordre global et état produit synthétique. |
| [ROADMAP.md](ROADMAP.md) | Backlog détaillé combat/sorts et dépendances renderer ; il suit cette priorité globale. |
| [SPELL_RULEBOOK.md](SPELL_RULEBOOK.md) | Contrat fonctionnel des sorts. |
| [SPELL_IN_GAME_CHECKLIST.md](SPELL_IN_GAME_CHECKLIST.md) | Validations en jeu restantes. |
| [SPELL_FOLLOWUP_ISSUES.md](SPELL_FOLLOWUP_ISSUES.md) | Cas ciblés de données/parsing non résolus. |
| [DEVELOPMENT_HANDOFF.md](DEVELOPMENT_HANDOFF.md) | Snapshot produit/technique utile ; ses règles frontend historiques sont remplacées par le système commun. |
| [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md) | État actuel des compositions, occurrences et chantiers frontend BuildPlanner. |
| [Frontend docs](https://github.com/jdtaccounts-create/DofusCompanionUI/tree/master/docs) | Sources spécialisées de la Phase 1. |
| [POC renderer](research/dofus-renderer-poc/README.md) et [note de permission](LICENSE_REQUEST_DRAFT.md) | Sources spécialisées de la Phase 3. |
| Rapports d’audit, changelog et ancien README | Archives ou présentation ; ils ne prévalent pas sur une source plus récente. |

## 9. Règle de mise à jour

Lorsqu’un jalon produit change, mettre à jour cette roadmap **et** le document spécialisé concerné. Une décision ne doit jamais rester uniquement dans un chat.
