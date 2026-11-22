# Documento de Alcance del Proyecto: Euskera mágico

**Versión:** 1.2 (estado del código a 16 de noviembre de 2026; el 22 de noviembre se añadió la base de conocimientos, §3.5)  
**Idioma de la plataforma:** Español (instrucción) / Euskera Batua (lengua meta)  
**Estética y diseño:** Papel cálido crema (`#FBF9F4`), tinta oscura (`#1C1B1A`), verde bosque (`#2D5D46`), tipografía editorial (*Fraunces* / *Source Sans 3*), cero elementos distractores y material imprimible A4 de bajo consumo de tinta.

---

## 1. Propósito y Visión del Proyecto

**Euskera mágico** es una plataforma pedagógica web diseñada para que personas adultas hispanohablantes aprendan **Euskera Batua desde cero (Nivel A1)** combinando rigor lingüístico (sistema ergativo *NOR / NORK* y numeración vigesimal) con adaptaciones reales de **accesibilidad cognitiva** orientadas a perfiles estándar, **TDAH (regulación ejecutiva)** y **TDAH + Altas Capacidades (AACC)**.

El objetivo central es eliminar la parálisis por análisis, reducir la carga cognitiva extrínseca durante las sesiones de 45 minutos, ofrecer retroalimentación neutra libre de culpa y sostener la constancia mediante retroalimentación inmediata e hitos tangibles.

---

## 2. Perfiles de Usuario Objetivo

| Perfil | Necesidades Cubiertas en la Plataforma |
| :--- | :--- |
| **Estándar (Adulto principiante)** | Ruta estructurada semanal (Lunes a Sábado), tutoría conversacional bilingüe, inspector morfológico de ergativo, calculadora vigesimal, tareas y cuaderno imprimible A4. Todas las herramientas del aula visibles desde el inicio. |
| **Foco TDAH y Función Ejecutiva** | Modo Foco activado por defecto, ruta pre-decidida en el panel principal, micro-sprints acotados con paso único, botón de pausa consciente que congela los cronómetros sin perder el hilo, panel de discurso interno previo al sprint (omitible), selector de velocidad, insignias por racha de sprints, retos conceptuales y registro de ánimo post-sesión. |
| **TDAH + Altas Capacidades (AACC)** | Lo mismo que el perfil TDAH. La diferencia está en el tutor: las instrucciones para la IA piden contenido conceptual más estimulante (tipología lingüística, base 20, mitología), y el tutor local añade conexiones tipológicas en sus respuestas. |

El perfil se elige en la cabecera y puede cambiarse en cualquier momento. Los retos conceptuales aparecen en los dos perfiles TDAH, y la explicación del «porqué» de cada regla y la calibración de velocidad por ánimo están disponibles en todos los perfiles.

---

## 3. Alcance Funcional (Módulos Incluidos)

