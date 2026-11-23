# Aula virtual · definición

**Fecha:** 18-11-2026, integrado el 23-11-2026 · **Estado:** borrador revisado (versión 5). Falta confirmar con los vídeos los colores de Biok, la versión exacta del modelo y cómo se ejecuta.
**Sustituye a / complementa:** el documento «Aula virtual» (notas de ideas), que queda como cantera. Aquí se decide qué entra, cómo y por qué.
**Relacionado:** «Matriz de pantallas» (área 1), «Hoy (pantalla de inicio)» y «Código de colores (prototipo)».

> **Integrado el 23-11-2026** con «Decisiones 19-11»: sin píldoras de fase, inicio de clase con la corrección del deber anterior, una sola mención de los pendientes, herramienta Cuaderno y «visibilidad sin castigo». También se ha quitado «modelo elegido», que está por decidir. Las decisiones posteriores viven en `_master_index.md`.

## 0. Decisiones tomadas (18-11-2026)

1. **Estructura:** las seis fases son la columna vertebral de la clase, pero **no se navegan**: arriba solo hay una línea sin botones («La regla · 3 de 6») (19-11). Dentro, **una conversación de chat** con el tutor.
2. **Aspecto:** chat de **burbujas con scroll**, como una conversación de siempre. Todo el historial se ve, pero **solo la última burbuja es interactiva** (botones activos); las anteriores quedan atenuadas.
3. **Quién lleva el hilo:** **la IA conversa con libertad dentro de cada fase**, como una profesora. El sistema solo la vigila (ver §5).
4. **Tutor:** la IA da la clase y la **base de conocimiento la complementa para que no se equivoque ni invente**. La base todavía no está conectada: el Aula se diseña contra un contrato (Anexo técnico) y no cambiará cuando se conecte. **Modelo: por decidir** (decisión 1 del alcance v2, 06-12-2026). Latxa-Llama-3.1-8B, que figuraba como elegido, rechaza en la prueba las 3 frases correctas.
5. **Color:** **el color lo pone Biok** (auxiliares y marcas); **los roles NORK/NORI/NOR se marcan con subrayado y etiqueta**, sin color propio. Detalle y tabla en «Código de colores (prototipo)» y §12. Los derechos no se tienen en cuenta mientras sea un prototipo personal.
6. **Perfil:** **ajustes por dimensión**, sin perfiles fijos (ver §9).
7. **Corrección: también en la conversación libre**, pero **ligera**: la profesora repite la forma habitual dentro de su respuesta, sin interrumpir, **solo cuando el sistema detecta un ajuste cubierto por una regla verificada**, y como máximo uno por mensaje. Al final de la clase se repasan los 3–5 ajustes principales (ver §8). Se puede cambiar a «solo al final» en los ajustes (§9).

## 1. Para qué sirve

Una clase de unos 45 minutos, con una profesora que es una IA, sobre una unidad. Al acabar, el alumno sabe qué ha aprendido, qué le cuesta y qué toca después.

**Pregunta que responde:** «¿Qué aprendo hoy?».

## 2. Principios del Aula

1. **Una burbuja activa.** La última es la única con botones; el historial queda visible y atenuado.
2. **Mensajes cortos, una sola cosa por mensaje.** Cada mensaje de la profesora termina en una pregunta o invitación a hacer algo. Nada de monólogos.
3. **El alumno avanza cuando termina, no cuando se agota el tiempo.** Las duraciones son orientativas.
4. **El euskera protagoniza; el castellano apoya.** La traducción es a demanda.
5. **La profesora no inventa gramática.** Cuando explica o corrige algo, lo hace con una regla verificada delante. Si no la tiene, lo dice y lo apunta como duda (§11).
6. **Visibilidad sin castigo** (19-11). Se habla de «ajustes», nunca de «mal». Lo no hecho se dice con fecha y sin adjetivos, una sola vez (ver «Inicio de clase», §4).
7. **Un solo control de tiempo** (la pausa), nunca varios cronómetros.
8. **Lenguaje sobre conducta, no sobre el cerebro.**

## 3. Anatomía de la pantalla

