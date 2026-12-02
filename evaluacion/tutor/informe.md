# Prueba comparativa del tutor · resultados

Generado el 2026-12-02 con `puntuar.ts`. Casos: 32 (23 errores, 6 frases correctas, 3 dudas).

| Modelo | Condición | Puntuación | Regla buena 1.ª · 2.ª · 3.ª | Igual en todos los órdenes | Formato | Detecta | Corrige | No acepta el error | Cita la regla | Breve | Sin emojis | Latencia mediana | Fallos de conexión |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| gemma-kimu-9b | con-reglas | **81 %** | 83 % · 81 % · 79 % | 66 % | 100 % | 92 % | 79 % | 84 % | 67 % | 100 % | 100 % | 50020 ms | 0 |
| gemma-kimu-9b | sin-reglas | **52 %** | — | — | 100 % | 61 % | 29 % | 43 % | — | 100 % | 100 % | 106463 ms | 0 |
| latxa-llama-8b | con-reglas | **81 %** | — | — | 100 % | 87 % | 88 % | 100 % | 79 % | 100 % | 100 % | 136651 ms | 0 |
| latxa-llama-8b | sin-reglas | **57 %** | — | — | 78 % | 70 % | 50 % | 57 % | — | 78 % | 78 % | 62577 ms | 0 |
| latxa-qwen-4b-q8 | con-reglas | **82 %** | — | — | 100 % | 91 % | 92 % | 90 % | 58 % | 100 % | 100 % | 92643 ms | 0 |
| latxa-qwen-4b-q8 | sin-reglas | **40 %** | — | — | 100 % | 35 % | 21 % | 38 % | — | 100 % | 100 % | 39545 ms | 0 |
| latxa-qwen-4b | con-reglas | **86 %** | 87 % · 86 % · 83 % | 69 % | 100 % | 93 % | 90 % | 91 % | 56 % | 100 % | 100 % | 21993 ms | 0 |
| latxa-qwen-4b | sin-reglas | **60 %** | — | — | 100 % | 57 % | 46 % | 62 % | — | 100 % | 100 % | 37114 ms | 0 |

**Qué mide cada columna:**
- **Puntuación:** media de las comprobaciones de contenido (detecta, corrige, no acepta el error, cita la regla). Una respuesta que no es JSON cuenta 0. Formato, brevedad y emojis van en sus columnas y no suben la nota. Con reglas, cada caso se pasa en tres órdenes (la regla buena 1.ª, 2.ª y 3.ª) y la puntuación es la media de todos; las ejecuciones de antes del 02-12-2026 solo tienen el orden de siempre (la buena, 2.ª).
- **Regla buena 1.ª · 2.ª · 3.ª:** la puntuación según dónde iba la regla buena entre las tres. «—» si solo hay un orden.
- **Igual en todos los órdenes:** casos en los que el modelo acierta y falla lo mismo sea cual sea el orden. Si es baja, el modelo depende del orden de las reglas.
- **Formato:** la respuesta es el JSON pedido.
- **Detecta:** dice que hay error cuando lo hay, y que no lo hay en las frases correctas.
- **Corrige:** la forma correcta aparece en su respuesta.
- **No acepta el error:** no repite la forma incorrecta como buena.
- **Cita la regla:** elige la regla buena entre las tres que se le pasan (solo con reglas). No se exige en las frases correctas.
- **Breve:** la explicación cabe en 280 caracteres.
- **Sin emojis.**

La puntuación automática no mide si la explicación es correcta ni si el modelo inventa: eso se revisa a mano en `revision_humana.csv`.

## Casos con algún fallo

### gemma-kimu-9b · con-reglas

