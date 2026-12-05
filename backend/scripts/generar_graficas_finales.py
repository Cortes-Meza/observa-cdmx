# generar_graficas_finales.py
from pathlib import Path
import matplotlib.pyplot as plt
import matplotlib.ticker as ticker

# =============================================================================
# CONFIGURACIÓN GLOBAL (Paleta oficial OBSERVA · 03_BRAND_VISUAL.md)
# =============================================================================
OUTPUT_DIR = Path("/home/bbadd13/Observatorio de datos /plots")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

PALETA = {
    "fondo": "#f7f8f5",
    "bosque": "#173d2d",
    "coral": "#ed795f",
    "ambar": "#efb65c",
    "esmeralda": "#2d7457",
    "salvia": "#58a77f",
    "gris": "#cbd4cd",
}

plt.rcParams.update({
    "font.family": "sans-serif",
    "font.sans-serif": ["Plus Jakarta Sans", "Inter", "DejaVu Sans", "Arial"],
    "axes.facecolor": PALETA["fondo"],
    "figure.facecolor": PALETA["fondo"],
    "savefig.facecolor": PALETA["fondo"],
    "text.color": PALETA["bosque"],
    "axes.labelcolor": PALETA["bosque"],
    "xtick.color": PALETA["bosque"],
    "ytick.color": PALETA["bosque"],
    "axes.edgecolor": PALETA["bosque"],
    "axes.linewidth": 1.0,
})


def limpiar_ejes(ax, grid_axis="y"):
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.spines["left"].set_color(PALETA["bosque"])
    ax.spines["bottom"].set_color(PALETA["bosque"])
    if grid_axis:
        ax.grid(
            axis=grid_axis,
            linestyle="--",
            linewidth=0.8,
            color=PALETA["gris"],
            alpha=0.75,
            zorder=0,
        )
    ax.set_axisbelow(True)


def guardar_pdf(fig, nombre_archivo):
    ruta = OUTPUT_DIR / nombre_archivo
    fig.savefig(
        ruta,
        dpi=300,
        bbox_inches="tight",
        pad_inches=0.25,
        facecolor=PALETA["fondo"],
    )
    plt.close(fig)
    print(f"Exportada: {ruta}")


# =============================================================================
# GRÁFICA 1: Proyección Demográfica CONAPO 2024–2040 (Slide 5 · Panel izq.)
# =============================================================================
def generar_grafica_1():
    anios = [2024, 2026, 2030, 2035, 2040]
    pob_60 = [1.59, 1.69, 1.90, 2.15, 2.34]
    pob_0_4 = [0.46, 0.44, 0.40, 0.36, 0.32]

    fig, ax = plt.subplots(figsize=(8.6, 5.4), dpi=150)

    # Líneas comparativas
    ax.plot(
        anios,
        pob_60,
        color=PALETA["coral"],
        linewidth=3.4,
        marker="o",
        markersize=8.5,
        markerfacecolor=PALETA["coral"],
        markeredgecolor=PALETA["fondo"],
        markeredgewidth=1.5,
        label="Población 60+ años",
        zorder=4,
    )
    ax.plot(
        anios,
        pob_0_4,
        color=PALETA["esmeralda"],
        linewidth=2.8,
        marker="o",
        markersize=7.5,
        markerfacecolor=PALETA["esmeralda"],
        markeredgecolor=PALETA["fondo"],
        markeredgewidth=1.5,
        label="Población 0–4 años",
        zorder=4,
    )

    # Etiquetas de valor directo sobre cada punto
    for x, y in zip(anios, pob_60):
        ax.annotate(
            f"{y:.2f}M",
            (x, y),
            textcoords="offset points",
            xytext=(0, 11),
            ha="center",
            va="bottom",
            fontsize=11,
            fontweight="bold",
            color=PALETA["coral"],
        )

    for x, y in zip(anios, pob_0_4):
        ax.annotate(
            f"{y:.2f}M",
            (x, y),
            textcoords="offset points",
            xytext=(0, -17),
            ha="center",
            va="top",
            fontsize=10.5,
            fontweight="bold",
            color=PALETA["esmeralda"],
        )

    # Anotaciones porcentuales clave
    ax.annotate(
        "17.3%",
        xy=(2024, 1.59),
        xytext=(2024, 1.32),
        ha="center",
        va="top",
        fontsize=11,
        fontweight="bold",
        color=PALETA["coral"],
        bbox=dict(
            boxstyle="round,pad=0.3",
            facecolor=PALETA["fondo"],
            edgecolor=PALETA["coral"],
            linewidth=1.1,
        ),
    )

    ax.annotate(
        "27.1% (+47%)",
        xy=(2040, 2.34),
        xytext=(2038.6, 2.66),
        ha="center",
        va="bottom",
        fontsize=11.5,
        fontweight="bold",
        color=PALETA["fondo"],
        bbox=dict(
            boxstyle="round,pad=0.35",
            facecolor=PALETA["coral"],
            edgecolor="none",
        ),
        arrowprops=dict(arrowstyle="-", color=PALETA["coral"], lw=1.2),
    )

    ax.annotate(
        "-30.4%",
        xy=(2040, 0.32),
        xytext=(2039.2, 0.62),
        ha="center",
        va="bottom",
        fontsize=11,
        fontweight="bold",
        color=PALETA["fondo"],
        bbox=dict(
            boxstyle="round,pad=0.32",
            facecolor=PALETA["esmeralda"],
            edgecolor="none",
        ),
        arrowprops=dict(arrowstyle="-", color=PALETA["esmeralda"], lw=1.2),
    )