```
┌────────────────────────────────────────────────────────────┐
│ Puedo… decir quién hace algo          La regla · 3 de 6    │
│                                       ⏸ Pausa · Salir      │
├────────────────────────────────────────────────┬───────────┤
│                                                │ Consultar │
│  ○ Profesora: Kaixo! Hoy vemos quién hace algo │ Frase     │
│  ○ Tú:  Kaixo                                  │ Voz       │
│  (burbujas anteriores, atenuadas)              │ Mis cosas │
│                                                │ Cuaderno  │
│  ┌──────────────────────────────────────────┐  │ (una      │
│  │ ○ Profesora (activa)                     │  │  abierta  │
│  │  Anek ura edan du                        │  │  a la vez)│
│  │  [Ane][k] [ura] [edan du]                │  │           │
│  │  ¿Quién bebe agua?  ( Ane )  ( ura )     │  │           │
│  │            [ No lo entiendo ]            │  │           │
│  └──────────────────────────────────────────┘  │           │
├────────────────────────────────────────────────┴───────────┤
│ [ escribe o dicta ]          🎙  ▸ Respuestas rápidas       │
└────────────────────────────────────────────────────────────┘
```

| Zona | Contenido |
| :--- | :--- |
| Barra superior | Objetivo «Puedo…» del día, una línea de avance sin botones («La regla · 3 de 6»), pausa y «Salir y guardar» |
| Zona central | La conversación: burbujas atenuadas y, al final, la burbuja activa. Siempre se desplaza sola hasta la última |
| Zona inferior | Caja de respuesta (escribir o dictar), micrófono y respuestas rápidas |
| Panel lateral | Cinco herramientas agrupadas (ver §10); solo una abierta a la vez |

### Tipos de burbuja de la profesora

| Tipo | Qué muestra | Qué pide al alumno |
| :--- | :--- | :--- |
| Conversación | Una o dos frases; puede incluir una reformulación breve (§8) | Responder |
| Pregunta con opciones | Pregunta y botones de respuesta | Elegir |
| Ejemplo con piezas marcadas | Una frase con sus piezas gramaticales marcadas (§12) | Mirar y responder |
| Mini-ficha de regla | La regla en una o dos líneas y un ejemplo | Continuar |
| Ajuste (corrección) | Qué estaba bien, qué cambiar | Reformular |
| Resumen o cierre | Lo aprendido y lo que sigue | Confirmar |

## 4. Las seis fases

Las duraciones son orientativas y no se cuentan atrás.

| Fase | Orientativo | Qué hace la profesora | Qué se registra |
| :--- | :--- | :--- | :--- |
| Inicio | 3 min | Cuenta la corrección del deber anterior (ver abajo), menciona una sola vez los pendientes, presenta el objetivo «Puedo…» y hace 2–3 preguntas de recuperación de la clase anterior | Primer intento de cada pregunta; decisión sobre los pendientes |
| Texto | 8–10 min | Presenta un texto corto con glosas y comprueba la comprensión | Primer intento; glosas consultadas |
| La regla | 8–10 min | Guía al alumno a descubrir la regla con ejemplos y practica con corrección inmediata | Primer intento; ayudas usadas |
| Tarea | 12–15 min | Pone ejercicios que se resuelven en la clase (no son los deberes ni un botón; 19-11), conversa con el alumno sobre lo aprendido y **corrige con suavidad**: repite la forma habitual dentro de su respuesta cuando el sistema detecta un ajuste (§8) | Producciones; ajustes detectados y mostrados |
| Retroalimentación | 5 min | Es el momento final de la clase, no un botón: presenta los 3–5 ajustes más importantes y deja reformular | Reformulaciones; aciertos tras pista |
| Cierre | 3–5 min | Autoevaluación, palabras a guardar, deberes (con la fecha de entrega que fija el tutor) y repaso programado | Valoración; palabras guardadas |

- **Las fases son estructura, no navegación** (19-11): no hay botones de fase. No se salta hacia delante sin terminar la actual; si el alumno quiere repasar algo de una fase anterior, se lo pide al tutor (el «saltar lo que ya sé» llega más adelante, §14).
- La fase actual se guarda sola: al volver, se retoma en el mismo punto.

