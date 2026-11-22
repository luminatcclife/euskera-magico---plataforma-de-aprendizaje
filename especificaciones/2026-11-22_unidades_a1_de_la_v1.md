# Unidades A1 de la v1 · propuesta · 22-11-2026

**Contexto:** el [borrador del alcance v2.0](2026-11-22_documento_de_alcance_v2.md) deja por decidir qué unidades A1 forman la v1 (§10, punto 1b). Propone además que una unidad solo entre en la v1 si todas sus reglas están en el nivel 1 o 2 (§4). Aquí se reparten las reglas A1 de la base en seis unidades, se da el estado de cada regla y se propone qué entra en la v1.

**Estado:** propuesta para que la revise Sol. Los puntos 5.1 y 5.3 ya están decididos (22-11-2026). La propuesta no cambia el código ni las reglas.

**De dónde salen los datos:**
- Las reglas, de `base_conocimiento/reglas/`, contadas el 22-11-2026.
- La Unidad 1, del código: `src/utils/courseObjectives.ts` y `src/utils/classSession.ts`.
- Las unidades 2 a 6 y sus objetivos son una propuesta hecha con el [mapa del curso](../base_conocimiento/00_mapa_del_curso.md). No están contrastados con el currículo de HABE (HEOC) ni con un especialista.

## En resumen

- **Seis unidades cubren las 42 reglas A1.** Solo 10 están verificadas, y todas son de sonidos o de números.
- **Decidido el 22-11-2026: la v1 es la Unidad 1, *Lehen urratsak*,** que ya está en la aplicación. Le faltan 8 reglas por verificar y una segunda clase. Justo después de la v1 va la Unidad 6 (opción B).
- **Decidido el 22-11-2026: el tutor marca error como dice la tarea 16** (punto 5.1):
  - Lo hace con una araua, o cuando todas las fuentes de consulta de Euskaltzaindia lo dan por incorrecto.
  - Así, aunque no haya araua para NOR/NORK, el tutor podrá corregir *Ane ura edan du* cuando `decl-nor` y `decl-nork` estén verificadas y las fuentes coincidan.
  - El borrador v2 ya está alineado.

## 1. Cómo se han repartido

- **La Unidad 1 se queda como está en la aplicación,** con sus cuatro objetivos. Le añado tres cosas:
  - una dosis de sonidos (*z*, *s*, *x*);
  - una de ortografía (`orto-signos-final`);
  - `sint-articulo-final`, que es prerrequisito de `orto-r-final`. La unidad ya enseña esa regla (*Ander → Anderrek*).
- **Cada regla va en la unidad que la enseña por primera vez.** Las unidades siguientes la reutilizan.
- **Los prerrequisitos de cada regla van en su unidad o en una anterior.** Está comprobado contra los archivos.
- **Se siguen las pautas del mapa del curso:**
  - el verbo y la oración, primero;
  - dos o tres casos cada vez;
  - sonidos y ortografía en dosis pequeñas, desde el primer día.
- **EBAZ es la norma 87** de Euskaltzaindia. Las reglas de sonidos la citan por sus apartados.

## 2. Las seis unidades

| # | Unidad | Qué podrá hacer el alumno | Reglas | Verificadas |
| :--- | :--- | :--- | :--- | :--- |
| 1 | *Lehen urratsak* · Primeros pasos (ya en la aplicación) | Saludar; decir quién hace algo (con *-k*) y quién va o viene (sin *-k*); los números del 0 al 100 | 12 | 4 |
| 2 | *Ni naiz* · Presentarse | Decir quién soy y a qué me dedico; hablar de otra persona; decir que no y «yo también»; dar las gracias | 10 | 2 |
| 3 | *Non? Nora? Nondik?* · Los lugares | Decir dónde está algo, adónde voy y de dónde vengo, y preguntarlo | 7 | 0 |
| 4 | *Hau, hori, hura* · Las cosas | Describir, señalar y contar cosas; decir lo que he hecho con varias | 6 | 2 |
| 5 | *Noren? Norekin?* · De quién y con quién | Decir de quién es algo y con quién hago algo | 4 | 0 |
| 6 | *Zer ordu da?* · La hora y los días | Decir la hora en punto, el día y el mes; distinguir lo de hoy de lo habitual | 4 | 2 |
| | **Total** | | **43** | **10** |

