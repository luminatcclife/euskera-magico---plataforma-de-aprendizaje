# Índice maestro · Euskera mágico

Actualizado: 01-01-2027

## Estado actual

> Base de conocimientos de euskera batua, de A1 a B2, en `base_conocimiento/`: 21 capítulos por capas, `indice.json`, 165 reglas en JSON (`reglas/`, 12 dominios; 24 verificadas, por clasificar entre norma y descripción, y 1 con «⚠ comprobar»), y un diccionario en red de 24 familias y 117 palabras con transcripción AFI y fuente (lo que la base no recoge, contrastado en [EH], Elhuyar, OEH y EBE); 5 piezas llevan «⚠ comprobar». Tienen test propio. El audio del diccionario está generado (117 archivos, voz Maider de Pocket TTS, CC BY 4.0), pero falta escucharlo.
> La aplicación consulta las reglas por `src/utils/gramatikaRepository.ts` (23-12-2026). Wireframes hechos de Hoy, Aula y Deberes (escritorio; falta el móvil de Deberes); el resto de áreas, en pausa. Ver «Matriz de pantallas», «Aula virtual», «Hoy» y «Código de colores», en `especificaciones/proyecto/` (copia del Project, 23-11-2026).
> Tutor: **modelo elegido, latxa-qwen-4b** (Latxa-Qwen3.5-4B, Q4_K_M), decisión 1, anotada el 23-12-2026. Con reglas saca un 93 %, frente al 88 % de gemma-kimu-9b (02-12-2026). **Conectado el 23-12-2026, sin Gemini:** los ajustes de la conversación los detecta y explica el sistema con la base; el modelo contesta las dudas citando una regla. *Ane ura edan du* se corrige con `decl-nork` y la clase queda guardada. Probado en el Mac de la usuaria el 23-12-2026.

> Alcance v2.0, aprobado el 23-11-2026 (sustituye al v1.2): la v1 es Hoy, Aula, Deberes y la Unidad 1 (**desde el 01-01-2027, las clases 1 a 16 del plan de A1**); el hito es que el tutor corrija *Ane ura edan du* con `decl-nork`. Decisiones abiertas, con quién y cuándo, en su §11 ([alcance v2.0](especificaciones/2026-11-22_documento_de_alcance_v2.md)).

*(Estas líneas son las que se pegan en la plantilla al empezar una sesión).*

## Siguiente paso propuesto

**Lista para el 24-11-2026, por orden:**
1. **Confirmar en git lo del 23-11:** `bibliografia.json`, `bibliography.test.ts`, el cap. 17 y este índice.
2. **La usuaria:** reunir sus PDF en una carpeta suya, fuera del proyecto, y borrar los duplicados (`3812 (1).pdf` y `75445 (1).pdf`). Decir de dónde se descargaron, para poner los enlaces en `bibliografia.json`.
3. **Hecho (27-11-2026): preparar la prueba del tutor para el 06-12** (paso 3 de abajo):
   - que el modelo vea `noCorregir` y `variantes`;
   - no exigir que cite una regla en las frases correctas;
   - más frases correctas (*Euria ari du.*, *Nik lan egin dut.*, *Bazkaldu dut.*);
   - revisar los casos *ari dut* y *Bilbon noa*.
4. **La sesión de reglas:** verificar las 5 reglas que faltan de la Unidad 1 (`decl-e-epentetica`, `sint-articulo-final`, `orto-r-final`, `orto-signos-final` y `estilo-saludos`, esta con el EH). La segunda obra puede salir de EGLU I, que ya está en PDF.
5. **Si queda tiempo:** tarea 16 (paso 3, citas estructuradas). La tarea 20 (campo `consultadas`) está hecha (23-12-2026).

No toca: el quinto lote de reglas (aplazado hasta el hito) ni las decisiones de diseño del 13-12.

**Modelo del tutor: elegido, latxa-qwen-4b** (23-12-2026). Conectado el mismo día (paso 4). Tabla completa en [informe.md](evaluacion/tutor/informe.md).

1. **Revisión manual, sin hacer:** el modelo se eligió con la prueba automática, que no mide si las explicaciones son correctas ni si inventa. Conviene revisar al menos las filas de latxa-qwen-4b en `evaluacion/tutor/revision_humana.csv`: rellenar `correcta_s_n`, `inventa_s_n` y `tono_1a3`.
   - Se puede volver a puntuar sin perder lo rellenado. Si una respuesta cambia, su revisión vieja pasa a `revision_humana_descartada.csv`.
   - Con una hoja de cálculo, guardar como «CSV UTF-8» y sin tocar la fila de cabecera.
2. **Hecho (23-12-2026): elegir entre los dos finalistas** (decisión 1). latxa-llama-8b y la Q8 quedaron descartados el 23-11-2026. Resultados del 02-12-2026 en el Mac nuevo, con tres órdenes de reglas:

   | | **Latxa-Qwen3.5-4B (Q4), elegido** | Gemma-Kimu-9B |
   | :--- | :--- | :--- |
   | Con reglas | **93 %** | 88 % |
   | Sin reglas (Mac viejo) | **60 %** | 52 % |
   | Frases correctas respetadas | **18 de 18** | 16 de 18 |
   | Casos iguales en los tres órdenes | **29 de 32** | 25 de 32 |
   | Respuesta mediana | **20 s** | 42 s |
   | Tamaño | **2,71 GB** | 5,76 GB |
   | Licencia | **Apache-2.0** | Gemma (con restricciones de uso) |

3. **Mejorar las instrucciones y la puntuación.** Hecho: el id de la regla en su línea, no exigir cita en las frases correctas, `noCorregir` y `variantes` en el mensaje, y *Euria ari du.* como frase correcta. Queda, si hace falta:
   - pedirle que compare la frase con el «error típico» de cada regla;
   - añadir dos ejemplos resueltos y casos nuevos.
4. **Conectar el tutor a las reglas:** el texto, hecho (23-12-2026); queda la voz. Plan original: texto, y voz con Pocket TTS y Whisper/XLS-R. Poner primero la regla más pertinente: con `decl-nork` delante, latxa-qwen-4b corrige *Miren liburua erosi du*; con ella 2.ª o 3.ª, no.

**Cuando llegue el Mac nuevo:** recompilar llama.cpp para su procesador y volver a descargar el modelo elegido (pedir permiso; comprobar su SHA-256 con la API de Hugging Face).

```bash
git clone --depth 1 https://github.com/ggml-org/llama.cpp ~/llama.cpp
```

```bash
cd ~/llama.cpp && cmake -B build -DGGML_NATIVE=ON -DLLAMA_CURL=OFF && cmake --build build -j --target llama-server
```

- Gemma-Kimu: `https://huggingface.co/itzune/Gemma-Kimu-9b-it-Q4_K_M-GGUF/resolve/main/gemma-kimu-9b-it-q4_k_m.gguf`. Necesita la plantilla `evaluacion/tutor/plantillas/gemma-kimu-chat-template.jinja` (`--jinja --chat-template-file …`): sin ella no sabe cuándo parar.
- Latxa-Qwen 4B Q4: `https://huggingface.co/itzune/Latxa-Qwen3.5-4B-GGUF/resolve/main/HiTZ-Latxa-Qwen3.5-4B-Instruct-Q4_K_M.gguf` (arrancar con `--reasoning off`).

**Después, la ruta de la v1** ([alcance v2.0](especificaciones/2026-11-22_documento_de_alcance_v2.md), §3 y §4; las 14 decisiones abiertas, con quién y cuándo, están en su §11):
1. **Hecho (23-12-2026): campo `consultadas` en las reglas** (tarea 20). `decl-nork` ya puede marcar *Ane ura edan du* como error: la usuaria decidió el 23-12-2026 que una regla dada sin excepciones cuenta como «expresamente» (ver «Decisiones tomadas»). El tutor ya está conectado (paso 4). El ajuste lo detecta el sistema, no el modelo, así que no depende del orden de las reglas.
2. **Verificar el resto de las reglas de la Unidad 1:** `decl-e-epentetica`, `sint-articulo-final`, `orto-r-final`, `orto-signos-final` y `estilo-saludos`.
3. **Las reglas que usan los textos de la Unidad 1** (decisión 4 del alcance, 29-11-2026) y la **segunda clase** (decisión 5, 06-12-2026).
4. **Conectar el tutor a las reglas** (pasos 3 y 4 de arriba), con `noCorregir` y `variantes` en el mensaje al modelo.
5. **Hito:** el alumno escribe *Ane ura edan du*, el tutor lo corrige con `decl-nork` y la clase queda guardada (alcance §3.4).

**Aplazado hasta cumplir el hito:** el quinto lote de reglas (tarea 18) y cualquier lote fuera de la v1 (alcance §3.4 y §10).

## Cola de trabajo (pendientes y en curso)

| # | Tarea | Estado | Dónde está el detalle |
| :--- | :--- | :--- | :--- |
| 1 | Reglas en JSON + capa pedagógica (nivel, prerrequisitos, color, ancla visual, mnemotecnia, error típico, par mínimo) | Cuatro lotes hechos, más los cambios de la usuaria del 21-11-2026: 165 reglas en 12 dominios (24 verificadas, por clasificar entre norma y descripción; 4 con «⚠ comprobar»; 5 con `noCorregir`). Cubren los 17 errores frecuentes del cap. 13. El cuarto (21-11-2026) añade números, verbo y ortografía de capas 2–3 y el dominio `estilo` (registros y cortesía del cap. 13). Faltan las capas 2–3 de subordinadas, oración, pronombres, sintagma, formación y conectores | [base_conocimiento/README.md](base_conocimiento/README.md) · `reglas/` |
| 2 | Prototipo del evaluador GOP: wav2vec2 + alineación CTC, calibrado con Common Voice | En cola | Especificaciones §1 · [cap. 19](base_conocimiento/19_pronunciacion_y_tecnologia_del_habla.md) |
| 3 | Ampliar el diccionario en red con transcripción y audio | **Hecho en parte** (21-11-2026): de 12 a 24 familias y de 66 a 117 palabras. Cada palabra lleva su transcripción (AFI, guía de lectura y variantes válidas) y la sección de la base de donde sale. Test `networkDictionary.test.ts`: 8 en verde. Verificadas el mismo día las palabras con «⚠ comprobar» (el recuento «37 de 40» no cuadra con las 5 que quedan: sin recontar); quedan con aviso 5 palabras (*langabezia, egunkari, ikuskizun, hiruzpalau, elkarrizketa*), con 5 piezas por explicar (*-zia*, *-kari*, *-kizun*, *-zpa-* de *hiruzpalau* y el origen de *elkarrizketa*). **Audio generado** (22-11-2026): 117 WAV en `public/audio/diccionario/` (4,3 MB), con la voz Maider de Pocket TTS (itzune, CC BY 4.0). Falta escucharlos y marcar `revisado` (guía en `evaluacion/audio_diccionario/README.md`) | [cap. 19](base_conocimiento/19_pronunciacion_y_tecnologia_del_habla.md), «Diccionario con transcripción y audio» · [README de la base](base_conocimiento/README.md), «Diccionario en red» |
| 4 | Arquitectura técnica: FastAPI, PostgreSQL + pgvector, Redis, WebSockets | La de la v1, **decidida** (23-11-2026): Vite, `localStorage` y un servidor local para el modelo, sin sincronización móvil–escritorio (alcance v2, §7). La completa, después de la v1 | Especificaciones §3 |
| 5 | Experiencia y funciones: aula con IA, móvil/escritorio, deberes, caja de herramientas | Wireframes hechos de Hoy, Aula y Deberes (escritorio; falta el móvil de Deberes). Áreas 3–7 en pausa (22-11-2026) | Especificaciones §4 · «Matriz de pantallas», «Aula virtual», «Hoy» y «Código de colores», en `especificaciones/proyecto/` (copia del Project, 23-11-2026) |
| 6 | Revisión del contenido por un especialista (filólogo o docente de euskaltegi) | Pendiente · humano. Imprescindible para dar la v1 por fiable. Persona: 20-12-2026; revisión, cuando las 12 reglas de la Unidad 1 estén verificadas (alcance v2, decisión 3) | Alcance v2, §4 |
| 7 | Contenidos B1–C2 y exámenes propios | Enlazados los de Ikasbil; propios pendientes | cap. 18, tabla de Ikasbil |
| 10 | Instalar dependencias para poder ejecutar `npm test` | **Hecho** (01-12-2026, Mac nuevo): Node 24 y `npm install`. `npm test`, 123/123; `node --test evaluacion/tutor/lib.test.ts`, 16/16. `npm install` crea `package-lock.json` (el proyecto traía `bun.lock`) | — |
| 12 | Contrastes sin par mínimo en la base: *tz / tx* y *s / x*. Hacen falta pares para que el evaluador los distinga | Pendiente | `reglas/pronunciacion.json` |
| 13 | Sustituir por modelos abiertos el texto del tutor (Gemini) y su voz (la del navegador, que sin voz vasca lee con voz castellana). Texto: Latxa-Llama-3.1-8B-Instruct, Latxa-Qwen3.5-4B o salamandra-7b-instruct-2606. Voz: Pocket TTS de itzune; Whisper y XLS-R para escuchar | **Texto, decidido (23-12-2026): latxa-qwen-4b** (Q4_K_M), con 93 % frente al 88 % de gemma-kimu-9b (02-12-2026). Conectado el 23-12-2026 (`src/services/tutor.ts`), para las dudas; la voz, después. Lo anterior a la elección: **Latxa 8B probado** (18-11-2026): 82 % con reglas, 57 % sin reglas. Pero da por erróneas las 3 frases correctas y a veces inventa formas. Detalle en `evaluacion/tutor/informe.md`. **Latxa-Qwen 4B (Q4_K_M), candidato principal** (19-11-2026): 84 % con reglas y 60 % sin ellas, la mitad de rápido. Acepta las 3 frases correctas, pero deja pasar 2 errores y escribe el id de la regla entre corchetes. La Q8_0 no mejora: 79 % y 41 %. **Gemma-Kimu-9B terminado** (21-11-2026): 87 % con reglas y 53 % sin ellas. Es la mejor nota con reglas, pero tarda más del doble que Latxa-Qwen 4B, ocupa el doble y tiene licencia Gemma. Rechaza 1 de las 3 frases correctas. Pendiente: revisión manual. Salamandra, descartada por ahora: no publica resultados en euskera. **Comparativa de la usuaria (23-11-2026,** `evaluacion/tutor/comparativa_2026-11-23.md`, puntuación conservadora): con reglas, gemma-kimu-9b 83 %, latxa-qwen-4b 79 %, latxa-llama-8b 77 % y q8 73 %. Frases correctas respetadas: 55 %, 33 %, 11 % y 33 %. Las reglas provocan sobrecorrección en todos los modelos. Fechas propuestas: revisión manual, 29-11-2026; elección, 06-12-2026, con el umbral de la prueba y el tiempo de respuesta (alcance v2, decisiones 1, 13 y 14) | [Comparativa](especificaciones/2026-11-17_modelos_abiertos_para_el_tutor.md) · [Prueba](evaluacion/tutor/README.md) |
| 16 | Bibliografía y rigor de las reglas: meter la base bibliográfica de la usuaria como datos (`bibliografia.json`, unida al cap. 17), clasificar el peso de cada fuente (norma, descriptiva, didáctica), poner en cada regla citas con su ubicación («II, §15.1.1, p. 437») y un test que solo deje «verificada» una regla con cita de norma consultada directamente | **En curso.** Paso 2 hecho (23-11-2026): `base_conocimiento/bibliografia.json`, con las 33 fuentes del cap. 17 (5 nuevas: EAB1979, TestuAnt2008, Azkue1923, Etxebarne2015, ZubiriErraza2012), peso, tipo de consulta y PDF de la usuaria cuando lo hay (EGLU I–VII, la Laburra y otras). Test `src/utils/bibliography.test.ts`: claves del cap. 17 y del archivo coinciden, y las reglas solo citan claves que existen. El campo `consultadas` ya está (tarea 20, 23-12-2026). Faltan: pasar las citas de las reglas a citas estructuradas (paso 3) y el test de niveles (qué reglas llegan al nivel 1) | [Especificación](especificaciones/2026-11-22_bibliografia_y_rigor_de_las_reglas.md) |
| 18 | **Quinto lote de reglas**, con las capas 2–3 que faltan: subordinadas (tiempo, concesión, modo, estilo indirecto, consecutivas y correlativas); oración (negación completa, respuestas, exclamaciones, *ere / behintzat / bakarrik*); pronombres (declinación completa, intensivos, reflexivo y recíproco); sintagma, formación de palabras, adverbios y conectores | **Aplazado** hasta cumplir el hito de la v1 (alcance v2, §3.4) | `reglas/` |
| 19 | Unidades A1 de la v1 (decisión 1b del borrador del alcance v2.0) | Propuesta hecha (22-11-2026); la decide la usuaria. Ya decidido: el tutor marca error como dice la tarea 16, y el borrador v2 está alineado. Elegida la opción A: la v1 es la Unidad 1, y la Unidad 6 va justo después. El punto 5.2 (decisión 4 del alcance) está decidido el 23-11-2026. Queda el 5.4 (reglas de A2 que piden las unidades de A1), que el alcance no recoge | [especificación](especificaciones/2026-11-22_unidades_a1_de_la_v1.md) |
| 24 | Curso de A1 clase a clase: 28 clases en 6 bloques, desde cero. *Gaur zer egin dut?* pasa a ser la clase 12 | **En curso** (26-12-2026): plan propuesto; clases 1 a 6 (el bloque 1) escritas y en la aplicación, por revisar; la 6, por probar. La v1 son las clases 1 a 16 (01-01-2027). Faltan: las clases 7 a 11 y 13 a 16, y añadir las citas encontradas a las tres reglas de la clase 2 | [Plan](especificaciones/2026-12-26_plan_a1_clase_a_clase.md) · [Clases 1 y 2](especificaciones/2026-12-26_clases_1_y_2.md) · [Clase 3](especificaciones/2026-12-26_clase_3.md) · [Clase 4](especificaciones/2026-12-29_clase_4.md) · [Clase 5](especificaciones/2027-01-01_clase_5.md) · [Clase 6](especificaciones/2027-01-01_clase_6.md) · [Frase a frase](especificaciones/2026-12-29_frase_a_frase.md): cada frase se explica antes de preguntar (29-12-2026) · [Hoja de teoría](especificaciones/2026-12-29_hoja_de_teoria.md) al final de cada clase (29-12-2026) |
| 25 | Ciclo de los deberes: proponerlos al cerrar la clase, hacerlos cuando se quiera, entregarlos, corregirlos y comentarlos al empezar la clase siguiente | **Programado** (26-12-2026), por probar la usuaria. Fuera de esta tanda: «Añadir deberes», el campo de texto libre, los 2 minutos de práctica tras una observación y reescribir la frase ajustada | `src/utils/homework.ts`, `src/utils/homeworkReview.ts` · «Decisiones 19-11» y «Aula virtual», en `especificaciones/proyecto/` |
| 20 | Campo `consultadas` en las reglas (obra y página de cada obra de consulta mirada) y test que impida marcar error por nivel 2 con menos de dos obras (alcance v2, §4) | **Hecho** (23-12-2026): 18 reglas con `consultadas`; criterio en `src/utils/ruleBacking.ts` y 4 tests en `knowledgeRules.test.ts`. La aplicación lo usa con `puedeMarcarError`. Pueden marcar error por nivel 2 `decl-nork`, `verbo-ari-izan` y `verbo-ari-vs-egon` | [Especificación](especificaciones/2026-11-22_bibliografia_y_rigor_de_las_reglas.md) |
| 23 | Arquitectura de la base de conocimiento: interfaz `GramatikaRepository` por la que piden la base el tutor, la app y la prueba; fuente de verdad en git y datos derivados generados; un formato (JSON) con un esquema por tipo de contenido (reglas, fichas de fuentes, tablas, textos de clase). Adapta la propuesta de tres pilares de la usuaria | **En curso** (23-12-2026): `src/utils/gramatikaRepository.ts`, con cuatro de los métodos (falta `reglasDeUnidad`). Primero, la interfaz con cinco métodos para la v1; textos de clase y tablas del cap. 09, después del hito; PostgreSQL, con la tarea 4 | [Especificación](especificaciones/2026-11-23_arquitectura_de_la_base_de_conocimiento.md) |