### Inicio de clase: el deber anterior y los pendientes (19-11)

1. **Corrección del deber anterior.** El tutor la cuenta al empezar: muestra lo que hay que ajustar, explica el porqué, da la forma habitual y **cita la lección donde se vio**, para repasarla. Si hay un patrón, lo comenta de forma colaborativa y ofrece una práctica corta (opcional).
2. **Una sola mención de los pendientes:** «Tienes 3 deberes de antes sin entregar… ¿los vemos hoy, los muevo o los dejamos?». Salidas: **Hacer ahora · Mover fecha · Dejarlo** (archivado; el tutor lo sabe). No se repite en cada clase.
3. **Si pasa varias veces,** el tutor lo trata como un patrón, con curiosidad: por ejemplo, propone tareas más cortas. **Pregunta antes de cambiar nada.**
4. **Consecuencia real, dicha con calma:** «Si no se entrega, no se puede corregir y esos fallos no se repasan». Sin rojo, sin «fuera de plazo» y sin adjetivos.

## 5. Cómo trabajan juntos la profesora (IA) y la base

**La imagen:** una profesora real con un plan de clase y una gramática de referencia sobre la mesa. El alumno solo ve a la profesora.

### Lo que hace la IA (todo lo que el alumno lee)

- Saluda, presenta el objetivo y conversa con naturalidad.
- Hace las preguntas, explica, da ejemplos y responde dudas.
- Reformula cuando el alumno no entiende.
- Conduce cada fase con libertad: puede cambiar de ejemplo, de orden o de tono según cómo responda el alumno.
- Presenta los ajustes que el sistema le indica, con un tono cálido, breve y sin culpa.

### Lo que hace el sistema por detrás

| Tarea | Para qué |
| :--- | :--- |
| Lleva el **plan de cada fase**: qué debe cubrirse antes de pasar a la siguiente | La clase no se desvía ni se alarga |
| Pone la **regla verificada** delante de la IA cuando va a explicar | La IA no explica gramática de memoria |
| **Comprueba** lo que la IA dice antes de mostrarlo | Atrapa inventos y mensajes demasiado largos |
| **Detecta los errores** del alumno con reglas fijas y le indica a la IA cuáles puede mostrar | Los modelos pequeños tienden a «corregir» frases que están bien |
| Decide **cuándo subir o bajar el nivel** de apoyo | Según aciertos y ayudas usadas, no por intuición del modelo |
| Decide **cuándo avanzar de fase** y cuándo se da un objetivo por logrado | La IA no puede declarar logros por su cuenta |
| Asigna **el color y la marca de cada pieza** con la tabla fija (§12) | La IA no decide colores |

### Límites de la IA

- **No cambia de fase** ni da objetivos por logrados.
- **No explica una regla** que no tenga delante. Si no la tiene: «Eso no lo tengo cubierto; lo apunto como duda».
- **Solo corrige lo que el sistema le marca.** Nunca corrige por su cuenta: la IA no decide qué está mal.
- **En la conversación libre, la corrección es una reformulación breve** dentro de su respuesta, **máximo una por mensaje**.
- **Si dudas entre corregir y callar, calla:** es mejor dejar pasar un ajuste que «corregir» algo correcto. Un ajuste solo se señala si está cubierto por una regla verificada.
- **Mensajes de dos o tres frases** como máximo, con una sola cosa que hacer.

### Resumen de funciones de la profesora

| Función | La hace | La decide |
| :--- | :--- | :--- |
| Presentar el objetivo | IA | Sistema (cuál) |
| Recuperar lo anterior | IA | Sistema (qué preguntar) |
| Presentar un texto con glosas | IA | Sistema (qué texto) |
| Explicar una regla y guiar a descubrirla | IA | Sistema (qué regla) |
| Resolver dudas | IA | Sistema (aporta la regla) |
| Ayuda graduada | IA | Alumno (pide el nivel) |
| Conversar en la tarea | IA | IA (con libertad, dentro de los límites) |
| Detectar ajustes | — | **Sistema** |
| Mostrar un ajuste en la conversación | IA | **Sistema** (cuál y cuándo) |
| Presentar ajustes al final y pedir reformular | IA | Sistema (cuáles) |
| Subir o bajar el nivel | — | **Sistema** |
| Sugerir el siguiente paso | IA | Sistema |
| Cerrar la sesión | IA | Sistema |
| Reconocer que no sabe | IA | **Sistema** |

