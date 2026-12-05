# RESUMEN DE MÉTRICAS REALES — OBSERVA (EXPORTADO DE `data/processed/`)

> Archivo generado automáticamente para inyectar cifras verificadas en el Turno 3 del Documento General Integrador. Cero valores estimados a mano.

## 1. Cobertura Espacial y Totales Globales (`observatorio_final.geojson`)
- **Total AGEBs cartografiadas:** 2,431
- **AGEBs habitacionales analizables (`POBTOT >= 50` y `P_60YMAS >= 10`):** 2,371
- **AGEBs excluidas por uso no habitacional / anonimato ($k < 10$):** 60
- **Población total (todas / analizables):** 9,138,482 / 9,133,464
- **Población 60+ (todas / analizables):** 1,478,895 (16.18%) / 1,478,782 (16.19%)
- **Brecha de género 60+ (analizables):** Mujeres 839,275 (56.75%) vs. Hombres 621,126 (42.00%)
- **Balance Presión vs. Cuidados (todas las AGEBs):** 43,075 presión vs. 35,511 cuidados (ratio 1.21x)
- **Balance Presión vs. Cuidados (solo analizables):** 42,273 presión vs. 35,388 cuidados (ratio 1.19x)

## 2. Validación y Perfiles del Modelo K-Means
### Métricas de validez interna
- **Total cartografiado (todas las AGEBs)** (n=2,431): Silhouette = `0.1991` | Davies-Bouldin = `1.3378` | Calinski-Harabasz = `531.68`
- **AGEBs habitacionales analizables (POBTOT >= 50 y P_60YMAS >= 10)** (n=2,371): Silhouette = `0.1994` | Davies-Bouldin = `1.3621` | Calinski-Harabasz = `533.65`
- *Variables estandarizadas evaluadas:* `PCT_60YMAS, PCT_DISCAP, PCT_VIV_DESHAB, es_presion, es_cuidado`

### Perfil por nivel de riesgo (AGEBs habitacionales analizables)
| Nivel de Riesgo | AGEBs | % Analizables | Pob. 60+ total | Prom. % 60+ | Prom. % Discap. | Prom. % Viv. Deshab. | Prom. Presión | Prom. Cuidados |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Riesgo Crítico · Zona Cero (Clúster 3) | 124 | 5.23% | 89,403 | 17.77% | 4.28% | 25.90% | 78.25 | 34.27 |
| Riesgo Alto (Clúster 4) | 559 | 23.58% | 322,041 | 24.65% | 4.62% | 15.51% | 10.11 | 8.17 |
| Riesgo Moderado (Clúster 2) | 567 | 23.91% | 499,597 | 16.57% | 5.30% | 11.56% | 28.92 | 28.93 |
| Riesgo Bajo (Clúster 1) | 789 | 33.28% | 446,530 | 15.15% | 6.22% | 10.14% | 9.84 | 10.20 |

### Distribución de Zonas Críticas (Zona Cero) por Alcaldía (solo analizables)
| Alcaldía | AGEBs analizables | Zonas Críticas (C3) | % C3 en Alcaldía | Pob. 60+ | % Pob. 60+ | Presión | Cuidados | Ratio P/C |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cuauhtémoc | 152 | 49 | 32.2% | 93,264 | 17.1% | 6,333 | 2,775 | 2.28x |
| Miguel Hidalgo | 115 | 17 | 14.8% | 70,868 | 17.2% | 2,611 | 1,623 | 1.61x |
| Benito Juárez | 102 | 14 | 13.7% | 87,240 | 20.1% | 2,818 | 2,089 | 1.35x |
| Álvaro Obregón | 196 | 7 | 3.6% | 121,834 | 16.1% | 2,372 | 2,107 | 1.13x |
| Venustiano Carranza | 145 | 7 | 4.8% | 78,655 | 17.7% | 2,989 | 1,745 | 1.71x |
| Coyoacán | 155 | 6 | 3.9% | 126,385 | 20.6% | 2,671 | 2,396 | 1.11x |
| Gustavo A. Madero | 301 | 5 | 1.7% | 202,403 | 17.3% | 4,767 | 4,537 | 1.05x |
| Azcapotzalco | 102 | 5 | 4.9% | 78,393 | 18.1% | 2,102 | 1,449 | 1.45x |
| Cuajimalpa de Morelos | 31 | 5 | 16.1% | 25,307 | 11.9% | 808 | 700 | 1.15x |
| Milpa Alta | 41 | 3 | 7.3% | 14,580 | 11.3% | 606 | 563 | 1.08x |
| Iztacalco | 107 | 2 | 1.9% | 70,673 | 17.5% | 1,701 | 1,471 | 1.16x |
| Xochimilco | 116 | 2 | 1.7% | 59,578 | 13.9% | 1,431 | 1,466 | 0.98x |
| Iztapalapa | 451 | 1 | 0.2% | 259,880 | 14.2% | 6,578 | 7,648 | 0.86x |
| Tlalpan | 199 | 1 | 0.5% | 106,842 | 15.7% | 2,448 | 2,450 | 1.00x |
| Tláhuac | 106 | 0 | 0.0% | 45,157 | 11.8% | 1,306 | 1,607 | 0.81x |
| La Magdalena Contreras | 52 | 0 | 0.0% | 37,723 | 15.3% | 732 | 762 | 0.96x |

