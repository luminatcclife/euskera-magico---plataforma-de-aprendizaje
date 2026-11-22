# Documento de alcance · Euskera mágico · v2.0 (borrador)

**Fecha:** 22-11-2026 · **Estado:** borrador para revisar por Sol. No sustituye al v1.2 (`.aistudio/artifacts/brain/…/documento_alcance.md`) hasta que lo apruebes.
**Cómo se ha hecho:** unifica «Matriz de pantallas» (19-11), «Decisiones 19-11», «Aula virtual (definición)», `especificaciones/2026-11-17_ia_kb_pronunciacion_y_plataforma.md`, la base de conocimientos (comprobada en los archivos el 22-11) y `_master_index.md`. Lo que no está decidido figura como **Por decidir**; no he rellenado huecos con suposiciones.
**Qué corrige del v1.2:** el v1.2 describe el código del 16-11 (3 perfiles fijos, `localStorage`, 60 pruebas, sin móvil) y solo tiene al día el §3.5 de la base. Aquí el alcance es la plataforma que has definido después.

---

## 1. Propósito

Plataforma para que **personas adultas hispanohablantes con TDAH y altas capacidades** aprendan **euskera batua** con un tutor de IA, apoyado en una **base de conocimientos verificada** (el tutor no explica reglas de memoria). Objetivo de uso: baja carga cognitiva, reto intelectual a demanda («el porqué») y avance sin castigo.

**Norma lingüística:** euskera batua según Euskaltzaindia. Solo se llama «norma» a las *arauak* numeradas; EGLU, EG2021, EBE y EH son de consulta (especificación del 22-11).
**Niveles:** la base llega a B2 como consulta; el curso y las unidades siguen en A1. B1–C2 como curso quedan fuera (§9).

## 2. Principios de diseño (vigentes)

1. **Un foco por pantalla** y un solo botón para empezar.
2. **El alumno marca el ritmo**: sin cuentas atrás obligatorias; un solo control de tiempo (la pausa).
3. **Visibilidad sin castigo**: sin vidas, rachas que se rompen, rankings ni rojo agresivo; pero se dice lo no hecho con fecha y sin adjetivos, con la consecuencia real y una decisión del alumno (hacer ahora · mover fecha · dejarlo). El progreso es un conteo que suma.
4. **La profesora no inventa gramática**: marca error con respaldo de nivel 1 (norma), o de nivel 2 si todas las fuentes de consulta lo dan por incorrecto. Si las fuentes describen variación, es una variante: no la marca como error y explica cuál es la forma habitual, citando la fuente («descrito, no norma»). Con nivel 3 o sin regla, lo dice y lo apunta como duda (§4).
5. **Recuperar antes que releer.**
6. **Perfil por dimensiones**, no por tipos fijos (ver §10, punto 4).
7. **Lenguaje sobre conducta, no sobre el cerebro** (`revision_evidencia.md`).
8. **Guardar con un solo gesto**, **pausar y retomar** en cualquier punto.
9. **El color nunca es la única señal.** El color lo pone Biok; los roles NORK/NORI/NOR, con subrayado y etiqueta.

## 3. Alcance por áreas

| # | Área | Estado de definición | Primera versión |
| :--- | :--- | :--- | :--- |
| 0 | **Hoy** (recibidor) | Definida; wireframes de escritorio y 5 móviles (los móviles 2, 3 y 4 se rehacen) | **Sí** |
| 1 | **Aula virtual** | Definida; wireframes de escritorio y móvil | **Sí** |
| 2 | **Deberes** | Definida; wireframes de escritorio. Falta móvil | **Sí** |
| 3 | Patio de juegos | En pausa (propuesta sin decidir) | Después |
| 4 | Vocabulario | En pausa | Después |
| 5 | Cuaderno | En pausa; función por definir | Después |
| 6 | Sala de fonética | En pausa | Después |
| 7 | Trucos y reglas | En pausa | Después |

### 3.1 Hoy
Barra de áreas, «Siguiente clase» con tutor a elegir y **Empezar clase**, «Seguimos donde lo dejaste», tarjeta de deberes (tarea de hoy + enlace a pendientes), «Tengo poco tiempo» (3, 5 o 10 min), conteo semanal que suma, mascota, estados (clase a medias, primer uso, todo al día). Sin estadísticas ni gráficos.

