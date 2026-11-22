# Revisión de evidencia: Euskera mágico

**Fecha:** 16 de noviembre de 2026
**Qué cubre:** cada adaptación que la plataforma aplica hoy (código actual y documento de alcance), contrastada con la investigación publicada. Para cada una: veredicto, evidencia y qué hacer.

**Cómo se hizo:** búsqueda bibliográfica en una sola sesión; no es una revisión sistemática. La mayoría de los estudios se comprobó por su resumen o por resúmenes secundarios, no por el texto completo. Donde las cifras difieren entre fuentes, se indica. Antes de citar un dato en una publicación o ante terceros, conviene leer el original.

## Escala de veredictos

| Veredicto | Significado |
| :--- | :--- |
| **Respaldada** | La evidencia apoya la adaptación tal como está. Mantener. |
| **Respaldada con matices** | La idea está respaldada, pero la forma actual o el contexto de los estudios piden ajustes. |
| **Evidencia débil** | Estudios escasos, pequeños o contradictorios. Ofrecer como opción, no imponer. |
| **Sin respaldo** | No hay evidencia que la sostenga tal como se formula. Reformular o retirar. |
| **Contraria** | Contradice la evidencia o una norma aplicable. Cambiar. |
| **Ausente** | No existe en la plataforma, pero tiene respaldo sólido. Añadir. |

## Resumen

- **Lo que más pesa está ausente.** Las dos técnicas de aprendizaje con mejor evidencia, el repaso espaciado y la práctica de recuperación, apenas están: los ejercicios preguntan, pero solo sobre lo visto ese día, y no hay repaso en días posteriores. *Corregido el 16-11-2026: hay repaso espaciado con respuesta escrita (sección 5).*
- **Algunas de las adaptaciones más visibles van en contra de la evidencia:** las cuentas atrás simultáneas, el modo Intensivo que quita tiempo y el lenguaje neurocientífico dirigido al alumno.
- **El núcleo de apoyo ejecutivo está bien orientado:** pasos únicos, pistas en el momento de actuar, pausa sin pérdida y error sin culpa tienen respaldo.
- **La adaptación por perfil fijo es la parte más débil.** Lo que tiene respaldo es adaptar según el desempeño medido, y la poca investigación con adultos con TDAH que aprenden idiomas subraya lo distinto que es cada caso.

| Veredicto | Adaptaciones |
| :--- | :--- |
| Respaldada | Pistas en el momento de actuar · pausa que congela los relojes · error sin culpa · modo foco · inspector de ergativo |
| Respaldada con matices | Paso único y micro-sprints · insignias y medallas · tutor de IA · práctica de recuperación dentro de la sesión |
| Evidencia débil | Habla privada antes de cada sprint · pausas de respiración · ánimo como única señal · perfiles por diagnóstico · retos de altas capacidades · modelo general de IA en euskera |
| Sin respaldo | Modo Intensivo · *corregidos el 16-11-2026:* término «neuroadaptativo», lenguaje neurocientífico ante el alumno y pistas «kinestésicas» |
| Contraria | Varios cronómetros visibles · densidad y letra pequeña · contraste bajo · animaciones sin control · pronunciación figurada z→s y voz castellana · «zu» como plural cortés |
| Ausente | Criterio de dominio · *añadido el 16-11-2026:* repaso espaciado · ajustes de tiempo y sensoriales · currículo alineado con el HEOC · perfil del adulto con sobrecarga |

## 1. Terminología y lenguaje científico

| Adaptación | Veredicto | Evidencia | Qué hacer |
| :--- | :--- | :--- | :--- |
| Presentar la plataforma como «neuroadaptativa» | Sin respaldo · **corregido** (16-11-2026) | En la literatura, una tecnología neuroadaptativa se adapta al estado cognitivo o afectivo del usuario a partir de señales cerebrales implícitas, normalmente mediante interfaces cerebro-ordenador pasivas (Zander y Kothe, 2011; [Zander et al., 2016][zander2016]; [Krol et al., 2018][krol2018]). La plataforma no mide ninguna señal fisiológica: se adapta a un perfil autodeclarado y a una pregunta de ánimo. | Usar «adaptativa» o «diseñada para TDAH y sobrecarga cognitiva». Reservar «neuroadaptativa» para cuando se mida algo. **Hecho:** los comentarios del código y el documento de alcance la describen como adaptativa y aclaran que no mide señales fisiológicas. **Pendiente:** dos archivos conservan «neuro» en el nombre (`neuroAdaptive.ts`, `NeuroAdaptivePanel.tsx`), algo que el alumno no ve. |
| Frases neurocientíficas en los textos que lee el alumno (texto anterior): «Neuroplasticidad consolidada» tras cuatro sprints, «fortalece las vías sinápticas», «exterioriza el control inhibitorio de la corteza prefrontal» y «sostener el circuito dopaminérgico» en las instrucciones del tutor | Sin respaldo · **corregido** (16-11-2026) | Ninguna de estas afirmaciones se mide ni puede medirse en la plataforma. Es el patrón de los neuromitos educativos: estaban muy extendidos entre docentes, y saber más sobre el cerebro no protegía de creerlos ([Dekker et al., 2012][dekker2012]). La teoría del déficit de transferencia dopaminérgica explica por qué en el TDAH se prefieren las recompensas inmediatas; es una hipótesis teórica, no una prueba de que una insignia «active la dopamina» ([Tripp y Wickens, 2008][tripp2008]). | Describir conductas, no procesos cerebrales: «Has completado 4 de 4 ejercicios», «Esta pista te recuerda el orden de la frase». Dejar la base teórica, con citas, en la documentación interna. **Hecho:** cada sprint termina con un mensaje sobre lo que ha hecho el alumno, «¿Por qué funciona esta regla?» explica la gramática, se retiró la jerga del mismo tipo («control inhibitorio», «atención ejecutiva») y un test impide que vuelva. |

