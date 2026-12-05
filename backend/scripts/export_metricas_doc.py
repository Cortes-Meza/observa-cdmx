from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
PROCESSED = ROOT / "data" / "processed"
OUT_FILE = ROOT / "context" / "resumen_metricas_reales.md"

ALCALDIAS = {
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

CLUSTER_LABELS = {
    3: "Riesgo Crítico · Zona Cero (Clúster 3)",
    4: "Riesgo Alto (Clúster 4)",
    2: "Riesgo Moderado (Clúster 2)",
    1: "Riesgo Bajo (Clúster 1)",
}


def format_num(val: Any, decimals: int = 2) -> str:
    if isinstance(val, (int, np.integer)):
        return f"{int(val):,}"
    if isinstance(val, (float, np.floating)):
        if np.isnan(val):
            return "N/D"
        return f"{val:,.{decimals}f}"
    return str(val)


def load_agebs_df(geojson_path: Path) -> pd.DataFrame:
    with geojson_path.open("r", encoding="utf-8") as f:
        data = json.load(f)
    rows = [feat.get("properties", {}) for feat in data.get("features", [])]
    df = pd.DataFrame(rows)

    num_cols = [
        "POBTOT", "P_60YMAS", "P_60YMAS_F", "P_60YMAS_M",
        "PCON_DISC", "PCON_LIMI", "VIVTOT", "VIVPAR_HAB",
        "PCT_60YMAS", "PCT_DISCAP", "PCT_VIV_DESHAB",
        "es_cuidado", "es_presion", "Cluster",
    ]
    for col in num_cols:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0)

    df["CVE_MUN"] = df["CVE_MUN"].astype(str).str.zfill(3)
    df["ALCALDIA"] = df["CVE_MUN"].map(ALCALDIAS).fillna("Desconocida")
    df["es_habitacional"] = (df["POBTOT"] >= 50) & (df["P_60YMAS"] >= 10)
    return df


def compute_clustering_validation(df: pd.DataFrame) -> list[str]:
    lines: list[str] = []
    feature_cols = [
        c for c in ["PCT_60YMAS", "PCT_DISCAP", "PCT_VIV_DESHAB", "es_presion", "es_cuidado"]
        if c in df.columns
    ]
    try:
        from sklearn.metrics import (
            calinski_harabasz_score,
            davies_bouldin_score,
            silhouette_score,
        )
        from sklearn.preprocessing import StandardScaler

        for label, subset in [
            ("Total cartografiado (todas las AGEBs)", df),
            ("AGEBs habitacionales analizables (POBTOT >= 50 y P_60YMAS >= 10)", df[df["es_habitacional"]]),
        ]:
            X = StandardScaler().fit_transform(subset[feature_cols].values)
            y = subset["Cluster"].astype(int).values
            if len(np.unique(y)) < 2:
                continue
            sil = silhouette_score(X, y)
            db = davies_bouldin_score(X, y)
            ch = calinski_harabasz_score(X, y)
            lines.append(
                f"- **{label}** (n={len(subset):,}): "
                f"Silhouette = `{sil:.4f}` | Davies-Bouldin = `{db:.4f}` | Calinski-Harabasz = `{ch:.2f}`"
            )
        lines.append(f"- *Variables estandarizadas evaluadas:* `{', '.join(feature_cols)}`")
    except ImportError:
        lines.append(
            "- `scikit-learn` no está instalado en este entorno; instala con "
            "`pip install scikit-learn` o ejecuta en el entorno de entrenamiento para calcular Silhouette."
        )
    return lines


