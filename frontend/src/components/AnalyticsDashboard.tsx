import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";

const ENV_API = (
  import.meta as ImportMeta & { env?: Record<string, string | undefined> }
).env?.VITE_API_URL?.trim();
const DASHBOARD_RESUMEN_URL = ENV_API
  ? `${ENV_API.replace(/\/+$/, "")}/api/v1/observatorio/dashboard/resumen`
  : "/data/dashboard_resumen.json";

// Paleta oficial OBSERVA
const PALETTE = {
  forest: "#173d2d",
  coral: "#ed795f",
  amber: "#efb65c",
  emerald: "#2d7457",
  sage: "#58a77f",
  cream: "#f7f8f5",
  muted: "#62766b",
  border: "#dce3dc",
  grid: "#e8ede8",
} as const;

const CLUSTER_CONFIG: Record<
  number,
  { name: string; short: string; color: string; order: number }
> = {
  3: { name: "Riesgo Crítico · Zona Cero", short: "Riesgo Crítico", color: PALETTE.coral, order: 1 },
  4: { name: "Riesgo Alto", short: "Riesgo Alto", color: PALETTE.amber, order: 2 },
  2: { name: "Riesgo Moderado", short: "Riesgo Moderado", color: PALETTE.sage, order: 3 },
  1: { name: "Riesgo Bajo", short: "Riesgo Bajo", color: PALETTE.forest, order: 4 },
};

type TabKey = "panoramica" | "edad" | "cuidados" | "economia";
type ScopeKind = "alcaldia" | "estatal" | "comparativo";

interface AnalyticsDashboardProps {
  geoData: any;
  alcaldiasMap: Record<string, string>;
  onSwitchToMap: () => void;
  excludedAgebs?: Set<string> | string[];
}

interface DemografiaSerieCdmx {
  ano: number;
  pob_total: number;
  primera_infancia_0_4: number;
  infancia_5_14: number;
  adolescencia_15_19: number;
  adultos_mayores_60_mas: number;
  pct_60_mas: number;
}

interface DemografiaAlcaldiaItem {
  cve_mun: string;
  alcaldia: string;
  crecimiento_60mas_2020_2040_pct: number;
  serie: {
    ano: number;
    pob_total: number;
    adultos_mayores_60_mas: number;
    pct_60_mas: number;
  }[];
}

interface Cpv2020TotalItem {
  cve_mun: string;
  POBTOT: number;
  POBFEM: number;
  POBMAS: number;
}

interface DemografiaResponse {
  meta: { fuentes: string[]; nivel: string; filtro_cve_mun?: string };
  serie_cdmx_1990_2040: DemografiaSerieCdmx[];
  por_alcaldia: DemografiaAlcaldiaItem[];
  cpv2020_totales: Cpv2020TotalItem[];
}

interface EnutGrupo {
  trab_no_rem_hog: number;
  trab_no_rem_cuid_hog: number;
  cuid_int_60mas_con_cp: number;
  cuid_esp_disc_enf: number;
  activ_merc: number;
}

interface CuidadosResponse {
  meta: { fuentes: string[]; nota_metodologica: string };
  enadid_2023: {
    nivel: string;
    factor_expansion: string;
    poblacion_total_expandida: number;
    poblacion_60ymas_expandida: number;
    poblacion_60ymas_con_discapacidad: number;
    pct_discapacidad_en_60ymas: number;
    poblacion_60ymas_con_limitacion: number;
    pct_limitacion_en_60ymas: number;
    distribucion_60ymas_sexo: { mujeres: number; hombres: number };
    demanda_por_grupo: {
      primera_infancia_0a2: number;
      preescolar_3a5: number;
      escolar_6a11: number;
      adultos_mayores_60ymas: number;
      adultos_mayores_65ymas: number;
    };
  };
  enut_2024: {
    nivel: string;
    factor_expansion: string;
    horas_semanales_promedio: {
      total: EnutGrupo;
      hombres: EnutGrupo;
      mujeres: EnutGrupo;
    };
  };
}

interface EnoeBloque {
  poblacion_expandida: number;
  mujeres_pct: number;
  ingreso_mensual_promedio_mxn: number;
  informalidad_pct: number;
}

interface ConevalMetrics {
  pobreza_pct_2010: number;
  pobreza_pct_2015: number;
  pobreza_pct_2020: number;
  pobreza_personas_2020: number;
  pobreza_extrema_pct_2020: number;
  pobreza_extrema_personas_2020: number;
  carencia_seguridad_social_pct_2020: number;
  carencia_seguridad_social_personas_2020: number;
  carencia_salud_pct_2020: number;
  carencia_salud_personas_2020: number;
  carencia_alimentacion_pct_2020: number;
  ingreso_inferior_lpi_pct_2020: number;
}

interface ConevalAlcaldiaItem extends ConevalMetrics {
  cve_mun: string;
  alcaldia: string;
}

interface EconomiaResponse {
  meta: { fuentes: string[]; nota_metodologica: string; filtro_cve_mun?: string };
  enoe: {
    nivel: string;
    factor_expansion: string;
    proveedores_remunerados_total: EnoeBloque;
    proveedores_60ymas: EnoeBloque;
  };
  coneval_2010_2020: {
    nivel: string;
    archivo: string;
    cdmx_estatal: ConevalMetrics;
    por_alcaldia: ConevalAlcaldiaItem[];
  };
}

interface InfraAlcaldiaItem {
  cve_mun: string;
  alcaldia: string;
  denue_unidades_cuidado: number;
  denue_desglose: {
    salud_general: number;
    cuidado_infantil: number;
    centro_dif: number;
    rehabilitacion_discapacidad: number;
    cuidado_adulto_mayor: number;
  };
  clues_unidades_salud: number;
  clues_con_hospitalizacion: number;
  clues_con_rehabilitacion: number;
  pilares_total: number;
  infraestructura_social_total: number;
  total_escudo_cuidados: number;
}

interface InfraestructuraResponse {
  meta: { fuentes: string[]; nivel: string; filtro_cve_mun?: string };
  por_alcaldia: InfraAlcaldiaItem[];
}

interface DashboardResumenResponse {
  filtro_cve_mun: string;
  demografia: DemografiaResponse;
  cuidados: CuidadosResponse;
  economia: EconomiaResponse;
  infraestructura: InfraestructuraResponse;
}

interface GeoAlcaldiaAgg {
  cveMun: string;
  alcaldia: string;
  shortName: string;
  agebs: number;
  pobTot: number;
  pob60: number;
  pob60F: number;
  pob60M: number;
  pconDisc: number;
  pconLimi: number;
  vivTot: number;
  vivHab: number;
  esCuidado: number;
  esPresion: number;
  pct60: number;
  pctDiscap: number;
  pctLimi: number;
  pctDeshab: number;
  clusterCounts: Record<number, number>;
  zonaCeroAgebs: number;
  riesgoAltoAgebs: number;
}

const fmtInt = (n: number | undefined | null) =>
  Math.round(Number(n ?? 0)).toLocaleString("es-MX");

const fmtPct = (n: number | undefined | null, digits = 1) =>
  `${Number(n ?? 0).toFixed(digits)}%`;

const fmtMxn = (n: number | undefined | null) =>
  Number(n ?? 0).toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  });

const fmtCompact = (n: number) => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}k`;
  return String(Math.round(n));
};

const shortAlcaldiaName = (name: string) =>
  name
    .replace("Gustavo A. Madero", "G. A. Madero")
    .replace("La Magdalena Contreras", "Magdalena C.")
    .replace("Cuajimalpa de Morelos", "Cuajimalpa")
    .replace("Venustiano Carranza", "V. Carranza")
    .replace("Álvaro Obregón", "Á. Obregón");

const padCveMun = (raw: unknown, cvegeo?: unknown) => {
  if (raw !== undefined && raw !== null && String(raw).trim() !== "") {
    return String(raw).trim().padStart(3, "0");
  }
  const geo = String(cvegeo ?? "");
  return geo.length >= 5 ? geo.slice(2, 5).padStart(3, "0") : "000";
};

function StateIndicator({
  scope,
  selectedAlcaldiaLabel,
}: {
  scope: ScopeKind;
  selectedAlcaldiaLabel?: string | null;
}) {
  if (scope !== "estatal") return null;
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#efb65c]/65 bg-[#fdf5e6] px-1.5 py-0.5 text-[9px] font-semibold text-[#7c5312] sm:gap-1.5 sm:px-2 sm:text-[10px]"
      title="Indicador representativo a nivel entidad Ciudad de México; no varía al filtrar por alcaldía."
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#d99422]" />
      <span className="sm:hidden">CDMX</span>
      <span className="hidden sm:inline">
        {selectedAlcaldiaLabel ? "Dato estatal CDMX (sin filtro local)" : "Dato estatal CDMX"}
      </span>
    </span>
  );
}

function KpiCard({
  title,
  value,
  subtitle,
  scope,
  source,
  accent = "forest",
  selectedAlcaldiaLabel,
}: {
  title: string;
  value: string;
  subtitle: string;
  scope: ScopeKind;
  source: string;
  accent?: "forest" | "coral" | "amber" | "emerald";
  selectedAlcaldiaLabel?: string | null;
}) {
  const accentBar =
    accent === "coral"
      ? "border-l-[#ed795f]"
      : accent === "amber"
        ? "border-l-[#efb65c]"
        : accent === "emerald"
          ? "border-l-[#2d7457]"
          : "border-l-[#173d2d]";

  const bgTone =
    scope === "estatal"
      ? "border-[#efdfb9] bg-[#fffdf8]"
      : "border-[#dce3dc] bg-white";

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border border-l-4 px-3 py-3 shadow-[0_4px_18px_rgba(23,61,45,.04)] sm:px-4 sm:py-3.5 ${bgTone} ${accentBar}`}
    >
      <div className="flex items-start justify-between gap-1.5 sm:gap-2">
        <p className="text-[10px] font-bold uppercase leading-tight tracking-[.05em] text-[#5c7065] sm:text-[11px] sm:tracking-[.06em]">
          {title}
        </p>
        <StateIndicator scope={scope} selectedAlcaldiaLabel={selectedAlcaldiaLabel} />
      </div>

      <div className="mt-2">
        <p className="break-words font-display text-[22px] font-semibold leading-none tracking-tight text-[#173d2d] sm:text-[30px]">
          {value}
        </p>
        <p className="mt-1.5 text-[11px] leading-4 text-[#5e7167] sm:text-xs">{subtitle}</p>
      </div>

      <p className="mt-2 text-[9px] font-medium text-[#819389] sm:mt-2.5 sm:text-[10px]">{source}</p>
    </article>
  );
}

