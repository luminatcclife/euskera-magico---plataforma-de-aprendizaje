---
id: kb-19-pronunciacion
titulo: Pronunciación y tecnología del habla
tipo: apendice
niveles: [A1, A2, B1, B2]
---

# 19 · Pronunciación y tecnología del habla

Cómo trata la plataforma la pronunciación: qué funciona ya, con qué límites, y cómo se construiría una evaluación sonido a sonido. Explicación de los sonidos, en el [capítulo 01](01_fonetica_y_pronunciacion.md); recursos externos, en el [capítulo 18](18_recursos_y_herramientas.md).

## Resumen

| Nivel | Qué hace | Estado |
| :--- | :--- | :--- |
| 0 · Reglas de lectura | Convierte cualquier texto en su transcripción fonética y en una guía de lectura; avisa de los sonidos difíciles | Hecho y probado |
| 1 · ¿Se me entiende? | Compara la frase esperada con lo que entiende un reconocedor de voz | Hecho. Probada la comparación; el reconocimiento depende del navegador |
| 2 · Sonido a sonido | Alinea el audio con los fonemas y puntúa cada uno | Diseñado, no construido. Necesita un servidor |

No existe hoy un servicio comercial listo para usar que evalúe la pronunciación en euskera; no se pudo confirmar que los de las grandes plataformas lo incluyan. El nivel 2 hay que montarlo con piezas abiertas.

## Nivel 0 · De la grafía al sonido

El euskera se lee casi como se escribe, así que bastan reglas fijas. Están en `src/utils/euskeraPhonetics.ts`.

### Reglas aplicadas

| Grafía | Fonema (AFI) | Guía de lectura | Nota |
| :--- | :--- | :--- | :--- |
| *a, e, i, o, u* | a, e, i, o, u | igual | |
| *ai, ei, oi, ui, au, eu* | ai̯, ei̯, oi̯, ui̯, au̯, eu̯ | igual | Diptongos; el resto de las secuencias de vocales son hiatos |
| *z* | s̻ | *z* | Laminal. Se conserva la letra y se añade un aviso |
| *s* | s̺ | *s* | Apical |
| *x* | ʃ | *sh* | |
| *tz* | t͡s̻ | *tz* | |
| *ts* | t͡s̺ | *ts* | |
| *tx* | t͡ʃ | *ch* | |
| *g* | g | *g*; *gu* ante *e*, *i* | Siempre oclusiva |
| *j* | j (opción: x) | *y* | Pronunciación cuidada |
| *h* | muda (opción: h) | — | Impide el diptongo: *nahi* = na.i |
| *r* entre vocales o tras oclusiva | ɾ | *r* | |
| *r* inicial, final o ante consonante; *rr* | r | *r*, *rr* | |
| *n* ante *p*, *b* | m | *m* | *zenbat* = s̻em.bat |
| *n* ante *k*, *g* | ŋ | *n* | |
| *il*, *in* + vocal | l, n (opción: ʎ, ɲ) | igual (opción: *ll*, *ñ*) | Palatalización opcional |
| *ñ*, *ll* | ɲ, ʎ | igual | |
| *tt*, *dd* | c, ɟ | *ty*, *dy* | |
| *ez* + verbo | *ezta, enaiz, ezkara, etzen…* | igual | Opcional, solo ante verbo conjugado |

Ejemplos de salida: *gizon* → /gi.s̻on/, «gui-zon» · *etxea* → /e.t͡ʃe.a/, «e-che-a» · *kaixo* → /kai̯.ʃo/, «kai-sho».

### Decisiones y límites

- **Transcripción amplia.** Indica fonemas, no matices: no marca, por ejemplo, la pronunciación suave de *b, d, g* entre vocales.
- **Sin acento.** Varía entre dialectos y la norma de pronunciación cuidada [EBAZ] no lo regula.
- **Variantes como opciones.** La *j* como jota, la *h* aspirada y la palatalización se pueden activar; por defecto se usa la pronunciación cuidada general.
- **Nombres extranjeros.** Las reglas son las del euskera: *Shakespeare* no se transcribe bien.
- **La guía de lectura no sustituye al audio.** Mantiene *z*, *s*, *tz* y *ts* porque el castellano no tiene cómo escribirlas sin engañar; el aviso explica cómo suenan.

### Diccionario con transcripción y audio

