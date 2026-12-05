import pandas as pd
from utils import PROCESSED_DIR, ALCALDIAS_MAP, to_cve_mun, save_json

CONAPO_PATH = (
    PROCESSED_DIR
    / "Proyeccion de poblacion NACIONAL - Población a mitad de año por municipio y grupos quinquenales de edad (1990-2040)"
    / "conapo_proyecciones_cdmx.parquet"
)
CPV_PATH = PROCESSED_DIR / "cpv2020_cdmx.parquet"


def run():
    df = pd.read_parquet(CONAPO_PATH)
    df["cve_mun"] = df["clave"].apply(to_cve_mun)
    df = df[df["cve_mun"].notna()].copy()

    # 1. Serie temporal CDMX (1990-2040)
    cdmx_ts = (
        df.groupby("ano", as_index=False)[
            ["pob_total", "primera_infancia_0_4", "infancia_5_14", "adolescencia_15_19", "adultos_mayores_60_mas"]
        ]
        .sum()
        .sort_values("ano")
    )
    cdmx_ts["pct_60_mas"] = (cdmx_ts["adultos_mayores_60_mas"] / cdmx_ts["pob_total"] * 100).round(2)

    # 2. Serie por alcaldía (hitos clave para mantener el JSON ligero)
    hitos = [1990, 2000, 2010, 2020, 2025, 2030, 2035, 2040]
    alc_ts = (
        df[df["ano"].isin(hitos)]
        .groupby(["cve_mun", "ano"], as_index=False)[["pob_total", "adultos_mayores_60_mas"]]
        .sum()
    )
    alc_ts["pct_60_mas"] = (alc_ts["adultos_mayores_60_mas"] / alc_ts["pob_total"] * 100).round(2)

    por_alcaldia = []
    for cve, nombre in sorted(ALCALDIAS_MAP.items()):
        sub = alc_ts[alc_ts["cve_mun"] == cve].sort_values("ano")
        p2020 = sub.loc[sub["ano"] == 2020, "adultos_mayores_60_mas"].sum()
        p2040 = sub.loc[sub["ano"] == 2040, "adultos_mayores_60_mas"].sum()
        crec = round(((p2040 - p2020) / p2020 * 100), 1) if p2020 > 0 else 0.0
        por_alcaldia.append({
            "cve_mun": cve,
            "alcaldia": nombre,
            "crecimiento_60mas_2020_2040_pct": crec,
            "serie": sub[["ano", "pob_total", "adultos_mayores_60_mas", "pct_60_mas"]].to_dict("records"),
        })

    # 3. Resumen CPV 2020 por alcaldía (solo totales municipales para evitar doble conteo de manzanas)
    cpv = pd.read_parquet(CPV_PATH, columns=["MUN", "LOC", "AGEB", "MZA", "POBTOT", "POBFEM", "POBMAS"])
    cpv_mun = cpv[(cpv["LOC"] == 0) & (cpv["MZA"] == 0)].copy()
    if cpv_mun.empty:
        cpv_mun = cpv.groupby("MUN", as_index=False)[["POBTOT", "POBFEM", "POBMAS"]].sum()
    cpv_mun["cve_mun"] = cpv_mun["MUN"].apply(to_cve_mun)
    cpv_mun = cpv_mun[cpv_mun["cve_mun"].notna()]

    payload = {
        "meta": {
            "fuentes": ["CONAPO Proyecciones 1990-2040", "INEGI CPV 2020"],
            "nivel": "alcaldia_y_entidad",
        },
        "serie_cdmx_1990_2040": cdmx_ts.to_dict("records"),
        "por_alcaldia": por_alcaldia,
        "cpv2020_totales": cpv_mun[["cve_mun", "POBTOT", "POBFEM", "POBMAS"]].to_dict("records"),
    }
    save_json(payload, "dashboard_demografia.json")


if __name__ == "__main__":
    run()