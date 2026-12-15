use tauri::Manager;

#[derive(serde::Serialize)]
struct CachedImage {
    item_id: u32,
    bytes: Vec<u8>,
}

#[derive(serde::Serialize)]
struct CachedAsset {
    file: String,
    bytes: Vec<u8>,
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
struct SharedSyncLock {
    app: String,
    pid: u32,
    #[serde(default, alias = "started_at")]
    started_at: u64,
    #[serde(alias = "heartbeat_at")]
    heartbeat_at: u64,
    phase: String,
}

#[derive(serde::Serialize)]
struct SharedSyncLockStatus {
    acquired: bool,
    lock: Option<SharedSyncLock>,
}

const SHARED_LOCK_STALE_MS: u64 = 2 * 60 * 1000;
#[cfg(target_os = "windows")]
const CHARACTER_RENDERER_EXTRACTOR_TIMEOUT_SECS: u64 = 180;
#[cfg(target_os = "windows")]
const CHARACTER_RENDERER_EXTRACTOR_SCHEMA: u64 = 3;
#[cfg(target_os = "windows")]
static CHARACTER_RENDERER_PREPARE_LOCK: std::sync::Mutex<()> = std::sync::Mutex::new(());

fn now_millis() -> Result<u64, String> {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|duration| duration.as_millis() as u64)
        .map_err(|error| error.to_string())
}

#[cfg(windows)]
fn is_process_running(pid: u32) -> bool {
    if pid == std::process::id() {
        return true;
    }
    unsafe {
        use windows_sys::Win32::Foundation::{CloseHandle, STILL_ACTIVE};
        use windows_sys::Win32::System::Threading::{
            GetExitCodeProcess, OpenProcess, PROCESS_QUERY_LIMITED_INFORMATION,
        };

        let handle = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
        if handle.is_null() {
            return false;
        }

        let mut exit_code = 0;
        let ok = GetExitCodeProcess(handle, &mut exit_code);
        let _ = CloseHandle(handle);
        ok != 0 && exit_code == STILL_ACTIVE as u32
    }
}

#[cfg(not(windows))]
fn is_process_running(pid: u32) -> bool {
    pid == std::process::id()
}

fn shared_data_dir() -> Result<std::path::PathBuf, String> {
    let local_app_data = std::env::var_os("LOCALAPPDATA")
        .map(std::path::PathBuf::from)
        .or_else(|| {
            std::env::var_os("USERPROFILE")
                .map(std::path::PathBuf::from)
                .map(|path| path.join("AppData").join("Local"))
        })
        .ok_or_else(|| "Dossier AppData local introuvable".to_string())?;
    Ok(local_app_data.join("DofusCompanionData"))
}

fn shared_json_path(key: &str) -> Result<std::path::PathBuf, String> {
    let relative = match key {
        "catalog" => ["catalog", "catalog.json"]
            .iter()
            .collect::<std::path::PathBuf>(),
        "failed-images" => ["catalog", "failed-images.json"]
            .iter()
            .collect::<std::path::PathBuf>(),
        "characteristics" => ["catalog", "characteristics.json"]
            .iter()
            .collect::<std::path::PathBuf>(),
        "effects" => ["catalog", "effects.json"]
            .iter()
            .collect::<std::path::PathBuf>(),
        "characteristic-icons" => ["catalog", "characteristic-icons.json"]
            .iter()
            .collect::<std::path::PathBuf>(),
        "characteristic-icon-aliases" => ["catalog", "characteristic-icon-aliases.json"]
            .iter()
            .collect::<std::path::PathBuf>(),
        "sync-manifest" => ["catalog", "sync-manifest.json"]
            .iter()
            .collect::<std::path::PathBuf>(),
        _ => return Err("Clé de données commune non autorisée".to_string()),
    };
    Ok(shared_data_dir()?.join(relative))
}

fn legacy_buildplanner_json_path(key: &str) -> Result<std::path::PathBuf, String> {
    let relative = match key {
        "spell-applied-buffs" => ["buildplanner", "spell-applied-buffs.json"]
            .iter()
            .collect::<std::path::PathBuf>(),
        "spell-applied-build-modifiers" => ["buildplanner", "spell-applied-build-modifiers.json"]
            .iter()
            .collect::<std::path::PathBuf>(),
        _ => return Err("Clé de préférence BuildPlanner non autorisée".to_string()),
    };
    Ok(shared_data_dir()?.join(relative))
}