function ChartCard({
  title,
  takeaway,
  highlight,
  scope,
  source,
  selectedAlcaldiaLabel,
  footnote,
  children,
}: {
  title: string;
  takeaway: string;
  highlight?: string;
  scope: ScopeKind;
  source: string;
  selectedAlcaldiaLabel?: string | null;
  footnote?: string;
  children: React.ReactNode;
}) {
  const wrapperClass =
    scope === "estatal"
      ? "border-[#edd9b1] bg-[#fffdf8]"
      : "border-[#dce3dc] bg-white";

  return (
    <section
      className={`flex min-w-0 flex-col rounded-2xl border p-3.5 shadow-[0_6px_24px_rgba(23,61,45,.04)] sm:p-5 ${wrapperClass}`}
    >
      <div className="mb-3 flex flex-col justify-between gap-2 border-b border-[#edf1ed] pb-2.5 sm:mb-3.5 sm:flex-row sm:items-start sm:pb-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <h3 className="font-display text-[15px] font-semibold leading-snug text-[#173d2d] sm:text-[17px]">
              {title}
            </h3>
            <StateIndicator scope={scope} selectedAlcaldiaLabel={selectedAlcaldiaLabel} />
          </div>
          <p className="mt-0.5 text-[11px] leading-4 text-[#61756a] sm:text-xs sm:leading-5">
            {takeaway}
          </p>
        </div>

        {highlight && (
          <span className="shrink-0 self-start rounded-xl border border-[#dce3dc] bg-[#f7f8f5] px-2.5 py-1 text-[11px] font-bold text-[#173d2d] sm:px-3 sm:py-1.5 sm:text-xs">
            {highlight}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">{children}</div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-[#edf1ed] pt-2 text-[9px] text-[#7c8e84] sm:mt-3 sm:gap-2 sm:text-[10px]">
        <span>Fuente: {source}</span>
        {footnote && <span>{footnote}</span>}
      </div>
    </section>
  );
}

const TOOLTIP_STYLE = {
  backgroundColor: "#ffffff",
  border: "1px solid #d7e0d8",
  borderRadius: "12px",
  boxShadow: "0 10px 28px rgba(23,61,45,0.12)",
  fontSize: "12px",
  color: "#173d2d",
};

function ScrollableChart({
  heightClass = "h-[270px] sm:h-[310px]",
  minWidthClass = "min-w-[560px] sm:min-w-0",
  children,
}: {
  heightClass?: string;
  minWidthClass?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0 w-full">
      <p className="mb-1.5 flex items-center justify-end text-[10px] font-semibold text-[#7a8d83] sm:hidden">
        Desliza horizontalmente para ver las 16 alcaldías →
      </p>
      <div className="w-full overflow-x-auto pb-1 sm:overflow-visible sm:pb-0">
        <div className={`${heightClass} ${minWidthClass} w-full`}>{children}</div>
      </div>
    </div>
  );
}

export default function AnalyticsDashboard({
  geoData,
  alcaldiasMap,
  onSwitchToMap,
  excludedAgebs,
}: AnalyticsDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("panoramica");
  const [selectedMun, setSelectedMun] = useState<string>("ALL");
  const [resumen, setResumen] = useState<DashboardResumenResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
  typeof window !== "undefined" ? window.matchMedia("(max-width: 639px)").matches : false,
);

useEffect(() => {
  const mq = window.matchMedia("(max-width: 639px)");
  const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}, []);

  const excludedSet = useMemo(() => {
    if (!excludedAgebs) return new Set<string>();
    return excludedAgebs instanceof Set ? excludedAgebs : new Set(excludedAgebs);
  }, [excludedAgebs]);

  const fetchResumen = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get<DashboardResumenResponse>(
        DASHBOARD_RESUMEN_URL,
      );
      setResumen(data);
    } catch (err) {
      console.error("Error al cargar /dashboard/resumen:", err);
      setError(
        "No fue posible conectar con el servidor de datos. Verifica que el backend esté activo o intenta nuevamente.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResumen();
  }, [fetchResumen]);

  const sortedAlcaldiaOptions = useMemo(
    () =>
      Object.entries(alcaldiasMap).sort((a, b) =>
        a[1].localeCompare(b[1], "es-MX"),
      ),
    [alcaldiasMap],
  );

  const selectedAlcaldiaName =
    selectedMun === "ALL" ? null : (alcaldiasMap[selectedMun] ?? `Alcaldía ${selectedMun}`);

  // 1. Agregación homologada desde la capa territorial (excluye zonas no habitacionales y k < 10)
  const geoAgg = useMemo(() => {
    const features: any[] = Array.isArray(geoData?.features) ? geoData.features : [];
    const byMun = new Map<string, GeoAlcaldiaAgg>();

    const filteredAgebPoints: {
      cvegeo: string;
      ageb: string;
      alcaldia: string;
      esPresion: number;
      esCuidado: number;
      pob60: number;
      pct60: number;
      cluster: number;
    }[] = [];

    const clusterSummary: Record<
      number,
      { cluster: number; agebs: number; pobTot: number; pob60: number }
    > = {
      3: { cluster: 3, agebs: 0, pobTot: 0, pob60: 0 },
      4: { cluster: 4, agebs: 0, pobTot: 0, pob60: 0 },
      2: { cluster: 2, agebs: 0, pobTot: 0, pob60: 0 },
      1: { cluster: 1, agebs: 0, pobTot: 0, pob60: 0 },
    };

    let totalAgebs = 0;
    let totalPob = 0;
    let totalPob60 = 0;
    let totalPob60F = 0;
    let totalPob60M = 0;
    let totalDisc = 0;
    let totalLimi = 0;
    let totalViv = 0;
    let totalVivHab = 0;
    let totalCuidado = 0;
    let totalPresion = 0;

    let scopedAgebs = 0;
    let scopedPob = 0;
    let scopedPob60 = 0;
    let scopedPob60F = 0;
    let scopedPob60M = 0;
    let scopedDisc = 0;
    let scopedLimi = 0;
    let scopedViv = 0;
    let scopedVivHab = 0;
    let scopedCuidado = 0;
    let scopedPresion = 0;

    for (const f of features) {
      const p = f?.properties;
      if (!p) continue;

      const cvegeo = String(p.CVEGEO ?? "");
      const pobTot = Number(p.POBTOT) || 0;
      const pob60 = Number(p.P_60YMAS) || 0;

      // Filtro habitacional y k-anonimato (k >= 10)
      if (pobTot < 50 || pob60 < 10 || excludedSet.has(cvegeo)) continue;

      const cveMun = padCveMun(p.CVE_MUN, cvegeo);
      const alcaldia = alcaldiasMap[cveMun] ?? `Alcaldía ${cveMun}`;
      const pob60F = Number(p.P_60YMAS_F) || 0;
      const pob60M = Number(p.P_60YMAS_M) || 0;
      const pconDisc = Number(p.PCON_DISC) || 0;
      const pconLimi = Number(p.PCON_LIMI) || 0;
      const vivTot = Number(p.VIVTOT) || 0;
      const vivHab = Number(p.VIVPAR_HAB) || 0;
      const esCuidado = Number(p.es_cuidado) || 0;
      const esPresion = Number(p.es_presion) || 0;
      const rawCluster = Number(p.Cluster);
      const cluster = rawCluster === 0 || Number.isNaN(rawCluster) ? 1 : rawCluster;

      totalAgebs += 1;
      totalPob += pobTot;
      totalPob60 += pob60;
      totalPob60F += pob60F;
      totalPob60M += pob60M;
      totalDisc += pconDisc;
      totalLimi += pconLimi;
      totalViv += vivTot;
      totalVivHab += vivHab;
      totalCuidado += esCuidado;
      totalPresion += esPresion;

      let row = byMun.get(cveMun);
      if (!row) {
        row = {
          cveMun,
          alcaldia,
          shortName: shortAlcaldiaName(alcaldia),
          agebs: 0,
          pobTot: 0,
          pob60: 0,
          pob60F: 0,
          pob60M: 0,
          pconDisc: 0,
          pconLimi: 0,
          vivTot: 0,
          vivHab: 0,
          esCuidado: 0,
          esPresion: 0,
          pct60: 0,
          pctDiscap: 0,
          pctLimi: 0,
          pctDeshab: 0,
          clusterCounts: { 1: 0, 2: 0, 3: 0, 4: 0 },
          zonaCeroAgebs: 0,
          riesgoAltoAgebs: 0,
        };
        byMun.set(cveMun, row);
      }

      row.agebs += 1;
      row.pobTot += pobTot;
      row.pob60 += pob60;
      row.pob60F += pob60F;
      row.pob60M += pob60M;
      row.pconDisc += pconDisc;
      row.pconLimi += pconLimi;
      row.vivTot += vivTot;
      row.vivHab += vivHab;
      row.esCuidado += esCuidado;
      row.esPresion += esPresion;
      row.clusterCounts[cluster] = (row.clusterCounts[cluster] ?? 0) + 1;
      if (cluster === 3) row.zonaCeroAgebs += 1;
      if (cluster === 4) row.riesgoAltoAgebs += 1;

      if (selectedMun === "ALL" || cveMun === selectedMun) {
        scopedAgebs += 1;
        scopedPob += pobTot;
        scopedPob60 += pob60;
        scopedPob60F += pob60F;
        scopedPob60M += pob60M;
        scopedDisc += pconDisc;
        scopedLimi += pconLimi;
        scopedViv += vivTot;
        scopedVivHab += vivHab;
        scopedCuidado += esCuidado;
        scopedPresion += esPresion;

        if (!clusterSummary[cluster]) {
          clusterSummary[cluster] = { cluster, agebs: 0, pobTot: 0, pob60: 0 };
        }
        clusterSummary[cluster].agebs += 1;
        clusterSummary[cluster].pobTot += pobTot;
        clusterSummary[cluster].pob60 += pob60;

        if (selectedMun !== "ALL") {
          filteredAgebPoints.push({
            cvegeo,
            ageb: String(p.CVE_AGEB ?? cvegeo.slice(-4)),
            alcaldia,
            esPresion,
            esCuidado,
            pob60: Math.round(pob60),
            pct60: Number(Number(p.PCT_60YMAS ?? 0).toFixed(1)),
            cluster,
          });
        }
      }
    }

    const alcaldias = Array.from(byMun.values()).map((r) => ({
      ...r,
      pct60: r.pobTot > 0 ? Number(((r.pob60 / r.pobTot) * 100).toFixed(2)) : 0,
      pctDiscap: r.pobTot > 0 ? Number(((r.pconDisc / r.pobTot) * 100).toFixed(2)) : 0,
      pctLimi: r.pobTot > 0 ? Number(((r.pconLimi / r.pobTot) * 100).toFixed(2)) : 0,
      pctDeshab:
        r.vivTot > 0
          ? Number((((r.vivTot - r.vivHab) / r.vivTot) * 100).toFixed(2))
          : 0,
    }));

    const cdmxPct60 = totalPob > 0 ? Number(((totalPob60 / totalPob) * 100).toFixed(1)) : 0;

    const clusterDonut = [3, 4, 2, 1].map((id) => {
      const cfg = CLUSTER_CONFIG[id];
      const item = clusterSummary[id] ?? { cluster: id, agebs: 0, pobTot: 0, pob60: 0 };
      return {
        cluster: id,
        name: cfg.name,
        short: cfg.short,
        color: cfg.color,
        agebs: item.agebs,
        pob60: Math.round(item.pob60),
        pctAgebs: scopedAgebs > 0 ? Number(((item.agebs / scopedAgebs) * 100).toFixed(1)) : 0,
      };
    });

    const ratioPC =
      scopedCuidado > 0 ? Number((scopedPresion / scopedCuidado).toFixed(2)) : 0;

    return {
      hasData: features.length > 0,
      alcaldias,
      alcaldiasByPct60: [...alcaldias].sort((a, b) => b.pct60 - a.pct60),
      alcaldiasByDiscap: [...alcaldias].sort((a, b) => b.pctDeshab - a.pctDeshab),
      clusterDonut,
      filteredAgebPoints,
      cdmxPct60,
      ratioPC,
      totals: {
        agebs: totalAgebs,
        pobTot: totalPob,
        pob60: totalPob60,
      },
      scoped: {
        agebs: scopedAgebs,
        pobTot: scopedPob,
        pob60: scopedPob60,
        pob60F: scopedPob60F,
        pob60M: scopedPob60M,
        pconDisc: scopedDisc,
        pconLimi: scopedLimi,
        vivTot: scopedViv,
        vivHab: scopedVivHab,
        esCuidado: scopedCuidado,
        esPresion: scopedPresion,
        pct60: scopedPob > 0 ? Number(((scopedPob60 / scopedPob) * 100).toFixed(1)) : 0,
        pct60F: scopedPob60 > 0 ? Number(((scopedPob60F / scopedPob60) * 100).toFixed(0)) : 0,
        pctDiscap: scopedPob > 0 ? Number(((scopedDisc / scopedPob) * 100).toFixed(1)) : 0,
        pctLimi: scopedPob > 0 ? Number(((scopedLimi / scopedPob) * 100).toFixed(1)) : 0,
        pctDeshab:
          scopedViv > 0
            ? Number((((scopedViv - scopedVivHab) / scopedViv) * 100).toFixed(1))
            : 0,
        zonaCero: clusterSummary[3]?.agebs ?? 0,
        riesgoAlto: clusterSummary[4]?.agebs ?? 0,
      },
    };
  }, [geoData, alcaldiasMap, selectedMun, excludedSet]);

  // 2. Infraestructura de cuidados
  const infraData = useMemo(() => {
    const list = resumen?.infraestructura?.por_alcaldia ?? [];
    const scopedList =
      selectedMun === "ALL"
        ? list
        : list.filter((i) => padCveMun(i.cve_mun) === selectedMun);

    const sum = scopedList.reduce(
      (acc, item) => {
        acc.denueTotal += item.denue_unidades_cuidado || 0;
        acc.saludGeneral += item.denue_desglose?.salud_general || 0;
        acc.cuidadoInfantil += item.denue_desglose?.cuidado_infantil || 0;
        acc.centroDif += item.denue_desglose?.centro_dif || 0;
        acc.rehabDiscap += item.denue_desglose?.rehabilitacion_discapacidad || 0;
        acc.cuidadoAdultoMayor += item.denue_desglose?.cuidado_adulto_mayor || 0;
        acc.cluesTotal += item.clues_unidades_salud || 0;
        acc.cluesHosp += item.clues_con_hospitalizacion || 0;
        acc.cluesRehab += item.clues_con_rehabilitacion || 0;
        acc.pilares += item.pilares_total || 0;
        acc.infraSocial += item.infraestructura_social_total || 0;
        acc.escudoTotal += item.total_escudo_cuidados || 0;
        return acc;
      },
      {
        denueTotal: 0,
        saludGeneral: 0,
        cuidadoInfantil: 0,
        centroDif: 0,
        rehabDiscap: 0,
        cuidadoAdultoMayor: 0,
        cluesTotal: 0,
        cluesHosp: 0,
        cluesRehab: 0,
        pilares: 0,
        infraSocial: 0,
        escudoTotal: 0,
      },
    );

    const desgloseCategorias = [
      { label: "Salud general", value: sum.saludGeneral, color: PALETTE.forest },
      { label: "Cuidado infantil", value: sum.cuidadoInfantil, color: PALETTE.sage },
      { label: "Centros DIF", value: sum.centroDif, color: PALETTE.emerald },
      { label: "Rehabilitación", value: sum.rehabDiscap, color: PALETTE.amber },
      { label: "Especializado 60+", value: sum.cuidadoAdultoMayor, color: PALETTE.coral },
    ];

    const pctEsp60 =
      sum.denueTotal > 0
        ? Number(((sum.cuidadoAdultoMayor / sum.denueTotal) * 100).toFixed(2))
        : 0;

    return { sum, desgloseCategorias, pctEsp60 };
  }, [resumen, selectedMun]);

  // 3. Demografía y Proyecciones CONAPO 2040
  const demoData = useMemo(() => {
    const serieCdmx = resumen?.demografia?.serie_cdmx_1990_2040 ?? [];
    const porAlcaldia = resumen?.demografia?.por_alcaldia ?? [];
    const cpvList = resumen?.demografia?.cpv2020_totales ?? [];

    const firstCdmx = serieCdmx[0];
    const lastCdmx = serieCdmx[serieCdmx.length - 1];
    const cdmxPctByYear = new Map<number, number>(
      serieCdmx.map((row) => [row.ano, row.pct_60_mas]),
    );

    const selectedConapo =
      selectedMun === "ALL"
        ? null
        : porAlcaldia.find((a) => padCveMun(a.cve_mun) === selectedMun) ?? null;

    const selectedSerie = (selectedConapo?.serie ?? []).map((pt) => ({
      ...pt,
      cdmx_pct_60_mas: cdmxPctByYear.get(pt.ano) ?? null,
    }));

    const alcaldiasRanking2040 = porAlcaldia
      .map((a) => {
        const sorted = [...(a.serie ?? [])].sort((x, y) => x.ano - y.ano);
        const inicio = sorted[0];
        const fin = sorted[sorted.length - 1];
        return {
          cveMun: padCveMun(a.cve_mun),
          alcaldia: a.alcaldia,
          shortName: shortAlcaldiaName(a.alcaldia),
          pctInicio: inicio?.pct_60_mas ?? 0,
          pctFin: fin?.pct_60_mas ?? 0,
        };
      })
      .sort((a, b) => b.pctFin - a.pctFin);

    let growthPct = 0;
    let growthRange = "2024–2040";
    let pob60Final = lastCdmx?.adultos_mayores_60_mas ?? 0;
    let pct60Final = lastCdmx?.pct_60_mas ?? 0;
    let pobTotalFinal = lastCdmx?.pob_total ?? 0;

    if (selectedConapo && selectedConapo.serie.length >= 2) {
      const sorted = [...selectedConapo.serie].sort((x, y) => x.ano - y.ano);
      const start = sorted[0];
      const end = sorted[sorted.length - 1];
      growthRange = `${start.ano}–${end.ano}`;
      pob60Final = end.adultos_mayores_60_mas;
      pct60Final = end.pct_60_mas;
      pobTotalFinal = end.pob_total;
      growthPct =
        start.adultos_mayores_60_mas > 0
          ? Number(
              (
                ((end.adultos_mayores_60_mas - start.adultos_mayores_60_mas) /
                  start.adultos_mayores_60_mas) *
                100
              ).toFixed(1),
            )
          : 0;
    } else if (firstCdmx && lastCdmx && firstCdmx.adultos_mayores_60_mas > 0) {
      growthRange = `${firstCdmx.ano}–${lastCdmx.ano}`;
      growthPct = Number(
        (
          ((lastCdmx.adultos_mayores_60_mas - firstCdmx.adultos_mayores_60_mas) /
            firstCdmx.adultos_mayores_60_mas) *
          100
        ).toFixed(1),
      );
    }

    const scopedCpv =
      selectedMun === "ALL"
        ? cpvList
        : cpvList.filter((c) => padCveMun(c.cve_mun) === selectedMun);

    const cpvSum = scopedCpv.reduce(
      (acc, c) => {
        acc.pobTot += Number(c.POBTOT) || 0;
        acc.pobFem += Number(c.POBFEM) || 0;
        acc.pobMas += Number(c.POBMAS) || 0;
        return acc;
      },
      { pobTot: 0, pobFem: 0, pobMas: 0 },
    );

    const ratio60vsInfancia2040 =
      lastCdmx && lastCdmx.primera_infancia_0_4 > 0
        ? Number((lastCdmx.adultos_mayores_60_mas / lastCdmx.primera_infancia_0_4).toFixed(1))
        : 0;

    return {
      serieCdmx,
      firstCdmx,
      lastCdmx,
      selectedSerie,
      alcaldiasRanking2040,
      growthPct,
      growthRange,
      pob60Final,
      pct60Final,
      pobTotalFinal,
      cpvSum,
      ratio60vsInfancia2040,
    };
  }, [resumen, selectedMun]);

  // 4. Discapacidad y Cuidados
  const cuidadosData = useMemo(() => {
    const enadid = resumen?.cuidados?.enadid_2023;
    const enut = resumen?.cuidados?.enut_2024;

    const enutChart = enut
      ? [
          {
            rubro: isMobile ? "Doméstico no rem." : "Trabajo doméstico no rem.",
            Mujeres: enut.horas_semanales_promedio.mujeres.trab_no_rem_hog,
            Hombres: enut.horas_semanales_promedio.hombres.trab_no_rem_hog,
          },
          {
            rubro: isMobile ? "Cuidados hogar" : "Cuidados en el hogar",
            Mujeres: enut.horas_semanales_promedio.mujeres.trab_no_rem_cuid_hog,
            Hombres: enut.horas_semanales_promedio.hombres.trab_no_rem_cuid_hog,
          },
          {
            rubro: isMobile ? "Mayores 60+" : "Cuidado a mayores 60+",
            Mujeres: enut.horas_semanales_promedio.mujeres.cuid_int_60mas_con_cp,
            Hombres: enut.horas_semanales_promedio.hombres.cuid_int_60mas_con_cp,
          },
          {
            rubro: isMobile ? "Discapacidad" : "Cuidado por discapacidad",
            Mujeres: enut.horas_semanales_promedio.mujeres.cuid_esp_disc_enf,
            Hombres: enut.horas_semanales_promedio.hombres.cuid_esp_disc_enf,
          },
          {
            rubro: isMobile ? "Remunerado" : "Trabajo remunerado",
            Mujeres: enut.horas_semanales_promedio.mujeres.activ_merc,
            Hombres: enut.horas_semanales_promedio.hombres.activ_merc,
          },
        ]
      : [];

    const brechaDomestico = enut
      ? Number(
          (
            enut.horas_semanales_promedio.mujeres.trab_no_rem_hog -
            enut.horas_semanales_promedio.hombres.trab_no_rem_hog
          ).toFixed(1),
        )
      : 0;

    const demandaGrupos = enadid
      ? [
          {
            grupo: isMobile ? "Mayores 60+" : "Personas mayores 60+",
            personas: enadid.demanda_por_grupo.adultos_mayores_60ymas,
            color: PALETTE.coral,
          },
          {
            grupo: isMobile ? "Mayores 65+" : "Personas mayores 65+",
            personas: enadid.demanda_por_grupo.adultos_mayores_65ymas,
            color: PALETTE.amber,
          },
          {
            grupo: isMobile ? "Escolar (6–11)" : "Escolar (6 a 11 años)",
            personas: enadid.demanda_por_grupo.escolar_6a11,
            color: PALETTE.forest,
          },
          {
            grupo: isMobile ? "Preescolar (3–5)" : "Preescolar (3 a 5 años)",
            personas: enadid.demanda_por_grupo.preescolar_3a5,
            color: PALETTE.emerald,
          },
          {
            grupo: isMobile ? "Infancia (0–2)" : "Primera infancia (0 a 2)",
            personas: enadid.demanda_por_grupo.primera_infancia_0a2,
            color: PALETTE.sage,
          },
        ]
      : [];

    return { enadid, enut, enutChart, brechaDomestico, demandaGrupos };
  }, [resumen, isMobile]);

  // 5. Economía y Pobreza
  const economiaData = useMemo(() => {
    const enoe = resumen?.economia?.enoe;
    const coneval = resumen?.economia?.coneval_2010_2020;
    const cdmx = coneval?.cdmx_estatal;
    const alcaldias = coneval?.por_alcaldia ?? [];

    const selectedConeval =
      selectedMun === "ALL"
        ? null
        : alcaldias.find((a) => padCveMun(a.cve_mun) === selectedMun) ?? null;

    const activeConeval = selectedConeval ?? cdmx;

    const evolucionPobreza = cdmx
      ? [
          { ano: "2010", CDMX: cdmx.pobreza_pct_2010, Alcaldia: selectedConeval?.pobreza_pct_2010 ?? null },
          { ano: "2015", CDMX: cdmx.pobreza_pct_2015, Alcaldia: selectedConeval?.pobreza_pct_2015 ?? null },
          { ano: "2020", CDMX: cdmx.pobreza_pct_2020, Alcaldia: selectedConeval?.pobreza_pct_2020 ?? null },
        ]
      : [];

    const perfilCarencias = cdmx
      ? [
          {
            indicador: isMobile ? "Sin seg. social" : "Sin seguridad social",
            CDMX: cdmx.carencia_seguridad_social_pct_2020,
            Alcaldia: selectedConeval?.carencia_seguridad_social_pct_2020 ?? null,
          },
          {
            indicador: isMobile ? "Ingreso bajo" : "Ingreso insuficiente",
            CDMX: cdmx.ingreso_inferior_lpi_pct_2020,
            Alcaldia: selectedConeval?.ingreso_inferior_lpi_pct_2020 ?? null,
          },
          {
            indicador: "Pobreza total",
            CDMX: cdmx.pobreza_pct_2020,
            Alcaldia: selectedConeval?.pobreza_pct_2020 ?? null,
          },
          {
            indicador: isMobile ? "Sin salud" : "Sin servicios de salud",
            CDMX: cdmx.carencia_salud_pct_2020,
            Alcaldia: selectedConeval?.carencia_salud_pct_2020 ?? null,
          },
          {
            indicador: isMobile ? "Alimentación" : "Carencia alimentaria",
            CDMX: cdmx.carencia_alimentacion_pct_2020,
            Alcaldia: selectedConeval?.carencia_alimentacion_pct_2020 ?? null,
          },
          {
            indicador: "Pobreza extrema",
            CDMX: cdmx.pobreza_extrema_pct_2020,
            Alcaldia: selectedConeval?.pobreza_extrema_pct_2020 ?? null,
          },
        ]
      : [];

    const rankingConeval = [...alcaldias]
      .map((a) => ({
        cveMun: padCveMun(a.cve_mun),
        shortName: shortAlcaldiaName(a.alcaldia),
        pobreza2020: a.pobreza_pct_2020,
        carenciaSegSocial: a.carencia_seguridad_social_pct_2020,
      }))
      .sort((a, b) => b.carenciaSegSocial - a.carenciaSegSocial);

    const enoeComparativa = enoe
      ? [
          {
            grupo: "Sector general",
            ingreso: Math.round(enoe.proveedores_remunerados_total.ingreso_mensual_promedio_mxn),
          },
          {
            grupo: "Personas 60+",
            ingreso: Math.round(enoe.proveedores_60ymas.ingreso_mensual_promedio_mxn),
          },
        ]
      : [];

    const brechaIngresoPct =
      enoe && enoe.proveedores_remunerados_total.ingreso_mensual_promedio_mxn > 0
        ? Number(
            (
              ((enoe.proveedores_remunerados_total.ingreso_mensual_promedio_mxn -
                enoe.proveedores_60ymas.ingreso_mensual_promedio_mxn) /
                enoe.proveedores_remunerados_total.ingreso_mensual_promedio_mxn) *
              100
            ).toFixed(0),
          )
        : 0;

    return {
      enoe,
      activeConeval,
      evolucionPobreza,
      perfilCarencias,
      rankingConeval,
      enoeComparativa,
      brechaIngresoPct,
    };
  }, [resumen, selectedMun, isMobile]);

  const tabs: { id: TabKey; num: string; label: string }[] = [
    { id: "panoramica", num: "01", label: "Panorámica de Riesgo" },
    { id: "edad", num: "02", label: "Envejecimiento 2040" },
    { id: "cuidados", num: "03", label: "Cuidados y Oferta" },
    { id: "economia", num: "04", label: "Economía y Pobreza" },
  ];

  return (
    <div className="fixed inset-0 z-10 overflow-y-auto bg-[#f7f8f5] pb-12 pt-[82px] text-[#14271f]">
      <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-6 xl:px-8">
        {/* ENCABEZADO COMPACTO Y BARRA DE NAVEGACIÓN */}
        <section className="rounded-2xl border border-[#dce3dc] bg-white px-3.5 py-3.5 shadow-[0_6px_24px_rgba(23,61,45,.045)] sm:px-5 sm:py-4">
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-lg font-semibold tracking-tight text-[#173d2d] sm:text-2xl">
                  Tablero de Indicadores · CDMX
                </h1>
                {selectedAlcaldiaName && (
                  <span className="rounded-full bg-[#173d2d] px-2.5 py-0.5 text-[10px] font-bold text-white sm:text-[11px]">
                    {selectedAlcaldiaName}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[11px] leading-4 text-[#61756a] sm:text-xs">
                Diagnóstico territorial de envejecimiento, cuidados y vulnerabilidad con 10 fuentes oficiales.
              </p>
            </div>
              
            {/* En móvil: selector arriba a ancho completo + botones en fila balanceada */}
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
              <select
                aria-label="Filtrar por alcaldía"
                value={selectedMun}
                onChange={(e) => setSelectedMun(e.target.value)}
                className="col-span-2 h-10 w-full rounded-xl border border-[#cfd9d1] bg-[#f7f8f5] px-3 text-xs font-semibold text-[#173d2d] outline-none transition focus:border-[#2d7457] focus:bg-white sm:h-9 sm:w-auto sm:min-w-[215px]"
              >
                <option value="ALL">Todas las alcaldías (16 · CDMX)</option>
                {sortedAlcaldiaOptions.map(([cve, name]) => (
                  <option key={cve} value={cve}>
                    {name}
                  </option>
                ))}
              </select>
              
              {selectedMun !== "ALL" && (
                <button
                  type="button"
                  onClick={() => setSelectedMun("ALL")}
                  className="h-9 rounded-xl border border-[#d9e1da] bg-white px-3 text-xs font-semibold text-[#5e7167] transition hover:bg-[#eef3ef] hover:text-[#173d2d]"
                >
                  Ver toda CDMX
                </button>
              )}

              <button
                type="button"
                onClick={onSwitchToMap}
                className={`inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-[#173d2d] px-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#235440] ${
                  selectedMun === "ALL" ? "col-span-2 sm:col-span-1" : ""
                }`}
              >
                <svg
                  width={14}
                  height={14}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m12 2 9 5-9 5-9-5 9-5Z" />
                  <path d="m3 12 9 5 9-5M3 17l9 5 9-5" />
                </svg>
                Ver en Mapa
              </button>
            </div>
          </div>
              
          {/* Carrusel de pestañas deslizable en móvil, fila normal en PC */}
          <div className="mt-3 flex flex-col justify-between gap-2 border-t border-[#edf1ed] pt-3 lg:mt-3.5 lg:flex-row lg:items-center">
            <nav
              className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
              aria-label="Dimensiones del tablero"
            >
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex shrink-0 snap-start items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-[11px] font-bold transition sm:gap-2 sm:px-3.5 sm:text-xs ${
                      isActive
                        ? "border-[#173d2d] bg-[#173d2d] text-white shadow-sm"
                        : "border-[#dce3dc] bg-[#f7f8f5] text-[#173d2d] hover:border-[#58a77f] hover:bg-white"
                    }`}
                  >
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-display text-[10px] ${
                        isActive ? "bg-[#ed795f] text-white" : "bg-[#e5eee8] text-[#2d7457]"
                      }`}
                    >
                      {tab.num}
                    </span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
            
            <p className="flex items-center gap-1.5 text-[10px] text-[#6d7e74] sm:text-[11px]">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#efb65c]" />
              Las tarjetas en tono crema corresponden a encuestas estatales CDMX.
            </p>
          </div>
        </section>

        {/* ERROR DE CONEXIÓN */}
        {error && (
          <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#ed795f]/40 bg-[#fff3f0] p-4 text-xs text-[#8f3828] sm:flex-row sm:items-center">
            <p>{error}</p>
            <button
              type="button"
              onClick={fetchResumen}
              className="shrink-0 rounded-xl bg-[#ed795f] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#d9674e]"
            >
              Reintentar
            </button>
          </div>
        )}

        {/* CARGA */}
        {loading && !resumen && activeTab !== "panoramica" && (
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-[#dce3dc] bg-white/80"
              />
            ))}
          </div>
        )}

        {/* ================================================================= */}
        {/* PESTAÑA 1: PANORÁMICA DE RIESGO                                   */}
        {/* ================================================================= */}
        {activeTab === "panoramica" && (
          <div className="mt-5 space-y-5">
            {!geoAgg.hasData ? (
              <div className="rounded-2xl border border-[#dce3dc] bg-white p-8 text-center text-sm text-[#61756a]">
                Cargando capa territorial de la Ciudad de México...
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
                  <KpiCard
                    title={selectedAlcaldiaName ? `Zonas en ${selectedAlcaldiaName}` : "Zonas habitacionales"}
                    value={fmtInt(geoAgg.scoped.agebs)}
                    subtitle={`${fmtInt(geoAgg.scoped.pobTot)} habitantes en zonas analizables`}
                    scope="alcaldia"
                    source="INEGI · Censo 2020"
                    accent="forest"
                  />
                  <KpiCard
                    title="Población de 60+ años"
                    value={fmtPct(geoAgg.scoped.pct60, 1)}
                    subtitle={`${fmtInt(geoAgg.scoped.pob60)} personas mayores (${geoAgg.scoped.pct60F}% mujeres)`}
                    scope="alcaldia"
                    source="INEGI · Censo 2020"
                    accent="emerald"
                  />
                  <KpiCard
                    title="Zonas en Riesgo Crítico"
                    value={fmtInt(geoAgg.scoped.zonaCero)}
                    subtitle={`${fmtPct((geoAgg.scoped.zonaCero / Math.max(1, geoAgg.scoped.agebs)) * 100, 1)} del total · ${fmtInt(geoAgg.scoped.riesgoAlto)} en Riesgo Alto`}
                    scope="alcaldia"
                    source="Priorización OBSERVA"
                    accent="coral"
                  />
                  <KpiCard
                    title="Escudo de cuidados"
                    value={resumen ? fmtInt(infraData.sum.escudoTotal) : "—"}
                    subtitle={
                      resumen
                        ? `${fmtInt(infraData.sum.denueTotal)} cuidados · ${fmtInt(infraData.sum.cluesTotal)} salud · ${fmtInt(infraData.sum.pilares)} PILARES`
                        : "Cargando equipamiento..."
                    }
                    scope="alcaldia"
                    source="DENUE 2026 · CLUES · PILARES"
                    accent="amber"
                  />
                </div>

                {/* FILA 1: DONUT + RANKING ALCALDÍAS */}
                <div className="grid gap-5 lg:grid-cols-12">
                  <div className="min-w-0 lg:col-span-5">
                    <ChartCard
                      title="Distribución por nivel de riesgo"
                      takeaway="Segmentación territorial para priorizar prevención del desplazamiento."
                      highlight={`${fmtInt(geoAgg.scoped.zonaCero)} críticas`}
                      scope="alcaldia"
                      source="INEGI CPV 2020 y DENUE 2026"
                      footnote="Clasificación estadística K-Means consolidada a 4 niveles."
                    >
                      <div className="grid items-center gap-4 sm:grid-cols-12">
                        <div className="h-[205px] w-full sm:col-span-6 sm:h-[260px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={geoAgg.clusterDonut}
                                dataKey="agebs"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius={isMobile ? 46 : 58}
                                outerRadius={isMobile ? 76 : 96}
                                paddingAngle={2}
                              >
                                {geoAgg.clusterDonut.map((entry) => (
                                  <Cell key={entry.cluster} fill={entry.color} />
                                ))}
                              </Pie>
                              <Tooltip
                                contentStyle={TOOLTIP_STYLE}
                                formatter={(value: unknown, _name: unknown, item: any) => [
                                  `${fmtInt(Number(value))} zonas (${item?.payload?.pctAgebs ?? 0}%)`,
                                  item?.payload?.name ?? "Prioridad",
                                ]}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>

                        <div className="grid grid-cols-2 gap-2 sm:col-span-6 sm:grid-cols-1">
                          {geoAgg.clusterDonut.map((c) => (
                            <div
                              key={c.cluster}
                              className="rounded-xl border border-[#e8ede9] bg-[#f7f8f5] px-3 py-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-2 text-xs font-bold text-[#173d2d]">
                                  <span
                                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: c.color }}
                                  />
                                  {c.short}
                                </span>
                                <span className="text-xs font-bold text-[#173d2d]">
                                  {fmtInt(c.agebs)} ({c.pctAgebs}%)
                                </span>
                              </div>
                              <p className="mt-0.5 pl-4 text-[11px] text-[#64766c]">
                                {fmtInt(c.pob60)} personas 60+
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </ChartCard>
                  </div>

                  <div className="min-w-0 lg:col-span-7">
                    <ChartCard
                      title="Porcentaje de personas mayores (60+) por alcaldía"
                      takeaway="Coyoacán y Benito Juárez superan el 20%, muy por encima del promedio capitalino."
                      highlight={`Promedio CDMX: ${fmtPct(geoAgg.cdmxPct60, 1)}`}
                      scope="alcaldia"
                      source="INEGI · Censo de Población y Vivienda 2020"
                    >
                      <div className="h-[380px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={geoAgg.alcaldiasByPct60}
                            layout="vertical"
                            margin={
                              isMobile
                                ? { top: 20, right: 14, left: 0, bottom: 4 }
                                : { top: 24, right: 28, left: 6, bottom: 4 }
                            }
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.grid} horizontal={false} />
                            <XAxis
                              type="number"
                              tickFormatter={(v) => `${v}%`}
                              tick={{ fontSize: isMobile ? 10 : 11, fill: PALETTE.muted }}
                              domain={[0, 24]}
                            />
                            <YAxis
                              type="category"
                              dataKey="shortName"
                              interval={0}
                              width={isMobile ? 86 : 112}
                              tick={{ fontSize: isMobile ? 10 : 11, fill: PALETTE.forest }}
                            />
                            <Tooltip
                              contentStyle={TOOLTIP_STYLE}
                              formatter={(value: unknown, _name: unknown, item: any) => [
                                `${Number(value).toFixed(1)}% (${fmtInt(item?.payload?.pob60)} personas 60+)`,
                                item?.payload?.alcaldia ?? "Alcaldía",
                              ]}
                            />
                            <ReferenceLine
                              x={geoAgg.cdmxPct60}
                              stroke={PALETTE.forest}
                              strokeDasharray="4 4"
                              label={{
                                value: `CDMX ${geoAgg.cdmxPct60}%`,
                                position: "top",
                                fill: PALETTE.forest,
                                fontSize: 11,
                                fontWeight: 700,
                              }}
                            />
                            <Bar dataKey="pct60" radius={[0, 6, 6, 0]} maxBarSize={16}>
                              {geoAgg.alcaldiasByPct60.map((entry) => {
                                const isSelected = selectedMun === entry.cveMun;
                                const fill = isSelected
                                  ? PALETTE.coral
                                  : entry.pct60 >= geoAgg.cdmxPct60
                                    ? PALETTE.forest
                                    : PALETTE.sage;
                                return <Cell key={entry.cveMun} fill={fill} />;
                              })}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </ChartCard>
                  </div>
                </div>

                {/* FILA 2: PRESIÓN VS CUIDADO + DISCAPACIDAD VS VIVIENDA DESHABITADA */}
                <div className="grid gap-5 lg:grid-cols-2">
                  <ChartCard
                    title={
                      selectedAlcaldiaName
                        ? `Presión comercial vs. cuidados en ${selectedAlcaldiaName}`
                        : "Presión comercial frente a oferta de cuidados"
                    }
                    takeaway={
                      selectedAlcaldiaName
                        ? "Cada punto es un bloque urbano (tamaño proporcional a su población 60+)."
                        : "Más hacia la derecha indica mayor presión comercial; tamaño = población 60+."
                    }
                    highlight={`Razón P/C: ${geoAgg.ratioPC}x`}
                    scope="alcaldia"
                    source="INEGI · DENUE 2026 y CPV 2020"
                  >
                    <div className="h-[255px] w-full sm:h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <ScatterChart
                          margin={
                            isMobile
                              ? { top: 8, right: 10, bottom: 18, left: 0 }
                              : { top: 10, right: 16, bottom: 20, left: 4 }
                          }
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.grid} />
                          <XAxis
                            type="number"
                            dataKey="esPresion"
                            name="Presión comercial"
                            tick={{ fontSize: isMobile ? 10 : 11, fill: PALETTE.muted }}
                            label={{
                              value: "Unidades de presión comercial",
                              position: "insideBottom",
                              offset: -12,
                              fontSize: isMobile ? 10 : 11,
                              fill: PALETTE.muted,
                            }}
                          />
                          <YAxis
                            type="number"
                            dataKey="esCuidado"
                            name="Unidades de cuidado"
                            width={isMobile ? 36 : 50}
                            tick={{ fontSize: isMobile ? 10 : 11, fill: PALETTE.muted }}
                            label={
                              isMobile
                                ? undefined
                                : {
                                    value: "Cuidados",
                                    angle: -90,
                                    position: "insideLeft",
                                    fontSize: 11,
                                    fill: PALETTE.muted,
                                  }
                            }
                          />
                          <ZAxis
                            type="number"
                            dataKey="pob60"
                            range={isMobile ? [28, 190] : [45, 360]}
                            name="Población 60+"
                          />

                          <Tooltip
                            contentStyle={TOOLTIP_STYLE}
                            cursor={{ strokeDasharray: "3 3" }}
                            content={({ active, payload }) => {
                              if (!active || !payload?.length) return null;
                              const d = payload[0].payload;
                              return (
                                <div className="rounded-xl border border-[#d7e0d8] bg-white p-3 text-xs shadow-lg">
                                  <p className="font-bold text-[#173d2d]">
                                    {selectedAlcaldiaName ? `Zona ${d.ageb} · ${d.alcaldia}` : d.alcaldia}
                                  </p>
                                  <p className="mt-1 text-[#5e7267]">
                                    Presión comercial: <strong className="text-[#173d2d]">{fmtInt(d.esPresion)}</strong>
                                  </p>
                                  <p className="text-[#5e7267]">
                                    Oferta de cuidados: <strong className="text-[#2d7457]">{fmtInt(d.esCuidado)}</strong>
                                  </p>
                                  <p className="text-[#5e7267]">
                                    Población 60+: <strong className="text-[#ed795f]">{fmtInt(d.pob60)} ({d.pct60}%)</strong>
                                  </p>
                                </div>
                              );
                            }}
                          />

                            

                          {selectedAlcaldiaName ? (
                            <Scatter data={geoAgg.filteredAgebPoints} name="Zonas">
                              {geoAgg.filteredAgebPoints.map((pt) => (
                                <Cell
                                  key={pt.cvegeo}
                                  fill={CLUSTER_CONFIG[pt.cluster]?.color ?? PALETTE.forest}
                                  fillOpacity={0.82}
                                />
                              ))}
                            </Scatter>
                          ) : (
                            <Scatter data={geoAgg.alcaldias} name="Alcaldías">
                              {geoAgg.alcaldias.map((alc) => (
                                <Cell
                                  key={alc.cveMun}
                                  fill={alc.zonaCeroAgebs >= 10 ? PALETTE.coral : PALETTE.emerald}
                                  fillOpacity={0.85}
                                />
                              ))}
                            </Scatter>
                          )}
                        </ScatterChart>
                      </ResponsiveContainer>
                    </div>
                  </ChartCard>

                  <ChartCard
                    title="Vivienda deshabitada frente a discapacidad por alcaldía"
                    takeaway="Alta vacancia habitacional combinada con dependencia eleva el riesgo de desplazamiento."
                    highlight={`Vacancia media: ${fmtPct(geoAgg.scoped.pctDeshab, 1)}`}
                    scope="alcaldia"
                    source="INEGI · Censo 2020"
                  >
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={geoAgg.alcaldiasByDiscap}
                          margin={{ top: 8, right: 12, left: 0, bottom: 48 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.grid} vertical={false} />
                          <XAxis
                            dataKey="shortName"
                            angle={-35}
                            textAnchor="end"
                            interval={0}
                            height={58}
                            tick={{ fontSize: 10, fill: PALETTE.forest }}
                          />
                          <YAxis
                            tickFormatter={(v) => `${v}%`}
                            tick={{ fontSize: 11, fill: PALETTE.muted }}
                          />
                          <Tooltip
                            contentStyle={TOOLTIP_STYLE}
                            formatter={(value: unknown, name: unknown) => [
                              `${Number(value).toFixed(1)}%`,
                              String(name),
                            ]}
                          />
                          <Legend wrapperStyle={{ fontSize: "11px" }} />
                          <Bar
                            dataKey="pctDeshab"
                            name="Vivienda deshabitada"
                            fill={PALETTE.coral}
                            radius={[4, 4, 0, 0]}
                          />
                          <Bar
                            dataKey="pctDiscap"
                            name="Personas con discapacidad"
                            fill={PALETTE.forest}
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </ChartCard>
                </div>
              </>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* PESTAÑA 2: ENVEJECIMIENTO 2040                                    */}
        {/* ================================================================= */}
        {activeTab === "edad" && (
          <div className="mt-5 space-y-5">
            {!resumen ? (
              <div className="rounded-2xl border border-[#dce3dc] bg-white p-8 text-center text-sm text-[#61756a]">
                Cargando proyecciones demográficas...
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
                  <KpiCard
                    title={
                      selectedAlcaldiaName
                        ? `Población 60+ al 2040 (${selectedAlcaldiaName})`
                        : "Población 60+ al 2040"
                    }
                    value={fmtInt(demoData.pob60Final)}
                    subtitle={`Representará ${fmtPct(demoData.pct60Final, 1)} de ${fmtInt(demoData.pobTotalFinal)} hab.`}
                    scope={selectedAlcaldiaName ? "alcaldia" : "estatal"}
                    source="CONAPO · Proyecciones 2040"
                    accent="coral"
                  />
                  <KpiCard
                    title={`Crecimiento 60+ (${demoData.growthRange})`}
                    value={`${demoData.growthPct >= 0 ? "+" : ""}${demoData.growthPct}%`}
                    subtitle="Ritmo de expansión de personas mayores"
                    scope={selectedAlcaldiaName ? "alcaldia" : "estatal"}
                    source="CONAPO"
                    accent="amber"
                  />
                  <KpiCard
                    title="Población base (2020)"
                    value={fmtInt(demoData.cpvSum.pobTot)}
                    subtitle={`${fmtInt(demoData.cpvSum.pobFem)} mujeres · ${fmtInt(demoData.cpvSum.pobMas)} hombres`}
                    scope="alcaldia"
                    source="INEGI · Censo 2020"
                    accent="forest"
                  />
                  <KpiCard
                    title="Mayores vs. infancia (2040)"
                    value={`${demoData.ratio60vsInfancia2040}x`}
                    subtitle="Más de 7 adultos mayores por cada niña o niño de 0–4 años"
                    scope="estatal"
                    source="CONAPO · CDMX"
                    selectedAlcaldiaLabel={selectedAlcaldiaName}
                    accent="emerald"
                  />
                </div>

                <ChartCard
                  title={`Transición demográfica en la CDMX (${demoData.firstCdmx?.ano ?? 2024}–${demoData.lastCdmx?.ano ?? 2040})`}
                  takeaway="Mientras la población infantil cae, el grupo de 60+ años se convierte en el principal foco de demanda de cuidados."
                  highlight={`${fmtPct(demoData.lastCdmx?.pct_60_mas, 1)} será 60+ en 2040`}
                  scope="estatal"
                  source="CONAPO · Proyecciones de Población"
                  selectedAlcaldiaLabel={selectedAlcaldiaName}
                >
                  <div className="h-[260px] w-full sm:h-[320px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart
                        data={demoData.serieCdmx}
                        margin={
                          isMobile
                            ? { top: 8, right: 0, left: 0, bottom: 4 }
                            : { top: 10, right: 16, left: 6, bottom: 6 }
                        }
                      >
                        <defs>
                          <linearGradient id="grad60" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={PALETTE.coral} stopOpacity={0.28} />
                            <stop offset="100%" stopColor={PALETTE.coral} stopOpacity={0.03} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.grid} />
                        <XAxis dataKey="ano" tick={{ fontSize: isMobile ? 10 : 11, fill: PALETTE.forest }} />
                        <YAxis
                          yAxisId="left"
                          width={isMobile ? 40 : 52}
                          tickFormatter={fmtCompact}
                          tick={{ fontSize: isMobile ? 10 : 11, fill: PALETTE.muted }}
                        />
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          width={isMobile ? 34 : 44}
                          tickFormatter={(v) => `${v}%`}
                          domain={[14, 30]}
                          tick={{ fontSize: isMobile ? 10 : 11, fill: PALETTE.forest }}
                        />
                        <Tooltip
                          contentStyle={TOOLTIP_STYLE}
                          formatter={(value: unknown, name: unknown) => {
                            const label = String(name);
                            return label.includes("%")
                              ? [`${Number(value).toFixed(1)}%`, label]
                              : [fmtInt(Number(value)), label];
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: "11px" }} />
                        <Area
                          yAxisId="left"
                          type="monotone"
                          dataKey="adultos_mayores_60_mas"
                          name="Personas mayores (60+)"
                          stroke={PALETTE.coral}
                          strokeWidth={2.5}
                          fill="url(#grad60)"
                        />
                        <Line
                          yAxisId="left"
                          type="monotone"
                          dataKey="infancia_5_14"
                          name="Infancia (5–14)"
                          stroke={PALETTE.emerald}
                          strokeWidth={2}
                          dot={false}
                        />
                        <Line
                          yAxisId="left"
                          type="monotone"
                          dataKey="primera_infancia_0_4"
                          name="Primera infancia (0–4)"
                          stroke={PALETTE.amber}
                          strokeWidth={2}
                          dot={false}
                        />
                        <Line
                          yAxisId="right"
                          type="monotone"
                          dataKey="pct_60_mas"
                          name="% Población 60+"
                          stroke={PALETTE.forest}
                          strokeWidth={2.5}
                          strokeDasharray="5 4"
                          dot={{ r: 3, fill: PALETTE.forest }}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </ChartCard>

                <div className="grid gap-5 lg:grid-cols-2">
                  {selectedAlcaldiaName && demoData.selectedSerie.length > 0 ? (
                    <ChartCard
                      title={`Evolución proyectada en ${selectedAlcaldiaName} (2025–2040)`}
                      takeaway="Comparativa del envejecimiento local frente al promedio de la ciudad."
                      highlight={`${fmtPct(demoData.pct60Final, 1)} en 2040`}
                      scope="comparativo"
                      source="CONAPO 2025–2040"
                    >
                      <div className="h-[260px] w-full sm:h-[310px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <ComposedChart
                            data={demoData.selectedSerie}
                            margin={
                              isMobile
                                ? { top: 8, right: 0, left: 0, bottom: 4 }
                                : { top: 10, right: 16, left: 6, bottom: 6 }
                            }
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.grid} />
                            <XAxis dataKey="ano" tick={{ fontSize: isMobile ? 10 : 11, fill: PALETTE.forest }} />
                            <YAxis
                              yAxisId="left"
                              width={isMobile ? 40 : 52}
                              tickFormatter={fmtCompact}
                              tick={{ fontSize: isMobile ? 10 : 11, fill: PALETTE.muted }}
                            />
                            <YAxis
                              yAxisId="right"
                              orientation="right"
                              width={isMobile ? 34 : 44}
                              tickFormatter={(v) => `${v}%`}
                              tick={{ fontSize: isMobile ? 10 : 11, fill: PALETTE.forest }}
                            />
                            <Tooltip
                              contentStyle={TOOLTIP_STYLE}
                              formatter={(value: unknown, name: unknown) =>
                                String(name).includes("%")
                                  ? [`${Number(value).toFixed(1)}%`, String(name)]
                                  : [fmtInt(Number(value)), String(name)]
                              }
                            />
                            <Legend wrapperStyle={{ fontSize: "11px" }} />
                            <Bar
                              yAxisId="left"
                              dataKey="adultos_mayores_60_mas"
                              name={`Personas 60+ (${selectedAlcaldiaName})`}
                              fill={PALETTE.emerald}
                              radius={[6, 6, 0, 0]}
                              maxBarSize={44}
                            />
                            <Line
                              yAxisId="right"
                              type="monotone"
                              dataKey="pct_60_mas"
                              name={`% 60+ (${selectedAlcaldiaName})`}
                              stroke={PALETTE.coral}
                              strokeWidth={3}
                              dot={{ r: 4, fill: PALETTE.coral }}
                            />
                            <Line
                              yAxisId="right"
                              type="monotone"
                              dataKey="cdmx_pct_60_mas"
                              name="% 60+ (CDMX)"
                              stroke={PALETTE.amber}
                              strokeWidth={2.5}
                              strokeDasharray="4 4"
                              dot={{ r: 3, fill: PALETTE.amber }}
                            />
                          </ComposedChart>
                        </ResponsiveContainer>
                      </div>
                    </ChartCard>
                  ) : (
                    <ChartCard
                      title="Salto demográfico por alcaldía (2025 vs. 2040)"
                      takeaway="Siete alcaldías superarán el 28% de población mayor; Coyoacán llegará al 38%."
                      highlight="Máximo: Coyoacán 38%"
                      scope="alcaldia"
                      source="CONAPO 2025–2040"
                    >
                      <ScrollableChart>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={demoData.alcaldiasRanking2040}
                            margin={{ top: 8, right: 12, left: 0, bottom: 48 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.grid} vertical={false} />
                            <XAxis
                              dataKey="shortName"
                              angle={-35}
                              textAnchor="end"
                              interval={0}
                              height={58}
                              tick={{ fontSize: 10, fill: PALETTE.forest }}
                            />
                            <YAxis
                              tickFormatter={(v) => `${v}%`}
                              tick={{ fontSize: 11, fill: PALETTE.muted }}
                            />
                            <Tooltip
                              contentStyle={TOOLTIP_STYLE}
                              formatter={(value: unknown, name: unknown) => [
                                `${Number(value).toFixed(1)}%`,
                                String(name),
                              ]}
                            />
                            <Legend wrapperStyle={{ fontSize: "11px" }} />
                            <Bar dataKey="pctInicio" name="% 60+ (2025)" fill={PALETTE.sage} radius={[4, 4, 0, 0]} />
                            <Bar dataKey="pctFin" name="% 60+ (2040)" fill={PALETTE.coral} radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </ScrollableChart>
                    </ChartCard>
                  )}

                  <ChartCard
                    title="Personas mayores por sexo y alcaldía"
                    takeaway="Las mujeres representan casi 6 de cada 10 personas de 60+ años en la capital."
                    highlight={`${geoAgg.scoped.pct60F}% mujeres`}
                    scope="alcaldia"
                    source="INEGI · Censo 2020"
                  >
                    <ScrollableChart>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={[...geoAgg.alcaldias].sort((a, b) => b.pob60 - a.pob60)}
                          margin={{ top: 8, right: 12, left: 4, bottom: 48 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.grid} vertical={false} />
                          <XAxis
                            dataKey="shortName"
                            angle={-35}
                            textAnchor="end"
                            interval={0}
                            height={58}
                            tick={{ fontSize: 10, fill: PALETTE.forest }}
                          />
                          <YAxis tickFormatter={fmtCompact} tick={{ fontSize: 11, fill: PALETTE.muted }} />
                          <Tooltip
                            contentStyle={TOOLTIP_STYLE}
                            formatter={(value: unknown, name: unknown) => [
                              fmtInt(Number(value)),
                              String(name),
                            ]}
                          />
                          <Legend wrapperStyle={{ fontSize: "11px" }} />
                          <Bar dataKey="pob60F" name="Mujeres 60+" stackId="sexo" fill={PALETTE.coral} />
                          <Bar dataKey="pob60M" name="Hombres 60+" stackId="sexo" fill={PALETTE.forest} radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </ScrollableChart>
                  </ChartCard>
                </div>
              </>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* PESTAÑA 3: CUIDADOS Y OFERTA                                      */}
        {/* ================================================================= */}
        {activeTab === "cuidados" && (
          <div className="mt-5 space-y-5">
            {!resumen || !cuidadosData.enadid || !cuidadosData.enut ? (
              <div className="rounded-2xl border border-[#dce3dc] bg-white p-8 text-center text-sm text-[#61756a]">
                Cargando indicadores de cuidados e infraestructura...
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
                  <KpiCard
                    title="Mayores 60+ con discapacidad"
                    value={fmtPct(cuidadosData.enadid.pct_discapacidad_en_60ymas, 1)}
                    subtitle={`${fmtInt(cuidadosData.enadid.poblacion_60ymas_con_discapacidad)} personas mayores en CDMX`}
                    scope="estatal"
                    source="INEGI · ENADID 2023"
                    selectedAlcaldiaLabel={selectedAlcaldiaName}
                    accent="coral"
                  />
                  <KpiCard
                    title="Mayores 60+ con limitación"
                    value={fmtPct(cuidadosData.enadid.pct_limitacion_en_60ymas, 1)}
                    subtitle={`${fmtInt(cuidadosData.enadid.poblacion_60ymas_con_limitacion)} personas con dificultad cotidiana`}
                    scope="estatal"
                    source="INEGI · ENADID 2023"
                    selectedAlcaldiaLabel={selectedAlcaldiaName}
                    accent="amber"
                  />
                  <KpiCard
                    title="Trabajo doméstico semanal"
                    value={`${cuidadosData.enut.horas_semanales_promedio.mujeres.trab_no_rem_hog}h vs ${cuidadosData.enut.horas_semanales_promedio.hombres.trab_no_rem_hog}h`}
                    subtitle="Mujeres dedican casi el doble de horas no remuneradas que hombres"
                    scope="estatal"
                    source="INEGI · ENUT 2024"
                    selectedAlcaldiaLabel={selectedAlcaldiaName}
                    accent="forest"
                  />
                  <KpiCard
                    title="Oferta especializada 60+"
                    value={fmtInt(infraData.sum.cuidadoAdultoMayor)}
                    subtitle={`Solo ${infraData.pctEsp60}% de las unidades de cuidado ${selectedAlcaldiaName ? `en ${selectedAlcaldiaName}` : "en CDMX"}`}
                    scope="alcaldia"
                    source="INEGI · DENUE 2026"
                    accent="emerald"
                  />
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                  <ChartCard
                    title="Brecha de género en el uso del tiempo (horas/semana)"
                    takeaway="Las mujeres asumen +11.2 horas extra en trabajo doméstico y participan 14 horas menos en el mercado laboral."
                    highlight={`Brecha: +${cuidadosData.brechaDomestico}h/sem`}
                    scope="estatal"
                    source="INEGI · ENUT 2024"
                    selectedAlcaldiaLabel={selectedAlcaldiaName}
                  >
                    <ScrollableChart>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={cuidadosData.enutChart}
                          layout="vertical"
                          margin={{ top: 6, right: 20, left: 6, bottom: 6 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.grid} horizontal={false} />
                          <XAxis
                            type="number"
                            tickFormatter={(v) => `${v}h`}
                            tick={{ fontSize: 11, fill: PALETTE.muted }}
                          />
                          <YAxis
                            type="category"
                            dataKey="rubro"
                            width={isMobile ? 96 : 150}
                            tick={{ fontSize: isMobile ? 10 : 11, fill: PALETTE.forest }}
                          />
                          <Tooltip
                            contentStyle={TOOLTIP_STYLE}
                            formatter={(value: unknown, name: unknown) => [
                              `${Number(value).toFixed(1)} hrs/sem`,
                              String(name),
                            ]}
                          />
                          <Legend wrapperStyle={{ fontSize: "11px" }} />
                          <Bar dataKey="Mujeres" fill={PALETTE.coral} radius={[0, 4, 4, 0]} />
                          <Bar dataKey="Hombres" fill={PALETTE.forest} radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </ScrollableChart>
                  </ChartCard>

                  <ChartCard
                    title="Demanda potencial de cuidados por edad"
                    takeaway="Las personas de 60+ años ya representan el grupo más numeroso que requiere cuidados en la capital."
                    highlight={`${fmtCompact(cuidadosData.enadid.poblacion_60ymas_expandida)} pers. 60+`}
                    scope="estatal"
                    source="INEGI · ENADID 2023"
                    selectedAlcaldiaLabel={selectedAlcaldiaName}
                  >
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={cuidadosData.demandaGrupos}
                          layout="vertical"
                          margin={{ top: 6, right: 24, left: 6, bottom: 6 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.grid} horizontal={false} />
                          <XAxis
                            type="number"
                            tickFormatter={fmtCompact}
                            tick={{ fontSize: 11, fill: PALETTE.muted }}
                          />
                          <YAxis
                            type="category"
                            dataKey="grupo"
                            width={isMobile ? 96 : 145}
                            tick={{ fontSize: isMobile ? 10 : 11, fill: PALETTE.forest }}
                          />
                          <Tooltip
                            contentStyle={TOOLTIP_STYLE}
                            formatter={(value: unknown) => [fmtInt(Number(value)), "Personas"]}
                          />
                          <Bar dataKey="personas" radius={[0, 6, 6, 0]} maxBarSize={26}>
                            {cuidadosData.demandaGrupos.map((entry) => (
                              <Cell key={entry.grupo} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </ChartCard>
                </div>

                <div className="grid gap-5 lg:grid-cols-12">
                  <div className="min-w-0 lg:col-span-7">
                    <ChartCard
                      title="Personas con discapacidad y limitación por alcaldía"
                      takeaway="Iztapalapa y Gustavo A. Madero concentran el mayor volumen absoluto de dependencia."
                      highlight={`${fmtInt(geoAgg.scoped.pconDisc)} con discapacidad`}
                      scope="alcaldia"
                      source="INEGI · Censo 2020"
                    >
                      <ScrollableChart>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={[...geoAgg.alcaldias].sort(
                              (a, b) => b.pconDisc + b.pconLimi - (a.pconDisc + a.pconLimi),
                            )}
                            margin={{ top: 8, right: 12, left: 4, bottom: 48 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.grid} vertical={false} />
                            <XAxis
                              dataKey="shortName"
                              angle={-35}
                              textAnchor="end"
                              interval={0}
                              height={58}
                              tick={{ fontSize: 10, fill: PALETTE.forest }}
                            />
                            <YAxis tickFormatter={fmtCompact} tick={{ fontSize: 11, fill: PALETTE.muted }} />
                            <Tooltip
                              contentStyle={TOOLTIP_STYLE}
                              formatter={(value: unknown, name: unknown) => [
                                fmtInt(Number(value)),
                                String(name),
                              ]}
                            />
                            <Legend wrapperStyle={{ fontSize: "11px" }} />
                            <Bar dataKey="pconDisc" name="Discapacidad" stackId="dl" fill={PALETTE.coral} />
                            <Bar dataKey="pconLimi" name="Limitación funcional" stackId="dl" fill={PALETTE.amber} radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </ScrollableChart>
                    </ChartCard>
                  </div>

                  <div className="min-w-0 lg:col-span-5">
                    <ChartCard
                      title={
                        selectedAlcaldiaName
                          ? `Oferta de cuidados en ${selectedAlcaldiaName}`
                          : "Composición del escudo de Cuidados"
                      }
                      takeaway="La oferta se concentra en salud general; la atención especializada para mayores es mínima."
                      highlight={`${fmtInt(infraData.sum.escudoTotal)} unidades`}
                      scope="alcaldia"
                      source="DENUE 2026 · CLUES 2025 · PILARES"
                    >
                      <div className="space-y-3">
                        <div className="h-[185px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={infraData.desgloseCategorias}
                              layout="vertical"
                              margin={{ top: 4, right: 18, left: 4, bottom: 4 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.grid} horizontal={false} />
                              <XAxis
                                type="number"
                                tickFormatter={fmtCompact}
                                tick={{ fontSize: 10, fill: PALETTE.muted }}
                              />
                              <YAxis
                                type="category"
                                dataKey="label"
                                width={isMobile ? 94 : 118}
                                tick={{ fontSize: isMobile ? 10 : 11, fill: PALETTE.forest }}
                              />
                              <Tooltip
                                contentStyle={TOOLTIP_STYLE}
                                formatter={(value: unknown) => [fmtInt(Number(value)), "Unidades"]}
                              />
                              <Bar dataKey="value" radius={[0, 5, 5, 0]} maxBarSize={20}>
                                {infraData.desgloseCategorias.map((c) => (
                                  <Cell key={c.label} fill={c.color} />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                          <div className="rounded-xl border border-[#e3eae4] bg-[#f7f8f5] p-2 sm:p-2.5">
                            <p className="text-[9px] font-bold uppercase text-[#5c7065] sm:text-[10px]">CLUES Salud</p>
                            <p className="mt-0.5 font-display text-lg font-semibold text-[#173d2d] sm:text-xl">
                              {fmtInt(infraData.sum.cluesTotal)}
                            </p>
                            <p className="text-[9px] text-[#66786e] sm:text-[10px]">
                              {fmtInt(infraData.sum.cluesHosp)} hosp. · {fmtInt(infraData.sum.cluesRehab)} rehab.
                            </p>
                          </div>
                          <div className="rounded-xl border border-[#e3eae4] bg-[#f7f8f5] p-2 sm:p-2.5">
                            <p className="text-[9px] font-bold uppercase text-[#5c7065] sm:text-[10px]">PILARES</p>
                            <p className="mt-0.5 font-display text-lg font-semibold text-[#2d7457] sm:text-xl">
                              {fmtInt(infraData.sum.pilares)}
                            </p>
                            <p className="text-[9px] text-[#66786e] sm:text-[10px]">Centros activos</p>
                          </div>
                          <div className="rounded-xl border border-[#e3eae4] bg-[#f7f8f5] p-2 sm:p-2.5">
                            <p className="text-[9px] font-bold uppercase text-[#5c7065] sm:text-[10px]">Infra. Social</p>
                            <p className="mt-0.5 font-display text-lg font-semibold text-[#ed795f] sm:text-xl">
                              {fmtInt(infraData.sum.infraSocial)}
                            </p>
                            <p className="text-[9px] text-[#66786e] sm:text-[10px]">Equipamiento</p>
                          </div>
                        </div>
                      </div>
                    </ChartCard>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* PESTAÑA 4: ECONOMÍA Y POBREZA                                     */}
        {/* ================================================================= */}
        {activeTab === "economia" && (
          <div className="mt-5 space-y-5">
            {!resumen || !economiaData.activeConeval || !economiaData.enoe ? (
              <div className="rounded-2xl border border-[#dce3dc] bg-white p-8 text-center text-sm text-[#61756a]">
                Cargando indicadores económicos y de pobreza...
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
                  <KpiCard
                    title={selectedAlcaldiaName ? `Pobreza (${selectedAlcaldiaName})` : "Pobreza multidimensional"}
                    value={fmtPct(economiaData.activeConeval.pobreza_pct_2020, 1)}
                    subtitle={`${fmtInt(economiaData.activeConeval.pobreza_personas_2020)} personas · ${fmtPct(economiaData.activeConeval.pobreza_extrema_pct_2020, 1)} extrema`}
                    scope={selectedAlcaldiaName ? "alcaldia" : "estatal"}
                    source="CONEVAL 2020"
                    accent="coral"
                  />
                  <KpiCard
                    title="Sin seguridad social"
                    value={fmtPct(economiaData.activeConeval.carencia_seguridad_social_pct_2020, 1)}
                    subtitle={`${fmtInt(economiaData.activeConeval.carencia_seguridad_social_personas_2020)} personas sin cobertura`}
                    scope={selectedAlcaldiaName ? "alcaldia" : "estatal"}
                    source="CONEVAL 2020"
                    accent="forest"
                  />
                  <KpiCard
                    title="Ingreso mensual 60+ (cuidados)"
                    value={fmtMxn(economiaData.enoe.proveedores_60ymas.ingreso_mensual_promedio_mxn)}
                    subtitle={`${economiaData.brechaIngresoPct}% menor frente a ${fmtMxn(economiaData.enoe.proveedores_remunerados_total.ingreso_mensual_promedio_mxn)} del sector`}
                    scope="estatal"
                    source="INEGI · ENOE 2T 2026"
                    selectedAlcaldiaLabel={selectedAlcaldiaName}
                    accent="amber"
                  />
                  <KpiCard
                    title="Mujeres en cuidado remunerado"
                    value={fmtPct(economiaData.enoe.proveedores_remunerados_total.mujeres_pct, 1)}
                    subtitle={`${fmtInt(economiaData.enoe.proveedores_remunerados_total.poblacion_expandida)} proveedoras/es · ${fmtPct(economiaData.enoe.proveedores_remunerados_total.informalidad_pct, 1)} informalidad`}
                    scope="estatal"
                    source="INEGI · ENOE 2T 2026"
                    selectedAlcaldiaLabel={selectedAlcaldiaName}
                    accent="emerald"
                  />
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                  <ChartCard
                    title="Evolución de la pobreza (2010–2020)"
                    takeaway={
                      selectedAlcaldiaName
                        ? `Comparativa de ${selectedAlcaldiaName} frente a la tendencia general de la CDMX.`
                        : "La pobreza multidimensional repuntó en 2020 hasta 34.2% en la capital."
                    }
                    highlight={fmtPct(economiaData.activeConeval.pobreza_pct_2020, 1)}
                    scope={selectedAlcaldiaName ? "comparativo" : "estatal"}
                    source="CONEVAL 2010–2020"
                  >
                    <div className="h-[240px] w-full sm:h-[280px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart
                          data={economiaData.evolucionPobreza}
                          margin={{ top: 12, right: 20, left: 4, bottom: 6 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.grid} />
                          <XAxis dataKey="ano" tick={{ fontSize: 12, fill: PALETTE.forest }} />
                          <YAxis
                            width={isMobile ? 36 : 48}
                            tickFormatter={(v) => `${v}%`}
                            domain={[0, "dataMax + 8"]}
                            tick={{ fontSize: isMobile ? 10 : 11, fill: PALETTE.muted }}
                          />
                          <Tooltip
                            contentStyle={TOOLTIP_STYLE}
                            formatter={(value: unknown, name: unknown) => [
                              `${Number(value).toFixed(1)}%`,
                              String(name),
                            ]}
                          />
                          <Legend wrapperStyle={{ fontSize: "11px" }} />
                          <Line
                            type="monotone"
                            dataKey="CDMX"
                            name="Promedio CDMX"
                            stroke={PALETTE.amber}
                            strokeWidth={3}
                            strokeDasharray="5 4"
                            dot={{ r: 5, fill: PALETTE.amber }}
                          />
                          {selectedAlcaldiaName && (
                            <Line
                              type="monotone"
                              dataKey="Alcaldia"
                              name={selectedAlcaldiaName}
                              stroke={PALETTE.coral}
                              strokeWidth={3}
                              dot={{ r: 5, fill: PALETTE.coral }}
                            />
                          )}
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                  </ChartCard>

                  <ChartCard
                    title="Principales carencias sociales (2020)"
                    takeaway="La falta de seguridad social y el ingreso insuficiente son las brechas más extendidas."
                    highlight={`Sin seg. social: ${fmtPct(economiaData.activeConeval.carencia_seguridad_social_pct_2020, 1)}`}
                    scope={selectedAlcaldiaName ? "comparativo" : "estatal"}
                    source="CONEVAL 2020"
                  >
                    <div className="h-[280px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={economiaData.perfilCarencias}
                          layout="vertical"
                          margin={{ top: 6, right: 20, left: 6, bottom: 6 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.grid} horizontal={false} />
                          <XAxis
                            type="number"
                            tickFormatter={(v) => `${v}%`}
                            tick={{ fontSize: 11, fill: PALETTE.muted }}
                          />
                          <YAxis
                            type="category"
                            dataKey="indicador"
                            width={isMobile ? 96 : 136}
                            tick={{ fontSize: isMobile ? 10 : 11, fill: PALETTE.forest }}
                          />
                          <Tooltip
                            contentStyle={TOOLTIP_STYLE}
                            formatter={(value: unknown, name: unknown) => [
                              `${Number(value).toFixed(1)}%`,
                              String(name),
                            ]}
                          />
                          <Legend wrapperStyle={{ fontSize: "11px" }} />
                          <Bar dataKey="CDMX" name="CDMX" fill={PALETTE.amber} radius={[0, 4, 4, 0]} />
                          {selectedAlcaldiaName && (
                            <Bar dataKey="Alcaldia" name={selectedAlcaldiaName} fill={PALETTE.forest} radius={[0, 4, 4, 0]} />
                          )}
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </ChartCard>
                </div>

                <div className="grid gap-5 lg:grid-cols-12">
                  <div className="min-w-0 lg:col-span-7">
                    <ChartCard
                      title="Carencia de seguridad social y pobreza por alcaldía"
                      takeaway="Incluso alcaldías centrales con baja pobreza superan el 32% sin seguridad social."
                      highlight="Rango: 32.6% a 71.7%"
                      scope="alcaldia"
                      source="CONEVAL 2020"
                    >
                      <ScrollableChart>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={economiaData.rankingConeval}
                            margin={{ top: 8, right: 12, left: 0, bottom: 48 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.grid} vertical={false} />
                            <XAxis
                              dataKey="shortName"
                              angle={-35}
                              textAnchor="end"
                              interval={0}
                              height={58}
                              tick={{ fontSize: 10, fill: PALETTE.forest }}
                            />
                            <YAxis tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11, fill: PALETTE.muted }} />
                            <Tooltip
                              contentStyle={TOOLTIP_STYLE}
                              formatter={(value: unknown, name: unknown) => [
                                `${Number(value).toFixed(1)}%`,
                                String(name),
                              ]}
                            />
                            <Legend wrapperStyle={{ fontSize: "11px" }} />
                            <Bar dataKey="carenciaSegSocial" name="Sin seguridad social" fill={PALETTE.forest} radius={[4, 4, 0, 0]} />
                            <Bar dataKey="pobreza2020" name="Pobreza 2020" fill={PALETTE.coral} radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </ScrollableChart>
                    </ChartCard>
                  </div>

                  <div className="min-w-0 lg:col-span-5">
                    <ChartCard
                      title="Ingresos en el sector de cuidados remunerados"
                      takeaway="Quienes tienen 60+ años y siguen trabajando en cuidados ganan menos de un tercio del promedio."
                      highlight={`-${economiaData.brechaIngresoPct}% ingreso en 60+`}
                      scope="estatal"
                      source="INEGI · ENOE 2T 2026"
                      selectedAlcaldiaLabel={selectedAlcaldiaName}
                    >
                      <div className="space-y-3">
                        <div className="h-[190px] w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={economiaData.enoeComparativa}
                              margin={{ top: 10, right: 16, left: 6, bottom: 4 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.grid} vertical={false} />
                              <XAxis dataKey="grupo" tick={{ fontSize: 11, fill: PALETTE.forest }} />
                              <YAxis
                                tickFormatter={(v) => `$${(Number(v) / 1000).toFixed(0)}k`}
                                tick={{ fontSize: 11, fill: PALETTE.muted }}
                              />
                              <Tooltip
                                contentStyle={TOOLTIP_STYLE}
                                formatter={(value: unknown) => [fmtMxn(Number(value)), "Ingreso mensual promedio"]}
                              />
                              <Bar dataKey="ingreso" radius={[8, 8, 0, 0]} maxBarSize={68}>
                                <Cell fill={PALETTE.emerald} />
                                <Cell fill={PALETTE.coral} />
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div className="rounded-xl border border-[#edd9b1] bg-[#fdf7eb] p-2.5">
                            <p className="text-[10px] font-bold uppercase text-[#7c5312]">Sector general</p>
                            <p className="mt-0.5 font-display text-lg font-semibold text-[#173d2d]">
                              {fmtMxn(economiaData.enoe.proveedores_remunerados_total.ingreso_mensual_promedio_mxn)}
                            </p>
                            <p className="text-[10px] text-[#6d5932]">
                              {fmtInt(economiaData.enoe.proveedores_remunerados_total.poblacion_expandida)} pers. ·{" "}
                              {fmtPct(economiaData.enoe.proveedores_remunerados_total.mujeres_pct, 0)} mujeres
                            </p>
                          </div>
                          <div className="rounded-xl border border-[#ed795f]/35 bg-[#fff4f1] p-2.5">
                            <p className="text-[10px] font-bold uppercase text-[#a34230]">Personas 60+</p>
                            <p className="mt-0.5 font-display text-lg font-semibold text-[#173d2d]">
                              {fmtMxn(economiaData.enoe.proveedores_60ymas.ingreso_mensual_promedio_mxn)}
                            </p>
                            <p className="text-[10px] text-[#7a4b41]">
                              {fmtInt(economiaData.enoe.proveedores_60ymas.poblacion_expandida)} pers. ·{" "}
                              {fmtPct(economiaData.enoe.proveedores_60ymas.mujeres_pct, 0)} mujeres
                            </p>
                          </div>
                        </div>
                      </div>
                    </ChartCard>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* PIE DE PRIVACIDAD Y TRANSPARENCIA */}
        <footer className="mt-6 rounded-2xl border border-[#dce3dc] bg-white/85 px-5 py-3 text-[11px] leading-5 text-[#64766c]">
          <strong className="text-[#173d2d]">Privacidad y fuentes abiertas:</strong> OBSERVA integra
          10 acervos públicos oficiales con agregación territorial y anonimato espacial (k ≥ 10),
          sin recabar ni almacenar datos personales identificables.
        </footer>
      </div>
    </div>
  );
}