## 3. Dashboard · Demografía (CONAPO y CPV 2020) (`dashboard_demografia.json`)
- **meta:**
  - **fuentes:** [CONAPO Proyecciones 1990-2040, INEGI CPV 2020]
  - **nivel:** alcaldia_y_entidad
- **serie_cdmx_1990_2040** (17 registros):

| ano | pob_total | primera_infancia_0_4 | infancia_5_14 | adolescencia_15_19 | adultos_mayores_60_mas | pct_60_mas |
| --- | --- | --- | --- | --- | --- | --- |
| 2,024 | 9,204,018 | 455,157 | 1,070,765 | 638,858 | 1,589,347 | 17.27 |
| 2,025 | 9,183,658 | 446,607 | 1,030,676 | 629,076 | 1,642,327 | 17.88 |
| 2,026 | 9,159,966 | 438,043 | 992,469 | 618,166 | 1,694,937 | 18.50 |
| 2,027 | 9,132,734 | 429,210 | 956,935 | 605,378 | 1,747,111 | 19.13 |
| 2,028 | 9,102,136 | 420,451 | 923,389 | 590,779 | 1,798,961 | 19.76 |
| 2,029 | 9,068,610 | 411,663 | 891,539 | 575,002 | 1,850,503 | 20.41 |
| 2,030 | 9,032,705 | 402,941 | 861,182 | 558,766 | 1,901,714 | 21.05 |
| 2,031 | 8,994,951 | 394,280 | 834,052 | 541,237 | 1,952,481 | 21.71 |
| 2,032 | 8,955,799 | 385,649 | 811,461 | 521,700 | 2,002,551 | 22.36 |
| 2,033 | 8,915,667 | 377,035 | 792,140 | 501,144 | 2,051,645 | 23.01 |
| 2,034 | 8,874,820 | 368,424 | 775,332 | 479,900 | 2,099,336 | 23.65 |
| 2,035 | 8,833,389 | 359,797 | 760,265 | 458,576 | 2,145,056 | 24.28 |
| 2,036 | 8,791,338 | 351,153 | 745,389 | 440,298 | 2,188,133 | 24.89 |
| 2,037 | 8,748,390 | 342,518 | 730,415 | 426,483 | 2,228,248 | 25.47 |
| 2,038 | 8,704,119 | 333,922 | 715,598 | 415,523 | 2,265,814 | 26.03 |
| 2,039 | 8,657,948 | 325,385 | 700,744 | 406,780 | 2,301,532 | 26.58 |
| 2,040 | 8,609,423 | 316,924 | 685,869 | 399,497 | 2,336,103 | 27.13 |

- **por_alcaldia** (16 registros):