fn shared_image_path(item_id: u32) -> Result<std::path::PathBuf, String> {
    Ok(shared_data_dir()?
        .join("images")
        .join("items")
        .join(format!("{item_id}.png")))
}

fn safe_png_file_name(file: &str) -> Result<String, String> {
    let path = std::path::Path::new(file);
    let name = path
        .file_name()
        .and_then(|value| value.to_str())
        .ok_or_else(|| "Nom de fichier invalide".to_string())?;
    if name != file || !name.ends_with(".png") || name.contains('/') || name.contains('\\') {
        return Err("Nom de fichier non autorisé".to_string());
    }
    Ok(name.to_string())
}

fn shared_characteristic_icon_path(file: &str) -> Result<std::path::PathBuf, String> {
    Ok(shared_data_dir()?
        .join("icons")
        .join("characteristics")
        .join(safe_png_file_name(file)?))
}

fn shared_effect_icon_path(file: &str) -> Result<std::path::PathBuf, String> {
    Ok(shared_data_dir()?
        .join("icons")
        .join("effects")
        .join(safe_png_file_name(file)?))
}

fn shared_lock_path() -> Result<std::path::PathBuf, String> {
    Ok(shared_data_dir()?.join("sync.lock"))
}

fn write_file_safely(path: &std::path::Path, bytes: &[u8]) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent).map_err(|error| error.to_string())?;
    }
    let tmp_path = path.with_extension(format!("{}.tmp", std::process::id()));
    std::fs::write(&tmp_path, bytes).map_err(|error| error.to_string())?;
    if path.exists() {
        std::fs::remove_file(path).map_err(|error| error.to_string())?;
    }
    std::fs::rename(tmp_path, path).map_err(|error| error.to_string())
}

fn read_lock_file() -> Result<Option<SharedSyncLock>, String> {
    let path = shared_lock_path()?;
    if !path.exists() {
        return Ok(None);
    }
    let text = std::fs::read_to_string(path).map_err(|error| error.to_string())?;
    serde_json::from_str(&text)
        .map(Some)
        .map_err(|error| error.to_string())
}

fn write_lock_file(lock: &SharedSyncLock) -> Result<(), String> {
    let value = serde_json::to_vec(lock).map_err(|error| error.to_string())?;
    write_file_safely(&shared_lock_path()?, &value)
}

fn is_lock_fresh(lock: &SharedSyncLock, now: u64) -> bool {
    is_process_running(lock.pid) && now.saturating_sub(lock.heartbeat_at) < SHARED_LOCK_STALE_MS
}

#[tauri::command]
fn shared_data_path() -> Result<String, String> {
    Ok(shared_data_dir()?.to_string_lossy().to_string())
}

#[cfg(target_os = "windows")]
fn validate_renderer_ids(ids: &[u32], label: &str) -> Result<Vec<u32>, String> {
    if ids.len() > 256 {
        return Err(format!("Trop d’IDs {label} pour préparer le rendu."));
    }
    let mut unique = ids.to_vec();
    unique.sort_unstable();
    unique.dedup();
    Ok(unique)
}

#[cfg(target_os = "windows")]
fn renderer_game_release(game_root: &std::path::Path) -> String {
    let raw_release = std::fs::read_to_string(game_root.join(".release.infos.json"))
        .ok()
        .and_then(|contents| serde_json::from_str::<serde_json::Value>(&contents).ok())
        .and_then(|value| {
            value
                .get("release")
                .and_then(serde_json::Value::as_str)
                .map(str::to_owned)
        })
        .unwrap_or_else(|| "unknown".to_string());
    let release: String = raw_release
        .chars()
        .take(80)
        .map(|character| {
            if character.is_ascii_alphanumeric() || matches!(character, '.' | '_' | '-') {
                character
            } else {
                '_'
            }
        })
        .collect();
    if release.is_empty() {
        "unknown".to_string()
    } else {
        release
    }
}

