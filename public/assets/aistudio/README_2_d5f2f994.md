Sistema visual para un curso de euskera dirigido a adultos que empiezan desde cero, pensado sobre todo para material descargable (fichas, cuadernos y PDF). Su carácter es cálido y cercano: papel crema, tinta oscura, rojo teja y verde bosque. El curso se llama «Euskera mágico»: el nombre se escribe siempre así, con mayúscula solo en la E, en `display` y sin logotipo hasta que exista una marca definitiva.

## Voz y contenido

- Tutea siempre. Habla como una profesora paciente, no como un manual: «Hoy aprendemos a saludar», nunca «El alumno deberá memorizar».
- El castellano explica; el euskera protagoniza. Toda palabra o frase nueva va primero, en grande, y su traducción después, en `gloss` y `ink-muted`.
- Frases cortas, una idea por frase. Un principiante no debe leer más de tres líneas seguidas sin un respiro visual.
- Escribe en minúscula y tipo frase. Las mayúsculas se reservan para `caption`, y con un máximo de tres palabras («LECCIÓN 1», «OJO»).
- Nada de emojis, ni como adorno ni como premio. Los ánimos van con palabras: «Bien hecho», «Casi: revisa la terminación».
- Escribe el euskera en su forma estándar (euskera batua), con sus tildes y caracteres reales. Ejemplos de la casa: «Kaixo!», «Egun on», «Zer moduz?», «Ni Miren naiz.», «Eskerrik asko».
- La pronunciación es una guía aproximada para hispanohablantes, en `pron`, entre corchetes suaves o en cursiva: Kaixo → kái-sho. Nunca la presentes como transcripción fonética exacta.
- Un error se corrige sin culpa: nombra lo que falta, no lo que está mal («Falta la terminación -a»).

## Fundamentos visuales

**Color.** Se lee siempre sobre `surface` (crema) o `surface-raised`; el texto es `ink`, y `ink-muted` solo para traducciones, pronunciación y pies. `brand` (rojo teja) es el color del curso: números de lección, etiquetas rellenas y acentos; con texto encima, `on-brand`. `accent` (verde bosque) tiñe cabeceras y cultura; `sun` (ocre) solo rellena y resalta, nunca es color de texto; `mar` (azul) es información, foco y acierto. Cada relleno tiene su `on-…`: nunca escribas blanco a mano encima.

**Estados.** «Correcto» usa `success` (azul), «Revisa» usa `warning` y «Incorrecto» usa `danger`. Nunca se distingue un estado solo por color: lleva siempre su palabra y, si hace falta, un borde distinto (continuo para correcto, discontinuo para revisar).

**Tipografía.** Titulares y palabras en euskera en Fraunces (`display`, `title-1`…`title-3`, `word`, `word-sm`); todo lo demás en Source Sans 3. Las dos incluyen ñ, ü y ç. Usa `word` para la palabra nueva, `example` para la frase de ejemplo, `pron` para la pronunciación y `gloss` para la traducción, en ese orden. Para lectura larga usa `body-l` en pantalla y `body` en papel; nada de lectura por debajo de `small`.

**Espacio.** Módulo de 4 px. Entre ejercicios, `space-5`; entre secciones de una lección, `space-6`; alrededor de cabeceras y portadas, `space-7`. Deja siempre aire: una página con la mitad en blanco enseña mejor que una llena.

**Formas y bordes.** Esquinas redondeadas y amables: `radius-lg` para fichas y cabeceras, `radius-md` para notas y opciones, `radius-sm` para huecos, `radius-pill` para etiquetas. Los controles se delimitan con `line-strong`; los separadores decorativos, con `line`. Sin sombras salvo `shadow-card` en pantalla.

**Foco.** Anillo sólido de 2 px en `focus`, separado 2 px del control; alcanza 3:1 sobre todas las superficies.

**Temas.** `papel` es el tema de trabajo, de impresión y de PDF. `noche` es solo para leer en pantalla con poca luz; no se imprime.

**Imagen.** Sin fotos de archivo con txapelas, pintxos ni folclore de postal. Si necesitas una imagen, usa fotografía real de calles, rótulos y objetos cotidianos del País Vasco, o formas geométricas hechas con los colores del sistema. Nunca ilustres caras.

**Movimiento.** Ninguno: este sistema se diseña para papel.

## Iconografía

El sistema no tiene un juego de iconos: las etiquetas son palabras («Nota», «Ojo», «Cultura», «Truco»). Los pictogramas, si un material los necesita, se dibujan con línea de 2 px en `ink` y nunca reemplazan a la palabra. No hay logotipo todavía: el nombre del curso se compone en `display` sobre `surface`, en `ink`.

## Composición

- Una lección empieza con `LessonHeader`, sigue con una o varias `VocabCard`, alterna explicaciones cortas con `Callout` y termina con `FillBlank`.
- Máximo dos colores de marca por página (uno principal y uno de apoyo); `brand` y `accent` no compiten en el mismo bloque.
- El euskera siempre a mayor tamaño y contraste que su traducción.
- Las notas `Callout` no se apilan: si necesitas dos seguidas, es que falta una explicación en el texto.
- Para material impreso usa las plantillas A4: `LessonPage` para la lección y `VocabSheet` para el repaso de vocabulario. El contenido termina siempre por encima del margen inferior de 25 mm, donde va el pie.
- El cuaderno se divide en cinco áreas, cada una con su color fijo: 1 Fonética y pronunciación (`mar`), 2 Mecánica y sufijos (`accent`), 3 Fórmulas y expresiones (`brand`), 4 Léxico y raíces (`sun`) y 5 Laboratorio de verbos (`ink`). El color de un área se usa siempre en su número, su portada y su cabecera de hoja, y en ningún otro sitio. Cada área tiene una portada (`AreaCover`) y una hoja A4 (`SheetFonetica`, `SheetMecanica`, `SheetFormulas`, `SheetLexico`, `SheetVerbos`); el cuaderno entero abre con `NotebookCover`.
