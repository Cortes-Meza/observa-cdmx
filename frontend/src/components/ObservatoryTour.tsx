import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

export const TOUR_STORAGE_KEY = "observa_tour_seen_v1";

export interface ObservatoryTourProps {
  isOpen: boolean;
  onClose: () => void;
  diagnosisOpen: boolean;
  onOpenDiagnosis: () => void;
  isMobile?: boolean;
}

interface TourStep {
  id: string;
  tag: string;
  title: string;
  description: string;
  note?: string;
  target: string;
  mobileTarget?: string;
  mobileTitle?: string;
  mobileDescription?: string;
  mobileNote?: string;
  desktopOnly?: boolean;
  padding?: number;
  radius?: number;
  ensureDiagnosisOpen?: boolean;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
  radius: number;
}

interface CardPosition {
  top: number;
  left: number;
  width: number;
  centered: boolean;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: "welcome-ageb",
    tag: "Bienvenida · Lectura del mapa",
    title: "¿Qué son los AGEB y la vista de Prioridad?",
    description:
      "Cada polígono del mapa es un AGEB: un grupo de manzanas definido por el INEGI para medir y comparar la ciudad. La vista de Prioridad ubica dónde urge más intervenir según el nivel de riesgo de desplazamiento de personas mayores (de Riesgo Bajo hasta Riesgo Crítico · Zona Cero).",
    mobileDescription:
      "Cada polígono del mapa es un AGEB del INEGI. Los colores muestran el nivel de riesgo de desplazamiento de personas mayores: de Riesgo Bajo (verde) hasta Riesgo Crítico · Zona Cero (guinda).",
    note: "Las zonas en gris neutro corresponden a espacios sin uso habitacional —como parques, campus o aeropuertos— excluidos del análisis.",
    target: "risk-legend",
    padding: 8,
    radius: 14,
  },
  {
    id: "map-status",
    tag: "Capas temáticas",
    title: "Selector de ejes en el mapa",
    description:
      "Desde esta barra superior puedes alternar en un clic entre las 4 miradas principales del Observatorio: Prioridad (nivel general de riesgo), Vulnerabilidad (fragilidad de cuidado), Inmobiliario (presión urbana) e Infraestructura (equipamiento de cuidados).",
    mobileDescription:
      "Desliza esta barra superior para cambiar entre las 4 miradas del Observatorio: Prioridad, Vulnerabilidad, Inmobiliario e Infraestructura.",
    target: "map-status",
    padding: 6,
    radius: 14,
  },
  {
    id: "axis-panel",
    tag: "Control fino en vivo",
    title: "Configuración de ejes y sub-ejes",
    mobileTitle: "Ejes, mapa base y Simulador",
    description:
      "En el panel izquierdo puedes desplegar cada eje para encender o apagar sub-ejes específicos y ver cómo cambia el mapa en tiempo real. Al final del panel encontrarás también el Simulador Arraigo Mayor, para probar escenarios de descuento predial y estimar personas protegidas.",
    mobileDescription:
      "Toca «Ejes y Capas» para encender o apagar sub-ejes en tiempo real, usar el Simulador Arraigo Mayor (descuento predial 10%–70%) o cambiar el mapa base y la opacidad de los polígonos.",
    target: "axis-panel",
    mobileTarget: "mobile-axes-btn",
    padding: 8,
    radius: 18,
  },
  {
    id: "diagnosis-panel",
    tag: "Detalle territorial",
    title: "Panel de diagnóstico territorial",
    mobileTitle: "Panorama CDMX y ficha por zona",
    description:
      "Este panel inicia en Panorama CDMX con el resumen de toda la ciudad. Al hacer clic en cualquier AGEB del mapa, se actualiza automáticamente con el diagnóstico detallado de esa zona, su proporción de población 60+ y la comparativa frente al promedio capitalino.",
    mobileDescription:
      "Toca «Panorama CDMX» para ver el resumen de la ciudad o toca cualquier polígono directamente en el mapa para abrir su ficha detallada, población 60+ y descarga de reporte.",
    target: "diagnosis-panel",
    mobileTarget: "mobile-diagnosis-btn",
    padding: 8,
    radius: 18,
    ensureDiagnosisOpen: true,
  },
  {
    id: "basemap-bar",
    tag: "Cartografía adaptable",
    title: "Personalización del mapa base",
    description:
      "Usa la barra inferior para cambiar el fondo cartográfico entre Croquis, Calles y Colonias, Satelital y Oscuro. También puedes encender o apagar los polígonos y ajustar la opacidad de los AGEB para leer mejor las calles debajo.",
    target: "basemap-bar",
    desktopOnly: true,
    padding: 8,
    radius: 18,
  },
  {
    id: "view-controls",
    tag: "Perspectiva visual",
    title: "Perspectiva visual y descarga",
    mobileTitle: "Vistas 2D, 3D y Calor",
    description:
      "Alterna entre vista 2D (lectura plana), 3D (altura proporcional a la intensidad del indicador) y Calor (mapa térmico de concentración). Con Exportar reporte puedes descargar la ficha territorial del Panorama CDMX o del AGEB que estés consultando.",
    mobileDescription:
      "Alterna entre vista 2D (plana), 3D (altura proporcional al indicador) y Calor (mapa térmico de concentración).",
    target: "view-controls",
    padding: 6,
    radius: 14,
  },
  {
    id: "workspace-switch",
    tag: "Análisis por alcaldía",
    title: "Tablero estadístico por alcaldía",
    description:
      "Cambia entre Mapa y Dashboard cuando quieras consultar gráficas multidimensionales y comparar las 16 alcaldías en detalle.",
    note: "Puedes volver a abrir esta guía en cualquier momento desde el botón ? en la esquina superior derecha.",
    target: "workspace-switch",
    padding: 6,
    radius: 14,
  },
];