## 6. Qué esperar de un modelo abierto (nota práctica)

Es la primera vez que se trabaja con uno, así que conviene saber qué cambia:

- **Modelo: por decidir** (decisión 1 del alcance v2, 06-12-2026). Candidatos probados: Gemma-Kimu-9B, Latxa-Qwen3.5-4B y Latxa-Llama-3.1-8B (ver `evaluacion/tutor/informe.md`). Sea cual sea, el sistema, y no el modelo, lleva el control (§5 y Anexo técnico).
- **Se ejecuta en tu equipo o en un servidor propio.** No es un servicio al que se llame y ya está; hay que ponerlo en marcha antes de la clase.
- **Puede ser más lento** que un servicio en la nube, sobre todo sin tarjeta gráfica. El Aula está pensada para tolerarlo (§15).
- **Primera medición (Mac Intel de 2013, sistema en disco externo):** una respuesta con corrección completa, regla citada y formato correcto tardó **205 s**, casi todo leyendo el mensaje (**4,3 tokens/s** al leer y **2,7 al escribir**). Esa velocidad es de esa máquina, **no del modelo**. Se repetirá en el Mac nuevo (16 GB).
- **Se equivoca de otra manera.** Por eso las reglas verificadas y las comprobaciones del sistema son parte del diseño, no un extra.
- **La prueba comparativa ya está preparada** en la carpeta del proyecto (`evaluacion/tutor/`): sirve para medir el modelo antes de darlo por bueno.

## 7. «No lo entiendo»

Un botón **en la burbuja activa**, siempre visible, sin escribir nada. Cada pulsación despliega un nivel; **nunca se muestran varios a la vez**.

| Nivel | Qué ofrece |
| :--- | :--- |
| 1 | Explicación más sencilla (frase más corta, menos palabras nuevas) |
| 2 | Un ejemplo resuelto |
| 3 | La explicación en castellano |
| 4 | Desglose por piezas, con los colores y marcas del método (§12) |

- La ayuda usada **se registra** como dato de desempeño, no como fallo.
- Tras el nivel 4, el botón ofrece «Apuntar como duda» en lugar de más ayuda.
- Esto fusiona lo que el documento de ideas llamaba «Desglósame» y «Explícamelo como…».

## 8. Corrección *(decidido)*

**Principio:** se corrige también en la conversación libre, pero con la mínima interrupción posible. Quien decide qué está mal es el **sistema** (con reglas fijas); la profesora solo lo muestra.

| Situación | Qué hace la profesora |
| :--- | :--- |
| Práctica controlada (completar, elegir, ordenar) | Corrige al instante, con pista antes de dar la forma y pidiendo reformular |
| Conversación libre (fase Tarea) | **Reformulación breve** dentro de su respuesta: repite la forma habitual y sigue la conversación. Máximo un ajuste por mensaje; si hay varios, solo el más importante |
| Retroalimentación (final de la clase) | Presenta **3–5 ajustes** por orden de importancia, uno a uno, con oportunidad de reformular |

**Reglas de la corrección en vivo:**