## 2. Apoyos a la función ejecutiva

| Adaptación | Veredicto | Evidencia | Qué hacer |
| :--- | :--- | :--- | :--- |
| Un único paso predecidido y micro-sprints de 2 a 4 minutos | Respaldada con matices | Los dos ensayos de referencia en TDAH adulto enseñan a dividir tareas y planificar. TCC con 86 adultos ya medicados: 53 % de respondedores frente a 23 % ([Safren et al., 2010][safren2010]). Terapia grupal de gestión del tiempo, organización y planificación con 88 adultos: OR 5,41 ([Solanto et al., 2010][solanto2010]). Barkley propone externalizar la información y el tiempo ([Barkley][barkley]). En aprendizaje multimedia, segmentar en partes que el alumno avanza a su ritmo tiene efectos de tamaño medio, en torno a d = 0,7 ([Mayer, 2014][mayer2014]). **Matices:** los ensayos evalúan programas con terapeuta, no una aplicación, y la segmentación funciona cuando el ritmo lo marca el alumno, no un reloj. | Mantener. Que el alumno avance cuando termine, no cuando se agote el tiempo; duración orientativa y ajustable. |
| Tarjetas de pista en el momento de actuar | Respaldada | Es el principio de intervenir «en el punto de ejecución» de [Barkley][barkley], y encaja con la teoría de la carga cognitiva: los principiantes necesitan apoyo explícito ([Sweller et al., 2019][sweller2019]). Ese mismo apoyo estorba cuando el alumno ya domina el contenido: es el efecto de inversión por pericia ([Kalyuga, 2007][kalyuga2007]). | Mantener y retirar las pistas a medida que el alumno acierta sin ellas. |
| Panel de «habla privada»: leer tres frases en voz alta antes de cada sprint (se puede omitir con un botón) | Evidencia débil | El entrenamiento en autoinstrucciones procede de estudios con niños hiperactivos, con una generalización escasa e inconsistente; las revisiones concluyen que por sí solo no basta (Abikoff, 1985; [revisión de 1992][selfinstr1992]). No encontré estudios con adultos. Además, añade un paso antes de empezar, que es justo lo que se quiere reducir. | Hacerlo opcional, desactivado por defecto tras las primeras sesiones. |
| Pausa que congela todos los relojes y resume dónde estabas | Respaldada | Las pautas de accesibilidad exigen que el usuario pueda desactivar, ajustar o ampliar cualquier límite de tiempo ([WCAG 2.2.1][wcag221]) y que no pierda su trabajo por un límite de tiempo ([W3C COGA][coga]). | Mantener. Funciona más como requisito de accesibilidad que como terapia. |
| Micro-pausas de respiración 4-4-4 (30 s) o de mirar a lo lejos | Evidencia débil | Un metaanálisis de micro-pausas (22 muestras, 2.335 personas) halló más vigor (d = 0,36) y menos fatiga (d = 0,35), pero ninguna mejora significativa del rendimiento (d = 0,16), salvo en tareas poco exigentes; las pausas más largas rendían más ([Albulescu et al., 2022][albulescu2022]). La respiración lenta tiene correlatos fisiológicos documentados ([Zaccaro et al., 2018][zaccaro2018]), pero los estudios de una sola sesión sobre la atención son pocos y pequeños. En TDAH adulto, la atención plena muestra efectos pequeños o moderados que se reducen frente a controles activos (Cairncross y Miller, 2016; [revisión de 2019][mbi2019]; [metaanálisis de 2025][mbi2025]). | Mantener como opción de bienestar, saltable y sin presentarla como mejora cognitiva. |
| Modos de velocidad: Relajado (1,5× de tiempo), Enfocado e Intensivo (0,75× de tiempo y menos pausas) | Sin respaldo (Intensivo) | La presión de tiempo sigue una U invertida y perjudica cuando es alta ([estudio con temporizadores visibles][timer2023]). Afecta sobre todo a problemas difíciles y poco practicados que cargan la memoria de trabajo ([investigación sobre bloqueo bajo presión][choking]): exactamente la situación de un principiante ante el ergativo. No encontré evidencia de que acortar el tiempo sea un reto útil para altas capacidades. | Dar más tiempo (Relajado) está bien. Sustituir Intensivo por más dificultad o variedad, no por menos tiempo. |
| Tres cuentas atrás visibles a la vez: clase de 45 min, fase y sprint ([ClassroomView.tsx:132](src/components/ClassroomView.tsx:132)) | Contraria | [WCAG 2.2.1][wcag221] pide poder desactivar o ampliar los límites de tiempo, y la guía [W3C COGA][coga] pide evitar los tiempos que generan presión. Varias referencias de tiempo a la vez son carga extrínseca: información que no forma parte de lo que se aprende ([Sweller et al., 2019][sweller2019]). En un estudio con niños, un único temporizador visible redujo la ansiedad sin perjudicar el rendimiento ([estudio con temporizadores visibles][timer2023]): el problema no es el reloj, sino que haya tres y no se puedan quitar. | Una sola referencia de tiempo, opcional y que el alumno pueda ocultar. |
| Insignias por racha de sprints, barra de impulso y medallas por número de lecciones | Respaldada con matices | La gamificación tiene efectos pequeños: g = 0,49 en aprendizaje, 0,36 en motivación y 0,25 en conducta, estos dos últimos poco estables entre estudios ([Sailer y Homner, 2020][sailer2020]). La preferencia por recompensas inmediatas en el TDAH apoya dar retroalimentación inmediata ([Tripp y Wickens, 2008][tripp2008]). Pero las recompensas tangibles y esperadas reducen la motivación intrínseca ([Deci, Koestner y Ryan, 1999][deci1999]). | Priorizar recompensas informativas (qué has aprendido, qué dominas ya) frente a insignias, y permitir ocultarlas. |
| Error sin culpa: «Dato de calibración» en lugar de «está mal» | Respaldada | La retroalimentación sobre la tarea y el proceso es la que más ayuda; la dirigida a la persona, la que menos ([Hattie y Timperley, 2007][hattie2007]). En un metaanálisis de 607 efectos, más de un tercio de las intervenciones de retroalimentación empeoraron el rendimiento, sobre todo las que desvían la atención hacia uno mismo ([Kluger y DeNisi, 1996][kluger1996]). [Shute (2008)][shute2008] recomienda centrarse en la tarea y evitar la retroalimentación controladora. | Mantener. Revisar los elogios genéricos («Oso ondo egina!») para que digan qué se hizo bien. |
| Registro de ánimo al terminar, que fija el ritmo de la clase siguiente | Evidencia débil | Una única pregunta de autoinforme es un instrumento aceptado si mide el esfuerzo mental: la escala de 9 puntos de [Paas (1992)][paas1992]. No encontré respaldo para usar una sola respuesta de ánimo como única señal de adaptación. | Añadir la pregunta de esfuerzo mental y combinarla con datos de desempeño (aciertos, tiempo, pistas usadas) antes de ajustar nada. |

