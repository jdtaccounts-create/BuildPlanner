#!/usr/bin/env python3
"""Extract only the Dofus 3 character resources requested by BuildPlanner.

The input is the player's installed client. Nothing from the client is bundled
with the application or sent over the network. The output follows the folder
layout consumed by d3-ts-renderer.
"""

from __future__ import annotations

import argparse
import importlib
import importlib.machinery
import json
import math
import re
import shutil
import sys
import types
from pathlib import Path
from typing import Any

import UnityPy

# Dofus 3 bundles omit their Unity engine version. Keep UnityPy's required
# fallback aligned with the version recorded by the generated appearance data.
DOFUS_UNITY_VERSION = "6000.3.16f1"
UnityPy.config.FALLBACK_UNITY_VERSION = DOFUS_UNITY_VERSION


def load_texture_image_decoder() -> Any:
    """Load UnityPy's texture converter without initializing its audio exports.

    UnityPy.export.__init__ eagerly imports AudioClipConverter, which loads
    FMOD even though this extractor only decodes textures. FMOD is not needed
    here and its native DLL is not part of this application. Register the
    export directory as a lightweight package so the texture converter can be
    imported directly.
    """
    package_name = "UnityPy.export"
    package_paths = [str(Path(path) / "export") for path in UnityPy.__path__]
    if not package_paths:
        raise ImportError("UnityPy export package path is unavailable.")

    export_package = types.ModuleType(package_name)
    export_package.__package__ = package_name
    export_package.__path__ = package_paths
    export_spec = importlib.machinery.ModuleSpec(package_name, loader=None, is_package=True)
    export_spec.submodule_search_locations = package_paths
    export_package.__spec__ = export_spec
    sys.modules[package_name] = export_package

    converter = importlib.import_module(f"{package_name}.Texture2DConverter")
    return converter.get_image_from_texture2d


get_image_from_texture2d = load_texture_image_decoder()


EXTRACTOR_SCHEMA = 3
DATA_ROOTS = (
    "bodiesdataroot",
    "breedsdataroot",
    "skinslotsrulesdataroot",
)
ID_LIST = re.compile(r"^[0-9]+(?:,[0-9]+)*$")
BONE_NAME = re.compile(r"^(?:[0-9]+|1-static)$")


def parse_ids(value: str, label: str) -> list[int]:
    if not value:
        return []
    if not ID_LIST.fullmatch(value):
        raise ValueError(f"Liste d’IDs {label} invalide.")
    return sorted({int(part) for part in value.split(",") if int(part) > 0})


def release_version(client_root: Path) -> str:
    release_file = client_root / ".release.infos.json"
    if not release_file.is_file():
        return "unknown"
    try:
        release = json.loads(release_file.read_text(encoding="utf-8"))
        value = str(release.get("release", "unknown"))
        return re.sub(r"[^A-Za-z0-9._-]", "_", value)[:80] or "unknown"
    except (OSError, ValueError, TypeError):
        return "unknown"


def data_bundle_root(client_root: Path) -> Path:
    return client_root / "Dofus_Data" / "StreamingAssets" / "Content" / "Data"


