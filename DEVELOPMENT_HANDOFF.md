# Snapshot historique — BuildPlanner

> **Document d'archive, non normatif.** Aucune section ci-dessous ne doit servir
> à décider, créer ou migrer du frontend actuel. Les impératifs et valeurs
> conservés sont des observations de leur époque, pas des règles applicables.

| Besoin actuel | Autorité à lire |
| --- | --- |
| Ordre produit | [BUILDPLANNER_PRODUCT_ROADMAP.md](BUILDPLANNER_PRODUCT_ROADMAP.md) |
| Point de reprise | [PROJECT_STATE.md](PROJECT_STATE.md) |
| Occurrences frontend BuildPlanner | [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md) |
| Contrat UI commun, méthode et statut package | Design system, registre, playbook et status DofusCompanionUI, dans l'ordre de [AGENTS.md](AGENTS.md) |
| Sorts et combat | [SPELL_RULEBOOK.md](SPELL_RULEBOOK.md), puis les listes actives qu'il désigne |

Les faits fonctionnels, techniques et renderer ci-dessous sont préservés comme
snapshot lorsqu'ils n'ont pas d'équivalent plus récent. Ils ne prévalent jamais
sur les sources ci-dessus.

## Snapshot technique

- Répertoire : `D:\GitHub\BuildPlanner`.
- Stack : Vue 3, TypeScript, Quasar, Vite, Tauri 2.
- Fichiers principaux : `src/App.vue` (état, calculs, rendu) et `src/style.css`
  (système visuel complet).
- Vérification minimale après une modification frontend : `npm run build`.
- Serveur Vite de développement : `npm run dev` ; vérifier visuellement après
  les changements CSS importants.
- Ne jamais annuler les changements non liés déjà présents dans le dépôt.

## Données locales et synchronisation

- L'application fonctionne hors ligne avec le catalogue commun situé dans
  `%LOCALAPPDATA%\DofusCompanionData`.
- Ne jamais ajouter de fallback HTTP dans l'interface : les interactions lisent
  exclusivement les données et images locales.
- La mise à jour est déléguée à `DofusCompanionSync`, puis le catalogue est
  rechargé localement. L'interface ne doit se bloquer ou se flouter que pendant
  une vraie synchronisation, jamais pour un check silencieux.
- Le catalogue actuel doit être au schéma 2 : il contient notamment
  `is_legendary` et `special_effects`. Les effets spéciaux ne doivent jamais
  disparaître lors d'un nouvel affichage ou d'une refactorisation.
- `special_effects` couvre Dofus, Prysmaradites et objets légendaires. Les
  dégâts/effets d'armes restent une catégorie distincte, affichée avant les
  effets normaux. Une arme légendaire peut contenir les deux catégories.

## Archive des règles visuelles antérieures — non normative

### Base

- Police unique : `Roboto`, via `--font`. Aucun composant ne doit basculer vers
  une police Quasar ou système différente.
- Les variables de `:root` dans `src/style.css` sont la palette canonique,
  pour les modes sombre et clair. Utiliser les variables (`--panel`, `--item`,
  `--stroke`, `--text`, `--muted`, `--accent`, etc.), jamais des correctifs de
  couleur isolés sans raison.
- Rayons canoniques : `--radius-lg: 18px`, `--radius-md: 14px`,
  `--radius-sm: 10px`. Bordures ordinaires : 1px `var(--stroke)`.
- Les halos et la bordure chromatique sont réservés aux trois grandes surfaces
  de l'application. Les sous-panneaux, cartes et boutons gardent une bordure
  simple : ne pas recréer de doubles bordures colorées.

### Marges, alignement, boutons

- La marge de référence est `--scroll-edge: 14px`. Les éléments d'une surface
  doivent être à la même distance de chaque bord. Ne pas corriger visuellement
  au pixel "au hasard" : employer les variables de marge existantes.
- Toute barre de recherche, bouton de fermeture ou panneau interne doit épouser
  ce même système de marges ; les boutons aux bords doivent être équidistants
  du haut/bas et de la gauche/droite.
- Les boutons équivalents doivent partager hauteur, rayon, bordure, fond,
  taille d'icône et centrage vertical/horizontal. Les boutons de fermeture sont
  carrés, icône blanche centrée, et réutilisent les styles existants.
