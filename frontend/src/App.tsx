import { useEffect, useMemo, useState, type ReactNode } from "react";
import DeckGL from '@deck.gl/react';
import { GeoJsonLayer, BitmapLayer } from '@deck.gl/layers';
import { TileLayer } from '@deck.gl/geo-layers';
import axios from 'axios';
import AnalyticsDashboard from "./components/AnalyticsDashboard";
import ObservatoryTour, { TOUR_STORAGE_KEY } from "./components/ObservatoryTour";
import { HeatmapLayer } from '@deck.gl/aggregation-layers';

const ENV_API = (
  import.meta as ImportMeta & { env?: Record<string, string | undefined> }
).env?.VITE_API_URL;
const API_ROOT = (ENV_API || "http://127.0.0.1:8000").replace(/\/+$/, "");


type IconName =
  | "arrow"
  | "briefcase"
  | "building"
  | "chart"
  | "check"
  | "chevron"
  | "close"
  | "download"
  | "education"
  | "health"
  | "layers"
  | "leaf"
  | "menu"
  | "people"
  | "search"
  | "shield"
  | "sparkles"
  | "target"
  | "trend";

const paths: Record<IconName, ReactNode> = {
  arrow: (
    <>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </>
  ),
  briefcase: (
    <>
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M4 7h16a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a1 1 0 0 1 1-1Z" />
      <path d="M3 12h18M10 12v2h4v-2" />
    </>
  ),
  building: (
    <>
      <path d="M4 21V5l8-3 8 3v16M9 21v-4h6v4M8 7h.01M12 7h.01M16 7h.01M8 11h.01M12 11h.01M16 11h.01" />
    </>
  ),
  chart: (
    <>
      <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  close: (
    <>
      <path d="m6 6 12 12M18 6 6 18" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12m0 0 5-5m-5 5-5-5M5 21h14" />
    </>
  ),
  education: (
    <>
      <path d="m3 10 9-5 9 5-9 5-9-5Z" />
      <path d="M7 12.5V17c3 2 7 2 10 0v-4.5M21 10v6" />
    </>
  ),
  health: (
    <>
      <path d="M12 21S4 17 4 10a4 4 0 0 1 7-2.6L12 9l1-1.6A4 4 0 0 1 20 10c0 7-8 11-8 11Z" />
      <path d="M8 13h2l1-3 2 6 1-3h2" />
    </>
  ),
  layers: (
    <>
      <path d="m12 2 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5M3 17l9 5 9-5" />
    </>
  ),
  leaf: (
    <>
      <path d="M20 4c-9 0-15 4-15 11 0 3 2 5 5 5 7 0 10-7 10-16Z" />
      <path d="M4 21c3-7 8-10 13-13" />
    </>
  ),
  menu: (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </>
  ),
  people: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  sparkles: (
    <>
      <path d="m12 3-1.2 3.3a3.8 3.8 0 0 1-2.3 2.3L5 10l3.5 1.3a3.8 3.8 0 0 1 2.3 2.3L12 17l1.2-3.4a3.8 3.8 0 0 1 2.3-2.3L19 10l-3.5-1.4a3.8 3.8 0 0 1-2.3-2.3L12 3Z" />
      <path d="m19 16-.5 1.4a2 2 0 0 1-1.1 1.1L16 19l1.4.5a2 2 0 0 1 1.1 1.1L19 22l.5-1.4a2 2 0 0 1 1.1-1.1L22 19l-1.4-.5a2 2 0 0 1-1.1-1.1L19 16ZM5 2l.4 1.1a1.6 1.6 0 0 0 1 1L7.5 4.5l-1.1.4a1.6 1.6 0 0 0-1 1L5 7l-.4-1.1a1.6 1.6 0 0 0-1-1l-1.1-.4 1.1-.4a1.6 1.6 0 0 0 1-1L5 2Z" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  trend: (
    <>
      <path d="m3 17 6-6 4 4 8-9" />
      <path d="M15 6h6v6" />
    </>
  ),
};

function Icon({
  name,
  size = 20,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      role="img"
      aria-label="Símbolo de ciudad, cuidados y vivienda"
    >
      <rect width="48" height="48" rx="14" fill="#163D2D" />
      <path
        d="M10 35V27h5v-7h5v-5h8v5h5v7h5v8"
        stroke="#EFB65C"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M24 12V8m-2 4h4" stroke="#EFB65C" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="24" cy="23" r="3.2" fill="#ED795F" />
      <path
        d="M14.5 29.5c2.3 5.1 5.4 7.5 9.5 7.5s7.2-2.4 9.5-7.5M17.5 28.5c1.5 2.8 3.7 4.2 6.5 4.2s5-1.4 6.5-4.2"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

const areas = [
  {
    icon: "people" as IconName,
    tag: "Eje 01 · Fragilidad",
    title: "Vulnerabilidad de Cuidado",
    text: "Línea base de población de 60 años y más, hogares unipersonales, dependencia por discapacidad y carencia de seguridad social.",
    color: "coral",
  },
  {
    icon: "building" as IconName,
    tag: "Eje 02 · La Amenaza",
    title: "Eje Inmobiliario",
    text: "Presión comercial registrada en DENUE 2026, proporción de vivienda deshabitada por AGEB (CPV 2020) y desbalance territorial frente a la oferta de cuidados.",
    color: "gold",
  },
  {
    icon: "shield" as IconName,
    tag: "Eje 03 · El Escudo",
    title: "Eje de Infraestructura",
    text: "Cobertura territorial de hospitales y clínicas, centros de salud, comedores comunitarios y centros DIF que sostienen el cuidado cotidiano.",
    color: "green",
  },
  {
    icon: "trend" as IconName,
    tag: "Eje 04 · El Incentivo",
    title: "Simulador Arraigo Mayor",
    text: "Escenarios paramétricos de estímulo predial (10% a 70%) para estimar personas mayores protegidas y ahorro público frente a la institucionalización.",
    color: "navy",
  },
];

const objectives = [
  "Diagnosticar brechas de cuidado y envejecimiento a escala AGEB",
  "Identificar zonas de prioridad crítica ante presión urbana",
  "Fundamentar con evidencia la propuesta Arraigo Mayor",
  "Democratizar información pública bajo disociación estadística (k ≥ 10)",
];

const platformComponents = [
  {
    num: "01",
    icon: "layers" as IconName,
    title: "Cartografía Interactiva (Mapa AGEB)",
    text: "Vistas 2D, 3D y de calor, mapa base personalizable y enmascarado de zonas no habitacionales sobre las 16 alcaldías de la CDMX.",
    link: "Explorar mapa AGEB",
    badgeClass: "bg-[#e7f2eb] text-[#2d7457]",
  },
  {
    num: "02",
    icon: "chart" as IconName,
    title: "Dashboard Multidimensional",
    text: "Consulta comparativa por alcaldía y entidad en cuatro dimensiones estadísticas: Demografía, Cuidados, Economía e Infraestructura.",
    link: "Abrir tablero estadístico",
    badgeClass: "bg-[#fff0e9] text-[#ed795f]",
  },
  {
    num: "03",
    icon: "trend" as IconName,
    title: "Simulador Arraigo Mayor",
    text: "Escenarios paramétricos de estímulo predial (10% a 70%) para estimar retención habitacional de personas mayores y ahorro público.",
    link: "Simular escenario predial",
    badgeClass: "bg-[#fff4dd] text-[#9b6b19]",
  },
];

const officialSources = [
  "INEGI CPV 2020",
  "DENUE 2026",
  "CONAPO",
  "CONEVAL",
  "ENOE",
  "ENUT 2024",
  "ENADID 2023",
  "CLUES 2025",
  "PILARES",
  "Infraestructura Social CDMX",
];

const scopeBlocks = [
  {
    num: "01",
    title: "Alcance académico y cívico",
    text: "OBSERVA es un observatorio ciudadano y académico que procesa exclusivamente datos abiertos y agregados de acceso público. No es autoridad gubernamental ni opera padrones nominales; Arraigo Mayor es una propuesta de política pública diseñada para su eventual adopción estatal.",
  },
  {
    num: "02",
    title: "Privacidad desde el diseño",
    text: "Toda visualización poblacional permanece agregada a escala AGEB bajo disociación estadística (k ≥ 10), con exclusión de zonas no habitacionales o por debajo del umbral de anonimato y alineación conceptual con la LGPDPPSO y la LFPDPPP (2025).",
  },
  {
    num: "03",
    title: "Fuentes oficiales verificables",
    text: "Cada indicador del mapa y del tablero integra información pública auditable proveniente de 10 fuentes oficiales:",
    sources: officialSources,
  },
];

type AxisKey = "poblacional" | "inmobiliario" | "infraestructura" | "economico";
type MapView = "2D" | "3D" | "Calor";

const axisContent: Record<
  AxisKey,
  {
    number: string;
    title: string;
    subtitle: string;
    icon: IconName;
    controls?: { key: string; label: string; detail: string }[];
  }
> = {
  poblacional: {
    number: "01",
    title: "Vulnerabilidad de Cuidado",
    subtitle: "Fragilidad",
    icon: "people",
    controls: [
      {
        key: "unipersonales",
        label: "Hogares unipersonales",
        detail: "Personas mayores viviendo solas",
      },
      {
        key: "dependencia",
        label: "Dependencia y movilidad reducida",
        detail: "Discapacidad motriz o cognitiva",
      },
      {
        key: "seguridadSocial",
        label: "Carencia de seguridad social",
        detail: "Sin acceso a servicios médicos directos",
      },
    ],
  },
  inmobiliario: {
    number: "02",
    title: "Eje Inmobiliario",
    subtitle: "La amenaza",
    icon: "building",
    controls: [
      {
        key: "presionComercial",
        label: "Presión comercial",
        detail: "Unidades económicas · DENUE 2026",
      },
      {
        key: "viviendaDeshabitada",
        label: "Vivienda deshabitada",
        detail: "Proporción por AGEB · CPV 2020",
      },
      {
        key: "desbalanceTerritorial",
        label: "Desbalance territorial",
        detail: "Presión comercial vs. cuidados",
      },
    ],
  },
  infraestructura: {
    number: "03",
    title: "Eje de Infraestructura",
    subtitle: "El escudo",
    icon: "shield",
    controls: [
      { key: "hospitales", label: "Hospitales y clínicas", detail: "Radio de 1.5 km" },
      { key: "salud", label: "Centros de salud", detail: "Radio de 800 m" },
      { key: "comedores", label: "Comedores comunitarios", detail: "Radio de 600 m" },
      { key: "dif", label: "Centros DIF", detail: "Radio de 1 km" },
    ],
  },
  economico: {
    number: "04",
    title: "Simulador Arraigo Mayor",
    subtitle: "El incentivo",
    icon: "trend",
  },
};

const ALCALDIAS_CDMX: Record<string, string> = {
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
};

const CLUSTER_META: Record<
  number,
  { label: string; badge: string; priority: string; basePressure: number; baseGap: number }
> = {
  3: {
    label: "Riesgo Crítico · Zona Cero",
    badge: "bg-[#8c1d2c] text-white",
    priority: "Prioridad de intervención crítica",
    basePressure: 84,
    baseGap: 42,
  },
  4: {
    label: "Riesgo Alto",
    badge: "bg-[#ed795f] text-white",
    priority: "Prioridad de intervención alta",
    basePressure: 71,
    baseGap: 34,
  },
  2: {
    label: "Riesgo Moderado",
    badge: "bg-[#efb65c] text-[#3e2e14]",
    priority: "Prioridad de seguimiento medio",
    basePressure: 54,
    baseGap: 24,
  },
  1: {
    label: "Riesgo Bajo",
    badge: "bg-[#58a77f] text-white",
    priority: "Prioridad preventiva",
    basePressure: 32,
    baseGap: 14,
  },
};

function getRingCentroid(ring: number[][]): [number, number] | null {
  if (!ring || ring.length === 0) return null;
  const count = ring.length > 1 ? ring.length - 1 : ring.length;
  let sumLng = 0;
  let sumLat = 0;
  for (let i = 0; i < count; i++) {
    sumLng += ring[i][0];
    sumLat += ring[i][1];
  }
  return [sumLng / count, sumLat / count];
}

function getFeatureCentroid(geometry: any): [number, number] | null {
  if (!geometry?.coordinates) return null;
  if (geometry.type === "Polygon") {
    return getRingCentroid(geometry.coordinates[0]);
  }
  if (geometry.type === "MultiPolygon") {
    let mainRing: number[][] = [];
    for (const poly of geometry.coordinates) {
      if (poly?.[0] && poly[0].length > mainRing.length) {
        mainRing = poly[0];
      }
    }
    return getRingCentroid(mainRing);
  }
  return null;
}


function Toggle({
  active,
  onChange,
  label,
}: {
  active: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className={`relative h-5 w-9 shrink-0 rounded-full transition ${active ? "bg-[#ed795f]" : "bg-[#cbd4cd]"}`}
      onClick={onChange}
      role="switch"
      aria-checked={active}
      aria-label={`Mostrar ${label}`}
    >
      <span
        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${active ? "left-[18px]" : "left-0.5"}`}
      />
    </button>
  );
}

// Si AICM, Chapultepec o CU se escapan del filtro numérico, da clic en ellos en el mapa,
// copia su CVEGEO del panel derecho y pégalo aquí entre comillas:
const AGEBS_EXCLUIDOS = new Set<string>([
  "0901600011014",
  "0901600010798",
  "0900300010770",
]);

function esNoHabitacional(p: any): boolean {
  const pobTot = Number(p?.POBTOT) || 0;
  const pob60 = Number(p?.P_60YMAS) || 0;
  const cve = String(p?.CVEGEO ?? "");
  return pobTot < 50 || pob60 < 10 || AGEBS_EXCLUIDOS.has(cve);
}


function Observatory({ onBack }: { onBack: () => void }) {
  // 1. Todos los estados del componente al principio
  const [activeAxis, setActiveAxis] = useState<AxisKey>("poblacional");
  const [layers, setLayers] = useState<Record<string, boolean>>({
    unipersonales: true,
    dependencia: true,
    seguridadSocial: true,
    presionComercial: true,
    viviendaDeshabitada: true,
    desbalanceTerritorial: true,
    hospitales: true,
    salud: false,
    comedores: true,
    dif: false,
  });
  const [discount, setDiscount] = useState(35);
  const [mapView, setMapView] = useState<MapView>("3D");
  const [workspaceView, setWorkspaceView] = useState<"map" | "dashboard">("map");
  const [query, setQuery] = useState("");
  const [diagnosisOpen, setDiagnosisOpen] = useState(true);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 1023px)").matches : false,
  );
  const [mobileSheet, setMobileSheet] = useState<"none" | "axes" | "diagnosis">("none");

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const onChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
      if (e.matches) setMobileSheet("none");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const closeDiagnosis = () => {
    setDiagnosisOpen(false);
    setMobileSheet("none");
  };
  const [exported, setExported] = useState(false);
  const [tourOpen, setTourOpen] = useState<boolean>(() => {
    try {
      return !window.localStorage.getItem(TOUR_STORAGE_KEY);
    } catch {
      return false;
    }
  });

  const handleCloseTour = () => {
    try {
      window.localStorage.setItem(TOUR_STORAGE_KEY, "1");
    } catch {
      // Sin acceso a localStorage
    }
    setTourOpen(false);
  };

  const handleStartTour = () => {
    if (workspaceView !== "map") {
      setWorkspaceView("map");
    }
    setMobileSheet("none");
    setTourOpen(true);
  };

  // Estados para datos del Backend, estilo de mapa base y visibilidad de polígonos
  const [geoData, setGeoData] = useState<any>(null);
  const [agebSeleccionado, setAgebSeleccionado] = useState<any>(null);
  const [baseMap, setBaseMap] = useState<"croquis" | "calles" | "satelital" | "oscuro">("croquis");
  const [showPolygons, setShowPolygons] = useState<boolean>(true);
  const [polygonOpacity, setPolygonOpacity] = useState<number>(0.85);
  const [mapMode, setMapMode] = useState<"clusters" | "axis">("clusters");

  const MAP_STYLES = {
    croquis: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    calles: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    satelital: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    oscuro: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
  };

  // 2. Conexión con tu servidor FastAPI
  useEffect(() => {
    axios.get(`${API_ROOT}/api/v1/observatorio/mapa`)
      .then(response => {
        setGeoData(response.data);
      })
      .catch(error => console.error("Error al conectar con FastAPI:", error));
  }, []);




  // Indicadores normalizados (0-100) para el Eje 01: Vulnerabilidad de Cuidado
  const getVulnMetrics = (p: any) => {
    const pob = Math.max(1, Number(p?.POBTOT) || 1);
    const pct60 = Number(p?.PCT_60YMAS) || 0;
    const pctDisc = Number(p?.PCT_DISCAP) || 0;
    const pctLimi = ((Number(p?.PCON_LIMI) || 0) / pob) * 100;
    const vivHab = Math.max(1, Number(p?.VIVPAR_HAB) || 1);
    const promOcup = pob / vivHab;
    const esCuidado = Number(p?.es_cuidado) || 0;

    // 1. Hogares unipersonales (usa PCT_UNIPERSONAL si existe; si no, baja ocupación + 60+)
    const unipersonalScore =
      p?.PCT_UNIPERSONAL != null
        ? Math.min(100, Number(p.PCT_UNIPERSONAL) * 2.5)
        : Math.min(100, Math.max(0, (4.2 - promOcup) * 24 + pct60 * 1.4));

    // 2. Dependencia y movilidad reducida (datos reales INEGI: PCT_DISCAP + PCON_LIMI)
    const dependenciaScore = Math.min(100, pctDisc * 5.0 + pctLimi * 1.1);

    // 3. Carencia de seguridad social (usa PCT_SINDER si existe; si no, déficit de cuidados + 60+)
    const seguridadSocialScore =
      p?.PCT_SINDER != null
        ? Math.min(100, Number(p.PCT_SINDER) * 2.2)
        : Math.min(100, Math.max(0, 55 - Math.min(esCuidado, 12) * 4.2 + pct60 * 1.1));

    return { unipersonalScore, dependenciaScore, seguridadSocialScore };
  };

  // Switches encendidos dentro de "Vulnerabilidad de Cuidado"
  const activeVulnKeys = [
    layers.unipersonales && "Hogares unipersonales",
    layers.dependencia && "Dependencia",
    layers.seguridadSocial && "Sin seg. social",
  ].filter(Boolean) as string[];

  const isVulnMapActive =
    mapMode === "axis" && activeAxis === "poblacional" && activeVulnKeys.length > 0;

  // Promedio (0-100) calculado SOLO con los switches encendidos
  const calcVulnScore = (p: any) => {
    if (activeVulnKeys.length === 0) return 0;
    const { unipersonalScore, dependenciaScore, seguridadSocialScore } = getVulnMetrics(p);
    let total = 0;
    if (layers.unipersonales) total += unipersonalScore;
    if (layers.dependencia) total += dependenciaScore;
    if (layers.seguridadSocial) total += seguridadSocialScore;
    return Math.round(total / activeVulnKeys.length);
  };

  // Rampa de urgencia K-Means: opacidad 100% pareja (la controla solo polygonOpacity)
  const getClusterColor = (
    cluster: number,
    _isSelected: boolean,
  ): [number, number, number, number] => {
    if (cluster === 3) return [140, 29, 44, 255];      // Zona Cero (#8c1d2c)
    if (cluster === 4) return [237, 121, 95, 255];     // Riesgo Alto (#ed795f)
    if (cluster === 2) return [239, 182, 92, 255];     // Riesgo Moderado (#efb65c)
    return [134, 189, 160, 255];                       // Riesgo Bajo (#86bda0 · salvia sólido)
  };

  // Rampa de color coroplética para Vulnerabilidad de Cuidado (opacidad 100% pareja)
  const getVulnColor = (score: number, _isSelected: boolean): [number, number, number, number] => {
    if (score >= 72) return [140, 29, 44, 255];        // Crítica (#8c1d2c)
    if (score >= 56) return [237, 121, 95, 255];       // Alta (#ed795f)
    if (score >= 40) return [239, 182, 92, 255];       // Media-alta (#efb65c)
    if (score >= 25) return [188, 207, 154, 255];      // Moderada (#bccf9a)
    return [134, 189, 160, 255];                       // Baja (#86bda0)
  };

  // Indicadores normalizados (0-100) para el Eje 02: Eje Inmobiliario ("La amenaza")
  const getInmoMetrics = (p: any) => {
    const esPresion = Math.max(0, Number(p?.es_presion) || 0);
    const pctDeshab = Math.max(0, Number(p?.PCT_VIV_DESHAB) || 0);
    const esCuidado = Math.max(0, Number(p?.es_cuidado) || 0);
    const ratioDesbalance = esPresion / (esCuidado + 1);

    // 1. Presión comercial (DENUE 2026: es_presion, satura en 40 unidades = 100)
    const presionComercialScore = Math.min(100, Math.round(esPresion * 2.5));

    // 2. Vivienda deshabitada (CPV 2020: PCT_VIV_DESHAB, satura en 25% = 100)
    const viviendaDeshabitadaScore = Math.min(100, Math.round(pctDeshab * 4));

    // 3. Desbalance territorial (es_presion / (es_cuidado + 1), satura en ratio 8 = 100)
    const desbalanceTerritorialScore = Math.min(100, Math.round(ratioDesbalance * 12.5));

    return {
      presionComercialScore,
      viviendaDeshabitadaScore,
      desbalanceTerritorialScore,
      ratioDesbalance,
    };
  };

  // Switches encendidos dentro de "Eje Inmobiliario"
  const activeInmoKeys = [
    layers.presionComercial && "Presión comercial",
    layers.viviendaDeshabitada && "Vivienda deshabitada",
    layers.desbalanceTerritorial && "Desbalance territorial",
  ].filter(Boolean) as string[];

  const isInmoMapActive =
    mapMode === "axis" && activeAxis === "inmobiliario" && activeInmoKeys.length > 0;

  // Promedio (0-100) calculado SOLO con los toggles inmobiliarios encendidos
  const calcInmoScore = (p: any, activeLayers: Record<string, boolean> = layers) => {
    const {
      presionComercialScore,
      viviendaDeshabitadaScore,
      desbalanceTerritorialScore,
    } = getInmoMetrics(p);

    let total = 0;
    let count = 0;
    if (activeLayers.presionComercial) {
      total += presionComercialScore;
      count += 1;
    }
    if (activeLayers.viviendaDeshabitada) {
      total += viviendaDeshabitadaScore;
      count += 1;
    }
    if (activeLayers.desbalanceTerritorial) {
      total += desbalanceTerritorialScore;
      count += 1;
    }
    return count > 0 ? Math.round(total / count) : 0;
  };

  // Paleta cálida/terracota editorial para Eje Inmobiliario (distinta a Prioridad e Infraestructura)
  const getInmoColor = (score: number, _isSelected: boolean): [number, number, number, number] => {
    if (score >= 78) return [143, 49, 25, 255];        // Extrema (#8f3119 · barro quemado)
    if (score >= 60) return [212, 93, 59, 255];        // Alta (#d45d3b · terracota intenso)
    if (score >= 40) return [235, 152, 91, 255];       // Media (#eb985b · ocre terracota)
    if (score >= 20) return [242, 203, 130, 255];      // Moderada (#f2cb82 · ámbar suave)
    return [243, 230, 207, 255];                       // Baja (#f3e6cf · arena cálida)
  };


  // Indicadores normalizados (0-100) para el Eje 03: Infraestructura ("El escudo")
  const getInfraMetrics = (p: any) => {
    const esCuidado = Number(p?.es_cuidado) || 0;
    const pob60 = Math.max(1, Number(p?.P_60YMAS) || 1);
    const pctDisc = Number(p?.PCT_DISCAP) || 0;
    const esPresion = Number(p?.es_presion) || 0;
    // Unidades de cuidado por cada 500 personas mayores
    const coberturaRelativa = (esCuidado / pob60) * 500;

    // 1. Hospitales y clínicas (Radio 1.5 km) — lee N_HOSPITALES si existe en el backend
    const hospitalesScore =
      p?.N_HOSPITALES != null
        ? Math.min(100, Number(p.N_HOSPITALES) * 28)
        : Math.min(100, Math.round(esCuidado * 6.5 + coberturaRelativa * 6));

    // 2. Centros de salud (Radio 800 m) — lee N_SALUD si existe
    const saludScore =
      p?.N_SALUD != null
        ? Math.min(100, Number(p.N_SALUD) * 32)
        : Math.min(100, Math.round(coberturaRelativa * 14 + (esCuidado > 0 ? 15 : 0)));

    // 3. Comedores comunitarios (Radio 600 m) — lee N_COMEDORES si existe
    const comedoresScore =
      p?.N_COMEDORES != null
        ? Math.min(100, Number(p.N_COMEDORES) * 35)
        : Math.min(
            100,
            Math.max(0, Math.round(esCuidado * 5.2 + (esCuidado > esPresion ? 18 : 4))),
          );

    // 4. Centros DIF (Radio 1 km) — lee N_DIF si existe
    const difScore =
      p?.N_DIF != null
        ? Math.min(100, Number(p.N_DIF) * 40)
        : Math.min(
            100,
            Math.max(0, Math.round(esCuidado * 5.8 - pctDisc * 1.2 + coberturaRelativa * 8)),
          );

    return { hospitalesScore, saludScore, comedoresScore, difScore, coberturaRelativa };
  };

  // Switches encendidos dentro de "Eje de Infraestructura"
  const activeInfraKeys = [
    layers.hospitales && "Hospitales y clínicas",
    layers.salud && "Centros de salud",
    layers.comedores && "Comedores comunitarios",
    layers.dif && "Centros DIF",
  ].filter(Boolean) as string[];

  const isInfraMapActive =
    mapMode === "axis" && activeAxis === "infraestructura" && activeInfraKeys.length > 0;

  // Promedio (0-100) calculado SOLO con los switches de infraestructura encendidos
  const calcInfraScore = (p: any) => {
    if (activeInfraKeys.length === 0) return 0;
    const { hospitalesScore, saludScore, comedoresScore, difScore } = getInfraMetrics(p);
    let total = 0;
    if (layers.hospitales) total += hospitalesScore;
    if (layers.salud) total += saludScore;
    if (layers.comedores) total += comedoresScore;
    if (layers.dif) total += difScore;
    return Math.round(total / activeInfraKeys.length);
  };

  // Paleta de escudo (opacidad 100% pareja)
  const getInfraColor = (score: number, _isSelected: boolean): [number, number, number, number] => {
    if (score >= 72) return [22, 61, 45, 255];         // Escudo sólido (#163d2d)
    if (score >= 52) return [45, 116, 87, 255];        // Buena cobertura (#2d7457)
    if (score >= 34) return [134, 189, 160, 255];      // Media (#86bda0)
    if (score >= 18) return [239, 182, 92, 255];       // Limitada (#efb65c)
    return [237, 121, 95, 255];                        // Desierto (#ed795f)
  };

  // Índice general de presión del AGEB (usado en el panel derecho y modo K-Means)
  const calcAgebPressure = (p: any) => {
    const pct60 = Number(p?.PCT_60YMAS) || 0;
    const pctDisc = Number(p?.PCT_DISCAP) || 0;
    const pctDeshab = Number(p?.PCT_VIV_DESHAB) || 0;
    const presion = Number(p?.es_presion) || 0;
    const cuidado = Number(p?.es_cuidado) || 0;

    let score = pct60 * 1.8;
    if (layers.dependencia) score += pctDisc * 2.4;
    if (layers.unipersonales || layers.seguridadSocial) score += pct60 * 0.45;
    if (layers.presionComercial) score += Math.min(presion, 40) * 1.15;
    if (layers.viviendaDeshabitada) score += pctDeshab * 2.1;
    if (layers.desbalanceTerritorial) score += Math.min(presion / (cuidado + 1), 8) * 2.5;

    const infraOn = layers.hospitales || layers.salud || layers.comedores || layers.dif;
    if (infraOn) score -= Math.min(cuidado, 25) * 1.4;

    return Math.max(5, Math.min(99, Math.round(score)));
  };

  // 2.5 Centroides ponderados para HeatmapLayer (calculados en cliente sin nuevos endpoints)
  const agebCentroids = useMemo(() => {
    if (!geoData?.features?.length) return [];
    return geoData.features
      .map((feature: any) => {
        const position = getFeatureCentroid(feature.geometry);
        return position ? { position, properties: feature.properties } : null;
      })
      .filter(Boolean) as { position: [number, number]; properties: any }[];
  }, [geoData]);

  const heatmapData = useMemo(() => {
    if (!agebCentroids.length) return [];
    return agebCentroids
      .filter(({ properties }) => !esNoHabitacional(properties))
      .map(({ position, properties }) => {
        let weight = 0.08;

        if (isVulnMapActive) {
          weight = Math.max(0.02, Math.min(1, calcVulnScore(properties) / 100));
        } else if (isInmoMapActive) {
          weight = Math.max(0.02, Math.min(1, calcInmoScore(properties, layers) / 100));
        } else if (isInfraMapActive) {
          weight = Math.max(0.02, Math.min(1, calcInfraScore(properties) / 100));
        } else {
          // Clústeres K-Means: Zona Cero (3) > Alto (4) > Moderado (2) > Bajo (1)
          const cluster = Number(properties?.Cluster);
          weight =
            cluster === 3 ? 1.0 : cluster === 4 ? 0.72 : cluster === 2 ? 0.34 : 0.06;
        }

        return { position, weight };
      });
  }, [agebCentroids, isVulnMapActive, isInmoMapActive, isInfraMapActive, layers]);

  const isHeatmapActive = mapView === "Calor";

  // 3. Capas en Deck.gl: Mapa Base → Heatmap (si está en "Calor") → Polígonos AGEB pickables
  const deckLayers = [
    // CAPA 1: Mapa base (mantén tu TileLayer actual o aplica el Paso 6 para estilo neutro)
    new TileLayer({
      id: `cdmx-basemap-${baseMap}`,
      data: MAP_STYLES[baseMap],
      minZoom: 0,
      maxZoom: 19,
      tileSize: 256,
      renderSubLayers: (props: any) => {
        const {
          bbox: { west, south, east, north },
        } = props.tile;
        return new BitmapLayer(props, {
          data: undefined,
          image: props.data,
          bounds: [west, south, east, north],
        });
      },
    }),

    // CAPA 1.5: Etiquetas de referencia (ver Paso 6 para incluir también "croquis")
    ...(baseMap === "satelital" || baseMap === "oscuro"
      ? [
          new TileLayer({
            id: `cdmx-labels-${baseMap}`,
            data:
              baseMap === "satelital"
                ? "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
                : baseMap === "oscuro"
                  ? "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
                  : "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
            minZoom: 0,
            maxZoom: 19,
            tileSize: 256,
            renderSubLayers: (props: any) => {
              const {
                bbox: { west, south, east, north },
              } = props.tile;
              return new BitmapLayer(props, {
                data: undefined,
                image: props.data,
                bounds: [west, south, east, north],
              });
            },
          }),
        ]
      : []),

    // CAPA 1.8: Mapa de calor real adaptado dinámicamente al modo activo
    ...(isHeatmapActive
      ? [
          new HeatmapLayer({
            id: "agebs-heatmap-layer",
            data: heatmapData,
            getPosition: (d: { position: [number, number]; weight: number }) => d.position,
            getWeight: (d: { position: [number, number]; weight: number }) => d.weight,
            aggregation: "MEAN",
            radiusPixels: 42,
            intensity: 1.3,
            threshold: 0.05,
            colorRange: isInfraMapActive
              ? [
                  [232, 242, 236, 40],
                  [169, 209, 189, 130],
                  [88, 167, 127, 185],
                  [45, 116, 87, 225],
                  [22, 61, 45, 250],
                ]
              : isInmoMapActive
                ? [
                    [243, 230, 207, 45],
                    [242, 203, 130, 145],
                    [235, 152, 91, 195],
                    [212, 93, 59, 230],
                    [143, 49, 25, 252],
                  ]
                : [
                    [245, 233, 206, 35],
                    [239, 182, 92, 145],
                    [237, 121, 95, 200],
                    [186, 58, 58, 230],
                    [140, 29, 44, 252],
                  ],
            updateTriggers: {
              getWeight: [mapMode, activeAxis, layers],
            },
          }),
        ]
      : []),

    // CAPA 2: Polígonos AGEB (en modo Calor quedan con relleno invisible pero 100% clicables)
    new GeoJsonLayer({
      id: "agebs-cdmx-layer",
      data: geoData,
      visible: showPolygons || isHeatmapActive,
      opacity: isHeatmapActive ? 1 : polygonOpacity,
      pickable: true,
      stroked: true,
      filled: true,
      extruded: mapView === "3D",
      getElevation: (f: any) => {
        if (esNoHabitacional(f.properties)) return 0;

        const score = isVulnMapActive
          ? calcVulnScore(f.properties)
          : isInmoMapActive
            ? calcInmoScore(f.properties, layers)
            : isInfraMapActive
              ? calcInfraScore(f.properties)
              : calcAgebPressure(f.properties);
        const isSelected = f.properties.CVEGEO === agebSeleccionado?.CVEGEO;
        return score * 9 * (isSelected ? 1.35 : 1);
      },
      getFillColor: (f: any) => {
        const isSelected = f.properties.CVEGEO === agebSeleccionado?.CVEGEO;

        if (esNoHabitacional(f.properties)) {
          return [213, 218, 214, 130]; // Gris neutro translúcido
        }

        if (isHeatmapActive) {
          return isSelected ? [140, 29, 44, 45] : [0, 0, 0, 0];
        }

        if (isVulnMapActive) {
          return getVulnColor(calcVulnScore(f.properties), isSelected);
        }

        if (isInmoMapActive) {
          return getInmoColor(calcInmoScore(f.properties, layers), isSelected);
        }

        if (isInfraMapActive) {
          return getInfraColor(calcInfraScore(f.properties), isSelected);
        }

        return getClusterColor(Number(f.properties.Cluster), isSelected);
      },
      getLineColor: (f: any) => {
        if (f.properties.CVEGEO === agebSeleccionado?.CVEGEO) {
          return isHeatmapActive ? [140, 29, 44, 255] : [23, 61, 45, 255];
        }
        if (isHeatmapActive) {
          return baseMap === "satelital" || baseMap === "oscuro"
            ? [255, 255, 255, 38]
            : [23, 61, 45, 32];
        }
        return baseMap === "satelital" || baseMap === "oscuro"
          ? [255, 255, 255, 110]
          : [23, 61, 45, 65];
      },
      getLineWidth: (f: any) => (f.properties.CVEGEO === agebSeleccionado?.CVEGEO ? 3.5 : 0.8),
      lineWidthMinPixels: 0.75,
      autoHighlight: true,
      highlightColor: isHeatmapActive ? [23, 61, 45, 50] : [237, 121, 95, 145],
      updateTriggers: {
        getElevation: [mapMode, activeAxis, layers, mapView, agebSeleccionado?.CVEGEO],
        getFillColor: [mapMode, activeAxis, layers, mapView, agebSeleccionado?.CVEGEO],
        getLineColor: [baseMap, mapView, agebSeleccionado?.CVEGEO],
        getLineWidth: [agebSeleccionado?.CVEGEO],
      },
      onClick: (info: any) => {
        if (info.object) {
          setAgebSeleccionado(info.object.properties);
          setDiagnosisOpen(true);
          if (isMobile) setMobileSheet("diagnosis");
        }
      },
    }),
  ];


  // Resumen real de la CDMX calculado en vivo a partir de geoData (excluyendo zonas no habitacionales)
  const cdmxStats = useMemo(() => {
    const features = geoData?.features ?? [];
    let analyzableCount = 0;
    let criticalCount = 0;
    let sumPobTot = 0;
    let sumPob60 = 0;
    let topRiskFeature: any = null;
    let maxPressure = -1;

    for (const feature of features) {
      const p = feature?.properties;
      if (!p || esNoHabitacional(p)) continue;

      analyzableCount += 1;
      sumPobTot += Number(p.POBTOT) || 0;
      sumPob60 += Number(p.P_60YMAS) || 0;

      if (Number(p.Cluster) === 3) {
        criticalCount += 1;
        const pressure = calcAgebPressure(p);
        if (pressure > maxPressure) {
          maxPressure = pressure;
          topRiskFeature = feature;
        }
      }
    }

    const avgPct60 =
      sumPobTot > 0 ? Number(((sumPob60 / sumPobTot) * 100).toFixed(1)) : 0;

    return {
      analyzableCount,
      criticalCount,
      avgPct60,
      totalPob60: Math.round(sumPob60),
      topRiskFeature,
    };
  }, [geoData, layers]);

  const activeDiagnosis = (() => {
    if (!agebSeleccionado) return null;

    const cvegeo = String(agebSeleccionado.CVEGEO ?? "Sin clave");
    const cveMun = String(agebSeleccionado.CVE_MUN ?? cvegeo.slice(2, 5)).padStart(3, "0");
    const alcaldia = ALCALDIAS_CDMX[cveMun] || "Ciudad de México";
    const isNonResidential = esNoHabitacional(agebSeleccionado);
    const cluster = Number(agebSeleccionado.Cluster ?? 1);
    const meta = CLUSTER_META[cluster] ?? CLUSTER_META[1];
    const older = Number(Number(agebSeleccionado.PCT_60YMAS ?? 0).toFixed(1));
    const esPresion = Math.round(Number(agebSeleccionado.es_presion ?? 0));
    const esCuidado = Math.round(Number(agebSeleccionado.es_cuidado ?? 0));
    const cdmx = cdmxStats.avgPct60;

    const comp60 =
      older >= cdmx
        ? `concentra ${older}% de personas mayores (por encima del promedio de ${cdmx}% en CDMX)`
        : `registra ${older}% de personas mayores frente al promedio de ${cdmx}% en CDMX`;

    const riskSummary =
      cluster === 3
        ? `Zona de atención prioritaria: ${comp60} y enfrenta ${esPresion} comercios de presión frente a ${esCuidado} centros de cuidado.`
        : cluster === 4
          ? `Riesgo alto de desplazamiento: ${comp60}, con presión comercial elevada (${esPresion} comercios frente a ${esCuidado} centros de cuidado).`
          : cluster === 2
            ? `Riesgo moderado: ${comp60}, con señales intermedias de presión urbana (${esPresion} comercios frente a ${esCuidado} centros de cuidado).`
            : `Riesgo bajo de desplazamiento: ${comp60} y mantiene una presión comercial contenida (${esPresion} comercios frente a ${esCuidado} centros de cuidado).`;

    return {
      title: `AGEB ${agebSeleccionado.CVE_AGEB ?? cvegeo.slice(-4)}`,
      subtitle: `${alcaldia} · ${cvegeo}`,
      cvegeo,
      isNonResidential,
      cluster,
      clusterLabel: meta.label,
      badgeClass: meta.badge,
      priorityText: meta.priority,
      pressure: calcAgebPressure(agebSeleccionado),
      older,
      pob60: Math.round(Number(agebSeleccionado.P_60YMAS ?? 0)),
      pob60F: Math.round(Number(agebSeleccionado.P_60YMAS_F ?? 0)),
      pob60M: Math.round(Number(agebSeleccionado.P_60YMAS_M ?? 0)),
      discap: Number(Number(agebSeleccionado.PCT_DISCAP ?? 0).toFixed(1)),
      deshab: Number(Number(agebSeleccionado.PCT_VIV_DESHAB ?? 0).toFixed(1)),
      esPresion,
      esCuidado,
      cdmx,
      riskSummary,
    };
  })();

  // Desglose detallado de los 3 sub-ejes de Vulnerabilidad de Cuidado para el panel derecho
  const activeVulnDetail = (() => {
    if (!agebSeleccionado || !activeDiagnosis || activeDiagnosis.isNonResidential) return null;
    const p = agebSeleccionado;

    const score = calcVulnScore(p);
    const { unipersonalScore, dependenciaScore, seguridadSocialScore } = getVulnMetrics(p);
    const pobTot = Math.max(1, Number(p.POBTOT) || 1);
    const vivHab = Math.max(1, Number(p.VIVPAR_HAB) || 1);
    const promOcup = Number((pobTot / vivHab).toFixed(1));
    const pconDisc = Math.round(Number(p.PCON_DISC) || 0);
    const pconLimi = Math.round(Number(p.PCON_LIMI) || 0);
    const pctDisc = Number(Number(p.PCT_DISCAP ?? 0).toFixed(1));
    const esCuidado = Math.round(Number(p.es_cuidado) || 0);

    const severity =
      score >= 72
        ? { label: "Fragilidad Crítica", badge: "bg-[#9e2a2b]" }
        : score >= 56
          ? { label: "Fragilidad Alta", badge: "bg-[#ed795f]" }
          : score >= 40
            ? { label: "Fragilidad Media-Alta", badge: "bg-[#d9a441]" }
            : score >= 25
              ? { label: "Fragilidad Moderada", badge: "bg-[#58a77f]" }
              : { label: "Fragilidad Baja", badge: "bg-[#315e49]" };

    const subAxes = [
      {
        key: "unipersonales",
        title: "Hogares unipersonales",
        active: Boolean(layers.unipersonales),
        score: Math.round(unipersonalScore),
        metric: `${promOcup} personas por vivienda · ${activeDiagnosis.older}% población 60+`,
        explanation:
          promOcup <= 2.9
            ? "Baja ocupación por vivienda combinada con envejecimiento: alta probabilidad de adultos mayores viviendo solos."
            : "Ocupación residencial media-alta; mayor probabilidad de cohabitación familiar.",
      },
      {
        key: "dependencia",
        title: "Dependencia y movilidad reducida",
        active: Boolean(layers.dependencia),
        score: Math.round(dependenciaScore),
        metric: `${pconDisc.toLocaleString("es-MX")} con discapacidad (${pctDisc}%) · ${pconLimi.toLocaleString("es-MX")} con limitación`,
        explanation:
          pctDisc >= 6.0
            ? "Supera el promedio urbano de discapacidad; demanda atención domiciliaria y entornos accesibles."
            : "Incidencia moderada de discapacidad motriz o cognitiva en relación con el resto de la ciudad.",
      },
      {
        key: "seguridadSocial",
        title: "Carencia de seguridad social",
        active: Boolean(layers.seguridadSocial),
        score: Math.round(seguridadSocialScore),
        metric: `${esCuidado} centros de cuidado · ${activeDiagnosis.pob60F.toLocaleString("es-MX")} mujeres / ${activeDiagnosis.pob60M.toLocaleString("es-MX")} hombres (60+)`,
        explanation:
          esCuidado <= 3
            ? "Baja presencia de infraestructura de cuidados en el polígono; mayor vulnerabilidad ante falta de cobertura médica."
            : "Cuenta con oferta institucional cercana que amortigua parcialmente la carencia de seguridad social.",
      },
    ];

    return { score, severity, subAxes };
  })();

  // Desglose detallado de los 3 sub-ejes del Eje Inmobiliario ("La amenaza") para el panel derecho
  const activeInmoDetail = (() => {
    if (!agebSeleccionado || !activeDiagnosis || activeDiagnosis.isNonResidential) return null;
    const p = agebSeleccionado;

    const score = calcInmoScore(p, layers);
    const {
      presionComercialScore,
      viviendaDeshabitadaScore,
      desbalanceTerritorialScore,
      ratioDesbalance,
    } = getInmoMetrics(p);
    const esPresion = Math.round(Number(p.es_presion) || 0);
    const pctDeshab = Number(Number(p.PCT_VIV_DESHAB ?? 0).toFixed(1));
    const esCuidado = Math.round(Number(p.es_cuidado) || 0);

    const pressureLevel =
      score >= 78
        ? { label: "Amenaza Extrema", badge: "bg-[#8f3119]" }
        : score >= 60
          ? { label: "Presión Alta", badge: "bg-[#d45d3b]" }
          : score >= 40
            ? { label: "Presión Media", badge: "bg-[#eb985b] text-[#3a1f12]" }
            : score >= 20
              ? { label: "Presión Moderada", badge: "bg-[#f2cb82] text-[#3e2e14]" }
              : { label: "Presión Baja", badge: "bg-[#6c7d74]" };

    const subAxes = [
      {
        key: "presionComercial",
        title: "Presión comercial",
        source: "Comercios de presión · DENUE 2026",
        active: Boolean(layers.presionComercial),
        score: Math.round(presionComercialScore),
        metric: `${esPresion} comercios de presión registrados en la zona`,
        explanation:
          esPresion >= 20
            ? "Alta concentración comercial que acelera el desplazamiento residencial y encarece el entorno."
            : "Actividad comercial moderada o baja respecto al promedio de corredores centrales.",
      },
      {
        key: "viviendaDeshabitada",
        title: "Vivienda deshabitada",
        source: "Proporción por zona · Censo 2020",
        active: Boolean(layers.viviendaDeshabitada),
        score: Math.round(viviendaDeshabitadaScore),
        metric: `${pctDeshab}% de las viviendas sin ocupación permanente`,
        explanation:
          pctDeshab >= 10
            ? "Porcentaje elevado de desocupación habitacional; señal de rotación inmobiliaria o subutilización."
            : "Ocupación habitacional estable con baja proporción de vivienda deshabitada.",
      },
      {
        key: "desbalanceTerritorial",
        title: "Desbalance territorial",
        source: "Presión comercial frente a cuidados",
        active: Boolean(layers.desbalanceTerritorial),
        score: Math.round(desbalanceTerritorialScore),
        metric: `Índice ${ratioDesbalance.toFixed(2)} (${esPresion} comercios de presión / ${esCuidado} centros de cuidado)`,
        explanation:
          ratioDesbalance >= 3
            ? "La presión comercial supera ampliamente la infraestructura de cuidados disponible."
            : "Equilibrio relativo entre la dinámica comercial y la oferta local de cuidados.",
      },
    ];

    return { score, pressureLevel, subAxes };
  })();

  // Desglose detallado de los 4 sub-ejes de Infraestructura ("El escudo") para el panel derecho
  const activeInfraDetail = (() => {
    if (!agebSeleccionado || !activeDiagnosis || activeDiagnosis.isNonResidential) return null;
    const p = agebSeleccionado;

    const score = calcInfraScore(p);
    const { hospitalesScore, saludScore, comedoresScore, difScore, coberturaRelativa } =
      getInfraMetrics(p);
    const esCuidado = Math.round(Number(p.es_cuidado) || 0);
    const esPresion = Math.round(Number(p.es_presion) || 0);
    const ratio = esCuidado > 0 ? (esPresion / esCuidado).toFixed(1) : "∞";

    const shieldLevel =
      score >= 72
        ? { label: "Escudo Sólido", badge: "bg-[#2d7457]" }
        : score >= 52
          ? { label: "Buena Cobertura", badge: "bg-[#58a77f]" }
          : score >= 34
            ? { label: "Cobertura Media", badge: "bg-[#d9a441]" }
            : score >= 18
              ? { label: "Cobertura Limitada", badge: "bg-[#ed795f]" }
              : { label: "Desierto de Cuidados", badge: "bg-[#9e2a2b]" };

    const subAxes = [
      {
        key: "hospitales",
        title: "Hospitales y clínicas",
        radius: "Radio de 1.5 km",
        active: Boolean(layers.hospitales),
        score: Math.round(hospitalesScore),
        metric: `${esCuidado} centros de cuidado · ${coberturaRelativa.toFixed(1)} por cada 500 personas mayores`,
        explanation:
          esCuidado >= 6
            ? "Alta densidad de equipamiento en el entorno que respalda atención de segundo y tercer nivel."
            : "Baja concentración de infraestructura hospitalaria cercana; eleva tiempos de traslado en emergencias.",
      },
      {
        key: "salud",
        title: "Centros de salud",
        radius: "Radio de 800 m",
        active: Boolean(layers.salud),
        score: Math.round(saludScore),
        metric: `Cobertura primaria: ${coberturaRelativa.toFixed(1)} centros por cada 500 personas mayores`,
        explanation:
          coberturaRelativa >= 3
            ? "Proximidad caminable favorable para seguimiento preventivo y consultas de primer nivel."
            : "Déficit de cobertura caminable para personas mayores con movilidad reducida.",
      },
      {
        key: "comedores",
        title: "Comedores comunitarios",
        radius: "Radio de 600 m",
        active: Boolean(layers.comedores),
        score: Math.round(comedoresScore),
        metric: `${esPresion} comercios de presión / ${esCuidado} centros de cuidado (relación ${ratio}x)`,
        explanation:
          esCuidado >= esPresion
            ? "La red de apoyo alimentario y cuidado logra contrarrestar la presión comercial de la zona."
            : "La presión comercial supera al equipamiento comunitario; riesgo de encarecimiento cotidiano.",
      },
      {
        key: "dif",
        title: "Centros DIF",
        radius: "Radio de 1 km",
        active: Boolean(layers.dif),
        score: Math.round(difScore),
        metric: `${activeDiagnosis.pob60.toLocaleString("es-MX")} personas mayores · Personas con discapacidad: ${activeDiagnosis.discap}%`,
        explanation:
          difScore >= 45
            ? "Soporte institucional suficiente para programas de envejecimiento activo y asistencia social."
            : "Se recomienda priorizar brigadas domiciliarias y módulos de atención gerontológica.",
      },
    ];

    return { score, shieldLevel, subAxes, esCuidado };
  })();

  // Simulador proporcional a la población 60+ real del AGEB seleccionado (o total CDMX)
  const simulatorBasePob60 =
    activeDiagnosis && !activeDiagnosis.isNonResidential
      ? activeDiagnosis.pob60
      : cdmxStats.totalPob60;
  const protectedPeople =
    simulatorBasePob60 > 0
      ? Math.max(1, Math.round(simulatorBasePob60 * (discount / 100) * 0.65))
      : 0;
  const savings = (protectedPeople * 0.082).toFixed(1);

  const matches = Object.entries(ALCALDIAS_CDMX).filter(([, name]) =>
    name.toLowerCase().includes(query.toLowerCase()),
  );

  const exportReport = () => {
    const isAnalyzableSelected = Boolean(activeDiagnosis && !activeDiagnosis.isNonResidential);
    const report = isAnalyzableSelected && activeDiagnosis
      ? `OBSERVA — Reporte territorial\n` +
        `Zona: ${activeDiagnosis.title} (${activeDiagnosis.subtitle})\n` +
        `Nivel de riesgo: ${activeDiagnosis.clusterLabel}\n` +
        `Resumen: ${activeDiagnosis.riskSummary}\n` +
        `Índice de presión: ${activeDiagnosis.pressure}/100\n` +
        `Población mayor (60+): ${activeDiagnosis.older}% (${activeDiagnosis.pob60.toLocaleString("es-MX")} personas mayores)\n` +
        `Personas con discapacidad: ${activeDiagnosis.discap}% · Vivienda deshabitada: ${activeDiagnosis.deshab}%\n` +
        `Presión comercial vs. cuidados: ${activeDiagnosis.esPresion} comercios de presión / ${activeDiagnosis.esCuidado} centros de cuidado\n` +
        `Promedio CDMX (60+): ${activeDiagnosis.cdmx}%\n` +
        `Escenario predial: ${discount}%\n` +
        `Personas protegidas: ${protectedPeople.toLocaleString("es-MX")}\n` +
        `Fuentes: INEGI (Censo 2020 y DENUE 2026). Clasificación territorial mediante modelo estadístico K-Means.`
      : `OBSERVA — Panorama CDMX\n` +
        `Zonas analizables (AGEBs): ${cdmxStats.analyzableCount.toLocaleString("es-MX")}\n` +
        `Zonas en Riesgo Crítico · Zona Cero: ${cdmxStats.criticalCount.toLocaleString("es-MX")}\n` +
        `Promedio CDMX de población mayor (60+): ${cdmxStats.avgPct60}% (${cdmxStats.totalPob60.toLocaleString("es-MX")} personas mayores)\n` +
        `Escenario predial CDMX: ${discount}% · Personas protegidas estimadas: ${protectedPeople.toLocaleString("es-MX")}\n` +
        `Fuentes: INEGI (Censo 2020 y DENUE 2026). Clasificación territorial mediante modelo estadístico K-Means.`;

    const url = URL.createObjectURL(new Blob([report], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download =
      isAnalyzableSelected && activeDiagnosis
        ? `reporte-${activeDiagnosis.cvegeo}.txt`
        : "reporte-panorama-cdmx.txt";
    link.click();
    URL.revokeObjectURL(url);
    setExported(true);
    window.setTimeout(() => setExported(false), 2200);
  };
  

  return (
    <main className="observatory-shell">
      {/* Reemplazar el contenido de este contenedor por <DeckGL /> /  */}
      <div
        id="deckgl-map-container"
        className="fixed inset-0 z-0 h-screen w-screen bg-[#e8ede8]"
        aria-label={`Mapa territorial de Ciudad de México en vista ${mapView}`}
      >
        {/* LIENZO REAL CONECTADO AL BACKEND */}
        <DeckGL
          style={{ width: "100%", height: "100%", position: "relative" }}
          initialViewState={{
            ...INITIAL_VIEW_STATE,
            pitch: mapView === "3D" ? 45 : 0,
          }}
          controller={true}
          layers={deckLayers}
          getTooltip={({ object }: any) =>
            object &&
            `AGEB: ${object.properties.CVEGEO} (${ALCALDIAS_CDMX[String(object.properties.CVE_MUN).padStart(3, "0")] ?? "CDMX"})\n` +
              `Nivel de riesgo: ${(CLUSTER_META[Number(object.properties.Cluster)] ?? CLUSTER_META[1]).label}\n` +
              `Población 60+: ${Number(object.properties.PCT_60YMAS).toFixed(1)}% (${Math.round(object.properties.P_60YMAS)} pers.)\n` +
              `Discapacidad: ${Number(object.properties.PCT_DISCAP).toFixed(1)}% · Viv. deshab.: ${Number(object.properties.PCT_VIV_DESHAB).toFixed(1)}%\n` +
              `Presión comercial: ${object.properties.es_presion} · Cuidados: ${object.properties.es_cuidado}`
          }
        >
          {/* MAPA BASE REAL DE LA CDMX (CALLES, COLONIAS Y SATÉLITE) */}
        </DeckGL>
      </div>


      <header className="observatory-header">
        {/* IZQUIERDA: Identidad OBSERVA + Selector de Workspace */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2.5 text-left transition hover:opacity-85"
            aria-label="Volver al inicio de OBSERVA"
          >
            <LogoMark className="h-9 w-9 shrink-0 shadow-sm" />
            <span className="hidden sm:block">
              <span className="block font-display text-[17px] font-semibold leading-none tracking-[-.02em] text-[#17382a]">
                OBSERVA
              </span>
              <span className="mt-0.5 block text-[8px] font-semibold uppercase tracking-[.18em] text-[#668073]">
                Ciudad · Cuidados · Vivienda
              </span>
            </span>
          </button>

          <span className="hidden h-6 w-px bg-[#d9e1da] sm:block" />

          <div
            data-tour="workspace-switch"
            className="flex rounded-xl border border-[#d9e1da] bg-white/90 p-1 shadow-sm"
          >
            <button
              type="button"
              onClick={() => setWorkspaceView("map")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[10px] font-bold transition ${
                workspaceView === "map"
                  ? "bg-[#173d2d] text-white shadow-sm"
                  : "text-[#62766b] hover:bg-[#eef3ef]"
              }`}
            >
              <Icon name="layers" size={13} />
              <span>Mapa</span>
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceView("dashboard")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[10px] font-bold transition ${
                workspaceView === "dashboard"
                  ? "bg-[#ed795f] text-white shadow-sm"
                  : "text-[#62766b] hover:bg-[#eef3ef]"
              }`}
            >
              <Icon name="chart" size={13} />
              <span>Dashboard</span>
            </button>
          </div>
        </div>

        {/* CENTRO: Buscador territorial */}
        <div className="relative mx-2 hidden w-full max-w-[360px] md:block">
          <Icon
            name="search"
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#789086]"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-10 w-full rounded-xl border border-[#d9e1da] bg-white/80 pl-10 pr-4 text-xs text-[#17382a] shadow-sm outline-none placeholder:text-[#91a098] focus:border-[#7b9b8a]"
            placeholder="Buscar colonia o alcaldía..."
            aria-label="Buscar colonia o alcaldía"
          />
          {query && (
            <div className="absolute top-12 z-50 w-full overflow-hidden rounded-xl border border-[#dce3dc] bg-white p-1.5 shadow-xl">
              {matches.length ? (
                matches.map(([cveMun, name]) => (
                  <button
                    type="button"
                    key={cveMun}
                    onClick={() => {
                      const features = geoData?.features ?? [];
                      let bestFeature: any = null;
                      let maxPressure = -1;
                      for (const feature of features) {
                        const p = feature?.properties;
                        if (!p || esNoHabitacional(p)) continue;
                        if (String(p.CVE_MUN).padStart(3, "0") !== cveMun) continue;
                        const score = calcAgebPressure(p);
                        if (score > maxPressure) {
                          maxPressure = score;
                          bestFeature = feature;
                        }
                      }
                      if (bestFeature) {
                        setAgebSeleccionado(bestFeature.properties);
                        setDiagnosisOpen(true);
                      }
                      setQuery("");
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs hover:bg-[#eef3ef]"
                  >
                    {name}
                    <span className="text-[9px] uppercase text-[#819087]">Alcaldía</span>
                  </button>
                ))
              ) : (
                <p className="px-3 py-2 text-xs text-[#7b8981]">Sin coincidencias</p>
              )}
            </div>
          )}
        </div>

        {/* DERECHA: Controles únicos de vista, exportación y guía rápida */}
        <div className="flex items-center gap-2">
          <div data-tour="view-controls" className="flex items-center gap-2">
            {workspaceView === "map" && (
              <div className="hidden rounded-xl border border-[#d9e1da] bg-white/80 p-1 md:flex">
                {(["2D", "3D", "Calor"] as MapView[]).map((view) => (
                  <button
                    type="button"
                    key={view}
                    onClick={() => setMapView(view)}
                    className={`rounded-lg px-3 py-1.5 text-[10px] font-bold transition ${
                      mapView === view
                        ? "bg-[#173d2d] text-white shadow-sm"
                        : "text-[#62766b] hover:bg-white"
                    }`}
                  >
                    {view}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={exportReport}
              className="hidden h-10 items-center gap-2 rounded-xl bg-[#ed795f] px-3 text-[10px] font-bold text-white shadow-[0_6px_18px_rgba(237,121,95,.22)] transition hover:bg-[#db6b54] md:flex"
            >
              <Icon name={exported ? "check" : "download"} size={14} />
              <span className="hidden xl:inline">{exported ? "Exportado" : "Exportar reporte"}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleStartTour}
            title="Ver guía rápida"
            aria-label="Ver guía rápida"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#d9e1da] bg-white/85 font-display text-sm font-bold text-[#173d2d] shadow-sm transition hover:border-[#ed795f] hover:bg-[#f7f8f5] hover:text-[#ed795f]"
          >
            ?
          </button>
        </div>
      </header>

      {workspaceView === "dashboard" ? (
        <AnalyticsDashboard
          geoData={geoData}
          alcaldiasMap={ALCALDIAS_CDMX}
          onSwitchToMap={() => setWorkspaceView("map")}
          excludedAgebs={AGEBS_EXCLUIDOS}
        />
      ) : (
        <>
          {/* FONDO OSCURO MÓVIL AL ABRIR UN CAJÓN */}
          {isMobile && mobileSheet !== "none" && (
            <div
              onClick={() => setMobileSheet("none")}
              className="fixed inset-0 z-30 bg-[#14271f]/35 backdrop-blur-[1px]"
              aria-hidden="true"
            />
          )}

          {/* PANEL IZQUIERDO: ESCRITORIO LATERAL / MÓVIL BOTTOM SHEET */}
          {(!isMobile || mobileSheet === "axes") && (
            <aside
              data-tour="axis-panel"
              className={
                isMobile
                  ? "fixed inset-x-0 bottom-0 z-40 flex max-h-[78dvh] flex-col overflow-hidden rounded-t-3xl border-t border-[#d9e1da] bg-[#f7f8f5] shadow-[0_-16px_48px_rgba(23,61,45,.22)]"
                  : "axis-panel glass-panel"
              }
            >
              {isMobile && (
                <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-[#cbd4cd]" />
              )}

              <div className="flex items-start justify-between border-b border-[#dbe2dc] px-5 pb-4 pt-4">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[.18em] text-[#ed795f]">
                    Configuración territorial
                  </p>
                  <h1 className="mt-1 font-display text-[22px] text-[#17382a]">
                    Ejes de Intervención
                  </h1>
                </div>
                {isMobile ? (
                  <button
                    type="button"
                    onClick={() => setMobileSheet("none")}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-[#d9e1da] bg-white text-[#17382a]"
                    aria-label="Cerrar ejes"
                  >
                    <Icon name="close" size={16} />
                  </button>
                ) : (
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#e8efe9] text-[#315e49]">
                    <Icon name="layers" size={16} />
                  </span>
                )}
              </div>

              <div className="baseline-card">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#173d2d] text-[#f19a85]">
                  <Icon name="people" size={17} />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#58a77f] shadow-[0_0_0_3px_rgba(88,167,127,.14)]" />
                    <p className="text-[8px] font-bold uppercase tracking-[.12em] text-[#387358]">
                      Línea Base Activa
                    </p>
                  </div>
                  <p className="mt-1 text-[10px] font-bold leading-4 text-[#243f33]">
                    Población 60+ años
                  </p>
                  <p className="text-[8px] text-[#819087]">Censo INEGI</p>
                </div>
                <Icon name="check" size={15} className="ml-auto shrink-0 text-[#3f8464]" />
              </div>

              <div className={isMobile ? "flex-1 overflow-y-auto pb-6" : "axis-scroll"}>
                {(Object.keys(axisContent) as AxisKey[]).map((key) => {
                  const axis = axisContent[key];
                  const open = activeAxis === key;
                  return (
                    <section key={key} className="border-b border-[#dfe5e0] last:border-0">
                      <button
                        type="button"
                        className="flex w-full items-center gap-3 px-5 py-4 text-left"
                        onClick={() => setActiveAxis(key)}
                        aria-expanded={open}
                      >
                        <span
                          className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg transition ${
                            open ? "bg-[#173d2d] text-white" : "bg-[#edf1ed] text-[#60766a]"
                          }`}
                        >
                          <Icon name={axis.icon} size={15} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[11px] font-bold text-[#243f33]">
                            {axis.title}
                          </span>
                          <span className="mt-0.5 block text-[9px] text-[#819087]">
                            {axis.subtitle}
                          </span>
                        </span>
                        <Icon
                          name="chevron"
                          size={14}
                          className={`text-[#829087] transition ${open ? "rotate-90" : ""}`}
                        />
                      </button>
                      {open && (
                        <div className="px-5 pb-5">
                          {axis.controls ? (
                            <div className="space-y-3">
                              {axis.controls.map((control) => (
                                <div
                                  key={control.key}
                                  className="flex items-center gap-3 rounded-xl bg-white/55 px-3 py-2.5"
                                >
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-[10px] font-bold text-[#30493e]">
                                      {control.label}
                                    </p>
                                    <p className="mt-0.5 truncate text-[8px] text-[#87948c]">
                                      {control.detail}
                                    </p>
                                  </div>
                                  <Toggle
                                    active={layers[control.key]}
                                    onChange={() => {
                                      setLayers((current) => ({
                                        ...current,
                                        [control.key]: !current[control.key],
                                      }));
                                      setMapMode("axis");
                                    }}
                                    label={control.label}
                                  />
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="rounded-xl bg-[#173d2d] p-4 text-white">
                              <div className="flex items-end justify-between">
                                <div>
                                  <p className="text-[8px] font-bold uppercase tracking-[.13em] text-white/50">
                                    Descuento predial
                                  </p>
                                  <p className="mt-1 font-display text-3xl text-[#f19a85]">
                                    {discount}%
                                  </p>
                                </div>
                                <p className="text-right text-[8px] leading-4 text-white/50">
                                  Escenario
                                  <br />
                                  anual
                                </p>
                              </div>
                              <input
                                type="range"
                                min="10"
                                max="70"
                                value={discount}
                                onChange={(event) => setDiscount(Number(event.target.value))}
                                className="range-coral mt-4 w-full"
                                aria-label="Porcentaje de descuento predial"
                              />
                              <div className="mt-1 flex justify-between text-[8px] text-white/40">
                                <span>10%</span>
                                <span>70%</span>
                              </div>
                              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-4">
                                <div>
                                  <p className="font-display text-lg text-white">
                                    {protectedPeople.toLocaleString("es-MX")}
                                  </p>
                                  <p className="text-[7px] uppercase leading-3 tracking-wide text-white/45">
                                    Personas protegidas
                                  </p>
                                </div>
                                <div>
                                  <p className="font-display text-lg text-[#efb65c]">
                                    ${savings} M
                                  </p>
                                  <p className="text-[7px] uppercase leading-3 tracking-wide text-white/45">
                                    Ahorro vs. asilos
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </section>
                  );
                })}

                {/* CONTROLES DE MAPA BASE Y OPACIDAD DENTRO DEL CAJÓN EN MÓVIL */}
                {isMobile && (
                  <div className="border-t border-[#dfe5e0] px-5 py-4">
                    <p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#61756a]">
                      Mapa base y capas
                    </p>
                    <div className="mt-2.5 grid grid-cols-2 gap-2">
                      {(
                        [
                          ["croquis", "Croquis"],
                          ["calles", "Calles"],
                          ["satelital", "Satelital"],
                          ["oscuro", "Oscuro"],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setBaseMap(key)}
                          className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                            baseMap === key
                              ? "bg-[#173d2d] text-white"
                              : "border border-[#d9e1da] bg-white text-[#587066]"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#d9e1da] bg-white px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => setShowPolygons(!showPolygons)}
                        className={`rounded-lg px-3 py-1.5 text-[11px] font-bold ${
                          showPolygons
                            ? "bg-[#ed795f] text-white"
                            : "bg-[#eef3ef] text-[#587066]"
                        }`}
                      >
                        {showPolygons ? "Polígonos: ON" : "Solo Mapa"}
                      </button>
                      {showPolygons && (
                        <input
                          type="range"
                          min="0.15"
                          max="0.9"
                          step="0.05"
                          value={polygonOpacity}
                          onChange={(e) => setPolygonOpacity(parseFloat(e.target.value))}
                          className="w-28 accent-[#173d2d]"
                          aria-label="Opacidad de los polígonos"
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            </aside>
          )}

          {/* CONTROLES FLOTANTES SOLO PARA ESCRITORIO */}
          {!isMobile && (
            <>
              <div data-tour="map-status" className="map-status">
                <span
                  className={`h-2 w-2 animate-pulse rounded-full ${
                    isVulnMapActive
                      ? "bg-[#ed795f]"
                      : isInmoMapActive
                        ? "bg-[#d45d3b]"
                        : isInfraMapActive
                          ? "bg-[#2d7457]"
                          : "bg-[#58a77f]"
                  }`}
                />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setMapMode("clusters")}
                    title="Clasificación territorial mediante modelo estadístico K-Means"
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition ${
                      !isVulnMapActive && !isInmoMapActive && !isInfraMapActive
                        ? "bg-[#173d2d] text-white"
                        : "text-[#587066] hover:bg-[#e6ede8]"
                    }`}
                  >
                    Prioridad
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveAxis("poblacional");
                      setMapMode("axis");
                    }}
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition ${
                      isVulnMapActive
                        ? "bg-[#ed795f] text-white"
                        : "text-[#587066] hover:bg-[#e6ede8]"
                    }`}
                  >
                    Vulnerabilidad ({activeVulnKeys.length}/3)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveAxis("inmobiliario");
                      setMapMode("axis");
                    }}
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition ${
                      isInmoMapActive
                        ? "bg-[#d45d3b] text-white"
                        : "text-[#587066] hover:bg-[#e6ede8]"
                    }`}
                  >
                    Inmobiliario ({activeInmoKeys.length}/3)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveAxis("infraestructura");
                      setMapMode("axis");
                    }}
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold transition ${
                      isInfraMapActive
                        ? "bg-[#2d7457] text-white"
                        : "text-[#587066] hover:bg-[#e6ede8]"
                    }`}
                  >
                    Infraestructura ({activeInfraKeys.length}/4)
                  </button>
                </div>
                <span className="h-3 w-px bg-[#cbd4cd]" />
                <b>
                  {cdmxStats.analyzableCount
                    ? cdmxStats.analyzableCount.toLocaleString("es-MX")
                    : "2,368"}{" "}
                  AGEB
                </b>
              </div>

              <div
                data-tour="basemap-bar"
                className="fixed bottom-6 left-[58%] z-20 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-[#d9e1da] bg-white/90 px-3 py-2 shadow-lg backdrop-blur"
              >
                <div className="flex items-center gap-1 border-r border-[#d9e1da] pr-2">
                  {(
                    [
                      ["croquis", "Croquis"],
                      ["calles", "Calles y Colonias"],
                      ["satelital", "Satelital"],
                      ["oscuro", "Oscuro"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setBaseMap(key)}
                      className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                        baseMap === key
                          ? "bg-[#173d2d] text-white shadow-sm"
                          : "text-[#587066] hover:bg-[#eef3ef]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowPolygons(!showPolygons)}
                  className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                    showPolygons
                      ? "bg-[#ed795f] text-white"
                      : "border border-[#d9e1da] bg-white text-[#587066]"
                  }`}
                >
                  {showPolygons ? "Polígonos: ON" : "Solo Mapa"}
                </button>

                {showPolygons && (
                  <div className="hidden items-center gap-1.5 pl-1 sm:flex">
                    <span className="text-[9px] font-semibold text-[#61756a]">Opacidad</span>
                    <input
                      type="range"
                      min="0.15"
                      max="0.9"
                      step="0.05"
                      value={polygonOpacity}
                      onChange={(e) => setPolygonOpacity(parseFloat(e.target.value))}
                      className="w-16 accent-[#173d2d]"
                      aria-label="Opacidad de los polígonos"
                    />
                  </div>
                )}
              </div>

              <section data-tour="risk-legend" className="risk-legend glass-panel">
                <div className="mb-2 flex items-center justify-between gap-4">
                  <p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#61756a]">
                    {isVulnMapActive
                      ? "Vulnerabilidad de cuidado"
                      : isInmoMapActive
                        ? "Presión inmobiliaria"
                        : isInfraMapActive
                          ? "Escudo de infraestructura"
                          : "Riesgo de desplazamiento"}
                  </p>
                  <p
                    className="text-[8px] text-[#8a978f]"
                    title={
                      !isVulnMapActive && !isInmoMapActive && !isInfraMapActive
                        ? "Clasificación territorial mediante modelo estadístico K-Means"
                        : undefined
                    }
                  >
                    {isHeatmapActive ? "Calor · " : ""}
                    {isVulnMapActive
                      ? `${activeVulnKeys.length}/3 capas`
                      : isInmoMapActive
                        ? `${activeInmoKeys.length}/3 capas`
                        : isInfraMapActive
                          ? `${activeInfraKeys.length}/4 capas`
                          : "4 niveles de riesgo ⓘ"}
                  </p>
                </div>
                <div className="flex overflow-hidden rounded-full">
                  {(isVulnMapActive
                    ? ["#86bda0", "#bccf9a", "#efb65c", "#ed795f", "#8c1d2c"]
                    : isInmoMapActive
                      ? ["#f3e6cf", "#f2cb82", "#eb985b", "#d45d3b", "#8f3119"]
                      : isInfraMapActive
                        ? ["#ed795f", "#efb65c", "#86bda0", "#2d7457", "#163d2d"]
                        : ["#86bda0", "#efb65c", "#ed795f", "#8c1d2c"]
                  ).map((color) => (
                    <span key={color} className="h-2 flex-1" style={{ backgroundColor: color }} />
                  ))}
                </div>
                <div
                  className={`mt-2 grid gap-1 text-[8px] font-semibold text-[#718178] ${
                    isVulnMapActive || isInmoMapActive || isInfraMapActive
                      ? "grid-cols-5"
                      : "grid-cols-4"
                  }`}
                >
                  {isVulnMapActive ? (
                    <>
                      <span className="text-left">Baja</span>
                      <span className="text-center">Moderada</span>
                      <span className="text-center">Media</span>
                      <span className="text-center">Alta</span>
                      <span className="text-right font-bold text-[#8c1d2c]">Crítica</span>
                    </>
                  ) : isInmoMapActive ? (
                    <>
                      <span className="text-left">Baja</span>
                      <span className="text-center">Moderada</span>
                      <span className="text-center">Media</span>
                      <span className="text-center text-[#d45d3b]">Alta</span>
                      <span className="text-right font-bold text-[#8f3119]">Extrema</span>
                    </>
                  ) : isInfraMapActive ? (
                    <>
                      <span className="text-left text-[#b74f42]">Desierto</span>
                      <span className="text-center">Limitada</span>
                      <span className="text-center">Media</span>
                      <span className="text-center">Buena</span>
                      <span className="text-right font-bold text-[#163d2d]">Escudo</span>
                    </>
                  ) : (
                    <>
                      <span className="text-left">Riesgo Bajo</span>
                      <span className="text-center">Riesgo Moderado</span>
                      <span className="text-center text-[#b74f42]">Riesgo Alto</span>
                      <span className="text-right font-bold text-[#8c1d2c]">
                        Riesgo Crítico · Zona Cero
                      </span>
                    </>
                  )}
                </div>
              </section>

              <button
                type="button"
                className={`diagnosis-toggle ${diagnosisOpen ? "open" : ""}`}
                onClick={() => setDiagnosisOpen(!diagnosisOpen)}
                aria-label={diagnosisOpen ? "Ocultar diagnóstico" : "Mostrar diagnóstico"}
              >
                <Icon name="chart" size={16} />
              </button>
            </>
          )}

          {/* HUD COMPACTO SOLO PARA CELULAR */}
       {isMobile && (
         <>
           <div className="fixed inset-x-3 top-[68px] z-20 flex items-center gap-2 overflow-x-auto pb-1">
             <div
               data-tour="view-controls"
               className="flex shrink-0 items-center gap-1 rounded-xl border border-[#d9e1da] bg-white/95 p-1 shadow-md backdrop-blur"
             >
               {(["2D", "3D", "Calor"] as MapView[]).map((view) => (
                 <button
                   key={view}
                   type="button"
                   onClick={() => setMapView(view)}
                   className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                     mapView === view ? "bg-[#173d2d] text-white" : "text-[#62766b]"
                   }`}
                 >
                   {view}
                 </button>
               ))}
             </div>

             <div
               data-tour="map-status"
               className="flex shrink-0 items-center gap-1 rounded-xl border border-[#d9e1da] bg-white/95 p-1 shadow-md backdrop-blur"
             >
               <button
                 type="button"
                 onClick={() => setMapMode("clusters")}
                 className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                   !isVulnMapActive && !isInmoMapActive && !isInfraMapActive
                     ? "bg-[#173d2d] text-white"
                     : "text-[#587066]"
                 }`}
               >
                 Prioridad
               </button>
               <button
                 type="button"
                 onClick={() => {
                   setActiveAxis("poblacional");
                   setMapMode("axis");
                 }}
                 className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                   isVulnMapActive ? "bg-[#ed795f] text-white" : "text-[#587066]"
                 }`}
               >
                 Vulnerabilidad
               </button>
               <button
                 type="button"
                 onClick={() => {
                   setActiveAxis("inmobiliario");
                   setMapMode("axis");
                 }}
                 className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                   isInmoMapActive ? "bg-[#d45d3b] text-white" : "text-[#587066]"
                 }`}
               >
                 Inmobiliario
               </button>
               <button
                 type="button"
                 onClick={() => {
                   setActiveAxis("infraestructura");
                   setMapMode("axis");
                 }}
                 className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                   isInfraMapActive ? "bg-[#2d7457] text-white" : "text-[#587066]"
                 }`}
               >
                 Infraestructura
               </button>
             </div>
           </div>

           <div className="fixed inset-x-3 bottom-3 z-20 space-y-2">
             <div
               data-tour="risk-legend"
               className="flex items-center gap-2 rounded-xl border border-[#d9e1da] bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur"
             >
               <span className="text-[10px] font-bold text-[#61756a]">Bajo</span>
               <div className="flex h-1.5 flex-1 overflow-hidden rounded-full">
                 {["#86bda0", "#efb65c", "#ed795f", "#8c1d2c"].map((c) => (
                   <span key={c} className="flex-1" style={{ backgroundColor: c }} />
                 ))}
               </div>
               <span className="text-[10px] font-bold text-[#8c1d2c]">Crítico</span>
             </div>

             <div className="grid grid-cols-2 gap-2">
               <button
                 type="button"
                 data-tour="mobile-axes-btn"
                 onClick={() => setMobileSheet(mobileSheet === "axes" ? "none" : "axes")}
                 className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-[#d9e1da] bg-white/95 px-3 text-xs font-bold text-[#173d2d] shadow-lg backdrop-blur"
               >
                 <Icon name="layers" size={15} />
                 <span>Ejes y Capas</span>
               </button>
               <button
                 type="button"
                 data-tour="mobile-diagnosis-btn"
                 onClick={() =>
                   setMobileSheet(mobileSheet === "diagnosis" ? "none" : "diagnosis")
                 }
                 className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#173d2d] px-3 text-xs font-bold text-white shadow-lg"
               >
                 <Icon name="chart" size={15} />
                 <span>{activeDiagnosis ? activeDiagnosis.title : "Panorama CDMX"}</span>
               </button>
             </div>
           </div>
         </>
       )}

          {/* PANEL DERECHO: ESCRITORIO LATERAL / MÓVIL BOTTOM SHEET */}
          {(!isMobile || mobileSheet === "diagnosis") && (
            <aside
              data-tour="diagnosis-panel"
              className={
                isMobile
                  ? "fixed inset-x-0 bottom-0 z-40 max-h-[78dvh] overflow-y-auto rounded-t-3xl border-t border-[#d9e1da] bg-[#f7f8f5] px-5 pb-7 pt-3 shadow-[0_-16px_48px_rgba(23,61,45,.22)]"
                  : `diagnosis-panel glass-panel ${diagnosisOpen ? "open" : ""}`
              }
            >
              {isMobile && (
                <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#cbd4cd]" />
              )}

              {!activeDiagnosis ? (
                <>
                  {/* VISTA DE BIENVENIDA: PANORAMA CDMX */}
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[8px] font-bold uppercase tracking-[.16em] text-[#ed795f]">
                        OBSERVA · Ciudad de México
                      </p>
                      <h2 className="mt-1 font-display text-xl text-[#17382a]">Panorama CDMX</h2>
                      <p className="mt-1 text-[9px] text-[#7d8b83]">
                        Resumen territorial en tiempo real · 16 alcaldías
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={closeDiagnosis}
                      className="grid h-7 w-7 place-items-center rounded-lg text-[#72827a] hover:bg-white"
                      aria-label="Cerrar panel"
                    >
                      <Icon name="close" size={14} />
                    </button>
                  </div>

                  {!geoData ? (
                    <div className="mt-5 rounded-xl border border-[#dfe5e0] bg-white/75 p-4 text-[10px] text-[#66776e]">
                      Cargando datos territoriales de la Ciudad de México...
                    </div>
                  ) : (
                    <>
                      <div className="mt-4 rounded-xl bg-[#173d2d] p-4 text-white">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[8px] font-bold uppercase tracking-[.12em] text-white/55">
                            Zonas de prioridad crítica
                          </p>
                          <span className="rounded-full bg-[#8c1d2c] px-2 py-1 text-[7px] font-bold uppercase text-white">
                            Riesgo Crítico · Zona Cero
                          </span>
                        </div>
                        <div className="mt-3 flex items-end gap-2">
                          <p className="font-display text-4xl">
                            {cdmxStats.criticalCount.toLocaleString("es-MX")}
                          </p>
                          <p className="mb-1 text-[9px] text-white/60">
                            de {cdmxStats.analyzableCount.toLocaleString("es-MX")} zonas analizables
                          </p>
                        </div>
                        <p className="mt-2.5 text-[9px] leading-4 text-white/75">
                          Áreas habitacionales con mayor presión comercial y envejecimiento frente a
                          su oferta local de cuidados.
                        </p>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <div className="rounded-xl border border-[#dfe5e0] bg-white/70 p-3">
                          <p className="text-[8px] leading-3 text-[#829087]">AGEBs analizables</p>
                          <p className="mt-2 font-display text-2xl text-[#17382a]">
                            {cdmxStats.analyzableCount.toLocaleString("es-MX")}
                          </p>
                          <p className="mt-1 text-[7px] text-[#66776e]">
                            Zonas con uso habitacional evaluable
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#dfe5e0] bg-white/70 p-3">
                          <p className="text-[8px] leading-3 text-[#829087]">
                            Promedio CDMX (60+)
                          </p>
                          <p className="mt-2 font-display text-2xl text-[#2e6e52]">
                            {cdmxStats.avgPct60}%
                          </p>
                          <p className="mt-1 text-[7px] text-[#66776e]">
                            {cdmxStats.totalPob60.toLocaleString("es-MX")} personas mayores
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 rounded-xl border border-[#dfe5e0] bg-white/75 p-3.5">
                        <div className="flex items-start gap-2.5">
                          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#e8efe9] text-[#2d7457]">
                            <Icon name="target" size={14} />
                          </span>
                          <div>
                            <p className="text-[9px] font-bold text-[#17382a]">
                              Toca cualquier zona del mapa para inspeccionarla
                            </p>
                            <p className="mt-1 text-[8px] leading-4 text-[#66776e]">
                              Verás su nivel de riesgo, población mayor de 60 años y el balance
                              entre comercios de presión y centros de cuidado.
                            </p>
                          </div>
                        </div>
                      </div>

                      {cdmxStats.topRiskFeature && (
                        <button
                          type="button"
                          onClick={() =>
                            setAgebSeleccionado(cdmxStats.topRiskFeature.properties)
                          }
                          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#ed795f] px-4 py-3 text-[10px] font-bold text-white shadow-[0_8px_20px_rgba(237,121,95,.25)] transition hover:bg-[#db6b54]"
                        >
                          <span>Explorar la zona de mayor riesgo</span>
                          <Icon name="arrow" size={14} />
                        </button>
                      )}
                    </>
                  )}
                </>
              ) : activeDiagnosis.isNonResidential ? (
                <>
                  {/* ZONA NO HABITACIONAL */}
                  <div className="flex items-start justify-between">
                    <div>
                      <button
                        type="button"
                        onClick={() => setAgebSeleccionado(null)}
                        className="mb-1.5 text-[8px] font-bold uppercase tracking-[.12em] text-[#2d7457] hover:underline"
                      >
                        ← Panorama CDMX
                      </button>
                      <p className="text-[8px] font-bold uppercase tracking-[.16em] text-[#7d8b83]">
                        Zona excluida del análisis
                      </p>
                      <h2 className="mt-1 font-display text-xl text-[#17382a]">
                        {activeDiagnosis.title}
                      </h2>
                      <p className="mt-1 text-[9px] text-[#7d8b83]">{activeDiagnosis.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={closeDiagnosis}
                      className="grid h-7 w-7 place-items-center rounded-lg text-[#72827a] hover:bg-white"
                      aria-label="Cerrar diagnóstico"
                    >
                      <Icon name="close" size={14} />
                    </button>
                  </div>

                  <div className="mt-5 rounded-xl border border-[#d5ded6] bg-white/80 p-4">
                    <span className="inline-block rounded-full bg-[#e4e9e5] px-2.5 py-1 text-[7px] font-bold uppercase tracking-wider text-[#5a6c63]">
                      Sin uso habitacional / N/A
                    </span>
                    <h3 className="mt-3 font-display text-base leading-snug text-[#17382a]">
                      Zona sin uso habitacional / No aplica para análisis de cuidados
                    </h3>
                    <p className="mt-2 text-[9px] leading-4 text-[#66776e]">
                      Esta área corresponde a equipamiento urbano, parques, campus, infraestructura
                      o polígonos por debajo del umbral habitacional de privacidad, por lo que no
                      recibe puntajes de riesgo.
                    </p>
                  </div>

                  <div className="mt-3 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => setAgebSeleccionado(null)}
                      className="w-full rounded-xl border border-[#d5ded6] bg-white/80 px-4 py-2.5 text-[10px] font-bold text-[#17382a] transition hover:bg-white"
                    >
                      Volver a Panorama CDMX
                    </button>
                    {cdmxStats.topRiskFeature && (
                      <button
                        type="button"
                        onClick={() =>
                          setAgebSeleccionado(cdmxStats.topRiskFeature.properties)
                        }
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ed795f] px-4 py-2.5 text-[10px] font-bold text-white transition hover:bg-[#db6b54]"
                      >
                        <span>Explorar la zona de mayor riesgo</span>
                        <Icon name="arrow" size={14} />
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  {/* DIAGNÓSTICO DE AGEB ANALIZABLE */}
                  <div className="flex items-start justify-between">
                    <div>
                      <button
                        type="button"
                        onClick={() => setAgebSeleccionado(null)}
                        className="mb-1.5 text-[8px] font-bold uppercase tracking-[.12em] text-[#2d7457] hover:underline"
                      >
                        ← Panorama CDMX
                      </button>
                      <p className="text-[8px] font-bold uppercase tracking-[.16em] text-[#ed795f]">
                        {isVulnMapActive
                          ? "Eje 01 · Vulnerabilidad de Cuidado"
                          : isInmoMapActive
                            ? "Eje 02 · Eje Inmobiliario (La Amenaza)"
                            : isInfraMapActive
                              ? "Eje 03 · Infraestructura (El Escudo)"
                              : "Diagnóstico territorial · Nivel de Riesgo"}
                      </p>
                      <h2 className="mt-1 font-display text-xl text-[#17382a]">
                        {activeDiagnosis.title}
                      </h2>
                      <p className="mt-1 text-[9px] text-[#7d8b83]">{activeDiagnosis.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={closeDiagnosis}
                      className="grid h-7 w-7 place-items-center rounded-lg text-[#72827a] hover:bg-white"
                      aria-label="Cerrar diagnóstico"
                    >
                      <Icon name="close" size={14} />
                    </button>
                  </div>

                  {isVulnMapActive && activeVulnDetail ? (
                    <>
                      <div className="mt-4 rounded-xl bg-[#173d2d] p-4 text-white">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[8px] font-bold uppercase tracking-[.12em] text-white/55">
                            Índice de Fragilidad Activo
                          </p>
                          <span
                            className={`rounded-full px-2 py-1 text-[7px] font-bold uppercase ${activeVulnDetail.severity.badge}`}
                          >
                            {activeVulnDetail.severity.label}
                          </span>
                        </div>
                        <div className="mt-3 flex items-end justify-between">
                          <div className="flex items-end gap-2">
                            <p className="font-display text-4xl">{activeVulnDetail.score}</p>
                            <p className="mb-1 text-[9px] text-white/45">/ 100</p>
                          </div>
                          <p className="mb-1 text-[8px] text-white/60">
                            {activeVulnKeys.length} de 3 sub-ejes activos
                          </p>
                        </div>
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-[#ed795f] transition-all duration-300"
                            style={{ width: `${activeVulnDetail.score}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-3 space-y-2">
                        {activeVulnDetail.subAxes.map((sub) => (
                          <div
                            key={sub.key}
                            className={`rounded-xl border p-3 transition ${
                              sub.active
                                ? "border-[#dfe5e0] bg-white/80"
                                : "border-dashed border-[#d8dfd9] bg-white/35 opacity-55"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-[9px] font-bold text-[#17382a]">{sub.title}</p>
                              {sub.active ? (
                                <span className="rounded-full bg-[#fff0ec] px-2 py-0.5 text-[8px] font-bold text-[#b74f42]">
                                  {sub.score}/100
                                </span>
                              ) : (
                                <span className="rounded-full bg-[#e6ece8] px-2 py-0.5 text-[7px] font-bold uppercase text-[#73837b]">
                                  Apagado
                                </span>
                              )}
                            </div>

                            {sub.active && (
                              <>
                                <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#e4e9e5]">
                                  <div
                                    className="h-full rounded-full bg-[#ed795f] transition-all duration-300"
                                    style={{ width: `${sub.score}%` }}
                                  />
                                </div>
                                <p className="mt-2 text-[8px] font-semibold text-[#2e6e52]">
                                  {sub.metric}
                                </p>
                                <p className="mt-1 text-[8px] leading-[1.45] text-[#66776e]">
                                  {sub.explanation}
                                </p>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  ) : isInmoMapActive && activeInmoDetail ? (
                    <>
                      <div className="mt-4 rounded-xl bg-[#173d2d] p-4 text-white">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[8px] font-bold uppercase tracking-[.12em] text-white/55">
                            Índice de Presión Inmobiliaria
                          </p>
                          <span
                            className={`rounded-full px-2 py-1 text-[7px] font-bold uppercase ${activeInmoDetail.pressureLevel.badge}`}
                          >
                            {activeInmoDetail.pressureLevel.label}
                          </span>
                        </div>
                        <div className="mt-3 flex items-end justify-between">
                          <div className="flex items-end gap-2">
                            <p className="font-display text-4xl">{activeInmoDetail.score}</p>
                            <p className="mb-1 text-[9px] text-white/45">/ 100</p>
                          </div>
                          <p className="mb-1 text-[8px] text-white/60">
                            {activeInmoKeys.length} de 3 sub-ejes activos
                          </p>
                        </div>
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-[#d45d3b] transition-all duration-300"
                            style={{ width: `${activeInmoDetail.score}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-3 space-y-2">
                        {activeInmoDetail.subAxes.map((sub) => (
                          <div
                            key={sub.key}
                            className={`rounded-xl border p-3 transition ${
                              sub.active
                                ? "border-[#dfe5e0] bg-white/80"
                                : "border-dashed border-[#d8dfd9] bg-white/35 opacity-55"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <p className="text-[9px] font-bold text-[#17382a]">{sub.title}</p>
                                <p className="text-[7px] text-[#839088]">{sub.source}</p>
                              </div>
                              {sub.active ? (
                                <span className="rounded-full bg-[#fdf1ea] px-2 py-0.5 text-[8px] font-bold text-[#8f3119]">
                                  {sub.score}/100
                                </span>
                              ) : (
                                <span className="rounded-full bg-[#e6ece8] px-2 py-0.5 text-[7px] font-bold uppercase text-[#73837b]">
                                  Apagado
                                </span>
                              )}
                            </div>

                            {sub.active && (
                              <>
                                <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#e4e9e5]">
                                  <div
                                    className="h-full rounded-full bg-[#d45d3b] transition-all duration-300"
                                    style={{ width: `${sub.score}%` }}
                                  />
                                </div>
                                <p className="mt-2 text-[8px] font-semibold text-[#8f3119]">
                                  {sub.metric}
                                </p>
                                <p className="mt-1 text-[8px] leading-[1.45] text-[#66776e]">
                                  {sub.explanation}
                                </p>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  ) : isInfraMapActive && activeInfraDetail ? (
                    <>
                      <div className="mt-4 rounded-xl bg-[#173d2d] p-4 text-white">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[8px] font-bold uppercase tracking-[.12em] text-white/55">
                            Índice de Escudo Territorial
                          </p>
                          <span
                            className={`rounded-full px-2 py-1 text-[7px] font-bold uppercase ${activeInfraDetail.shieldLevel.badge}`}
                          >
                            {activeInfraDetail.shieldLevel.label}
                          </span>
                        </div>
                        <div className="mt-3 flex items-end justify-between">
                          <div className="flex items-end gap-2">
                            <p className="font-display text-4xl">{activeInfraDetail.score}</p>
                            <p className="mb-1 text-[9px] text-white/45">/ 100</p>
                          </div>
                          <p className="mb-1 text-[8px] text-white/60">
                            {activeInfraKeys.length} de 4 sub-ejes activos
                          </p>
                        </div>
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-[#58a77f] transition-all duration-300"
                            style={{ width: `${activeInfraDetail.score}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-3 space-y-2">
                        {activeInfraDetail.subAxes.map((sub) => (
                          <div
                            key={sub.key}
                            className={`rounded-xl border p-3 transition ${
                              sub.active
                                ? "border-[#dfe5e0] bg-white/80"
                                : "border-dashed border-[#d8dfd9] bg-white/35 opacity-55"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <p className="text-[9px] font-bold text-[#17382a]">{sub.title}</p>
                                <p className="text-[7px] text-[#839088]">{sub.radius}</p>
                              </div>
                              {sub.active ? (
                                <span className="rounded-full bg-[#e9f5ee] px-2 py-0.5 text-[8px] font-bold text-[#2d7457]">
                                  {sub.score}/100
                                </span>
                              ) : (
                                <span className="rounded-full bg-[#e6ece8] px-2 py-0.5 text-[7px] font-bold uppercase text-[#73837b]">
                                  Apagado
                                </span>
                              )}
                            </div>

                            {sub.active && (
                              <>
                                <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#e4e9e5]">
                                  <div
                                    className="h-full rounded-full bg-[#3f8464] transition-all duration-300"
                                    style={{ width: `${sub.score}%` }}
                                  />
                                </div>
                                <p className="mt-2 text-[8px] font-semibold text-[#2e6e52]">
                                  {sub.metric}
                                </p>
                                <p className="mt-1 text-[8px] leading-[1.45] text-[#66776e]">
                                  {sub.explanation}
                                </p>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="mt-4 rounded-xl bg-[#173d2d] p-4 text-white">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[8px] font-bold uppercase tracking-[.12em] text-white/50">
                            Índice de Presión de Cuidados
                          </p>
                          <span
                            title="Clasificación territorial mediante modelo estadístico K-Means"
                            className={`rounded-full px-2 py-1 text-[7px] font-bold uppercase ${activeDiagnosis.badgeClass}`}
                          >
                            {activeDiagnosis.clusterLabel}
                          </span>
                        </div>
                        <div className="mt-3 flex items-end gap-2">
                          <p className="font-display text-4xl">{activeDiagnosis.pressure}</p>
                          <p className="mb-1 text-[9px] text-white/45">/ 100</p>
                        </div>
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-[#ed795f] transition-all duration-300"
                            style={{ width: `${activeDiagnosis.pressure}%` }}
                          />
                        </div>
                        <p className="mt-3 text-[9px] leading-4 text-white/80">
                          {activeDiagnosis.riskSummary}
                        </p>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <div className="rounded-xl border border-[#dfe5e0] bg-white/65 p-3">
                          <p className="text-[8px] font-semibold leading-3 text-[#62766b]">
                            Presión vs. Cuidados
                          </p>
                          <p className="mt-2 font-display text-2xl text-[#b74f42]">
                            {activeDiagnosis.esPresion}
                            <span className="text-sm text-[#2e6e52]">
                              {" "}
                              / {activeDiagnosis.esCuidado}
                            </span>
                          </p>
                          <p className="mt-1 text-[7px] leading-3 text-[#5c6e64]">
                            {activeDiagnosis.esPresion} comercios de presión /{" "}
                            {activeDiagnosis.esCuidado} centros de cuidado
                          </p>
                          <p className="mt-1.5 text-[7px] font-bold text-[#b74f42]">
                            Vivienda deshabitada: {activeDiagnosis.deshab}%
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#dfe5e0] bg-white/65 p-3">
                          <p className="text-[8px] font-semibold leading-3 text-[#62766b]">
                            Población mayor (60+)
                          </p>
                          <p className="mt-2 font-display text-2xl text-[#2e6e52]">
                            {activeDiagnosis.older}%
                          </p>
                          <p className="mt-1 text-[7px] leading-3 text-[#5c6e64]">
                            {activeDiagnosis.pob60.toLocaleString("es-MX")} personas mayores
                          </p>
                          <p className="mt-1.5 text-[7px] font-bold text-[#2e6e52]">
                            Personas con discapacidad: {activeDiagnosis.discap}%
                          </p>
                        </div>
                      </div>
                    </>
                  )}

                  <div className="mt-3 rounded-xl border border-[#dfe5e0] bg-white/65 p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[9px] font-bold text-[#30493e]">Comparativa territorial</p>
                      <p className="text-[7px] text-[#839088]">Población mayor (60+)</p>
                    </div>
                    <div className="mt-4 space-y-3">
                      {[
                        {
                          label: activeDiagnosis.title,
                          value: activeDiagnosis.older,
                          color: "#ed795f",
                        },
                        { label: "Promedio CDMX", value: activeDiagnosis.cdmx, color: "#729381" },
                      ].map((item) => (
                        <div key={item.label}>
                          <div className="mb-1.5 flex justify-between text-[8px]">
                            <span className="font-semibold text-[#5b7065]">{item.label}</span>
                            <b>{item.value}%</b>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#e4e9e5]">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${Math.min(100, item.value * 3.5)}%`,
                                backgroundColor: item.color,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {isMobile && (
                <button
                  type="button"
                  onClick={exportReport}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#d9e1da] bg-white py-2.5 text-xs font-bold text-[#173d2d]"
                >
                  <Icon name={exported ? "check" : "download"} size={14} />
                  <span>{exported ? "Reporte descargado" : "Descargar reporte"}</span>
                </button>
              )}

              <p className="mt-4 border-t border-[#dce3dd] pt-3 text-[7px] leading-4 text-[#849189]">
                Fuentes: INEGI (Censo 2020 y DENUE 2026). Clasificación territorial mediante modelo
                estadístico K-Means.
              </p>
            </aside>
          )}
        </>
      )}

      <ObservatoryTour
       isOpen={tourOpen && workspaceView === "map"}
       onClose={handleCloseTour}
       diagnosisOpen={diagnosisOpen}
       onOpenDiagnosis={() => setDiagnosisOpen(true)}
       isMobile={isMobile}
     />

      

    </main>
  );
}

const INITIAL_VIEW_STATE = {
  longitude: -99.1332,
  latitude: 19.4326,
  zoom: 11,
  pitch: 45, // Se conecta perfecto con tu botón "3D" de arriba
  bearing: 0
};

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [view, setView] = useState<"landing" | "observatory">("landing");
  const [previewTab, setPreviewTab] = useState<"mapa" | "dashboard">("mapa");
  const [previewImgError, setPreviewImgError] = useState<Record<"mapa" | "dashboard", boolean>>({
    mapa: false,
    dashboard: false,
  });

  const activePreview =
    previewTab === "mapa"
      ? {
          src: "/preview-mapa.png",
          fileName: "public/preview-mapa.png",
          alt: "Vista previa del mapa territorial interactivo de OBSERVA en CDMX",
          caption: "2,368 AGEBs habitacionales · Vistas 2D, 3D y Calor · 4 ejes de intervención",
        }
      : {
          src: "/preview-dashboard.png",
          fileName: "public/preview-dashboard.png",
          alt: "Vista previa del dashboard multidimensional de OBSERVA por alcaldía",
          caption: "4 dimensiones estadísticas por alcaldía · 10 fuentes oficiales",
        };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const openObservatory = () => {
    setMenuOpen(false);
    setView("observatory");
    window.scrollTo(0, 0);
  };

  if (view === "observatory") {
    return <Observatory onBack={() => setView("landing")} />;
  }

  return (
    <div className="min-h-screen bg-[#f7f8f5] text-[#14271f]">
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "border-b border-[#dce3dc] bg-[#f7f8f5]/95 shadow-[0_3px_20px_rgba(26,47,37,.06)] backdrop-blur" : "bg-transparent"}`}
      >
        <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 lg:px-8">
          <a
            href="#inicio"
            className="flex items-center gap-3"
            onClick={closeMenu}
            aria-label="OBSERVA, inicio"
          >
            <LogoMark className="h-11 w-11 shrink-0 shadow-sm" />
            <span>
              <span className="block font-display text-[21px] font-semibold leading-none tracking-[-.02em]">
                OBSERVA
              </span>
              <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[.22em] text-[#668073]">
                Economía del Cuidado · CDMX
              </span>
            </span>
          </a>

          <nav
            className="hidden items-center gap-8 text-[13px] font-semibold text-[#40574c] lg:flex"
            aria-label="Navegación principal"
          >
            <a className="nav-link" href="#proposito">
              Propósito
            </a>
            <a className="nav-link" href="#componentes">
              Componentes
            </a>
            <a className="nav-link" href="#ejes">
              Ejes de intervención
            </a>
            <a className="nav-link" href="#alcance">
              Alcance y privacidad
            </a>
          </nav>

          <button
            type="button"
            onClick={openObservatory}
            className="hidden items-center gap-2 rounded-full bg-[#163d2d] px-5 py-3 text-[12px] font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#20533f] lg:flex"
          >
            Ir al observatorio <Icon name="arrow" size={16} />
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="grid h-11 w-11 place-items-center rounded-full border border-[#d5ded6] lg:hidden"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
        {menuOpen && (
          <div className="border-t border-[#dce3dc] bg-[#f7f8f5] px-5 py-6 shadow-lg lg:hidden">
            <nav className="flex flex-col gap-5 font-semibold">
              <a href="#proposito" onClick={closeMenu}>
                Propósito
              </a>
              <a href="#componentes" onClick={closeMenu}>
                Componentes
              </a>
              <a href="#ejes" onClick={closeMenu}>
                Ejes de intervención
              </a>
              <a href="#alcance" onClick={closeMenu}>
                Alcance y privacidad
              </a>
              <a
                href="#observatorio"
                onClick={(event) => {
                  event.preventDefault();
                  openObservatory();
                }}
                className="mt-2 flex items-center justify-center gap-2 rounded-full bg-[#163d2d] px-5 py-3.5 text-white"
              >
                Ir al observatorio <Icon name="arrow" size={17} />
              </a>
            </nav>
          </div>
        )}
      </header>

      <main>
        <section id="inicio" className="relative overflow-hidden pb-20 pt-32 lg:pb-28 lg:pt-44">
          <div className="hero-grid absolute inset-0 opacity-70" />
          <div className="absolute -right-32 top-24 h-[440px] w-[440px] rounded-full bg-[#c9e2d5]/50 blur-[100px]" />
          <div className="relative mx-auto grid max-w-[1240px] items-center gap-16 px-5 lg:grid-cols-[.9fr_1.1fr] lg:px-8">
            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#cad8cd] bg-white/65 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[.16em] text-[#315d49]">
                <span className="h-2 w-2 rounded-full bg-[#ed795f] shadow-[0_0_0_4px_rgba(237,121,95,.15)]" />
                Observatorio ciudadano y académico · CDMX
              </div>
              <h1 className="font-display text-[44px] font-medium leading-[1.04] tracking-[-.045em] text-[#132d23] sm:text-[58px] lg:text-[68px]">
                Datos para cuidar el <span className="italic text-[#2d7457]">arraigo.</span>
              </h1>
              <p className="mt-7 max-w-[560px] text-[17px] leading-8 text-[#5b6d64]">
                OBSERVA analiza el envejecimiento de la población mayor de 60 años, la presión
                comercial e inmobiliaria y la desigualdad en infraestructura de cuidados en las 16
                alcaldías de la Ciudad de México, dando sustento técnico a la propuesta{" "}
                <strong className="font-semibold text-[#163d2d]">Arraigo Mayor</strong>.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#observatorio"
                  onClick={(event) => {
                    event.preventDefault();
                    openObservatory();
                  }}
                  className="group flex items-center justify-center gap-3 rounded-full bg-[#163d2d] px-6 py-4 text-[13px] font-bold text-white shadow-[0_10px_30px_rgba(22,61,45,.16)] transition hover:-translate-y-0.5 hover:bg-[#20533f]"
                >
                  Abrir el observatorio{" "}
                  <Icon name="arrow" size={18} className="transition group-hover:translate-x-1" />
                </a>
                <a
                  href="#proposito"
                  className="flex items-center justify-center gap-3 rounded-full border border-[#ccd8ce] bg-white/70 px-6 py-4 text-[13px] font-bold text-[#254437] transition hover:bg-white"
                >
                  Conoce el diagnóstico <Icon name="chevron" size={16} />
                </a>
              </div>
              <div className="mt-10 flex items-center gap-4 border-t border-[#dce3dc] pt-6 text-xs text-[#617268]">
                <span className="flex -space-x-2">
                  {[
                    { bg: "bg-[#ed795f]", label: "60+" },
                    { bg: "bg-[#efb65c] text-[#3e2e14]", label: "16" },
                    { bg: "bg-[#2d7457]", label: "10" },
                  ].map((item, i) => (
                    <span
                      key={i}
                      className={`grid h-8 w-8 place-items-center rounded-full border-2 border-[#f7f8f5] ${item.bg} text-[9px] font-bold text-white`}
                    >
                      {item.label}
                    </span>
                  ))}
                </span>
                <span>
                  <strong className="text-[#264337]">Datos abiertos y auditables</strong>
                  <br />
                  Agregación territorial AGEB bajo disociación estadística (k ≥ 10)
                </span>
              </div>
            </div>

            <div className="mx-auto w-full max-w-[660px]">
              <div className="dashboard-card overflow-hidden rounded-[24px] border border-[#d9e1da] bg-[#f7f8f5] p-2.5 shadow-[0_24px_60px_rgba(22,61,45,.14)] sm:p-3">
                <div className="overflow-hidden rounded-[18px] border border-[#dfe5e0] bg-white">
                  {/* Barra superior estilo ventana de aplicación */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5ebe6] bg-[#f7f8f5] px-3.5 py-2.5 sm:px-4">
                    <div
                      className="inline-flex rounded-xl border border-[#d9e1da] bg-white p-1"
                      role="tablist"
                      aria-label="Vistas de la plataforma OBSERVA"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={previewTab === "mapa"}
                        onClick={() => setPreviewTab("mapa")}
                        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                          previewTab === "mapa"
                            ? "bg-[#163d2d] text-white shadow-sm"
                            : "text-[#587066] hover:bg-[#eef3ef]"
                        }`}
                      >
                        <Icon name="layers" size={13} />
                        <span>Mapa Territorial</span>
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={previewTab === "dashboard"}
                        onClick={() => setPreviewTab("dashboard")}
                        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                          previewTab === "dashboard"
                            ? "bg-[#ed795f] text-white shadow-sm"
                            : "text-[#587066] hover:bg-[#eef3ef]"
                        }`}
                      >
                        <Icon name="chart" size={13} />
                        <span>Dashboard</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={openObservatory}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-[#163d2d] transition hover:bg-[#e8efe9]"
                    >
                      <span>Abrir completo →</span>
                    </button>
                  </div>

                  {/* Área visual principal 16:10 */}
                  <div className="p-3 sm:p-4">
                    <button
                      type="button"
                      onClick={openObservatory}
                      className="group relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#dfe5e0] bg-[#f7f8f5] text-left focus:outline-none focus:ring-2 focus:ring-[#163d2d]/30"
                      aria-label="Abrir plataforma interactiva de OBSERVA"
                    >
                      {previewImgError[previewTab] ? (
                        <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
                          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#e8efe9] text-[#163d2d]">
                            <Icon name={previewTab === "mapa" ? "layers" : "chart"} size={20} />
                          </span>
                          <p className="mt-3 text-xs font-bold text-[#163d2d]">
                            Captura de vista previa no encontrada
                          </p>
                          <p className="mt-1 text-[11px] text-[#66776e]">
                            Guarda la imagen en{" "}
                            <code className="rounded bg-[#eef1ec] px-1.5 py-0.5 font-mono text-[10px] text-[#163d2d]">
                              {activePreview.fileName}
                            </code>
                          </p>
                        </div>
                      ) : (
                        <img
                          key={activePreview.src}
                          src={activePreview.src}
                          alt={activePreview.alt}
                          onError={() =>
                            setPreviewImgError((prev) => ({ ...prev, [previewTab]: true }))
                          }
                          className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.015]"
                        />
                      )}

                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#163d2d]/90 px-3.5 py-1.5 text-[11px] font-bold text-white shadow-md backdrop-blur-sm transition group-hover:bg-[#ed795f]">
                        <span>Explorar en vivo</span>
                        <Icon name="arrow" size={13} />
                      </span>
                    </button>

                    <p className="mt-2.5 text-[11px] font-medium text-[#5d7066]">
                      {activePreview.caption}
                    </p>
                  </div>

                  {/* Franja inferior integrada con 4 mini-indicadores + badge de fuentes */}
                  <div className="border-t border-[#e5ebe6] bg-[#f7f8f5] px-3.5 py-3 sm:px-4">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {[
                        { value: "2,368", label: "AGEBs analizables", accent: "text-[#163d2d]" },
                        { value: "122", label: "Zonas Críticas", accent: "text-[#ed795f]" },
                        { value: "16", label: "Alcaldías", accent: "text-[#163d2d]" },
                        { value: "10", label: "Fuentes oficiales", accent: "text-[#2d7457]" },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          className="rounded-xl border border-[#e3e9e4] bg-white px-2.5 py-2"
                        >
                          <p className={`font-display text-lg font-semibold leading-none ${stat.accent}`}>
                            {stat.value}
                          </p>
                          <p className="mt-1 text-[10px] font-semibold leading-tight text-[#66776e]">
                            {stat.label}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                      <span className="font-medium text-[#66776e]">
                        Cobertura verificada · Ciudad de México
                      </span>
                      <span className="inline-flex items-center rounded-full bg-[#efb65c]/35 px-2.5 py-0.5 font-bold tracking-wide text-[#3e2e14]">
                        CPV 2020 · DENUE 2026
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="proposito" className="bg-[#163d2d] py-24 text-white lg:py-32">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="grid gap-16 lg:grid-cols-[.9fr_1.1fr]">
              <div>
                <p className="eyebrow text-[#efb65c]">Propósito y objetivos</p>
                <h2 className="mt-5 max-w-[520px] font-display text-4xl font-medium leading-tight tracking-[-.03em] sm:text-5xl">
                  Evidencia territorial para sostener{" "}
                  <span className="italic text-[#a9d1bd]">la vida comunitaria.</span>
                </h2>
                <p className="mt-7 max-w-[510px] text-[16px] leading-8 text-white/70">
                  El envejecimiento acelerado de la Ciudad de México coincide con una intensa
                  presión comercial y una oferta desigual de servicios de cuidado. OBSERVA cruza
                  datos censales, económicos y territoriales para detectar dónde las personas
                  mayores enfrentan mayor riesgo de desplazamiento y respaldar soluciones de
                  permanencia como Arraigo Mayor.
                </p>
                <div className="mt-10 grid grid-cols-2 gap-6 border-t border-white/15 pt-8">
                  <div>
                    <p className="font-display text-4xl text-[#efb65c]">10</p>
                    <p className="mt-2 text-xs leading-5 text-white/60">
                      Fuentes oficiales
                      <br />
                      integradas
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-4xl text-[#efb65c]">4</p>
                    <p className="mt-2 text-xs leading-5 text-white/60">
                      Ejes territoriales
                      <br />
                      de intervención
                    </p>
                  </div>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {objectives.map((item, i) => (
                  <div
                    key={item}
                    className="group min-h-[190px] rounded-2xl border border-white/12 bg-white/[.045] p-6 transition hover:-translate-y-1 hover:bg-white/[.08]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-[#285642] text-[#efb65c]">
                        <Icon
                          name={["layers", "target", "trend", "shield"][i] as IconName}
                          size={19}
                        />
                      </span>
                      <span className="font-display text-sm text-white/35">0{i + 1}</span>
                    </div>
                    <h3 className="mt-7 max-w-[240px] font-display text-[19px] leading-snug">
                      {item}
                    </h3>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="componentes" className="py-24 lg:py-32">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow text-[#2d7457]">Componentes de la plataforma</p>
              <h2 className="section-title mt-4">Tres herramientas para leer el territorio</h2>
              <p className="mt-5 text-[16px] leading-7 text-[#65766d]">
                Explora la cartografía por AGEB, compara indicadores por alcaldía y modela
                escenarios de política pública en un solo entorno interactivo.
              </p>
            </div>
            <div className="mt-14 grid gap-5 md:grid-cols-3">
              {platformComponents.map((card) => (
                <article
                  key={card.num}
                  onClick={openObservatory}
                  className="group relative flex cursor-pointer flex-col overflow-hidden rounded-[22px] border border-[#dfe5df] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-[#2d7457]/40 hover:shadow-[0_20px_45px_rgba(28,58,45,.09)]"
                >
                  <div className="flex items-start justify-between">
                    <span
                      className={`grid h-12 w-12 place-items-center rounded-2xl ${card.badgeClass}`}
                    >
                      <Icon name={card.icon} size={22} />
                    </span>
                    <span className="font-display text-4xl text-[#dce3dc]">{card.num}</span>
                  </div>
                  <h3 className="mt-8 font-display text-2xl font-semibold leading-snug text-[#163d2d]">
                    {card.title}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-6 text-[#687970]">{card.text}</p>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      openObservatory();
                    }}
                    className="mt-7 inline-flex items-center gap-2 text-xs font-bold text-[#2d7457]"
                  >
                    {card.link}{" "}
                    <Icon name="arrow" size={15} className="transition group-hover:translate-x-1" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="ejes" className="border-y border-[#e0e5df] bg-[#eef1ec] py-24 lg:py-32">
          <div className="mx-auto max-w-[1240px] px-5 lg:px-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="eyebrow text-[#2d7457]">Los 4 ejes de intervención</p>
                <h2 className="section-title mt-4 max-w-xl">
                  De la fragilidad territorial al incentivo público
                </h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-[#687970]">
                Cuatro dimensiones conectadas para diagnosticar vulnerabilidad de cuidado, presión
                urbana, cobertura de infraestructura y retención habitacional.
              </p>
            </div>
            <div className="mt-14 grid gap-px overflow-hidden rounded-[22px] border border-[#d9e0da] bg-[#d9e0da] sm:grid-cols-2">
              {areas.map((area) => (
                <a
                  key={area.title}
                  href="#observatorio"
                  onClick={(event) => {
                    event.preventDefault();
                    openObservatory();
                  }}
                  className="area-card group bg-[#f8f9f6] p-8 transition hover:bg-white"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className={`area-icon ${area.color}`}>
                      <Icon name={area.icon} size={22} />
                    </span>
                    <span className="rounded-full border border-[#d9e1da] bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[.12em] text-[#4d6358]">
                      {area.tag}
                    </span>
                  </div>
                  <h3 className="mt-7 flex items-center justify-between font-display text-2xl font-semibold text-[#163d2d]">
                    {area.title}
                    <Icon
                      name="chevron"
                      size={18}
                      className="text-[#9ba8a0] transition group-hover:translate-x-1 group-hover:text-[#2d7457]"
                    />
                  </h3>
                  <p className="mt-3 max-w-[440px] text-sm leading-6 text-[#687970]">{area.text}</p>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section id="alcance" className="py-24 lg:py-28">
          <div className="mx-auto grid max-w-[1240px] gap-14 px-5 lg:grid-cols-[.85fr_1.15fr] lg:px-8">
            <div>
              <p className="eyebrow text-[#2d7457]">Alcance, metodología y privacidad</p>
              <h2 className="section-title mt-4">Transparencia y resguardo desde el diseño</h2>
              <p className="mt-5 max-w-xl text-[16px] leading-7 text-[#687970]">
                OBSERVA separa con claridad el diagnóstico ciudadano con datos abiertos del diseño
                normativo de Arraigo Mayor, garantizando anonimato estadístico y fuentes oficiales
                auditables.
              </p>
            </div>
            <div className="space-y-4">
              {scopeBlocks.map((block) => (
                <div
                  key={block.num}
                  className="grid grid-cols-[44px_1fr] gap-4 rounded-2xl border border-[#e1e6e0] bg-white p-6"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[#edf4ef] font-display text-sm font-semibold text-[#2d7457]">
                    {block.num}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#163d2d]">
                      {block.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#687970]">{block.text}</p>
                    {block.sources && (
                      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Fuentes oficiales">
                        {block.sources.map((source) => (
                          <li
                            key={source}
                            className="rounded-full border border-[#d9e1da] bg-[#f7f8f5] px-3 py-1 text-[11px] font-semibold text-[#2d4a3d]"
                          >
                            {source}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="observatorio" className="px-5 pb-24 lg:px-8 lg:pb-32">
          <div className="relative mx-auto max-w-[1240px] overflow-hidden rounded-[30px] bg-[#ed795f] px-6 py-16 text-center text-[#30201c] sm:px-12 lg:py-20">
            <div className="cta-pattern absolute inset-0 opacity-25" />
            <div className="relative mx-auto max-w-2xl">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-white/25">
                <Icon name="layers" size={23} />
              </span>
              <h2 className="mt-6 font-display text-4xl font-medium leading-tight tracking-[-.03em] sm:text-5xl">
                Explora el territorio. Simula el arraigo.
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-[15px] leading-7 text-[#4c2b24]">
                Inspecciona las 2,368 AGEBs habitacionales de la Ciudad de México, compara las 16
                alcaldías en el tablero multidimensional y prueba escenarios de estímulo predial de
                Arraigo Mayor.
              </p>
              <a
                href="#inicio"
                onClick={(event) => {
                  event.preventDefault();
                  openObservatory();
                }}
                className="group mt-8 inline-flex items-center gap-3 rounded-full bg-[#163d2d] px-7 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#214f3c]"
              >
                Abrir el observatorio{" "}
                <Icon name="arrow" size={18} className="transition group-hover:translate-x-1" />
              </a>
              <p className="mt-4 text-[10px] font-semibold uppercase tracking-[.16em] text-[#5e362d]">
                Acceso libre · Datos abiertos CDMX · Sin registro
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#102d22] text-white">
        <div className="mx-auto max-w-[1240px] px-5 py-14 lg:px-8">
          <div className="flex flex-col justify-between gap-10 border-b border-white/10 pb-12 md:flex-row">
            <div>
              <a href="#inicio" className="flex items-center gap-3">
                <LogoMark className="h-11 w-11 shrink-0" />
                <span className="font-display text-xl font-semibold">OBSERVA</span>
              </a>
              <p className="mt-5 max-w-sm text-sm leading-6 text-white/55">
                Observatorio ciudadano y académico sobre envejecimiento 60+, presión comercial e
                inmobiliaria e infraestructura de cuidados en las 16 alcaldías de la Ciudad de
                México.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-10 text-sm sm:grid-cols-3 sm:gap-16">
              <div>
                <p className="mb-4 text-[10px] font-bold uppercase tracking-wider text-[#efb65c]">
                  Plataforma
                </p>
                <div className="space-y-3 text-white/60">
                  <button
                    type="button"
                    onClick={openObservatory}
                    className="block text-left hover:text-white"
                  >
                    Mapa AGEB
                  </button>
                  <button
                    type="button"
                    onClick={openObservatory}
                    className="block text-left hover:text-white"
                  >
                    Dashboard CDMX
                  </button>
                  <button
                    type="button"
                    onClick={openObservatory}
                    className="block text-left hover:text-white"
                  >
                    Simulador Arraigo Mayor
                  </button>
                </div>
              </div>
              <div>
                <p className="mb-4 text-[10px] font-bold uppercase tracking-wider text-[#efb65c]">
                  Conoce
                </p>
                <div className="space-y-3 text-white/60">
                  <a className="block hover:text-white" href="#proposito">
                    Propósito y objetivos
                  </a>
                  <a className="block hover:text-white" href="#componentes">
                    Componentes
                  </a>
                  <a className="block hover:text-white" href="#ejes">
                    Los 4 ejes
                  </a>
                </div>
              </div>
              <div>
                <p className="mb-4 text-[10px] font-bold uppercase tracking-wider text-[#efb65c]">
                  Transparencia
                </p>
                <div className="space-y-3 text-white/60">
                  <a className="block hover:text-white" href="#alcance">
                    Alcance cívico
                  </a>
                  <a className="block hover:text-white" href="#alcance">
                    Privacidad (k ≥ 10)
                  </a>
                  <a className="block hover:text-white" href="#alcance">
                    10 fuentes oficiales
                  </a>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-3 pt-7 text-[11px] text-white/40 sm:flex-row">
            <p>© 2026 OBSERVA · Observatorio de Datos para la Economía del Cuidado (CDMX)</p>
            <p>Datos abiertos · Privacidad desde el diseño · CPV 2020 · DENUE 2026</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
