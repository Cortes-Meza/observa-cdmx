# 02 · ACADEMIC CANON — MARCO TEÓRICO, LEGAL Y PLANEACIÓN (UCAs)

> **Uso:** Adjuntar junto con `00_MASTER_BRIEF.md` (y la rúbrica específica si aplica) en chats de redacción documental, planeación, diagrama de Gantt y diagramas de actividad.

## 1. Marco Normativo y de Protección de Datos (Consolidado)
- **Leyes de protección de datos aplicables:**
  - **LFPDPPP (2025):** Referencia para particulares en caso de esquemas mixtos o interacción con propietarios arrendadores.
  - **LGPDPPSO (2025):** Marco rector para el Sujeto Obligado público que adoptaría y operaría el programa *Arraigo Mayor*.
- **Principios y controles ya validados en defensa académica:**
  - **Proporcionalidad y minimización de datos:** Artículos 12, 45 y 46 (recolección estrictamente indispensable para acreditar elegibilidad en *Arraigo Mayor*).
  - **Disociación estadística en OBSERVA:** Agregación espacial a nivel AGEB con umbral de anonimato $k \ge 10$ para impedir la reidentificación de personas mayores en situación de vulnerabilidad.
  - **Gobernanza y seguridad:** Control de acceso basado en roles (RBAC), segregación de funciones, Aviso de Privacidad integral/simplificado y borrado criptográfico irreversible al concluir la vigencia del tratamiento.
  - **Gobernanza algorítmica:** Explicabilidad del modelo K-Means y supervisión humana (human-in-the-loop) en la interpretación de resultados; el algoritmo orienta prioridades territoriales, nunca decide en automático la exclusión de derechos.
- **Marco normativo de política social y cuidados (verificar artículos exactos al redactar):**
  - Constitución Política de la Ciudad de México (derecho al cuidado y atención prioritaria a personas mayores).
  - Ley de los Derechos de las Personas Mayores en la Ciudad de México y normativa orgánica de SIBISO CDMX (`[VERIFICAR ARTÍCULOS EXACTOS]`).

## 2. Estructura Académica General del Proyecto
*(Actualizar cada sección mediante Sync-back conforme sea aprobada en las UCAs teóricas; no inventar textos marcados como pendientes).*

- **Título oficial del proyecto:** `[PENDIENTE DE CONFIRMAR EN CHAT UCA]`
- **Planteamiento del problema:**
  - *Eje central aprobado:* El envejecimiento acelerado de la Ciudad de México coincide territorialmente con procesos de encarecimiento habitacional, presión comercial y distribución desigual de infraestructura de cuidados, generando zonas críticas de riesgo de desplazamiento para personas mayores de 60 años y sobrecarga en sus redes de apoyo.
  - *Versión extensa redactada:* `[PENDIENTE DE CERRAR EN CHAT UCA]`
- **Objetivo general:** `[PENDIENTE DE CERRAR EN CHAT UCA]`
- **Objetivos específicos:** `[PENDIENTE DE CERRAR EN CHAT UCA]`
- **Justificación y relevancia social:** `[PENDIENTE DE CERRAR EN CHAT UCA]`

## 3. UCA: Práctica Profesional I — Contrato de Entregables e Intervención

### Encuadre y postura metodológica
- **Incidente Crítico de referencia:** *"El proyecto comunitario que Renata no pudo entregar completo"* (únicamente referente pedagógico del dilema entre expectativas institucionales masivas y viabilidad real; **NO copiar** el caso de "Manos que Cuidan" como si fuera nuestro proyecto).
- **Pregunta detonadora:** ¿Cómo diseñar y documentar, en el plan dirigido a la institución, una intervención de alcance delimitado que responda a una necesidad real de cuidado sin generar expectativas que la práctica profesional no pueda sostener?
- **Regla de no modificación:** Adaptar los requisitos de la UCA a **OBSERVA** y a la propuesta **Arraigo Mayor** tal como existen hoy, sin modificar su arquitectura, sin inventar casos piloto en una sola colonia y sin prometer operación presupuestal directa por parte del equipo.

