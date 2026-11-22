# Documento de alcance · Euskera mágico · v2.0

**Fecha:** 22-11-2026 · **Estado:** candidato a aprobación. Falta tu visto bueno y cerrar las decisiones abiertas (§11). Al aprobarse sustituye al v1.2 (`.aistudio/artifacts/brain/…/documento_alcance.md`), que describe el código del 16-11 y ya no refleja el proyecto.
**Qué es y qué no es:** define qué se construye, para quién, con qué límites y cuándo se da por bueno. El **estado** y la cola de tareas viven en `_master_index.md`; aquí solo hay cifras cuando hacen falta para entender una decisión.
**Fuentes:** «Matriz de pantallas» (19-11), «Decisiones 19-11», «Aula virtual (definición)», `especificaciones/2026-11-17_ia_kb_pronunciacion_y_plataforma.md`, `2026-11-22_unidades_a1_de_la_v1.md`, `2026-11-22_bibliografia_y_rigor_de_las_reglas.md` y los archivos de la base (comprobados el 22-11-2026). Lo no decidido figura como **Por decidir**.

---

## 1. Propósito

Plataforma para que **personas adultas hispanohablantes con TDAH y altas capacidades** aprendan **euskera batua** con un tutor de IA apoyado en una **base de conocimientos verificada**: el tutor no explica reglas de memoria. Objetivos de uso: baja carga cognitiva, reto intelectual a demanda («el porqué») y avance sin castigo.

**Norma:** euskera batua según Euskaltzaindia. Solo se llama «norma» a las *arauak* numeradas; EGLU, EG2021, EBE, EH y la Gramática Laburra (EGLB) son obras de consulta que describen el batua.
**Niveles:** la base llega a B2 como consulta; el curso y las unidades siguen en A1. B1–C2 como curso quedan fuera (§9).

## 2. Principios de diseño

1. **Un foco por pantalla** y un solo botón para empezar.
2. **El alumno marca el ritmo:** sin cuentas atrás obligatorias; un solo control de tiempo (la pausa).
3. **Visibilidad sin castigo:** sin vidas, rachas que se rompen, rankings ni rojo agresivo; pero se dice lo no hecho, con fecha y sin adjetivos, con la consecuencia real y una decisión del alumno (hacer ahora · mover fecha · dejarlo). El progreso es un conteo que suma.
4. **La profesora no inventa gramática.** Marca error solo con respaldo de nivel 1 (araua) o de nivel 2 cuando todas las fuentes de consulta lo dan por incorrecto. Si las fuentes describen variación, es una variante: no la marca y explica la forma habitual citando la fuente («descrito, no norma»). Sin regla verificada, lo dice y lo apunta como duda (§4).
5. **Recuperar antes que releer.**
6. **Perfil por dimensiones**, no por tipos fijos.
7. **Lenguaje sobre conducta, no sobre el cerebro** (`revision_evidencia.md`).
8. **Guardar con un solo gesto; pausar y retomar** en cualquier punto.
9. **El color nunca es la única señal.** El color lo pone Biok; los roles NORK/NORI/NOR, con subrayado y etiqueta.

## 3. Alcance de la primera versión (v1)

### 3.1 Qué es la v1
**Tres áreas, una unidad y un tutor conectado a la base:**

| # | Área | Definición | En la v1 |
| :--- | :--- | :--- | :--- |
| 0 | **Hoy** (recibidor) | Wireframes de escritorio y 5 móviles (los móviles 2, 3 y 4 se rehacen) | **Sí** |
| 1 | **Aula virtual** | Wireframes de escritorio y móvil | **Sí** |
| 2 | **Deberes** | Wireframes de escritorio; falta el móvil | **Sí** |
| 3–7 | Patio de juegos, Vocabulario, Cuaderno, Sala de fonética, Trucos y reglas | En pausa; lo que dice la Matriz es propuesta | Después |