- Ne pas introduire de séparateurs ou bandeaux inutiles : chaque élément doit
  justifier l'espace qu'il prend.

### Scrollbars

- Les scrollbars utilisent les variables `--scroll-*` et les sélecteurs déjà
  groupés dans `src/style.css`. Elles sont fines, sans fond visuel, et leur
  curseur est centré dans le rail.
- Réutiliser `has-scroll` et les compensations existantes plutôt que d'ajouter
  un `padding-right` local. Le contenu non scrollable garde exactement les
  mêmes marges apparentes que le contenu scrollable.
- Une carte ne reçoit un scroll interne que si elle dépasse réellement la
  hauteur disponible. Les aperçus au survol n'ont pas de limite artificielle
  de hauteur : ils doivent afficher leur contenu entier.

## Comportements UI observés au snapshot

- Un clic hors d'une recherche la ferme et vide son texte, sauf lors d'un flux
  où le filtre de slot doit rester actif. La croix dans le champ vide le texte
  mais conserve la fenêtre de recherche ouverte.
- Les recherches sont locales, chargées progressivement, et triées par niveau
  décroissant. Les listes ne doivent pas faire rendre tous les items d'un coup.
- Les cartes de résultats d'une même ligne ont la hauteur de la plus haute.
  Les sections Conditions s'ancrent en bas (`margin-top: auto`) : effets en
  haut, vide intermédiaire, conditions tout en bas.
- Les aperçus d'item au survol sont temporisés légèrement, centrés sur les
  slots et les icônes de panoplie du build, et ancrés près des icônes dans la
  fenêtre de panoplie. Ils rendent informations d'arme, dégâts/effets d'arme,
  effets, effets spéciaux et conditions.
- Les slots anneau et Dofus/trophée sont multi-emplacements : préférer un slot
  libre ; si tous sont occupés, demander explicitement lequel remplacer. Une
  Prysmaradite est autorisée uniquement sur le premier slot compatible.
- Les items avec conditions incompatibles sont nettement rouges. Les conditions
  distinguent `ET` et `OU` et montrent `Stat opérateur requis (actuel)` avec la
  valeur requise verte ou rouge. Le bouton Conditions n'affecte pas la mise en
  page des panneaux.

## Règles de calcul et d'affichage au snapshot

- Jet affiché par défaut : meilleur jet réel. Pour un malus `-5 à -4`, le
  meilleur jet est `-4`, pas `-5`.
- Afficher les plages sous la forme `min à max`, jamais `min - max` : cette
  dernière est ambiguë pour les valeurs négatives.
- Les stats normales sont blanches/noires ; les valeurs positives vertes, les
  malus rouges. Les exos sont bleus, les overs verts. La FM globale agrège les
  écarts sans les recompter dans les statistiques du stuff.
- Les icônes de statistiques proviennent du jeu/jeu de sprites local déjà
  intégré. Ne pas remettre les anciennes icônes rondes ou losangées ; vérifier
  l'icône réellement utilisée par chaque effet avant un fallback.
- `Arme de chasse` est une ligne spéciale jaune, en tête des effets si l'arme
  la possède ; le filtre associé n'accepte que vide, `0` ou `1`.
- L'ordre de présentation des statistiques est intentionnel (effets, dégâts,
  résistances) et réutilisé dans la FM globale et les bonus de panoplie.

## État du produit au snapshot

- Build local complet : équipement, jets max, forgemagie, over/exo, bonus de
  panoplie, conditions, bibliothèque locale, sauvegarde/duplication, tags,
  export/import, recherche d'équipements et filtres avancés.
- Les tags personnels sont visibles dans le panneau gauche. Les tags de budget
  sont calculés automatiquement. Le tag Multi est dérivé quand au moins deux
  éléments sont sélectionnés.
- Les cartes de panoplie, conflits d'équipement et toutes les modales suivent
  la même DA et les mêmes boutons de fermeture.

## Historique de la phase buffs, sorts et zones (clôturée)

> Cette section décrit l'état au 1er août et sert d'historique. Les tâches
> qu'elle énumère sont réalisées ou déplacées dans les fichiers actifs ci-dessous.