### Ficha de la intervención institucional (OBSERVA + Arraigo Mayor)
- **Institución destinataria:** Secretaría de Inclusión y Bienestar Social de la Ciudad de México (**SIBISO CDMX**) — propuesta técnica orientada a la atención de personas mayores y articulación territorial del Sistema Público de Cuidados.
- **Focalización territorial delimitada (criterio de máximo riesgo):** En lugar de abordar una sola colonia aislada o prometer atención indiferenciada en toda la ciudad, la intervención se acota exclusivamente a las **122 AGEBs habitacionales de riesgo crítico (Riesgo Crítico · Zona Cero / Clúster 3)** identificadas mediante K-Means en OBSERVA tras aplicar el filtro de uso habitacional y anonimato ($POBTOT \ge 50$ y $P_{60+} \ge 10$), concentrando el 5.2% más urgente de las 2,368 zonas analizables.
- **Cifras reales verificadas en OBSERVA (fuente ancla para el diagnóstico):**
  - *Cobertura analítica:* 16 alcaldías de la CDMX (2,432 AGEBs cartografiadas; **2,368 AGEBs habitacionales analizables** tras excluir 64 zonas de uso no habitacional o por debajo del umbral $k \ge 10$).
  - *Población 60+ años (zonas analizables):* **1,478,573 personas** (16.2% de la población total analizada).
  - *Brecha de género 60+:* 57% mujeres.
  - *Zonas de máximo riesgo (Riesgo Crítico · Zona Cero):* **122 AGEBs críticas** (5.2% del territorio habitacional analizable).
  - *Balance territorial global (CDMX):* 43,075 unidades de presión comercial vs. 35,511 unidades de cuidado (ratio 1.21x).
- **Alcance realista y candados de viabilidad:**
  - Intervención diagnóstica, de priorización espacial y de transferencia tecnológica de evidencia durante el periodo semestral real de **14 semanas** (`01-09-2026` al `04-12-2026`), operada por un equipo de `[DEFINIR NÚMERO DE INTEGRANTES]` estudiantes.
  - Entrega de evidencia geoespacial y analítica (OBSERVA), criterios objetivos de focalización en zonas de máximo riesgo y propuesta conceptual de política pública (*Arraigo Mayor*) para la toma de decisiones de la institución.
  - **Explícitamente fuera de alcance:** Cobertura operativa inmediata sobre el 100% de las AGEBs de la CDMX (las 2,431–2,432), levantamiento de padrones nominales con datos personales sensibles (se mantiene agregación estadística AGEB con $k \ge 10$) y ejecución presupuestal o fiscal directa.
- **Cifras reales verificadas en OBSERVA (fuente ancla para el diagnóstico):**
  - *Cobertura analítica:* 16 alcaldías de la CDMX (2,431 AGEBs agregadas en tablero / 2,432 AGEBs cartografiadas).
  - *Población 60+ años en CDMX:* 1,478,895 personas (16.2% de la población total analizada).
  - *Brecha de género 60+:* 57% mujeres.
  - *Zonas de máximo riesgo (Clúster 3 · Zona Cero K-Means):* 126 AGEBs críticas (5.2% del territorio analizado).
  - *Balance territorial global:* 43,075 unidades de presión comercial vs. 35,511 unidades de cuidado (ratio 1.21x).

### Entregables obligatorios de Práctica Profesional I
1. **Infografía sobre la institución:** Objeto, marco normativo y necesidades sociales que atiende SIBISO CDMX.
2. **Diagnóstico situado:** Análisis FODA de la institución y jerarquización de necesidades con evidencia de OBSERVA.
3. **Documento del plan, programa o proyecto (PDF, 10 cuartillas, APA 7ª ed.):** Carátula, nombre de la institución, justificación, problema a abordar, objetivo, población, acciones y actividades, metodología, cronograma, recursos y referencias.
4. **Presentación ejecutiva digital:** Síntesis visual con capturas reales de OBSERVA y defensa honesta del alcance delimitado a zonas de máximo riesgo.
5. **Informes / bitácoras de seguimiento:** Documentación transparente de avances por etapa, resultados parciales, incidencias y aprendizajes.