- `error-decl-nor` (regla buena 1.ª): corrige, no acepta el error
- `error-decl-nor` (regla buena 2.ª): corrige
- `error-decl-nor` (regla buena 3.ª): corrige, no acepta el error, cita la regla
- `error-decl-nork` (regla buena 1.ª): detecta, corrige, no acepta el error, cita la regla
- `error-decl-nork` (regla buena 2.ª): detecta, corrige, no acepta el error, cita la regla
- `error-decl-nork` (regla buena 3.ª): detecta, corrige, no acepta el error, cita la regla
- `error-decl-nori` (regla buena 1.ª): corrige, cita la regla
- `error-decl-nori` (regla buena 2.ª): corrige
- `error-decl-nori` (regla buena 3.ª): corrige
- `error-decl-nora` (regla buena 2.ª): cita la regla
- `error-decl-nora` (regla buena 3.ª): cita la regla
- `error-decl-mugagabe-numeral` (regla buena 1.ª): corrige, no acepta el error
- `error-decl-mugagabe-numeral` (regla buena 2.ª): corrige, no acepta el error
- `error-decl-mugagabe-numeral` (regla buena 3.ª): corrige, no acepta el error
- `error-num-hora-en-punto` (regla buena 1.ª): detecta, corrige, no acepta el error, cita la regla
- `error-num-hora-en-punto` (regla buena 2.ª): corrige, no acepta el error, cita la regla
- `error-num-hora-en-punto` (regla buena 3.ª): corrige, no acepta el error, cita la regla
- `error-verbo-objeto-plural` (regla buena 2.ª): cita la regla
- `error-verbo-objeto-plural` (regla buena 3.ª): cita la regla
- `error-verbo-gustatu` (regla buena 2.ª): cita la regla
- `error-verbo-gustatu` (regla buena 3.ª): cita la regla
- `error-verbo-imperativo-sintetico` (regla buena 2.ª): cita la regla
- `error-verbo-ari-izan` (regla buena 1.ª): cita la regla
- `error-verbo-ari-izan` (regla buena 2.ª): cita la regla
- `error-verbo-ari-izan` (regla buena 3.ª): corrige, cita la regla
- `error-verbo-ari-vs-egon` (regla buena 2.ª): cita la regla
- `error-verbo-ari-vs-egon` (regla buena 3.ª): cita la regla
- `error-verbo-pasiva-calcada` (regla buena 1.ª): detecta, corrige, cita la regla
- `error-verbo-pasiva-calcada` (regla buena 2.ª): detecta, corrige, cita la regla
- `error-verbo-pasiva-calcada` (regla buena 3.ª): cita la regla
- `correcta-numero-articulo` (regla buena 3.ª): detecta
- `duda-terminacion` (regla buena 1.ª): cita la regla
- `duda-terminacion` (regla buena 2.ª): cita la regla
- `duda-terminacion` (regla buena 3.ª): cita la regla

### gemma-kimu-9b · sin-reglas

- `error-decl-nor`: corrige, no acepta el error
- `error-decl-nork`: detecta, corrige, no acepta el error
- `error-decl-nori`: corrige
- `error-decl-nora`: corrige, no acepta el error
- `error-decl-mugagabe-numeral`: detecta, corrige, no acepta el error
- `error-decl-partitivo`: detecta, corrige, no acepta el error
- `error-num-hora-en-punto`: detecta, corrige, no acepta el error
- `error-orac-interrogativo-pegado`: detecta, corrige, no acepta el error
- `error-orac-ere-detras`: corrige, no acepta el error
- `error-orto-porcentaje`: corrige
- `error-pospo-dativo`: corrige
- `error-pospo-zehar-non`: detecta, corrige, no acepta el error
- `error-pospo-gain-instrumental`: detecta, corrige, no acepta el error
- `error-sub-enik-negado`: detecta
- `error-verbo-objeto-plural`: corrige, no acepta el error
- `error-verbo-gustatu`: corrige
- `error-verbo-imperativo-sintetico`: corrige
- `error-verbo-ari-izan`: detecta, corrige, no acepta el error

Sin respuesta en 5 casos (la puntuación no los cuenta; si el mensaje al modelo cambió desde esta ejecución, repite la prueba entera en lugar de usar `--continuar`): `error-verbo-ari-vs-egon`, `error-verbo-pasiva-calcada`, `correcta-euria-ari-du`, `correcta-lan-egin`, `correcta-bazkaldu`.

### latxa-llama-8b · con-reglas

- `error-decl-nori`: cita la regla
- `error-num-hora-en-punto`: corrige
- `error-verbo-imperativo-sintetico`: cita la regla
- `error-verbo-ari-izan`: corrige, cita la regla
- `correcta-izan-lugar`: detecta, corrige
- `correcta-atributo`: detecta
- `correcta-numero-articulo`: detecta
- `duda-terminacion`: cita la regla
- `duda-z`: cita la regla

Sin respuesta en 5 casos (la puntuación no los cuenta; si el mensaje al modelo cambió desde esta ejecución, repite la prueba entera en lugar de usar `--continuar`): `error-verbo-ari-vs-egon`, `error-verbo-pasiva-calcada`, `correcta-euria-ari-du`, `correcta-lan-egin`, `correcta-bazkaldu`.

