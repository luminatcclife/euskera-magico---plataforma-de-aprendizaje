# Código de colores · prototipo

**Fecha:** 18-11-2026 · **Estado:** decidido para el prototipo (versión 2). Falta confirmar con los vídeos de Biok.
**Para qué:** definir qué se colorea en el Aula (piezas de las burbujas de la profesora, desglose de «No lo entiendo», fichas) y con qué.
**Relacionado:** «Aula virtual (definición)» §12.

## 1. Decisión

**El color lo pone Biok. Los roles de la frase (NORK, NORI, NOR) se marcan con subrayado y etiqueta, sin color propio.**

Por qué:

1. Es lo único que se puede atribuir a Biok con evidencia.
2. Mantiene la carga baja: cuatro colores y nada más.
3. Los roles no dependen del color, lo que sirve para daltonismo y para «no usar el rojo para errores».
4. Si se quieren colores por rol, será una **vista aparte** («Roles»), nunca las dos capas a la vez en la misma burbuja.

## 2. Qué se vio y qué no

**Evidencia directa de Biok:** capturas de la web del curso (videoclase de gramática y hoja de práctica 1.6). Están borrosas, así que **hay que confirmarlas con los vídeos**.

| Elemento | Color visible en Biok |
| :--- | :--- |
| Auxiliar IZAN | Verde |
| Auxiliar UKAN | Rojo |
| Marca -ko | Azul |
| Marca -tzen | Naranja / amarillo |
| Verbos en la hoja de práctica (*da*, *zara*, *gara*, *naiz*) | Verde |
| «V» en la estructura S R V | Resaltada en amarillo |

**Lo que NO es evidencia de Biok:**

- **El código por casos** (NORK rojo/naranja, NORI verde, NOR azul, verbo amarillo/morado): no aparece en ninguna captura ni documento aportado.
- **La infografía de bloques** (marca «Gemini Notebook»): síntesis hecha con IA (azul raíz, rosa determinantes, verde verbos, naranja/amarillo marcas de caso).
- **El informe técnico (PDF):** solo menciona el rosa para artículos y determinantes; sin fuente.
- **El código de la base de conocimiento** (`indice.json`, caps. 14 y 15): NORK verde, NORI ocre, NOR azul, verbo rojo. Sin fuente documentada, y **choca** con lo de Biok (verde = IZAN, rojo = UKAN).

## 3. Tabla del prototipo

| Qué se marca | Color propuesto | Contraste sobre crema `#FBF9F4` | Señal adicional |
| :--- | :--- | :--- | :--- |
| Auxiliar IZAN | Verde `#2F7D4A` | 4,8 | Etiqueta «IZAN» |
| Auxiliar UKAN | Rojo `#B3392B` | 5,6 | Etiqueta «UKAN» (el rojo **no** se usa para errores) |
| Marca -ko | Azul `#2B6CB0` | 5,2 | Etiqueta «-ko» |
| Marca -tzen | Naranja `#B35F12` | 4,4 | Etiqueta «-tzen» |

| Rol de la frase | Subrayado | Etiqueta |
| :--- | :--- | :--- |
| NORK | Continuo | NORK |
| NORI | Discontinuo | NORI |
| NOR | Doble | NOR |

*Los hexadecimales son propuestas a validar en el wireframe. Todos pasan el mínimo de contraste.*

## 4. Reglas de uso

1. **El color nunca es la única señal.** Cada pieza lleva etiqueta y, en los roles, un subrayado distinto.
2. **Verde y rojo se confunden con protanopia y deuteranopia.** Por eso IZAN y UKAN siempre llevan su etiqueta. Es una limitación del propio esquema de Biok, no del prototipo.
3. **«Color de apoyo: No»:** quedan solo etiqueta y subrayado.
4. **El color se asigna por la función en la frase, nunca por la terminación.** *-ak* es ambiguo (*lagunak* puede ser NORK singular o NOR plural): lo decide el análisis, no el sufijo.
5. **Una pantalla, una capa.** Auxiliares/marcas en color o roles en vista «Roles», no las dos a la vez en la misma burbuja.
6. **Los colores del método no se reutilizan** para estados de la interfaz (éxito, aviso, pausa). El verde de la marca de la app `#2D5D46` es más oscuro que el verde de IZAN; hay que mantenerlos separados.
7. **Los ajustes (correcciones) se resaltan en ocre,** sin rojo. Cambiado el 26-12-2026: antes iban en estilo neutro y la usuaria, al probar las clases, vio que pasaban muy desapercibidos. Los avisos sobre una respuesta usan los colores del sistema «Plataforma», siempre con icono y palabra:

   | Aviso | Fondo y borde | Palabra |
   | :--- | :--- | :--- |
   | Hay algo que corregir | Ocre `sun-tint`, borde discontinuo `warning` | «Revisa» |
   | Está bien, pero no contesta | Azul `ur-tint`, borde continuo `ur` | «Todavía no contesta» |
   | En castellano, o no reconocido | Neutro `surface-sunken`, borde `line-strong` | «Dilo en euskera», «No lo reconozco» |

   No se confunden con Biok porque son bloques enteros con su título, no color sobre las piezas de la frase. Dentro del aviso, la palabra que cambia lleva fondo `sun`. El ocre queda cerca del naranja de *-tzen* y el azul, del de *-ko*: cuando se coloreen esas marcas, una frase dentro de un aviso no llevará colores de Biok.
