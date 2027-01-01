# Respaldo de las reglas de A1 · 26-12-2026

Qué dicen las obras de Euskaltzaindia sobre las 34 reglas del plan de A1 que seguían en `pendiente-especialista`. La cita completa (obra, apartado, página y resumen) está en el campo `consultadas` de cada regla. Este documento recoge el resultado, los matices y lo que no se encontró.

**Alcance:** se leyeron la *Euskararen Gramatika* (EG2021), EGLU I, II y III, la *Laburra* (EGLB), el diccionario (EH) y las normas 5, 87, 200 y 202. Las gramáticas describen; solo las normas numeradas prescriben. Por eso, una regla con dos o tres gramáticas detrás sigue en `pendiente-especialista`.

## Resultado

| Resultado | Reglas |
| :--- | :--- |
| Pasa a `verificado` (norma leída, cubre toda la regla) | `orto-minuscula-dias-lenguas` |
| Respaldada, y el texto se ha matizado | `sint-atributo-articulo`, `orac-negacion`, `decl-nondik` |
| Respaldada, con variantes o límites que la regla no decía | `sint-izan-egon`, `decl-norekin`, `verbo-tres-formas`, `verbo-objeto-plural`, `pronom-zu-trato`, `sint-adjetivo-detras`, `orac-interrogativo-pegado` |
| Respaldada sin cambios | `orac-verbo-al-final`, `orac-ere-detras`, `pronom-hura-sin-genero`, `pronom-demostrativos`, `pronom-sujeto-omitido`, `pronom-interrogativos`, `decl-noren`, `decl-caso-al-final` |
| Respaldada solo en parte | `pronom-declinacion-personales`, `estilo-formulas` |
| Sin respaldo como tal | `pron-tx`, `decl-pregunta-terminacion` |
| Ya tenía cita; no se ha tocado | `estilo-saludos`, `orto-signos-final`, `orto-r-final`, `sint-articulo-final`, `num-bat-detras`, `decl-nor`, `decl-nork`, `decl-non`, `decl-nora`, `decl-e-epentetica`, `verbo-da-du` |

## Lo que matiza o contradice la base

| Regla | Qué decía la base | Qué dicen las obras |
| :--- | :--- | :--- |
| `sint-atributo-articulo` | El atributo lleva artículo | «Normalmente». *Miren irakasle da* también existe, y *gose* o *haserre* nunca llevan artículo. EGLU I avisa de que no hay reglas exactas (págs. 169-172); EGLB §5.2, págs. 125-127 |
| `orac-negacion` | El verbo principal pasa al final | Va detrás del auxiliar, pero los complementos pueden ir después: EG2021 §41.4.3g, i; EGLU II, §16.2.2, págs. 491-494 |
| `decl-nondik` | *-etik* tras consonante | En topónimos, *Eibartik* y *Eibarretik* se aceptan: EG2021 §20.2.1.1c-e |
| `sint-izan-egon` | *egon* para lugar y estados | *izan* también sirve en el norte y el este, y el batua lo acepta: EG2021 §24.3.2a; EH, «izan», acepción 4 |
| `orac-interrogativo-pegado` | Justo delante del verbo | Es la regla general, y EGLB la da sin excepciones (págs. 26-27). Pero EGLU I dice que no siempre se cumple (págs. 365-366) y EG2021 recoge ejemplos en contra (§41.4.1, nota 446). El tutor puede explicarla, no marcarla como error |
| `pronom-zu-trato` | No hay distinción como «tú / usted» | En el oeste, *zu* es neutro. En el este marca respeto o distancia: EGLB §17.1, pág. 403 |
| `verbo-objeto-plural` | Objeto plural, auxiliar plural | Cierto con *liburuak*. Con número y sin artículo se describen las dos concordancias (*Hiru liburu erosi dut / ditut*), con el plural como habitual: EG2021 §15.3c; EGLB pág. 101 |

## Lo que no se encontró

- **`pron-tx`:** la norma 87 (regla V) dice que *tx* se pronuncia como se escribe. La comparación con la «ch» castellana no aparece en ninguna obra leída, tampoco en las consultadas para la [clase 3](2026-12-26_clase_3.md), que por eso no la enseña. Regla sin tocar.
- **`estilo-formulas`:** el diccionario recoge *mesedez*, *eskerrik asko*, *mila esker* y *ez horregatik*. *Barkatu* solo está como verbo (*Barka, jauna*); no figura suelto como «perdón». No significa que esté mal: solo que esa parte sigue sin cita. **Añadido el 01-01-2027:** EGLU II, §3.1.1, pág. 68, sí da «Barkatu!» suelto, como participio con valor de imperativo en los dialectos occidentales.
- **`decl-pregunta-terminacion`:** es un truco para recordar. Las obras asocian cada caso con su pregunta (EGLB §21.6.2, pág. 480; EGLU I, §1.4.7.2, pág. 273), pero ninguna lo enuncia como regla. Regla sin tocar.
- **`pronom-declinacion-personales`:** la norma 5 cubre *nire* y *niri*, no el resto de los casos.

## Qué puede marcar como error el tutor

Con el criterio del 23-12-2026 (dos obras, una que lo diga o dé la regla sin excepciones, y ninguna que describa variación) entran tres reglas más: la de concordancia (abajo) y estas dos:

- **`orac-ere-detras`** (*Ere ni joango naiz*): EG2021 §42.19.2 lo da por no adecuado y EGLU III, pág. 35, dice «siempre» detrás.
- **`verbo-objeto-plural`** (*Nik liburuak erosi dut*): EGLU II, §6.7.4, págs. 143-144. Solo con objeto plural determinado.

Hoy la aplicación no detecta ninguna de las tres, así que lo que corrige no cambia.

## Regla nueva: concordancia de persona

La base no tenía una regla que dijera que el verbo cambia con la persona, así que el tutor no podía explicar *\*Ni Ane da*. Se añade `verbo-concordancia-persona` (A1, `pendiente-especialista`), con su sección en el capítulo 08.

| Obra | Dónde | Qué dice |
| :--- | :--- | :--- |
| EGLU | I, §2.3, págs. 12-13; II, §6.7.3, pág. 142 | En las oraciones con verbo conjugado, la forma del verbo cambia con el sujeto |
| EGLB | §11.4, págs. 249-251 | *n-* para *ni*, *h-* para *hi*, *g-* para *gu*, *z-* para *zu* y *zuek*. La tercera persona no lleva marca: la *d-* es de tiempo |
| EG2021 | §1.6a, c, e; §26.1.6a, d | El verbo concuerda con el sujeto (*Zu berandu etorri zara*) |

Ninguna de las tres comenta el error *Ni Ane da*. Puede marcarse porque EGLU I da la regla sin excepciones y ninguna obra describe variación.
