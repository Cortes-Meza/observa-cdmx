# 01 · TECH SPEC — ARQUITECTURA Y ESTADO DEL CÓDIGO

> **Uso:** Adjuntar junto con `00_MASTER_BRIEF.md` y el archivo específico de código a editar en chats de Backend o Frontend.

## 1. Rutas y Arranque Local
* **Raíz del proyecto:** `/home/bbadd13/Observatorio de datos para la economia del cuidado /` *(conserva un espacio al final del nombre)*.
* **GeoJSON maestro:** `data/processed/observatorio_final.geojson`.
* **Arranque Backend (desde `backend/`):**
  `source venv/bin/activate && uvicorn app.main:app --reload --host 127.0.0.1 --port 8000`
* **Arranque Frontend (desde `frontend/`):** `npm run dev` (puerto `5173`).

## 2. Backend (Python · FastAPI)
* **Stack:** FastAPI, GeoPandas, Pandas, PyArrow, OpenPyXL, Uvicorn (`backend/venv`).
* **`app/main.py`:** Configura `CORSMiddleware` abierto (`*`), expone `GET /api/health` y monta el router principal en `/api/v1/observatorio`.
* **`app/services/geo_service.py`:** Carga `observatorio_final.geojson` una sola vez en caché en memoria (`_mapa_cache`).
* **`app/services/dashboard_service.py`:** Carga una sola vez los 4 `.json` ligeros de `data/processed/` en caché en memoria (`_dashboard_cache`) y valida claves `cve_mun` (`002`–`017` o `ALL`).

### Rutas Activas en `app/api/v1/router.py` (prefijo `/api/v1/observatorio`)
* **Mapa y Ejes AGEB:**
  * `GET /mapa` → Sirve el GeoJSON completo de las 2,432 AGEBs.
  * `GET /ejes/poblacional` → Agregados demográficos (filtrable por `cve_mun`).
  * `GET /ejes/inmobiliario` → Agregados de vivienda deshabitada y presión comercial.
  * `GET /ejes/infraestructura` → Agregados de equipamiento de cuidados y ratio presión/cuidado.
  * `GET /ejes/economico` → Simulación de *Arraigo Mayor* por `cvegeo` y `descuento_predial`.
* **Dashboard Multidimensional:**
  * `GET /dashboard/demografia` (`?cve_mun=` opcional) → Proyecciones CONAPO 1990–2040 y totales CPV 2020.
  * `GET /dashboard/cuidados` → ENADID 2023 y ENUT 2024 estrictamente a nivel entidad CDMX (con factores de expansión).
  * `GET /dashboard/economia` (`?cve_mun=` opcional) → ENOE (entidad CDMX) + CONEVAL 2010–2020 (estatal y filtrado por alcaldía).
  * `GET /dashboard/infraestructura` (`?cve_mun=` opcional) → DENUE 2026 (filtrado y desglosado), CLUES 2025, PILARES e Infraestructura Social por alcaldía.
  * `GET /dashboard/resumen` (`?cve_mun=` opcional) → Consolida las 4 dimensiones en una sola respuesta ligera para el tablero.

### Contrato Real de Propiedades por AGEB (`features[i].properties`)
```json
{
  "CVEGEO": "0901000011716",
  "CVE_ENT": "09",
  "CVE_MUN": "010",
  "CVE_LOC": "0001",
  "CVE_AGEB": "1716",
  "CVEGEO_OFICIAL": "0901000011716",
  "POBTOT": 7042,
  "P_60YMAS": 925.0,
  "P_60YMAS_F": 516.0,
  "P_60YMAS_M": 401.0,
  "PCON_DISC": 474.0,
  "PCON_LIMI": 892.0,
  "VIVTOT": 1897,
  "VIVPAR_HAB": 1832.0,
  "PCT_60YMAS": 13.135472877023574,
  "PCT_DISCAP": 6.731042317523431,
  "PCT_VIV_DESHAB": 3.4264628360569325,
  "es_cuidado": 8.0,
  "es_presion": 12.0,
  "Cluster": 1
}
```

