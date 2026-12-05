import pandas as pd
from utils import PROCESSED_DIR, find_col, save_json

ENADID_PATH = (
    PROCESSED_DIR
    / "Encuesta Nacional de la Dinámica Demográfica (ENADID) 2023 - microdatos"
    / "enadid_demanda_cdmx.parquet"
)
ENUT_PATH = (
    PROCESSED_DIR
    / "Encuesta Nacional sobre Uso del Tiempo (ENUT) 2024"
    / "enut_proveedores_cdmx.parquet"
)


def process_enadid() -> dict:
    df = pd.read_parquet(ENADID_PATH)
    w = df["FAC_HOG"].fillna(0)

    # Escala ENADID: 1=Sin dificultad, 2=Poca dificultad (limitación), 3=Mucha dificultad, 4=No puede (discapacidad)
    disc_cols = [f"P3_6_{i}" for i in range(1, 9) if f"P3_6_{i}" in df.columns]
    tiene_disc = df[disc_cols].isin([3, 4]).any(axis=1) if disc_cols else pd.Series(False, index=df.index)
    tiene_limi = (~tiene_disc) & df[disc_cols].isin([2]).any(axis=1) if disc_cols else pd.Series(False, index=df.index)

    pob_60 = w[df["flag_60ymas"]].sum()
    pob_60_disc = w[df["flag_60ymas"] & tiene_disc].sum()
    pob_60_limi = w[df["flag_60ymas"] & tiene_limi].sum()
    pob_60_muj = w[df["flag_60ymas"] & df["flag_mujer"]].sum()
    pob_60_hom = w[df["flag_60ymas"] & df["flag_hombre"]].sum()

    return {
        "nivel": "entidad_cdmx",
        "factor_expansion": "FAC_HOG",
        "poblacion_total_expandida": int(round(w.sum())),
        "poblacion_60ymas_expandida": int(round(pob_60)),
        "poblacion_60ymas_con_discapacidad": int(round(pob_60_disc)),
        "pct_discapacidad_en_60ymas": round(float(pob_60_disc / pob_60 * 100), 2) if pob_60 > 0 else 0.0,
        "poblacion_60ymas_con_limitacion": int(round(pob_60_limi)),
        "pct_limitacion_en_60ymas": round(float(pob_60_limi / pob_60 * 100), 2) if pob_60 > 0 else 0.0,
        "distribucion_60ymas_sexo": {
            "mujeres": int(round(pob_60_muj)),
            "hombres": int(round(pob_60_hom)),
        },
        "demanda_por_grupo": {
            "primera_infancia_0a2": int(round(w[df["flag_0a2"]].sum())),
            "preescolar_3a5": int(round(w[df["flag_3a5"]].sum())),
            "escolar_6a11": int(round(w[df["flag_6a11"]].sum())),
            "adultos_mayores_60ymas": int(round(pob_60)),
            "adultos_mayores_65ymas": int(round(w[df["flag_65ymas"]].sum())),
        },
    }


def process_enut() -> dict:
    df = pd.read_parquet(ENUT_PATH)
    fac_col = find_col(df, ["fac_per", "fac_viv", "fac_hog", "factor", "fac_exp", "fac"])
    sex_col = find_col(df, ["sexo", "sex", "p2_4"])

    if not fac_col:
        raise KeyError(f"No se encontró factor de expansión en ENUT. Columnas: {list(df.columns)[-20:]}")

    w = pd.to_numeric(df[fac_col], errors="coerce").fillna(0)

    def w_mean(col_name: str, mask: pd.Series) -> float:
        if col_name not in df.columns:
            return 0.0
        vals = pd.to_numeric(df.loc[mask, col_name], errors="coerce").fillna(0)
        weights = w.loc[mask]
        tot_w = weights.sum()
        return round(float((vals * weights).sum() / tot_w), 2) if tot_w > 0 else 0.0

    metricas = [
        "trab_no_rem_hog",
        "trab_no_rem_cuid_hog",
        "cuid_int_60mas_con_cp",
        "cuid_esp_disc_enf",
        "activ_merc",
    ]

    res = {"nivel": "entidad_cdmx", "factor_expansion": fac_col, "horas_semanales_promedio": {}}
    res["horas_semanales_promedio"]["total"] = {m: w_mean(m, pd.Series(True, index=df.index)) for m in metricas}

    if sex_col:
        sex_vals = pd.to_numeric(df[sex_col], errors="coerce")
        res["horas_semanales_promedio"]["hombres"] = {m: w_mean(m, sex_vals == 1) for m in metricas}
        res["horas_semanales_promedio"]["mujeres"] = {m: w_mean(m, sex_vals == 2) for m in metricas}

    return res


def run():
    payload = {
        "meta": {
            "fuentes": ["INEGI ENADID 2023", "INEGI ENUT 2024"],
            "nota_metodologica": "Indicadores calculados a nivel entidad CDMX usando factores de expansión.",
        },
        "enadid_2023": process_enadid(),
        "enut_2024": process_enut(),
    }
    save_json(payload, "dashboard_cuidados.json")


if __name__ == "__main__":
    run()