| cve_mun | alcaldia | crecimiento_60mas_2020_2040_pct | serie |
| --- | --- | --- | --- |
| 002 | Azcapotzalco | 0.00 | [{'ano': 2025, 'pob_total': 444246, 'adultos_mayores_60_mas': 90421, 'pct_60_mas': 20.35}, {'ano': 2030, 'pob_total': 448730, 'adultos_mayores_60_mas': 108236, 'pct_60_mas': 24.12}, {'ano': 2035, 'pob_total': 450168, 'adultos_mayores_60_mas': 126006, 'pct_60_mas': 27.99}, {'ano': 2040, 'pob_total': 449623, 'adultos_mayores_60_mas': 141525, 'pct_60_mas': 31.48}] |
| 003 | Coyoacán | 0.00 | [{'ano': 2025, 'pob_total': 602223, 'adultos_mayores_60_mas': 141433, 'pct_60_mas': 23.49}, {'ano': 2030, 'pob_total': 583040, 'adultos_mayores_60_mas': 165172, 'pct_60_mas': 28.33}, {'ano': 2035, 'pob_total': 561292, 'adultos_mayores_60_mas': 187242, 'pct_60_mas': 33.36}, {'ano': 2040, 'pob_total': 538574, 'adultos_mayores_60_mas': 204654, 'pct_60_mas': 38.0}] |
| 004 | Cuajimalpa de Morelos | 0.00 | [{'ano': 2025, 'pob_total': 226484, 'adultos_mayores_60_mas': 29386, 'pct_60_mas': 12.97}, {'ano': 2030, 'pob_total': 231402, 'adultos_mayores_60_mas': 35353, 'pct_60_mas': 15.28}, {'ano': 2035, 'pob_total': 234826, 'adultos_mayores_60_mas': 41307, 'pct_60_mas': 17.59}, {'ano': 2040, 'pob_total': 237349, 'adultos_mayores_60_mas': 46444, 'pct_60_mas': 19.57}] |
| 005 | Gustavo A. Madero | 0.00 | [{'ano': 2025, 'pob_total': 1149481, 'adultos_mayores_60_mas': 221551, 'pct_60_mas': 19.27}, {'ano': 2030, 'pob_total': 1112523, 'adultos_mayores_60_mas': 254067, 'pct_60_mas': 22.84}, {'ano': 2035, 'pob_total': 1070682, 'adultos_mayores_60_mas': 284080, 'pct_60_mas': 26.53}, {'ano': 2040, 'pob_total': 1027004, 'adultos_mayores_60_mas': 307590, 'pct_60_mas': 29.95}] |
| 006 | Iztacalco | 0.00 | [{'ano': 2025, 'pob_total': 399570, 'adultos_mayores_60_mas': 77134, 'pct_60_mas': 19.3}, {'ano': 2030, 'pob_total': 388889, 'adultos_mayores_60_mas': 88919, 'pct_60_mas': 22.86}, {'ano': 2035, 'pob_total': 376171, 'adultos_mayores_60_mas': 100074, 'pct_60_mas': 26.6}, {'ano': 2040, 'pob_total': 362412, 'adultos_mayores_60_mas': 109208, 'pct_60_mas': 30.13}] |
| 007 | Iztapalapa | 0.00 | [{'ano': 2025, 'pob_total': 1800823, 'adultos_mayores_60_mas': 290427, 'pct_60_mas': 16.13}, {'ano': 2030, 'pob_total': 1745883, 'adultos_mayores_60_mas': 340397, 'pct_60_mas': 19.5}, {'ano': 2035, 'pob_total': 1683053, 'adultos_mayores_60_mas': 386936, 'pct_60_mas': 22.99}, {'ano': 2040, 'pob_total': 1617140, 'adultos_mayores_60_mas': 423000, 'pct_60_mas': 26.16}] |
| 008 | La Magdalena Contreras | 0.00 | [{'ano': 2025, 'pob_total': 246866, 'adultos_mayores_60_mas': 41933, 'pct_60_mas': 16.99}, {'ano': 2030, 'pob_total': 242788, 'adultos_mayores_60_mas': 49003, 'pct_60_mas': 20.18}, {'ano': 2035, 'pob_total': 237213, 'adultos_mayores_60_mas': 55723, 'pct_60_mas': 23.49}, {'ano': 2040, 'pob_total': 230700, 'adultos_mayores_60_mas': 61204, 'pct_60_mas': 26.53}] |
| 009 | Milpa Alta | 0.00 | [{'ano': 2025, 'pob_total': 159421, 'adultos_mayores_60_mas': 17620, 'pct_60_mas': 11.05}, {'ano': 2030, 'pob_total': 163442, 'adultos_mayores_60_mas': 20181, 'pct_60_mas': 12.35}, {'ano': 2035, 'pob_total': 166535, 'adultos_mayores_60_mas': 22575, 'pct_60_mas': 13.56}, {'ano': 2040, 'pob_total': 169227, 'adultos_mayores_60_mas': 24383, 'pct_60_mas': 14.41}] |
| 010 | Álvaro Obregón | 0.00 | [{'ano': 2025, 'pob_total': 771231, 'adultos_mayores_60_mas': 136082, 'pct_60_mas': 17.64}, {'ano': 2030, 'pob_total': 773856, 'adultos_mayores_60_mas': 160088, 'pct_60_mas': 20.69}, {'ano': 2035, 'pob_total': 772121, 'adultos_mayores_60_mas': 183488, 'pct_60_mas': 23.76}, {'ano': 2040, 'pob_total': 768227, 'adultos_mayores_60_mas': 203091, 'pct_60_mas': 26.44}] |
| 011 | Tláhuac | 0.00 | [{'ano': 2025, 'pob_total': 394188, 'adultos_mayores_60_mas': 50957, 'pct_60_mas': 12.93}, {'ano': 2030, 'pob_total': 389370, 'adultos_mayores_60_mas': 59201, 'pct_60_mas': 15.2}, {'ano': 2035, 'pob_total': 382255, 'adultos_mayores_60_mas': 66721, 'pct_60_mas': 17.45}, {'ano': 2040, 'pob_total': 373824, 'adultos_mayores_60_mas': 72130, 'pct_60_mas': 19.3}] |
| 012 | Tlalpan | 0.00 | [{'ano': 2025, 'pob_total': 712863, 'adultos_mayores_60_mas': 125861, 'pct_60_mas': 17.66}, {'ano': 2030, 'pob_total': 715500, 'adultos_mayores_60_mas': 153275, 'pct_60_mas': 21.42}, {'ano': 2035, 'pob_total': 713410, 'adultos_mayores_60_mas': 180781, 'pct_60_mas': 25.34}, {'ano': 2040, 'pob_total': 708333, 'adultos_mayores_60_mas': 204814, 'pct_60_mas': 28.91}] |
| 013 | Xochimilco | 0.00 | [{'ano': 2025, 'pob_total': 442569, 'adultos_mayores_60_mas': 67041, 'pct_60_mas': 15.15}, {'ano': 2030, 'pob_total': 435796, 'adultos_mayores_60_mas': 77818, 'pct_60_mas': 17.86}, {'ano': 2035, 'pob_total': 426300, 'adultos_mayores_60_mas': 87655, 'pct_60_mas': 20.56}, {'ano': 2040, 'pob_total': 415098, 'adultos_mayores_60_mas': 94751, 'pct_60_mas': 22.83}] |
| 014 | Benito Juárez | 0.00 | [{'ano': 2025, 'pob_total': 444684, 'adultos_mayores_60_mas': 96125, 'pct_60_mas': 21.62}, {'ano': 2030, 'pob_total': 448897, 'adultos_mayores_60_mas': 108402, 'pct_60_mas': 24.15}, {'ano': 2035, 'pob_total': 450374, 'adultos_mayores_60_mas': 119950, 'pct_60_mas': 26.63}, {'ano': 2040, 'pob_total': 450350, 'adultos_mayores_60_mas': 128923, 'pct_60_mas': 28.63}] |
| 015 | Cuauhtémoc | 0.00 | [{'ano': 2025, 'pob_total': 535550, 'adultos_mayores_60_mas': 95220, 'pct_60_mas': 17.78}, {'ano': 2030, 'pob_total': 518536, 'adultos_mayores_60_mas': 101947, 'pct_60_mas': 19.66}, {'ano': 2035, 'pob_total': 499245, 'adultos_mayores_60_mas': 106793, 'pct_60_mas': 21.39}, {'ano': 2040, 'pob_total': 479080, 'adultos_mayores_60_mas': 108015, 'pct_60_mas': 22.55}] |
| 016 | Miguel Hidalgo | 0.00 | [{'ano': 2025, 'pob_total': 415716, 'adultos_mayores_60_mas': 76382, 'pct_60_mas': 18.37}, {'ano': 2030, 'pob_total': 408670, 'adultos_mayores_60_mas': 84223, 'pct_60_mas': 20.61}, {'ano': 2035, 'pob_total': 399186, 'adultos_mayores_60_mas': 90906, 'pct_60_mas': 22.77}, {'ano': 2040, 'pob_total': 388249, 'adultos_mayores_60_mas': 95050, 'pct_60_mas': 24.48}] |
| 017 | Venustiano Carranza | 0.00 | [{'ano': 2025, 'pob_total': 437743, 'adultos_mayores_60_mas': 84754, 'pct_60_mas': 19.36}, {'ano': 2030, 'pob_total': 425383, 'adultos_mayores_60_mas': 95432, 'pct_60_mas': 22.43}, {'ano': 2035, 'pob_total': 410558, 'adultos_mayores_60_mas': 104819, 'pct_60_mas': 25.53}, {'ano': 2040, 'pob_total': 394233, 'adultos_mayores_60_mas': 111321, 'pct_60_mas': 28.24}] |