## 3. Perfiles de alumno

| Adaptación | Veredicto | Evidencia | Qué hacer |
| :--- | :--- | :--- | :--- |
| Tres perfiles fijos según diagnóstico autodeclarado | Evidencia débil | Adaptar la enseñanza a un «tipo» de alumno no tiene respaldo en el caso más estudiado, los estilos de aprendizaje ([Pashler et al., 2008][pashler2008]). El diseño universal para el aprendizaje (baja carga y opciones para todos) mejora el proceso, aunque su efecto en los resultados está menos demostrado ([Capp, 2017][capp2017]; [Almeqdad et al., 2023][almeqdad2023]). La adaptación que sí funciona es la basada en el desempeño: los tutores inteligentes elevan las puntuaciones una mediana de 0,66 desviaciones típicas, mucho menos en pruebas estandarizadas ([Kulik y Fletcher, 2016][kulik2016]). En adultos con TDAH que aprenden idiomas, la experiencia es muy heterogénea y cada persona desarrolla sus propias estrategias ([Köder et al., 2024][koder2024]). | Baja carga por defecto para todos, ajustes por dimensión (duración, ritmo, recompensas visibles, sonido) y adaptación por desempeño. El perfil puede proponer los ajustes iniciales, no fijarlos. |
| Retos de altas capacidades (lingüística comparada, etnomatemática, mitología), en castellano | Evidencia débil | La investigación sobre doble excepcionalidad reconoce que se sabe poco sobre intervenciones eficaces ([Foley-Nicpon et al., 2011][foley2011]). Una revisión de 2025 encontró que los alumnos con altas capacidades y TDAH se diferencian de sus pares con altas capacidades sobre todo en velocidad de procesamiento ([Rizzo et al., 2025][rizzo2025]). | Ofrecer una prueba previa para saltar lo ya dominado (consecuencia directa del efecto de inversión por pericia, [Kalyuga, 2007][kalyuga2007]) y retos también en euskera. |
| Adulto con sobrecarga cognitiva | Ausente | El documento de alcance lo menciona, pero no hay perfil para él, y el perfil «Estándar» muestra todas las herramientas a la vez. La teoría de la carga cognitiva predice que eso perjudica a cualquier principiante ([Sweller et al., 2019][sweller2019]). | Cubrirlo con la baja carga por defecto propuesta arriba. |
| Privacidad del perfil y del ánimo | Requisito | Los datos sobre salud mental son datos de salud en el RGPD (art. 4.15 y considerando 35), una categoría especial con protección reforzada ([art. 9][gdpr9]; [ICO][ico]). El Tribunal de Justicia de la UE interpreta el concepto de forma amplia ([asunto C-21/23][cjeu2023]). Que un perfil «TDAH» autodeclarado cuente como dato de salud es mi lectura de estas fuentes, no algo que digan expresamente. Hoy todo queda en el navegador. | Si algún día se sincroniza con un servidor: consentimiento explícito (art. 9.2.a), guardar lo mínimo y permitir borrar el perfil. |

## 4. Interfaz y carga cognitiva