### 3.1. Panel Principal (*DashboardView* — «Mis clases»)
- **Cabecera:** Nombre del alumno editable (vacío en una instalación nueva), contador de clases completadas y selector de perfil.
- **Agenda semanal pedagógica (6 días):** Planificación diferenciada por día (tema nuevo, práctica auditiva, repaso general, creación, control formativo y práctica oral).
- **Ruta pre-decidida adaptativa (perfiles TDAH y TDAH + AACC):** Sugiere un único micro-sprint accionable con barra de impulso e insignias acumuladas.
- **Aviso de estudio sin culpa (*StudyNotificationCard*):** Tras más de 48 horas sin sesión, propone retomar la lección pendiente en un clic. No aparece hasta que haya al menos una sesión registrada.
- **Repaso espaciado (*ReviewDueCard* y *SpacedReviewModal*):** Anuncia cuántas palabras del glosario y estructuras tocan hoy y abre una sesión de hasta 10 tarjetas, sin cronómetro. El alumno escribe la forma, a menudo como hueco en la frase de clase, y puede pedir una pista (primera letra y longitud). Acertar sube un nivel y la tarjeta vuelve a los 1, 2, 4, 8, 16 y 32 días; un despiste de una letra o acertar con pista la trae mañana sin perder nivel; olvidarla la devuelve al primer nivel. Una diferencia en la -k del ergativo no cuenta como despiste. Las palabras entran en el repaso al día siguiente de guardarlas, y siete estructuras de ergativo, seis saludos y seis números, al terminar la primera clase.
- **Objetivos de la unidad (*ObjectivesPanel*):** La unidad 1, *Lehen urratsak*, tiene cuatro objetivos en formato «Puedo…»: saludar y despedirse, decir quién hace algo con -k o -ek, decir que alguien va o viene sin -k, y entender y escribir los números del 0 al 100. Cada uno muestra un ejemplo, su estado (sin empezar, en práctica o logrado), por qué está así y una acción siguiente: repasar sus tarjetas pendientes, ir a la clase, jugar o ver la tarea. Cuenta como logrado al acertar en dos días distintos con el último intento correcto. La evidencia sale del primer intento en cada sprint y cada ronda de juego, de las respuestas del repaso y de las tareas entregadas, que cuentan solo como práctica. El alumno puede valorar cada objetivo (*Lo consigo*, *Casi*, *Todavía no*); su valoración no cambia el estado, y si no coincide con la evidencia se lo indica. Pendiente: más unidades y la revisión de la correspondencia con el HEOC por un especialista.
- **Recordatorio de tareas:** Lista de las tareas por entregar.
- **Temporizador maestro de 45 minutos:** Control de inicio, pausa y reinicio desde el panel principal.
- **Gráfico semanal de evolución (*Recharts*):** Gráfico combinado (`WeeklyProgressChart`) de las últimas 8 semanas reales del calendario, de lunes a domingo: barras de lecciones completadas y línea de palabras aprendidas, con selector *Ambas / Palabras / Lecciones*. Destaca la semana en curso y muestra el total del periodo, la media semanal de palabras y la mejor semana. Se actualiza al finalizar cada clase y al guardar palabras nuevas en el glosario; las semanas sin actividad aparecen a cero.
- **Medalla digital personalizada por hitos (*MilestoneMedalCard*):** Generación local de insignias PNG personalizadas (`512×512 px`) vinculadas al estado `completedLessons` de `StudentProfile` (hitos de 5, 10, 20, 30 y 40 lecciones), con regeneración de variantes estéticas y descarga directa en PNG.
- **Calibración visible tras Registro de Ánimo:** Muestra el último estado registrado y el modo de velocidad recomendado para la siguiente sesión.