## Hechas

| # | Tarea | Estado | Dónde está el detalle |
| :--- | :--- | :--- | :--- |
| 11 | El cap. 02 escribe los millares con punto (*12.500*); la norma 203 recomienda un espacio (*12 500*), aunque admite que el punto está muy extendido | **Hecho** (23-11-2026): millares con espacio (*12 500*) según la norma 203, §3.2.1.1; los años, sin separar (§3.2.1.2). Cambiados los cap. 02, 07 y 18; ninguna regla ni el diccionario usaban punto | [cap. 02](base_conocimiento/02_ortografia.md) · norma 203, §3.2.1.1 |
| 21 | Cap. 17 (`17_bibliografia.md`, línea 23): pasar EGLB de «De memoria» a «consultada directamente» y apuntar el índice de la tarea 16 | **Hecho** (23-11-2026): EGLB, «consultada directamente» (2.ª ed., 2002, PDF de Euskaltzaindia), con los apartados leídos. EG2021, consultada en línea y citada por apartado. EGLU II, consultado; los demás volúmenes, de memoria. Norma 202 añadida. Apartado nuevo «Comprobaciones del 21 al 23-11-2026» | `base_conocimiento/17_bibliografia.md` |
| 22 | Buscar en EGLU una cita literal de *lan egin* (ergativo y *du* sin objeto) como segunda fuente de `decl-nork` y `verbo-da-du`; hoy solo cuelga del grupo «egin + nombre» de la Laburra, pág. 11 | **Hecho** (23-11-2026): segunda obra, EG2021 (§18.3.1a, §23.2.2.1b y c, §1.8b, §23.2.2.4a y d), en `decl-nor`, `decl-nork`, `verbo-da-du` y `verbo-nork-sin-objeto`. Cita literal: *Jonek bi orduan lan egin du* (§23.2.1.3.1i). `decl-nork` no tiene variación descrita en ninguna de las dos obras. En «sin objeto → *da*», EG2021 describe más variación (*afaldu da/du*, *dantzatu da/du*, *irten du* en vizcaíno): falta decidir si se añaden como variantes | Alcance v2, §4 condición 2 |
| 8 | Añadir la base a `analisis_psicopedagogico.md` (§6) y al documento de alcance | **Hecho** (22-11-2026): el §6 del análisis tiene una tabla nueva que relaciona cada principio o función con lo que aporta la base y su estado. El documento de alcance pasa a la versión 1.2, con el apartado 3.5 y la base entre los entregables. Cifras comprobadas en los archivos | [Análisis, §6](analisis_psicopedagogico.md) · `.aistudio/artifacts/brain/d9d6b643-06d0-4d40-ba73-bd0cb1375703/documento_alcance.md`, §3.5 |
| 9 | Control de versiones (la carpeta no tiene git) | **Hecho** (22-11-2026): repositorio git local en la rama `main`, con un primer commit (`22f8617`, 266 archivos); el historial, con `git log`. Publicado en GitHub el 23-12-2026, en abierto: [luminatcclife/euskera-magico---plataforma-de-aprendizaje](https://github.com/luminatcclife/euskera-magico---plataforma-de-aprendizaje) (remoto `origin`, por SSH) | `.gitignore` |
| 14 | `puntuar.ts` reescribía `revision_humana.csv` entera: al volver a puntuar se perdía lo rellenado a mano | **Hecho** (21-11-2026): se conserva si la respuesta es la misma, y si cambió se aparta a `revision_humana_descartada.csv` | [README de la prueba](evaluacion/tutor/README.md) |
| 15 | La regla `verbo-ari-izan` dice que *ari izan* va «siempre» con NOR, pero el cap. 08 da *Euria ari du*. La regla nueva `verbo-tiempo-atmosferico` lleva «⚠ comprobar» por eso. No se ha cambiado el texto de `verbo-ari-izan`, porque lo usa la prueba del tutor | **Hecho** (21-11-2026), por decisión de la usuaria. `verbo-ari-izan` dice ahora: con NOR; con fenómenos meteorológicos, lo habitual es *ari du* (también se admite *ari da*). Lleva *Euria ari du.* en el campo nuevo `noCorregir`. Excepción añadida al cap. 08 y contrastada con EGLU II (§8.2.2 y §15.1.1) y el EBE. Solo queda «⚠ comprobar» para *ari da*, que ninguna de las dos fuentes ilustra | `reglas/verbo.json` · [cap. 08](base_conocimiento/08_el_verbo.md), «*Ari izan*: la acción en curso» |
| 17 | *ari izan*: *ari du* como variante, no como error (EGLU II, pp. 437, 438 y 158) | **Hecho** (22-11-2026). `verbo-ari-izan` dice ahora: sujeto siempre en absolutivo, auxiliar habitual *izan* y *ari du* como variante descrita (lo habitual con el tiempo atmosférico). Campo nuevo `variantes`, con test. Cap. 08 al día | `reglas/verbo.json` · [cap. 08](base_conocimiento/08_el_verbo.md), «*Ari izan*: la acción en curso» |

## Decisiones tomadas

- **La base es la fuente de verdad:** el tutor IA consulta la base y no explica reglas de memoria.
- **Diseño visual:** nada hasta validar los wireframes (hechos para Hoy, Aula y Deberes; los de Hoy, validados el 24-12-2026; desde el 01-01-2027, dashboard de entrada, Estudiar y aula solo para la clase, validados por Sol: §16 de su documento, y los colores de la gramática, en §7 del código de colores; el resto, pendientes de revisión).
- **Recursos externos:** se enlazan, no se copian.
- **Norma:** euskera batua según Euskaltzaindia. Las dudas se marcan «⚠ comprobar» hasta verificarlas con la fuente.
- **Perfil:** adultos con TDAH y altas capacidades. Baja carga cognitiva y «el porqué» a mano.
- **Tutor:** dejará de usar Gemini (decidido el 17-11-2026). Lo sustituye latxa-qwen-4b (ver «Modelo del tutor», más abajo). Hecho el 23-12-2026: `geminiTutor.ts` y su dependencia, eliminados.
- **Aula (18-11-2026):** chat de burbujas con una sola activa; las seis fases son estructura, no navegación.
- **Color (18-11-2026):** lo pone Biok; los roles NORK/NORI/NOR, con subrayado y etiqueta. El color nunca es la única señal.
- **Perfil (18-11-2026):** ajustes por dimensión, sin perfiles fijos (falta aplicarlo a Ajustes de Hoy).
- **Hoy (19-11-2026):** es el recibidor, con barra de áreas. Deberes tiene pantalla propia. Wireframes validados y pantalla programada el 24-12-2026; ver §14 de «Hoy».
- **Visibilidad sin castigo (19-11-2026):** sustituye a «sin culpa» a secas. Sin rachas que se rompen ni rojo agresivo, pero se dice lo no hecho, con fecha y sin adjetivos.
- **Deberes (19-11-2026):** el tutor fija la fecha, corrige solo y lo cuenta al empezar la clase siguiente. Formulario solo si el enunciado viene estructurado. Programado el 26-12-2026: solo es «ajuste» lo que cumple el criterio para marcar error; lo demás es un matiz o queda «sin comprobar», y se dice. No corrige el modelo de IA.
- **Cuándo marca error el tutor (22-11-2026):** con una araua numerada, o cuando todas las fuentes de consulta de Euskaltzaindia (EGLU, EG2021, EBE, EH y la Gramática Laburra, EGLB) lo dan por incorrecto. Si describen variación, es una variante: no se marca como error, y el tutor puede decir cuál es la forma habitual. Es la regla de la tarea 16 (§2 bis); el borrador del alcance v2 está alineado. «Todas las fuentes» quiere decir: al menos una obra de consulta de Euskaltzaindia lo da expresamente por incorrecto, y ninguna de las consultadas describe variación; mínimo dos obras consultadas, anotadas en el campo `consultadas` de la regla (alcance v2, §4).
- **Qué cuenta como «expresamente» (decisión de la usuaria, 23-12-2026):** también vale que una obra dé la regla sin excepciones, aunque no comente el error. Es lo que ya hacía el ejemplo de la especificación (*ari izan*, EGLU II, pág. 438: «siempre» en absolutivo). Siguen haciendo falta dos obras y que ninguna describa variación. Tiene que decirlo la obra: no bastan un modelo de declinación ni unos ejemplos. En `consultadas` se anota como `sin-excepciones`, aparte de `incorrecto`. *Bilbon noa* sigue sin marcarse (decisión 4).
- **Unidades de la v1 (22-11-2026):** solo la Unidad 1, *Lehen urratsak*, con una segunda clase de saludos y números. Esa clase no sirve para el hito: el hito exige que el tutor corrija *Ane ura edan du* con `decl-nork` (alcance v2, §3.4). ~~Justo después de la v1, la Unidad 6, *Zer ordu da?*, adelantada~~ (cambiado el 26-12-2026: la hora va después de presentarse y de la *-k*). La v1 sirve para comprobar la plataforma, no el curso entero.
- **La hora, al bloque 3 (26-12-2026):** en el curso de A1, *Zer ordu da?* va después de saludar y presentarse (bloque 1) y de contar el día con la *-k* (bloque 2). Sustituye a «la Unidad 6, justo después de la v1» del 22-11-2026 y a lo que dice el alcance (§3.1, §3.5 y §11). El resto del [plan de A1](especificaciones/2026-12-26_plan_a1_clase_a_clase.md) es propuesta. Qué clases entran en la v1, en la línea siguiente.
- **Qué entra en la v1 (decisión de la usuaria, 01-01-2027):** los tres primeros bloques del [plan de A1](especificaciones/2026-12-26_plan_a1_clase_a_clase.md), las clases 1 a 16: presentarse, contar el día con la *-k*, y la hora y los días. Sustituye a «solo la Unidad 1» del 22-11-2026. El hito de la v1 no cambia (*Ane ura edan du*, clase 12). El alcance no se toca: vale lo que dice aquí.
- **Alcance v2.0 aprobado (23-11-2026):** sustituye al v1.2 (`.aistudio/artifacts/brain/…/documento_alcance.md`), que queda como histórico. Se aprueba con sus 14 decisiones abiertas (§11): se cierran en este índice, con las fechas que propone el alcance. La cabecera del documento sigue diciendo «candidato a aprobación» porque el alcance no se toca; vale lo que dice aquí.
- **Finalistas del tutor (23-11-2026):** gemma-kimu-9b y latxa-qwen-4b (Q4_K_M). Quedan descartados latxa-llama-8b, que solo respeta el 11 % de las frases correctas, y la Q8 de latxa-qwen-4b, que es peor que la Q4 en todo. La elección entre las dos sigue siendo la decisión 1 del alcance (06-12-2026).
- **Modelo del tutor (decisión 1 del alcance, 23-12-2026):** latxa-qwen-4b (Latxa-Qwen3.5-4B-Instruct, Q4_K_M), elegido por la usuaria. Queda descartado gemma-kimu-9b. Se eligió con la prueba automática, sin revisión manual. La decisión 13 (umbral de la prueba) se cerró el 29-12-2026, en la línea siguiente; sigue abierta la 14 (tiempo de respuesta). El alcance no se toca: vale lo que dice aquí.
- **Umbral de la prueba del tutor (decisión 13 del alcance, 29-12-2026):** el modelo pasa si cumple las tres condiciones. Es lo que pide el criterio 7 de la v1 (§12).
  1. Al menos un 90 % de puntuación automática con reglas, con los tres órdenes.
  2. Todas las frases correctas respetadas, en los tres órdenes.
  3. Ninguna explicación falsa ni inventada en la revisión a mano (`revision_humana.csv`, filas con reglas del modelo elegido). Los errores que deja pasar sin explicar nada ya cuentan en la primera.
  - **latxa-qwen-4b (prueba del 02-12-2026):** cumple la 1 (93 %) y la 2 (18 de 18). Falta la 3, así que el criterio 7 sigue sin cumplirse.
  - Si cambian el modelo, los casos o el mensaje que recibe, se repite la prueba con el mismo umbral.
- **Arquitectura de la v1 (decisión 2 del alcance, 23-11-2026):** Vite + React + TypeScript, datos en `localStorage` y un servidor local para el modelo. Sin sincronización móvil–escritorio en la v1. La arquitectura completa (tarea 4) se decide después de la v1.
- **Documentos de diseño (decisión 12 del alcance, 23-11-2026):** «Decisiones 19-11» está integrado en «Aula virtual», «Hoy» y «Matriz de pantallas». Los cinco documentos del Project están en `especificaciones/proyecto/`, versionados; la copia buena es la del repositorio. En «Aula virtual» ya no figura «modelo elegido: Latxa-Llama-3.1-8B»; dice «por decidir», y desde el 23-12-2026 es latxa-qwen-4b (falta ponerlo en ese documento).
- **Millares (decisión 11 del alcance, 23-11-2026):** con espacio (*12 500*), como recomienda la norma 203, §3.2.1.1.
- **Reglas de los textos de la Unidad 1 (decisión 4 del alcance, 23-11-2026):** cuentan, es decir, bloquean la unidad. `decl-non`, `decl-nora` y `num-bat-detras` se verifican con dos obras (EGLB y EG2021); *Mirenen eguna* pasa a *Gaur*; *nik* queda en `decl-nork`. El tutor puede explicar *Bilbon noa*, pero no marcarlo como error. Detalle en `especificaciones/2026-11-23_decision_4_reglas_de_los_textos.md`.
- **Se trabaja según este índice (22-11-2026):** el documento de alcance v2.0 no se toca. Las decisiones nuevas, las fechas, las cifras y los avances se anotan aquí. Si algo deja de coincidir con el alcance, se apunta aquí y se avisa a la usuaria.

## Registro de sesiones

- **16-11-2026:** se crea la base de conocimientos (21 capítulos, índice, diccionario en red, tests).
- **17-11-2026:**
  - Resueltos los 4 «⚠ comprobar» con las normas 25, 87 y 203 y el EBE.
  - Corregidas las sibilantes del cap. 01.
  - Revisados Ikasbil y Bilbo Zaharra.
  - Verificados los recursos de voz.
  - Puestas en cola las especificaciones de IA, evaluador y plataforma.
  - Primer lote de 31 reglas en JSON, con test de trazabilidad (`src/utils/knowledgeRules.test.ts`, 8 tests en verde).
  - Segundo lote: 37 reglas más (pronombres, numerales, verbo de capa 2, oración, subordinación, partitivo). Total: 68.
  - Tercer lote: 31 reglas más (sintagma nominal, posposiciones, formación de palabras, declinación de capa 2, *-a* orgánica). Total: 99.
  - Conexión del tutor en pausa: se sustituirá Gemini. Comparativa de modelos abiertos de euskera en Hugging Face.
  - Common Voice 27.0 en euskera: CC0-1.0, 14,49 GB (el enlace de la 25.0 ya no funcionaba). Añadida la voz al plan del nuevo tutor.
  - Prueba comparativa de modelos del tutor en `evaluacion/tutor/`: 27 casos, puntuación automática y revisión manual. Comprobada con modelos simulados (9 tests en verde).
- **18-11-2026:**
  - Montado el entorno local, fuera del proyecto:
    - llama.cpp compilado para este Mac en `~/llama.cpp`: Intel Ivy Bridge con AVX y sin AVX2; la GPU no se usa.
    - Latxa-Llama-3.1-8B-Instruct Q4_K_M (4,92 GB, de mradermacher) en `~/modelos/`, con la huella SHA-256 comprobada.
  - `ejecutar.ts` admite `--timeout=` y guarda las respuestas caso a caso.
  - Primer caso: correcto (5/5) en 205 s.
    - Casi todo el tiempo se va en leer el mensaje: 4,3 tokens/s, frente a 2,7 tokens/s al escribir.
    - El servidor tarda unos 4 minutos en cargar el modelo.
  - Lanzadas las dos tandas de Latxa 8B y la puntuación.
    - Desacopladas de la sesión.
    - Registro en `~/modelos/evaluacion-latxa-8b.log`.
  - Resultado de Latxa 8B: 82 % con reglas y 57 % sin ellas.
    - Respuestas: de 70 a 189 s cada una.
    - Formato: con reglas, siempre respeta el JSON; sin reglas, falla en 6 de 27 casos.
    - Fallo grave: marca como erróneas las 3 frases correctas. A *Etxean naiz* le propone *Etxean nago*.
    - Inventa:
      - *Zer orduak dira?*;
      - una regla «B1» que no existe;
      - en `duda-z` responde sobre otra regla.
    - Servidor parado al terminar.
  - **Equipo provisional:** este Mac de 2012 es temporal; llegará uno de 2019 con i9 y 16 GB.
    - En el nuevo hay que recompilar llama.cpp y copiar `~/modelos/`.
    - Las puntuaciones valen en los dos equipos; las latencias, no.
- **19-11-2026:**
  - `ejecutar.ts --continuar` retoma una prueba cortada sin repetir los casos hechos.
  - Latxa-Qwen 4B (`--reasoning off`):
    - 84 % con reglas, 60 % sin ellas. Mediana de 75 s por respuesta, frente a 137 s del 8B.
    - Acepta como buenas las 3 frases correctas.
    - Deja pasar 2 errores (`error-decl-nork`, `error-num-hora-en-punto`).
    - Escribe el id de la regla entre corchetes (`[decl-nora]`), y la puntuación lo cuenta como fallo.
  - Servidor parado al terminar.
  - Latxa-Qwen 4B en Q8_0 (menos comprimido):
    - 79 % con reglas, 41 % sin ellas. Mediana de 93 s.
    - Falla los mismos 2 errores que la Q4 y escribe más corchetes.
    - Conclusión: los fallos no vienen de la compresión. Nos quedamos con la Q4.
  - Gemma-Kimu-9B (Orai, licencia Gemma):
    - El GGUF de itzune trae una plantilla de conversación que no es la de Gemma.
    - Se usa la de Orai, adaptada: las instrucciones de sistema van al principio del primer mensaje del usuario. Guardada en `~/modelos/gemma-kimu-chat-template.jinja`.
    - Prueba lanzada; quedó a medias.
  - Candidatos nuevos en Hugging Face:
    - Latxa 3 (122B-A10B): publicado el 18-11-2026. Ocupa unos 70 GB incluso cuantizado: solo serviría en un servidor alquilado.
    - Latxa-Qwen3-VL-8B: descartado. No publica resultados del 8B, y el 4B de esa familia queda por debajo.
  - Apagados del Mac de 2012: el sistema registra apagados forzados (código 3), sin avisos térmicos. Se cambia de ordenador.
- **20-11-2026:**
  - Relevo para el ordenador nuevo; los pasos están en «Siguiente paso propuesto».
  - Antes de devolver el Mac viejo: copiar `~/modelos/` y borrar `~/modelos/` y `~/llama.cpp` (unos 23 GB).
  - Servidor:
    - Arrancar:

      ```bash
      ~/llama.cpp/build/bin/llama-server -m ~/modelos/Latxa-Llama-3.1-8B-Instruct.Q4_K_M.gguf --port 8080 -c 4096 -np 1 -t 4 --jinja
      ```

    - Parar:

      ```bash
      pkill -f llama-server
      ```
- **21-11-2026:**
  - Sigue el Mac de 2012: el nuevo no ha llegado. `~/modelos/` estaba borrado; se vuelve a descargar Gemma-Kimu (5,76 GB), con la huella SHA-256 comprobada.
  - Gemma-Kimu-9B terminado: 87 % con reglas y 53 % sin ellas. Mediana de 175 s con reglas en este Mac. Comparativa en «Siguiente paso propuesto».
  - Dos fallos corregidos en `ejecutar.ts`:
    - `fetch` de Node cortaba la respuesta a los 300 s aunque `--timeout` fuera mayor (3 casos cortados). Ahora usa `node:http`. Comprobado con un servidor falso que tarda 310 s y con `--timeout=5`.
    - Con `--continuar` se perdían los casos hechos que iban detrás de la última respuesta nueva: se perdieron 5 y se repitieron. Comprobado con el modelo simulado. Las pruebas anteriores tienen sus 27 casos.
  - `puntuar.ts` ya no borra la revisión manual al volver a puntuar. La conserva en las filas cuya respuesta no ha cambiado y aparta las demás en `revision_humana_descartada.csv`. Lee la hoja guardada con coma o con punto y coma (Excel). Si no reconoce la cabecera, se para sin escribir nada.
  - Comprobado con una copia de la hoja real: guardada como Excel, con una respuesta cambiada y con la cabecera estropeada. En el proyecto, la hoja y el informe salen idénticos byte a byte.
  - `lib.test.ts`: 11/11 (2 tests nuevos de la hoja de revisión).
  - Guion de la prueba: `~/modelos/terminar-gemma-kimu.sh` (servidor, tandas, puntuación y parada). Registros en `~/modelos/evaluacion-gemma-kimu*.log`. Servidor parado.
  - Antes de devolver el Mac viejo: borrar `~/modelos/` (5,8 GB) y `~/llama.cpp`.
  - Diccionario en red ampliado (tarea 3 de la cola):
    - De 12 a 24 familias y de 66 a 117 palabras. Familias nuevas: *egin, hartu, egon, lagun, elkar, mendi, ogi, buru, esku, aurre, bi, hiru*. Palabras nuevas en *etxe, hitz, euskara, ikusi* y *gizon*. Todas copiadas de la base, con su traducción.
    - Transcripción guardada en cada entrada: `afi`, `lectura` y `variantes`. Sale de `euskeraPhonetics.ts` y distingue *z/s/x* y *tz/ts/tx* (norma 87).
    - Cada palabra cita su sección de la base. 40 llevan «⚠ comprobar».
    - Audio planificado con Pocket TTS de itzune: voces Maider o Antton, CC BY 4.0, unos 160 MB en ONNX. No se ha descargado nada. Antes de generar el resto, escuchar los pares *zu / su* y *hotz / hots*. La ficha no dice qué licencia tiene el audio generado. Descartados para el diccionario: Common Voice (frases, 14,49 GB), y Forvo, Elhuyar y Euskaltzaindia (no se vio audio reutilizable).
    - Código nuevo: `src/utils/networkDictionary.ts` (transcripción, nombre del audio y formato del JSON), `transcribeNetworkDictionary.ts` (regenera la transcripción) y `networkDictionary.test.ts` (7 tests).
    - Tests: `node --test` del diccionario y de las reglas, 15/15. Con `tsx`, `knowledgeBase` y `euskeraPhonetics`, 20/20.
    - Actualizados el cap. 19 (transcripción y plan del audio), el cap. 18 (ficha de Pocket TTS y diccionarios sin audio), el cap. 14, `indice.json` y el README de la base.
  - Verificadas las 40 palabras del diccionario con «⚠ comprobar»:
    - Consultados en línea [EH] (forma), Elhuyar (traducción), OEH (origen de piezas) y EBE (diptongos y *-ero*). Nada descargado.
    - Las 23 que no estaban en la base existen en [EH] y Elhuyar confirma su traducción. Ajustadas 4 traducciones al diccionario: *etxegabe* (sin techo), *eguneroko*, *jale* y *euskaltzale*.
    - Las 9 sin traducción en la base: confirmadas con Elhuyar.
    - Piezas confirmadas: *ola* en *ikastola* (OEH: taller, fábrica), *bizitza*, *ordu*, *zabal* y el *-zpa-* de *bizpahiru* (OEH: de *bi ezpada hiru*).
    - *aurreikusi*: la EBE da *aurrei.kusi* como diptongo; la transcripción era correcta.
    - Corregido en los cap. 03 y 05: *egunero* lleva *-ero* (tras consonante), no *-ro*, según la EBE.
    - Nuevo campo `contrastado` (obra, entrada, qué se comprueba, fecha) y plantillas de enlace en `contraste.obras`. Nuevo test de formato: `networkDictionary.test.ts` tiene ahora 8.
    - Quedan 5 «⚠ comprobar», todos de piezas: *-zia* (*langabezia*), *-kari* (*egunkari*) y *-kizun* (*ikuskizun*), que no explican ni la base ni los diccionarios; *-zpa-* en *hiruzpalau*; y el origen de *elkarrizketa*.
    - Tests: `node --test` del diccionario y de las reglas, 16/16. Con `tsx`, `knowledgeBase` y `euskeraPhonetics`, 20/20.
  - Cuarto lote de reglas (tarea 1 de la cola): 63 reglas más. Total: 162 en 12 dominios.
    - Números (14): *eta* en los números grandes, ordinales, hora completa, *Zer ordutan?*, fecha, distributivos, cuantificadores y edad. De capa 3: *bat* declinado, *etxe bi*, *bat ere ez*, *bizpahiru*, *dena / denak*.
    - Ortografía (15): signos, minúsculas y mayúsculas, *h*, *np / nb*, *b*, *r / rr*, coma, guion, ordinal con punto y cifra + caso. De capa 3: siglas, préstamos y topónimos.
    - Verbo (22): NOR-NORI-NORK, *lagundu* y *deitu*, NOR-NORI plural, habitual, futuro, raíz, verbos de estado, pasado habitual, desplazamiento del pasado, condicional, potencial, sintéticos con *ba-*, impersonal y tiempo atmosférico. De capa 3: resultativas, perífrasis, partículas modales, *egin* de énfasis, subjuntivo, *Joan behar naiz*, futuro de conjetura y pasiva calcada.
    - Dominio nuevo `estilo` (12, cap. 13): saludos, fórmulas, hermanos, peticiones corteses, carta formal, tratamientos, registros, *hika*, rasgos dialectales y tres recomendaciones de estilo. Añadido a `indice.json` y al test.
    - 8 reglas contrastadas con el texto oficial de la norma 203 (§4, §5, §8, §12.1, §14.3.2.1–5 y §15), leído en línea; nada guardado en el proyecto. Verificadas en total: 23.
    - Nuevo campo `comprobar` («⚠ comprobar: …»), con test. Solo lo lleva `verbo-tiempo-atmosferico` (ver tarea 15).
    - La prueba del tutor compara sin mayúsculas ni signos. Por eso, en 4 reglas de ortografía el error va en `porque` y no en `errorTipico`. Anotado en el README de la base.
    - No se ha tocado `evaluacion/tutor/` ni se ha ejecutado `preparar.ts`; `casos.json` no cambia. Si se vuelve a generar, sale un caso nuevo (`error-verbo-pasiva-calcada`) y cambia una vecina en `error-orto-porcentaje`, `error-orto-a-organica` y `correcta-numero-articulo`.
    - Para el cap. 07 (sin tocar): la norma 203 admite también *hiru eta laurdenak* (§14.3.2.3) y *lehenbiziko / lehendabiziko* (§5).
    - Tests con `node --test` (reglas, diccionario y prueba del tutor): 27/27. `knowledgeBase.test.ts` necesita `tsx` (tarea 10). Lo que comprueba de `indice.json` se revisó a mano.
  - Tarea 15 cerrada. La usuaria decidió la redacción y levantó, solo para esta regla, la restricción de no tocar las 99 anteriores.
    - `verbo-ari-izan` reformulada: *ari izan* + *-tzen* lleva izan (NOR): *ari naiz, ari zara, ari da*… Con fenómenos meteorológicos (*euria, elurra, haizea*…) lo habitual es *ari du*; *ari da* también se admite.
    - Nuevo campo `noCorregir`, con test: frases correctas que el tutor nunca marca como error. Lleva *Euria ari du.* en `verbo-ari-izan` y en `verbo-tiempo-atmosferico`.
    - Cap. 08, «*Ari izan*: la acción en curso»: quitado «siempre» y añadida la excepción, con sus fuentes.
    - Contrastado en línea, sin guardar nada en el proyecto:
      - EGLU II (reimpresión de 1997), §8.2.2: tabla de aspecto (*ari da, aritzen da, aritu da, ariko da*).
      - EGLU II, §15.1.1: el sujeto de *ari izan* va siempre en absolutivo; además de *izan*, que es lo más usado, a veces se usa *edun* (*elurra urtzen ari du*).
      - EBE, «ari izan ≠ egon»: con fenómenos meteorológicos lo correcto es *ari du*, no *egon*, aunque *ari izan* toma normalmente *da*. Remite a EGLU II, pp. 437-440.
    - Queda «⚠ comprobar» solo para *ari da* con esos sujetos: ninguna de las dos fuentes da un ejemplo. `verbo-tiempo-atmosferico` ya no lleva aviso; la única regla con aviso es ahora `verbo-ari-izan`.
    - `evaluacion/tutor/` sin tocar. Ojo: `ejecutar.ts` lee el texto de las reglas al ejecutarse, así que cualquier ronda nueva (también con `--continuar`) ya envía la regla reformulada.
    - Tests con `node --test`: 27/27.
- **22-11-2026:**
  - Audio del diccionario en red (tarea 3 de la cola), con permiso de la usuaria para descargar el modelo:
    - Descargado Pocket TTS de itzune en ONNX int8 (versión `96344d1`, 173 MB) en `~/modelos/pocket-tts-basque-onnx/`. Las 11 huellas SHA-256 coinciden con la API de Hugging Face.
    - Entorno aparte en `~/modelos/venv-tts/` (207 MB): Python 3.8 del sistema, onnxruntime 1.19.2, NumPy, SentencePiece, safetensors y soundfile. El guion del modelo pide Python 3.9 solo por las anotaciones: se carga sin tocarlo, con anotaciones diferidas. `huggingface_hub` se sustituye por un módulo que no se conecta: el modelo no puede descargar nada.
    - Guion nuevo: `scripts/generar_audio_diccionario.py`. Semilla fija por palabra; reintenta si la duración no cuadra con las sílabas.
    - Pares *zu / su*, *hazi / hasi*, *hotz / hots* y *atzo / atso* con las dos voces de estudio. Con Maider, la *z / tz* queda entre 2,2 y 2,9 kHz por encima de la *s / ts* en los cuatro; con Antton, *zu / su* solo 0,3 kHz. Elegida Maider.
    - 117 archivos en 313 s, sin reintentos ni avisos. Todos con `revisado: false`. Atribución en `public/audio/diccionario/ATRIBUCION.txt`.
    - Test `networkDictionary.test.ts` (8): ahora comprueba también la cabecera de cada WAV (PCM, mono, 24 kHz, 16 bits) y la voz.
    - Actualizados el cap. 19, el cap. 18 (Pocket TTS probado) y el bloque `audio` del diccionario.
    - **Fallo de otra sesión, sin tocar:** `knowledgeRules.test.ts` falla en `orto-h-sin-regla` (cuarto lote de reglas). Su ejemplo *deshidratazio* no aparece en el cap. 02, que es la fuente que cita. El resto de tests pasa: diccionario 8/8; con `tsx`, `knowledgeBase` y `euskeraPhonetics`, 20/20.
  - Movidos a la Papelera, por decisión de la usuaria, `~/modelos/pocket-tts-basque-onnx/` (173 MB) y `~/modelos/venv-tts/` (207 MB). El espacio no se libera hasta vaciarla. Para regenerar audio hay que volver a descargar el modelo (versión `96344d1`) y crear el entorno.
  - La base, en el análisis y en el documento de alcance (tarea 8 de la cola):
    - `analisis_psicopedagogico.md`, §6: párrafo y tabla «La base de conocimientos». Relaciona cada principio o función del análisis con lo que hay en la base y su estado. Lo planificado figura como planificado: escuchar el audio, conectar el tutor y el evaluador GOP.
    - Documento de alcance (`.aistudio/artifacts/brain/d9d6b643-06d0-4d40-ba73-bd0cb1375703/documento_alcance.md`; era el único candidato): versión 1.2, apartado 3.5 y entregable 7. Aclara que la base llega a B2 como consulta, pero el curso sigue en A1. El resto del documento no se ha actualizado (sigue diciendo 60 pruebas, por ejemplo), y su `.metadata.json` está sin tocar.
    - Cifras comprobadas en los archivos: 21 capítulos y 163 reglas en 12 dominios. De esas reglas, 23 están verificadas, 4 llevan «⚠ comprobar» y 3 llevan `noCorregir`. El diccionario tiene 24 familias y 117 palabras, con 5 «⚠ comprobar» y 117 audios sin revisar.
    - **Discrepancia, sin tocar:** «Estado actual» y el README de la base dicen 162 reglas y 1 «⚠ comprobar». Hay cambios del 21-11-2026, de 19:47 a 19:50, que no están en el registro:
      - en `verbo.json`, `ortografia.json`, `oracion.json` y `estilo.json`;
      - la regla nueva `verbo-ari-vs-egon`;
      - el aviso en `estilo-saludos` y en `orto-a-organica`;
      - *Euria ari da.* en el `noCorregir` de `verbo-ari-izan`;
      - el ejemplo *deshidratazio*, por el que falla el test.

      Puede ser trabajo a medias. Hay que confirmarlo antes de cambiar esas cifras.

      La sesión del cuarto lote confirma que esos cambios no son suyos. Por las fuentes que cita (EGLU I, III y VII y la Gramática Laburra), puede ser de una sesión «Reglas de conocimiento y evaluación de modelos». Según su revisión:
      - Hay 14 formas en 4 reglas que no aparecen en sus fuentes: *deshidratazio* y *oinarri* (`orto-h-sin-regla`), *zirimiri* (`orto-guion-parejas`), tres ejemplos de `verbo-ari-izan` y todo `verbo-ari-vs-egon`. El test solo enseña la primera.
      - Cambia también el texto de reglas anteriores: `orto-a-organica`, `orac-ere-detras` y `verbo-ari-izan`. La prueba del tutor envía ese texto en cada ronda nueva.
      - Hay que decidir si se completan, citando las fuentes en los capítulos, o se quitan. Lo decide la usuaria o la sesión que hizo los cambios.
      - **Resuelto el mismo día:** los cambios son de la usuaria y están completados (ver «Cambios de la usuaria en las reglas», más abajo).
    - Tests con `node --test` de reglas y diccionario: 15/16. Falla el de `orto-h-sin-regla` que ya está anotado arriba.
  - Control de versiones (tarea 9): repositorio git local en `main`, con un primer commit (`22f8617`, 266 archivos) firmado como sol, con su correo de la cuenta, solo en este repositorio.
    - El `.gitignore` deja fuera `.claude/settings.local.json`, `*.zip` (la copia `euskera-magico-proyecto.zip` sigue en la carpeta) y las capturas temporales de AI Studio (`.aistudio/**/.tempmediaStorage/`). El documento de alcance sí se versiona.
    - Comprobado antes del commit: no entra ninguna clave (solo `.env.example`) y el archivo más grande ocupa 77 KB.
    - Sin repositorio remoto. A partir de ahora, conviene hacer un commit al cerrar cada tarea.
  - Puesta en cola la tarea 16, bibliografía y rigor de las reglas, por petición de la usuaria. Está en `especificaciones/2026-11-22_bibliografia_y_rigor_de_las_reglas.md`. Punto de partida contado hoy: 30 de 163 reglas citan la norma, y 23 están verificadas.
  - Cambios de la usuaria en las reglas (21-11-2026, de 19:47 a 19:50), completados a petición suya:
    - Las 14 formas que no estaban en la base, llevadas a los capítulos con su fuente:
      - cap. 02, «La h»: la *h* tras consonante pasa de «nunca» a «casi nunca» (*alha*, *deshidratazio*, *inhibizio*), y la *h* se pierde en los compuestos (*oinarri*, *onartu*; pero *behaztopa-harri*). Fuente: EBE, «h letra (hatxe)».
      - cap. 02, «El guion»: *apurka-apurka*, *bor-bor* y *handi-mandi* (norma 25, II.2). Las reduplicaciones lexicalizadas como nombre, juntas: *zirimiri*, *dardara*, *zurrumurru*, *tirabira* (norma 202, §2.1.2.2.1).
      - cap. 08, «*Ari izan*»: *Elurra urtzen ari du* y *Eguna luzatzen ari du* ([EGLB], pág. 412) y *Euria ari da*, con su «⚠ comprobar». Apartado nuevo «*Ari izan* y *egon*», con los ejemplos de `verbo-ari-vs-egon` (EBE, «ari izan ≠ egon»; [EGLB], pág. 413).
    - Sin confirmar: *Ardiak zaintzen dago*. Se atribuye a EGLU VII (págs. 483-484), que no está en línea. Lleva «⚠ comprobar» en el cap. 08 y en el aviso de `verbo-ari-vs-egon`.
    - Contrastado en línea, sin guardar nada en el proyecto: el EBE, las normas 25 y 202 y [EGLB] (2.ª ed., 2002, mismo texto que la de 1993).
    - Tarea 15: no hay contradicción, pero sí un matiz. La regla dice ahora que *Euria ari da* no se marca como error porque sigue la regla general; el cap. 08 mantiene «se admite también *ari da*», con su aviso. Las dos protegen *Euria ari da.*
    - Cifras al día en «Estado actual», la fila 1 de la cola y el README de la base: 163 reglas en 12 dominios, 23 verificadas, 4 con «⚠ comprobar» (`estilo-saludos`, `orto-a-organica`, `verbo-ari-izan`, `verbo-ari-vs-egon`) y 3 con `noCorregir`.
    - `evaluacion/tutor/` sin tocar. Tests con `node --test` (reglas, diccionario y prueba del tutor): 27/27.
  - Tarea 17: *ari du* como variante, no como error. Lo pidió la usuaria tras revisar EGLU II.
    - Comprobado en el PDF de EGLU II (reimpresión de 1997), con la página impresa:
      - pág. 437: *ni euskal gramatika ikasten ari naiz*;
      - pág. 438: el sujeto de *ari izan* va siempre en absolutivo; con verbo transitivo hay dos «nor» (*ni gramatika ikasten ari naiz*). Además de *izan*, «la forma más usada», a veces se usa *edun*: *gizona sendatzen ari du*, con tendencia al este, y *elurra urtzen ari du*, *eguna luzatzen ari du*, en el oeste salvo en vizcaíno;
      - pág. 161: la tabla de §8.2.2 conjuga *erosten ari da*;
      - pág. 158: «Ez dugu uste arau estuegirik eman daitekeenik hemen» se refiere a las formas de aspecto de *ari* (*aritu da / ari izan da*, *ariko / arituko / ari izango da*), no a *ari da* frente a *ari du*. Así se cita en el cap. 08.
    - `verbo-ari-izan`:
      - regla: sujeto en absolutivo, auxiliar habitual *izan* y *ari du* como variante, lo habitual con el tiempo;
      - nuevo ejemplo: *Ni gramatika ikasten ari naiz.*;
      - error típico: la misma frase, pero ahora explica que el error es la *-k* y que *ari dut* es una variante descrita. Quitado «no es la forma recomendada»: no hay norma numerada que lo respalde.
    - Campo nuevo `variantes` (forma, nota y fuente), con test. Son variantes descritas en una fuente: no son error, pero el tutor puede proponer la forma habitual. En `verbo-ari-izan`: *Gizona sendatzen ari du.*, *Elurra urtzen ari du.* y *Eguna luzatzen ari du.*
    - `verbo-tiempo-atmosferico`: ya no habla de «la excepción», sino de la variante. `verbo-ari-vs-egon`, sin cambios: *Ardiak zaintzen dago* sigue con «⚠ comprobar».
    - Cap. 08, «*Ari izan*»: sujeto en absolutivo, la tabla, la variante con *edun*, el tiempo atmosférico y la pág. 158, con sus páginas y «comprobado por la usuaria el 22-11-2026».
    - Revisión para la tarea 16, sin cambiar nada:
      - con «recomienda», «recomendada» o «la norma es» y sin norma numerada: solo `estilo-verbos-no-nombres` («los libros de estilo recomiendan evitar»);
      - con «la norma», «se prefiere» o «preferible»: `pron-j` y `pron-ez-verbo` (citan reglas de [EBAZ], es decir, la norma 87, pero sin el número), `sub-enik-negado`, `verbo-ari-vs-egon` y `verbo-subjuntivo`, estas tres sin norma.
    - Tests con `node --test` (reglas, diccionario y prueba del tutor): 27/27. `evaluacion/tutor/` y `especificaciones/` sin tocar.
  - Índice contrastado con los archivos (12:09) y corregido: modelo del tutor, wireframes, decisiones del 18 y 19-11, tarea 16, commits, recuento del diccionario, tarea 10 y cola dividida en pendientes y hechas. Redactado el borrador del alcance v2.0 en `especificaciones/2026-11-22_documento_de_alcance_v2.md`; el v1.2 no se ha tocado.
  - Propuesta de unidades A1 para la v1 (decisión 1b del borrador del alcance v2.0), a petición de la usuaria: `especificaciones/2026-11-22_unidades_a1_de_la_v1.md`.
    - Seis unidades con las 42 reglas A1, más `orto-r-final` (A2), que la Unidad 1 ya enseña (*Anderrek*). Solo 10 están verificadas: las de sonidos (EBAZ) y las de números (norma 203).
    - Propuesta: la v1 es la Unidad 1, *Lehen urratsak*. Tiene 12 reglas, 8 por verificar, y le falta una segunda clase, porque el criterio 1 del borrador pide una «clase siguiente». Alternativas: unidades 1 y 6 (10 reglas por verificar) o unidades 1 a 3 (23).
    - **Contradicción, sin tocar:** el borrador v2 solo deja marcar error con una araua (nivel 1); la tarea 16 (§2 bis) lo permite también cuando todas las fuentes de consulta coinciden. Si NOR/NORK no tiene araua, con la regla del borrador el tutor no podría corregir *Ane ura edan du*. Lo decide la usuaria.
    - Reparto, recuentos, prerrequisitos y casos de la prueba del tutor comprobados con un script contra los archivos. Reglas, código y prueba del tutor, sin tocar. En el borrador v2 solo se ha añadido el enlace a la propuesta (§10, punto 1b).
    - **Resuelto el mismo día:** la usuaria elige la regla de la tarea 16 para marcar error.
      - Alineado el borrador v2: §2 (principio 4), §3.2, §4 (nota de lo decidido, fila del nivel 2 y ruta crítica), §10 (punto 1b) y §12 (criterio 2).
      - El criterio 3 (el hito) sigue pidiendo una regla de nivel 1, más que el §3.4 («una regla verificada»). No se ha tocado.
      - Anotado en «Decisiones tomadas» y en la propuesta de unidades.
    - **Elegida la opción A:** la v1 es la Unidad 1, y la Unidad 6 va justo después. Motivos: comprueba la plataforma con lo que ya está hecho, el hito no espera a ninguna verificación y deja 8 reglas por verificar. Anotado en la propuesta (§3 y §5), en el borrador v2 (§4 y §10) y en «Decisiones tomadas».
  - Revisión del alcance v2.0 (candidato a aprobación), a petición de la usuaria:
    - `noCorregir` nuevo en `decl-nor` (*Nik lan egin dut.*, *Umeak negar egin du.*, *Urak irakin du.*) y en `verbo-da-du` (*Nik lan egin dut.*, *Bazkaldu dut.*, *Urak irakin du.*), con las frases del cap. 08. Tests con `node --test`: 27/27.
    - En el alcance: condición 2 del §4 resuelta en los datos (falta que `renderRule` muestre `noCorregir` y `variantes`, al conectar el tutor), cifras del §4 al día (5 con `noCorregir`, 34 con fuente externa) y quién y cuándo de las 12 decisiones abiertas, con fechas propuestas.
    - `evaluacion/tutor/` sin tocar: la revisión manual sigue en curso.
    - Aplicados después, con el visto bueno de la usuaria: dos decisiones abiertas nuevas (13, umbral de la prueba del tutor; 14, tiempo de respuesta, las dos el 06-12-2026); qué quiere decir «todas las fuentes» (§4, también en la tarea 16 y en «Decisiones tomadas»); y las páginas de la Laburra unificadas en 8-12 y 10-12.
  - Reglas: `estilo-saludos` partida en dos (17:30). Se queda en A1 con *egun on, arratsalde on, gabon, kaixo y agur*; *aupa* y *epa* pasan a `estilo-saludos-informales` (A2), fuera de la v1. Ahora hay 164 reglas y 5 con «⚠ comprobar»; el dominio `estilo` tiene 13. Tests de reglas 8/8. Alcance v2: el hito de la v1 exige corregir *Ane ura edan du* con `decl-nork`.
  - Reglas: la Gramática Laburra ([EGLB] §1.2.2, págs. 8-15) pasa a ser fuente de `decl-nor`, `decl-nork` y `verbo-da-du`, a petición de la usuaria. Comprobada en el PDF (2.ª ed., 2002, mismo texto que la de 1993).
    - Se cita en `fuentes[].norma`, que es el formato actual, y en las «Fuentes» de los cap. 05 y 08.
    - Las tres siguen `pendiente-especialista`: según la tarea 16, la Laburra es de consulta, no norma.
    - La misma sección matiza las reglas: *afaldu*, *irakin*, *lo egin*… llevan ergativo y *du* sin objeto (págs. 10-12), y en una zona amplia se dice *bazkaldu naiz*. El texto de las reglas no se ha tocado, porque la prueba del tutor lo envía.
    - Ahora 33 de 164 reglas citan una fuente externa. Tests con `node --test` (reglas, diccionario y prueba del tutor): 27/27.
  - Reglas: matizado el texto de `decl-nor`, `decl-nork` y `verbo-da-du`, a petición de la usuaria, que levanta para ellas la restricción de no tocar las 99 anteriores.
    - Las tres dicen ahora que hay excepciones: los verbos formados con *egin*, los de las comidas e *irakin* llevan *-k* y *du* sin objeto. Remiten a `verbo-nork-sin-objeto`.
    - `decl-nor`: la explicación del error típico ya no dice «sin objeto, NOR», sino que *etorri* no es de los verbos que piden *-k*. La frase del error (*Mirenek etorri da*) no cambia.
    - Variante *bazkaldu naiz* (con `variantes`, [EGLB] §1.2.2, pág. 10) en `verbo-da-du` y en `verbo-nork-sin-objeto`. Esta última cita ahora la Laburra (págs. 10-12).
    - Base: remisión a la excepción en el cap. 05 (capa 1) y en el cap. 08 («El auxiliar depende de si hay objeto»), y *bazkaldu naiz* en «Verbos con sujeto en NORK y sin objeto».
    - La prueba del tutor envía el texto nuevo en las rondas que se hagan a partir de ahora. `casos.json` no cambia.
    - Tests con `node --test` (reglas, diccionario y prueba del tutor): 27/27.
  - Reglas: más fuente para `verbo-nork-sin-objeto`, a petición de la usuaria. Comprobado en el PDF de [EGLB].
    - Cita ahora tres secciones:
      - §9.2.1 «Nor eta nor-nork», pág. 207: *bazkaldu*, *gosaldu*, *afaldu*, *irakin*… no tienen objeto, pero llevan *du*. En el este, *bazkaldu* y *gosaldu* pueden llevar *izan*;
      - §1.2.2, págs. 10-15 (el cuadro de la pág. 15 da *irakin*, *iraun* y *hitz egin*);
      - §9.1.2 «Aditz elkartuak», págs. 203-204: nombre + *egin* y *ez du lan egin*.
    - Quedan respaldados todos los ejemplos de la regla y del cap. 08 salvo *Mirenek ondo dantzatzen du*, que no aparece en esas secciones.
    - Variante *bazkaldu naiz*, en `verbo-da-du` y `verbo-nork-sin-objeto`: la nota dice ahora que es de los dialectos del este (pág. 207); la pág. 10 decía «en una zona amplia». Lo mismo en el cap. 08, que además amplía la línea de [EGLB] en sus «Fuentes».
    - Siguen `pendiente-especialista`: la Laburra es de consulta, no norma. Tests con `node --test` (reglas, diccionario y prueba del tutor): 27/27.
  - Índice alineado con el alcance v2.0, a petición de la usuaria:
    - «Decisiones tomadas»: la segunda clase ya no se da por válida para el hito (el hito exige *Ane ura edan du* con `decl-nork`), y la Laburra (EGLB) figura entre las obras de consulta.
    - «Siguiente paso propuesto»: después del modelo, la ruta de la v1 (tareas 22 y 20, reglas de la Unidad 1, decisiones 4 y 5, conectar el tutor, hito). El quinto lote (tarea 18) queda aplazado hasta cumplir el hito.
    - Fechas del alcance en las filas 4, 6, 11 y 13; fila 19 con la equivalencia de los puntos 5.2 y 5.4; «23 verificadas» sin decir «con norma»; 5 con `noCorregir`; el número de commits ya no se apunta (ver `git log`).
    - Línea nueva en «Estado actual» con lo esencial del alcance.
- **23-11-2026:**
  - Alcance v2.0 aprobado por la usuaria, sin esperar a cerrar sus 14 decisiones abiertas. Anotado en «Estado actual» y en «Decisiones tomadas». El documento no se ha tocado: su cabecera sigue diciendo «candidato a aprobación».
  - Decisión 4 del alcance (reglas que usan los textos de la Unidad 1), aprobada por la usuaria. Propuesta: `especificaciones/2026-11-23_decision_4_reglas_de_los_textos.md`.
    - Citas reunidas por la sesión «Cuarto lote de reglas», sin editar archivos: EGLB (PDF, página impresa) y EG2021 (en línea, por apartado). `decl-non` pasa; `decl-nora` pasa con variantes (*-rat*, topónimos con solo *-a*), y nadie dice expresamente que *Bilbon noa* sea error; `num-bat-detras` pasa en lo de *bat* y necesita la excepción de *bi*. La norma 203 no trata la posición del número. El EBE, sobre *bi*, contradice a las otras dos: no se cita.
    - Hecho aquí: el texto modelo de la clase (`src/utils/classSession.ts`) se titula *Gaur* («Hoy») en lugar de *Mirenen eguna*.
    - Encargado a la sesión de reglas: citas en las tres reglas, variantes de `decl-nora`, excepción de *bi* en `num-bat-detras` y ejemplo *Nik liburua erosi dut.* en `decl-nork`. Estado sin cambiar: `pendiente-especialista`.
  - Decisiones 2 (arquitectura de la v1: Vite, `localStorage` y servidor local para el modelo) y 11 (millares con espacio) tomadas por la usuaria con la recomendación del alcance. Anotadas en «Decisiones tomadas» y en las filas 4 y 11.
  - Encargadas a la sesión «Cuarto lote de reglas»: tarea 22 (segunda obra para `decl-nor`, `decl-nork` y `verbo-da-du`), tarea 21 (EGLB «consultada directamente» en el cap. 17) y el cambio de millares en el cap. 02.
  - Hechas por la sesión «Cuarto lote de reglas» las tareas 22 y 21 y la decisión 11 (detalle en la tabla de hechas). Revisado aquí: tests con `node --test` 27/27; la cita de EG2021 está en `decl-nork`.
    - Para el hito, `decl-nork` tiene ya dos obras (EGLB y EG2021) y ninguna describe variación. Falta el campo `consultadas` (tarea 20), que depende de la tarea 16.
    - **Por decidir:** EG2021 describe más variación en «sin objeto → *da*» (*afaldu da/du*, *dantzatu da/du*, *irten du* en vizcaíno). Propuesta: añadirlas como `variantes` de `decl-nor` y `verbo-da-du`.
  - Variantes de «sin objeto → *da*», aprobadas por la usuaria y aplicadas por la sesión de reglas: *afaldu da* y *dantzatu da* (EG2021 §23.2.2.4d) en `verbo-da-du`; *irten du* en vizcaíno (EG2021 §18.3.2a; EGLB pág. 13) en `verbo-da-du` y `decl-nor`. Cap. 08 al día; *Mirenek ondo dantzatzen du*, respaldado solo en parte. Revisado aquí: tests 27/27.
  - Decisión 12 del alcance: la usuaria pasó los cinco documentos del Project; copiados a `especificaciones/proyecto/` e integrado «Decisiones 19-11»:
    - «Aula virtual» (versión 5): línea de avance sin botones de fase; inicio de clase con la corrección del deber anterior y una sola mención de los pendientes; ejercicios de la fase Tarea, que no son los deberes; Retroalimentación como momento final; Cuaderno como quinta herramienta; «visibilidad sin castigo»; el criterio para marcar ajustes remite a este índice; «modelo elegido» sustituido por «por decidir»; dos criterios de aceptación nuevos.
    - «Hoy»: recibidor con barra de áreas, «Empezar clase» con tutor a elegir, tarjeta de Deberes, «Esta semana» como conteo que suma, «visibilidad sin castigo», boceto rehecho. «Tengo poco tiempo» pasa a 3, 5 o 10 min, con los caminos por redefinir.
    - «Matriz de pantallas»: ya estaba al día; solo una nota de comprobación. «Decisiones 19-11»: marcado como integrado. «Código de colores»: sin cambios.
    - El Project sigue teniendo las versiones antiguas: hay que volver a subirlas.
  - Comparativa de modelos hecha por la usuaria, guardada en `evaluacion/tutor/comparativa_2026-11-23.md` y enlazada desde el README de la prueba. Con reglas: gemma-kimu-9b 83 %, latxa-qwen-4b 79 %, latxa-llama-8b 77 % y q8 73 %. latxa-llama-8b solo respeta el 11 % de las frases correctas. Con reglas, todos los modelos sobrecorrigen. `revision_humana.csv` sigue sin rellenar.
    - Propuesta de Claude, por decidir: descartar latxa-llama-8b y la q8; dejar como finalistas gemma-kimu-9b y latxa-qwen-4b; mejorar las instrucciones contra la sobrecorrección (mostrar `noCorregir`, no exigir regla en las frases correctas, más frases correctas en la prueba) y repetir la prueba con las dos, a ser posible en el Mac nuevo.
      - **Decidido el mismo día por la usuaria:** finalistas gemma-kimu-9b y latxa-qwen-4b; descartados latxa-llama-8b y la Q8. Anotado en «Decisiones tomadas» y en «Siguiente paso propuesto». La elección final sigue siendo la decisión 1 (06-12-2026).
  - Arquitectura de la base de conocimiento, puesta en cola (tarea 23) por petición de la usuaria: `especificaciones/2026-11-23_arquitectura_de_la_base_de_conocimiento.md`. Adapta su propuesta de tres pilares: la interfaz `GramatikaRepository`, sí y ya; la fuente de verdad en git, con datos derivados generados y sin caché; un solo formato (JSON) con un esquema por tipo de contenido, en lugar de tres motores. Su bibliografía está en PDF (tarea 16).
  - Bibliografía como datos (tarea 16, paso 2), con los PDF que pasó la usuaria (17 archivos, 15 obras; `3812` y `75445` estaban repetidos):
    - Identificadas por su portada, sin copiar nada al proyecto: EGLU I–VII, el anexo de EGLU I y el índice temático, la Laburra (2.ª ed.), *Euskal Aditz Batua* (1979), *Testu-antolatzaileak* (2008), Azkue, *Morfología vasca*, Etxebarne (suletino, 2015) y las dos gramáticas de Zubiri. *Euskal Gramatika Osoa* no tiene texto buscable, y Azkue solo en parte.
    - `base_conocimiento/bibliografia.json`: 33 fuentes con peso (norma, consulta de Euskaltzaindia, descriptiva, didáctica, referencia), tipo de consulta y nombre del PDF. Cap. 17 al día, con las 5 obras nuevas. Test nuevo `bibliography.test.ts` (4); con reglas, diccionario y prueba del tutor: 31/31.
    - Los PDF siguen en la carpeta de la usuaria y fuera del repositorio. Recomendado: reunirlos en una carpeta suya. Enlaces a la web de Euskaltzaindia, sin poner: falta confirmar de dónde se descargaron.
- **27-11-2026:**
  - Prueba del tutor preparada para elegir entre los finalistas (paso 3 de «Siguiente paso propuesto»), a petición de la usuaria:
    - `renderRule` muestra al modelo `noCorregir` («Son correctas, no las corrijas») y `variantes` («Variantes descritas, no son error»).
    - En las frases correctas no se exige citar regla; el formato pide `reglaId: null` si la frase es correcta.
    - Tres frases correctas nuevas, del `noCorregir` de su regla: *Euria ari du.*, *Nik lan egin dut.* y *Bazkaldu dut.*
    - `AJUSTES` en `lib.ts`: en *Nik irakurtzen ari dut* también vale *Ni irakurtzen ari dut* (variante); en *Bilbon noa* basta con *Bilbora noa*, sin exigir «hay error» (decisión 4).
    - `casos.json` regenerado: 32 casos (23 errores, 6 correctas, 3 dudas). Entran solos dos errores de reglas nuevas: *Euria dago* y *Liburua Mirenek idatzia izan da*.
    - `puntuar.ts` avisa de los casos sin respuesta. Repuntuadas las respuestas antiguas, solo con la puntuación nueva: gemma-kimu-9b y latxa-qwen-4b, 88 % los dos con reglas (antes, 87 % y 84 %). Sin respuesta todavía en los 5 casos nuevos.
    - Tests con `node --test` (reglas, diccionario, bibliografía y prueba del tutor): 36/36.
    - Falta repetir la prueba entera con los dos finalistas, sin `--continuar`, porque el mensaje al modelo ha cambiado. Mejor en el Mac nuevo.
- **29-11-2026:**
  - Prueba de los dos finalistas, lanzada en segundo plano en el Mac de 2012, con permiso de la usuaria para descargar latxa-qwen-4b (`HiTZ-Latxa-Qwen3.5-4B-Instruct-Q4_K_M.gguf`, 2,7 GB, itzune en Hugging Face; SHA-256 `d9de4e35…36855` comprobado contra la API). Guion: `~/modelos/prueba-finalistas.sh`; registro: `~/modelos/prueba-finalistas.log`.
    - Solo con reglas, los 32 casos nuevos, sin `--continuar`: latxa-qwen-4b (puerto 8081, `--reasoning off`) y después gemma-kimu-9b (puerto 8084, con su plantilla). Al final, `puntuar.ts`.
    - La calidad vale para la decisión del 06-12; la latencia de este Mac, no.
  - Borrador de la segunda clase de la Unidad 1 (decisión 5 del alcance, 06-12-2026): `especificaciones/2026-11-29_segunda_clase_unidad_1.md`. Saludos y números, con las seis fases del Aula. Todo el euskera sale literalmente de los cap. 07 y 13 (comprobado con un script). Números como parte firme (`num-veintenas`, nivel 1); saludos condicionados a verificar `estilo-saludos`. Propuesta: que vaya antes de *Gaur zer egin dut?*. No sirve para el hito.
  - Encargada a la sesión «Cuarto lote de reglas» la verificación de las 5 reglas que faltan de la Unidad 1 (`decl-e-epentetica`, `sint-articulo-final`, `orto-r-final`, `orto-signos-final`, `estilo-saludos`). Sin editar los JSON de reglas hasta que termine la prueba de los finalistas, que lee su texto en cada caso.
  - Las 5 reglas de la Unidad 1, investigadas por la sesión de reglas sin editar nada. `orto-signos-final`: nivel 1 (norma 202, §1.15). `decl-e-epentetica` y `sint-articulo-final`: nivel 2 (EGLU I y Laburra), con matices. `orto-r-final` (EBE y norma 200 solo para siglas) y `estilo-saludos` (EH): una sola obra. El EH marca *kaixo* como coloquial y *gabon* como del sur, con *gau on* como otra forma.
    - Propuestas aprobadas por la usuaria. Se aplican, con los cap. 02, 04, 05 y 13, cuando termine la prueba de los finalistas, para no cambiar las reglas a mitad de la prueba.
    - Borrador de la segunda clase ajustado a lo del EH: los saludos se practican sin corrección.
    - La prueba va más lenta de lo previsto (unos 6 min por caso con latxa-qwen-4b, por las instrucciones más largas): unas 10 horas entre los dos modelos.
- **01-12-2026 (Mac nuevo):**
  - El Mac nuevo es un Intel i7-9750H (6 núcleos, AVX2) con 16 GB, no un i9.
  - La carpeta llegó sin archivos ocultos (`.git`, `.gitignore`, `.aistudio/`, `.env.example`, `bun.lock`) y sin 12 audios del diccionario. Causa: el Escritorio del Mac viejo se sincronizaba con iCloud y esos archivos estaban «vaciados» en el disco. Recuperados desde iCloud Drive (`~/Library/Mobile Documents/com~apple~CloudDocs/Desktop/…`) y comparados con esa copia: no falta nada. `.git/index` no llegó; regenerado con `git reset` desde el último commit, sin tocar archivos. `git fsck`, sin errores.
  - Instalados, sin `sudo`: Command Line Tools 26.6 (git 2.50), Node v24.23.0 y cmake 4.5.1 en `~/.local`, con su SHA-256 comprobado; `PATH` en `~/.zprofile`. Tarea 10 cerrada.
  - `~/llama.cpp` y `~/modelos` movidos del Escritorio a `~/`, donde los buscan los guiones. llama.cpp recompilado para este procesador en el mismo commit (`10152bc`), sin la interfaz web (`-DLLAMA_USE_PREBUILT_UI=OFF -DLLAMA_BUILD_UI=OFF`: su descarga ya no cuadra con ese commit). Los dos modelos finalistas, con el SHA-256 de Hugging Face.
  - Prueba rápida con latxa-qwen-4b (6 hilos): lee a 39 tokens/s y escribe a 7,6 tokens/s; en el Mac de 2012 eran unos 4 y 3 con el 8B. Corrige bien *Ane ura edan du* → *Anek ura edan du*. Servidor parado.
  - La prueba de los finalistas quedó a medias en el Mac viejo: latxa-qwen-4b, 30 de 32 casos; gemma-kimu-9b, sin empezar.
  - **Prueba de los finalistas repetida entera en el Mac nuevo** (con reglas, 32 casos, 6 hilos, sin `--continuar`), de 22:00 a 22:43. Guion `~/modelos/prueba-finalistas-mac-nuevo.sh`; registro `~/modelos/prueba-finalistas-mac-nuevo.log`. Los 30 casos del Mac viejo, apartados en `~/modelos/latxa-qwen-4b__con-reglas__mac-viejo-30-casos.json`.
    - latxa-qwen-4b: **87 %**; mediana de 23 s por respuesta (máx. 43 s).
    - gemma-kimu-9b: **81 %**; mediana de 50 s (máx. 96 s).
    - Los dos aceptan las 6 frases correctas: la sobrecorrección del 23-11 ha desaparecido.
    - **Los dos fallan `error-decl-nork`** (*Miren liburua erosi du* → *Mirenek*): dicen que no hay error. Es justo el tipo de error del hito (*Ane ura edan du*). Posible efecto de las instrucciones contra la sobrecorrección; hay que mirarlo antes del hito.
    - gemma-kimu-9b falla además, entero o casi, `error-num-hora-en-punto`, `error-decl-mugagabe-numeral` y `error-verbo-pasiva-calcada`; latxa-qwen-4b, `error-num-hora-en-punto`. El resto de fallos de los dos son de «cita la regla».
    - Según el criterio de «Siguiente paso propuesto», latxa-qwen-4b queda por delante en nota, latencia, tamaño y licencia. Falta la revisión manual (`revision_humana.csv`) y la decisión 1 (06-12-2026), que toma la usuaria.
    - Desbloqueado: aplicar las 5 reglas de la Unidad 1 (aprobadas el 29-11).
  - **Aplicadas las 5 reglas de la Unidad 1** (aprobadas el 29-11), con los cambios exactos que dejó la sesión de reglas en su nota del 29-11 (recuperada del disco viejo). Estado de las cinco: `pendiente-especialista` (decisión 3).
    - `orto-signos-final`: signos simples, solo el de cierre; sin tildes y *ñ* como letra; matiz de la *ü* suletina y los préstamos sin adaptar. Norma 202, §1.15, §1.15.1, §3.4 y §3.5. Cap. 02, «Lo que cambia respecto al castellano», con la cita.
    - `decl-e-epentetica`: excepción de *-tik* y *-ko* en los nombres de lugar (*Gasteiztik*, *Eibarko*). Citas de EGLB y EGLU I. Cap. 05, Capa 1, con las citas y la excepción.
    - `sint-articulo-final`: «al final del grupo nominal» (*etxe handia*). Citas de EGLU I y EGLB. Cap. 04, Capa 1, con las citas.
    - `orto-r-final`: citas del EBE y de la norma 200 (siglas y mayúsculas). Sigue con una sola obra para la regla general: el tutor explica *Anderrek*, pero no marca *Anderek*. Cap. 02, «r y rr»: siglas (*ELKARek*) y apellidos extranjeros (*Pasteurrek* / *Pasteur-ek*).
    - `estilo-saludos`: texto nuevo según el EH (*kaixo*, coloquial y de confianza; *gabon*, del sur, con *Gau on!* como variante; *agur*, sobre todo para despedirse). Quitado el «⚠ comprobar»: las citas del EH van en `norma`. Una sola obra: el tutor explica, no corrige. Cap. 13, «Saludar y despedirse», al día.
    - Ahora: 164 reglas, 23 verificadas, 4 con «⚠ comprobar», 5 con `noCorregir` y 7 con `variantes`. Tests: `npm test` 123/123; prueba del tutor 16/16.
    - **Para revisar:** `estilo-saludos-informales` dice «con desconocidos o en un contexto formal, mejor Kaixo», pero el EH marca *kaixo* como coloquial. Sin tocar.
    - Ojo: la prueba de los finalistas se hizo con el texto anterior de estas reglas; para la decisión del 06-12 no cambia nada (ninguno de sus casos tiene estas cinco reglas como regla buena; `orto-signos-final` solo va como regla de contexto en `error-orto-a-organica`). En la próxima ronda, los modelos verán el texto nuevo.
  - **Por qué los dos finalistas fallan `error-decl-nork`** (*Miren liburua erosi du.*, que es literalmente el «error típico» de `decl-nork`). Variantes del mensaje, 3 veces cada una con temperatura 0.2; cada variante dio siempre la misma respuesta.
    - **latxa-qwen-4b: el orden de las reglas.** La prueba pone primero la regla anterior del archivo (`decl-nor`, con *Miren etorri da* y «sujeto sin marca»), y el modelo se queda con ella: 0/3. Con `decl-nork` sola o en primer lugar: 3/3, y corrige bien (*Mirenek*). Quitar la línea del sistema «hay usos que parecen raros y son correctos», `noCorregir` o `variantes` no cambia nada. Ya fallaba así el 19-11.
    - **gemma-kimu-9b: lo empujan hacia «no hay error» varias señales a la vez.** Falla aunque `decl-nork` vaya sola. Detecta el error si se quita la línea del sistema (3/3), pero deja la frase sin corregir en `euskeraText`. Solo vuelve a acertar del todo, como el 21-11, con las dos cosas antiguas a la vez: el texto de `decl-nor` y `decl-nork` del 22-11 (sin las excepciones de *lan egin*, *bazkaldu* e *irakin*) y el formato antiguo de `reglaId` (sin «o null si la frase es correcta»). Con solo una de las dos, sigue fallando.
    - Consecuencias: el fallo de latxa-qwen tiene arreglo en el tutor (poner primero la regla más pertinente); el de gemma es frágil y depende de la redacción. Para la prueba: el orden fijo de `contextFor` (anterior, buena, siguiente) puede estar sesgando otros casos; habría que variar el orden o medir con varios órdenes. Nada cambiado en `evaluacion/tutor/`.
- **02-12-2026:**
  - **La prueba del tutor mide cada caso en tres órdenes de reglas**, a petición de la usuaria, por lo visto el 01-12 con `error-decl-nork`. `ruleOrders` (en `lib.ts`) gira las tres reglas para que la buena vaya 1.ª, 2.ª y 3.ª; la 2.ª es el orden de siempre. `ejecutar.ts` pasa los tres órdenes con reglas (`--un-orden`, solo el de siempre) y guarda la posición en cada respuesta; `--continuar` la tiene en cuenta. `puntuar.ts` da la media de todos los órdenes y dos columnas nuevas: puntuación según la posición de la regla buena y casos iguales en todos los órdenes. A `revision_humana.csv` solo va el orden de siempre.
    - Los resultados actuales tienen un solo orden y se puntúan igual que antes (comprobado: mismas notas y la misma hoja de revisión).
    - Comprobado con los modelos simulados en una copia aparte: 96 respuestas por modelo con reglas, un fallo puesto a mano solo en la 1.ª posición sale en su sitio (97 · 100 · 100 %, 97 % estable), y `--continuar` retoma sin repetir.
    - Tests: `lib.test.ts` 19/19 (3 nuevos). README de la prueba al día.
    - **Prueba de los dos finalistas con los tres órdenes** (02-12, de 01:12 a 03:15; guion `~/modelos/prueba-finalistas-tres-ordenes.sh`; los resultados de un solo orden del 01-12 quedan en git y en `~/modelos/*__un-orden-01-12.json`):

      | Modelo | Media | Regla buena 1.ª · 2.ª · 3.ª | Igual en todos los órdenes | Frases correctas respetadas | Latencia mediana |
      | :--- | :--- | :--- | :--- | :--- | :--- |
      | latxa-qwen-4b | 86 % | 87 · 86 · 83 % | 69 % (22 de 32) | 18/18 | 22 s |
      | gemma-kimu-9b | 81 % | 83 · 81 · 79 % | 66 % (21 de 32) | 17/18 | 50 s |

      - Latxa-qwen sigue por delante en todos los órdenes. A los dos les va algo peor con la regla buena al final.
      - En latxa-qwen, casi todo lo que cambia con el orden es solo «cita la regla». En gemma cambian también la corrección (`error-decl-nor` 50·75·25, `error-num-hora-en-punto` 0·25·25, `error-verbo-pasiva-calcada` 25·25·75) y rechaza una frase correcta (`correcta-numero-articulo`, con la buena 3.ª).
      - **Parte de la inestabilidad es azar, no orden:** con temperatura 0,2, el mismo orden (la buena 2.ª) da notas distintas del 01-12 en 1 caso de latxa-qwen y 2 de gemma. Para separar ruido y orden habría que repetir cada orden.
      - **`error-decl-nork` (*Miren liburua erosi du*) falla en los tres órdenes en los dos modelos:** dicen que es correcta. Para latxa-qwen no basta con poner `decl-nork` primero: con el orden `decl-nork, decl-nori, decl-nor` falla, aunque en el diagnóstico del 01-12 acertó 3 de 3 con `decl-nork, decl-nor, decl-nori`. Parece importar también qué regla va detrás de la buena, no solo cuál va primera (con una sola respuesta del orden de hoy, sin confirmar).
  - **Por qué gemma-kimu-9b cambia la corrección según el orden** (a petición de la usuaria). Se repitieron con gemma 5 casos en los tres órdenes, dos veces con el mensaje de siempre y dos con `euskeraText` descrito como «la frase del estudiante corregida… (la misma frase si es correcta)». Fueron 60 respuestas, con temperatura 0,2. Script y datos en el scratchpad de la sesión (`rep-gemma.ts`, `rep-gemma.tsv`).
    - **Es el orden, no el azar:** con el mensaje de siempre, 13 de las 15 combinaciones de caso y orden dan la misma nota en las dos repeticiones, y coinciden con la tanda de las 01:12.
    - **Gemma copia en `euskeraText` formas que lee en las reglas, y cuál copia depende de lo que tiene cerca:**
      - `error-verbo-pasiva-calcada`: solo da *Liburua Mirenek idatzi du* cuando la regla buena va la última, con su «Error típico» justo antes de la pregunta (dos de dos). En los otros dos órdenes dice que no hay error y escribe *Liburua Mirenek idatzia da*, la forma que la propia regla da como natural «si importa el resultado» (cuatro de cuatro).
      - `error-decl-nor` (*Mirenek etorri da*): con `decl-nork` delante, aplica la regla de NORK y da por buena la *-ek* («termina en consonante»). La regla vecina `decl-pregunta-terminacion` también trae *Mirenek* como ejemplo. Con `decl-nor` delante explica bien el error, pero deja la frase sin corregir. Solo con `decl-nor` en medio da a veces *Miren etorri da*, y a veces copia el ejemplo *Mirenek liburua erosi du* de `decl-nork`.
      - `correcta-numero-articulo` (*bi lagunak*): con la regla buena la última, dice «hay error» y a la vez explica que la frase está bien (dos de dos).
    - **Dos fallos de «corrige» son de la prueba, no del modelo:**
      - En `error-decl-nori`, gemma da *Niri gustatzen zait kafea*, que es correcta pero con otro orden de palabras que *Niri kafea gustatzen zait*. Es igual en los tres órdenes.
      - En `error-verbo-pasiva-calcada`, la regla misma presenta *idatzia da* como alternativa natural, y el caso no la acepta.
    - **Aclarar `euskeraText` no lo arregla:** la media baja del 62 % al 58 %. Arregla la contradicción de *bi lagunak*, pero no la copia de formas, y en `error-verbo-ari-izan` deja más veces *Nik… ari naiz* a medio corregir. No se cambia el mensaje.
    - **`reglaId`:** gemma escribe a menudo nombres que no son el id, como «NORI», «ari izan», «pasiva-calcada» o «reglaId: [verbo-pasiva-calcada]». Por eso falla tanto «cita la regla».
  - **Dos formas aceptables más en la prueba del tutor** (aprobadas por la usuaria), en `AJUSTES` de `lib.ts`:
    - *Niri gustatzen zait kafea* para `error-decl-nori`: el orden de las palabras no es rígido (cap. 10).
    - *Liburua Mirenek idatzia da* para `error-verbo-pasiva-calcada`: la regla y el cap. 08 la dan si importa el resultado.
    - `casos.json` se ha regenerado y los resultados se han vuelto a puntuar. El mensaje al modelo no cambia, así que no hace falta repetir la prueba.
    - **Nuevas notas:**
      - latxa-qwen-4b: 86 % (88 · 87 · 84 %); «corrige» sube del 90 al 93 %.
      - gemma-kimu-9b: 82 % (84 · 83 · 80 %); «corrige» sube del 79 al 85 %.
      - El resto de ejecuciones no cambia.
    - Las dos formas siguen sin contar como «detecta» cuando el modelo dice que no hay error.
    - Tests: `lib.test.ts` 19/19; los de la app, 123/123.
  - **Por qué gemma escribe mal el `reglaId`** (a petición de la usuaria). La app aún no usa `reglaId`; solo lo usa la prueba.
    - **Cómo fallan, en la tanda con tres órdenes:**
      - gemma-kimu-9b tiene 26 fallos de cita: 8 recortan el prefijo (`nora`, `gustatu`, `ari-izan`); 7 ponen otra cosa (el caso «NORI», el título «ari izan», la posición «2», «Error típico», «Euria ari du»); 6 son null porque dice que no hay error; 4 citan una regla vecina; 1 lleva adornos («reglaId: [verbo-pasiva-calcada]»).
      - latxa-qwen-4b tiene 34 fallos: 23 son el id bueno entre corchetes (`[decl-nori]`).
      - Es decir, casi siempre eligen bien la regla y fallan al copiar el id. En el mensaje cada regla empieza con `[id] título`, y la forma del JSON pide «id de la regla que aplicas» sin decir dónde está ni que se copie tal cual.
    - **Prueba de dos cambios** (8 casos con fallos de cita × 3 órdenes, por modelo; scratchpad `rep-id.ts`, `rep-id-*.tsv`):
      - B: la forma del JSON explica que el id es lo que va entre corchetes, sin ellos.
      - C: cada regla empieza con una línea `id: …` sin corchetes, y la forma del JSON pide copiar el id de esa línea.

      | Modelo | Ahora | B | C |
      | :--- | :--- | :--- | :--- |
      | latxa-qwen-4b, cita | 5/24 | 14/24 | **24/24** |
      | latxa-qwen-4b, media | 80 % | 86 % | **100 %** |
      | gemma-kimu-9b, cita | 8/24 | 11/24 | **16/24** |
      | gemma-kimu-9b, media | 74 % | 77 % | **83 %** |

      Los 8 casos se eligieron por fallar en la cita, así que «ahora» sale algo más bajo que la media real.
    - Con C, gemma elige la regla buena en 22 de 24 respuestas, pero en 6 copia también la etiqueta (`id: verbo-gustatu`). Los otros fallos son 1 regla vecina y 1 null (dijo que no había error).
    - Conclusión: el fallo está sobre todo en el mensaje, no en el conocimiento del modelo. C lo arregla en latxa-qwen. En gemma lo arregla si además se quita la etiqueta `id:` al leer la cita. Adoptarlo cambia el mensaje al modelo: habría que repetir la prueba de los dos finalistas.
  - **Variante C adoptada en la prueba del tutor** (aprobada por la usuaria):
    - `renderRule` abre cada regla con `id: …` y `Título: …`. Con reglas, la forma del JSON pide copiar el id de la línea «id:»; sin reglas, el mensaje no cambia.
    - `citedRule` quita la etiqueta «id:» al puntuar. Los corchetes y los ids recortados siguen contando como fallo.
    - Puntuar de nuevo los resultados viejos da las mismas notas.
    - De paso:
      - `puntuar.ts` ya no usa `Map.groupBy`, que rompía `npm run lint` desde el cambio de los tres órdenes;
      - el README decía «menos del 15 %» para el simulado malo: saca el 19 % desde el 27-11.
    - Tests: `lib.test.ts` 20/20 (1 nuevo). Los simulados sacan 100 % y 19 %.
    - **Prueba de los dos finalistas repetida con la línea `id:`** (02-12, de 17:02 a 19:09; mismo guion). Las respuestas con corchetes quedan en git y en `~/modelos/*__con-reglas__tres-ordenes-corchetes-02-12.json`.
      - Una respuesta de gemma (`error-pospo-gain-instrumental`, la buena 3.ª) agotó los 15 min, porque el equipo se ralentizó (0,8 tokens/s en el registro del servidor). Se repitió sola con `--continuar` (`~/modelos/repetir-fallo-gemma.sh`), que es justo porque el mensaje no había cambiado: 40 s y bien.

      | Modelo | Media | Regla buena 1.ª · 2.ª · 3.ª | Igual en todos los órdenes | Cita la regla | Frases correctas respetadas | Latencia mediana |
      | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
      | latxa-qwen-4b | **93 %** (antes 86) | 93 · 94 · 94 % | 91 % (29 de 32; antes 22) | 91 % (antes 56) | 18/18 | 20 s |
      | gemma-kimu-9b | **88 %** (antes 82) | 88 · 88 · 89 % | 78 % (25 de 32; antes 21) | 88 % (antes 67) | 16/18 | 42 s |

      - **La subida es casi toda de «cita la regla».** Detecta, corrige y no acepta el error quedan casi igual: en latxa-qwen, idénticos (93 · 93 · 91 %); en gemma, 93 · 86 · 86 % (antes 92 · 85 · 84).
      - **Ya no se nota la posición de la regla buena:** antes los dos bajaban con la buena al final; ahora no.
      - **Lo que cambia según el orden:**
        - latxa-qwen: solo 3 casos. `error-decl-nork` lo acierta ahora con la buena 1.ª (100 · 0 · 0); `error-orto-a-organica-compuestos` lo falla con la buena 1.ª, y antes no; `error-verbo-ari-vs-egon` cita una vecina con la buena 1.ª.
        - gemma: 7 casos. Siguen los que se vieron por la mañana (`error-decl-nor`, `error-num-hora-en-punto`, `error-verbo-pasiva-calcada`, `correcta-numero-articulo`), más `error-decl-nork` (como latxa-qwen), `error-verbo-ari-izan` y `duda-terminacion` (cita una vecina).
      - **Citas que aún fallan:** latxa-qwen, 7, casi todas null porque dice que no hay error; ninguna con corchetes. gemma, 9: 4 null o sin `reglaId`, 4 una regla vecina y 1 «id: …» de una vecina.
      - **gemma rechaza *bi lagunak* en 2 de 3 órdenes** (con la buena 2.ª y 3.ª): latxa-qwen respeta las 18 frases correctas.
      - Conclusión: con el mensaje arreglado, latxa-qwen-4b queda 5 puntos por delante, más estable y el doble de rápida.
      - La revisión manual de `revision_humana.csv` estaba vacía: no se pierde nada.
- **23-12-2026:**
  - **Proyecto publicado en GitHub** (tarea 9), a petición de la usuaria, en el repositorio público [luminatcclife/euskera-magico---plataforma-de-aprendizaje](https://github.com/luminatcclife/euskera-magico---plataforma-de-aprendizaje). `main` es la rama por defecto y el remoto se llama `origin`.
    - El acceso desde este Mac es por SSH, con una clave que solo vale para ese repositorio.
    - Antes de subirlo se revisó todo el historial: sin claves, contraseñas ni archivos `.env` (solo `.env.example`, con valores de ejemplo).
    - La carpeta `Latxa-3-122B-A10B/` (repositorio del modelo, solo punteros) está ahora en `.gitignore`; nunca estuvo en un commit.
    - **A partir de ahora, lo que se suba a `main` es público,** también este índice.
    - Pendiente: el `README.md` sigue siendo el genérico de AI Studio, y el repositorio no tiene licencia.
  - **Decisión 1 tomada por la usuaria: el modelo del tutor es latxa-qwen-4b.** Al día «Estado actual», «Siguiente paso propuesto» (solo lo del modelo), la tarea 13 y «Decisiones tomadas». La tabla comparativa del 21-11 se sustituye por la del 02-12; la vieja está en git.
    - Siguen abiertas las decisiones 13 (umbral de la prueba) y 14 (tiempo de respuesta del tutor; en este Mac la mediana es de 20 s).
  - **Campo `consultadas` en las reglas** (tarea 20). Lo llevan las 18 reglas que citan una obra de consulta de Euskaltzaindia: obra, apartado y página, qué dice y su postura sobre el error típico (`incorrecto`, `sin-excepciones`, `describe` o `variante`).
    - `src/utils/ruleBacking.ts` aplica el criterio del alcance (§4): dos obras distintas, una que lo dé por incorrecto o dé la regla sin excepciones, y ninguna que describa variación. Solo decide el nivel 2; el nivel 1 (arauak) sigue en la tarea 16.
    - Pueden marcar error por nivel 2: `decl-nork` (*Miren liburua erosi du*), `verbo-ari-izan` (*Nik irakurtzen ari dut*) y `verbo-ari-vs-egon` (*Euria dago*). Un test fija la lista, para que no cambie sin revisarla.
    - **Decisión de la usuaria: una regla dada sin excepciones cuenta como «expresamente»** (ver «Decisiones tomadas»). Antes, ninguna obra leída (EG2021, EGLB y 16 entradas del EBE) daba por incorrecta de forma expresa la falta de *-k*, y el hito estaba bloqueado.
    - `decl-nork` pasa por EG2021, §18.3.1a: da la *-k* sin excepciones para los verbos con sujeto y objeto. EGLB la respalda, pero no de forma categórica: dice que el ergativo es siempre sujeto (pág. 192), no al revés, y ve circular el criterio habitual (pág. 8). Releídas las dos.
    - `verbo-ari-izan` pasa de `incorrecto` a `sin-excepciones`, que es lo que dice EGLU II; el resultado no cambia.
    - Siguen sin poder marcar, aunque tienen error típico:
      - `decl-nor`: EG2021 avisa, en el mismo §18.3.1a, de que la regla no vale para todos los verbos sin objeto.
      - `decl-nora`: decisión 4.
      - `orto-a-organica`: las dos obras dan modelos de declinación, no una regla sin excepciones; además, tiene un «⚠ comprobar».
      - `orac-ere-detras` y `verbo-imperativo-sintetico`: una sola obra leída.
    - Con *ari izan* el sujeto va sin *-k* aunque haya objeto (*Ni liburua irakurtzen ari naiz*). `decl-nork` no lo dice; sí `verbo-ari-izan`. La aplicación no lo ajusta (hay test).
    - Para revisar en `verbo-ari-izan`: la misma pág. 438 cita a Orixe con un sujeto con *-k* y *ari du*.
    - El EBE («ari izan ≠ egon») propone *ari du*, *dihardu* o *da* con *euria*: puede resolver el «⚠ comprobar» de *Euria ari da*. Regla sin tocar.
    - Sin incluir en `consultadas`, por no haberse leído: EGLU III (pág. 35), EGLU VII y *Euskal Aditz Batua* (1979).
    - El mensaje que recibe el modelo no cambia (comparado con el anterior). Tests: `npm test` 127/127 (4 nuevos); prueba del tutor 20/20; `tsc`, sin errores.
  - **Tutor conectado a la base** (tareas 13, 20 y 23), a petición de la usuaria.
    - **Conversación:** un ajuste por mensaje como máximo, dos veces por regla, y solo si `puedeMarcarError` lo permite. Sale al momento, con el porqué y la obra, y se guarda con la clase. `decl-nor` y `orto-r-final` no pueden marcar error: sus ajustes solo salen en «Correcciones», como antes.
    - **Dudas:** el modelo recibe hasta tres reglas con respaldo y tiene que citar una. Debajo se ve siempre el texto exacto de la regla. Si no vale, un reintento; si el servidor está apagado, sale la regla.
    - **El modelo no conversa.** Se probó a que escribiera la reacción a cada mensaje, y repetía la frase o le cambiaba el sentido (a *Ane ura edan du* contestó *Zuk ura edan duzu*). Se quedan las respuestas preparadas.
    - La aplicación y la prueba usan las mismas instrucciones (`src/utils/tutorMessages.ts`): lo que mide la prueba es lo que recibe el alumno.
    - Comprobado en un equipo en la nube, no en el Mac: el hito en el navegador, con recarga, y dudas con el modelo encendido y apagado. Una duda tardó 12 s.
    - Tests: `npm test` 136/136; `lib.test.ts` 20/20. `README.md` reescrito.
  - **Unidas las dos versiones del 23-12** (rama local `tutor-conectado`), a petición de la usuaria: la conexión del tutor, de `claude/project-thread-ughi9h`, y los datos y el criterio de `consultadas`, de `main`. Las dos sesiones habían creado el campo por separado, con formatos distintos.
    - Un solo formato (`postura`) y un solo criterio: `puedeMarcarError` (`gramatikaRepository.ts`) llama a `ruleBacking.ts`.
    - `decl-nork` tiene una tercera obra, EGLU II, §6.4 (págs. 121-124), leída aquí: *\*edun* y *\*ezan* son los auxiliares de las oraciones que necesitan ergativo; *izan* y *\*edin* van sin él.
    - Fuente que ve el alumno: se cita la obra que permite marcar el error (EG2021 en `decl-nork`). Una regla con `consultadas` nunca se presenta como norma: `orto-r-final` salía como norma por la 200, que solo trata las siglas.
    - Probado en este Mac, en el navegador: *Ane ura edan du* se ajusta con `decl-nork` y sigue ahí al recargar; *Ni liburua irakurtzen ari naiz* no se toca; una duda sobre la *z*, contestada por latxa-qwen-4b en 15,5 s citando `pron-z`.
    - **Por decidir:** EGLU II, §6.4 dice sin excepciones que *izan* va sin ergativo, y eso respaldaría marcar *Mirenek etorri da* (`decl-nor`). No se ha cambiado.
    - Tests: `npm test` 138/138; prueba del tutor 20/20; `tsc`, sin errores.
- **24-12-2026:**
  - **Corregido en el analizador:** a *Ni liburua irakurtzen ari dut*, variante descrita en `verbo-ari-izan`, le proponía la *-k*. Ahora, con *ari*, *du* no la pide (hay test).
  - PR 1 fusionado en `main` a petición de la usuaria, que ya había unido y probado el tutor en su Mac. Lo único nuevo es esa corrección.
- **26-12-2026:**
  - **Plan de A1 y clases 1 y 2** (tarea 24), a petición de la usuaria: la clase actual le parecía muy complicada para ser la primera. Las reglas no se tocan.
  - **Clases 1 y 2 en la aplicación** (tarea 24): el contenido pasa a un archivo por clase (`src/utils/lessons/`) y `classSession.ts` queda como motor común. «Hoy» propone las clases en orden y no salta huecos: después de la 2 no ofrece la 12, que se abre desde Progreso. Cada clase guarda su punto; una sesión antigua a medias es de la 12. Tras probar la usuaria la clase 1, la fase «Texto» empieza con «Antes de leer»: nada se pregunta sin haberlo enseñado. `npm test`: 175/175; recorridas en el navegador, en móvil y escritorio.
  - **Deberes de una clase a otra** (tarea 25), a petición de la usuaria tras hacer la clase 1. El cierre solo los nombraba en una línea, sin botón, y al entregarlos nadie los corregía.
    - Una respuesta por apartado, en pasos de 5 min como máximo; se guardan solos y se pueden entregar a medias o tarde. Las entregas del formato anterior (un solo cuadro) se reparten si se reconocen los apartados; si no, se dice que no se han corregido.
    - Corrigen reglas y respuestas previstas, no el modelo. Hoy pueden ser «ajuste» los signos de apertura (norma 202), la falta de *-k* (`decl-nork`) y la persona y el verbo cruzados, *Ni Ane da* (`verbo-concordancia-persona`).
    - `npm test`: 193/193. Recorrido en el navegador, de la clase 1 a la 2, en escritorio, y las pantallas en móvil.
    - El euskera de las dos clases se ha comparado con la base; las frases que no están en ella van listadas en el documento.
    - Citas encontradas en EG2021, EGLB y EGLU I para `orac-verbo-al-final`, `pronom-zu-trato` y `pronom-hura-sin-genero`: nivel 2 para explicar, sin aplicar.
    - El borrador del 29-11 (saludos y números) se reparte entre las clases 1, 4, 7 y 13.
- **26-12-2026 · Respaldo de las reglas de A1:**
  - Buscadas en las obras de Euskaltzaindia las 34 reglas del plan de A1 que seguían pendientes. Detalle, matices y lo no encontrado: `especificaciones/2026-12-26_respaldo_reglas_a1.md`.
  - 38 de 165 reglas llevan ya `consultadas`. Una más pasa a `verificado`: `orto-minuscula-dias-lenguas`, por la norma 200. Son 24.
  - Matizadas: `sint-atributo-articulo`, `orac-negacion` y `decl-nondik`.
  - Tres reglas más cumplen el criterio para marcar error: `orac-ere-detras`, `verbo-objeto-plural` y `verbo-concordancia-persona`. El analizador de la app todavía no las detecta, así que lo que corrige no cambia. Al programar la del objeto plural: *Hiru liburu erosi dut* no es un error.
  - Regla nueva: `verbo-concordancia-persona` (*ni naiz, zu zara, hura da*), con tres obras y pendiente de especialista.
- **26-12-2026 · *Ni Ane da* en la conversación:**
  - El tutor lo ajusta al momento, dentro de su respuesta, en las clases 2 y 12, con `verbo-concordancia-persona`; la frase vuelve en «Correcciones». Lo detectan las reglas (`src/utils/personAgreement.ts`), no el modelo. En la clase 1 no, porque aún no se ha enseñado.
  - Solo mira oraciones con *ni/zu/hura*, un nombre propio y *naiz/zara/da*, también negadas o con el verbo delante. Si hay otra palabra, calla: *Ni baino altuagoa da* o *Zu ikustera etorri da* son correctas. En los libros del proyecto y en la base solo salta con el propio ejemplo de error de la regla.
  - **La respuesta tiene que contestar a la pregunta** (la usuaria respondió *Ander naiz* a *Nor da hura?* y valió): en la clase 2 se compara la persona de la respuesta con la que se pregunta. Si es otra, el objetivo no se cumple y el tutor lo comenta sin marcar error, porque la frase está bien hecha. Tampoco valen ya *Ez naiz Ane* ni *Etorri naiz* como nombre.
  - **Clase 1: decir qué falla** (la usuaria contestó *Gabon* a *Arratsalde on!*, y *Ni sol naiz* y *Gaur* a *Zer moduz?*, y salía «No he reconocido la expresión»). Ahora distingue tres casos: mal escrito, con la forma buena; correcto pero no contesta, con su significado (`src/utils/courseMeanings.ts`: clases, diccionarios y ejemplos de las reglas); y no reconocido, solo si no está en el curso. Un saludo de otra hora ya no cumple el objetivo.
  - **Clase 1: *Gabon* también despide** (la usuaria contestó *Gabon* a *Ondo. Agur!* y no valió): se comparaba con el saludo de apertura. Ahora *Gabon* y *Gau on* valen siempre al despedirse, y antes de las cinco de la tarde llevan un comentario. *Egun on* y *Arratsalde on* valen a su hora, con un comentario. Fuentes: EH, *gabon* («Gauaz agur egiteko erabiltzen den esapidea», «Elkarri gabon esanda abiatu ziren bakoitza bere etxera»); OEH, *gabon* (Azkue: desde las cinco de la tarde, aun con luz) y *egun on* («fórmula de saludo y, en menor medida, de despedida»). De *arratsalde on* solo consta la misma definición del EH, sin ejemplo claro de despedida.
  - **No detecta todavía:** *Ni etorri da* ni un nombre poco frecuente escrito en minúscula.
- **26-12-2026 · Los fallos se ven:**
  - A petición de la usuaria: al probar las clases, los fallos pasaban muy desapercibidos. Ahora van en ocre, con la etiqueta «Revisa», en los ejercicios, la conversación, «Correcciones», las herramientas del aula y los deberes. Sustituye al «estilo neutro» del código de colores (§4, punto 7).
  - En la conversación, el aviso va antes de la respuesta del tutor y tiene cuatro clases (`noteKind`): `revisa`, `no-contesta`, `en-castellano` y `no-reconocido`. Las clases nuevas tienen que indicarla en `respond`.
- **26-12-2026 · Clase 3, *Irakaslea naiz*:**
  - Escrita y programada con sus deberes, para que la usuaria la pruebe. Comenta los deberes de la clase 2 en «Inicio».
  - *Miren irakasle da*, sin la *-a*, se acepta con un comentario: las gramáticas describen las dos formas.
  - *tx* se enseña como «una t y la x de *kaixo*», no como la «ch» castellana: esa comparación sigue sin aparecer en ninguna obra leída (`pron-tx`, sin tocar).
  - El tutor detecta ya *Ni irakaslea da*, si la profesión está en `src/utils/professions.ts` (contrastada en el EH).
- **29-12-2026 · Umbral de la prueba del tutor:**
  - Cerrada la decisión 13 del alcance con tres condiciones (ver «Decisiones tomadas»). Falta la revisión a mano de las 32 respuestas de latxa-qwen-4b.
  - **Por mejorar:** solo 3 de los 32 casos son dudas, que es lo que el modelo contesta en la aplicación desde el 23-12-2026. Convendría añadir más.
- **31-12-2026 · Respuestas del especialista, preguntas 8 a 24:**
  - Criterio: una opinión sin obra orienta, pero no cuenta como `consultadas` ni basta para marcar un error o pasar una regla a `verificado`. Las respuestas, en el informe (`2026-12-29_informe_para_el_especialista.docx`).
  - ***Gabon* y *Gau on* al despedirse, no de día** (pregunta 8): valen desde las cinco de la tarde y hasta las 6:00, o si la profesora ha abierto con *Gabon!*. De día el tutor dice qué significan y propone *Agur!*, sin marcar error. Sustituye a lo del 26-12-2026 (valían siempre, con un comentario antes de las cinco). El especialista solo dice «franja nocturna o al irse a dormir»; las 20:00 que se pusieron el 31-12 eran nuestras y el 01-01-2027 se cambiaron por las 17:00 de Azkue, citado en el OEH.
  - **Fuera de la clase 1 «la forma del sur»** (pregunta 10): *Gabon!* es la forma principal y *Gau on!*, una variante. El dato del EH sigue en el cap. 13 y en las fuentes de `estilo-saludos`.
  - **`estilo-saludos-informales` pierde el «⚠ comprobar»** (pregunta 12): *aupa* y *epa* son informales. **Corregido el 01-01-2027 con el EH:** recomienda no usar *epa* y remite a *hepa*, así que la regla y el cap. 13 enseñan *Hepa!*; el tutor sigue entendiendo *epa*. Sigue `pendiente-especialista`, porque no se le ha preguntado si *Kaixo* sirve con desconocidos.
  - Sin cambios: *Egun on* y *Arratsalde on* como despedida (9), que ya llevaban la aclaración que pide, y *Barkatu* como «perdón» (11).
  - **Las traducciones al pie de la letra se etiquetan siempre** (pregunta 16): faltaba «literalmente» en la hoja de teoría de la clase 1 y en una explicación de la clase 2.
  - **Clase 3: la *tx*, «como la «ch» castellana»** (pregunta 18), con *t* + *x* como truco para verla escrita. Sustituye a lo del 26-12-2026. Encaja con el /tʃ/ de Hualde y otros (2010); ninguna obra leída hace la comparación.
  - Confirmadas sin cambios: *zu* para «tú» y «usted» (13), *irakasle naiz* con comentario (14), el orden de *Ni naiz Miren* (15), *Nor da hura?* (17) y la descripción de la *z* (19). De la *x* como «sh», también en la 19, no dice nada: por preguntar.
  - ***Euria ari da* es correcta** (pregunta 20): el especialista pide marcarla como error, pero el EBE («ari izan ≠ egon», leído el 31-12-2026) da «Euria (haizea, elurra...) ari du / dihardu / da». Manda la obra: sigue sin corregirse y `verbo-ari-izan` pierde el «⚠ comprobar». Lo habitual es *ari du*. **Por decirle.**
  - **`orto-a-organica`** (pregunta 21): dice cuándo no se quita la *-a* (*bi gauza*, *neska bat*). No se ha puesto su «no se quita nunca al declinar», porque en plural cae: *neskek*, *nesken* (cap. 05). Pierde el «⚠ comprobar»: los compuestos están en `orto-a-organica-compuestos`.
  - **`decl-pregunta-terminacion`** (pregunta 22): avisa de que a veces cambia una letra (*Nondik?* → *Bilbotik*).
  - **`sint-izan-egon` pasa a A1** (pregunta 23). *Ez naiz irakaslea* (24), confirmada para la clase 5.
  - **Incoherencias (parte 2 del informe), resueltas las siete:** *hogei* (la *h*, muda en el sur y aspirada en el norte), *eskerrik* (partitivo, sin «plural»), *jan* («yan», y se dice que en muchas zonas suena como la jota y que también vale, como en `pron-j`; la regla VIII de la norma 87 solo admite la jota en algunas palabras, y *jan* no está entre sus ejemplos), *zu* como 2.ª persona del singular, la tabla de casos con *-an / -ean*, *-ra / -era* y *-tik / -etik*, y el cierre de la clase 12 (*kontatu didazu*). La de *tx* ya estaba.
    - En la tabla de casos no se ha puesto su *-[e]an*: no vale para los nombres de lugar. Lleva una nota con *Gasteizen, Gasteizera, Gasteiztik* (cap. 02).
  - **Parte 3 (clases 1, 2, 3 y 12), completa en el informe:** 263 filas correctas y 17 por cambiar. Varias ya estaban hechas (*tx*, *Gabon!*, *kontatu didazu*).
    - **Siete cambios de texto, aprobados por la usuaria y aplicados el 01-01-2027:** (1) *Agur!* solo como despedida en la explicación y la hoja de teoría de la clase 1, sin marcar error a quien salude con él; (2) *Gabon!* en vez de *Gau on!* en la pregunta de *on*, y la explicación enseña las dos palabras en *Gau on!*; (3) *Agur!* solo en el ejemplo de despedida; (4) *izena* = *izen* + *-a*; (5) la *h*, con Hegoalde e Iparralde, y que siempre se escribe; (6) enunciado de *Eta zu?* más claro; (7) clase 12: el verbo aclara si *ikasleak* es «el estudiante» o «los estudiantes».
    - No se propone cambiar el *Kaixo!* del tutor en la clase 2: el informe no mostraba que antes contesta *Zu … zara*.
  - **Parte 4, empezada:** pronunciación, ortografía y sintagma nominal, sin cambios (6 de 20 reglas). Faltan declinación, pronombres, numerales, verbo, oración simple y estilo.
    - Propone la norma 87 como apoyo de `pron-tx`. Leída el 31-12-2026: su regla V solo pone la *tx* en la lista de letras que se pronuncian como se escriben; no la compara con la «ch». No se añade a `consultadas`.
  - **Preguntas para el especialista:** *Nik irakurtzen ari dut* en principiantes; Orixe en EGLU II, pág. 438; el ergativo con los verbos del tiempo; *Euria ari da*; la página de *Ardiak zaintzen dago* en EGLU VII; desde qué hora se despide uno con *Gabon* (usamos las 17:00 de Azkue); si *Eta zu?* es natural tras *Zu … zara. Kaixo!*; la fuente de que *Miren irakasle da* sea más formal; leer en voz alta las frases de las clases, y escuchar cinco audios (*zu / su*, *hotz / hots*, *atzo / atso*, *egoera*, *liburutegi*).
  - **La prueba del tutor hay que repetirla antes de cerrar la v1:** ha cambiado el texto de varias reglas, que el modelo recibe. Además, `casos.json` está sin regenerar: con las reglas de hoy saldrían 33 casos, por `verbo-concordancia-persona`.
  - `npm test` 220/220; prueba del tutor 20/20; `tsc`, sin errores.
- **29-12-2026 · Clase 4, *Zenbat ikasle?*:**
  - Escrita y programada con «Frase a frase», hoja de teoría, repaso y deberes, para que la usuaria la pruebe. Enseña del 0 al 10, *zenbat* y el sitio del número.
  - `num-bat-detras` cumple el criterio para marcar error y ya lo hace: *bat etxe* → *etxe bat*. EG2021 (§16.2.2a) lo da sin excepciones; EGLB y EGLU I lo describen igual. *Etxe bi* es una variante y no se corrige.
  - Lo demás (*Ikasle zortzi*, *Zortzi ikaslea*) se explica en la conversación, sin ir a «Correcciones».
- **01-01-2027 · La corrección dice qué falla:**
  - La usuaria hizo la clase 4 y encontró correcciones que no explicaban su fallo: a *zenbat medicu?* le hablaban del orden. Cada ejercicio daba una pista fija, fuera cual fuera el error, en todas las clases.
  - `src/utils/answerDiagnosis.ts` compara la respuesta, palabra por palabra, con la forma prevista y señala lo que falla: una letra, la *-a*, el orden, una palabra que falta u otra palabra. Si no puede asegurarlo, queda la pista del ejercicio. Vale para los ejercicios, la conversación de las clases 2 a 4 y los deberes.
  - Una palabra solo parecida no se da por errata: «Si querías decir…». Así, *irakurle* («lector») no se corrige como si fuera *irakasle* mal escrito.
- **01-01-2027 · La v1, decidida, y la clase 5, *Ez naiz irakaslea*:**
  - La v1 son los tres primeros bloques del plan, las clases 1 a 16 (ver «Decisiones tomadas»). Faltan diez por escribir.
  - Clase 5 escrita y programada con «Frase a frase», hoja de teoría, repaso y deberes, para que la usuaria la pruebe. Enseña *ez* con el verbo, *Ni ere bai* y *Ni ere ez*. Objetivo nuevo: `obj-ukatu`.
  - **Dos ajustes nuevos en la conversación y los deberes:** *Ere ni bai* → *Ni ere bai* (`orac-ere-detras`, que ya cumplía el criterio) y *Ni ez irakaslea naiz* → *Ni ez naiz irakaslea* (`orac-negacion`, que lo cumple desde hoy: EGLU II, §16.2.1 y §16.2.2, da por incorrecto *ez Mikel da*).
  - *Ez irakaslea naiz* no se marca: con una coma es «no, soy profesora». *Ni ere*, *Baita ni ere* y *Ezta ni ere* valen.
  - En los deberes, una errata dentro de una expresión (*Ni ere bay*) se señala como errata, y no como la expresión y una palabra de más.
  - **Por hacer:** cambia el texto de `orac-negacion`, que el modelo recibe; se suma a lo pendiente de repetir la prueba del tutor.
- **01-01-2027 · Clase 6, *Nire lehen elkarrizketa*, y bloque 1 completo:**
  - Clase 6 escrita y programada con «Frase a frase», hoja de teoría, repaso y deberes, para que la usuaria la pruebe. Junta las cinco anteriores en una conversación de siete pasos y añade fórmulas: *Nongoa zara?*, *Bilbokoa naiz*, *Barkatu*, *Ez dut ulertzen*, *Kafe bat, mesedez*, *Eskerrik asko*. Objetivo nuevo: `obj-elkarrizketa`.
  - La conversación incluye a propósito una frase sin enseñar, *Zerbait hartuko dugu?*, para tener que decir *Ez dut ulertzen*. `lessons.test.ts` la exceptúa.
  - *Ez dut ulertzen* y *Poliki* funcionan en cualquier paso: el tutor repite despacio y dice qué significa.
  - *Barkatu* suelto ya tiene respaldo: EGLU II, §3.1.1, pág. 68. Queda anotado en `estilo-formulas`.
  - Faltan nueve clases de la v1: de la 7 a la 11 y de la 13 a la 16.
- **01-01-2027 · Ajustes para que la pruebe el profesor:**
  - **Audio grabado en euskera:** la app lee las clases, lo que contesta el tutor, los números, las reglas y el repaso con archivos propios (`public/audio/frases/`, voz Maider de Pocket TTS, CC BY 4.0), y no depende de la voz del equipo. Ya no se lee nunca con una voz castellana: si no hay grabación ni voz vasca, no sale el botón.
  - Los archivos se generan con `scripts/frases_con_audio.ts` y `scripts/generar_audio_frases.py`. `audioKey.test.ts` falla si se añade euskera sin audio. Comprobados con un reconocedor de euskera (`evaluacion/audio_frases/informe.tsv`); **falta que los escuche una persona**.
  - Sin grabación: lo que escribe el propio estudiante y los nombres poco frecuentes cuando el tutor los repite.
  - Vocabulario se queda con las palabras guardadas; se quita el cuaderno antiguo y su propuesta de jerarquía. Vocabulario, Reglas, Progreso, la práctica corta, el repaso y el final de la clase llevan ya el estilo «Plataforma».
  - En «Tarea», el sitio donde se escribe queda siempre a la vista. El tutor ya no toma por nombres *Eskerrik* ni *Kafe*.