Le référentiel fonctionnel et visuel des cartes est désormais
`SPELL_RULEBOOK.md`. Le lire avant toute évolution de l'affichage ou du
parsing des effets de sort.

État au 1er août : le panneau **Buffs appliqués** est en place, filtrable et
persisté. Ses cumuls modifient les statistiques visibles du build (vert) et
les dégâts calculés ; le survol natif d'une stat colorée indique les buffs qui
l'expliquent. Les boucliers, renvois et soins sur l'attaquant sont exclus de la
liste. Il reste une passe sémantique à faire sur les effets réservés aux
invocations ou à d'autres entités (Lance du Forgelance, etc.), ainsi que les
sources d'équipement et une ventilation complète base/parcho/stuff au survol.

1. Réintroduire le panneau de droite dans le catalogue de sorts comme panneau
   **Buffs appliqués**. Il doit :
   - proposer une recherche locale par nom de bonus/malus, sort ou classe ;
   - présenter d'abord les buffs de la classe actuellement consultée, puis
     ceux des autres classes ;
   - inclure les sources d'équipement (Dofus, Prysmaradites, légendaires,
     effets spéciaux) ;
   - épingler clairement les buffs actifs, avec leur source et une suppression
     individuelle ;
   - n'appliquer au départ que les effets réellement applicables au lanceur,
     les effets adverses/conditionnels complexes restant visibles mais non
     activables tant qu'ils ne sont pas modélisés.
2. Les buffs appliqués s'ajoutent aux statistiques calculées du build, sans
   masquer leur provenance. Une icône/badge dans la page build doit signaler le
   nombre de buffs actifs.
3. Toute statistique modifiée par au moins un buff est colorée (au lieu du
   blanc/noir ordinaire). Son survol affiche une ventilation lisible de toutes
   ses sources : base, parchemin, équipement, panoplie, exo/over et chaque
   buff appliqué. Cette ventilation doit refléter exactement le calcul affiché.
4. Partir du laboratoire de zone existant (`/spellzone-lab`) ; ne pas le
   supprimer. Il est prometteur mais expérimental, avec quelques cas spécifiques
   encore inexacts.
5. Les cartes de sort reçoivent une mini-prévisualisation compacte à droite de
   leur en-tête (lanceur, portée et forme de zone). La vue Prévisualisation
   détaillée reste destinée à l'orientation, la cible, les obstacles et les
   cases affectées exactes.
6. Calculer les dégâts de sorts depuis les statistiques actuelles du build,
   après prise en compte des buffs appliqués.
7. Conserver comme travaux reportés les modèles 3D et équipements visibles :
   les aperçus 2D actuels restent le fallback jusqu'à une solution fiable.

## Ancien point de reprise — obsolète

> Ne pas reprendre un chantier depuis cette section. Utiliser `PROJECT_STATE.md`,
> la roadmap et le statut spécialisé actuel ; ce texte est conservé pour le
> contexte de son snapshot uniquement.

Le référentiel fonctionnel et visuel des cartes reste `SPELL_RULEBOOK.md`.
Le catalogue de sorts, le panneau **Buffs appliqués**, les sources de stat au
survol et les buffs Dofus/Prysmaradites/légendaires sont en place.

Utiliser désormais :

- `ROADMAP.md` : priorités produit actives ;
- `SPELL_IN_GAME_CHECKLIST.md` : uniquement les vérifications encore à faire
  en jeu ;
- `SPELL_FOLLOWUP_ISSUES.md` : rares cas de parsing ou de données non résolus ;
- `SPELL_AUDIT_REPORT.md` : archive, pas une todo-list.

Les prochaines évolutions privilégient le calcul de dégâts et les zones. Le
laboratoire `/spellzone-lab` est expérimental mais doit être conservé.

### Piste de rendu animé

Le rendu 2D actuel reste le fallback. Le briefing historique est désormais
versionné dans
`research/dofus-renderer-poc/docs/briefing-rendu-anime-personnages-dofus3-2026-08-08.md`.

Le dépôt contient déjà un essai isolé dans `src/App.vue` : un canvas 2D qui
rejoue un seul mesh Iop statique depuis `public/character-renderer/iop-static.json`.
Il n'est ni animé ni relié aux équipements ; le conserver comme référence,
mais ne pas l'étendre avant le POC `d3-ts-renderer`.