#[cfg(target_os = "windows")]
fn character_renderer_assets_are_cached(
    game_root: &std::path::Path,
    output_root: &std::path::Path,
    bone_ids: &[u32],
    skin_ids: &[u32],
) -> bool {
    let marker = output_root.join("renderer-extractor-version.json");
    let Ok(contents) = std::fs::read_to_string(marker) else {
        return false;
    };
    let Ok(marker) = serde_json::from_str::<serde_json::Value>(&contents) else {
        return false;
    };
    let game_release = renderer_game_release(game_root);
    if marker.get("schema").and_then(serde_json::Value::as_u64)
        != Some(CHARACTER_RENDERER_EXTRACTOR_SCHEMA)
        || marker
            .get("gameRelease")
            .and_then(serde_json::Value::as_str)
            != Some(game_release.as_str())
    {
        return false;
    }

    let content_root = output_root
        .join("Dofus_Data")
        .join("StreamingAssets")
        .join("Content");
    let data_root = content_root.join("Data");
    if [
        "bodiesdataroot.json",
        "breedsdataroot.json",
        "skinslotsrulesdataroot.json",
    ]
    .iter()
    .any(|name| !data_root.join(name).is_file())
    {
        return false;
    }

    let bones_root = content_root.join("Characters").join("Bones");
    if bone_ids.iter().any(|bone_id| {
        let name = if *bone_id == 1 {
            "1-static".to_string()
        } else {
            bone_id.to_string()
        };
        let directory = bones_root.join(name);
        !directory.join("bone.json").is_file() || !directory.join("skin.json").is_file()
    }) {
        return false;
    }

    let skins_root = content_root.join("Characters").join("Skins");
    let client_skins_root = game_root
        .join("Dofus_Data")
        .join("StreamingAssets")
        .join("Content")
        .join("Characters")
        .join("Skins");
    !skin_ids.iter().any(|skin_id| {
        let cached = skins_root.join(skin_id.to_string()).join("skin.json");
        let available = client_skins_root.join(format!("skins_assets_skin_{skin_id}.bundle"));
        !cached.is_file() && available.is_file()
    })
}

fn prepare_character_renderer_assets_sync(
    app: tauri::AppHandle,
    bone_ids: Vec<u32>,
    skin_ids: Vec<u32>,
) -> Result<Option<String>, String> {
    #[cfg(target_os = "windows")]
    {
        let _guard = CHARACTER_RENDERER_PREPARE_LOCK
            .lock()
            .map_err(|error| error.to_string())?;
        let bone_ids = validate_renderer_ids(&bone_ids, "d’os")?;
        let skin_ids = validate_renderer_ids(&skin_ids, "de skins")?;
        let local_app_data = std::env::var_os("LOCALAPPDATA")
            .map(std::path::PathBuf::from)
            .ok_or_else(|| "Dossier AppData local introuvable".to_string())?;
        let game_root = local_app_data.join("Ankama").join("Dofus-dofus3");
        let game_content = game_root
            .join("Dofus_Data")
            .join("StreamingAssets")
            .join("Content");
        if !game_content.join("Data").is_dir() {
            return Ok(None);
        }

        let output_root = app
            .path()
            .app_local_data_dir()
            .map_err(|error| error.to_string())?
            .join("character-renderer");
        std::fs::create_dir_all(&output_root).map_err(|error| error.to_string())?;
        let asset_root = output_root.join("Dofus_Data").join("StreamingAssets");
        // Avoid starting the bundled one-file extractor for classes and skins
        // already extracted from the same Dofus client release.
        if character_renderer_assets_are_cached(&game_root, &output_root, &bone_ids, &skin_ids) {
            return Ok(Some(asset_root.to_string_lossy().to_string()));
        }

        let resource = app
            .path()
            .resolve(
                "character-renderer-extractor.exe",
                tauri::path::BaseDirectory::Resource,
            )
            .map_err(|error| error.to_string())?;
        if !resource.is_file() {
            return Ok(None);
        }

        let bones = bone_ids
            .iter()
            .map(u32::to_string)
            .collect::<Vec<_>>()
            .join(",");
        let skins = skin_ids
            .iter()
            .map(u32::to_string)
            .collect::<Vec<_>>()
            .join(",");
        use std::io::Read;
        use std::process::Stdio;

        let mut command = std::process::Command::new(resource);
        command
            .arg("--client")
            .arg(&game_root)
            .arg("--output")
            .arg(&output_root)
            .arg("--bones")
            .arg(bones)
            .arg("--skins")
            .arg(skins)
            .stdout(Stdio::null())
            .stderr(Stdio::piped());
        let mut child = command
            .spawn()
            .map_err(|error| format!("Impossible de lancer l’extracteur de rendu : {error}"))?;
        let Some(mut stderr) = child.stderr.take() else {
            let _ = child.kill();
            let _ = child.wait();
            return Err("La sortie de l’extracteur de rendu est indisponible.".to_string());
        };
        let stderr_reader = std::thread::spawn(move || {
            let mut bytes = Vec::new();
            stderr.read_to_end(&mut bytes).map(|_| bytes)
        });
        let deadline = std::time::Instant::now()
            + std::time::Duration::from_secs(CHARACTER_RENDERER_EXTRACTOR_TIMEOUT_SECS);
        let status = loop {
            match child.try_wait() {
                Ok(Some(status)) => break status,
                Ok(None) if std::time::Instant::now() < deadline => {
                    std::thread::sleep(std::time::Duration::from_millis(100));
                }
                Ok(None) => {
                    let _ = child.kill();
                    let _ = child.wait();
                    let _ = stderr_reader.join();
                    return Err(format!(
                        "L’extraction du rendu 3D a dépassé {} secondes et a été arrêtée.",
                        CHARACTER_RENDERER_EXTRACTOR_TIMEOUT_SECS
                    ));
                }
                Err(error) => {
                    let _ = child.kill();
                    let _ = child.wait();
                    let _ = stderr_reader.join();
                    return Err(format!(
                        "Impossible de surveiller l’extracteur de rendu : {error}"
                    ));
                }
            }
        };
        let stderr = stderr_reader
            .join()
            .map_err(|_| "La lecture de l’erreur de l’extracteur a échoué.".to_string())?
            .map_err(|error| format!("Impossible de lire la sortie de l’extracteur : {error}"))?;
        let output = std::process::Output {
            status,
            stdout: Vec::new(),
            stderr,
        };
        if !output.status.success() {
            let detail = String::from_utf8_lossy(&output.stderr);
            return Err(if detail.trim().is_empty() {
                "L’extraction des ressources du rendu a échoué.".to_string()
            } else {
                detail.trim().to_string()
            });
        }

        if !asset_root
            .join("Content/Data/skinslotsrulesdataroot.json")
            .is_file()
        {
            return Err("L’extracteur n’a pas préparé les données de skins du rendu.".to_string());
        }
        Ok(Some(asset_root.to_string_lossy().to_string()))
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = (app, bone_ids, skin_ids);
        Ok(None)
    }
}