const MAX_CARD_WIDTH = 368;

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

function persistTourSeen() {
  try {
    window.localStorage.setItem(TOUR_STORAGE_KEY, "1");
  } catch {
    // Entornos sin acceso a localStorage
  }
}

function findVisibleTarget(targetName: string, vw: number, vh: number): HTMLElement | null {
  const candidates = document.querySelectorAll<HTMLElement>(`[data-tour="${targetName}"]`);
  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    const isVisible =
      rect.width > 4 &&
      rect.height > 4 &&
      rect.bottom > 0 &&
      rect.right > 0 &&
      rect.top < vh &&
      rect.left < vw;
    if (isVisible) return el;
  }
  return null;
}

export default function ObservatoryTour({
  isOpen,
  onClose,
  diagnosisOpen,
  onOpenDiagnosis,
  isMobile = false,
}: ObservatoryTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [spot, setSpot] = useState<SpotlightRect | null>(null);
  const [cardPos, setCardPos] = useState<CardPosition>({
    top: 120,
    left: 16,
    width: MAX_CARD_WIDTH,
    centered: true,
  });

  const cardRef = useRef<HTMLDivElement | null>(null);

  const visibleSteps = useMemo(
    () => (isMobile ? TOUR_STEPS.filter((step) => !step.desktopOnly) : TOUR_STEPS),
    [isMobile],
  );

  const totalSteps = visibleSteps.length;
  const safeIndex = Math.min(stepIndex, Math.max(0, totalSteps - 1));
  const currentStep = visibleSteps[safeIndex] ?? visibleSteps[0];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === totalSteps - 1;

  const activeTarget = isMobile && currentStep.mobileTarget ? currentStep.mobileTarget : currentStep.target;
  const activeTitle = isMobile && currentStep.mobileTitle ? currentStep.mobileTitle : currentStep.title;
  const activeDescription =
    isMobile && currentStep.mobileDescription ? currentStep.mobileDescription : currentStep.description;
  const activeNote = isMobile && currentStep.mobileNote ? currentStep.mobileNote : currentStep.note;

  // Reiniciar al paso 1 cada vez que se abre el recorrido
  useEffect(() => {
    if (isOpen) {
      setStepIndex(0);
    }
  }, [isOpen]);

  // En escritorio, asegurar que el panel derecho esté abierto antes de medirlo
  useEffect(() => {
    if (!isOpen || isMobile) return;
    if (currentStep.ensureDiagnosisOpen && !diagnosisOpen) {
      onOpenDiagnosis();
    }
  }, [isOpen, isMobile, currentStep.ensureDiagnosisOpen, diagnosisOpen, onOpenDiagnosis]);

  const computeLayout = useCallback(() => {
    if (!isOpen) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const compact = isMobile || vw < 1024;
    const viewportMargin = compact ? 12 : 16;
    const cardGap = compact ? 12 : 16;
    const cardWidth = Math.min(MAX_CARD_WIDTH, vw - viewportMargin * 2);
    const cardHeight = cardRef.current?.offsetHeight || 250;

    const targetEl = findVisibleTarget(activeTarget, vw, vh);

    let nextSpot: SpotlightRect | null = null;
    if (targetEl) {
      const rect = targetEl.getBoundingClientRect();
      const pad = currentStep.padding ?? 8;
      const left = clamp(rect.left - pad, 4, vw - 8);
      const top = clamp(rect.top - pad, 4, vh - 8);
      const right = clamp(rect.right + pad, left + 8, vw - 4);
      const bottom = clamp(rect.bottom + pad, top + 8, vh - 4);

      nextSpot = {
        top,
        left,
        width: right - left,
        height: bottom - top,
        radius: currentStep.radius ?? 14,
      };
    }

    setSpot(nextSpot);

    if (!nextSpot) {
      setCardPos({
        top: clamp((vh - cardHeight) / 2, viewportMargin, vh - cardHeight - viewportMargin),
        left: clamp((vw - cardWidth) / 2, viewportMargin, vw - cardWidth - viewportMargin),
        width: cardWidth,
        centered: true,
      });
      return;
    }

    const spotRight = nextSpot.left + nextSpot.width;
    const spotBottom = nextSpot.top + nextSpot.height;

    const spaces = {
      top: nextSpot.top - viewportMargin,
      bottom: vh - spotBottom - viewportMargin,
      left: nextSpot.left - viewportMargin,
      right: vw - spotRight - viewportMargin,
    };

    // En móvil siempre colocamos la tarjeta centrada horizontalmente arriba o abajo del foco
    if (compact) {
      const putBelow = spaces.bottom >= spaces.top;
      const rawTop = putBelow
        ? spotBottom + cardGap
        : nextSpot.top - cardHeight - cardGap;

      setCardPos({
        top: clamp(rawTop, viewportMargin, vh - cardHeight - viewportMargin),
        left: clamp((vw - cardWidth) / 2, viewportMargin, vw - cardWidth - viewportMargin),
        width: cardWidth,
        centered: false,
      });
      return;
    }

    const fits = {
      top: spaces.top >= cardHeight + cardGap,
      bottom: spaces.bottom >= cardHeight + cardGap,
      left: spaces.left >= cardWidth + cardGap,
      right: spaces.right >= cardWidth + cardGap,
    };

    type Side = "top" | "bottom" | "left" | "right";
    const isHorizontalBar = nextSpot.height < 110 && nextSpot.width >= 160;
    const candidateOrder: Side[] = isHorizontalBar
      ? ["bottom", "top", "right", "left"]
      : ["right", "left", "bottom", "top"];

    const fittingSides = candidateOrder.filter((side) => fits[side]);

    let chosenSide: Side;
    if (fittingSides.length > 0) {
      const preferredPool = isHorizontalBar
        ? fittingSides.filter((s) => s === "bottom" || s === "top")
        : fittingSides;
      const pool = preferredPool.length > 0 ? preferredPool : fittingSides;

      chosenSide = pool.reduce((best, side) => (spaces[side] > spaces[best] ? side : best));
    } else {
      chosenSide = candidateOrder.reduce((best, side) =>
        spaces[side] > spaces[best] ? side : best,
      );
    }

    let top = viewportMargin;
    let left = viewportMargin;

    if (chosenSide === "right") {
      left = spotRight + cardGap;
      top = nextSpot.top + (nextSpot.height - cardHeight) / 2;
    } else if (chosenSide === "left") {
      left = nextSpot.left - cardWidth - cardGap;
      top = nextSpot.top + (nextSpot.height - cardHeight) / 2;
    } else if (chosenSide === "bottom") {
      top = spotBottom + cardGap;
      left = nextSpot.left + (nextSpot.width - cardWidth) / 2;
    } else {
      top = nextSpot.top - cardHeight - cardGap;
      left = nextSpot.left + (nextSpot.width - cardWidth) / 2;
    }

    setCardPos({
      top: clamp(top, viewportMargin, vh - cardHeight - viewportMargin),
      left: clamp(left, viewportMargin, vw - cardWidth - viewportMargin),
      width: cardWidth,
      centered: false,
    });
  }, [isOpen, isMobile, activeTarget, currentStep.padding, currentStep.radius]);

  useLayoutEffect(() => {
    if (!isOpen) return;

    computeLayout();

    const rafId = window.requestAnimationFrame(computeLayout);
    const t1 = window.setTimeout(computeLayout, 180);
    const t2 = window.setTimeout(computeLayout, 380);

    const targetEl = findVisibleTarget(activeTarget, window.innerWidth, window.innerHeight);
    const onTransitionEnd = () => computeLayout();
    targetEl?.addEventListener("transitionend", onTransitionEnd);

    window.addEventListener("resize", computeLayout);
    window.addEventListener("scroll", computeLayout, true);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => computeLayout());
      if (targetEl) resizeObserver.observe(targetEl);
      if (cardRef.current) resizeObserver.observe(cardRef.current);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      targetEl?.removeEventListener("transitionend", onTransitionEnd);
      window.removeEventListener("resize", computeLayout);
      window.removeEventListener("scroll", computeLayout, true);
      resizeObserver?.disconnect();
    };
  }, [isOpen, safeIndex, diagnosisOpen, activeTarget, computeLayout]);

  const handleCompleteOrSkip = useCallback(() => {
    persistTourSeen();
    onClose();
  }, [onClose]);

  const handleNext = useCallback(() => {
    if (isLast) {
      handleCompleteOrSkip();
    } else {
      setStepIndex((prev) => Math.min(prev + 1, totalSteps - 1));
    }
  }, [isLast, totalSteps, handleCompleteOrSkip]);

  const handlePrev = useCallback(() => {
    setStepIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleCompleteOrSkip();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        handleNext();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handleCompleteOrSkip, handleNext, handlePrev]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="observa-tour-title"
      aria-describedby="observa-tour-desc"
    >
      {/* Capa bloqueadora de clics accidentales sobre Deck.gl */}
      <div
        className={`fixed inset-0 z-[60] transition-colors duration-300 ${
          spot ? "bg-transparent" : "bg-[rgba(16,45,34,0.58)]"
        }`}
        aria-hidden="true"
      />

      {/* Recuadro iluminado (spotlight) */}
      {spot && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-[61] transition-all duration-300 ease-out"
          style={{
            top: `${spot.top}px`,
            left: `${spot.left}px`,
            width: `${spot.width}px`,
            height: `${spot.height}px`,
            borderRadius: `${spot.radius}px`,
            boxShadow:
              "0 0 0 9999px rgba(16, 45, 34, 0.58), 0 0 0 2px #ed795f, 0 0 0 5px rgba(239, 182, 92, 0.42)",
          }}
        />
      )}

      {/* Tarjeta editorial flotante */}
      <div
        ref={cardRef}
        className="fixed z-[62] max-h-[calc(100dvh-24px)] overflow-y-auto rounded-2xl border border-[#d9e1da] bg-[#f7f8f5] p-4 text-[#173d2d] shadow-[0_24px_60px_rgba(16,45,34,0.32)] transition-all duration-300 ease-out sm:p-5"
        style={{
          top: `${cardPos.top}px`,
          left: `${cardPos.left}px`,
          width: `${cardPos.width}px`,
        }}
      >
        {/* Encabezado: progreso + cierre */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-[#173d2d] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-[#f7f8f5]">
              Paso {safeIndex + 1} de {totalSteps}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[.12em] text-[#ed795f]">
              {currentStep.tag}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCompleteOrSkip}
            aria-label="Cerrar guía"
            title="Cerrar guía (Esc)"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[#668073] transition hover:bg-[#e8efe9] hover:text-[#173d2d]"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        {/* Barra de progreso segmentada */}
        <div className="mt-3 flex gap-1" aria-hidden="true">
          {visibleSteps.map((step, idx) => (
            <span
              key={step.id}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                idx < safeIndex
                  ? "bg-[#2d7457]"
                  : idx === safeIndex
                    ? "bg-[#ed795f]"
                    : "bg-[#d9e1da]"
              }`}
            />
          ))}
        </div>

        {/* Contenido ciudadano */}
        <h2
          id="observa-tour-title"
          className="mt-3.5 font-display text-[18px] font-semibold leading-snug tracking-[-.01em] text-[#173d2d] sm:mt-4 sm:text-[19px]"
        >
          {activeTitle}
        </h2>

        <p
          id="observa-tour-desc"
          className="mt-2 text-[12px] leading-[1.58] text-[#3c5448] sm:text-[12.5px]"
        >
          {activeDescription}
        </p>

        {activeNote && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#dce4dd] bg-[#eef1ec] px-3 py-2 text-[11px] leading-[1.48] text-[#4c6358]">
            <span
              className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full border border-[#b9c2bc]"
              style={{
                backgroundColor: safeIndex === 0 ? "#d5dad6" : "#efb65c",
              }}
              aria-hidden="true"
            />
            <span>{activeNote}</span>
          </div>
        )}

        {/* Controles de navegación */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#dfe6df] pt-3.5">
          <button
            type="button"
            onClick={handleCompleteOrSkip}
            className="text-[11px] font-semibold text-[#668073] underline-offset-2 transition hover:text-[#173d2d] hover:underline"
          >
            Omitir guía
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={handlePrev}
                className="rounded-xl border border-[#cfd9d1] bg-white px-3 py-2 text-[11px] font-bold text-[#173d2d] transition hover:bg-[#eef1ec]"
              >
                Anterior
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              className={`rounded-xl px-3.5 py-2 text-[11px] font-bold text-white shadow-sm transition ${
                isLast
                  ? "bg-[#ed795f] hover:bg-[#db6b54]"
                  : "bg-[#173d2d] hover:bg-[#235440]"
              }`}
            >
              {isLast ? "Empezar a explorar" : "Siguiente"}
            </button>
          </div>
        </div>

        <p className="mt-2.5 hidden text-right text-[9px] text-[#7f9288] sm:block">
          Usa ← → para avanzar o Esc para cerrar
        </p>
      </div>
    </div>
  );
}