1. POC Live Extract validé dans `experiments/dofus-renderer-poc` : Sram femme
   Avant-gardiste, pose statique, vue trois-quarts, huit directions et
   équipements visibles. Le cas de référence est la Coiffe du Comte Harebourg
   (`14076`), la Pèlerine de Jahash (`25379`) et le Perfidoclier (`15242`).
   Le rendu lit les assets extraits du client Dofus local ; le Look canonique
   correspondant est conservé dans le POC.
2. Le POC possède un cache navigateur et un relais Vite de développement pour
   résoudre temporairement `ID d’objet → Look`. Ce relais est interdit dans le
   produit : l'application finale doit générer et lire un catalogue local,
   versionné, de correspondance `ID d’objet → skins`.
3. Les catalogues locaux Dofus `Items`, `Bodies`, `Heads`, `SkinMappings` et
   `SkinSlotsRules` ont été extraits et vérifiés. `Items` ne suffit pas seul
   (`appearanceId` vaut 0 pour plusieurs équipements visibles) : il faut
   encore identifier la table/règle de correspondance qui manque.
   Les données locales `Mounts`, `MountBones` et `RiderBones` sont également
   disponibles : une monture est le Look racine et le personnage est une
   sous-entité `MOUNT_DRIVER` avec le squelette de cavalier `2`. Le POC a
   validé l'ancrage et la pose montée, sans offset manuel.
4. Permission écrite obtenue du mainteneur `souff` dans
   https://github.com/PyDofus/d3-ts-renderer/issues/2 : « Yes you can use it. »
   Elle couvre l’usage local non commercial décrit pour BuildPlanner. Le dépôt
   ne possède toutefois pas encore de licence générale explicite ; cette
   permission ne doit pas être étendue à d’autres usages.
5. Un socle sans WebGL est déjà intégré dans BuildPlanner :
   `src/components/DofusCharacterRenderer.vue` maintient le fallback 2D et
   reçoit une requête de rendu stable construite par
   `src/domain/characterAppearance.ts`. Cette requête porte le Look local de
   la classe, la direction, les IDs d’équipement et, lorsqu’un certificat est
   reconnu, le Look monté avec le cavalier sur l’os `2`.
6. Le générateur
   `scripts/generate-character-appearance-catalog.py` produit
   `src/data/generated/characterAppearanceCatalog.ts` depuis le client Dofus
   local : 19 classes, 266 montures à Look complet et 308 métadonnées de
   montures. Pour le régénérer, utiliser l’environnement Python déjà employé
   par le POC :
   `uv --directory <clone d3-ts-renderer> run python D:/GitHub/BuildPlanner/scripts/generate-character-appearance-catalog.py`.
7. Le rendu 3D/animé reste désactivé jusqu’à la reprise volontaire de la
   Phase 3 définie dans `BUILDPLANNER_PRODUCT_ROADMAP.md`. Ne pas activer le
   relais Vite du POC dans le produit : l’association visuelle des équipements
   doit être générée localement et versionnée.
8. Audit supplémentaire du client à la version présente : sur 21 748 objets,
   1 049 portent un `appearanceId`, mais seulement deux correspondent
   directement aux 182 enregistrements de `AppearancesDataRoot`. Les trois
   objets de référence (14076, 25379, 15242) ont `appearanceId = 0`. Cette
   donnée ne peut donc pas fournir la correspondance générale objet → skins.
   Le dépôt public `PyDofus/d3-ts-renderer` n’expose toujours pas de fichier
   ni champ de licence générale ; l’autorisation explicite pour l’usage
   BuildPlanner est toutefois documentée au point 4 et ne doit pas être
   extrapolée.
9. La demande publiée par `jdtaccounts-create` le 8 août 2026 a reçu une
   réponse positive dans https://github.com/PyDofus/d3-ts-renderer/issues/2.
   Conserver le renderer dans le POC jusqu’à la Phase 3 : la priorité produit,
   et non une réponse de licence en attente, motive ce report.

Ne pas repartir sur AssetRipper, BepInEx, doduda ou une reconstruction Unity
complète sans échec documenté de cette piste principale.