| Elemento | Veredicto | Evidencia | Qué hacer |
| :--- | :--- | :--- | :--- |
| Modo foco: ocultar lo que no es el paso actual | Respaldada | Principio de coherencia: quitar material accesorio mejora el aprendizaje en casi todos los experimentos, con un efecto mediano en torno a 0,86 ([Mayer, 2014][mayer2014]). Los «detalles seductores», interesantes pero irrelevantes, perjudican con un efecto pequeño o mediano ([Rey, 2012][rey2012]). | Mantener y llevarlo más lejos: con el modo foco activo, la pantalla del aula muestra más de 40 botones (contando la cabecera). |
| Densidad: 107 usos de letra de 10-11 px y 246 de 12 px en los componentes, rótulos dobles euskera/castellano, varios paneles abiertos | Contraria | Va contra el principio de coherencia ([Mayer, 2014][mayer2014]) y contra la guía [W3C COGA][coga], que pide reducir lo que hay que procesar a la vez. No existe un tamaño mínimo «científico»; [WCAG 2.2][wcag22] exige poder ampliar el texto al 200 % sin perder contenido. | Base de 16 px, una acción principal por pantalla y el castellano como apoyo que se despliega, no duplicado en cada rótulo. |
| Contraste del gris claro #ADA493 sobre el fondo crema (7 usos, entre ellos el pie de página) | Contraria | Da 2,35:1; [WCAG 2.2][wcag22] pide 4,5:1 para texto normal. El gris de texto secundario #66625C sí cumple (5,76:1). | Sustituir #ADA493 en texto. |
| Animaciones continuas (punto que late en el cronómetro) sin respetar la preferencia de movimiento reducido, y audio que suena solo tras cada respuesta del tutor ([ClassroomView.tsx:477](src/components/ClassroomView.tsx:477)) | Contraria | El contenido que se mueve solo durante más de 5 segundos debe poder pausarse ([WCAG 2.2.2][wcag222]), y la animación no esencial debe poder desactivarse, por ejemplo respetando `prefers-reduced-motion` ([WCAG 2.3.3][wcag233]). Para el audio automático no busqué evidencia específica: la recomendación es de práctica habitual. | Panel de ajustes: movimiento, sonido, tamaño de letra y contraste. Audio bajo demanda por defecto. |

## 5. Aprendizaje

| Elemento | Veredicto | Evidencia | Qué hacer |
| :--- | :--- | :--- | :--- |
| Repaso espaciado entre días | Ausente · **añadido** (16-11-2026) | Es una de las dos técnicas de «alta utilidad» de [Dunlosky et al. (2013)][dunlosky2013]. El metaanálisis de [Cepeda et al. (2006)][cepeda2006], con 839 comparaciones, muestra que el intervalo óptimo entre repasos crece con el tiempo durante el que se quiere recordar. En la plataforma, «repetición espaciada» solo aparece como descripción del miércoles. | Programar repasos de las palabras del glosario y de las estructuras con intervalos crecientes. Es la mejora con más evidencia de toda la revisión. **Hecho:** las palabras del glosario y siete estructuras de ergativo vuelven a los 1, 2, 4, 8, 16 y 32 días; acertar sube un nivel y olvidar devuelve la tarjeta al día siguiente. El panel principal anuncia lo que toca cada día, en sesiones de hasta 10 tarjetas sin cronómetro ([spacedReview.ts](src/utils/spacedReview.ts)). **Sin evaluar:** su efecto con alumnos reales. |
| Práctica de recuperación (responder en vez de releer) | Respaldada con matices · **ampliada** (16-11-2026) | Es la otra técnica de «alta utilidad» ([Dunlosky et al., 2013][dunlosky2013]). Beneficia a universitarios con TDAH tanto como a sus compañeros ([Knouse et al., 2016 y 2020][knouse]); un estudio con textos no encontró beneficio, y otro concluye que ayuda, pero no compensa una codificación inicial pobre en alumnos sin medicación ([Minear et al., 2023][minear2023]). Los sprints y los ejercicios de huecos ya son recuperación, pero solo de lo visto ese día y casi siempre eligiendo entre opciones. | Unirla al repaso espaciado e incluir respuestas escritas, no solo de elección. **Hecho:** en el repaso el alumno escribe la forma, a menudo como hueco en la frase de clase. Un despiste de una letra cuenta como «casi» y no hace perder nivel, pero una diferencia en la -k del ergativo cuenta como ajuste, porque es justo lo que se practica. |
| «Lección completada» equivale a cerrar la clase | Ausente · **parcial** (16-11-2026) | Los sistemas que adaptan según el desempeño son los que muestran efectos ([Kulik y Fletcher, 2016][kulik2016]). | Dar una lección por completada cuando el alumno logra sus objetivos, y usar esos datos para adaptar. **Hecho en parte:** los objetivos de la unidad 1 tienen criterio de dominio (acertar en dos días distintos, con el último intento correcto) a partir de la práctica real; el contador de lecciones sigue sumando al cerrar la clase. |
| Pistas «kinestésicas» en las tarjetas | Sin respaldo (si se presentan como estilo) · **corregido** (16-11-2026): en pantalla nunca se presentaron como estilo, y el campo interno pasó a llamarse `slotHint` | No hay evidencia de que adaptar la enseñanza a un estilo visual, auditivo o kinestésico mejore el aprendizaje ([Pashler et al., 2008][pashler2008]). | Conservar el contenido, renombrado como «pista», sin aludir a estilos de aprendizaje. |
| Sesión fija de 45 minutos y agenda fija de seis días | Sin evaluar | No encontré evidencia sobre esa duración concreta. Lo que sí está respaldado es repartir el repaso en varios días ([Cepeda et al., 2006][cepeda2006]). | Hacer ajustable la duración de la sesión. |