**Contenido:** la **Unidad 1, *Lehen urratsak*** (decidido el 22-11-2026), que ya está en la aplicación. Justo después de la v1 va la Unidad 6 (*Zer ordu da?*).

### 3.2 Unidad 1 · *Lehen urratsak*
**Objetivos:** saludar y despedirse según el momento del día; decir quién hace algo sobre un objeto (-k / -ek); decir que alguien va, viene o cae sin -k; entender y escribir los números del 0 al 100.
**Reglas de la unidad (12):**
- Verificadas con norma (4): `num-veintenas` (norma 203), `pron-z`, `pron-s`, `pron-x` (EBAZ).
- Centrales, con la Gramática Laburra como fuente desde el 22-11-2026 (EGLB §1.2.2, págs. 8-15), pendientes de especialista: `decl-nor`, `decl-nork`, `verbo-da-du`.
- Pendientes de verificar: `decl-e-epentetica`, `sint-articulo-final`, `orto-r-final` (de A2), `orto-signos-final` y `estilo-saludos`.
**Faltan para entrar en la v1:** verificar o sustituir esas reglas, resolver las cinco que usan sus textos (§11, decisión 4), una **segunda clase** (con la primera no se puede probar «la corrección del deber anterior al inicio de la clase siguiente») y la revisión del especialista.

### 3.3 Las tres áreas
- **Hoy:** barra de áreas, «Siguiente clase» con tutor a elegir y **Empezar clase**, «Seguimos donde lo dejaste», tarjeta de deberes, «Tengo poco tiempo» (3, 5 o 10 min), conteo semanal que suma, mascota y estados (clase a medias, primer uso, todo al día). Sin estadísticas ni gráficos.
- **Aula virtual:** sesión de ~45 min en **chat de burbujas con una sola activa**. Las fases son estructura, no navegación. Inicio de clase: el tutor cuenta la corrección del deber anterior (fallo, porqué, forma habitual, lección a repasar) y menciona **una sola vez** los pendientes. Corrección ligera en la conversación (máx. una por mensaje, solo cuando la regla lo permite, §4) y 3–5 ajustes al final. «No lo entiendo» por mensaje con niveles. Traducción a demanda. Herramientas laterales: Consultar, Frase, Voz, Mis cosas y Cuaderno.
- **Deberes:** pantalla propia: lista desplegable + «Añadir deberes»; respuesta en la misma pantalla con guardado automático; **formulario por pasos solo si el enunciado viene estructurado**. El tutor fija la fecha, corrige solo tras entregar y lo cuenta al empezar la clase siguiente. Salidas por atraso: Hacer ahora · Mover fecha · Dejarlo.

### 3.4 Hito de la v1: tramo completo de punta a punta
La v1 no se da por buena hasta que ocurra esto con una regla real: **el alumno empieza una clase en Hoy, escribe *Ane ura edan du*, el tutor lo corrige con `decl-nork` y explica el porqué, y la clase queda guardada**. No basta una regla de sonidos o de números: ya están verificadas y no demuestran lo que enseña la unidad. Incluye **conectar el tutor a las reglas**, que hoy no existe. Cualquier trabajo que no acerque a este hito (por ejemplo, nuevos lotes de reglas fuera de la v1) se aplaza.

### 3.5 Después de la v1
Unidad 6, las áreas en pausa, el evaluador de pronunciación y el resto de las unidades A1. Se diseñan tras validar la v1.

## 4. Base de conocimientos y niveles de respaldo

**Estado (22-11-2026):** 21 capítulos (`00`–`20`), `indice.json`, **164 reglas** en 12 dominios (23 `verificado`, 141 `pendiente-especialista`, 5 con «⚠ comprobar», 5 con `noCorregir`, 34 con una fuente externa citada) y un diccionario en red de 24 familias y 117 palabras, con 117 audios sin escuchar. La aplicación **todavía no consulta las reglas**.

Cada regla lleva el nivel de respaldo de lo que afirma, y el alumno lo ve junto a la explicación:

| Nivel | Qué es | Qué puede hacer el tutor | Etiqueta visible (ejemplo) |
| :--- | :--- | :--- | :--- |
| **1 · Norma** | Araua numerada, consultada directamente | Marcar error y decir «lo correcto es…» | «Norma 87, regla VII» |
| **2 · Descrito** | Obra de consulta de Euskaltzaindia (EGLU, EG2021, EBE, EH, EGLB) | Explicarlo citando la fuente. Marcar error **solo si todas** las fuentes de consulta lo dan por incorrecto. Si describen variación, es variante: «lo habitual es…», nunca error | «Descrito en EGLU II, p. 438 · no es norma» |
| **3 · Sin verificar** | Redactado por IA, pendiente de comprobar | No enseñarlo como hecho; decir que no tiene la regla verificada y apuntarlo como duda | «Sin verificar» |

**Qué quiere decir «todas las fuentes» (22-11-2026):** al menos una obra de consulta de Euskaltzaindia lo da expresamente por incorrecto, y ninguna de las consultadas describe variación. **Mínimo de dos obras consultadas** (por ejemplo la Laburra y una página de EGLU) para marcar error por nivel 2; con una sola, el tutor explica pero no marca. Cada regla anota en el campo `consultadas` qué obras y páginas se miraron; sin ese campo no se puede comprobar «ninguna describe variación».

**Aún no hay un campo de nivel en las reglas.** La tarea 16 lo añade y clasifica las 23 verificadas (cuántas son norma y cuántas descripción).

**Condiciones para que una unidad entre en la v1:**
1. Todas sus reglas están en el nivel 1 o 2.
2. Ninguna regla de la unidad contradice a su fuente. **Resuelto en los datos (22-11-2026):** `decl-nor`, `decl-nork` y `verbo-da-du` ya recogen que algunos verbos sin objeto llevan ergativo y *du* (*lan egin* entra en el grupo «egin + nombre», *bazkaldu*, *irakin*; Laburra, págs. 10-13: *hitz egin* pág. 11, *nik lo egin dut* pág. 13). Las frases del cap. 08 están en el `noCorregir` de `decl-nor` y `verbo-da-du`. **Falta** que el mensaje al modelo muestre `noCorregir` y `variantes` (hoy `renderRule` no lo hace). Se hace al conectar el tutor; la prueba no se cambia mientras dure la revisión manual.
3. Revisión por un especialista.

**Límite que no resuelve ningún nivel:** «verificada» significa hoy que **una IA, con ayuda de Sol, leyó la fuente**; no ha pasado por una persona con formación en euskera. La revisión del especialista (tarea 6) es **imprescindible** para dar la v1 por fiable; hasta entonces el material se presenta como «en revisión».

## 5. Tutor de IA
- **Modelo: Por decidir.** Prueba automática (con reglas): Gemma-Kimu-9B 87 %, Latxa-Qwen3.5-4B Q4 84 %, Latxa-Llama-8B 82 %. Falta la revisión manual (`evaluacion/tutor/revision_humana.csv`). Detalle en `evaluacion/tutor/informe.md`.
- **Contradicción a resolver:** «Aula virtual (definición)» dice «Modelo elegido: Latxa-Llama-3.1-8B», que en la prueba rechaza las 3 frases correctas.
- **Sustituye a Gemini** (decidido el 17-11). No se toca `geminiTutor.ts` hasta elegir.
- **Contrato:** el Aula se diseña contra un contrato que no cambia al conectar la base.
- **Voz y escucha:** Pocket TTS de itzune (CC BY 4.0; la licencia del audio generado no está aclarada); Whisper / XLS-R para escuchar.

## 6. Evaluador de pronunciación (después de la v1)
wav2vec2 + alineación CTC + GOP, calibrado con Common Voice 27.0 (CC0). Hasta que esté calibrado, grabar y comparar de oído **sin puntuación automática**. El modelo citado el 17-11 (HiTZ/wav2vec2-xls-r-300m-eu) no se encontró; `shpotes/xls-r-eus` predice letras, no fonemas.

