# Especificaciones en cola · 17-11-2026

**Origen:** texto que pegaste el 17-11-2026, redactado con ayuda de otra IA. Está ordenado y resumido, sin cambiar ninguna decisión.
**Estado:** en cola. Nada de esto se ha implementado todavía.
**Cómo leer las notas:** «✔ comprobado» significa que se verificó en esta base (capítulos 18 y 19). «Sin comprobar» se refiere a datos del texto que aún no se han verificado.

---

## 1. Evaluador de pronunciación por fonema (GOP con wav2vec2)

**Por qué no basta un transcriptor normal:** Whisper y otros reconocedores con modelo de lenguaje corrigen solos el error, porque adivinan la palabra por el contexto. Un wav2vec2 con salida CTC predice el sonido de cada fotograma (unos 20 ms) sin adivinar.

**Flujo:**

```
[Audio del alumno] + [Texto objetivo]
        │                   │
  wav2vec2 (eu)        G2P (eSpeak NG o reglas propias)
  probabilidades       fonemas esperados
        └────────┬──────────┘
          Alineación forzada (CTC)
                 │
        Puntuación GOP + matriz de confusión
```

- **Alineación:** `torchaudio.functional.forced_align` o la librería `ctc-segmentation`. Dan el inicio y el final de cada letra o fonema.
- **Regla de decisión:** si log P(sonido esperado) − log P(sonido más probable) < −1,5, el sonido se marca como erróneo y se dice cuál sonó en su lugar («dijiste *s* en lugar de *z*»). El umbral −1,5 es un ejemplo: hay que calibrarlo.
- **Contrastes que hay que mapear explícitamente:**
  - Fricativas: *s* ápico-alveolar (*su*), *z* dorso-alveolar (*zu*), *x* prepalatal (*xagu*).
  - Africadas: *ts* (*hots*), *tz* (*hotz*), *tx* (*etxe*).
  - *j*: [j], [x] o [ʒ] según la zona. Hay que aceptar las variantes válidas o fijar el dialecto objetivo (norma 87, regla VIII).
  - Palatalización de *il*, *in* (*mutila*, *mina*). Es válida y no debe marcarse como error (norma 87, regla VII).
- **Hoja de ruta:**
  1. Prototipo: un wav2vec2 de euskera y `forced_align` sobre un audio de Common Voice.
  2. Calibración: 100 audios validados de nativos (para fijar el aprobado) y 50 con errores forzados (para comprobar que los detecta).
  3. Despliegue: API en FastAPI sobre CPU. Según el texto tarda de 0,3 a 0,8 s por frase corta (sin comprobar).

**Notas de verificación:**
- El texto cita «HiTZ/wav2vec2-xls-r-300m-eu». **No apareció** en la búsqueda del 17-11-2026. El que sí existe es `shpotes/xls-r-eus` (✔ comprobado, Apache-2.0, cap. 18).
- Ese modelo predice **letras**, no fonemas. La puntuación sería por letra: sirve para *s / z / x*, pero los dígrafos *ts / tz / tx* son dos letras. Hay que revisar su vocabulario antes de diseñar el cálculo.
- Montreal Forced Aligner ya tiene un modelo acústico y un diccionario de euskera (✔ comprobado). Es otra vía de alineación, por fonema.
- El diseño general ya está en el [capítulo 19](../base_conocimiento/19_pronunciacion_y_tecnologia_del_habla.md). Este texto añade el criterio de no usar modelo de lenguaje, la regla del umbral y el plan de calibración.

---

## 2. La base de conocimiento como «cerebro determinista»

**Principio:** el tutor IA no explica reglas de memoria. Ante una duda o un error, consulta la base (llamada a herramientas / RAG estructurado) y recupera la regla, sus colores y sus excepciones. El modelo de lenguaje solo adapta el tono y la profundidad: más esquemático si hay fatiga (TDAH), más profundo y con «el porqué» si se pide (AACC).

**Qué aporta cada capa al sistema:**

| Capa de la base | Uso |
| :--- | :--- |
| Fonética y ortografía | Alimenta al evaluador. G2P propio con las reglas del euskera: palatalización, *j* según el dialecto elegido, asimilaciones del habla (*ez da* → *ezta*). Tras un error GOP, da la explicación articulatoria y el par mínimo más útil |
| Gramática y método Biok | Valida antes de generar texto (NOR-NORI-NORK, colores) y responde «el porqué» al instante |
| **Pedagógica (nueva)** | Etiquetas de cada regla: nivel de complejidad, prerrequisitos (para el modo salto), ancla visual Biok (color, diagrama, mnemotecnia) para que la pizarra la dibuje sin improvisar |

**Ejemplo de flujo:** el alumno dice *etxez* y suena *etxes* → el evaluador detecta *z* por debajo del umbral, confundida con *s* → se consulta la regla `confusion_s_z` → la base devuelve el color, el diagrama de la lengua y el par *su / zu* → el tutor responde en menos de 1 s y resalta la *z* en la pizarra.

**Cómo encaja:** es la fase «Reglas en JSON» que ya estaba pendiente, con más campos. Cada regla tendría: id, nivel, prerrequisitos, color, ancla visual, mnemotecnia, ejemplo, error típico, explicación del error y par mínimo (en las reglas de pronunciación).