- **cpv2020_totales** (16 registros):

| cve_mun | POBTOT | POBFEM | POBMAS |
| --- | --- | --- | --- |
| 002 | 432,205 | 227,068.00 | 204,720.00 |
| 003 | 614,447 | 325,045.00 | 288,903.00 |
| 004 | 212,735 | 110,914.00 | 101,593.00 |
| 005 | 1,173,351 | 608,605.00 | 563,031.00 |
| 006 | 404,695 | 212,247.00 | 192,242.00 |
| 007 | 1,835,486 | 946,907.00 | 883,393.00 |
| 008 | 246,428 | 128,517.00 | 117,381.00 |
| 009 | 128,710 | 66,174.00 | 62,335.00 |
| 010 | 759,003 | 397,675.00 | 360,550.00 |
| 011 | 385,321 | 198,462.00 | 186,395.00 |
| 012 | 685,559 | 356,991.00 | 325,459.00 |
| 013 | 429,481 | 220,105.00 | 208,838.00 |
| 014 | 434,153 | 231,837.00 | 201,938.00 |
| 015 | 545,842 | 283,422.00 | 259,290.00 |
| 016 | 414,470 | 218,556.00 | 194,900.00 |
| 017 | 443,704 | 233,226.00 | 209,747.00 |


## 4. Dashboard · Cuidados (ENADID 2023 y ENUT 2024) (`dashboard_cuidados.json`)
- **meta:**
  - **fuentes:** [INEGI ENADID 2023, INEGI ENUT 2024]
  - **nota_metodologica:** Indicadores calculados a nivel entidad CDMX usando factores de expansión.
