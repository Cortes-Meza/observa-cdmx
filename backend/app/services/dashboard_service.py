from pathlib import Path
import json
from typing import Any

# Resuelve automáticamente la raíz del proyecto (respetando el espacio final en el nombre)
_BASE_DIR = Path(__file__).resolve().parents[3]
PROCESSED_DIR = _BASE_DIR / "data" / "processed"

VALID_ALCALDIAS = {f"{i:03d}" for i in range(2, 18)}

DASHBOARD_FILES = {
    "demografia": "dashboard_demografia.json",
    "cuidados": "dashboard_cuidados.json",
    "economia": "dashboard_economia.json",
    "infraestructura": "dashboard_infraestructura.json",
}

_dashboard_cache: dict[str, dict[str, Any]] = {}


def _load_json(key: str) -> dict[str, Any]:
    if key in _dashboard_cache:
        return _dashboard_cache[key]

    path = PROCESSED_DIR / DASHBOARD_FILES[key]
    if not path.exists():
        raise FileNotFoundError(
            f"No se encontró {path.name} en {PROCESSED_DIR}. Ejecuta backend/scripts/run_all_etl.py."
        )

    data = json.loads(path.read_text(encoding="utf-8"))
    _dashboard_cache[key] = data
    return data


def normalize_cve_mun(cve_mun: str | None) -> str | None:
    if not cve_mun or cve_mun.strip().upper() == "ALL":
        return None
    clean = cve_mun.strip()
    if clean.isdigit():
        clean = clean[-3:].zfill(3) if len(clean) >= 4 else clean.zfill(3)
    if clean not in VALID_ALCALDIAS:
        raise ValueError(f"Clave de alcaldía inválida: '{cve_mun}'. Usa valores entre '002' y '017'.")
    return clean


def get_demografia(cve_mun: str | None = None) -> dict[str, Any]:
    data = _load_json("demografia")
    mun = normalize_cve_mun(cve_mun)
    if not mun:
        return data

    return {
        "meta": {**data["meta"], "filtro_cve_mun": mun},
        "serie_cdmx_1990_2040": data["serie_cdmx_1990_2040"],
        "por_alcaldia": [row for row in data["por_alcaldia"] if row["cve_mun"] == mun],
        "cpv2020_totales": [row for row in data["cpv2020_totales"] if row["cve_mun"] == mun],
    }


def get_cuidados() -> dict[str, Any]:
    # Representatividad estrictamente a nivel entidad CDMX (ENADID 2023 y ENUT 2024)
    return _load_json("cuidados")


def get_economia(cve_mun: str | None = None) -> dict[str, Any]:
    data = _load_json("economia")
    mun = normalize_cve_mun(cve_mun)
    if not mun:
        return data

    coneval = data.get("coneval_2010_2020")
    coneval_filtered = None
    if coneval:
        coneval_filtered = {
            **coneval,
            "por_alcaldia": [row for row in coneval["por_alcaldia"] if row["cve_mun"] == mun],
        }

    return {
        "meta": {**data["meta"], "filtro_cve_mun": mun},
        "enoe": data["enoe"],  # Entidad CDMX sin desagregar
        "coneval_2010_2020": coneval_filtered,
    }


def get_infraestructura(cve_mun: str | None = None) -> dict[str, Any]:
    data = _load_json("infraestructura")
    mun = normalize_cve_mun(cve_mun)
    if not mun:
        return data

    return {
        "meta": {**data["meta"], "filtro_cve_mun": mun},
        "por_alcaldia": [row for row in data["por_alcaldia"] if row["cve_mun"] == mun],
    }


def get_resumen_dashboard(cve_mun: str | None = None) -> dict[str, Any]:
    mun = normalize_cve_mun(cve_mun)
    return {
        "filtro_cve_mun": mun or "ALL",
        "demografia": get_demografia(mun),
        "cuidados": get_cuidados(),
        "economia": get_economia(mun),
        "infraestructura": get_infraestructura(mun),
    }