### 3.2 Aula virtual
Sesión de ~45 min en **chat de burbujas con una sola activa**. Las seis fases son estructura, no navegación (línea «La regla · 3 de 6»). Inicio de clase: el tutor cuenta la corrección del deber anterior (fallo, porqué, forma habitual, lección a repasar) y menciona **una sola vez** los pendientes. «No lo entiendo» por mensaje con niveles. Herramientas laterales: Consultar, Frase, Voz, Mis cosas, Cuaderno. Corrección ligera en la conversación (máx. una por mensaje y solo cuando la regla permite marcar error, §4) y 3–5 ajustes al final. Traducción a demanda. Modo salto con mini-chequeo (después).

### 3.3 Deberes
Pantalla propia con la estructura actual: lista desplegable + «Añadir deberes»; deber desplegado con respuesta en la misma pantalla y guardado automático; **formulario por pasos solo si el enunciado viene estructurado**, si no, un cuadro de texto. El tutor fija la fecha, corrige solo tras entregar y lo cuenta al empezar la clase siguiente. Salidas por atraso: Hacer ahora · Mover fecha · Dejarlo.

### 3.4 Hito de la primera versión: tramo completo de punta a punta
La v1 no se da por buena hasta que ocurra esto, de principio a fin y con una regla real: **el alumno empieza una clase en Hoy, escribe *Ane ura edan du* y el tutor lo corrige con `decl-nork` (la regla central de la Unidad 1) y explica el porqué, y la clase queda guardada**. No basta una regla de sonidos o de números: esas ya están verificadas y no demuestran lo que enseña la unidad. Incluye conectar el tutor a las reglas (hoy no hay ninguna conexión). Cualquier trabajo que no acerque a este hito (por ejemplo, nuevos lotes de reglas fuera de las unidades de la v1) se aplaza.

### 3.5 Áreas en pausa
Se diseñan después de validar Hoy, Aula y Deberes. Lo que dice la Matriz sobre ellas es propuesta.

## 4. Base de conocimientos (fuente de verdad)

Estado comprobado en los archivos el 22-11-2026: 21 capítulos (`00`–`20`), `indice.json`, **164 reglas** en 12 dominios (23 `verificado`, 141 `pendiente-especialista`, 5 con «⚠ comprobar», 3 con `noCorregir`) y diccionario en red de **24 familias y 117 palabras** con AFI, fuente y audio (117 WAV sin escuchar; 5 palabras con «⚠ comprobar»).
- Falta la **revisión por un especialista** (filólogo o docente de euskaltegi). Es **imprescindible** para dar la v1 por fiable (§4).
- Faltan las capas 2–3 de subordinadas, oración, pronombres, sintagma, formación de palabras y conectores (quinto lote).
- **Tarea 16 (bibliografía y rigor):** cada regla con cita localizada; solo «verificada» si cita una araua consultada directamente. En especificación, sin implementar.
- La aplicación **todavía no consulta las reglas**.

### Niveles de respaldo (propuesta, a confirmar por Sol)

**Decidido por Sol el 22-11-2026:** cuándo marca error el tutor, como en la [tarea 16](2026-11-22_bibliografia_y_rigor_de_las_reglas.md) (§2 bis). Lo hace con una araua, o cuando todas las fuentes de consulta lo dan por incorrecto. Si describen variación, es una variante. El resto de la tabla sigue siendo propuesta.

Cada regla lleva el nivel de respaldo de lo que afirma, y el alumno lo ve junto a la explicación.

| Nivel | Qué es | Qué puede hacer el tutor con él | Etiqueta visible (ejemplo) |
| :--- | :--- | :--- | :--- |
| **1 · Norma** | Araua numerada de Euskaltzaindia, consultada directamente | Marcar un error y decir «lo correcto es…» | «Norma 87, regla VII» |
| **2 · Descrito** | Euskaltzaindia lo describe (EGLU, EG2021, EBE, EH), pero no dicta norma | Explicarlo citando la fuente. Marcar error **solo** si todas las fuentes de consulta lo dan por incorrecto. Si describen variación, es una variante: decir «lo habitual es…» y **nunca** marcarla como error | «Descrito en EGLU II, p. 438 · no es norma» |
| **3 · Sin verificar** | Redactado por IA y pendiente de comprobar | **No enseñarlo como hecho.** Decir que no tiene la regla verificada y apuntarlo como duda | «Sin verificar» |