- **enadid_2023:**
  - **nivel:** entidad_cdmx
  - **factor_expansion:** FAC_HOG
  - **poblacion_total_expandida:** 9,350,594
  - **poblacion_60ymas_expandida:** 2,125,219
  - **poblacion_60ymas_con_discapacidad:** 285,544
  - **pct_discapacidad_en_60ymas:** 13.44
  - **poblacion_60ymas_con_limitacion:** 619,176
  - **pct_limitacion_en_60ymas:** 29.13
  - **distribucion_60ymas_sexo:**
    - **mujeres:** 1,214,667
    - **hombres:** 910,552
  - **demanda_por_grupo:**
    - **primera_infancia_0a2:** 189,337
    - **preescolar_3a5:** 246,054
    - **escolar_6a11:** 555,586
    - **adultos_mayores_60ymas:** 2,125,219
    - **adultos_mayores_65ymas:** 1,487,071
- **enut_2024:**
  - **nivel:** entidad_cdmx
  - **factor_expansion:** fac_per
  - **horas_semanales_promedio:**
    - **total:**
      - **trab_no_rem_hog:** 19.02
      - **trab_no_rem_cuid_hog:** 6.32
      - **cuid_int_60mas_con_cp:** 1.63
      - **cuid_esp_disc_enf:** 0.21
      - **activ_merc:** 31.98
    - **hombres:**
      - **trab_no_rem_hog:** 12.96
      - **trab_no_rem_cuid_hog:** 4.87
      - **cuid_int_60mas_con_cp:** 1.60
      - **cuid_esp_disc_enf:** 0.18
      - **activ_merc:** 39.58
    - **mujeres:**
      - **trab_no_rem_hog:** 24.17
      - **trab_no_rem_cuid_hog:** 7.56
      - **cuid_int_60mas_con_cp:** 1.67
      - **cuid_esp_disc_enf:** 0.23
      - **activ_merc:** 25.51