## 3. Frontend (React · TypeScript · Vite · Tailwind CSS v3)
* **Librerías clave:** `@deck.gl/react`, `@deck.gl/layers` (`GeoJsonLayer`, `BitmapLayer`), `@deck.gl/geo-layers` (`TileLayer`), `@deck.gl/aggregation-layers` (`HeatmapLayer`), `axios`, `recharts`.
* **Archivos principales:**
  * `src/App.tsx`: Contiene `App()` (Landing Page) y `Observatory()` (mapa interactivo, ejes y panel de diagnóstico).
  * `src/components/AnalyticsDashboard.tsx`: Tablero multidimensional con `recharts` conectado a los endpoints `/dashboard/*` y a `geoData`.
  * `src/components/ObservatoryTour.tsx`: Recorrido guiado interactivo de primera visita (7 pasos con reflector *spotlight*, persistencia en `localStorage` bajo `observa_tour_seen_v1` y botón de reinicio `?` en el encabezado).
  * `public/preview-mapa.png` y `public/preview-dashboard.png`: Capturas reales de la plataforma usadas en la vitrina interactiva del Hero de la Landing Page (sin gráficos SVG simulados).

### Funcionalidades y Reglas Activas en `Observatory()`
* **Selector de Workspace (`workspaceView`):** Alterna limpiamente entre `"map"` y `"dashboard"`, ocultando controles del mapa y `<DeckGL>` al entrar al tablero.
* **Mapa Base sin API Keys (`baseMap`):** Modos `croquis`, `calles`, `satelital` y `oscuro` (con capa de etiquetas `cdmx-labels-${baseMap}`), toggle `showPolygons` y slider `polygonOpacity`.
* **Modos de Visualización (`mapView` y `mapMode`):** Vistas `2D`, `3D` y `Calor` (`HeatmapLayer`). Píldora superior (`map-status`) con lenguaje orientado a decisiones: `Prioridad`, `Vulnerabilidad`, `Inmobiliario` e `Infraestructura`.
* **Traducción de etiquetas `Cluster` (Glosario UX):** La llave en GeoJSON/API permanece intacta como `Cluster` (enteros `1, 2, 3, 4`). En React se traduce exclusivamente a texto amigable (`3` → *Riesgo Crítico · Zona Cero*, `4` → *Riesgo Alto*, `2` → *Riesgo Moderado*, `1` → *Riesgo Bajo*), reservando "K-Means" solo para notas metodológicas o tooltips.
* **Enmascarado Frontend de Zonas No Habitacionales (`esNoHabitacional`):** Resuelto directamente en React sin modificar el GeoJSON ni re-entrenar K-Means. Cualquier AGEB con `POBTOT < 50 || P_60YMAS < 10` o incluida en el set manual `AGEBS_EXCLUIDOS` (ej. AICM, Bosque de Chapultepec, CU) se pinta en gris neutro (`[213, 218, 214, 130]`), recibe elevación `0` en 3D, se excluye del `HeatmapLayer` y muestra *"Zona sin uso habitacional / N/A"* en tooltip/panel.
* **Ejes Visuales Implementados:**
  * **Eje 01 (Vulnerabilidad de Cuidado):** Coropleta dinámica, leyenda adaptativa y panel contextual con sus 3 sub-ejes (`PCT_DISCAP`/`PCON_LIMI` reales y proxies preparados para `PCT_UNIPERSONAL` y `PCT_SINDER`).
  * **Eje 02 (Inmobiliario · La Amenaza):** Coropleta cálida/terracota (`calcInmoScore`), botón en `map-status`, leyenda y panel contextual con sus 3 controles reales: `presionComercial` (`es_presion`), `viviendaDeshabitada` (`PCT_VIV_DESHAB`) y `desbalanceTerritorial` (`es_presion / (es_cuidado + 1)`). Sin Airbnb ni rentas 2020–2025.
  * **Eje 03 (Infraestructura · El Escudo):** Coropleta de cobertura y panel contextual con sus 4 sub-ejes basados en `es_cuidado`.