Son 43 y no 42 porque la Unidad 1 ya enseña una regla de A2: `orto-r-final`.

### Unidad 1 · *Lehen urratsak* · Primeros pasos

Objetivos, tal como están en la aplicación:
- Puedo saludar y despedirme según el momento del día.
- Puedo decir quién hace algo sobre un objeto, con la marca -k o -ek.
- Puedo decir que alguien va, viene o cae, sin poner -k al sujeto.
- Puedo entender y escribir los números del 0 al 100.

| Regla | Qué dice | Estado | Fuente citada |
| :--- | :--- | :--- | :--- |
| `decl-nor` | NOR: sin marca de caso | Pendiente | — |
| `decl-nork` | NORK: *-k* para quien actúa sobre algo | Pendiente | — |
| `verbo-da-du` | ¿Hay objeto? *du*. ¿No hay? *da* | Pendiente | — |
| `decl-e-epentetica` | Tras consonante se añade *-e-* (*Mirenek*) | Pendiente | — |
| `sint-articulo-final` | El artículo va pegado al final | Pendiente | — |
| `orto-r-final` (A2) | Con sufijo, la *r* fuerte se duplica (*Anderrek*) | Pendiente | — |
| `estilo-saludos` | Saludos según la hora | Pendiente · ⚠ | — |
| `orto-signos-final` | Sin tildes; *?* y *!* solo al final | Pendiente | — |
| `num-veintenas` | Del 20 al 99 se cuenta por veintenas | Verificada | Norma 203, §4 |
| `pron-z` | La *z*: una *s* suave, con la lengua plana | Verificada | EBAZ, regla V.2 |
| `pron-s` | La *s*: con la punta de la lengua hacia arriba | Verificada | EBAZ, regla V.2 |
| `pron-x` | La *x*: como «sh» | Verificada | EBAZ, reglas IX.1 y IX.2 |

- **En la prueba del tutor:** `decl-nor`, `decl-nork` y `pron-z`.
- **Las reglas de sonidos sirven para explicar.** La pronunciación no se puntúa hasta tener el evaluador (borrador, §6).
- **Sus textos usan otras cinco reglas, todas pendientes,** que se enseñan en las unidades 3 a 5:
  - `decl-non` (*goizean*, *gauean*);
  - `decl-nora` (*Donostiara*);
  - `num-bat-detras` (*liburu bat*);
  - `decl-noren` (*Mirenen eguna*);
  - `pronom-declinacion-personales` (*nik*). La unidad enseña esa forma, pero no la regla general.

### Unidad 2 · *Ni naiz* · Presentarse

Objetivos (propuesta):
- Puedo decir quién soy y a qué me dedico (*Irakaslea naiz*).
- Puedo hablar de otra persona y dirigirme a cualquiera con *zu*.
- Puedo decir que no y decir «yo también» (*Ni ere bai*).
- Puedo pedir algo por favor, dar las gracias y pedir perdón.

| Regla | Qué dice | Estado | Fuente citada |
| :--- | :--- | :--- | :--- |
| `orac-verbo-al-final` | Orden neutro: el verbo al final | Pendiente | — |
| `orac-negacion` | *Ez* delante del verbo conjugado; el principal, al final | Pendiente | — |
| `orac-ere-detras` | *Ere* va detrás | Pendiente | EGLU III, p. 35; EGLU I, pp. 341-342 |
| `sint-atributo-articulo` | Con *izan*, el atributo lleva artículo | Pendiente | — |
| `pronom-sujeto-omitido` | El pronombre sujeto se suele omitir | Pendiente | — |
| `pronom-zu-trato` | *Zu* sirve para cualquier persona | Pendiente | — |
| `pronom-hura-sin-genero` | *Hura*: «él» y «ella» | Pendiente | — |
| `estilo-formulas` | Fórmulas imprescindibles | Pendiente | — |
| `pron-tz` | La *tz*: *t* + *z* en un solo golpe | Verificada | EBAZ, regla V.2 |
| `pron-ts` | La *ts*: *t* + *s* en un solo golpe | Verificada | EBAZ, regla V.2 |

