from pathlib import Path
import pandas as pd
from utils import BASE_DIR, PROCESSED_DIR, ALCALDIAS_MAP, find_col, to_cve_mun, save_json

ENOE_PATH = (
    PROCESSED_DIR
    / "Encuesta Nacional de Ocupación y Empleo (ENOE), población de 15 años y más de edad"
    / "enoe_proveedores_remunerados_cdmx.parquet"
)


def find_coneval_xlsx() -> Path | None:
    data_dir = BASE_DIR / "data"
    matches = list(data_dir.rglob("*Concentrado_indicadores_de_pobreza_2020*.xlsx"))
    return matches[0] if matches else None


def parse_coneval_sheet(xlsx_path: Path, sheet_name: str) -> pd.DataFrame:
    raw = pd.read_excel(xlsx_path, sheet_name=sheet_name, header=None, engine="openpyxl")
    # Rellenar celdas combinadas de la fila 4 y unir con subencabezado de fila 5
    lvl1 = raw.iloc[4].ffill().fillna("").astype(str).str.replace("\n", " ", regex=False).str.strip()
    lvl2 = raw.iloc[5].fillna("").astype(str).str.replace("\n", " ", regex=False).str.strip()
    cols = [f"{a} | {b}" if b else a for a, b in zip(lvl1, lvl2)]

    df = raw.iloc[8:].copy()
    df.columns = cols
    df["cve_ent_clean"] = df["Clave de entidad"].astype(str).str.strip().str.zfill(2)
    return df[df["cve_ent_clean"] == "09"].copy()


def _num(row, col: str, digits: int = 2) -> float:
    val = pd.to_numeric(row.get(col), errors="coerce")
    return round(float(val), digits) if pd.notna(val) else 0.0


def _int(row, col: str) -> int:
    val = pd.to_numeric(row.get(col), errors="coerce")
    return int(round(float(val))) if pd.notna(val) else 0


def extract_coneval_metrics(row) -> dict:
    return {
        "pobreza_pct_2010": _num(row, "Pobreza | Porcentaje 2010"),
        "pobreza_pct_2015": _num(row, "Pobreza | Porcentaje 2015"),
        "pobreza_pct_2020": _num(row, "Pobreza | Porcentaje 2020"),
        "pobreza_personas_2020": _int(row, "Pobreza | Personas 2020"),
        "pobreza_extrema_pct_2020": _num(row, "Pobreza extrema | Porcentaje 2020"),
        "pobreza_extrema_personas_2020": _int(row, "Pobreza extrema | Personas 2020"),
        "carencia_seguridad_social_pct_2020": _num(row, "Carencia por acceso a la seguridad social | Porcentaje 2020"),
        "carencia_seguridad_social_personas_2020": _int(row, "Carencia por acceso a la seguridad social | Personas 2020"),
        "carencia_salud_pct_2020": _num(row, "Carencia por acceso a los servicios de salud | Porcentaje 2020"),
        "carencia_salud_personas_2020": _int(row, "Carencia por acceso a los servicios de salud | Personas 2020"),
        "carencia_alimentacion_pct_2020": _num(row, "Carencia por acceso a la alimentación | Porcentaje 2020"),
        "ingreso_inferior_lpi_pct_2020": _num(
            row, "Población con ingreso inferior a la línea de pobreza por ingresos | Porcentaje 2020"
        ),
    }


def process_coneval(xlsx_path: Path) -> dict:
    mun_df = parse_coneval_sheet(xlsx_path, "Concentrado municipal")
    est_df = parse_coneval_sheet(xlsx_path, "Concentrado estatal")

    por_alcaldia = []
    for _, row in mun_df.iterrows():
        cve = to_cve_mun(row["Clave de municipio"])
        if not cve:
            continue
        item = {
            "cve_mun": cve,
            "alcaldia": ALCALDIAS_MAP[cve],
            **extract_coneval_metrics(row),
        }
        por_alcaldia.append(item)

    por_alcaldia.sort(key=lambda x: x["cve_mun"])
    cdmx_estatal = extract_coneval_metrics(est_df.iloc[0]) if not est_df.empty else {}

    return {
        "nivel": "alcaldia_y_entidad",
        "archivo": xlsx_path.name,
        "cdmx_estatal": cdmx_estatal,
        "por_alcaldia": por_alcaldia,
    }


def process_enoe() -> dict:
    df = pd.read_parquet(ENOE_PATH)
    fac_col = find_col(df, ["fac_tri", "fac_men", "fac", "factor"])
    if not fac_col:
        raise KeyError(f"No se encontró factor de expansión en ENOE. Últimas cols: {list(df.columns)[-20:]}")

    w = pd.to_numeric(df[fac_col], errors="coerce").fillna(0)
    edad = pd.to_numeric(df["eda"], errors="coerce")
    sexo = pd.to_numeric(df["sex"], errors="coerce")
    ing_col = find_col(df, ["ingocup", "ing_x_hrs"])
    emp_col = find_col(df, ["emp_ppal", "tue2"])
    mask_60 = (edad >= 60) & (edad < 99)

    def summarize(mask: pd.Series) -> dict:
        wm = w[mask]
        tot = wm.sum()
        out = {
            "poblacion_expandida": int(round(tot)),
            "mujeres_pct": round(float(w[mask & (sexo == 2)].sum() / tot * 100), 1) if tot > 0 else 0.0,
        }
        if ing_col:
            ing = pd.to_numeric(df.loc[mask, ing_col], errors="coerce").fillna(0)
            pos = ing > 0
            w_pos = wm[pos]
            out["ingreso_mensual_promedio_mxn"] = (
                round(float((ing[pos] * w_pos).sum() / w_pos.sum()), 2) if w_pos.sum() > 0 else 0.0
            )
        if emp_col:
            emp = pd.to_numeric(df.loc[mask, emp_col], errors="coerce")
            out["informalidad_pct"] = (
                round(float(w[mask & (emp == 1)].sum() / tot * 100), 1) if tot > 0 else 0.0
            )
        return out

    return {
        "nivel": "entidad_cdmx",
        "factor_expansion": fac_col,
        "proveedores_remunerados_total": summarize(pd.Series(True, index=df.index)),
        "proveedores_60ymas": summarize(mask_60),
    }


def run():
    coneval_path = find_coneval_xlsx()
    fuentes = ["INEGI ENOE (CDMX)"]
    coneval_data = None

    if coneval_path:
        fuentes.append("CONEVAL Medición de la Pobreza Municipal 2010-2020")
        coneval_data = process_coneval(coneval_path)
    else:
        print("[AVISO] No se encontró Concentrado_indicadores_de_pobreza_2020.xlsx dentro de data/")

    payload = {
        "meta": {
            "fuentes": fuentes,
            "nota_metodologica": "ENOE calculado a nivel entidad CDMX con factor de expansión; CONEVAL agregado por alcaldía.",
        },
        "enoe": process_enoe(),
        "coneval_2010_2020": coneval_data,
    }
    save_json(payload, "dashboard_economia.json")


if __name__ == "__main__":
    run()
