from fastapi import APIRouter, HTTPException, Query
from app.services.geo_service import obtener_mapa_base
from app.services import dashboard_service

router = APIRouter()


@router.get("/mapa", summary="Obtener el mapa espacial (GeoJSON completo)")
def get_mapa():
    return obtener_mapa_base()


# --- EJES DE INTERVENCIÓN ---

@router.get("/ejes/poblacional", tags=["Ejes de Intervención"])
def get_eje_poblacional():
    """Devuelve métricas de Demanda: Adultos mayores y discapacidad por AGEB."""
    mapa = obtener_mapa_base()
    # Aquí en el futuro filtraremos solo las columnas demográficas
    return {"mensaje": "Endpoint listo para el Eje Poblacional (Demanda)"}


@router.get("/ejes/inmobiliario", tags=["Ejes de Intervención"])
def get_eje_inmobiliario():
    """Devuelve métricas de Amenaza: Presión comercial, encarecimiento de rentas y vivienda deshabitada."""
    mapa = obtener_mapa_base()
    return {"mensaje": "Endpoint listo para el Eje Inmobiliario (Amenaza)"}


@router.get("/ejes/infraestructura", tags=["Ejes de Intervención"])
def get_eje_infraestructura():
    """Devuelve métricas de Oferta: Hospitales, clínicas, centros de salud, comedores y centros DIF."""
    mapa = obtener_mapa_base()
    return {"mensaje": "Endpoint listo para el Eje de Infraestructura (Escudo)"}


@router.get("/ejes/economico", tags=["Ejes de Intervención"])
def get_eje_economico():
    """Devuelve datos macroeconómicos para el simulador de Arraigo Mayor."""
    return {"mensaje": "Endpoint listo para el Eje Económico (Arraigo Mayor)"}


# --- ANALÍTICA MULTIDIMENSIONAL (DASHBOARD) ---

@router.get(
    "/dashboard/demografia",
    tags=["Dashboard"],
    summary="Proyecciones CONAPO 1990–2040 y totales CPV 2020",
)
def dashboard_demografia(
    cve_mun: str | None = Query(
        default=None,
        description="Clave de alcaldía ('002' a '017') o vacío para toda la CDMX",
    ),
):
    try:
        return dashboard_service.get_demografia(cve_mun)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.get(
    "/dashboard/cuidados",
    tags=["Dashboard"],
    summary="Demanda y uso del tiempo de cuidados (ENADID 2023 y ENUT 2024 · CDMX)",
)
def dashboard_cuidados():
    """Indicadores calculados a nivel entidad CDMX usando factores de expansión."""
    try:
        return dashboard_service.get_cuidados()
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.get(
    "/dashboard/economia",
    tags=["Dashboard"],
    summary="ENOE (CDMX) y pobreza multidimensional CONEVAL 2010–2020 por alcaldía",
)
def dashboard_economia(
    cve_mun: str | None = Query(
        default=None,
        description="Filtra CONEVAL por alcaldía ('002' a '017'); ENOE permanece a nivel entidad CDMX",
    ),
):
    try:
        return dashboard_service.get_economia(cve_mun)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.get(
    "/dashboard/infraestructura",
    tags=["Dashboard"],
    summary="Escudo de cuidados por alcaldía (DENUE, CLUES, PILARES e Infraestructura Social)",
)
def dashboard_infraestructura(
    cve_mun: str | None = Query(
        default=None,
        description="Clave de alcaldía ('002' a '017') o vacío para toda la CDMX",
    ),
):
    try:
        return dashboard_service.get_infraestructura(cve_mun)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))


@router.get(
    "/dashboard/resumen",
    tags=["Dashboard"],
    summary="Consolida las 4 dimensiones del Dashboard en una sola respuesta",
)
def dashboard_resumen(
    cve_mun: str | None = Query(
        default=None,
        description="Clave de alcaldía ('002' a '017') o vacío para toda la CDMX",
    ),
):
    try:
        return dashboard_service.get_resumen_dashboard(cve_mun)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except FileNotFoundError as e:
        raise HTTPException(status_code=503, detail=str(e))