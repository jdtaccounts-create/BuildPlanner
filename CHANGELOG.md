# Changelog

## 0.1.9 — 15 décembre 2026

- BuildPlanner lit le catalogue et les assets communs sans démarrer sa propre
  vérification DofusDB ni le moteur `DofusCompanionSync`.
- L'intégration de gestion/téléchargement de Sync et son binaire embarqué sont
  retirés de BuildPlanner.
- Le verrou commun sert à attendre la fin d'une synchronisation lancée par le
  launcher. Le launcher contrôle aussi les mises à jour de BuildPlanner; cette
  application ne vérifie ni ne lance sa propre mise à jour.
- Les préférences du simulateur sont enregistrées dans le stockage local de
  BuildPlanner; les anciens fichiers communs sont migrés en lecture seule et
  conservés.
- L'extracteur résout les pointeurs Unity des animations, écrit les octets
  binaires `.dat` et invalide l'ancien cache d'assets.
- Les artefacts de mise à jour restent signés pour le launcher; le workflow
  publie le setup, le MSI et `latest.json`.

## 0.1.0

- Création de BuildPlanner.
- Base Tauri/Vue alignée sur le kit commun Dofus Companion.
- Synchronisation DofusDB commune via `DofusCompanionSync`.
- Recherche et sélection d'équipements par slots.
- Calcul initial des statistiques avec jets maximums.
- Bonus de panoplie simples.