## 6. Tutor de IA

| Elemento | Veredicto | Evidencia | Qué hacer |
| :--- | :--- | :--- | :--- |
| Tutor conversacional que hace de profesor | Respaldada con matices | Un tutor de IA diseñado con principios pedagógicos, que no da la respuesta directa, más que duplicó la ganancia mediana frente a una clase de aprendizaje activo en un ensayo cruzado con 194 estudiantes de física ([Kestin et al., 2025][kestin2025]). Sin salvaguardas ocurre lo contrario: unos 1.000 estudiantes de secundaria practicaron mejor con GPT-4 pero rindieron peor en el examen; con un tutor con salvaguardas rindieron igual que el grupo control ([Bastani et al., 2025][bastani2025]). | Diseñarlo para guiar, no para resolver: pistas graduadas, nunca la respuesta a la primera y preguntas de comprobación. |
| Modelo de IA general para conversar en euskera | Evidencia débil | Los modelos generales rinden de forma desigual en euskera. Latxa, del centro HiTZ, se acerca a GPT-4 Turbo en competencia lingüística, pero queda por detrás en comprensión lectora y en conocimiento ([Etxaniz et al., 2024][latxa2024]). Hoy el tutor de la plataforma es un motor local con respuestas fijas, y la conexión con Gemini no funciona tal como está configurada. | Validar el modelo elegido con las pruebas de euskera de Latxa, filtrar sus frases con el analizador de ergativo, apoyarse en un banco de frases verificadas y prever revisión humana. |

## 7. Rigor lingüístico

| Elemento | Veredicto | Evidencia | Qué hacer |
| :--- | :--- | :--- | :--- |
| Inspector de ergativo y práctica intensiva de NOR y NORK | Respaldada | El ergativo es una dificultad conocida para hablantes de castellano. En un estudio con potenciales evocados, los no nativos cometieron más errores con el ergativo, que el castellano no tiene, que con el dativo, que sí tiene ([Zawiszewski et al.][erp]). Omitir la marca es el error típico en adultos bilingües ([Rodríguez-Ordóñez][rodriguez]) y también en niños que adquieren el euskera ([Huarte, 2007][huarte2007]). | Mantener. Es la herramienta mejor alineada con una dificultad real. |
| Pronunciación figurada que escribe la z como «s» (por ejemplo [gi-só-na], en [euskeraGrammar.ts:285](src/utils/euskeraGrammar.ts:285)) y voz castellana cuando no hay voz vasca ([speechSynthesis.ts:53](src/utils/speechSynthesis.ts:53)) | Contraria | La norma de pronunciación cuidada de Euskaltzaindia (EBAZ, norma 87, 1998) prefiere distinguir s/z y ts/tz en el registro cuidado y rechaza la z a la castellana ([Euskaltzaindia][ebaz]). Una voz castellana no puede producir esas distinciones, que son justo el tema de la clase del martes. Existen voces neuronales en euskera, por ejemplo Ainhoa y Ander en Azure desde 2022 ([Microsoft, 2022][azure2022]); no comprobé si siguen disponibles. | Usar voz vasca o audio grabado por hablantes, y revisar la pronunciación figurada con un sistema que distinga las sibilantes. |
| «Zu» etiquetado como «2.ª pl. (cortés) / Usted» ([euskeraGrammar.ts:397](src/utils/euskeraGrammar.ts:397)) | Contraria | *Zu* era originalmente plural ([ICHL 26][ichl]), pero hoy es la segunda persona del singular no marcada: la mayoría de hablantes solo usa *zu*, y *hi* es la forma familiar ([Lingüística y Literatura, 2021][lyl2021]). | Etiquetarlo como «2.ª sing. (tú)». |
| -r final doble ante sufijo (Ander → Anderrek, txakur → txakurrak) | Pendiente de fuente | Es la forma de uso habitual y la que la plataforma enseña desde la última corrección, pero en esta búsqueda no encontré la norma escrita. | Confirmarla en la gramática de Euskaltzaindia antes de darla por cerrada. |
| Secuencia del curso, que hoy arranca con el ergativo | Ausente | HABE organiza la enseñanza de euskera a adultos en el HEOC, con niveles A1 a C2 divididos en subniveles (A1A1…) y referidos al MCER ([BOPV, 2015][heoc2015]; [HABE, 2026][habe2026]). | Alinear objetivos y orden de contenidos con el HEOC, con ayuda de un especialista. |

## 8. Prioridades

1. **Retirar el lenguaje neurocientífico y el término «neuroadaptativo».** Coste bajo y mucho riesgo de credibilidad si se mantiene. *Hecho el 16-11-2026 en la plataforma y en el documento de alcance.*
2. **Añadir repaso espaciado con práctica de recuperación.** Es lo que más evidencia tiene detrás. *Hecho el 16-11-2026 para palabras del glosario y estructuras de ergativo.*
3. **Simplificar el aula:** una sola referencia de tiempo opcional, Intensivo como más dificultad, baja carga por defecto, panel de ajustes, contraste y movimiento.
4. **Medir y adaptar por desempeño:** aciertos, tiempo, pistas usadas y esfuerzo mental por sprint; retirar las pistas con el dominio.
5. **Corregir lo lingüístico:** «zu», pronunciación figurada y voz vasca; confirmar la -r doble; revisión de todo el contenido por un especialista en euskera.
6. **Montar el tutor de IA con salvaguardas** y validarlo en euskera.
7. **Evaluar con alumnos reales:** retención a una semana, finalización de sesiones y esfuerzo percibido.