**Nota:** el texto pone un color de ejemplo (#2E86C1). Los colores oficiales de la base están en `indice.json` (NORK verde #2D5D46, NORI ocre #D9822B, NOR azul #2B6CB0, verbo rojo #C04A38).

---

## 3. Arquitectura técnica propuesta

| Capa | Propuesta del texto |
| :--- | :--- |
| Clientes | Web de escritorio (Next.js/React) y móvil (React Native/Expo, Flutter o PWA) |
| Audio en el cliente | Convertir a WAV mono de 16 kHz, detectar silencios (VAD), filtrar ruido y enviar por WebSocket mientras se habla |
| Backend | FastAPI con REST (deberes, diccionario, notas) y WebSockets (aula y laboratorio de pronunciación) |
| Motor 3A · IA + base | Llamada a herramientas / Graph-RAG. Voz: Elhuyar TTS por API o Piper en local (los dos sin comprobar). Ya comprobados en el cap. 18: Pocket TTS de itzune y StyleTTS2 de HiTZ |
| Motor 3B · Habla | VAD + wav2vec2 + alineación + GOP. Respuesta en JSON en menos de 400 ms, con el diagnóstico tomado de la base |
| Motor 3C · Adaptativo | Repaso espaciado por errores, cápsulas de deberes, modo salto, perfil cognitivo |
| Datos | Base de conocimiento en PostgreSQL (JSONB + pgvector); datos del alumno en PostgreSQL; estado de la sesión en Redis |
| Pizarra Biok-Canvas | Recibe JSON (`palabra`, `raiz`, `sufijo`, `color`) y lo pinta. El modelo de lenguaje no genera código visual |

**Por decidir:** la aplicación actual es Vite + React 19, no Next.js. Cambiar de marco o mantenerlo es una decisión que queda abierta.

---

## 4. Experiencia y funciones · EN ESPERA de wireframes

No se diseña nada de esto hasta tener los wireframes.

**Principios TDAH + AACC:**
- Micro-sesiones de 2 a 5 minutos con un único botón para empezar («Continuar cápsula 2 · 3 min»).
- Respuesta en menos de 300–500 ms. Sin castigos: ni vidas ni rachas que vuelven a cero; el progreso se acumula.
- Variar el formato cada 3–4 ítems o cada 90 segundos: escuchar, colorear u ordenar, pronunciar, deducir una regla.
- «El porqué» primero (de lo general a lo concreto). Modo salto: si acierta 2 veces, avanzar.
- Datos objetivos en lugar de «¡muy bien!»: precisión por sonido.
- Un solo foco por pantalla. Traducción y explicación a un toque, ocultas por defecto.
- Repaso espaciado centrado en los sonidos y patrones que fallan, siempre con frases nuevas.
- Contenido adulto y cultural: refranes, expresiones, canciones, bertsolarismo, datos breves.

**Dos modos según el dispositivo:**

| | Móvil · «Impulso» | Escritorio · «Laboratorio» |
| :--- | :--- | :--- |
| Duración | 2–4 min | 15–45 min |
| Interacción | Mantener pulsado para hablar, vibración al acertar, ¿*su* o *zu*? | Barra espaciadora para grabar, espectrograma, punto de articulación |
| Respuesta | Semáforo por letra y audio nativo | Onda comparada, puntuación GOP detallada |
| Información | Una palabra o frase por pantalla | Reglas, etimología y variantes desplegables |

Sincronización entre los dos: un botón «Retomar donde lo dejaste» y las dudas guardadas en el móvil que aparecen resueltas en el escritorio.

**Aula virtual con IA:**
- Pizarra Biok-Canvas que colorea cada bloque mientras el tutor explica.
- Botones fijos: «Acelerar / Ya lo pillé», «Modo esquema», «Pausa de 2 min».
- Una micro-acción cada 90 s.
- «Aparcamiento mental»: dudas que se apuntan durante la clase y se responden al final.

**Después de la clase:**
- «Resumen vivo»: colores vistos, vocabulario nuevo y mapa de calor de errores.
- Deberes en cápsulas de 3–5 min, que se pueden dejar a medias sin perder nada.
- Corrección inmediata y razonada: marca el bloque de color mal puesto, explica la regla y deja corregir al momento.
- Reto extra opcional para AACC.

**Caja de herramientas (panel lateral o menú deslizable):**
1. Constructor visual de frases con bloques de color.
2. Diccionario fonético y morfológico: raíz, familia, transcripción, audio y práctica.
3. Laboratorio de pronunciación libre.
4. Aparcamiento mental (texto o voz).
5. Chuletario de reglas y colores con búsqueda.
6. Archivo de curiosidades y cultura por nivel.

**Nota:** la aplicación ya tiene módulos relacionados (`neuroAdaptive.ts`, `spacedReview.ts`, `voiceNotes.ts`, `personalGlossary.ts`, `milestoneMedals.ts`). Antes de construir nada habrá que ver qué cubren.

---

## Preguntas que el texto dejaba abiertas

- ¿Qué se detalla primero: el esquema de datos (base + alumno) o el despliegue y los costes?
- ¿Se diseña antes el guion del tutor IA en el aula o la conexión entre el aula y los deberes?
- ¿Prototipo del evaluador en Python o, primero, las reglas fonéticas de la base?
