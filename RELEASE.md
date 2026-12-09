# Publication BuildPlanner

## Identité

- Dépôt GitHub : `jdtaccounts-create/BuildPlanner`
- Identifiant Tauri : `fr.moufle.buildplanner`
- Clé privée updater locale : `C:\Users\Moufle\.tauri\updater-keys\buildplanner.key`
- Clé publique updater locale : `C:\Users\Moufle\.tauri\updater-keys\buildplanner.key.pub`

Ne jamais afficher ni commiter la clé privée. La clé publique du dépôt et celle
du registre DofusCompanion doivent continuer à correspondre.

## Publication prête à tester

Le workflow `.github/workflows/release.yml` crée une Release GitHub stable et
signée quand un tag de version est poussé. Avant le tag, garder identiques les
versions de `package.json`, `package-lock.json`, `src-tauri/Cargo.toml`,
`src-tauri/Cargo.lock` et `src-tauri/tauri.conf.json`. Pour la version `0.1.1`,
le tag attendu est `v0.1.1`.

Dans les secrets Actions du dépôt BuildPlanner, `TAURI_SIGNING_PRIVATE_KEY`
doit contenir la clé privée BuildPlanner correspondante. Le secret facultatif
`TAURI_SIGNING_PRIVATE_KEY_PASSWORD` contient son mot de passe si la clé est
chiffrée. Le workflow s'arrête s'il ne trouve pas la clé principale.

Une Release stable publiée contient :

- `BuildPlanner_<version>_x64-setup.exe`
- `BuildPlanner_<version>_x64-setup.exe.sig`
- `BuildPlanner_<version>_x64_en-US.msi`
- `latest.json`

`latest.json` pointe vers le setup signé et permet au launcher de détecter la
version. Une CI verte ne remplace pas l'essai sur Windows : vérifier
l'installation, puis l'auto-update depuis le launcher.