#[tauri::command]
async fn prepare_character_renderer_assets(
    app: tauri::AppHandle,
    bone_ids: Vec<u32>,
    skin_ids: Vec<u32>,
) -> Result<Option<String>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        prepare_character_renderer_assets_sync(app, bone_ids, skin_ids)
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
fn read_shared_json(key: String) -> Result<Option<String>, String> {
    let path = shared_json_path(&key)?;
    if !path.exists() {
        return Ok(None);
    }
    std::fs::read_to_string(path)
        .map(Some)
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn read_legacy_buildplanner_json(key: String) -> Result<Option<String>, String> {
    let path = legacy_buildplanner_json_path(&key)?;
    if !path.is_file() {
        return Ok(None);
    }
    std::fs::read_to_string(path)
        .map(Some)
        .map_err(|error| error.to_string())
}

#[tauri::command]
fn read_shared_images(item_ids: Vec<u32>) -> Result<Vec<CachedImage>, String> {
    let mut rows = Vec::new();
    for item_id in item_ids {
        let path = shared_image_path(item_id)?;
        if path.exists() {
            rows.push(CachedImage {
                item_id,
                bytes: std::fs::read(path).map_err(|error| error.to_string())?,
            });
        }
    }
    Ok(rows)
}

#[tauri::command]
fn read_shared_characteristic_icons(files: Vec<String>) -> Result<Vec<CachedAsset>, String> {
    let mut rows = Vec::new();
    for file in files {
        let safe_file = safe_png_file_name(&file)?;
        let path = shared_characteristic_icon_path(&safe_file)?;
        if path.exists() {
            rows.push(CachedAsset {
                file: safe_file,
                bytes: std::fs::read(path).map_err(|error| error.to_string())?,
            });
        }
    }
    Ok(rows)
}

#[tauri::command]
fn list_shared_effect_icons() -> Result<Vec<String>, String> {
    let dir = shared_data_dir()?.join("icons").join("effects");
    if !dir.exists() {
        return Ok(Vec::new());
    }
    let mut files = Vec::new();
    for entry in std::fs::read_dir(dir).map_err(|error| error.to_string())? {
        let path = entry.map_err(|error| error.to_string())?.path();
        if path.extension().and_then(|value| value.to_str()) != Some("png") {
            continue;
        }
        if let Some(name) = path.file_name().and_then(|value| value.to_str()) {
            files.push(name.to_string());
        }
    }
    Ok(files)
}

#[tauri::command]
fn read_shared_effect_icons(files: Vec<String>) -> Result<Vec<CachedAsset>, String> {
    let mut rows = Vec::new();
    for file in files {
        let safe_file = safe_png_file_name(&file)?;
        let path = shared_effect_icon_path(&safe_file)?;
        if path.exists() {
            rows.push(CachedAsset {
                file: safe_file,
                bytes: std::fs::read(path).map_err(|error| error.to_string())?,
            });
        }
    }
    Ok(rows)
}

#[tauri::command]
fn read_shared_sync_lock() -> Result<Option<SharedSyncLock>, String> {
    match read_lock_file()? {
        Some(lock) if is_lock_fresh(&lock, now_millis()?) => Ok(Some(lock)),
        Some(_) => {
            let _ = std::fs::remove_file(shared_lock_path()?);
            Ok(None)
        }
        None => Ok(None),
    }
}

#[tauri::command]
fn acquire_shared_sync_lock(app: String, phase: String) -> Result<SharedSyncLockStatus, String> {
    let now = now_millis()?;
    if let Some(lock) = read_lock_file()? {
        if is_lock_fresh(&lock, now) && lock.pid != std::process::id() {
            return Ok(SharedSyncLockStatus {
                acquired: false,
                lock: Some(lock),
            });
        }
    }
    let lock = SharedSyncLock {
        app,
        pid: std::process::id(),
        started_at: now,
        heartbeat_at: now,
        phase,
    };
    write_lock_file(&lock)?;
    Ok(SharedSyncLockStatus {
        acquired: true,
        lock: Some(lock),
    })
}

#[tauri::command]
fn heartbeat_shared_sync_lock(
    app: String,
    phase: String,
) -> Result<Option<SharedSyncLock>, String> {
    let now = now_millis()?;
    let mut lock = match read_lock_file()? {
        Some(lock) if lock.pid == std::process::id() || !is_lock_fresh(&lock, now) => lock,
        other => return Ok(other),
    };
    lock.app = app;
    lock.pid = std::process::id();
    lock.heartbeat_at = now;
    lock.phase = phase;
    write_lock_file(&lock)?;
    Ok(Some(lock))
}

#[tauri::command]
fn release_shared_sync_lock() -> Result<(), String> {
    if let Some(lock) = read_lock_file()? {
        if lock.pid == std::process::id() {
            let _ = std::fs::remove_file(shared_lock_path()?);
        }
    }
    Ok(())
}

#[tauri::command]
fn open_external_url(url: String) -> Result<(), String> {
    if !url.starts_with("https://dofusdb.fr/database/") {
        return Err("URL externe non autorisée".to_string());
    }

    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("rundll32")
            .args(["url.dll,FileProtocolHandler", &url])
            .spawn()
            .map_err(|error| error.to_string())?;
    }

    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(&url)
            .spawn()
            .map_err(|error| error.to_string())?;
    }

    #[cfg(all(unix, not(target_os = "macos")))]
    {
        std::process::Command::new("xdg-open")
            .arg(&url)
            .spawn()
            .map_err(|error| error.to_string())?;
    }

    Ok(())
}

#[tauri::command]
fn read_clipboard() -> Result<String, String> {
    let mut clipboard = arboard::Clipboard::new().map_err(|error| error.to_string())?;
    clipboard.get_text().map_err(|error| error.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            open_external_url,
            read_clipboard,
            shared_data_path,
            prepare_character_renderer_assets,
            read_shared_json,
            read_legacy_buildplanner_json,
            read_shared_images,
            read_shared_characteristic_icons,
            list_shared_effect_icons,
            read_shared_effect_icons,
            read_shared_sync_lock,
            acquire_shared_sync_lock,
            heartbeat_shared_sync_lock,
            release_shared_sync_lock,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