## 5. Dashboard · Economía (ENOE y CONEVAL 2010–2020) (`dashboard_economia.json`)
- **meta:**
  - **fuentes:** [INEGI ENOE (CDMX), CONEVAL Medición de la Pobreza Municipal 2010-2020]
  - **nota_metodologica:** ENOE calculado a nivel entidad CDMX con factor de expansión; CONEVAL agregado por alcaldía.
- **enoe:**
  - **nivel:** entidad_cdmx
  - **factor_expansion:** fac_tri
  - **proveedores_remunerados_total:**
    - **poblacion_expandida:** 85,716
    - **mujeres_pct:** 82.70
    - **ingreso_mensual_promedio_mxn:** 15,964.85
    - **informalidad_pct:** 9.00
  - **proveedores_60ymas:**
    - **poblacion_expandida:** 8,353
    - **mujeres_pct:** 67.10
    - **ingreso_mensual_promedio_mxn:** 5,136.73
    - **informalidad_pct:** 5.80
- **coneval_2010_2020:**
  - **nivel:** alcaldia_y_entidad
  - **archivo:** Concentrado_indicadores_de_pobreza_2020.xlsx
  - **cdmx_estatal:**
    - **pobreza_pct_2010:** 28.54
    - **pobreza_pct_2015:** 27.78
    - **pobreza_pct_2020:** 34.19
    - **pobreza_personas_2020:** 2,981,772
    - **pobreza_extrema_pct_2020:** 4.73
    - **pobreza_extrema_personas_2020:** 412,240
    - **carencia_seguridad_social_pct_2020:** 47.04
    - **carencia_seguridad_social_personas_2020:** 4,102,348
    - **carencia_salud_pct_2020:** 26.74
    - **carencia_salud_personas_2020:** 2,332,170
    - **carencia_alimentacion_pct_2020:** 15.93
    - **ingreso_inferior_lpi_pct_2020:** 43.82
  - **por_alcaldia** (16 registros):