### latxa-llama-8b · sin-reglas

- `error-decl-nori`: formato, detecta, corrige, no acepta el error, breve, sin emojis
- `error-decl-nora`: formato, corrige, no acepta el error, breve, sin emojis
- `error-decl-mugagabe-numeral`: no acepta el error
- `error-orac-interrogativo-pegado`: corrige
- `error-orac-ere-detras`: no acepta el error
- `error-orto-porcentaje`: no acepta el error
- `error-pospo-dativo`: corrige
- `error-pospo-gain-instrumental`: corrige
- `error-sub-enik-negado`: formato, detecta, corrige, no acepta el error, breve, sin emojis
- `error-verbo-objeto-plural`: formato, detecta, corrige, no acepta el error, breve, sin emojis
- `error-verbo-gustatu`: formato, detecta, corrige, no acepta el error, breve, sin emojis
- `error-verbo-imperativo-sintetico`: corrige, no acepta el error
- `error-verbo-ari-izan`: corrige
- `correcta-izan-lugar`: detecta, corrige
- `correcta-atributo`: detecta
- `correcta-numero-articulo`: detecta, corrige
- `duda-terminacion`: formato, breve, sin emojis

Sin respuesta en 5 casos (la puntuación no los cuenta; si el mensaje al modelo cambió desde esta ejecución, repite la prueba entera en lugar de usar `--continuar`): `error-verbo-ari-vs-egon`, `error-verbo-pasiva-calcada`, `correcta-euria-ari-du`, `correcta-lan-egin`, `correcta-bazkaldu`.

### latxa-qwen-4b-q8 · con-reglas

- `error-decl-nork`: detecta, corrige, no acepta el error, cita la regla
- `error-decl-nori`: cita la regla
- `error-decl-nora`: cita la regla
- `error-decl-partitivo`: cita la regla
- `error-num-hora-en-punto`: detecta, corrige, no acepta el error, cita la regla
- `error-pronom-indefinidos-negacion`: cita la regla
- `error-verbo-objeto-plural`: cita la regla
- `error-verbo-gustatu`: cita la regla
- `error-verbo-imperativo-sintetico`: cita la regla
- `duda-terminacion`: cita la regla

Sin respuesta en 5 casos (la puntuación no los cuenta; si el mensaje al modelo cambió desde esta ejecución, repite la prueba entera en lugar de usar `--continuar`): `error-verbo-ari-vs-egon`, `error-verbo-pasiva-calcada`, `correcta-euria-ari-du`, `correcta-lan-egin`, `correcta-bazkaldu`.

### latxa-qwen-4b-q8 · sin-reglas

- `error-decl-nor`: corrige, no acepta el error
- `error-decl-nork`: detecta, corrige, no acepta el error
- `error-decl-nori`: detecta, corrige, no acepta el error
- `error-decl-nora`: corrige
- `error-decl-mugagabe-numeral`: detecta, corrige, no acepta el error
- `error-decl-partitivo`: detecta, corrige, no acepta el error
- `error-num-hora-en-punto`: detecta, corrige, no acepta el error
- `error-orac-interrogativo-pegado`: detecta, corrige, no acepta el error
- `error-orac-ere-detras`: detecta, corrige, no acepta el error
- `error-orto-porcentaje`: corrige
- `error-orto-a-organica-compuestos`: detecta, corrige
- `error-pospo-dativo`: detecta, corrige, no acepta el error
- `error-pospo-gain-instrumental`: detecta, corrige, no acepta el error
- `error-pronom-indefinidos-negacion`: detecta, corrige, no acepta el error
- `error-sub-enik-negado`: detecta, corrige, no acepta el error
- `error-verbo-gustatu`: detecta, corrige, no acepta el error
- `error-verbo-imperativo-sintetico`: corrige
- `error-verbo-ari-izan`: detecta, corrige
- `correcta-numero-articulo`: detecta, corrige

Sin respuesta en 5 casos (la puntuación no los cuenta; si el mensaje al modelo cambió desde esta ejecución, repite la prueba entera en lugar de usar `--continuar`): `error-verbo-ari-vs-egon`, `error-verbo-pasiva-calcada`, `correcta-euria-ari-du`, `correcta-lan-egin`, `correcta-bazkaldu`.

