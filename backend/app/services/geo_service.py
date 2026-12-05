cat << 'EOF' > backend/app/services/geo_service.py
import json
from pathlib import Path

RUTA_GEOJSON = (
    Path(__file__).resolve().parents[3]
    / "data"
    / "processed"
    / "observatorio_final.geojson"
)

_mapa_cache = None


def obtener_mapa_base():
    global _mapa_cache
    if _mapa_cache is None:
        if not RUTA_GEOJSON.exists():
            return {"error": f"Archivo GeoJSON no encontrado en {RUTA_GEOJSON}"}
        with RUTA_GEOJSON.open("r", encoding="utf-8") as f:
            _mapa_cache = json.load(f)
    return _mapa_cache
EOF