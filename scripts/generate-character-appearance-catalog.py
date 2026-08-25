#!/usr/bin/env python3
"""Generate BuildPlanner's local Dofus appearance catalogue.

This is an offline *data* step.  It only reads the installed Dofus client and
emits TypeScript; it never calls a skin service at runtime.  The resulting
catalogue intentionally contains base bodies, heads and mount Looks.  Visible
equipment skins are not present in ItemsDataRoot and remain a separate mapping
task (see DEVELOPMENT_HANDOFF.md).

Run from an environment containing UnityPy, for example the renderer POC's
development environment:

  uv --directory <d3-ts-renderer clone> run python \
  D:/GitHub/BuildPlanner/scripts/generate-character-appearance-catalog.py

Set DOFUS_GAME_PATH when Dofus is installed elsewhere.
"""

from __future__ import annotations

import json
import os
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import UnityPy
from pydofus3.extractor.data.tools import process_references


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_GAME_PATH = Path(os.environ.get("LOCALAPPDATA", "")) / "Ankama" / "Dofus-dofus3"
GAME_PATH = Path(os.environ.get("DOFUS_GAME_PATH", DEFAULT_GAME_PATH))
DATA_PATH = GAME_PATH / "Dofus_Data" / "StreamingAssets" / "Content" / "Data"
OUTPUT_PATH = ROOT / "src" / "data" / "generated" / "characterAppearanceCatalog.ts"
FALLBACK_UNITY_VERSION = os.environ.get("DOFUS_UNITY_VERSION", "6000.3.16f1")

CLASS_KEYS = {
    1: "feca", 2: "osamodas", 3: "enutrof", 4: "sram", 5: "xelor",
    6: "ecaflip", 7: "eniripsa", 8: "iop", 9: "cra", 10: "sadida",
    11: "sacrieur", 12: "pandawa", 13: "roublard", 14: "zobal",
    15: "steamer", 16: "eliotrope", 17: "huppermage", 18: "ouginak",
    20: "forgelance",
}


def records_from_bundle(filename: str) -> dict[int, dict[str, Any]]:
    bundle = DATA_PATH / filename
    if not bundle.exists():
        raise FileNotFoundError(f"Bundle introuvable : {bundle}")
    environment = UnityPy.load(str(bundle))
    root = next(iter(environment.container.values())).deref().parse_as_dict()
    process_references(root)
    source = root["objectsById"]
    if "m_keys" in source:
        return {int(key): value for key, value in zip(source["m_keys"], source["m_values"], strict=True)}
    return {int(key): value for key, value in source.items()}


def skin_list(value: str | None) -> list[int]:
    return [int(skin) for skin in (value or "").split(",") if skin.strip().isdigit()]


def look_scale(value: str | None) -> int:
    parts = (value or "").strip("{}").split("|")
    return int(parts[3]) if len(parts) > 3 and parts[3].isdigit() else 100


def default_variant(records: dict[int, dict[str, Any]], breed_id: int, gender: int) -> tuple[int, dict[str, Any]]:
    candidates = variants(records, breed_id, gender)
    if not candidates:
        raise ValueError(f"Aucune apparence de base pour breed={breed_id}, gender={gender}")
    return min(
        candidates,
        key=lambda entry: (
            0 if entry[1].get("label") == "base" else 1,
            0 if entry[1].get("availableAtCreation") else 1,
            int(entry[1].get("order", 9999)),
            entry[0],
        ),
    )


def variants(records: dict[int, dict[str, Any]], breed_id: int, gender: int) -> list[tuple[int, dict[str, Any]]]:
    return sorted([
        (record_id, record)
        for record_id, record in records.items()
        if record.get("breed") == breed_id and record.get("gender") == gender
    ], key=lambda entry: (int(entry[1].get("order", 9999)), entry[0]))


def serialisable_variant(record_id: int, record: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": record_id,
        "skins": skin_list(record.get("skins")),
        "label": record.get("label", ""),
        "order": int(record.get("order", 0)),
        "availableAtCreation": bool(record.get("availableAtCreation")),
        "payable": bool(record.get("payable")),
    }


def game_version() -> str:
    release = GAME_PATH / ".release.infos.json"
    if not release.exists():
        return "unknown"
    return str(json.loads(release.read_text(encoding="utf-8")).get("release", "unknown"))


def main() -> None:
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Installation Dofus introuvable : {GAME_PATH}")

    UnityPy.config.FALLBACK_UNITY_VERSION = FALLBACK_UNITY_VERSION
    breeds = records_from_bundle("data_assets_breedsdataroot.asset.bundle")
    bodies = records_from_bundle("data_assets_bodiesdataroot.asset.bundle")
    heads = records_from_bundle("data_assets_headsdataroot.asset.bundle")
    mounts = records_from_bundle("data_assets_mountsdataroot.asset.bundle")
    rides = records_from_bundle("data_assets_ridesdataroot.asset.bundle")

    classes: dict[str, Any] = {}
    for breed_id, key in CLASS_KEYS.items():
        breed = breeds[breed_id]
        genders: dict[str, Any] = {}
        for gender_id, gender_key in ((0, "male"), (1, "female")):
            body_id, body = default_variant(bodies, breed_id, gender_id)
            head_id, head = default_variant(heads, breed_id, gender_id)
            colors = breed.get(f"{gender_key}Colors", [])
            genders[gender_key] = {
                "colors": [int(color) for color in colors],
                "scale": look_scale(breed.get(f"{gender_key}Look")),
                "body": serialisable_variant(body_id, body),
                "head": serialisable_variant(head_id, head),
                "bodyVariants": [
                    serialisable_variant(record_id, record)
                    for record_id, record in variants(bodies, breed_id, gender_id)
                ],
                "headVariants": [
                    serialisable_variant(record_id, record)
                    for record_id, record in variants(heads, breed_id, gender_id)
                ],
            }
        classes[key] = {"breedId": breed_id, "genders": genders}

    mount_by_certificate = {
        str(mount["certificateId"]): {
            "mountId": mount_id,
            "familyId": mount.get("familyId"),
            "look": mount.get("look", ""),
        }
        for mount_id, mount in mounts.items()
        if mount.get("certificateId") and mount.get("look")
    }
    ride_by_item = {
        str(ride["linkedItemGid"]): {
            "rideId": ride_id,
            "speciesId": ride.get("speciesId"),
        }
        for ride_id, ride in rides.items()
        if ride.get("linkedItemGid")
    }

    payload = {
        "schemaVersion": 1,
        "generatedAt": datetime.now(UTC).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "source": {"gameRelease": game_version(), "unityVersion": FALLBACK_UNITY_VERSION},
        "riderBone": 2,
        "classes": classes,
        "mountsByCertificateItemId": mount_by_certificate,
        "ridesByLinkedItemId": ride_by_item,
    }
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(
        "// Generated by scripts/generate-character-appearance-catalog.py. Do not edit manually.\n"
        f"export const CHARACTER_APPEARANCE_CATALOG = {json.dumps(payload, ensure_ascii=False, indent=2)} as const\n",
        encoding="utf-8",
    )
    print(f"Generated {OUTPUT_PATH} ({len(classes)} classes, {len(mount_by_certificate)} mounts, {len(ride_by_item)} rides).")


if __name__ == "__main__":
    main()
