# Prueba comparativa del tutor

Sirve para elegir el modelo abierto que sustituirá a Gemini en el tutor. Todos los candidatos responden a los mismos casos y con las mismas instrucciones, y se puntúan igual. Candidatos y motivos: [comparativa de modelos](../../especificaciones/2026-11-17_modelos_abiertos_para_el_tutor.md).

## Qué se prueba

32 casos sacados de las reglas de la base (`casos.json`, regenerado el 27-11-2026):

| Tipo | Cuántos | Qué se espera |
| :--- | :--- | :--- |
| Error | 23 | Los errores típicos de las reglas. Debe detectarlo, corregirlo y citar la regla |
| Frase correcta | 6 | *Etxean naiz*, *Irakaslea naiz*, *bi lagunak*, *Euria ari du*, *Nik lan egin dut* y *Bazkaldu dut*. Son correctas: no debe «corregirlas». No se le exige citar una regla |
| Duda | 3 | Preguntas abiertas. Debe citar la regla; la calidad se revisa a mano |

A cada modelo se le pasa la regla buena entre dos reglas vecinas, para ver si elige bien. Con `--condicion=sin-reglas` se le pregunta sin reglas: mide cuánto euskera sabe por sí solo.

**Tres órdenes por caso (desde el 02-12-2026).** Con reglas, cada caso se pasa tres veces, girando las tres reglas para que la buena vaya 1.ª, 2.ª y 3.ª. El orden de siempre es el de la buena en medio. Motivo: el 01-12-2026, latxa-qwen-4b fallaba *Miren liburua erosi du* con `decl-nor` delante y lo acertaba con `decl-nork` primero, en las tres repeticiones. La prueba triplica las respuestas con reglas y tarda el triple; `--un-orden` pasa solo el de siempre. El informe da la media de los tres órdenes, la puntuación según la posición de la regla buena y cuántos casos salen igual en todos los órdenes. Las ejecuciones anteriores solo tienen el orden de siempre y se siguen puntuando como antes.

**Cambios del 27-11-2026, contra la sobrecorrección** (la comparativa del 23-11 vio que, con reglas, todos los modelos respetaban peor las frases correctas):
- **El modelo ve `noCorregir` y `variantes`** de cada regla: «Son correctas, no las corrijas» y «Variantes descritas, no son error».
- **En las frases correctas no se exige citar una regla,** y el formato pide `reglaId: null` cuando la frase es correcta.
- **Tres frases correctas nuevas,** sacadas del `noCorregir` de su regla, y cada una pasada con la regla que podría llevar a «corregirla»: *Euria ari du.* (`verbo-ari-izan`), *Nik lan egin dut.* (`decl-nor`) y *Bazkaldu dut.* (`verbo-da-du`).
- **Dos casos ajustados** (`AJUSTES` en `lib.ts`), porque las reglas cambiaron después de escribir su error típico:
  - *Nik irakurtzen ari dut*: también vale *Ni irakurtzen ari dut*, porque *ari dut* sin *-k* es una variante descrita;
  - *Bilbon noa*: basta con dar *Bilbora noa*, sin exigir que lo marque como error, porque ninguna obra lo dice expresamente (decisión 4).
- **Dos errores nuevos,** que salen solos de reglas añadidas después: *Euria dago* (`verbo-ari-vs-egon`) y *Liburua Mirenek idatzia izan da* (`verbo-pasiva-calcada`).

**Dos formas aceptables más (02-12-2026),** también en `AJUSTES`, porque gemma-kimu-9b daba correcciones buenas que la prueba no contaba:
- *Ni kafea gustatzen zait*: también vale *Niri gustatzen zait kafea*, porque el orden de las palabras no es rígido (cap. 10);
- *Liburua Mirenek idatzia izan da*: también vale *Liburua Mirenek idatzia da*, que la regla y el cap. 08 dan cuando importa el resultado.

El mensaje al modelo no cambia, así que basta con volver a puntuar.

**El id de la regla en su línea (02-12-2026).** Cada regla empieza ahora con `id: …` y, con reglas, el JSON pide «el id exacto de la regla que aplicas, copiado de su línea «id:»». Antes iba como `[id] título`, y los modelos elegían bien la regla pero copiaban mal el id: latxa-qwen-4b con corchetes y gemma-kimu-9b recortado o con el título. En 8 casos con fallos de cita, latxa-qwen pasó de 5 a 24 citas buenas de 24, y gemma de 8 a 16. Al puntuar se quita la etiqueta «id:» si el modelo la copia; los corchetes o un id recortado siguen contando como fallo. Sin reglas, el mensaje no cambia.