8. **Sobre fondo crema:** tinta oscura sobre relleno suave del color, con borde o subrayado del color pleno.

## 5. Qué aporta el texto de Sol que se conserva

| Idea | Estado |
| :--- | :--- |
| **Color dentro del auxiliar:** cada pieza del auxiliar (*d-izki-zu-t*) con una marca del papel al que se refiere | **Después.** Buena idea para el desglose de nivel 4, con subrayado y etiqueta en vez de color |
| Anatomía del auxiliar en presente y pasado | Contrastar con los capítulos 08, 09 y 15 de la base antes de usarla |
| Mapa de estructura de la frase (NORK, tiempo/lugar, NORI, NOR, verbo) | Contrastar con el capítulo 10 |
| Tabla de declinación rápida | Reutilizar la de la base |

Los ejemplos (*Nik zuri liburuak eman dizkizut*, *Zuk niri giltzak eman zenizkidan*, *Amak umeari sagarra eman dio*) no tienen errores evidentes, pero **no están certificados**: la revisión por un especialista sigue pendiente.

## 6. Pendiente

1. **Confirmar con los vídeos** los colores de IZAN, UKAN, -ko y -tzen y si cambian por nivel.
2. **Cuando se conecte la base:** actualizar `indice.json` y los capítulos 14 y 15, que hoy usan el otro código.
3. **Derechos:** fuera de alcance mientras sea un prototipo de uso personal. Se retoma solo si hay opción de comercializar.
4. **Opcional:** vista «Roles» con colores propios, si resulta útil.

## 7. El patrón de Biok con nuestros colores (01-01-2027)

Decisión de Sol: «utilizar el mismo patron pero con nuestros colores». **Sustituye a los tonos de la §3.** Qué se marca no cambia, y los roles NORK, NORI y NOR siguen sin color propio.

| Pieza | En Biok | Nuestro color | Texto / fondo | Contraste | Forma |
| :--- | :--- | :--- | :--- | :--- | :--- |
| izan | Verde | Menta oscura | `#2e6a4b` / `#dcebe1` | 5,2 | Redondeada, sin borde |
| ukan | Rojo | Txapela | `#93272a` / `#f4dedb` | 6,4 | Casi recta, con borde |
| -ko | Azul | Azul profundo (tono nuevo) | `#1d4866` / `#cfe0ea` | 7,1 | Por definir |
| -tzen | Naranja | Madera | `#5b442c` / `#ece5da` | 7,3 | Por definir |

- **Dónde se ajusta:** los tonos, en `src/index.css` (`--color-biok-*`); qué se marca, en `src/utils/biokCode.ts`.
- **Ahora se ve en la app.** Hasta hoy el código estaba definido, pero el aula no coloreaba ninguna frase; solo lo hacía la tabla de verbos de Reglas.
- **Se marca** en las frases del texto, lo que dice la profesora, la teoría, la ficha de la regla y las tablas, con una leyenda debajo. **No se marca** en preguntas y respuestas, porque daría pistas, ni dentro de un aviso de corrección.
- **Se reconoce por lista cerrada de formas** del presente (*naiz, zara, da…*; *dut, duzu, du…*), nunca por la terminación.
- **Izan y ukan también como verbo principal** (*Ander da*, *Nola duzu izena?*), como en la hoja de práctica de Biok, que marca *da* y *naiz*.
- **-ko y -tzen** no salen en ninguna clase escrita: el tono está reservado y se revisará con la primera que las use. El azul y el ocre del sistema no servían, porque son los de los avisos.
- **Daltonismo:** verde y rojo siguen pudiendo confundirse; los distinguen la forma y la leyenda.
- El menta es también el color de los botones: se distinguen porque la pieza es una palabra dentro de una frase.