### Referencias obligatorias de la UCA (APA 7ª ed.)
- Ander-Egg, E. (2000). *Cómo elaborar un proyecto: guía para diseñar proyectos sociales y culturales*. Lumen-Humanitas.
- Comisión Económica para América Latina y el Caribe. (2022). *La sociedad del cuidado: Horizonte para una recuperación sostenible con igualdad de género* (LC/CRM.15/3).
- Escalada, M., Fernández, S., Fuentes, M., Koumrouyan, E., y Travi, B. (2001). *El diagnóstico social: proceso de conocimiento e intervención profesional*. Espacio.
- Moreno, I. (2017). La investigación social, un acercamiento a lo cotidiano. *Scielo*, XIX(4).

## 4. Planeación y Entregables Globales Pendientes
- **Entregables transversales por construir:**
  - Documento maestro de planteamiento, objetivos y marco teórico (consolidación final tras UCAs).
  - Plan del programa de innovación social **Arraigo Mayor** (reglas de operación conceptuales, actores, impacto estimado).
  - **Diagrama de actividad** (flujo completo desde ingesta de datos públicos y análisis en OBSERVA hasta el flujo protegido de operación propuesta en Arraigo Mayor).
  - **Diagrama de Gantt** (fases: investigación y marco legal, ingeniería de datos y K-Means, desarrollo de plataforma OBSERVA, focalización en zonas críticas / Arraigo Mayor y evaluación final).
- **Fechas clave del calendario escolar (Periodo 2026-2):**
  - **Inicio:** `01-09-2026`
  - **Entrega 1:** `29-09-2026`
  - **Entrega 2:** `22-10-2026`
  - **Entrega 3:** `23-11-2026`
  - **Entrega 4 (Final):** `04-12-2026`

## 5. Reglas para Redacción, Citas y Diagramas
- Mantener un tono académico riguroso, tercera persona impersonal, formato **APA 7ª edición** y honestidad metodológica respecto a limitaciones y sesgos.
- **Fuentes reales autorizadas del proyecto (no inventar indicadores fuera de estas):**
  - *Nivel AGEB / Alcaldía:* INEGI Censo 2020 (CPV 2020), DENUE 2026 CDMX, Proyecciones de Población CONAPO (1990–2040), CONEVAL Medición de la Pobreza Municipal (2010–2020), Recursos de Salud Sectorial / CLUES 2025, Infraestructura Social CDMX y Ubicación y Estatus PILARES.
  - *Nivel entidad CDMX (encuestas con factor de expansión):* ENOE, ENUT 2024 y ENADID 2023.
  - *Marco jurídico:* LFPDPPP (2025), LGPDPPSO (2025) y normativa local verificada.
- Si falta un dato operativo de campo, fecha exacta o artículo legal no verificado, marcarlo explícitamente como `[POR VERIFICAR]` en lugar de suponerlo.
- Para diagramas de actividad y diagramas de Gantt, entregar siempre código **Mermaid** limpio y editable (nunca imágenes con texto incrustado que puedan deformarse).

## 6. Contrato del Documento General Integrador (7° Semestre · 6 UCAs)

### Eje integrador y ODS
- **Problema Prototípico:** "Observatorio de Datos para el Diseño de Programas de Innovación Social en la Economía del Cuidado".
- **Hilo conductor obligatorio:** `DATOS → EVIDENCIA → DECISIÓN → PROGRAMA`.
- **UCAs articuladas:** (1) Práctica Profesional I, (2) Inteligencia de Negocios, (3) Seminario de Titulación I, (4) Analítica para los Negocios, (5) Leyes para la Protección de Datos y (6) Herramientas y Técnicas Avanzadas para Ciencia de Datos.
- **ODS vinculados:** ODS 3 (Salud y bienestar), ODS 5 (Igualdad de género), ODS 8 (Trabajo decente y crecimiento económico), ODS 10 (Reducción de las desigualdades), ODS 11 (Ciudades y comunidades sostenibles) y ODS 17 (Alianzas para lograr los objetivos).

