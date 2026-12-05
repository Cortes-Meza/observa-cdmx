from pathlib import Path
import pandas as pd
import pyarrow.parquet as pq
import geopandas as gpd

# Ruta exacta respetando el espacio final del directorio raíz
BASE_DIR = Path("/home/bbadd13/Observatorio de datos para la economia del cuidado ")
DATA_DIR = BASE_DIR / "data"
REPORT_PATH = DATA_DIR / "processed" / "_schema_report.txt"

SKIP_EXTS = {".crc", ".shx", ".dbf", ".prj", ".cpg", ".sbn", ".sbx", ".xml", ".txt", ".md"}


def inspect_parquet(path: Path) -> str:
    dataset = pq.ParquetDataset(path)
    schema = dataset.schema
    cols = [f"{name} ({schema.field(name).type})" for name in schema.names]
    return f"  [PARQUET] Columnas ({len(cols)}): {', '.join(cols[:40])}" + (
        f" ... (+{len(cols)-40} más)" if len(cols) > 40 else ""
    )


def inspect_csv(path: Path) -> str:
    for enc in ("utf-8", "latin-1", "cp1252"):
        try:
            df = pd.read_csv(path, nrows=3, encoding=enc, low_memory=False)
            cols = list(df.columns)
            return f"  [CSV | {enc}] Columnas ({len(cols)}): {cols[:35]}" + (
                f" ... (+{len(cols)-35} más)" if len(cols) > 35 else ""
            )
        except Exception:
            continue
    return "  [CSV] Error: no se pudo leer con utf-8/latin-1/cp1252"


def inspect_excel(path: Path) -> str:
    try:
        xl = pd.ExcelFile(path, engine="openpyxl")
        lines = [f"  [XLSX] Hojas ({len(xl.sheet_names)}): {xl.sheet_names}"]
        for sheet in xl.sheet_names[:4]:
            df = xl.parse(sheet, nrows=5)
            lines.append(f"    - Hoja '{sheet}' cols: {list(df.columns)[:20]}")
        return "\n".join(lines)
    except Exception as e:
        return f"  [XLSX] Error: {e}"


def inspect_geo(path: Path) -> str:
    try:
        gdf = gpd.read_file(path, rows=2)
        return f"  [GEO | CRS={gdf.crs}] Columnas ({len(gdf.columns)}): {list(gdf.columns)}"
    except Exception as e:
        return f"  [GEO] Error: {e}"


def main():
    if not DATA_DIR.exists():
        raise FileNotFoundError(f"No se encontró: {DATA_DIR}")

    report = [f"=== INSPECCIÓN DE FUENTES EN: {DATA_DIR} ===\n"]
    visited_parquet_dirs = set()

    for path in sorted(DATA_DIR.rglob("*")):
        rel = path.relative_to(DATA_DIR)

        # 1. Detectar directorios .parquet (como cpv2020_cdmx.parquet/)
        if path.is_dir() and path.suffix == ".parquet":
            visited_parquet_dirs.add(path)
            report.append(f"\nARCHIVO/DIR: {rel}")
            try:
                report.append(inspect_parquet(path))
            except Exception as e:
                report.append(f"  [PARQUET DIR] Error: {e}")
            continue

        # Ignorar archivos internos de un directorio .parquet ya inspeccionado
        if any(p in visited_parquet_dirs for p in path.parents):
            continue

        if path.is_dir() or path.suffix.lower() in SKIP_EXTS or path.name.startswith("."):
            continue

        ext = path.suffix.lower()
        report.append(f"\nARCHIVO: {rel}")
        if ext == ".parquet":
            report.append(inspect_parquet(path))
        elif ext == ".csv":
            report.append(inspect_csv(path))
        elif ext in {".xlsx", ".xls"}:
            report.append(inspect_excel(path))
        elif ext in {".geojson", ".shp", ".gpkg"}:
            report.append(inspect_geo(path))
        else:
            report.append(f"  [OTRO: {ext}] Omitido")

    output = "\n".join(report)
    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    REPORT_PATH.write_text(output, encoding="utf-8")
    print(output)
    print(f"\nReporte guardado en: {REPORT_PATH}")


if __name__ == "__main__":
    main()