## 7. Arquitectura
- **Hoy:** Vite + React 19 + TypeScript, `localStorage`, sin servidor.
- **Propuesta del 17-11 (Por decidir, tarea 4):** FastAPI (REST + WebSockets), PostgreSQL con JSONB y pgvector, Redis, clientes web y móvil. Abiertos Next.js frente a Vite y PWA frente a React Native.
- **Recomendación para la v1:** mantener Vite + `localStorage` con un servidor local para el modelo, y dejar el resto para tener usuarios. A cambio, sin sincronización móvil–escritorio en la v1.
- **Equipo:** el Mac de 2012 es provisional; llegará uno de 2019 (i9, 16 GB). Las latencias medidas no valen para el nuevo.

## 8. Requisitos no funcionales
| Área | Requisito |
| :--- | :--- |
| Respuesta | Operaciones locales sin latencia de red obligatoria |
| Respuesta del tutor | **Por definir.** En el Mac de 2012 la mediana va de 75 s (Qwen 4B) a 175 s (Gemma); «menos de 1 s» no es alcanzable en local con ese equipo |
| Accesibilidad | Alto contraste, `aria-*`, teclado, movimiento reducido, el color no es la única señal |
| Privacidad | Poder borrar las grabaciones propias |
| Licencias | Apache-2.0 (Qwen) frente a Gemma y Llama 3.1, con restricciones |
| Impresión | Fichas A4 de bajo consumo de tinta |
| Dispositivos | Móvil para sesiones cortas, escritorio para largas; nadie queda bloqueado en uno |

## 9. Fuera de alcance
- Cursos B1–C2 y exámenes propios (se enlazan los de Ikasbil).
- Evaluaciones oficiales (HABE / EGA).
- Puntuación automática de pronunciación sin evaluador calibrado.
- Diseño visual definitivo y derechos del código de colores Biok (prototipo personal).
- Multiusuario, cuentas en la nube y sincronización, salvo que se decida otra arquitectura (§7).

## 10. Riesgos
| Riesgo | Mitigación |
| :--- | :--- |
| El tutor marca como error una frase correcta | Matizar las reglas centrales; `noCorregir`; solo corrige con respaldo (§4) |
| Solo 23 de 164 reglas están verificadas | Ruta acotada a las reglas de la Unidad 1 |
| «Verificada» = lectura de una IA, no de un especialista | Revisión de especialista imprescindible; material «en revisión» hasta entonces |
| La base crece más rápido que el producto | Hito de punta a punta (§3.4); sin lotes nuevos fuera de la v1 hasta cumplirlo |
| Latencia del modelo local | Elegir modelo con la medición del equipo definitivo; plan B en servidor |
| Evaluador sin calibrar da falsos negativos | No puntuar hasta calibrar |
| Un solo equipo de una persona | v1 limitada a Hoy, Aula, Deberes y la Unidad 1 |

## 11. Decisiones

**Tomadas**
| Decisión | Fecha |
| :--- | :--- |
| Hoy es el recibidor; Deberes tiene pantalla propia | 19-11-2026 |
| «Visibilidad sin castigo» sustituye a «sin culpa» a secas | 19-11-2026 |
| Aula: chat de burbujas con una sola activa; color solo de Biok | 18-11-2026 |
| Tutor: deja Gemini; modelo por elegir | 17-11-2026 |
| El tutor marca error con araua, o cuando todas las fuentes de consulta lo dan por incorrecto | 22-11-2026 |
| La v1 es la Unidad 1; la Unidad 6 va justo después | 22-11-2026 |