### Cifras nacionales de contexto (Problema Prototípico · verificadas)
- **ENASIC 2022 (INEGI):** 58.3 millones de personas susceptibles de recibir cuidados en hogares y 31.7 millones de personas de 15+ años que brindaron cuidados en México.
- **CSTNRHM 2024 (INEGI, comunicado 148/25):** El trabajo no remunerado en labores domésticas y de cuidados equivale a 8 billones de pesos (23.9% del PIB nacional).
- **Referentes locales citados:** Sistema de Indicadores de Cuidados de la CDMX (Open Data Charter, +80 indicadores) y Portal de Datos Abiertos CDMX (Sistema Ajolote).

### Decisión de diseño clave (Defensa interdisciplinaria)
- El programa de innovación social es **Arraigo Mayor** (política pública fiscal y territorial de estímulo predial 10%–70% para evitar el desplazamiento de personas mayores y preservar sus redes comunitarias de cuidado).
- **Por qué NO es una app de matching P2P ("Necesito cuidado" / "Puedo cuidar"):** Por aplicación estricta de *Privacidad desde el Diseño* (minimización de datos sensibles de salud/domicilio en LGPDPPSO/LFPDPPP 2025) y porque el hallazgo territorial de OBSERVA muestra un problema estructural previo de desplazamiento urbano y desigualdad de infraestructura en 122 AGEBs críticas.

### Referencias transversales obligatorias (APA 7ª ed.)
- Ander-Egg, E. (2000). *Cómo elaborar un proyecto: guía para diseñar proyectos sociales y culturales*. Lumen-Humanitas.
- Cámara de Diputados del H. Congreso de la Unión. (2025). *Ley Federal de Protección de Datos Personales en Posesión de los Particulares* (DOF 20/03/2025).
- Cámara de Diputados del H. Congreso de la Unión. (2025). *Ley General de Protección de Datos Personales en Posesión de Sujetos Obligados* (DOF 20/03/2025; reforma 14/11/2025).
- Comisión Económica para América Latina y el Caribe. (2022). *La sociedad del cuidado: Horizonte para una recuperación sostenible con igualdad de género* (LC/CRM.15/3).
- Comisión Económica para América Latina y el Caribe, & ONU Mujeres. (2025). *Economía del cuidado y trabajo decente: Escenarios y recomendaciones para América Latina y el Caribe*.
- Escalada, M., Fernández, S., Fuentes, M., Koumrouyan, E., y Travi, B. (2001). *El diagnóstico social: proceso de conocimiento e intervención profesional*. Espacio.
- Hernández, R., Fernández, C., y Baptista, M. (2010). *Metodología de la investigación* (5.ª ed.). McGraw-Hill.
- Instituto Nacional de Estadística y Geografía. (2022). *Encuesta Nacional para el Sistema de Cuidados (ENASIC) 2022*.
- Instituto Nacional de Estadística y Geografía. (2025, 25 de noviembre). *Cuenta Satélite del Trabajo No Remunerado de los Hogares de México (CSTNRHM) 2024* (Comunicado núm. 148/25).
- Moreno, I. (2017). La investigación social, un acercamiento a lo cotidiano. *Scielo*, XIX(4).
- Open Data Charter. (2023). *Making care needs visible with care indicators*. Data to Policy.
- Porter, M. E., & Kramer, M. R. (2011). Creating shared value: How to reinvent capitalism and unleash a wave of innovation and growth. *Harvard Business Review*, 89(1/2), 62–77.
- Razavi, S. (2007). *The political and social economy of care in a development context: Conceptual issues, research questions and policy options*. UNRISD.
- Tronto, J. C. (2013). *Caring democracy: Markets, equality, and justice*. New York University Press.
- UNESCO. (2021). *Recomendación sobre la ética de la inteligencia artificial*.
- World Bank. (2021). *Data-driven innovation for social impact*. World Bank Publications.