def summarize_json_file(path: Path, title: str) -> list[str]:
    lines = [f"## {title} (`{path.name}`)"]
    if not path.exists():
        lines.append("- `[ARCHIVO NO ENCONTRADO]`\n")
        return lines

    with path.open("r", encoding="utf-8") as f:
        payload = json.load(f)

    def render(obj: Any, indent: int = 0) -> None:
        prefix = "  " * indent
        if isinstance(obj, dict):
            for k, v in obj.items():
                if isinstance(v, (int, float, str, bool)) or v is None:
                    lines.append(f"{prefix}- **{k}:** {format_num(v)}")
                elif isinstance(v, list):
                    if not v:
                        lines.append(f"{prefix}- **{k}:** `[]`")
                    elif isinstance(v[0], dict):
                        lines.append(f"{prefix}- **{k}** ({len(v)} registros):")
                        # Si es tabla compacta (<= 20 filas, ej. 16 alcaldías o hitos), vuelca tabla Markdown
                        if len(v) <= 20:
                            cols = list(v[0].keys())
                            lines.append(f"\n| {' | '.join(cols)} |")
                            lines.append(f"| {' | '.join(['---'] * len(cols))} |")
                            for row in v:
                                vals = [format_num(row.get(c, "")) for c in cols]
                                lines.append(f"| {' | '.join(vals)} |")
                            lines.append("")
                        else:
                            # Para series largas (ej. 1990-2040), muestra inicio, hitos clave y fin
                            sample_idx = sorted(set([0, len(v) // 4, len(v) // 2, (3 * len(v)) // 4, len(v) - 1]))
                            cols = list(v[0].keys())
                            lines.append(f"\n| {' | '.join(cols)} |")
                            lines.append(f"| {' | '.join(['---'] * len(cols))} |")
                            for idx in sample_idx:
                                row = v[idx]
                                vals = [format_num(row.get(c, "")) for c in cols]
                                lines.append(f"| {' | '.join(vals)} |")
                            lines.append("")
                    else:
                        preview = ", ".join(str(x) for x in v[:10])
                        extra = f" ... (+{len(v) - 10})" if len(v) > 10 else ""
                        lines.append(f"{prefix}- **{k}:** [{preview}{extra}]")
                elif isinstance(v, dict):
                    lines.append(f"{prefix}- **{k}:**")
                    render(v, indent + 1)
        else:
            lines.append(f"{prefix}- {obj}")

    render(payload)
    lines.append("")
    return lines


def main() -> None:
    geojson_path = PROCESSED / "observatorio_final.geojson"
    df = load_agebs_df(geojson_path)
    hab = df[df["es_habitacional"]].copy()
    excl = df[~df["es_habitacional"]].copy()

    md: list[str] = [
        "# RESUMEN DE MÉTRICAS REALES — OBSERVA (EXPORTADO DE `data/processed/`)",
        "",
        "> Archivo generado automáticamente para inyectar cifras verificadas en el Turno 3 del Documento General Integrador. Cero valores estimados a mano.",
        "",
        "## 1. Cobertura Espacial y Totales Globales (`observatorio_final.geojson`)",
        f"- **Total AGEBs cartografiadas:** {len(df):,}",
        f"- **AGEBs habitacionales analizables (`POBTOT >= 50` y `P_60YMAS >= 10`):** {len(hab):,}",
        f"- **AGEBs excluidas por uso no habitacional / anonimato ($k < 10$):** {len(excl):,}",
        f"- **Población total (todas / analizables):** {int(df['POBTOT'].sum()):,} / {int(hab['POBTOT'].sum()):,}",
        f"- **Población 60+ (todas / analizables):** {int(df['P_60YMAS'].sum()):,} ({df['P_60YMAS'].sum()/df['POBTOT'].sum()*100:.2f}%) / {int(hab['P_60YMAS'].sum()):,} ({hab['P_60YMAS'].sum()/hab['POBTOT'].sum()*100:.2f}%)",
        f"- **Brecha de género 60+ (analizables):** Mujeres {int(hab['P_60YMAS_F'].sum()):,} ({hab['P_60YMAS_F'].sum()/hab['P_60YMAS'].sum()*100:.2f}%) vs. Hombres {int(hab['P_60YMAS_M'].sum()):,} ({hab['P_60YMAS_M'].sum()/hab['P_60YMAS'].sum()*100:.2f}%)",
        f"- **Balance Presión vs. Cuidados (todas las AGEBs):** {int(df['es_presion'].sum()):,} presión vs. {int(df['es_cuidado'].sum()):,} cuidados (ratio {df['es_presion'].sum()/max(1, df['es_cuidado'].sum()):.2f}x)",
        f"- **Balance Presión vs. Cuidados (solo analizables):** {int(hab['es_presion'].sum()):,} presión vs. {int(hab['es_cuidado'].sum()):,} cuidados (ratio {hab['es_presion'].sum()/max(1, hab['es_cuidado'].sum()):.2f}x)",
        "",
        "## 2. Validación y Perfiles del Modelo K-Means",
        "### Métricas de validez interna",
        *compute_clustering_validation(df),
        "",
        "### Perfil por nivel de riesgo (AGEBs habitacionales analizables)",
        "| Nivel de Riesgo | AGEBs | % Analizables | Pob. 60+ total | Prom. % 60+ | Prom. % Discap. | Prom. % Viv. Deshab. | Prom. Presión | Prom. Cuidados |",
        "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ]

    for c in [3, 4, 2, 1]:
        sub = hab[hab["Cluster"] == c]
        md.append(
            f"| {CLUSTER_LABELS[c]} | {len(sub):,} | {len(sub)/len(hab)*100:.2f}% | "
            f"{int(sub['P_60YMAS'].sum()):,} | {sub['PCT_60YMAS'].mean():.2f}% | "
            f"{sub['PCT_DISCAP'].mean():.2f}% | {sub['PCT_VIV_DESHAB'].mean():.2f}% | "
            f"{sub['es_presion'].mean():.2f} | {sub['es_cuidado'].mean():.2f} |"
        )

    md += [
        "",
        "### Distribución de Zonas Críticas (Zona Cero) por Alcaldía (solo analizables)",
        "| Alcaldía | AGEBs analizables | Zonas Críticas (C3) | % C3 en Alcaldía | Pob. 60+ | % Pob. 60+ | Presión | Cuidados | Ratio P/C |",
        "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ]

    alc = (
        hab.groupby("ALCALDIA", as_index=False)
        .agg(
            agebs=("CVEGEO", "count"),
            c3=("Cluster", lambda s: int((s == 3).sum())),
            pob_tot=("POBTOT", "sum"),
            pob60=("P_60YMAS", "sum"),
            presion=("es_presion", "sum"),
            cuidado=("es_cuidado", "sum"),
        )
        .sort_values(["c3", "pob60"], ascending=[False, False])
    )
    for _, r in alc.iterrows():
        pct_c3 = (r["c3"] / r["agebs"] * 100) if r["agebs"] else 0
        pct_60 = (r["pob60"] / r["pob_tot"] * 100) if r["pob_tot"] else 0
        ratio = r["presion"] / max(1, r["cuidado"])
        md.append(
            f"| {r['ALCALDIA']} | {int(r['agebs']):,} | {int(r['c3']):,} | {pct_c3:.1f}% | "
            f"{int(r['pob60']):,} | {pct_60:.1f}% | {int(r['presion']):,} | {int(r['cuidado']):,} | {ratio:.2f}x |"
        )

    md.append("")
    md.extend(summarize_json_file(PROCESSED / "dashboard_demografia.json", "3. Dashboard · Demografía (CONAPO y CPV 2020)"))
    md.extend(summarize_json_file(PROCESSED / "dashboard_cuidados.json", "4. Dashboard · Cuidados (ENADID 2023 y ENUT 2024)"))
    md.extend(summarize_json_file(PROCESSED / "dashboard_economia.json", "5. Dashboard · Economía (ENOE y CONEVAL 2010–2020)"))
    md.extend(summarize_json_file(PROCESSED / "dashboard_infraestructura.json", "6. Dashboard · Infraestructura (DENUE 2026, CLUES 2025, PILARES)"))

    OUT_FILE.write_text("\n".join(md), encoding="utf-8")
    print(f"Listo: {OUT_FILE} ({OUT_FILE.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()