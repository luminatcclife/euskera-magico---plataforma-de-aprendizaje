# Material descargable

Reglas para fichas, cuadernos y PDF que el alumnado descarga o imprime. Son la superficie principal de este sistema.

## Página

- Formato A4 vertical. Márgenes de 20 mm arriba y a los lados, 25 mm abajo para el pie.
- Fondo del PDF en pantalla: `surface`. Para imprimir, entrega una versión con la página en blanco y `surface` solo en bandas (`surface-sunken` para huecos y zonas de respuesta); un fondo crema a página completa gasta tinta y se ve gris en muchas impresoras.
- Cuadrícula de una columna para explicaciones y de dos columnas para vocabulario, con una separación de `space-5` entre columnas.

## Tamaños

- Texto corrido: `body` (16 px ≈ 12 pt). Para grupos con vista cansada o de primera lectura, `body-l` (19 px ≈ 14 pt).
- Palabra nueva: `word` (36 px ≈ 27 pt). En tablas de vocabulario, `word-sm`.
- Nada de texto de lectura por debajo de `small` (14 px ≈ 10,5 pt). `caption` (12 px ≈ 9 pt) solo para etiquetas cortas.

## Color al imprimir

- El sistema funciona en escala de grises: la jerarquía se marca con tamaño, peso y bordes, no solo con color. Comprueba cada plantilla imprimiéndola en blanco y negro una vez.
- `sun` y los `*-tint` pueden desaparecer en impresoras baratas. No los uses como único indicador: las notas llevan siempre su etiqueta escrita («Ojo», «Truco»).
- `noche` no se imprime nunca.

## Espacios de escritura

- Un hueco por rellenar mide como mínimo 32 mm de ancho o el largo de la respuesta esperada más el 50 %; se dibuja con el estilo de `FillBlank`.
- Deja al menos 12 mm de alto por línea si el alumno tiene que escribir a mano.

## Paginación

- Una lección no debería partirse en mitad de una ficha ni de un ejercicio: salta de página antes.
- Pie de página en `caption`, `ink-muted`: nombre del curso a la izquierda, número de lección y de página a la derecha.
- El número de página se escribe en cifras, sin adornos.