### 3.2. Aula Interactiva en Vivo (*ClassroomView* — «Clase en vivo»)
- **Tutoría IA / Motor pedagógico local:** Conversación guiada en Euskera Batua con pronunciación figurada, traducción al castellano, notas de calibración neutra del error (cero culpa) y autoinstrucciones. El motor local analiza cada frase con el inspector de ergativo y responde según el ajuste pendiente: falta la marca de ergativo, sobra con un verbo intransitivo o falta la -r doble (*Ander → Anderrek*). El código intenta usar Gemini si el navegador dispone de la variable `VITE_GEMINI_API_KEY`; esa vía no está verificada y, si se usara, la clave quedaría expuesta en el código público. Sin esa variable responde el motor local determinista.
- **Objetivos de esta clase:** La cabecera del aula muestra los objetivos que trabajan los sprints, con su estado.
- **Dictado y lectura en voz alta:** Reconocimiento de voz del navegador en euskera (`eu-ES`) para escribir en el chat, y lectura automática de cada respuesta del tutor (voz `eu-ES` si el navegador la tiene; si no, voz castellana).
- **Selector de Modo de Velocidad (*Relajado*, *Enfocado*, *Intensivo*):** Ajusta dinámicamente la duración de cada micro-sprint (`1.5x`, `1.0x`, `0.75x`) y la frecuencia y duración de las micro-pausas respiratorias (`45s` tras cada sprint, `30s` cada 2 sprints, `20s` cada 3 sprints).
- **Panel de Discurso Interno (*Habla Privada*):** Aparece antes de iniciar cada micro-sprint con 3 pasos de secuenciación mental que el estudiante marca como leídos en voz alta antes de activar el cronómetro del sprint. Se puede omitir con un botón.
- **Botón de Pausa Consciente («Pausar y respirar»):** Congela el cronómetro maestro, de fase y del micro-sprint activo, oscurece el área de trabajo principal y conserva un resumen exacto del hilo de progreso para reanudar sin fricción (soporta tecla `Esc`).
- **Sistema de Medallas por Micro-Sprints Consecutivos:** Otorga insignias inmediatas (*Txinparta*, *Erritmoa*, *Iparrorratza*, *Haritz Koroa*) al encadenar 1, 2, 3 y 4 sprints en la sesión. El ciclo de sprints vuelve a cero al empezar una clase nueva después de finalizar la anterior.
- **Mensajes y explicaciones de los sprints:** Cada sprint termina con un mensaje sobre lo que ha hecho el alumno, y «¿Por qué funciona esta regla?» explica la gramática. Los textos no incluyen afirmaciones neurocientíficas; una prueba automática lo comprueba.
- **Detección y Guardado en 1 Clic en Glosario Personal:** Detecta palabras y expresiones relevantes dentro de las intervenciones del tutor y del glosario integrado para guardarlas en un clic con inferencia automática de etiquetas (`#ergatibo`, `#aditza`, `#agurrak`, `#zenbakiak`, `#egunerokoa`, `#klasea`).
- **Registro de Ánimo al Finalizar Clase (*MoodCheckInModal*):** Se abre al pulsar «Finalizar clase» o al agotarse los 45 minutos. Permite elegir entre 5 estados (*Despejado*, *Estable*, *Estimulado*, *Fatigado*, *Saturado*) con nota opcional, o salir sin registrarlo. Propone el modo de velocidad de la clase siguiente (*Relajado* si Fatigado o Saturado; *Intensivo* si Estimulado, o si Despejado tras completar los 4 sprints; *Enfocado* en los demás casos) y ajusta las directivas del tutor IA. Al cerrar la clase, con o sin registro, suma una lección a `completedLessons` y a la semana en curso del histórico.
- **Herramientas Laterales en Vivo:** Cajón de pistas cognitivas insertables; inspector de oraciones de ergativo, que localiza el sujeto aunque no vaya primero, acepta el sujeto omitido y detecta el ergativo de más con verbos intransitivos y la -r doble; probador de sufijos (`-k / -ek / -ak`, pronombres y -r doble); calculadora vigesimal (`0–100`); glosario Batua con síntesis de voz; apuntes auto-guardados por día de la semana y ejercicios de huecos.
- **Diario de clase imprimible:** Ficha A4 con los apuntes y el vocabulario del día de la clase en curso.

### 3.3. Cuaderno Modular y Glosario Personal (*NotebookView*)
- **Glosario Personal con Filtros por Etiquetas (*PersonalGlossarySection*):** Listado persistente de palabras capturadas en clase (vacío al empezar) con búsqueda instantánea, botones de filtrado por `#etiqueta`, creación de etiquetas propias, audio bajo demanda y eliminación individual.
- **Notas de voz por palabra:** Grabación de la propia pronunciación (máximo 15 s y 8 grabaciones por palabra) para compararla con el modelo.
- **Ficha de estudio del glosario:** Exportación a A4 o PDF del glosario completo o de la selección filtrada.
- **Jerarquía Modular de Fichas A4:** Seis fichas organizadas en 5 áreas canónicas (*Fonetika*, *Mekanika*, *Formulak*, *Lexikoa*, *Aditz*) con filtros combinados por área, tipo de documento, etiqueta y búsqueda textual, más vista previa e impresión limpia A4 (*PrintableSheetModal*).