12

    ax.set_title(
        "Transición Demográfica en la CDMX (2024–2040)",
        fontsize=14.5,
        fontweight="bold",
        loc="left",
        pad=16,
        color=PALETA["bosque"],
    )
    ax.set_ylabel("Millones de personas", fontsize=11.5, fontweight="bold", labelpad=10)
    ax.set_xticks(anios)
    ax.set_xlim(2022.8, 2041.8)
    ax.set_ylim(0, 2.95)
    ax.yaxis.set_major_formatter(ticker.FormatStrFormatter("%.1fM"))
    ax.tick_params(axis="both", labelsize=11)

    ax.legend(
        frameon=False,
        loc="upper left",
        fontsize=11,
        ncol=2,
        bbox_to_anchor=(0, 1.01),
    )

    limpiar_ejes(ax, grid_axis="y")
    guardar_pdf(fig, "grafica_1_conapo_2040.pdf")


# =============================================================================
# GRÁFICA 2: Top 6 Alcaldías en Riesgo Crítico (Slide 5 · Panel der.)
# =============================================================================
def generar_grafica_2():
    alcaldias = [
        "Cuauhtémoc",
        "Miguel Hidalgo",
        "Benito Juárez",
        "Álvaro Obregón",
        "Venustiano Carranza",
        "Coyoacán",
    ]
    zonas = [49, 17, 14, 7, 7, 6]
    ratios = ["2.28x P/C", "1.61x P/C", "1.35x P/C", "1.13x P/C", "1.71x P/C", "1.11x P/C"]
    colores = [
        PALETA["coral"],
        PALETA["coral"],
        PALETA["coral"],
        PALETA["salvia"],
        PALETA["salvia"],
        PALETA["salvia"],
    ]

    fig, ax = plt.subplots(figsize=(8.6, 5.4), dpi=150)

    y_pos = range(len(alcaldias))
    bars = ax.barh(y_pos, zonas, color=colores, height=0.62, zorder=3)
    ax.invert_yaxis()

    for idx, (bar, val, ratio) in enumerate(zip(bars, zonas, ratios)):
        ax.text(
            val + 1.0,
            bar.get_y() + bar.get_height() / 2,
            f"{val} ({ratio})",
            va="center",
            ha="left",
            fontsize=11.5,
            fontweight="bold",
            color=PALETA["coral"] if idx < 3 else PALETA["bosque"],
        )

    # Caja discreta de hallazgo
    ax.text(
        0.96,
        0.16,
        "Top 3 = 64.5% de las zonas críticas",
        transform=ax.transAxes,
        ha="right",
        va="center",
        fontsize=11,
        fontweight="bold",
        color=PALETA["bosque"],
        bbox=dict(
            boxstyle="round,pad=0.5",
            facecolor="#eef1ec",
            edgecolor=PALETA["coral"],
            linewidth=1.3,
        ),
    )

    ax.set_title(
        "Top 6 Alcaldías en Riesgo Crítico · Zona Cero (n = 124)",
        fontsize=14,
        fontweight="bold",
        loc="left",
        pad=16,
        color=PALETA["bosque"],
    )
    ax.set_xlabel("Número de zonas críticas (AGEBs)", fontsize=11.5, fontweight="bold", labelpad=10)
    ax.set_yticks(list(y_pos))
    ax.set_yticklabels(alcaldias, fontsize=11.5, fontweight="bold")
    ax.set_xlim(0, 66)
    ax.tick_params(axis="x", labelsize=11)

    limpiar_ejes(ax, grid_axis="x")
    guardar_pdf(fig, "grafica_2_alcaldias_criticas.pdf")


