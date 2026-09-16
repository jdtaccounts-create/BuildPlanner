# Tooltips simples — migration géométrique bornée, 14 septembre 2026

## Sources et portée

BuildPlanner HEAD `48deae85f88442879cb5e00019ac9eaf662e5128`, master ;
21 chemins locaux préexistants conservés. UI consommée par installation Git
normale : `806d41b738002a1e550ed772d6f6cf64b315bac3` →
`b297138a073cc1f00c1fdf026fdffdcfc375d1fa`. package.json, lock et lock installé
concordent ; aucun workspace, import source privée, dist injecté ou patch UI.

Contrat : DofusCompanionUI `docs/TOOLTIP_GEOMETRY.md`, export public
`createDcTooltipGeometry`. Base d'inventaire : préflight isolé,
relecture des templates courants et des vrais déclencheurs DOM.

**30 sites de template éligibles**, exprimés par 21 sélecteurs de déclencheurs
exacts dans `src/adapters/ui/simpleTooltipGeometry.ts`. Il ne s'agit pas de
30 instances simultanées, ni d'une migration générale des attributs title.

| Famille | Sites | Sources de déclenchement |
| --- | ---: | --- |
| Relevés principaux/secondaires, dommages/résistances | 3 | overview-stat-row (2 boucles), stat-board-row ; branche simple seulement |
| Allocation | 4 | allocation-row, Base, Parcho, actions rapides |
| Exos rapides | 1 | quick-exotic-toggle |
| Tags du build actif | 1 | dc-active-build-tag-control |
| Conditions | 2 | alerte, fermeture du panneau |
| Choix de classe | 1 | class-choice |
| Actions du header | 4 | bibliothèque, export, sauvegarde, suppression |
| Bibliothèque | 8 | import, nouveau, fermer, tags, deux budgets, reset, options sauvegarde |
| Search travaillé | 6 | filtre d'ouverture, fermeture des deux hosts, characteristic field, Weapon Info, nom de sort |

Exclus : chaque branche contenant des retours à la ligne, tooltips riches et
détails historiques, previews d'équipement/bibliothèque, tags des anciennes
previews, filtres détaillés différés, conflits/remplacements et fermeture
Panoplie au statut ambigu ; SpellSimulator (dont portail de descriptions),
spellzone-lab. Aucun nouveau déclencheur FM globale trouvé à migrer.
Une icône de sort dans un ancien détail ne devient pas éligible : le sélecteur
exige son appartenance à la carte Search. **Search reste NON COVERED.**

## Intégration et cycle de vie

Le portail existant conserve le choix simple `DcTooltip` / riche historique.
Les sous-éléments, texte, icône éventuelle, ancre, Frost et CSS ne changent pas.
Pour la seule branche éligible, Vue ne possède plus left/top : le contrôleur UI
mesure puis écrit width/height/left/top. Aucun algorithme d'arrondi local.
Offset UI8 conservé ; mêmes limites viewport de sécurité8 qu'avant.

L'hôte observe la taille de la tooltip, de l'ancre et de ses ancêtres ; il
regroupe les notifications resize/scroll/contenu/thème/fontes en animation
frame. Il réactualise un title réécrit par Vue uniquement dans cette branche.
Pas de réécriture identique de data-app-tooltip, évitant une boucle d'observer.
Une ancre absente, cachée ou inert, ou un retour UI `null`, ferme la tooltip.
Chaque fermeture/remplacement/démontage détruit contrôleur et observers ; les
travaux tardifs sont annulés. Aucune correction de lifecycle hors périmètre.

## Mesures runtime

Edge isolé, DPR1, 1920×1080 /2560×1440 /3840×2160, dark/light, sur Vite5175.
Requêtes d'écriture et externes bloquées ; aucun contrôle du bureau réel.
Les témoins tags/Conditions/build sauvegardé sont des états du navigateur
isolé uniquement, jamais des mutations du build Tauri ni des données AppData.

- **72 comparaisons avant/après** : nom court Noa, nom de sort le plus long par
  longueur de chaîne du corpus, longue aide « Crée un build vide… » ; gauche,
  centre, droite et inversion basse dans les six combinaisons. Branche non
  migrée conservée servant de témoin avant, même portail/CSS/texte/ancre.
  Avant : width48, height0, x48, y72 fractions sur72 boîtes avec ancres
  volontairement fractionnaires. Après : **0/0/0/0**.