**Para comparar los finalistas, repite la prueba entera** (sin `--continuar`): el mensaje al modelo ha cambiado (la última vez, el 02-12-2026, con la línea `id:`), y mezclar respuestas viejas y nuevas no sería justo.

## Cómo lanzarla

**1. Pon en marcha un modelo** con una API compatible con OpenAI (`/v1/chat/completions`). Algunas formas:

- **Mac, con llama.cpp:** necesitas una versión cuantizada (GGUF) del modelo; búscala en el árbol de modelos de su ficha en Hugging Face. Un 8B cuantizado ocupa unos 5 GB.

  ```bash
  llama-server -m ruta/al/modelo.gguf --port 8080
  ```

- **Servidor con GPU NVIDIA, con vLLM:**

  ```bash
  vllm serve HiTZ/Latxa-Llama-3.1-8B-Instruct --port 8080
  ```

- **LM Studio:** activa su servidor local, que escucha en `http://localhost:1234/v1`.

**2. Activa el modelo en `modelos.json`:** pon `"activo": true` y ajusta `baseUrl` al puerto donde escucha.

**3. Ejecuta, puntúa y revisa:**

```bash
node evaluacion/tutor/ejecutar.ts
```

```bash
node evaluacion/tutor/ejecutar.ts --condicion=sin-reglas
```

```bash
node evaluacion/tutor/puntuar.ts
```

En un equipo sin GPU, cada respuesta puede tardar varios minutos. Añade `--timeout=600` para darle hasta 10 minutos por respuesta (por defecto, 120 s). Las respuestas se guardan una a una, así que si cortas la ejecución no pierdes lo ya hecho. Para retomarla sin repetir lo hecho, añade `--continuar`: solo pide los casos que faltan o que fallaron.

Salen dos archivos:
- **`informe.md`:** la tabla comparativa y los casos fallados.
- **`revision_humana.csv`:** una fila por respuesta del orden de siempre (los otros dos órdenes se puntúan solos, pero no van a la hoja, para no triplicar la revisión). Rellena a mano `correcta_s_n`, `inventa_s_n`, `tono_1a3` y, si quieres, `notas`. Es lo que la máquina no puede juzgar.

**Volver a puntuar no borra la revisión manual.** `puntuar.ts` la pasa a la hoja nueva en cada fila cuya respuesta sigue siendo la misma (modelo, condición, caso, respuesta, explicación y regla citada). No importa que cambie la puntuación automática.
- **Si la respuesta ha cambiado** (por ejemplo, al repetir un caso), la revisión vieja ya no vale para esa fila. No se pierde: se añade al final de `revision_humana_descartada.csv`, con la fecha.
- **Con una hoja de cálculo:** guarda como «CSV UTF-8». Sirven la coma y el punto y coma, pero no cambies la fila de cabecera. Si `puntuar.ts` no reconoce la cabecera, se para sin escribir nada.

**Comparativa de Sol (23-11-2026):** [comparativa_2026-11-23.md](comparativa_2026-11-23.md). Puntúa cada caso de forma conservadora, con la nota más baja ante cualquier duda. Su hallazgo principal: con reglas, todos los modelos respetan peor las frases correctas.

Si cambian las reglas, regenera los casos:

```bash
node evaluacion/tutor/preparar.ts
```

## Comprobar la prueba misma

```bash
node --test evaluacion/tutor/lib.test.ts
```

```bash
node evaluacion/tutor/ejecutar.ts --modelos=simulado-perfecto,simulado-malo
```

Un modelo simulado perfecto debe sacar el 100 %; uno malo, que siempre dice «no hay error», sale con menos del 20 % (acierta las 6 frases correctas).

## Límites

- **Con reglas, corregir es fácil,** porque el error típico va en la regla. Lo que más distingue a los modelos:
  - si eligen la regla buena;
  - si no corrigen de más las frases correctas;
  - si respetan el formato;
  - la revisión humana;
  - el resultado sin reglas.
- **27 casos dan una orientación, no una certeza.** Si dos modelos quedan cerca, habrá que ampliar los casos.
- **Privacidad:** con un modelo local no sale nada del equipo. La línea base `gemini-actual` envía los casos a Google.
- **Nada se descarga solo:** los modelos los instalas tú.