- **Transcripción:** se puede generar al momento para cualquier palabra, con las reglas anteriores. En el diccionario en red (`diccionario_en_red.json`) se guarda con cada entrada, para que el tutor, el evaluador y quien revise la base la lean sin ejecutar código. Lleva tres partes: `afi` (*ikasle* → /i.kas̺.le/), `lectura` («i-kas-le») y `variantes` (las pronunciaciones correctas que cambian la transcripción: palatalización, *j* como jota, *h* aspirada). Un test comprueba que lo guardado coincide con lo que dan las reglas y que las sibilantes quedan distinguidas.
- **Audio hoy:** síntesis de voz del navegador. Si no hay voz en euskera, se usa una castellana y el resultado solo orienta; la plataforma lo avisa.
- **Audio del diccionario, generado (22-11-2026):** un archivo por entrada en `public/audio/diccionario/`, hecho con *Pocket TTS* de itzune (licencia CC BY 4.0) y la voz Maider (corpus de estudio de HiTZ-Aholab, CC BY 4.0). Cada palabra apunta al suyo con el campo `audio`.
  - Se genera sin conexión con `scripts/generar_audio_diccionario.py`. El modelo (versión ONNX int8, 173 MB) y su entorno de Python se usaron fuera del proyecto y se movieron a la Papelera el 22-11-2026; para regenerar hay que descargarlos de nuevo. La semilla es fija por palabra: repetir la generación da el mismo audio.
  - Antes se generaron los pares *zu / su*, *hazi / hasi*, *hotz / hots* y *atzo / atso* con las dos voces de estudio. Con Maider, la fricción de *z* y *tz* queda entre 2,2 y 2,9 kHz más aguda que la de *s* y *ts* en los cuatro pares, que es lo esperable: la laminal suena más aguda que la apical. Con Antton, *zu / su* apenas se separa (0,3 kHz). Es una medida orientativa: hay que confirmarlo de oído.
  - Nadie los ha escuchado todavía: todos llevan `revisado: false`, y la aplicación no debe ofrecerlos hasta que se revisen. La ficha avisa de que falla en un 1–2 % de las frases. El guion repite la generación si la duración no cuadra con las sílabas.
  - ⚠ comprobar: la ficha no dice qué licencia tiene el audio generado. La atribución está en `public/audio/diccionario/ATRIBUCION.txt`.
- **Descartados para el diccionario:**
  - Common Voice: son frases, no palabras sueltas; pesa 14,49 GB; y mezcla hablantes que no distinguen *z* y *s*. Sirve para calibrar el evaluador.
  - Forvo, Elhuyar y Euskaltzaindia: en Elhuyar y Euskaltzaindia no se vio audio de pronunciación, y Forvo no tiene licencia de reutilización comprobada. Se pueden enlazar, no copiar.

## Nivel 1 · ¿Se me entiende?

Está en la herramienta «Grabadora» del aula.

1. El alumno elige una frase modelo y la escucha.
2. Pulsa «Decir la frase al reconocedor» y la dice.
3. El reconocedor de voz del navegador (`eu-ES`) devuelve el texto que ha entendido.
4. La plataforma compara ese texto con el esperado.

### Cómo se puntúa

- Se normalizan los dos textos: minúsculas, sin puntuación.
- **Puntuación** = 100 − tasa de error de caracteres (distancia de edición entre los dos textos, dividida por la longitud del esperado).
- 90 o más: «se entiende». Entre 70 y 89: «casi». Menos de 70: «no se ha entendido». Son umbrales iniciales, sin calibrar con alumnos reales.
- Se alinean las palabras y se marca cada una: igual, distinta, omitida o de más.
- **Sibilantes:** si una palabra esperada y la entendida solo se diferencian en *z / s / x* o en *tz / ts / tx* (*zu* / *su*, *hotz* / *hots*), se avisa de la posible confusión.

### Lo que mide y lo que no

- Mide si un reconocedor **entiende la frase**. Es una señal útil de inteligibilidad.
- No mide cada sonido. Los reconocedores «arreglan» lo que oyen hacia palabras que existen: una *z* mal pronunciada puede salir bien escrita.
- El reconocedor también falla, sobre todo con nombres propios, ruido o frases muy cortas. Una puntuación baja no siempre es culpa del alumno.
- La confusión de sibilantes solo se detecta cuando el cambio produce otra palabra reconocible.
- **Privacidad:** el reconocimiento del navegador puede enviar el audio a un servicio externo. La plataforma lo avisa junto al botón y no guarda la grabación.

### Mejora sin cambiar el método

La función de comparación no depende del reconocedor. Se puede sustituir el del navegador por un modelo abierto ajustado al euskera, servido desde un servidor propio (por ejemplo, los Whisper de HiTZ), y el resto funciona igual. Ventajas: mismo comportamiento en todos los navegadores y control sobre el audio.

## Nivel 2 · Evaluación sonido a sonido (diseño)

### El flujo

**Audio del alumno + texto esperado → fonemas esperados → alineación forzada → puntuación por fonema**

| Paso | Qué hace | Con qué |
| :--- | :--- | :--- |
| 1. Fonemas esperados | Convierte el texto en la secuencia de fonemas | Las reglas del nivel 0. Alternativas: eSpeak NG, fonemizador de Aholab |
| 2. Alineación forzada | Localiza en el audio dónde empieza y acaba cada fonema | Un modelo acústico de euskera: el de Montreal Forced Aligner, ya publicado y entrenado con Common Voice, o un wav2vec2 con salida CTC (XLS-R ajustado al euskera) |
| 3. Puntuación | Compara, en cada tramo, el fonema esperado con lo que el modelo considera más probable (*Goodness of Pronunciation*, GOP) | Las probabilidades del propio modelo acústico |
| 4. Devolución | Marca en la frase los sonidos por debajo del umbral y explica cómo corregirlos | Los avisos del nivel 0 |

