# Releases Windows BuildPlanner

## Publication automatique

- Chaque push d'une branche construit l'installateur NSIS Windows, puis crée
  une préversion GitHub contenant le `.exe` de ce build. Cela inclut les
  branches de travail comme `codex/...`; un tag unique
  `buildplanner-<run>-<commit>` est créé pour chaque exécution.
- Les pull requests et les exécutions manuelles gardent leur artefact Actions
  de contrôle, conservé 30 jours, sans créer de Release.
- Les préversions sont distinctes et non marquées comme la dernière version
  stable. Les Releases restent publiques tant que le dépôt est public.

Le job de publication utilise le `GITHUB_TOKEN` éphémère fourni par GitHub
Actions, avec `contents: write` limité à ce job. Il n'a pas besoin d'un PAT ni
d'un secret personnel supplémentaire. `DOFUSCOMPANION_UI_READ_TOKEN` reste
nécessaire uniquement pour télécharger la dépendance privée DofusCompanionUI
pendant le build.

## Limites du paquet actuel

L'installateur est non signé et reste une préversion de test. La configuration
Tauri CI ne produit pas les fichiers nécessaires à l'auto-update signé; la
Release sert à télécharger et installer manuellement le `.exe`. Elle ne prouve
pas le fonctionnement du renderer sur un client Windows avec Dofus installé.

Les détails opérationnels sont dans
[`.github/workflows/windows-ci.yml`](../.github/workflows/windows-ci.yml).