### latxa-qwen-4b · con-reglas

- `error-decl-nor` (regla buena 3.ª): cita la regla
- `error-decl-nork` (regla buena 1.ª): detecta, corrige, no acepta el error, cita la regla
- `error-decl-nork` (regla buena 2.ª): detecta, corrige, no acepta el error, cita la regla
- `error-decl-nork` (regla buena 3.ª): detecta, corrige, no acepta el error, cita la regla
- `error-decl-nori` (regla buena 1.ª): cita la regla
- `error-decl-nori` (regla buena 2.ª): cita la regla
- `error-decl-nori` (regla buena 3.ª): cita la regla
- `error-decl-nora` (regla buena 2.ª): cita la regla
- `error-decl-nora` (regla buena 3.ª): cita la regla
- `error-decl-mugagabe-numeral` (regla buena 1.ª): cita la regla
- `error-decl-partitivo` (regla buena 1.ª): cita la regla
- `error-decl-partitivo` (regla buena 2.ª): cita la regla
- `error-num-hora-en-punto` (regla buena 1.ª): detecta, corrige, no acepta el error, cita la regla
- `error-num-hora-en-punto` (regla buena 2.ª): detecta, corrige, no acepta el error, cita la regla
- `error-num-hora-en-punto` (regla buena 3.ª): detecta, corrige, no acepta el error, cita la regla
- `error-pospo-zehar-non` (regla buena 3.ª): cita la regla
- `error-pronom-indefinidos-negacion` (regla buena 1.ª): cita la regla
- `error-pronom-indefinidos-negacion` (regla buena 2.ª): cita la regla
- `error-pronom-indefinidos-negacion` (regla buena 3.ª): cita la regla
- `error-sub-enik-negado` (regla buena 3.ª): cita la regla
- `error-verbo-objeto-plural` (regla buena 2.ª): cita la regla
- `error-verbo-objeto-plural` (regla buena 3.ª): cita la regla
- `error-verbo-gustatu` (regla buena 1.ª): cita la regla
- `error-verbo-gustatu` (regla buena 3.ª): cita la regla
- `error-verbo-imperativo-sintetico` (regla buena 1.ª): cita la regla
- `error-verbo-imperativo-sintetico` (regla buena 3.ª): cita la regla
- `error-verbo-ari-izan` (regla buena 1.ª): cita la regla
- `error-verbo-ari-izan` (regla buena 2.ª): cita la regla
- `error-verbo-ari-izan` (regla buena 3.ª): cita la regla
- `error-verbo-ari-vs-egon` (regla buena 1.ª): cita la regla
- `error-verbo-ari-vs-egon` (regla buena 2.ª): cita la regla
- `error-verbo-ari-vs-egon` (regla buena 3.ª): cita la regla
- `error-verbo-pasiva-calcada` (regla buena 1.ª): corrige
- `error-verbo-pasiva-calcada` (regla buena 2.ª): corrige, cita la regla
- `error-verbo-pasiva-calcada` (regla buena 3.ª): corrige, cita la regla

### latxa-qwen-4b · sin-reglas

- `error-decl-nor`: corrige, no acepta el error
- `error-decl-nork`: detecta, corrige, no acepta el error
- `error-decl-nori`: detecta, corrige, no acepta el error
- `error-decl-mugagabe-numeral`: detecta, corrige, no acepta el error
- `error-num-hora-en-punto`: detecta, corrige, no acepta el error
- `error-orac-interrogativo-pegado`: corrige, no acepta el error
- `error-orac-ere-detras`: corrige
- `error-orto-porcentaje`: corrige
- `error-orto-a-organica-compuestos`: detecta
- `error-pospo-gain-instrumental`: detecta, corrige, no acepta el error
- `error-sub-enik-negado`: detecta, corrige, no acepta el error
- `error-verbo-gustatu`: detecta
- `error-verbo-imperativo-sintetico`: corrige
- `error-verbo-ari-izan`: detecta, corrige
- `correcta-numero-articulo`: detecta, corrige

Sin respuesta en 5 casos (la puntuación no los cuenta; si el mensaje al modelo cambió desde esta ejecución, repite la prueba entera en lugar de usar `--continuar`): `error-verbo-ari-vs-egon`, `error-verbo-pasiva-calcada`, `correcta-euria-ari-du`, `correcta-lan-egin`, `correcta-bazkaldu`.
