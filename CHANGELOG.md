# Changelog

## Non publié — migration vers le launcher

- BuildPlanner lit le catalogue et les assets communs sans démarrer sa propre
  vérification DofusDB ni le moteur `DofusCompanionSync`.
- L'intégration de gestion/téléchargement de Sync et son binaire embarqué sont
  retirés de la prochaine compilation BuildPlanner.
- Le verrou commun reste utilisé pour attendre une mise à jour du launcher et
  coordonner l'updater propre à BuildPlanner.
- Les préférences du simulateur sont enregistrées dans le stockage local de
  BuildPlanner; les anciens fichiers communs sont migrés en lecture seule et
  conservés.

## 0.1.0

- Création de BuildPlanner.
- Base Tauri/Vue alignée sur le kit commun Dofus Companion.
- Synchronisation DofusDB commune via `DofusCompanionSync`.
- Recherche et sélection d'équipements par slots.
- Calcul initial des statistiques avec jets maximums.
- Bonus de panoplie simples.