Hoy hay **23 de 164** reglas con estado «verificado». **No está clasificado** cuántas llegan al nivel 1 (araua) y cuántas solo al 2 (descrito): puede que sean menos de 23 en el nivel 1. Las 141 restantes están en el nivel 3. Clasificarlas es lo primero que hace la tarea 16.

### Ruta crítica de verificación (propuesta)
1. Fijar qué **unidades A1** forman la v1. Decidido el 22-11-2026: la Unidad 1, *Lehen urratsak* (§10).
2. Listar las reglas que esas unidades usan y el nivel de cada una.
3. **Una unidad solo entra en la v1 si todas sus reglas están en el nivel 1 o 2.** Las que dependan del nivel 3 esperan a ser verificadas.
4. El resto de las 164 no bloquea la v1: sin una regla que permita marcar error, el tutor no corrige, y sin regla de nivel 1 o 2 no explica como hecho.

### Límite que no resuelve ningún nivel
«Verificada» significa hoy que **una IA, con ayuda de Sol en algunos casos, leyó la fuente**. No ha pasado por una persona con formación en euskera. Por eso la **revisión por un especialista (tarea 6) es imprescindible antes de dar la v1 por fiable**: sin ella, ni el nivel 1 asegura que el alumno aprende correctamente. Hasta entonces, el material debe presentarse como «en revisión».

## 5. Tutor de IA

- **Modelo: Por decidir.** Prueba automática terminada (con reglas): Gemma-Kimu-9B 87 %, Latxa-Qwen3.5-4B Q4 84 %, Latxa-Llama-8B 82 %. Falta la revisión manual (`revision_humana.csv`). Ver `evaluacion/tutor/informe.md`.
- **Contradicción a resolver:** «Aula virtual (definición)» dice «Modelo elegido: Latxa-Llama-3.1-8B», que en la prueba rechaza las 3 frases correctas.
- **Sustituye a Gemini** (decidido el 17-11). No se toca `geminiTutor.ts` hasta elegir.
- **Contrato:** el Aula se diseña contra un contrato (Anexo técnico del Aula) que no cambia al conectar la base.
- **Voz:** Pocket TTS de itzune (CC BY 4.0; la licencia del audio generado no está aclarada). **Escucha:** Whisper / XLS-R.

## 6. Evaluador de pronunciación (Después)

wav2vec2 + alineación CTC + GOP, calibrado con Common Voice 27.0 (CC0). Solo entra en la plataforma cuando esté calibrado; hasta entonces, grabar y comparar de oído **sin puntuación automática**. Notas de la especificación del 17-11: el modelo citado (HiTZ/wav2vec2-xls-r-300m-eu) no se encontró; `shpotes/xls-r-eus` predice letras, no fonemas.

## 7. Arquitectura

- **Hoy:** Vite + React 19 + TypeScript, datos en `localStorage`, sin servidor.
- **Propuesta del 17-11 (Por decidir, tarea 4):** FastAPI (REST + WebSockets), PostgreSQL con JSONB y pgvector, Redis, clientes web y móvil. Queda abierto Next.js frente a mantener Vite, y PWA frente a React Native.
- **Equipo de desarrollo:** el Mac de 2012 es provisional; llegará uno de 2019 (i9, 16 GB). Las latencias medidas no valen para el nuevo.

## 8. Requisitos no funcionales

| Área | Requisito | Origen |
| :--- | :--- | :--- |
| Respuesta | Operaciones locales sin latencia de red obligatoria | v1.2 |
| Respuesta del tutor | **Por definir.** En el Mac de 2012 la mediana es de 75 s (Qwen 4B) a 175 s (Gemma); la meta de «menos de 1 s» del 17-11 no es alcanzable en local con este equipo | Prueba del tutor |
| Accesibilidad | Alto contraste, `aria-*`, teclado, movimiento reducido, el color no es la única señal | v1.2, Aula |
| Privacidad | Poder borrar las grabaciones propias | Matriz |
| Licencias | Apache-2.0 (Qwen) frente a Gemma y Llama 3.1 con restricciones | Comparativa de modelos |
| Impresión | Fichas A4 de bajo consumo de tinta | v1.2 |
| Móvil/escritorio | Móvil para sesiones cortas; escritorio para largas. Nadie queda bloqueado en un dispositivo | Matriz |

## 9. Fuera de alcance (v2.0)

