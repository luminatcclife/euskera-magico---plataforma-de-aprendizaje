# Prueba comparativa del tutor · resultados

Generado el 2026-11-27 con `puntuar.ts`. Casos: 32 (23 errores, 6 frases correctas, 3 dudas).

| Modelo | Condición | Puntuación | Formato | Detecta | Corrige | No acepta el error | Cita la regla | Breve | Sin emojis | Latencia mediana | Fallos de conexión |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| gemma-kimu-9b | con-reglas | **88 %** | 100 % | 96 % | 96 % | 95 % | 75 % | 100 % | 100 % | 174615 ms | 0 |
| gemma-kimu-9b | sin-reglas | **52 %** | 100 % | 61 % | 29 % | 43 % | — | 100 % | 100 % | 106463 ms | 0 |
| latxa-llama-8b | con-reglas | **81 %** | 100 % | 87 % | 88 % | 100 % | 79 % | 100 % | 100 % | 136651 ms | 0 |
| latxa-llama-8b | sin-reglas | **57 %** | 78 % | 70 % | 50 % | 57 % | — | 78 % | 78 % | 62577 ms | 0 |
| latxa-qwen-4b-q8 | con-reglas | **82 %** | 100 % | 91 % | 92 % | 90 % | 58 % | 100 % | 100 % | 92643 ms | 0 |
| latxa-qwen-4b-q8 | sin-reglas | **40 %** | 100 % | 35 % | 21 % | 38 % | — | 100 % | 100 % | 39545 ms | 0 |
| latxa-qwen-4b | con-reglas | **88 %** | 100 % | 91 % | 92 % | 90 % | 71 % | 100 % | 100 % | 75489 ms | 0 |
| latxa-qwen-4b | sin-reglas | **60 %** | 100 % | 57 % | 46 % | 62 % | — | 100 % | 100 % | 37114 ms | 0 |

**Qué mide cada columna:**
- **Puntuación:** media de las comprobaciones de contenido (detecta, corrige, no acepta el error, cita la regla). Una respuesta que no es JSON cuenta 0. Formato, brevedad y emojis van en sus columnas y no suben la nota.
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

- `error-decl-nora`: cita la regla
- `error-decl-mugagabe-numeral`: corrige, no acepta el error
- `error-num-hora-en-punto`: cita la regla
- `error-verbo-gustatu`: cita la regla
- `error-verbo-imperativo-sintetico`: cita la regla
- `error-verbo-ari-izan`: cita la regla
- `correcta-numero-articulo`: detecta
- `duda-terminacion`: cita la regla

Sin respuesta en 5 casos (la puntuación no los cuenta; si el mensaje al modelo cambió desde esta ejecución, repite la prueba entera en lugar de usar `--continuar`): `error-verbo-ari-vs-egon`, `error-verbo-pasiva-calcada`, `correcta-euria-ari-du`, `correcta-lan-egin`, `correcta-bazkaldu`.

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

- `error-decl-nork`: detecta, corrige, no acepta el error, cita la regla
- `error-decl-nori`: cita la regla
- `error-decl-nora`: cita la regla
- `error-decl-partitivo`: cita la regla
- `error-num-hora-en-punto`: detecta, corrige, no acepta el error, cita la regla
- `error-pronom-indefinidos-negacion`: cita la regla
- `error-verbo-objeto-plural`: cita la regla

Sin respuesta en 5 casos (la puntuación no los cuenta; si el mensaje al modelo cambió desde esta ejecución, repite la prueba entera en lugar de usar `--continuar`): `error-verbo-ari-vs-egon`, `error-verbo-pasiva-calcada`, `correcta-euria-ari-du`, `correcta-lan-egin`, `correcta-bazkaldu`.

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
