# Publication BuildPlanner

## Identité

- Dépôt local : `D:\GitHub\BuildPlanner`
- Dépôt GitHub prévu : `jdtaccounts-create/BuildPlanner`
- Identifiant Tauri : `fr.moufle.buildplanner`
- Clé privée updater locale : `C:\Users\Moufle\.tauri\updater-keys\buildplanner.key`
- Clé publique updater locale : `C:\Users\Moufle\.tauri\updater-keys\buildplanner.key.pub`

Ne jamais afficher ni commiter la clé privée.

## Build

```powershell
$env:Path = "$env:USERPROFILE\.cargo\bin;$env:Path"
npm run tauri -- build
```

Si Tauri produit les installateurs puis échoue sur la clé privée, signer manuellement le setup:

```powershell
npx tauri signer sign --private-key-path "C:\Users\Moufle\.tauri\updater-keys\buildplanner.key" --password "" "src-tauri\target\release\bundle\nsis\BuildPlanner_<version>_x64-setup.exe"
```

## Release GitHub

La release doit contenir:

- `BuildPlanner_<version>_x64-setup.exe`
- `BuildPlanner_<version>_x64-setup.exe.sig`
- `BuildPlanner_<version>_x64_en-US.msi`
- `latest.json`

Vérifier ensuite:

- installation par-dessus une version précédente;
- update automatique;
- absence de sync en boucle;
- absence de fallback distant pendant l'utilisation normale.