- Cursos B1–C2 y exámenes propios (se enlazan los de Ikasbil).
- Evaluaciones oficiales (HABE / EGA).
- Puntuación automática de pronunciación hasta tener evaluador calibrado.
- Diseño visual definitivo y derechos del código de colores Biok (prototipo personal).
- Multiusuario, cuentas en la nube y sincronización, **salvo que se decida la arquitectura de §7**.

## 10. Decisiones abiertas

1. Modelo del tutor (§5) y la contradicción con el Aula.
1b. **Unidades A1 de la v1** y confirmar los **tres niveles de respaldo** (§4). Persona y fecha para la revisión del especialista. Propuesta: [unidades A1 de la v1](2026-11-22_unidades_a1_de_la_v1.md). Ya decidido (22-11-2026): cuándo marca error el tutor, como en la tarea 16 (§4), y que la v1 es la Unidad 1, con la Unidad 6 justo después.
2. Arquitectura (§7).
3. Móvil de Deberes y rehacer los móviles 2, 3 y 4 de Hoy.
4. Perfil: pasar los tres perfiles fijos a ajustes por dimensión también en Ajustes de Hoy.
5. Función de Cuaderno y de la mascota.
6. Diccionario: trasladarlo de «Gramática batua» a Vocabulario.
7. Límite Patio / Fonética.
8. Millares: punto (*12.500*) o espacio (*12 500*), norma 203.
9. Integrar «Decisiones 19-11» en Aula, Hoy y Matriz, que hoy se contradicen en fases, «fuera de plazo», rachas y Deberes.

## 11. Riesgos

| Riesgo | Mitigación |
| :--- | :--- |
| El tutor inventa gramática | Reglas verificadas delante; `noCorregir`; solo corrige con regla verificada |
| La base la redactó una IA y 140 reglas están sin revisar | Revisión de especialista; tarea 16 |
| Latencia del modelo local | Elegir modelo con la medición del equipo definitivo; plan B en servidor |
| Evaluador sin calibrar da falsos negativos | No puntuar hasta calibrar |
| Sobrecarga del equipo de una persona | Primera versión limitada a Hoy, Aula y Deberes |
| Solo 23 de 164 reglas están contrastadas con la norma: el tutor casi no corregiría | Ruta crítica acotada a las unidades A1 de la v1 (§4) |
| «Verificada» significa que una IA leyó la fuente, no que un especialista la revisó | Revisión de especialista imprescindible antes de dar la v1 por fiable; material «en revisión» hasta entonces |
| La base crece más rápido que el producto | Hito de punta a punta (§3.4); sin lotes nuevos de reglas fuera de la v1 hasta cumplirlo |

## 12. Criterios de aceptación de la primera versión (propuesta, a confirmar)

1. Hoy, Aula y Deberes funcionan de principio a fin: empezar clase → entregar deber → corrección contada al inicio de la clase siguiente.
2. El tutor solo marca error con respaldo de nivel 1, o de nivel 2 si todas las fuentes de consulta lo dan por incorrecto. Las variantes las explica citando la fuente y, sin regla, apunta una duda. Todas las reglas de las unidades A1 de la v1 están en el nivel 1 o 2, y la etiqueta de la fuente se ve en pantalla.
3. **Hito de punta a punta** cumplido (§3.4): una clase real en la que el tutor corrige *Ane ura edan du* con `decl-nork` (respaldo de nivel 1, o de nivel 2 con las fuentes coincidiendo) y la clase queda guardada. Una regla de sonidos o de números (por ejemplo `num-veintenas`) no basta para cumplirlo.
3b. Contenido de la v1 **revisado por un especialista**; hasta entonces, marcado como «en revisión».
4. Ninguna pantalla usa rachas que se reinician, ni rojo agresivo ni «fuera de plazo».
5. Los casos de la prueba del tutor se superan con el umbral que se fije (Por decidir).
6. Tests de reglas, diccionario y prueba del tutor en verde, y `npm test` ejecutable (tarea 10).

## 13. Entregables

1. Aplicación web (Hoy, Aula, Deberes) y código fuente.
2. Base de conocimientos: capítulos, `indice.json`, reglas, diccionario y audio.
3. Prueba comparativa del tutor y su informe.
4. Este documento de alcance (v2.0), `revision_evidencia.md` y `analisis_psicopedagogico.md`.
5. Wireframes de Hoy, Aula y Deberes.