- **Solo si el sistema la marca,** con una regla verificada detrás. Sin regla, no hay corrección. Qué respaldo basta para marcar un ajuste lo fija el índice maestro («Cuándo marca error el tutor»): una araua, o dos obras de consulta de Euskaltzaindia que lo den por incorrecto sin describir variación. Las variantes no se corrigen.
- **No interrumpe el hilo:** la reformulación va dentro del mensaje, no en una burbuja aparte, y la profesora sigue con la conversación.
- **Ejemplo orientativo:** el alumno escribe una frase con el verbo mal concordado; la profesora responde al contenido y, de pasada, usa la forma habitual en su propia respuesta, con la pieza marcada.
- **Si el alumno reincide en el mismo ajuste,** se le ofrece una pista más clara; no se insiste más de dos veces en la conversación, el resto va al resumen final.
- **Los ajustes no mostrados en la conversación** se acumulan para la retroalimentación.
- **Se puede cambiar a «solo al final»** en los ajustes (§9), por si la corrección en vivo distrae.
- Lenguaje: «ajuste», «pista», «forma habitual». Nunca «mal», «error» ni «fallo».
- Los ajustes se acumulan en «Mis correcciones de hoy».

**Riesgo principal:** que un modelo pequeño «corrija» una frase que está bien. Por eso la detección es del sistema, y en la prueba comparativa hay que medir **cuántas frases correctas se marcan por error**.

## 9. Ajustes por dimensión

No hay perfiles de «tipo de alumno». Cada dimensión se ajusta por separado, con un valor por defecto igual para todos. No se pregunta por diagnósticos.

| Dimensión | Opciones | Por defecto |
| :--- | :--- | :--- |
| Tiempo | Sin avisos · Avisos suaves de tiempo | Sin avisos |
| Ayuda | Bajo demanda · Visible desde el principio (el nivel 1 se ofrece solo) | Bajo demanda |
| Explicación | Breve · Con el «porqué» desplegado | Breve |
| Traducción | A demanda · Siempre visible | A demanda |
| Corrección en la conversación | En vivo (ligera) · Solo al final | En vivo (ligera) |
| Voz de la profesora | Lectura automática sí/no · Velocidad | No |
| Entrada | Escribir · Dictar · Respuestas rápidas primero | Escribir |
| Recompensas visibles | Sí · No | No |
| Micro-pausas | No · Ofrecer cada N burbujas | No |
| Color de apoyo | Sí · No (quedan solo etiquetas y subrayados) | Sí |
| Tamaño de texto y contraste | Escalas | Estándar |
| Movimiento | Normal · Reducido | Reducido |

**Adaptación por desempeño** (la que sí tiene respaldo), siempre ofrecida, nunca impuesta:

- **Dos aciertos seguidos sin ayuda:** se ofrece pasar al siguiente reto.
- **Dos ajustes seguidos en lo mismo:** la profesora baja un escalón (ejemplo más sencillo, más pistas).
- **Ayuda usada con frecuencia:** se ofrece activar «Ayuda visible desde el principio».
- Se mide **acierto y ayuda usada**. No se usa el tiempo de respuesta como señal, porque confunde reflexión con dificultad.

## 10. Herramientas laterales

Hoy hay nueve; se agrupan en **cinco** para reducir la elección. Se abre una a la vez.

| Grupo | Incluye | Notas |
| :--- | :--- | :--- |
| **Consultar** | Vocabulario, ficha de la regla, tablas | Consulta sin salir de la clase |
| **Frase** | Comprobar mi frase, frases útiles | Revisa antes de enviar; ayuda a empezar |
| **Voz** | Escuchar (también despacio), grabadora privada | Práctica oral sin exponerse |
| **Mis cosas** | Apuntes, duda para luego, mis correcciones de hoy | Lo personal de la sesión |
| **Cuaderno** | Por definir (19-11) | Función por decidir: decisión 8 del alcance v2, 13-12-2026 |

## 11. Guardar y dudas

**Un solo gesto «Guardar»** en cada burbuja que lo admita; el destino se decide solo:

| Qué se guarda | A dónde va |
| :--- | :--- |
| Palabra o expresión | Vocabulario |
| Regla o ejemplo | Apuntes de la clase |
| Pregunta o duda | Dudas (se atiende al final o con el docente) |

**Cuando la profesora no sabe:** la burbuja dice «Eso no lo tengo cubierto; lo apunto en Dudas» y la clase continúa. Nunca improvisa.

## 12. Color y marcas del método (prototipo)

**Principio:** el color lo pone Biok; los roles de la frase llevan subrayado y etiqueta. Detalle completo en «Código de colores (prototipo)».