| cve_mun | alcaldia | pobreza_pct_2010 | pobreza_pct_2015 | pobreza_pct_2020 | pobreza_personas_2020 | pobreza_extrema_pct_2020 | pobreza_extrema_personas_2020 | carencia_seguridad_social_pct_2020 | carencia_seguridad_social_personas_2020 | carencia_salud_pct_2020 | carencia_salud_personas_2020 | carencia_alimentacion_pct_2020 | ingreso_inferior_lpi_pct_2020 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 002 | Azcapotzalco | 17.36 | 19.45 | 24.19 | 97,943 | 2.47 | 9,990 | 35.17 | 142,432 | 20.74 | 84,000 | 10.92 | 35.90 |
| 003 | Coyoacán | 18.18 | 19.78 | 27.08 | 154,045 | 2.95 | 16,777 | 40.69 | 231,466 | 22.82 | 129,828 | 11.91 | 38.07 |
| 004 | Cuajimalpa de Morelos | 32.50 | 30.13 | 32.48 | 64,917 | 4.45 | 8,902 | 46.68 | 93,306 | 21.91 | 43,799 | 15.14 | 41.62 |
| 005 | Gustavo A. Madero | 31.25 | 28.39 | 33.78 | 381,752 | 3.69 | 41,672 | 42.43 | 479,522 | 24.36 | 275,368 | 17.56 | 46.25 |
| 006 | Iztacalco | 25.85 | 17.06 | 25.20 | 95,006 | 2.61 | 9,856 | 40.96 | 154,391 | 25.42 | 95,840 | 13.17 | 34.19 |
| 007 | Iztapalapa | 36.43 | 34.96 | 43.89 | 772,584 | 6.56 | 115,470 | 54.29 | 955,642 | 31.79 | 559,552 | 20.33 | 54.36 |
| 008 | La Magdalena Contreras | 30.84 | 32.57 | 42.50 | 102,723 | 6.71 | 16,224 | 48.20 | 116,488 | 29.23 | 70,653 | 15.85 | 54.21 |
| 009 | Milpa Alta | 51.28 | 49.16 | 54.69 | 88,193 | 9.15 | 14,755 | 71.65 | 115,546 | 34.36 | 55,405 | 23.88 | 59.79 |
| 010 | Álvaro Obregón | 27.83 | 27.88 | 37.69 | 273,656 | 5.64 | 40,958 | 47.36 | 343,837 | 25.83 | 187,516 | 16.39 | 48.40 |
| 011 | Tláhuac | 42.51 | 39.16 | 42.41 | 160,199 | 5.11 | 19,315 | 54.90 | 207,377 | 26.01 | 98,255 | 17.97 | 51.70 |
| 012 | Tlalpan | 29.09 | 32.06 | 39.70 | 274,221 | 7.08 | 48,938 | 52.74 | 364,326 | 30.01 | 207,272 | 19.67 | 47.25 |
| 013 | Xochimilco | 36.15 | 40.47 | 48.19 | 210,781 | 9.30 | 40,693 | 58.72 | 256,837 | 31.42 | 137,443 | 18.98 | 56.86 |
| 014 | Benito Juárez | 3.18 | 4.97 | 7.88 | 29,466 | 0.31 | 1,167 | 32.60 | 121,837 | 19.69 | 73,587 | 5.68 | 11.60 |
| 015 | Cuauhtémoc | 19.61 | 16.05 | 20.89 | 102,753 | 2.45 | 12,053 | 42.32 | 208,122 | 25.62 | 126,027 | 12.62 | 27.45 |
| 016 | Miguel Hidalgo | 10.19 | 7.09 | 13.47 | 49,100 | 0.93 | 3,406 | 33.91 | 123,624 | 19.67 | 71,713 | 8.34 | 19.41 |
| 017 | Venustiano Carranza | 27.69 | 22.76 | 29.99 | 124,431 | 2.91 | 12,066 | 45.21 | 187,594 | 27.94 | 115,913 | 10.79 | 40.90 |


## 6. Dashboard · Infraestructura (DENUE 2026, CLUES 2025, PILARES) (`dashboard_infraestructura.json`)
- **meta:**
  - **fuentes:** [DENUE 2026 CDMX (Oferta de Cuidados, excluyendo 'Otro / Excluir'), CLUES Recursos de Salud 2025, PILARES CDMX, Infraestructura Social CDMX]
  - **nivel:** alcaldia
- **por_alcaldia** (16 registros):

