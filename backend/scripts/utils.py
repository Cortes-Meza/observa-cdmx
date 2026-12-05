from pathlib import Path
import json
import unicodedata
import pandas as pd

BASE_DIR = Path("/home/bbadd13/Observatorio de datos para la economia del cuidado ")
PROCESSED_DIR = BASE_DIR / "data" / "processed"

ALCALDIAS_MAP = {
    "002": "Azcapotzalco",
    "003": "Coyoacán",
    "004": "Cuajimalpa de Morelos",
    "005": "Gustavo A. Madero",
    "006": "Iztacalco",
    "007": "Iztapalapa",
    "008": "La Magdalena Contreras",
    "009": "Milpa Alta",
    "010": "Álvaro Obregón",
    "011": "Tláhuac",
    "012": "Tlalpan",
    "013": "Xochimilco",
    "014": "Benito Juárez",
    "015": "Cuauhtémoc",
    "016": "Miguel Hidalgo",
    "017": "Venustiano Carranza",
}


def _norm(text: str) -> str:
    s = str(text or "").strip().lower()
    s = "".join(
        c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn"
    )
    return " ".join(s.replace(".", "").split())


NAME_TO_CVE = {_norm(v): k for k, v in ALCALDIAS_MAP.items()}
NAME_TO_CVE.update({
    "magdalena contreras": "008",
    "cuajimalpa": "004",
    "gustavo a madero": "005",
    "alvaro obregon": "010",
})


def to_cve_mun(val) -> str | None:
    if pd.isna(val):
        return None
    s = str(val).strip()
    if s.isdigit():
        # Soporta 9010, 09010, 10, 010
        code = s[-3:].zfill(3) if len(s) >= 4 else s.zfill(3)
        return code if code in ALCALDIAS_MAP else None
    return NAME_TO_CVE.get(_norm(s))


def find_col(df: pd.DataFrame, candidates: list[str]) -> str | None:
    lower_map = {c.lower(): c for c in df.columns}
    for cand in candidates:
        if cand.lower() in lower_map:
            return lower_map[cand.lower()]
    return None


def save_json(data: dict, filename: str) -> Path:
    out_path = PROCESSED_DIR / filename
    out_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    size_kb = out_path.stat().st_size / 1024
    print(f"[OK] {out_path.name} ({size_kb:.1f} KB)")
    return out_path