- **153 mesures simples sur vrais déclencheurs**, dont 6 sur le sort Jass dans
  une vraie carte Search ; 10 ouvertures riches constatées hors opt-in.
  Tags, Allocation, exos, classes, actions, bibliothèque, Conditions, quick
  filters et Weapon Info inclus. Chaque simple mesurée utilise bien l'opt-in.
- Sur les **225 mesures simples principales** :
  `FRACTIONAL_WIDTH=0`, `FRACTIONAL_HEIGHT=0`, `FRACTIONAL_X=0`,
  `FRACTIONAL_Y=0` ; aucune boîte manquante, aucun débordement ou crop.
  Aucun retour à la ligne supplémentaire dans les72 comparaisons.
- Search/Jass : boîte52×40 ; x/y500/228 à1920,675/302 à2560,
  1025/446 à3840, identiques dark/light. Le nom accessible complet du groupe
  et le tabindex du déclencheur restent inchangés.
- Body Roboto12/500/18, padding10/12, bord1, rayon14 et Frost inchangés.
  Cinq captures transitoires différaient uniquement sur l'alpha animé de
  l'ombre pendant changement de thème ; comparaison répétée après250ms :
  **aucun delta de style**, pas de correction matérielle.
- Focus du bouton Fermer → tooltip ; fermeture Search → disparition ;
  réouverture → nouveau contrôleur valide. Mutation du nom en place → texte
  et largeur actualisés ; déplacement+scroll → position actualisée ; retrait
  de l'ancre → disparition. Tests automatisés couvrent aussi inert, absence
  de fit/null, destruction avant update et remontage.
  Dernier témoin sur code final (`final-lifecycle.json`) : resize sans réouvrir
  1920→2560, x1772→2412, boîte140×40 constante ; title explicitement vide →
  fermeture sans réutiliser le texte en cache ; réouverture100×40 entière.


Limites : les616 projections/wordings sont protégés par les tests ; cette
passe ne prétend pas remesurer exhaustivement leurs616 tooltips à chaque
résolution, ni certifier les autres portails. Aucun changement de focus/aria
ou d'activation, aucune promotion globale COVERED.

## Validations et runtime

- Ciblés tooltip/Search/Bonus/aliases/offre/modificateurs :102 tests ; initial
  défaut de compteur du test navigateur corrigé, puis ciblés validés.
- Suite complète : **308/308**, dont2 nouveaux tests tooltip ; build/typecheck
  PASS. Avertissements Vite préexistants imports mixtes/chunks volumineux.
- validate et strict : **0 strict /698 legacy /30 dynamic**, inchangés.
- boundaries, governance et diff-check PASS ; aucune baseline/fingerprint/
  allowlist éditée. npm install signale6 vulnérabilités de dépendances
  (2 modérées,4 hautes), hors de cette passe ; aucun audit-fix.
- Premier chargement navigateur bloqué par le vieux cache Vite sans export ;
  relance ciblée du seul Vite avec réoptimisation standard, package intact.
  Ensuite aucune erreur JS/unhandled rejection de la migration. Des404
  d'aliases d'icônes/snapshot optionnel existent sur le bridge navigateur ;
  hors scope et non assimilés à un échec de géométrie.
- Tauri est resté lancé, Vite5175 répond. Pas de mesure WebView2 revendiquée.

## Reprise / intégrité

Roadmap byte-identical, SHA-256
`49f055f4b7eafbc64d07a4fa06d273a1ede45401a0902ecd6230fc841b3b0d63`.
UI inchangée ; changements préexistants métier, cartes, corpus et tests
conservés. Aucun staging, commit ou push. DOCUMENTATION_DRIFT_PENDING OUI
préexistant non résolu. Aucun nouveau statut d'occurrence promu.
Contrôle additionnel sans écriture : en retirant uniquement les hunks tooltip
de cette passe en mémoire, App.vue retrouve exactement le hash de démarrage
`3d0cc78fff76c1414071fa51c75870fcba3fdc51429dccb42d1bfcaac90047b5`.

Délégation : aucun sous-agent ; migration séquentielle du portail partagé,
sélection bornée et QA intégrées par le main. Pas de Fast.

**HUMAN_VISUAL_VALIDATION_REQUIRED = OUI.** NEXT : validation humaine des seules
tooltips simples migrées. Riches, catalogue et autres corrections non démarrés.