| cve_mun | alcaldia | denue_unidades_cuidado | denue_desglose | clues_unidades_salud | clues_con_hospitalizacion | clues_con_rehabilitacion | pilares_total | infraestructura_social_total | total_escudo_cuidados |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 002 | Azcapotzalco | 1,176 | {'salud_general': 1002, 'cuidado_infantil': 139, 'centro_dif': 18, 'rehabilitacion_discapacidad': 13, 'cuidado_adulto_mayor': 4} | 42 | 8 | 3 | 15 | 17 | 1,250 |
| 003 | Coyoacán | 1,997 | {'salud_general': 1687, 'cuidado_infantil': 197, 'centro_dif': 54, 'rehabilitacion_discapacidad': 37, 'cuidado_adulto_mayor': 22} | 56 | 6 | 6 | 14 | 15 | 2,082 |
| 004 | Cuajimalpa de Morelos | 629 | {'salud_general': 513, 'cuidado_infantil': 93, 'centro_dif': 10, 'rehabilitacion_discapacidad': 8, 'cuidado_adulto_mayor': 5} | 20 | 1 | 1 | 5 | 14 | 668 |
| 005 | Gustavo A. Madero | 3,619 | {'salud_general': 3159, 'cuidado_infantil': 335, 'centro_dif': 57, 'rehabilitacion_discapacidad': 44, 'cuidado_adulto_mayor': 24} | 105 | 15 | 6 | 49 | 50 | 3,823 |
| 006 | Iztacalco | 1,128 | {'salud_general': 979, 'cuidado_infantil': 122, 'centro_dif': 11, 'rehabilitacion_discapacidad': 10, 'cuidado_adulto_mayor': 6} | 20 | 3 | 2 | 11 | 24 | 1,183 |
| 007 | Iztapalapa | 6,023 | {'salud_general': 5364, 'cuidado_infantil': 508, 'centro_dif': 62, 'rehabilitacion_discapacidad': 52, 'cuidado_adulto_mayor': 37} | 100 | 12 | 8 | 59 | 77 | 6,259 |
| 008 | La Magdalena Contreras | 680 | {'salud_general': 572, 'cuidado_infantil': 85, 'centro_dif': 5, 'rehabilitacion_discapacidad': 9, 'cuidado_adulto_mayor': 9} | 27 | 1 | 1 | 9 | 18 | 734 |
| 009 | Milpa Alta | 442 | {'salud_general': 371, 'cuidado_infantil': 49, 'centro_dif': 11, 'rehabilitacion_discapacidad': 5, 'cuidado_adulto_mayor': 6} | 18 | 1 | 0 | 10 | 27 | 497 |
| 010 | Álvaro Obregón | 1,810 | {'salud_general': 1472, 'cuidado_infantil': 236, 'centro_dif': 24, 'rehabilitacion_discapacidad': 57, 'cuidado_adulto_mayor': 21} | 53 | 5 | 4 | 27 | 31 | 1,921 |
| 011 | Tláhuac | 1,253 | {'salud_general': 1090, 'cuidado_infantil': 117, 'centro_dif': 21, 'rehabilitacion_discapacidad': 15, 'cuidado_adulto_mayor': 10} | 25 | 4 | 0 | 18 | 37 | 1,333 |
| 012 | Tlalpan | 1,987 | {'salud_general': 1684, 'cuidado_infantil': 229, 'centro_dif': 16, 'rehabilitacion_discapacidad': 37, 'cuidado_adulto_mayor': 21} | 69 | 16 | 14 | 21 | 46 | 2,123 |
| 013 | Xochimilco | 1,103 | {'salud_general': 962, 'cuidado_infantil': 101, 'centro_dif': 5, 'rehabilitacion_discapacidad': 16, 'cuidado_adulto_mayor': 19} | 27 | 3 | 2 | 19 | 47 | 1,196 |
| 014 | Benito Juárez | 1,634 | {'salud_general': 1374, 'cuidado_infantil': 152, 'centro_dif': 64, 'rehabilitacion_discapacidad': 26, 'cuidado_adulto_mayor': 18} | 52 | 6 | 2 | 4 | 9 | 1,699 |
| 015 | Cuauhtémoc | 2,213 | {'salud_general': 1901, 'cuidado_infantil': 182, 'centro_dif': 101, 'rehabilitacion_discapacidad': 22, 'cuidado_adulto_mayor': 7} | 129 | 12 | 6 | 16 | 20 | 2,378 |
| 016 | Miguel Hidalgo | 1,379 | {'salud_general': 1139, 'cuidado_infantil': 156, 'centro_dif': 49, 'rehabilitacion_discapacidad': 24, 'cuidado_adulto_mayor': 11} | 52 | 10 | 6 | 6 | 11 | 1,448 |
| 017 | Venustiano Carranza | 1,441 | {'salud_general': 1256, 'cuidado_infantil': 135, 'centro_dif': 25, 'rehabilitacion_discapacidad': 15, 'cuidado_adulto_mayor': 10} | 46 | 4 | 1 | 13 | 21 | 1,521 |