### 3.4. Módulos Complementarios de Práctica
- **Gramática Batua (*GrammarToolsView*):** Laboratorio con cinco pestañas: ergativo, numeración vigesimal, tabla de casos (*NOR*, *NORK*, *NORI*, *NOREN*, *NON*, *NORA*, *NONDIK*, *NOREKIN*), verbos auxiliares en presente (*izan* / *ukan*) y diccionario Batua.
- **Tareas (*HomeworkTasksView* y *TaskModal*):** Tres tareas, todas pendientes al empezar. Al entregar se guarda la respuesta del alumno, que puede consultarse después, y el estado se conserva entre recargas. Existe el filtro «fuera de plazo», pero ninguna tarea pasa a ese estado automáticamente.
- **Práctica Oral y Juegos (*OralGamesView*):** Dos juegos: desafío vigesimal (elegir cómo se dice un número, con audio) y puzle del ergativo (completar la terminación o el auxiliar). No incluyen grabación ni evaluación de la producción oral.

### 3.5. Base de Conocimientos (`base_conocimiento/`) — *añadida el 22-11-2026*
Material de consulta de euskera batua, de A1 a B2, para el alumno, el docente y el tutor. Es la fuente de verdad del proyecto. La redactó una IA a partir de gramáticas y normas; falta la revisión de un especialista. La aplicación todavía no lee las reglas ni el diccionario. Cifras comprobadas el 22-11-2026.
- **Capítulos por capas:** 21 capítulos (`00` a `20`) con lo esencial (A1–A2), la norma (A2–B1) y profundización (B2), más ejercicios con solución. Mapa en `indice.json`.
- **Reglas en JSON (`reglas/`):** 163 reglas en 12 dominios, cada una con nivel, capa, prerrequisitos, ejemplos y la sección de la que sale. Algunas añaden «el porqué» (93), el error típico (23), un ancla visual con color, esquema o mnemotecnia (43), pares mínimos de pronunciación (4 reglas, 8 pares) o frases correctas que el tutor nunca debe corregir (`noCorregir`, 3). 23 están contrastadas con la norma y 4 llevan «⚠ comprobar».
- **Diccionario en red (`diccionario_en_red.json`):** 24 familias y 117 palabras, con la pieza que forma cada una, su transcripción en AFI y su fuente; 5 llevan «⚠ comprobar».
- **Planificado:** escuchar y dar por buenos los 117 audios del diccionario (generados el 22-11-2026 con Pocket TTS, voz Maider; todos sin revisar); conectar el tutor a las reglas cuando se elija el modelo abierto que sustituirá a Gemini; y el evaluador de pronunciación por sonidos (GOP), descrito en el cap. 19.
- **Niveles:** la base llega a B2 como consulta; las unidades de la plataforma siguen en A1 y los niveles B1–C2 del curso siguen fuera de alcance (§6).

---

## 4. Arquitectura Técnica y Stack

- **Frontend:** React 19 + TypeScript 7 + Vite 8 + Tailwind CSS v4.
- **Motor lingüístico (`src/utils/euskeraGrammar.ts`):** Local y determinista: ergativo con -r doble y pronombres, numeración vigesimal, tablas de casos y verbos, e inspector de oraciones heurístico que ante la duda no marca error.
- **Objetivos del curso (`src/utils/courseObjectives.ts`):** Unidades, objetivos «Puedo…», correspondencia entre actividades y objetivos, criterio de logro y valoración del alumno.
- **Repaso espaciado (`src/utils/spacedReview.ts`):** Sistema de cajas de tipo Leitner con fechas del calendario local, corrección de la respuesta escrita y mensajes sin culpa.
- **Visualización de datos:** `recharts` (`ResponsiveContainer`, `ComposedChart`, `Bar`, `Line`, `XAxis`, `YAxis`, `CartesianGrid`, `Tooltip`, `Cell`), que requiere `react-is`.
- **Generación de medallas digitales:** Motor procedural local en HTML5 Canvas 2D (`512×512 PNG`) con respaldo SVG determinista (`src/utils/milestoneMedals.ts`).
- **Persistencia local:** `localStorage`, con lectura tolerante a datos corruptos, para el perfil (`euskera_student_profile`), las tareas y sus respuestas (`euskera_homework_tasks`), el histórico semanal por semanas reales identificadas por su lunes (`euskera_weekly_lessons`), el historial de ánimo (`euskera_mood_history`), el glosario personal con sus notas de voz (`euskera_personal_glossary`), la programación del repaso espaciado (`euskera_review_schedule`), las evidencias y valoraciones de los objetivos (`euskera_objective_evidence`, `euskera_objective_self_assessment`), la última sesión (`euskera_last_session_at`) y los apuntes por día (`euskera_notes_<día>`, `euskera_vocab_<día>`).
- **Calidad y pruebas:** 60 pruebas unitarias con `node:test` (`npm test`), validación estática `tsc --noEmit` (`npm run lint`) y compilación Vite (`npm run build`). La verificación en navegador se ha hecho manualmente; no hay pruebas E2E automatizadas.

