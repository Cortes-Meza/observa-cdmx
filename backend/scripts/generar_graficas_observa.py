from pathlib import Path
import matplotlib.pyplot as plt
import matplotlib.ticker as ticker

# =============================================================================
# CONFIGURACIÓN (Paleta oficial OBSERVA · 03_BRAND_VISUAL.md)
# =============================================================================
OUTPUT_DIR = Path("/home/bbadd13/Observatorio de datos /plots")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
FORMATOS = ("svg", "pdf")

PALETA = {
    "bosque": "#173d2d",
    "coral": "#ed795f",
    "salvia": "#58a77f",
    "neutro": "#b8c2ba",
    "dona_base": "#e4e9e5",
    "texto_sec": "#4a5d54",
}

plt.rcParams.update({
    "font.family": "sans-serif",
    "font.sans-serif": ["Plus Jakarta Sans", "Inter", "DejaVu Sans", "Arial"],
    "axes.facecolor": "none",
    "figure.facecolor": "none",
    "savefig.facecolor": "none",
    "text.color": PALETA["bosque"],
    "axes.labelcolor": PALETA["bosque"],
    "xtick.color": PALETA["bosque"],
    "ytick.color": PALETA["bosque"],
    "pdf.fonttype": 42,
    "svg.fonttype": "path",
})

# =============================================================================
# DATOS OFICIALES VERIFICADOS (CPV 2020 y ENADID 2023)
# =============================================================================
# Panel 1: Presión inmobiliaria medida por vacancia habitacional (Tabla 4 y 8)
cat_vacancia = ["Zonas de menor\npresión", "Zonas críticas\n(Zona Cero)"]
val_vacancia = [10.14, 25.90]
col_vacancia = [PALETA["neutro"], PALETA["coral"]]

# Panel 2: Vulnerabilidad funcional en población 60+ CDMX (ENADID 2023)
# Si prefieres carencia de seguridad social (CONEVAL 2020), cambia a [47.04, 52.96]
cat_vuln = ["Con limitación\nfuncional", "Sin limitación\nreportada"]
val_vuln = [29.13, 70.87]
col_vuln = [PALETA["coral"], PALETA["dona_base"]]

# =============================================================================
# PANEL DOBLE LIMPIO (sin títulos principales ni cajas flotantes para Canva)
# =============================================================================
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13.5, 5.4), dpi=150)
plt.subplots_adjust(wspace=0.28)

# --- Panel Izquierdo: Barras + línea punteada ---
bars = ax1.bar(cat_vacancia, val_vacancia, color=col_vacancia, width=0.52, zorder=3)

for idx, bar in enumerate(bars):
    yval = bar.get_height()
    ax1.text(
        bar.get_x() + bar.get_width() / 2,
        yval + 0.8,
        f"{yval:.2f}%",
        ha="center",
        va="bottom",
        fontsize=13.5,
        fontweight="bold",
        color=PALETA["coral"] if idx == 1 else PALETA["bosque"],
    )

# Línea punteada ascendente (deja el centro libre para tu etiqueta en Canva)
ax1.plot(
    [0, 1],
    val_vacancia,
    color=PALETA["coral"],
    linestyle="--",
    linewidth=2.2,
    alpha=0.85,
    zorder=4,
)

ax1.set_ylim(0, 32)
ax1.set_ylabel("Vivienda deshabitada (%)", fontsize=11.5, fontweight="bold", labelpad=8)
ax1.yaxis.set_major_formatter(ticker.PercentFormatter(decimals=0))
ax1.tick_params(axis="x", labelsize=12, pad=8)
ax1.tick_params(axis="y", labelsize=11)
ax1.spines["top"].set_visible(False)
ax1.spines["right"].set_visible(False)
ax1.spines["left"].set_color(PALETA["bosque"])
ax1.spines["bottom"].set_color(PALETA["bosque"])

# --- Panel Derecho: Gráfica de Dona ---
wedges, texts, autotexts = ax2.pie(
    val_vuln,
    labels=cat_vuln,
    colors=col_vuln,
    autopct="%1.2f%%",
    startangle=90,
    pctdistance=0.78,
    labeldistance=1.12,
    wedgeprops=dict(width=0.38, edgecolor="none"),
    textprops=dict(color=PALETA["bosque"], fontweight="bold", fontsize=11.5),
)

texts[0].set_color(PALETA["coral"])
autotexts[0].set_color("#ffffff")
autotexts[0].set_fontsize(12.5)
autotexts[1].set_color(PALETA["bosque"])
autotexts[1].set_fontsize(12.5)

ax2.text(
    0,
    0,
    "Personas 60+\nen la CDMX",
    ha="center",
    va="center",
    fontsize=12.5,
    fontweight="bold",
    color=PALETA["texto_sec"],
)
ax2.set_aspect("equal")

# =============================================================================
# EXPORTACIÓN EN SVG Y PDF TRANSPARENTES
# =============================================================================
for ext in FORMATOS:
    ruta = OUTPUT_DIR / f"Slide3C_Vacancia_Vulnerabilidad.{ext}"
    fig.savefig(
        ruta,
        format=ext,
        dpi=300,
        bbox_inches="tight",
        pad_inches=0.15,
        transparent=True,
    )
    print(f"Exportada: {ruta}")

plt.close(fig)