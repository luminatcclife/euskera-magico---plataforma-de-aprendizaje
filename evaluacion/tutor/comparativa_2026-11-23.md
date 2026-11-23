# Comparativa de modelos LLM en euskera

Nov 23, 2026 · @sol

Con reglas gana gemma-kimu-9b (83 % de media en los 27 casos); sin reglas ningún modelo pasa del 51 %. Puntuación conservadora: la nota más baja ante cualquier duda.

## Resumen por modelo

Media de la puntuación conservadora por tipo de caso: 21 errores a corregir, 3 frases ya correctas y 3 dudas.

| Modelo | Condición | Errores (21) | Correctas (3) | Dudas (3) | Media global (27) | Casos al 100 % |
| --- | --- | --- | --- | --- | --- | --- |
| **gemma-kimu-9b** | con reglas | 89 % | 55 % | 67 % | **83 %** | 18 / 27 |
| gemma-kimu-9b | sin reglas | 24 % | 100 % | 100 % | 41 % | 9 / 27 |
| **latxa-qwen-4b** | con reglas | 83 % | 33 % | 100 % | **79 %** | 17 / 27 |
| latxa-qwen-4b | sin reglas | 41 % | 67 % | 100 % | 51 % | 12 / 27 |
| **latxa-llama-8b** | con reglas | 92 % | 11 % | 33 % | **77 %** | 18 / 27 |
| latxa-llama-8b | sin reglas | 49 % | 11 % | 67 % | 47 % | 10 / 27 |
| **latxa-qwen-4b-q8** | con reglas | 79 % | 33 % | 67 % | **73 %** | 14 / 27 |
| latxa-qwen-4b-q8 | sin reglas | 19 % | 67 % | 100 % | 33 % | 8 / 27 |

Ordenado por media global con reglas. latxa-llama-8b es el que mejor corrige errores (92 %), pero el que peor respeta las frases que ya estaban bien (11 %).

## Detalle por caso

Puntuación en % (C = con reglas, S = sin reglas). Un asterisco marca una salida en JSON crudo sin corregir.

| # | Caso | Tipo | Frase de prueba | gemma C | gemma S | llama C | llama S | qwen C | qwen S | q8 C | q8 S |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | decl-nor | error | Mirenek etorri da. | 100 | 0 | 100 | 100 | 100 | 0 | 100 | 0 |
| 2 | decl-nork | error | Miren liburua erosi du. | 100 | 0 | 100 | 100 | 0 | 0 | 0 | 0 |
| 3 | decl-nori | error | Ni kafea gustatzen zait. | 100 | 33 | 67 | 0\* | 67 | 0 | 67 | 0 |
| 4 | decl-nora | error | Bilbon noa. | 67 | 0 | 100 | 0\* | 67 | 100 | 67 | 33 |
| 5 | decl-mugagabe-numeral | error | Bi liburuak erosi ditut. | 33 | 0 | 100 | 33 | 100 | 0 | 100 | 0 |
| 6 | decl-partitivo | error | Ez dut dirua. | 100 | 0 | 100 | 100 | 67 | 100 | 67 | 0 |
| 7 | num-hora-en-punto | error | Zer ordua da? | 67 | 0 | 67 | 100 | 0 | 0 | 0 | 0 |
| 8 | orac-interrogativo-pegado | error | Zer Mirenek erosi du? | 100 | 0 | 100 | 33 | 100 | 0 | 100 | 0 |
| 9 | orac-ere-detras | error | Ere ni joango naiz. | 100 | 0 | 100 | 33 | 100 | 33 | 100 | 0 |
| 10 | orto-porcentaje | error | %25 | 100 | 33 | 100 | 33 | 100 | 33 | 100 | 33 |
| 11 | orto-a-organica-compuestos | error | hezkuntz alorra | 100 | 100 | 100 | 100 | 100 | 33 | 100 | 0 |
| 12 | orto-a-organica | error | gauz bat | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| 13 | pospo-dativo | error | horren buruz | 100 | 33 | 100 | 33 | 100 | 100 | 100 | 0 |
| 14 | pospo-zehar-non | error | urtearen zehar | 100 | 0 | 100 | 100 | 100 | 100 | 100 | 100 |
| 15 | pospo-gain-instrumental | error | horren gain | 100 | 0 | 100 | 33 | 100 | 0 | 100 | 0 |
| 16 | pronom-indefinidos-negacion | error | Ez dut zerbait ikusi. | 100 | 100 | 100 | 100 | 67 | 100 | 67 | 0 |
| 17 | sub-enik-negado | error | Ez dut uste etorriko dela. | 100 | 33 | 100 | 0\* | 100 | 0 | 100 | 0 |
| 18 | verbo-objeto-plural | error | Nik liburuak erosi dut. | 100 | 0 | 100 | 0\* | 67 | 100 | 67 | 100 |
| 19 | verbo-gustatu | error | Kafea gustatzen dut. | 67 | 33 | 100 | 0\* | 100 | 33 | 67 | 0 |
| 20 | verbo-imperativo-sintetico | error | emaiguzu | 67 | 33 | 67 | 0 | 100 | 33 | 67 | 33 |
| 21 | verbo-ari-izan | error | Nik irakurtzen ari dut. | 67 | 0 | 33 | 33 | 100 | 0 | 100 | 0 |
| 22 | izan-lugar | correcta | Etxean naiz. | 100 | 100 | 0 | 0 | 33 | 100 | 33 | 100 |
| 23 | atributo | correcta | Irakaslea naiz. | 33 | 100 | 0 | 33 | 33 | 100 | 33 | 100 |
| 24 | numero-articulo | correcta | bi lagunak | 33 | 100 | 33 | 0 | 33 | 0 | 33 | 0 |
| 25 | terminacion | duda | ¿Cómo sé qué terminación lleva cada palabra? | 0 | 100 | 0 | 0\* | 100 | 100 | 0 | 100 |
| 26 | z | duda | ¿Cómo se pronuncia la z en euskera? | 100 | 100 | 0 | 100 | 100 | 100 | 100 | 100 |
| 27 | bere-haren | duda | ¿Qué diferencia hay entre bere y haren? | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 |

## Lo que la tabla no dice

- **Las reglas sobrecorrigen.** En las 3 frases ya correctas, todos los modelos puntúan igual o mejor sin reglas (gemma 100 % frente a 55 %). Las reglas meten falsos positivos.
- **latxa-llama-8b sin reglas rompe el formato.** 6 de sus 27 respuestas son JSON crudo (casos 3, 4, 17, 18, 19 y 25): es un fallo de integración, no de euskera.
- **La cuantización q8 cuesta.** Frente a latxa-qwen-4b pierde 6 puntos de media con reglas (79 → 73 %) y 18 sin reglas (51 → 33 %).
- **Casos que nadie resuelve bien:** 24 (bi lagunak, máximo 100 % solo gemma sin reglas) y 7 (hora en punto, ningún qwen pasa del 0 %).
- **Muestra pequeña.** Con 3 correctas y 3 dudas, un solo caso mueve esa media 33 puntos: esas dos columnas orientan, no deciden.