- **En la prueba del tutor:** `orac-ere-detras` y `sint-atributo-articulo`.
- **`orac-ere-detras` ya cita EGLU:** verificarla es leer esas páginas.
- **Para decir dónde vivo** (*Ni Bilbon bizi naiz*) hacen falta NON (Unidad 3) y `verbo-estado-izan`, que es de A2.

### Unidad 3 · *Non? Nora? Nondik?* · Los lugares

Objetivos (propuesta):
- Puedo decir dónde está o dónde pasa algo (*etxean*, *Bilbon*).
- Puedo decir adónde voy y de dónde vengo (*etxera*, *etxetik*).
- Puedo preguntar dónde, adónde y de dónde (*Non bizi zara?*).

| Regla | Qué dice | Estado | Fuente citada |
| :--- | :--- | :--- | :--- |
| `decl-non` | NON: *-n*, dónde | Pendiente | — |
| `decl-nora` | NORA: *-ra*, adónde | Pendiente | — |
| `decl-nondik` | NONDIK: *-tik*, de dónde | Pendiente | — |
| `decl-pregunta-terminacion` | La pregunta te da la terminación | Pendiente | — |
| `pronom-interrogativos` | Los interrogativos básicos | Pendiente | — |
| `orac-interrogativo-pegado` | El interrogativo va justo delante del verbo | Pendiente | — |
| `pron-tx` | La *tx*: como la «ch» castellana | Pendiente | — |

- **En la prueba del tutor:** `decl-nora`, `decl-pregunta-terminacion` y `orac-interrogativo-pegado`.
- **Para decir dónde estoy, con *egon*,** hace falta `sint-izan-egon`, que es de A2. El mapa del curso pone *izan* y *egon* en A1.

### Unidad 4 · *Hau, hori, hura* · Las cosas

Objetivos (propuesta):
- Puedo describir una cosa (*etxe handia*).
- Puedo señalar cosas (*etxe hau*, *liburu hori*).
- Puedo contar cosas (*etxe bat*, *bi etxe*).
- Puedo decir lo que se ha hecho con varias cosas (*Mirenek liburuak erosi ditu*).

| Regla | Qué dice | Estado | Fuente citada |
| :--- | :--- | :--- | :--- |
| `sint-adjetivo-detras` | El adjetivo va detrás y se lleva el artículo | Pendiente | — |
| `pronom-demostrativos` | *Hau*, *hori*, *hura* van detrás del nombre | Pendiente | — |
| `num-bat-detras` | *Bat* va detrás; los demás números, delante | Pendiente | — |
| `verbo-objeto-plural` | Objeto plural: el auxiliar lo marca | Pendiente | — |
| `pron-j` | La *j*: «y» en la pronunciación cuidada; otras variantes valen | Verificada | EBAZ, regla VIII |
| `pron-h` | La *h*: muda en el sur, aspirada en el norte | Verificada | EBAZ, regla VI |

- **En la prueba del tutor:** `verbo-objeto-plural`.
- **`pron-j` y `pron-h` admiten variantes:** el tutor las explica y nunca las marca como error.

### Unidad 5 · *Noren? Norekin?* · De quién y con quién

Objetivos (propuesta):
- Puedo decir de quién es algo (*Mirenen liburua*).
- Puedo decir con quién hago algo (*Mirenekin*).
- Puedo usar los pronombres con estas terminaciones (*nik*, *nirekin*).