**Abiertas** (fechas propuestas el 22-11-2026, una revisión cada domingo; las decide Sol)
| # | Decisión | Quién | Cuándo |
| :--- | :--- | :--- | :--- |
| 1 | Modelo del tutor (y la contradicción con el Aula) | Sol, tras la revisión manual (Claude prepara la comparación) | Revisión manual: 29-11-2026. Elección: 06-12-2026. La latencia se confirma al llegar el Mac nuevo |
| 2 | Arquitectura (§7) | Sol | 29-11-2026, para la v1 (la recomendación de §7). La completa, después de la v1 |
| 3 | **Persona y fecha de la revisión del especialista** | Sol | Persona: 20-12-2026. Revisión: cuando las 12 reglas de la Unidad 1 estén verificadas |
| 4 | Reglas que solo aparecen en los textos de la Unidad 1 (*goizean*, *Donostiara*, *liburu bat*, *Mirenen eguna*, *nik*): ¿bloquean la unidad? Recomendación: sí, o quitar esas formas de los textos | Sol (Claude propone qué verificar y qué cambiar) | 29-11-2026, antes de escribir la segunda clase |
| 5 | Segunda clase de la Unidad 1: números como parte firme; saludos solo con vocabulario comprobable | Sol (Claude redacta el borrador) | 06-12-2026 |
| 6 | Perfil por dimensiones también en Ajustes de Hoy | Sol | 13-12-2026, con los móviles (decisión 7) |
| 7 | Móvil de Deberes y móviles 2, 3 y 4 de Hoy | Sol | 13-12-2026, antes de construir esas pantallas |
| 8 | Función de Cuaderno y de la mascota | Sol | 13-12-2026: las dos aparecen en la v1 (Aula y Hoy) |
| 9 | Diccionario: de «Gramática batua» a Vocabulario | Sol | Después de la v1 (Vocabulario está en pausa) |
| 10 | Límite entre Patio y Fonética | Sol | Después de la v1 (las dos áreas están en pausa) |
| 11 | Millares: punto (*12.500*) o espacio (*12 500*), norma 203 | Sol | 29-11-2026 (no afecta a la Unidad 1, que llega al 100) |
| 12 | Integrar «Decisiones 19-11» en Aula, Hoy y Matriz | Sol (Claude, si le pasas los documentos del Project) | 29-11-2026, antes de tocar las pantallas |
| 13 | Umbral de la prueba del tutor (§12, criterio 7) | Sol | 06-12-2026, con el modelo (decisión 1) |
| 14 | Tiempo de respuesta del tutor (§8) | Sol | 06-12-2026, con el modelo; se confirma con la medición en el Mac nuevo |

## 12. Criterios de aceptación de la v1
1. Hoy, Aula y Deberes funcionan de principio a fin, con **al menos dos clases**: empezar clase → entregar deber → corrección contada al inicio de la clase siguiente.
2. El tutor solo marca error con respaldo de nivel 1, o de nivel 2 con las fuentes coincidiendo; explica las variantes citando la fuente y, sin regla, apunta una duda. La etiqueta de la fuente se ve en pantalla.
3. **Hito de punta a punta** cumplido (§3.4).
4. Todas las reglas de la Unidad 1 están en el nivel 1 o 2 y **ninguna contradice a su fuente** (§4).
5. Contenido de la v1 revisado por un especialista; hasta entonces, marcado «en revisión».
6. Ninguna pantalla usa rachas que se reinician, rojo agresivo ni «fuera de plazo».
7. Los casos de la prueba del tutor se superan con el umbral que se fije (Por decidir).
8. Tests de reglas, diccionario y prueba del tutor en verde, y `npm test` ejecutable (tarea 10).

## 13. Entregables
1. Aplicación web (Hoy, Aula, Deberes) con la Unidad 1, y su código fuente.
2. Base de conocimientos: capítulos, `indice.json`, reglas, diccionario y audio.
3. Prueba comparativa del tutor y su informe.
4. Este documento, `revision_evidencia.md` y `analisis_psicopedagogico.md`.
5. Wireframes de Hoy, Aula y Deberes.