def sanitize_json(value: Any) -> Any:
    """Normalize Unity values to strict JSON-compatible data.

    Unity assets sometimes encode unset bounds with NaN or Infinity. Python's
    json encoder emits those as bare tokens by default, which browsers reject
    as invalid JSON. Null preserves the unset value while remaining valid JSON.
    """
    if isinstance(value, float):
        return value if math.isfinite(value) else None
    if isinstance(value, dict):
        return {str(key): sanitize_json(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [sanitize_json(item) for item in value]
    if isinstance(value, (bytes, bytearray, memoryview)):
        return list(value)
    if hasattr(value, "tolist"):
        return sanitize_json(value.tolist())
    if hasattr(value, "item"):
        return sanitize_json(value.item())
    return value


def json_default(value: Any) -> Any:
    normalized = sanitize_json(value)
    if normalized is not value:
        return normalized
    raise TypeError(f"Type Unity non sérialisable : {type(value).__name__}")


def write_json(destination: Path, value: Any) -> None:
    temporary = destination.with_name(f"{destination.name}.tmp")
    temporary.write_text(
        json.dumps(
            sanitize_json(value),
            separators=(",", ":"),
            default=json_default,
            allow_nan=False,
        ),
        encoding="utf-8",
    )
    temporary.replace(destination)


def resolve_datacenter_references(value: Any, references: dict[int, Any], active: frozenset[int] = frozenset()) -> Any:
    """Turn Unity managed references and serialized key/value maps into JSON."""
    if isinstance(value, dict):
        if set(value) == {"rid"}:
            rid = int(value["rid"])
            if rid in active or rid not in references:
                return None
            return resolve_datacenter_references(references[rid], references, active | {rid})
        if len(value) == 2 and "m_keys" in value and "m_values" in value:
            keys = value["m_keys"]
            values = value["m_values"]
            return {
                str(key): resolve_datacenter_references(item, references, active)
                for key, item in zip(keys, values, strict=True)
            }
        return {
            str(key): resolve_datacenter_references(item, references, active)
            for key, item in value.items()
            if key != "references"
        }
    if isinstance(value, list):
        return [resolve_datacenter_references(item, references, active) for item in value]
    return value


def extract_datacenter(client_root: Path, output_root: Path, stem: str) -> None:
    data_dir = data_bundle_root(client_root)
    bundle = data_dir / f"data_assets_{stem}.asset.bundle"
    if not bundle.is_file():
        raise FileNotFoundError(f"Bundle Dofus manquant : {bundle.name}")

    inputs = [str(bundle)]
    monoscript = next(data_dir.glob("*monoscripts.bundle"), None)
    if monoscript is not None:
        inputs.append(str(monoscript))
    environment = UnityPy.load(*inputs)
    root = next(iter(environment.container.values())).deref().parse_as_dict()
    raw_references = root.get("references", {}).get("RefIds", [])
    references = {
        int(entry["rid"]): entry["data"]
        for entry in raw_references
        if isinstance(entry, dict) and entry.get("rid") is not None and isinstance(entry.get("data"), dict)
    }
    resolved = resolve_datacenter_references(root, references)
    destination = output_root / "Dofus_Data" / "StreamingAssets" / "Content" / "Data" / f"{stem}.json"
    destination.parent.mkdir(parents=True, exist_ok=True)
    write_json(destination, resolved)


def container_asset(environment: Any, name: str) -> Any:
    key = f"{name.lower()}.asset"
    container = environment.container
    # UnityPy 1.25 exposes a ContainerHelper with mapping operators but no
    # ``get`` method. Calling ``container.get`` is routed through __getattr__
    # and raises KeyError("get") instead of reporting a missing asset.
    if key not in container:
        raise FileNotFoundError(f"Asset {key} introuvable dans le bundle.")
    return container[key].deref()


def get_file_by_path_id(files: Any, path_id: Any) -> Any:
    if path_id in files:
        return files[path_id]
    try:
        return files.get(int(path_id))
    except (TypeError, ValueError):
        return None


def get_file_by_pointer(source_object: Any, pointer: Any) -> Any:
    """Resolve a Unity PPtr from a parsed typetree dictionary."""
    if hasattr(pointer, "deref"):
        try:
            return pointer.deref(source_object.assets_file)
        except (FileNotFoundError, KeyError, TypeError, ValueError):
            return None
    if not isinstance(pointer, dict):
        return None

    try:
        path_id = int(pointer.get("m_PathID", 0))
        file_id = int(pointer.get("m_FileID", 0))
    except (TypeError, ValueError):
        return None
    if path_id == 0:
        return None

    assets_file = source_object.assets_file
    if file_id == 0:
        return get_file_by_path_id(assets_file.files, path_id)

    external_index = file_id - 1
    if external_index < 0 or external_index >= len(assets_file.externals):
        return None

    external_path = assets_file.externals[external_index].path
    if external_path.startswith("archive:/"):
        external_path = external_path[9:]
    if external_path.startswith("assets/"):
        external_path = external_path[7:]
    external_name = external_path.rsplit("/", 1)[-1].lower()

    container = assets_file.parent
    if container is not None:
        for key, file in container.files.items():
            if key.lower() == external_name:
                return get_file_by_path_id(file.objects, path_id)

    external_file = assets_file.environment.find_file(external_name)
    if external_file is not None:
        return get_file_by_path_id(external_file.objects, path_id)
    return None


def extract_animation_data(bone_object: Any, animation: dict[str, Any], name: str) -> bytes:
    """Read an animation's referenced Unity TextAsset without lossy decoding."""
    reader = get_file_by_pointer(bone_object, animation.get("data"))
    reference = animation.get("data")
    path_id = reference.get("m_PathID") if isinstance(reference, dict) else None
    if reader is None:
        raise ValueError(f"Les données de l’animation {name} sont introuvables (PPtr {path_id}).")

    text_asset = reader.read()
    script = getattr(text_asset, "m_Script", None)
    if isinstance(script, str):
        # UnityPy decodes TextAsset bytes with surrogateescape; encoding them
        # with the same handler preserves every original byte in the .dat.
        return script.encode("utf-8", "surrogateescape")
    if isinstance(script, (bytes, bytearray, memoryview)):
        return bytes(script)
    raise ValueError(f"Les données de l’animation {name} ne sont pas un TextAsset lisible.")


def extract_skin_object(skin_object: Any, destination: Path) -> None:
    skin_data = skin_object.parse_as_dict()
    destination.mkdir(parents=True, exist_ok=True)
    for index, texture_ref in enumerate(skin_data.get("textures", [])):
        path_id = texture_ref.get("m_PathID")
        if not path_id:
            continue
        texture_reader = get_file_by_path_id(skin_object.assets_file.files, path_id)
        if texture_reader is None:
            continue
        texture = texture_reader.read()
        image = get_image_from_texture2d(texture, False)
        image.save(destination / f"{index}.png")

    skin_data.pop("m_GameObject", None)
    skin_data.pop("m_Script", None)
    for texture_ref in skin_data.get("textures", []):
        texture_ref.pop("m_PathID", None)
    write_json(destination / "skin.json", skin_data)


def extract_bone(client_root: Path, output_root: Path, requested_name: str) -> None:
    name = requested_name.lower()
    if not BONE_NAME.fullmatch(name):
        raise ValueError(f"Nom d’os invalide : {requested_name}")
    destination = output_root / "Dofus_Data" / "StreamingAssets" / "Content" / "Characters" / "Bones" / name
    if (destination / "bone.json").is_file() and (destination / "skin.json").is_file():
        return

    bundle = client_root / "Dofus_Data" / "StreamingAssets" / "Content" / "Characters" / "Bones" / f"bones_assets_bone_{name}.bundle"
    if not bundle.is_file():
        raise FileNotFoundError(f"Bundle d’os Dofus manquant : {bundle.name}")
    environment = UnityPy.load(str(bundle))
    bone_object = container_asset(environment, name)
    bone_data = bone_object.parse_as_dict()
    bone_asset_id = bone_data.get("boneAsset", {}).get("m_PathID")
    if not bone_asset_id:
        raise ValueError(f"Le squelette {name} ne référence pas de skin.")
    bone_skin = get_file_by_path_id(environment.assets[0].files, bone_asset_id)
    if bone_skin is None:
        raise ValueError(f"Le skin du squelette {name} est introuvable.")

    destination.mkdir(parents=True, exist_ok=True)
    extract_skin_object(bone_skin, destination)
    for animation in bone_data.get("animations", []):
        animation_name = str(animation.get("name", ""))
        data_bytes = animation.pop("dataBytes", None)
        if animation_name:
            if data_bytes is None:
                data_bytes = extract_animation_data(bone_object, animation, animation_name)
            (destination / f"{animation_name}.dat").write_bytes(bytes(data_bytes))
        animation.pop("data", None)
    for graphic in bone_data.get("graphics", []):
        graphic.pop("asset", None)
    bone_data.pop("m_GameObject", None)
    bone_data.pop("m_Script", None)
    bone_data.pop("boneAsset", None)
    write_json(destination / "bone.json", bone_data)


def extract_skin(client_root: Path, output_root: Path, skin_id: int) -> None:
    destination = output_root / "Dofus_Data" / "StreamingAssets" / "Content" / "Characters" / "Skins" / str(skin_id)
    if (destination / "skin.json").is_file():
        return
    bundle = client_root / "Dofus_Data" / "StreamingAssets" / "Content" / "Characters" / "Skins" / f"skins_assets_skin_{skin_id}.bundle"
    if not bundle.is_file():
        # Items can reference unavailable or retired skins. The renderer already
        # treats missing equipment skins as optional, so keep the base Look usable.
        return
    environment = UnityPy.load(str(bundle))
    skin_object = container_asset(environment, str(skin_id))
    extract_skin_object(skin_object, destination)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--client", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--bones", default="")
    parser.add_argument("--skins", default="")
    arguments = parser.parse_args()

    client_root = arguments.client.resolve()
    output_root = arguments.output.resolve()
    if not data_bundle_root(client_root).is_dir():
        raise FileNotFoundError("Le client Dofus 3 installé est introuvable.")
    bone_ids = parse_ids(arguments.bones, "d’os")
    skin_ids = parse_ids(arguments.skins, "de skins")

    marker = output_root / "renderer-extractor-version.json"
    version = release_version(client_root)
    previous: dict[str, Any] = {}
    if marker.is_file():
        try:
            previous = json.loads(marker.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            previous = {}
    if previous.get("schema") != EXTRACTOR_SCHEMA or previous.get("gameRelease") != version:
        shutil.rmtree(output_root / "Dofus_Data", ignore_errors=True)

    for stem in DATA_ROOTS:
        target = output_root / "Dofus_Data" / "StreamingAssets" / "Content" / "Data" / f"{stem}.json"
        if not target.is_file():
            extract_datacenter(client_root, output_root, stem)

    for bone_id in bone_ids:
        extract_bone(client_root, output_root, "1-static" if bone_id == 1 else str(bone_id))
    for skin_id in skin_ids:
        extract_skin(client_root, output_root, skin_id)

    marker.parent.mkdir(parents=True, exist_ok=True)
    write_json(marker, {"schema": EXTRACTOR_SCHEMA, "gameRelease": version})
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