## 9. Límites de esta revisión

- Una sola sesión de búsqueda, no una revisión sistemática.
- La mayoría de los estudios se comprobó por su resumen o por resúmenes secundarios. Algunas cifras varían entre fuentes: los tamaños de efecto de los principios de Mayer cambian entre ediciones, y la caída del 17 % en el estudio de Bastani solo aparece en la versión previa a la publicación.
- La mayor parte de la evidencia viene de niños, universitarios o tareas de laboratorio. La investigación sobre adultos con TDAH que aprenden idiomas es escasa y se basa sobre todo en cuestionarios ([Köder et al., 2024][koder2024]).
- No busqué evidencia sobre el recordatorio a las 48 horas, las fichas imprimibles ni la agenda semanal.

## Fuentes

**Terminología y neurociencia**

- Zander, T. O. y Kothe, C. (2011). Towards passive brain–computer interfaces. *Journal of Neural Engineering*, 8(2), 025005.
- Zander, T. O., Krol, L. R., Birbaumer, N. P. y Gramann, K. (2016). Neuroadaptive technology enables implicit cursor control based on medial prefrontal cortex activity. *PNAS*. [PDF][zander2016]
- Krol, L. R., Andreessen, L. M. y Zander, T. O. (2018). Passive brain–computer interfaces. En *Brain–Computer Interfaces Handbook*. CRC Press. [Capítulo][krol2018]
- Dekker, S., Lee, N. C., Howard-Jones, P. y Jolles, J. (2012). Neuromyths in education: Prevalence and predictors of misconceptions among teachers. *Frontiers in Psychology*, 3, 429. [Artículo][dekker2012]
- Tripp, G. y Wickens, J. R. (2008). Dopamine transfer deficit: A neurobiological theory of altered reinforcement mechanisms in ADHD. *Journal of Child Psychology and Psychiatry*. [PubMed][tripp2008]

**TDAH y función ejecutiva**

- Safren, S. A. et al. (2010). Cognitive behavioral therapy vs relaxation with educational support for medication-treated adults with ADHD and persistent symptoms. *JAMA*, 304(8), 875–880. [Resumen][safren2010]
- Solanto, M. V. et al. (2010). Efficacy of meta-cognitive therapy for adult ADHD. *American Journal of Psychiatry*, 167(8), 958–968. [PubMed][solanto2010]
- Barkley, R. A. Principios para el manejo de los déficits de función ejecutiva (esquema de curso de formación continua; desarrollados en *Executive Functions*, 2012, y *Taking Charge of Adult ADHD*, 2010). [Esquema][barkley]
- Abikoff, H. (1985). Efficacy of cognitive training interventions in hyperactive children: A critical review. *Clinical Psychology Review*, 5(5), 479–512.
- Revisión sobre intervenciones de autoinstrucción y autocontrol en TDAH. *School Psychology Review* (1992). [Registro][selfinstr1992]
- Albulescu, P. et al. (2022). «Give me a break!» A systematic review and meta-analysis on the efficacy of micro-breaks. *PLOS ONE*, 17(8), e0272460. [Artículo][albulescu2022]
- Zaccaro, A. et al. (2018). How breath-control can change your life: A systematic review on psycho-physiological correlates of slow breathing. *Frontiers in Human Neuroscience*, 12, 353. [PDF][zaccaro2018]
- Cairncross, M. y Miller, C. J. (2016). The effectiveness of mindfulness-based therapies for ADHD: A meta-analytic review. *Journal of Attention Disorders*.
- Behavioral and cognitive impacts of mindfulness-based interventions on adults with ADHD: A systematic review (2019). [PMC][mbi2019]
- Mindfulness-based interventions for adults with ADHD: A systematic review and meta-analysis (2025). [PMC][mbi2025]
- Estudio sobre temporizadores visibles, ansiedad y rendimiento en matemáticas con niños de 7 a 9 años (Universidad de Lieja). [Manuscrito][timer2023]
- Investigación sobre el bloqueo bajo presión en matemáticas (línea de S. Beilock; tesis en Michigan State University). [Tesis][choking]

**Recompensas y retroalimentación**

- Sailer, M. y Homner, L. (2020). The gamification of learning: A meta-analysis. *Educational Psychology Review*, 32, 77–112. [Repositorio][sailer2020]
- Deci, E. L., Koestner, R. y Ryan, R. M. (1999). A meta-analytic review of experiments examining the effects of extrinsic rewards on intrinsic motivation. *Psychological Bulletin*, 125(6), 627–668. [PDF][deci1999]
- Hattie, J. y Timperley, H. (2007). The power of feedback. *Review of Educational Research*, 77(1), 81–112. [PDF][hattie2007]
- Kluger, A. N. y DeNisi, A. (1996). The effects of feedback interventions on performance. *Psychological Bulletin*, 119(2), 254–284. [PDF][kluger1996]
- Shute, V. J. (2008). Focus on formative feedback. *Review of Educational Research*, 78(1), 153–189. [PDF][shute2008]
- Paas, F. (1992). Training strategies for attaining transfer of problem-solving skill in statistics. *Journal of Educational Psychology*, 84, 429–434 (escala de esfuerzo mental). [Ficha del instrumento][paas1992]