* **Panel Derecho (Sin SIBILA IA):** Estado inicial **"Panorama CDMX"** calculado dinámicamente desde `geoData` (sin `zoneData` hardcodeado); al seleccionar una AGEB (`agebSeleccionado`), resalta su borde, muestra métricas reales en lenguaje no técnico, comparativa 60+ contra el promedio CDMX calculado en vivo, manejo limpio de zonas `esNoHabitacional` y reporte descargable. Fuentes mostradas: INEGI (Censo 2020 y DENUE 2026).
* **Guía interactiva de primera visita (`ObservatoryTour`):** Se ejecuta automáticamente solo la primera vez que el usuario entra a la vista del mapa (`workspaceView === "map"`), usando atributos `data-tour` en `App.tsx` sin librerías externas; incluye botón `?` en el header para relanzarla manualmente en demostraciones.
* **Landing Page alineada (`App()`):** Reescrita al 100% con el contenido real de OBSERVA y Arraigo Mayor (cifras verificadas, 3 componentes, 4 ejes, sección de alcance/privacidad y vitrina interactiva en el Hero con `/preview-mapa.png` y `/preview-dashboard.png`, sin SVG simulados).


## 4. Pipeline ETL (`backend/scripts/`) e Inventario de Datos
* **Scripts modulares:** `utils.py`, `01_etl_demografia.py`, `02_etl_cuidados.py`, `03_etl_economia.py`, `04_etl_infraestructura.py` y `run_all_etl.py`.
* **Reglas de formato:** Leer `.parquet` (`pyarrow`), `.csv` (`pandas`), `.xlsx` (`openpyxl`) y capas espaciales (`geopandas` en `EPSG:4326`). Prohibido leer archivos crudos en tiempo de ejecución desde FastAPI o enviar microdatos sin agregar al frontend.
* **Salidas ligeras en `data/processed/`:**
  * `dashboard_demografia.json`: Serie CDMX 1990–2040, hitos por alcaldía y totales CPV 2020 (`conapo_proyecciones_cdmx.parquet`, `cpv2020_cdmx.parquet`).
  * `dashboard_cuidados.json`: Indicadores entidad CDMX con factores de expansión (`FAC_HOG` en `enadid_demanda_cdmx.parquet` con `P3_6_1..P3_6_8` en `3,4` discapacidad y `2` limitación; `fac_per` en `enut_proveedores_cdmx.parquet`).
  * `dashboard_economia.json`: ENOE entidad CDMX (`fac_tri` en `enoe_proveedores_remunerados_cdmx.parquet`) + CONEVAL 2010–2020 estatal y por alcaldía (`Concentrado_indicadores_de_pobreza_2020.xlsx`, encabezados filas 4–5, datos fila 8, `Clave de entidad == "09"`).
  * `dashboard_infraestructura.json`: Agregados por alcaldía desde `denue_oferta_cdmx.parquet` (excluyendo `"Otro / Excluir"` y desglosando `tipo_cuidado`), `clues_salud_cdmx.parquet`, `pilares_cdmx.parquet` e `infraestructura_social_cdmx.parquet`.

## 5. Backlog Técnico Pendiente (Priorizado)
1. **Modularización de `src/App.tsx`:** Extraer `Icons`, `LandingPage`, `AxisPanel`, `DiagnosisPanel` y catálogos a archivos separados para reducir el consumo de contexto.
2. **Buscador territorial real:** Conectar el buscador del header a las 16 alcaldías y claves `CVEGEO` reales con desplazamiento de cámara (*fly-to*).
3. **Fase posterior (pausado):** Pines puntuales (`ScatterplotLayer`) con radios de cobertura desde DENUE y desglose por colonias en el Dashboard.