---

## 5. Requisitos No Funcionales

1. **Rendimiento y respuesta inmediata:** Operaciones gramaticales, filtros de cuaderno/glosario, cálculos de calibración y generación de medallas ejecutados en cliente sin latencia de red obligatoria.
2. **Accesibilidad y ergonomía visual:** Alto contraste sobre papel crema (`#FBF9F4`), tipografía legible, atributos `aria-*`, controles por teclado (`Esc` en modales/pausa) y numeración tabular en cronómetros y métricas.
3. **Impresión ecológica:** Plantillas A4 optimizadas en blanco y negro para evitar gasto de tóner/tinta.
4. **Resiliencia sin API externa:** La plataforma opera al 100 % incluso sin clave de API de pago gracias al motor pedagógico local y la generación procedural de imágenes Canvas/SVG.

---

## 6. Supuestos, Restricciones y Fuera de Alcance

### Supuestos y Restricciones
- El usuario declinó la configuración de clave API de pago para modelos generativos externos; por ello, la generación de imágenes de medallas digitales se implementó de forma **local y determinista mediante Canvas 2D + SVG** (sin llamadas a APIs de pago ni credenciales expuestas).
- La persistencia del progreso entre recargas (perfil, lecciones, tareas, glosario, ánimo y apuntes) se realiza en el almacenamiento local del navegador (`localStorage`), sin requerir servidor de base de datos ni autenticación en esta fase. Los datos solo existen en ese navegador.
- Una instalación nueva empieza sin datos: perfil sin nombre y con 0 lecciones, gráfico y glosario vacíos y las tres tareas pendientes.
- La adaptación parte del perfil que elige el alumno y de su registro de ánimo. La plataforma no mide señales fisiológicas, por lo que se describe como **adaptativa** y no como neuroadaptativa en sentido técnico. La evidencia de cada apoyo está en `revision_evidencia.md`.

### Fuera de Alcance (Versión 1.2)
- Autenticación multiusuario, cuentas en la nube y sincronización entre dispositivos.
- Generación de imágenes rasterizadas en la nube mediante modelos de pago externos.
- Evaluaciones oficiales certificadas (HABE / EGA) o niveles B1–C2.
- Aplicación móvil nativa (actualmente aplicación web responsiva para escritorio, tableta y móvil).

---

## 7. Entregables del Proyecto

1. Código fuente completo de la aplicación web React + TypeScript (`src/`).
2. Suite de 60 pruebas unitarias (`src/utils/euskeraGrammar.test.ts`, `src/utils/spacedReview.test.ts` y `src/utils/courseObjectives.test.ts`): lógica lingüística (ergativo, inspector de oraciones y numeración vigesimal), apoyos adaptativos, medallas, progreso por semanas reales, glosario, persistencia del perfil y de las tareas, repaso espaciado, objetivos de la unidad y control del lenguaje que ve el alumno.
3. Build de producción compilado y validado (`npm run build`, `npm test` y `tsc --noEmit`).
4. Documento de Alcance del Proyecto (`documento_alcance.md`).
5. Revisión de evidencia de las adaptaciones (`revision_evidencia.md`).
6. Análisis psicopedagógico de funciones para el aprendizaje de una segunda lengua (`analisis_psicopedagogico.md`).
7. Base de conocimientos de euskera batua (`base_conocimiento/`): capítulos, `indice.json`, reglas en JSON y diccionario en red (§3.5).