**Perfiles, adaptación y altas capacidades**

- Pashler, H., McDaniel, M., Rohrer, D. y Bjork, R. (2008). Learning styles: Concepts and evidence. *Psychological Science in the Public Interest*, 9(3), 105–119. [PubMed][pashler2008]
- Capp, M. J. (2017). The effectiveness of universal design for learning: A meta-analysis of literature between 2013 and 2016. *International Journal of Inclusive Education*. [Ficha][capp2017]
- Almeqdad, Q. I. et al. (2023). The effectiveness of universal design for learning: A systematic review of the literature and meta-analysis. *Cogent Education*. [Registro][almeqdad2023]
- Kulik, J. A. y Fletcher, J. D. (2016). Effectiveness of intelligent tutoring systems: A meta-analytic review. *Review of Educational Research*, 86(1). [Resumen][kulik2016]
- Köder, F., Rummelhoff, C. y Garraffa, M. (2024). Learning and using multiple languages: Experiences of adults with ADHD. *Ampersand*. [Repositorio][koder2024]
- Foley-Nicpon, M. et al. (2011). Empirical investigation of twice-exceptionality: Where have we been and where are we going? *Gifted Child Quarterly*, 55(1). [Registro][foley2011]
- Rizzo et al. (2025). Revisión sistemática sobre doble excepcionalidad. *Frontiers in Education*. [Artículo][rizzo2025]

**Privacidad**

- Reglamento General de Protección de Datos, artículo 9. [Texto][gdpr9]
- Information Commissioner's Office (Reino Unido). Special category data. [Guía][ico]
- Tribunal de Justicia de la UE, asunto C-21/23 (Lindenapotheke). [Sentencia][cjeu2023]

**Carga cognitiva, interfaz y accesibilidad**

- Sweller, J., van Merriënboer, J. J. G. y Paas, F. (2019). Cognitive architecture and instructional design: 20 years later. *Educational Psychology Review*, 31, 261–292. [Registro][sweller2019]
- Kalyuga, S. (2007). Expertise reversal effect and its implications for learner-tailored instruction. *Educational Psychology Review*, 19, 509–539. [PDF][kalyuga2007]
- Mayer, R. E. (2014). Research-based principles for designing multimedia instruction. [PDF][mayer2014]
- Rey, G. D. (2012). How seductive are decorative elements in learning material? *Journal of Educational Multimedia and Hypermedia*, 21(3), 257–283. [Registro][rey2012]
- W3C (2021). Making content usable for people with cognitive and learning disabilities (COGA). [Documento][coga]
- W3C. WCAG 2.2. [Norma][wcag22] · [2.2.1 Tiempo ajustable][wcag221] · [2.2.2 Poner en pausa, detener, ocultar][wcag222] · [2.3.3 Animación por interacciones][wcag233]

**Aprendizaje**

- Dunlosky, J. et al. (2013). Improving students' learning with effective learning techniques. *Psychological Science in the Public Interest*, 14(1), 4–58. [Nota de la APS][dunlosky2013]
- Cepeda, N. J. et al. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin*, 132(3), 354–380. [PubMed][cepeda2006]
- Knouse, L. E. et al. (2016) y Knouse, L. E., Rawson, K. A. y Dunlosky, J. (2020). Práctica de recuperación en universitarios con TDAH. *Learning and Instruction*, 68, 101330. [Perfil de la autora][knouse]
- Minear, M. et al. (2023). Práctica de recuperación en estudiantes con TDAH. *Frontiers in Psychology*. [Artículo][minear2023]

**Tutor de IA**

- Kestin, G. et al. (2025). AI tutoring outperforms in-class active learning. *Scientific Reports*, 15, 17458. [PMC][kestin2025]
- Bastani, H. et al. (2025). Generative AI without guardrails can harm learning. *PNAS*, 122(26), e2422633122. [Registro][bastani2025]
- Etxaniz, J. et al. (2024). Latxa: An open language model and evaluation suite for Basque. *ACL 2024*. [PDF][latxa2024]

**Euskera**

- Zawiszewski, A. et al. Estudio de potenciales evocados sobre el procesamiento del caso en euskera en nativos y no nativos. [PDF][erp]
- Rodríguez-Ordóñez, I. Omisión de la marca ergativa en hablantes adultos de euskera como segunda lengua. *BUCLD*. [PDF][rodriguez]
- Huarte, M. (2007). The acquisition of Basque ergative case: An experimental study. *ASJU*. [Artículo][huarte2007]
- Euskaltzaindia. Euskara batuaren ahoskera zaindua (EBAZ), norma 87 (1998), e informe de la Comisión de Pronunciación. [Informe][ebaz]
- Microsoft (2022). Nuevas voces neuronales, entre ellas eu-ES AinhoaNeural y AnderNeural. [Anuncio][azure2022]
- Comunicación del ICHL 26 sobre la reconstrucción de los pronombres vascos. [PDF][ichl]
- Formas de tratamiento en euskera: *hi* y *zu*. *Lingüística y Literatura* (2021). [Artículo][lyl2021]
- Orden de 2015 sobre la estructura del currículo de euskaldunización de adultos (HEOC). BOPV. [PDF][heoc2015]
- Resolución de HABE para la acreditación de los niveles A1 y A2, curso 2025-2026. BOPV (2026). [PDF][habe2026]