### Dos caminos

| Enfoque | Detalle | Dificultad | Piezas |
| :--- | :--- | :--- | :--- |
| Alineación + GOP | Por fonema: puede señalar *tx / ts / tz* | Alta | Servidor con Python; modelo acústico de euskera; Common Voice para calibrar |
| Reconocimiento + comparación de texto | Por palabra o frase | Baja o media | Reconocedor (navegador o Whisper); la comparación ya hecha |

El segundo es el nivel 1. El primero es el que falta.

### Arquitectura propuesta

1. El navegador graba con el micrófono (ya lo hace la grabadora) y envía el audio y el texto esperado a un servidor.
2. El servidor genera los fonemas, alinea, calcula la puntuación por fonema y devuelve una lista: fonema, tramo, puntuación.
3. El aula pinta la frase con los sonidos marcados y muestra el aviso de cada uno.
4. El audio se descarta al terminar, salvo consentimiento expreso.

### Qué hay que resolver antes de construirlo

- **Las sibilantes son el caso difícil.** Muchos hablantes nativos, sobre todo en el occidente, no distinguen *z* y *s* al hablar. Un modelo entrenado con todas las voces de Common Voice aprende esa mezcla y puntuará mal justo el contraste que más interesa. Hace falta seleccionar voces que sí distinguen, o grabar un conjunto propio de referencia.
- **Umbrales.** Hay que calibrarlos con grabaciones de hablantes y de alumnos, midiendo los falsos avisos. Un sistema que corrige lo que está bien desanima.
- **Variación legítima.** La *j* como jota, la *h* aspirada o la palatalización no son errores. El sistema debe aceptar las variantes que acepta la norma.
- **Modelos disponibles.** Ya hay piezas publicadas: un modelo acústico y un diccionario de euskera para Montreal Forced Aligner, y un XLS-R ajustado al euskera. No hace falta entrenar desde cero, pero sí comprobar si distinguen los contrastes que interesan (sobre todo las sibilantes) y traducir sus fonemas (MFA usa el conjunto XPF) a los de la plataforma. Estado de cada recurso en el [capítulo 18](18_recursos_y_herramientas.md).
- **Coste y mantenimiento.** Un servidor con modelos de voz tiene coste fijo y necesita mantenimiento.
- **Privacidad.** La voz es un dato personal: consentimiento, no guardar por defecto, y cuidado especial si hay menores.
- **Valor pedagógico.** La investigación sobre la evaluación automática de la pronunciación es prometedora, pero depende de la calidad del reconocedor. Conviene validar con alumnos antes de darle peso en el progreso.

### Orden recomendado

1. Sustituir el reconocedor del navegador por un Whisper de euskera en servidor, manteniendo la comparación actual. Es poco trabajo y ya mejora la fiabilidad.
2. Reunir un pequeño conjunto de referencia para las sibilantes: pares como *zu / su*, *hotz / hots*, *atzo / atso*, dichos por hablantes que los distinguen.
3. Probar la alineación (con el modelo de euskera de MFA) y la puntuación por fonema solo con esos pares.
4. Si funciona, extender al resto de los sonidos.

## Estado de verificación

| Afirmación | Estado |
| :--- | :--- |
| Las reglas de lectura producen la transcripción esperada | Probado con tests (`euskeraPhonetics.test.ts`) |
| La comparación puntúa, alinea palabras y detecta sibilantes | Probado con tests |
| La transcripción guardada en el diccionario coincide con las reglas y distingue las sibilantes | Probado con tests (`networkDictionary.test.ts`, 21-11-2026) |
| *Pocket TTS* de itzune distingue *z / s* y *tz / ts* | Medido con los cuatro pares (22-11-2026): con la voz Maider, sí en los cuatro; con Antton, *zu / su* casi no. Falta confirmarlo de oído |
| El reconocimiento de voz del navegador funciona en euskera | Sin probar en esta sesión: no había micrófono. Depende del navegador |
| Existen modelos Whisper de HiTZ para euskera | Buscado el 16-11-2026 |
| Existen voces abiertas en euskera de HiTZ y Aholab | Buscado el 16-11-2026 |
| Common Voice tiene 472 horas validadas en euskera (versión 25.0) | Buscado el 16-11-2026 |
| Hay modelos de euskera listos para alinear por fonemas | Sí: modelo acústico y diccionario de MFA, y XLS-R de euskera. Leído el 17-11-2026; sin probar con audio |
| Los servicios comerciales no evalúan la pronunciación en euskera | Confirmado para Azure: su evaluación de pronunciación cubre 33 variantes y el euskera no está. Leído el 17-11-2026 |
| Existe una voz abierta ligera en euskera que funciona en CPU | Sí: *Pocket TTS* adaptado por itzune. Leído el 17-11-2026 |

## Fuentes

- Norma de pronunciación cuidada [EBAZ]; fonología en [HO2003] y [Hualde1991].
- Recursos de voz: ver [capítulo 18](18_recursos_y_herramientas.md).
- Código: `src/utils/euskeraPhonetics.ts` y sus tests.
