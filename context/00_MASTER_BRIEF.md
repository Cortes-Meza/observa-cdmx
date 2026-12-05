# 00 · MASTER BRIEF — PROYECTO OBSERVA & ARRAIGO MAYOR

> **Regla para la IA:** Este documento es la Fuente Única de Verdad del proyecto. No modifiques definiciones, alcances jurídicos, métricas verificadas ni restricciones salvo indicación explícita del usuario.

## 1. Identidad del Proyecto
* **Nombre de la plataforma:** **OBSERVA** (*Economía del Cuidado · Ciudad de México*).
* **Naturaleza de OBSERVA:** Observatorio de datos urbanos de carácter académico y cívico que integra información censal, económica y territorial para diagnosticar el riesgo de desplazamiento de personas mayores (60+ años) frente a la presión inmobiliaria y la desigualdad en la oferta de cuidados en la CDMX.
* **Propuesta de Innovación Social:** **Arraigo Mayor**. Política pública diseñada a partir de la evidencia de OBSERVA que propone estímulos fiscales en el impuesto predial (escenarios del $10\%$ al $70\%$) para propietarios que mantengan rentas asequibles a personas mayores, permitiéndoles conservar su vivienda y su red comunitaria de cuidados (generando ahorro público frente a la institucionalización en asilos).

## 2. Distinción Jurídica Fundamental (No confundir)
* **Alcance desarrollado (OBSERVA):** Equipo académico que procesa exclusivamente **datos abiertos y agregados de acceso público** (INEGI, DENUE, Datos Abiertos CDMX). No opera un padrón de beneficiarios ni almacena datos personales identificables.
* **Alcance diseñado (Arraigo Mayor):** Propuesta arquitectónica y normativa estructurada bajo privacidad desde el diseño para que, si el Estado la adopta, el **Sujeto Obligado** correspondiente actúe como **Responsable** del padrón de beneficiarios. Actualmente **no aplica la figura de Encargado**.

## 3. Cifras y Componentes Ancla
* **Cobertura espacial y cifras verificadas:** 2,432 AGEBs cartografiadas en las 16 alcaldías de la CDMX, de las cuales **2,368 son AGEBs habitacionales analizables** (excluyendo zonas sin uso habitacional o con $P_{60+} < 10$), con **122 zonas en Riesgo Crítico · Zona Cero**, **1,478,573 personas mayores de 60 años (16.2%)** y **10 fuentes oficiales integradas**.
* **Modelo analítico:** Segmentación no supervisada **K-Means** con 4 niveles de riesgo:
  * **Clúster 3:** Zona Cero (prioridad crítica).
  * **Clúster 4:** Riesgo Alto.
  * **Clúster 2:** Riesgo Moderado.
  * **Clúster 1:** Riesgo Bajo.

* **Cuatro Ejes de Intervención:**
  1. **Eje 01 · Vulnerabilidad de Cuidado (Fragilidad):** Línea base población 60+, hogares unipersonales, dependencia/discapacidad y carencia de seguridad social.
  2. **Eje 02 · Eje Inmobiliario (La Amenaza):** Presión comercial (DENUE 2026), vivienda deshabitada por AGEB (CPV 2020) y desbalance territorial (presión comercial frente a cuidados).
  3. **Eje 03 · Eje de Infraestructura (El Escudo):** Hospitales y clínicas, centros de salud, comedores comunitarios y centros DIF.
  4. **Eje 04 · Simulador Arraigo Mayor (El Incentivo):** Escenario fiscal de descuento predial vs. personas protegidas y ahorro estimado.

## 4. Identidad Visual Oficial
* **Verde Bosque (Primario / Confianza):** `#173d2d` / `#163d2d`
* **Coral Terracota (Alerta / Zona Cero / Acento):** `#ed795f`
* **Ámbar Cálido (Riesgo Alto / Destacados):** `#efb65c`
* **Verde Esmeralda y Salvia (Escudo / Progreso):** `#2d7457` y `#58a77f`
* **Fondo Crema Editorial:** `#f7f8f5`
* **Tono:** Editorial, cívico, humano, riguroso y basado en evidencia.

## 5. Restricciones Estrictas (Prohibido mencionar o incluir)
* **NO incluir la variable Airbnb / alojamiento temporal:** Fue descartada formalmente del alcance metodológico y legal del proyecto.
* **NO usar Mapbox:** Los mapas base operan con servidores de teselas abiertos (ArcGIS/Esri y OpenStreetMap) sin API keys ni marcas de agua.
* **NO tratar el servidor FastAPI como "Encargado"** ni atribuir a OBSERVA la calidad de autoridad gubernamental.
* **NO mostrar domicilios ni datos personales individuales de adultos mayores:** Toda visualización poblacional permanece disociada a nivel AGEB ($k \ge 10$). Solo el equipamiento público de cuidados puede ubicarse puntualmente.
* **NO incluir series ficticias de "encarecimiento de rentas (2020–2025)" ni "levantamiento de mercado 2025":** Todo indicador del mapa debe provenir exclusivamente de INEGI (CPV 2020 y DENUE 2026).
* **NO mencionar ni implementar SIBILA IA ni asistentes de IA generativa:** La plataforma ofrece diagnóstico territorial determinista y simulación paramétrica.

## Glosario de Interfaz (UX Copy · Público No Técnico)
- **Guía de primera visita (Onboarding):** Explicar conceptos geográficos como *AGEB* en lenguaje ciudadano ("bloques de pocas manzanas definidos por el INEGI"), sin jerga estadística innecesaria ni menciones a *Clústeres*.
- En la interfaz de usuario (Mapa, Dashboard y presentaciones ejecutivas) **NO mostrar** términos técnicos como "Clústeres", "Clúster 1/2/3/4" ni "K-Means" en botones, KPIs o títulos principales.
- Vocabulario oficial aprobado para la vista territorial:
  - **Botón corto en barra del mapa:** `Prioridad`
  - **Títulos de sección / gráficas:** `Prioridad Territorial` o `Distribución Territorial por Nivel de Riesgo`
  - **Etiquetas de los 4 niveles:**
    - `Cluster === 3` → `Riesgo Crítico · Zona Cero`
    - `Cluster === 4` → `Riesgo Alto`
    - `Cluster === 2` → `Riesgo Moderado`
    - `Cluster === 1` → `Riesgo Bajo`
- La referencia técnica (*"Clasificación generada mediante modelo estadístico K-Means"*) se reserva exclusivamente para notas metodológicas discretas al pie, tooltips informativos (`ⓘ`) o documentación académica.
- **Categoría excluida (enmascarado Frontend con esNoHabitacional):** `Sin uso habitacional / N/A` (equipamiento urbano, parques, aeropuertos, campus universitarios o AGEBs por debajo del umbral de anonimato habitacional $P_{60+} < 10$ / $POBTOT < 50$). Se muestra en gris neutro en el mapa y no computa como zona de riesgo.