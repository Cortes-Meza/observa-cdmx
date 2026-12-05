import pandas as pd
from utils import PROCESSED_DIR, ALCALDIAS_MAP, to_cve_mun, save_json

DENUE_PATH = PROCESSED_DIR / "DENUE 2026 CDMX" / "denue_oferta_cdmx.parquet"
CLUES_PATH = PROCESSED_DIR / "Recursos_Salu Sectorial 2025 - cdmx" / "clues_salud_cdmx.parquet"
PILARES_PATH = PROCESSED_DIR / "Ubicación y Estatus PILARES - Ciudad de mexico" / "pilares_cdmx.parquet"
INFRA_PATH = PROCESSED_DIR / "Infraestructura social - Ciudad de Mexico" / "infraestructura_social_cdmx.parquet"


def run():
    denue = pd.read_parquet(DENUE_PATH, columns=["cve_mun", "tipo_cuidado"])
    denue = denue[denue["tipo_cuidado"].notna() & (denue["tipo_cuidado"] != "Otro / Excluir")].copy()
    denue["cve_mun"] = denue["cve_mun"].apply(to_cve_mun)

    clues = pd.read_parquet(
        CLUES_PATH,
        columns=[
            "clave_municipio",
            "sector",
            "cuenta_con_area_de_hospitalizacion",
            "cuenta_con_servicio_de_medicina_fisica_y_rehabilitacion",
        ],
    )
    clues["cve_mun"] = clues["clave_municipio"].apply(to_cve_mun)

    pilares = pd.read_parquet(PILARES_PATH, columns=["alcaldia", "estatus"])
    pilares["cve_mun"] = pilares["alcaldia"].apply(to_cve_mun)

    infra = pd.read_parquet(INFRA_PATH, columns=["alcaldia", "tipo_cuidado", "tipo_servicio"])
    infra["cve_mun"] = infra["alcaldia"].apply(to_cve_mun)

    por_alcaldia = []
    for cve, nombre in sorted(ALCALDIAS_MAP.items()):
        d_sub = denue[denue["cve_mun"] == cve]
        c_sub = clues[clues["cve_mun"] == cve]
        p_sub = pilares[pilares["cve_mun"] == cve]
        i_sub = infra[infra["cve_mun"] == cve]

        tc = d_sub["tipo_cuidado"].value_counts()

        por_alcaldia.append({
            "cve_mun": cve,
            "alcaldia": nombre,
            "denue_unidades_cuidado": int(len(d_sub)),
            "denue_desglose": {
                "salud_general": int(tc.get("Salud General", 0)),
                "cuidado_infantil": int(tc.get("Cuidado Infantil", 0)),
                "centro_dif": int(tc.get("Centro DIF", 0)),
                "rehabilitacion_discapacidad": int(tc.get("Rehabilitación y Discapacidad", 0)),
                "cuidado_adulto_mayor": int(tc.get("Cuidado Adulto Mayor", 0)),
            },
            "clues_unidades_salud": int(len(c_sub)),
            "clues_con_hospitalizacion": int(c_sub["cuenta_con_area_de_hospitalizacion"].fillna(False).sum()),
            "clues_con_rehabilitacion": int(
                c_sub["cuenta_con_servicio_de_medicina_fisica_y_rehabilitacion"].fillna(False).sum()
            ),
            "pilares_total": int(len(p_sub)),
            "infraestructura_social_total": int(len(i_sub)),
            "total_escudo_cuidados": int(len(d_sub) + len(c_sub) + len(p_sub) + len(i_sub)),
        })

    payload = {
        "meta": {
            "fuentes": [
                "DENUE 2026 CDMX (Oferta de Cuidados, excluyendo 'Otro / Excluir')",
                "CLUES Recursos de Salud 2025",
                "PILARES CDMX",
                "Infraestructura Social CDMX",
            ],
            "nivel": "alcaldia",
        },
        "por_alcaldia": por_alcaldia,
    }
    save_json(payload, "dashboard_infraestructura.json")


if __name__ == "__main__":
    run()