| Regla | Qué dice | Estado | Fuente citada |
| :--- | :--- | :--- | :--- |
| `decl-noren` | NOREN: *-ren*, de quién | Pendiente | — |
| `decl-norekin` | NOREKIN: *-rekin*, con quién | Pendiente | — |
| `pronom-declinacion-personales` | Los pronombres llevan las terminaciones de siempre | Pendiente | — |
| `decl-caso-al-final` | El caso va una vez, al final del grupo | Pendiente | — |

- **Ninguna está en la prueba del tutor.**
- **Si la unidad incluye la familia,** «hermano» y «hermana» necesitan `estilo-hermanos`, que es de A2.

### Unidad 6 · *Zer ordu da?* · La hora y los días

Objetivos (propuesta):
- Puedo decir la hora en punto (*Ordu bata da*, *Ordu biak dira*).
- Puedo decir el día y el mes (*astelehena*, *urtarrila*).
- Puedo distinguir lo que ha pasado hoy de lo que pasa normalmente (*etorri da*, *etortzen da*).

| Regla | Qué dice | Estado | Fuente citada |
| :--- | :--- | :--- | :--- |
| `num-hora-en-punto` | La hora en punto | Verificada | Norma 203, §14.3.2.1 |
| `num-hiru-lau-r` | *Hiru* y *lau* recuperan la *-r* en plural | Verificada | Norma 203, §12.2 |
| `orto-minuscula-dias-lenguas` | Días, meses, lenguas y gentilicios, en minúscula | Pendiente | — |
| `verbo-tres-formas` | Tres formas del verbo principal | Pendiente | — |

- **En la prueba del tutor:** `num-hora-en-punto`.
- **«¿A qué hora?»** (*Zer ordutan?*) es `num-zer-ordutan`, de A2 y verificada.
- **Ninguna de sus reglas depende de las unidades 2 a 5,** así que la unidad puede ir justo después de la 1.

## 3. Qué entra en la v1

| Opción | Unidades | Reglas | Verificadas | Por verificar |
| :--- | :--- | :--- | :--- | :--- |
| **A (elegida)** | 1 | 12 | 4 | 8 |
| B | 1 y 6, con la 6 adelantada | 16 | 6 | 10 |
| C | 1 a 3 | 29 | 6 | 23 |

**Por qué la opción A:**
- **La Unidad 1 ya está hecha en la aplicación:** cuatro objetivos, una clase en el Aula (*Gaur zer egin dut?*), tarjetas de repaso, juegos y tres deberes.
- **Sus dos reglas centrales, `decl-nor` y `decl-nork`, están en la prueba del tutor.** Verificarlas sirve para las dos cosas.
- **Encaja con el borrador:** la primera versión se limita a Hoy, Aula y Deberes, y no se hacen lotes nuevos de reglas fuera de la v1 (§3.4 y §11).

**Le falta una segunda clase.** El criterio 1 del borrador (§12) pide una «corrección contada al inicio de la clase siguiente», y hoy el Aula tiene una sola clase.
- **La segunda puede ser la de saludos y números, con los números como parte firme.** Hoy esos dos objetivos no se practican en el Aula: solo en el repaso, en los deberes y, los números, en un juego.
- **Esa clase no sirve para el hito de punta a punta (§3.4), que se corrigió el 22-11-2026.** El hito exige que el tutor corrija *Ane ura edan du* con `decl-nork`. `num-veintenas` está verificada (norma 203) y sirve para esta segunda clase, pero no demuestra lo que enseña la unidad.

**Las otras opciones:**
- **B** suma una unidad con solo dos reglas más por verificar. Su hora en punto (`num-hora-en-punto`) ya está verificada y tiene un caso en la prueba del tutor.
- **C** cubre casi todo el objetivo comunicativo de A1 del mapa: saludar, presentarse y hablar del entorno. Pero son 23 reglas por verificar, y presentarse y hablar de lugares piden `verbo-estado-izan` y `sint-izan-egon`, que hoy son de A2.