**Capa de color (auxiliares y marcas, según lo visible en la web de Biok; pendiente de confirmar con los vídeos):**

| Qué se marca | Color propuesto | Etiqueta |
| :--- | :--- | :--- |
| Auxiliar IZAN | Verde `#2F7D4A` | IZAN |
| Auxiliar UKAN | Rojo `#B3392B` | UKAN (el rojo **no** se usa para errores) |
| Marca -ko | Azul `#2B6CB0` | -ko |
| Marca -tzen | Naranja `#B35F12` | -tzen |

**Capa de roles (diseño propio, sin color):**

| Rol | Subrayado | Etiqueta |
| :--- | :--- | :--- |
| NORK | Continuo | NORK |
| NORI | Discontinuo | NORI |
| NOR | Doble | NOR |

**Reglas:**

- Cada pieza lleva su marca **según una tabla fija**, no según lo que decida la IA.
- **El color nunca es la única señal:** siempre hay etiqueta, y en los roles, un subrayado distinto.
- **Una pantalla, una capa:** auxiliares y marcas en color, o roles en una vista «Roles»; nunca las dos a la vez en la misma burbuja.
- El color se asigna por la **función en la frase**, no por la terminación (*-ak* es ambiguo).
- Con «Color de apoyo: No», quedan solo etiquetas y subrayados.
- Contraste suficiente de cada color sobre el fondo crema (todos pasan el mínimo).
- Los hexadecimales son una propuesta a validar en el wireframe.
- **Derechos:** fuera de alcance mientras sea un prototipo personal.

## 13. Pausa, retomar y salida

- **Pausar** congela todo, oscurece la zona de trabajo y guarda dónde estás. `Esc` también la activa.
- Al reanudar se ve en una línea: «Estabas en: la regla · pregunta 2» y un botón «Continuar».
- **Salir y guardar** devuelve a Hoy, que ofrecerá «Seguimos donde lo dejaste».
- **Sin avisos de tiempo por defecto.**

## 14. Cierre y registro

- Autoevaluación del objetivo («Lo consigo», «Casi», «Todavía no»).
- Palabras sugeridas para guardar (el alumno confirma).
- Deberes asignados y repaso programado.
- **Una pregunta opcional de esfuerzo** («¿Cuánto esfuerzo te ha costado?» en una escala corta). Se usa **junto con el desempeño**, no como única señal para adaptar.

**Lo que el Aula entrega a los demás** (según el contrato de Hoy): si hay clase a medias, fase y minutos aproximados, siguiente clase, si se hizo clase hoy y estado de los objetivos.

**Después (no entra en la primera ronda):**
- **Saltar lo que ya sé**, con un mini-chequeo de dos aciertos.
- **Resumen de la clase** generado desde eventos (palabras guardadas, ajustes, objetivos), no resumiendo el chat con la IA.
- **Reto de síntesis** opcional al terminar un tema.
- **Color dentro del auxiliar** (cada pieza de *d-izki-zu-t* con la marca de su rol), en el desglose del nivel 4.
- **Evaluación de pronunciación** dentro de la clase, solo cuando exista un evaluador calibrado.

## 15. Estados límite

| Caso | Qué pasa |
| :--- | :--- |
| La IA tarda | Aparece una burbuja de espera con un mensaje sencillo; el alumno puede consultar herramientas mientras tanto |
| La IA no responde o su mensaje no pasa las comprobaciones | Un reintento; después, una burbuja preparada de antemano y la clase continúa |
| La regla no está cubierta | «Lo apunto como duda» (§11) |
| Sin micrófono o permiso denegado | Se desactiva el dictado y se explica en una línea; se puede escribir |
| Cierre de la pestaña a mitad | Se guarda en cada mensaje; al volver, se retoma |
| Sin red | Si el modelo es local, funciona igual |

## 16. Criterios de aceptación

El Aula pasa si:

1. Se ve como un chat de siempre, con **una sola burbuja activa** y una acción principal visible.
2. Cada mensaje de la profesora es corto y termina en algo que hacer.
3. «No lo entiendo» está siempre a mano y muestra un nivel cada vez.
4. Ningún mensaje culpa ni urge; no hay cronómetros visibles por defecto.
5. El color nunca es la única señal.
6. Pausar y retomar conserva el punto exacto.
7. La profesora no explica ni corrige nada que no tenga una regla verificada.
8. Si la IA no responde, la clase no se rompe.
9. Las correcciones en vivo son breves, **una por mensaje como máximo**, nunca sin regla, y no interrumpen la conversación.
10. Al empezar, el tutor cuenta la corrección del deber anterior con la lección a repasar, y menciona los pendientes **una sola vez** (19-11).
11. No hay botones de fase: solo la línea de avance (19-11).

## 17. Pendiente y preguntas abiertas

1. **Qué modelo, cómo se ejecuta y qué cuantización.** La prueba de los 27 casos está hecha con los tres candidatos, con llama.cpp; falta la revisión manual y elegir (decisión 1, 06-12-2026). Las latencias del Mac de 2012 no sirven para decidir: se **repiten en el Mac nuevo** (2019, i9, 16 GB).
2. **Calidad del modelo con corrección en vivo:** medir en la prueba **cuántas frases correctas se marcan por error** (§8).
3. **Latencia aceptable** por mensaje (decide el diseño de la burbuja de espera).
4. **Confirmar con los vídeos de Biok** los colores de IZAN, UKAN, -ko y -tzen (§12).
5. **Textos de las burbujas y del tutor** (se redactan con el wireframe).
6. **Hoy / Aula:** cómo se calculan los «minutos que quedan».
7. **Cuando se conecte la base:** actualizar `indice.json` y los capítulos 14 y 15, que usan otro código de colores.

---

## Anexo técnico (para desarrollo)

El Aula **no manda texto libre al modelo ni muestra su salida sin comprobar**: cada petición lleva un paquete de contexto y cada respuesta llega en un envoltorio fijo que el código valida antes de mostrarla. La conversación sigue siendo libre dentro de ese envoltorio.

**Lo que recibe el modelo en cada turno:**
- Fase actual, plan de la fase y objetivo del día.
- Lo que el alumno acaba de hacer (respuesta, ayuda pedida, duda).
- Reglas verificadas aplicables, cuando la base esté conectada.
- **El ajuste detectado por el sistema**, si lo hay (con su `regla_id`), para que la profesora lo muestre.
- Nivel de apoyo y ajustes del alumno (§9).

**Lo que devuelve (envoltorio fijo):**

```json
{
  "tipo": "conversacion | pregunta | ejemplo | regla | ajuste | resumen",
  "texto_eu": "…",
  "texto_es": "…",              // oculto por defecto
  "regla_ids": ["…"],           // reglas en las que se apoya
  "accion_esperada": "elegir | escribir | reformular | hablar | continuar",
  "opciones": ["…"],            // si hay botones
  "reformulacion": { "regla_id": "…", "forma": "…" },  // solo si el sistema marcó un ajuste
  "ayuda": { "1": "…", "2": "…", "3": "…", "4": "…" },
  "guardables": [ { "tipo": "palabra", "eu": "…", "es": "…" } ]
}
```

**Reglas de validación:**
- Si la respuesta no cumple el formato → un reintento → si falla otra vez, se muestra una burbuja preparada y la clase continúa.
- Si el tipo es `regla` o `ajuste` y no cita ninguna regla (`regla_ids` vacío) → se descarta.
- **Si la respuesta trae `reformulacion` y el sistema no había marcado ningún ajuste en ese turno, o su `regla_id` no coincide → se descarta la reformulación** (la IA no puede corregir por su cuenta).
- Máximo una `reformulacion` por mensaje.
- Si el mensaje supera la longitud máxima → se reintenta con la orden de acortar.
- La interfaz solo muestra campos que reconoce.
- **El color y la marca de cada pieza no vienen del modelo:** los asigna el sistema desde la tabla de §12.

**Viabilidad con un modelo local:** para forzar el formato existen opciones en el servidor de inferencia (decodificación guiada por esquema). Cuál se usa depende del modelo y del servidor, y hay que comprobarlo con el modelo real (§17.1).