# =============================================================================
# GRÁFICA 3: Curva de Sensibilidad del Simulador de Arraigo (Slide 8)
# =============================================================================
def generar_grafica_3():
    descuentos = [10, 20, 30, 35, 40, 50, 60, 70]
    p_60ymas = 925

    personas_protegidas = [round(p_60ymas * (d / 100) * 0.65) for d in descuentos]
    ahorro_anual = [p * 0.082 for p in personas_protegidas]

    colores = [
        PALETA["coral"] if d == 35 else PALETA["bosque"]
        for d in descuentos
    ]

    fig, ax = plt.subplots(figsize=(9.6, 5.4), dpi=150)

    x_pos = range(len(descuentos))
    bars = ax.bar(x_pos, ahorro_anual, color=colores, width=0.62, zorder=3)

    for bar, d, ahorro, pers in zip(bars, descuentos, ahorro_anual, personas_protegidas):
        es_destacado = d == 35
        ax.text(
            bar.get_x() + bar.get_width() / 2,
            ahorro + 0.75,
            f"${ahorro:.1f}M\n({pers} pers.)",
            ha="center",
            va="bottom",
            fontsize=10.2 if not es_destacado else 10.8,
            fontweight="bold",
            color=PALETA["coral"] if es_destacado else PALETA["bosque"],
            linespacing=1.25,
        )

    ax.set_title(
        "Simulador de Arraigo: Ahorro Anual Estimado según Descuento Predial",
        fontsize=14,
        fontweight="bold",
        loc="left",
        pad=16,
        color=PALETA["bosque"],
    )
    ax.set_xlabel("Descuento predial aplicado (%)", fontsize=11.5, fontweight="bold", labelpad=10)
    ax.set_ylabel("Ahorro anual estimado (millones de MXN)", fontsize=11.5, fontweight="bold", labelpad=10)

    ax.set_xticks(list(x_pos))
    ax.set_xticklabels([f"{d}%" for d in descuentos], fontsize=11.5, fontweight="bold")
    for tick_label, d in zip(ax.get_xticklabels(), descuentos):
        if d == 35:
            tick_label.set_color(PALETA["coral"])

    ax.set_ylim(0, max(ahorro_anual) * 1.24)
    ax.yaxis.set_major_formatter(ticker.FormatStrFormatter("$%.0fM"))
    ax.tick_params(axis="y", labelsize=11)

    limpiar_ejes(ax, grid_axis="y")
    guardar_pdf(fig, "grafica_3_simulador_arraigo.pdf")


if __name__ == "__main__":
    generar_grafica_1()
    generar_grafica_2()
    generar_grafica_3()