## 4. Qué falta para que entre la Unidad 1

1. **Hecho (22-11-2026): con qué respaldo marca error el tutor** (punto 5.1). A `decl-nor`, `decl-nork` y `verbo-da-du` les basta una araua o fuentes de consulta de Euskaltzaindia que coincidan.
2. **Verificar las tres reglas centrales:** `decl-nor`, `decl-nork` y `verbo-da-du`. La fuente está por localizar (tarea 16).
3. **Verificar las reglas de forma:** `decl-e-epentetica` (*Mirenek*), `sint-articulo-final` y `orto-r-final` (*Anderrek*).
4. **Resolver el ⚠ de `estilo-saludos`.** Partida el 22-11-2026: en A1 queda *egun on, arratsalde on, gabon, kaixo* y *agur*; *aupa* y *epa* pasan a `estilo-saludos-informales` (A2, fuera de la v1).
   - Es una regla de uso, no de gramática.
   - EGLU I (p. 349) y la Gramática Laburra (p. 529) solo clasifican *kaixo* y *agur* como interjecciones. No dicen nada de la hora ni del registro.
   - Falta mirar en el diccionario de Euskaltzaindia (EH) *egun on*, *arratsalde on*, *gabon*, *kaixo* y *agur*. *Aupa* y *epa* ya no bloquean la unidad.
5. **Verificar `orto-signos-final`.**
6. **Pasar la unidad entera, textos incluidos, por la revisión del especialista** (tarea 6).

## 5. Decisiones para Sol

1. **¿Con qué respaldo puede marcar un error el tutor?** Decidido el 22-11-2026.
   - **Borrador v2, antes de alinearlo** (§2, principio 4, y §4): solo con una araua numerada (nivel 1). Con lo que describen EGLU, EG2021, EBE o EH (nivel 2), explica, pero nunca marca error.
   - **[Tarea 16](2026-11-22_bibliografia_y_rigor_de_las_reglas.md)** (§2 bis y §4): con una araua, o cuando todas las fuentes de consulta lo dan por incorrecto. Si alguna lo describe como variante, no es error.
   - **Por qué importa aquí:** si no hay araua para NOR/NORK ni para *da* / *du* (está por localizar), con la regla del borrador el tutor de la v1 no podría corregir *Ane ura edan du*. Y de eso trata la Unidad 1.
   - **Decisión de Sol (22-11-2026):** la regla de la tarea 16. El borrador v2 ya está alineado (§2, §3.2, §4, §10 y §12).
2. **¿Qué reglas cuentan como «suyas» en una unidad?**
   - **Propuesta:** las que enseña. Las que solo aparecen en sus textos no la bloquean; las revisa el especialista con el resto de la unidad.
   - Si cuentan todas, la Unidad 1 suma cinco pendientes más (las de su apartado).
3. **¿Qué opción de v1: A, B o C?** Decidido el 22-11-2026: la A. La Unidad 6 (opción B) va justo después de la v1.
4. **¿Qué se hace con las reglas de A2 que piden las unidades de A1?**
   - `orto-r-final`: la Unidad 1 ya la enseña.
   - `verbo-estado-izan` y `sint-izan-egon`: para presentarse y hablar de lugares (unidades 2 y 3).
   - `estilo-hermanos`: solo si la Unidad 5 incluye la familia.

   Para cada una hay dos caminos: pasarla a A1 o dejar ese contenido para A2.

## 6. Límites

- **El reparto y los objetivos de las unidades 2 a 6 son una propuesta.** Salen del mapa del curso, que tampoco está contrastado con el HEOC.
- **Las reglas que usan los textos de la Unidad 1 se han sacado leyendo el código.** La aplicación todavía no consulta las reglas, así que no hay nada que lo compruebe.
- **«Verificada» significa lo mismo que en el borrador:** una IA, con ayuda de Sol en algunos casos, leyó la fuente.
- **Los recuentos son del 22-11-2026.** Si cambian las reglas, hay que rehacerlos.