[zander2016]: https://opus.lib.uts.edu.au/bitstream/10453/130166/1/Zander-etal-2016-PNAS-NeuroadaptiveControl.pdf
[krol2018]: https://www.taylorfrancis.com/chapters/edit/10.1201/9781351231954-3/passive-brain%E2%80%93computer-interfaces-laurens-krol-lena-andreessen-thorsten-zander
[dekker2012]: https://www.frontiersin.org/articles/10.3389/fpsyg.2012.00429/full
[tripp2008]: https://pubmed.ncbi.nlm.nih.gov/18081766/
[safren2010]: https://sciencedaily.com/releases/2010/08/100824161434.htm
[solanto2010]: https://pubmed.ncbi.nlm.nih.gov/20231319/
[barkley]: https://continuingedcourses.net/course/adhd-in-adults-diagnosis-impairments-and-long-term-management/
[selfinstr1992]: https://informahealthcare.com/doi/ref/10.1080/02796015.1992.12085606
[albulescu2022]: https://doaj.org/article/c6f37b6ba159469296b2cb968b65505f
[zaccaro2018]: https://www.frontiersin.org/articles/10.3389/fnhum.2018.00353/pdf
[mbi2019]: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6476147/
[mbi2025]: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12440486/
[timer2023]: https://orbi.uliege.be/bitstream/2268/335096/1/ArticleNonAnonymous.docx
[choking]: https://d.lib.msu.edu/etd/32035/FULL_TEXT/view
[sailer2020]: https://opus.bibliothek.uni-augsburg.de/opus4/frontdoor/index/index/docId/109056
[deci1999]: https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf
[hattie2007]: https://www.uky.edu/~gmswan3/575/Hattie_Timperly_2007.pdf
[kluger1996]: https://albany.edu/faculty/ts460/pad634/Files/2361-KlugerDeNisiFeedbackcapHighlighted.pdf
[shute2008]: https://myweb.fsu.edu/vshute/pdf/shute%202008_b.pdf
[paas1992]: https://learninglab.uni-due.de/research-instrument/13339
[pashler2008]: https://pubmed.ncbi.nlm.nih.gov/26162104/
[capp2017]: https://www.readingrockets.org/resources/resource-library/effectiveness-universal-design-learning-meta-analysis-literature-between
[almeqdad2023]: https://digitallibrary.aau.ac.ae/handle/123456789/1051
[kulik2016]: https://journals.sagepub.com/doi/abs/10.3102/0034654315581420
[koder2024]: https://ueaeprints.uea.ac.uk/id/eprint/96402/
[foley2011]: https://iro.uiowa.edu/esploro/outputs/journalArticle/Empirical-investigation-of-twice-exceptionality-Where-have/9983993322702771
[rizzo2025]: https://www.frontiersin.org/articles/10.3389/feduc.2025.1696805/full
[gdpr9]: https://gdpr-text.com/en/read/article-9/
[ico]: https://ico.org.uk/for-organisations/guide-to-the-general-data-protection-regulation-gdpr/lawful-basis-for-processing/special-category-data/
[cjeu2023]: https://collab.dpa.gr/wp-content/uploads/2024/10/CJEU_C-21.23-Lindenapotheke_en.pdf
[sweller2019]: https://cris.maastrichtuniversity.nl/en/publications/cognitive-architecture-and-instructional-design-20years-later/
[kalyuga2007]: https://www.uky.edu/~gmswan3/EDC608/Kalyuga2007_Article_ExpertiseReversalEffectAndItsI.pdf
[mayer2014]: https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf
[rey2012]: https://learntechlib.org/primary/p/39253
[coga]: https://www.w3.org/TR/coga-usable/
[wcag22]: https://www.w3.org/TR/WCAG22/
[wcag221]: https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html
[wcag222]: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide
[wcag233]: https://w3c.github.io/wcag/understanding/animation-from-interactions
[dunlosky2013]: https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html
[cepeda2006]: https://pubmed.ncbi.nlm.nih.gov/16719566/
[knouse]: https://scholars.richmond.edu/about/lknouse
[minear2023]: https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2023.1186566/full
[kestin2025]: https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/
[bastani2025]: https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html
[latxa2024]: https://aclanthology.org/2024.acl-long.799.pdf
[erp]: https://www.ehu.eus/HEB/KEPA/2010neurobilingualism_zawis_erdozia_laka3_final_web2.pdf
[rodriguez]: https://www.bu.edu/bucld/files/2015/06/Rodriguez.pdf
[huarte2007]: https://ojs.ehu.eus/index.php/ASJU/article/view/3890
[ebaz]: https://euskera-ikerketa.euskaltzaindia.eus/index.php/euskera/article/view/46
[azure2022]: https://techcommunity.microsoft.com/t5/ai-azure-ai-services-blog/azure-cognitive-services-releases-new-languages-and-voices-for/ba-p/3672286
[ichl]: https://www.uni-heidelberg.de/md/slav/forschung/tagungen/ichl26/ichl26_paper_58.pdf
[lyl2021]: https://revistas.udea.edu.co/index.php/lyl/article/view/345937/20816120
[heoc2015]: https://euskadi.eus/bopv2/datos/2015/08/1503558a.pdf
[habe2026]: https://www.euskadi.eus/bopv2/datos/2026/01/2600194e.pdf
