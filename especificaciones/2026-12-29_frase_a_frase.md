# Frase a frase · explicar antes de preguntar · 29-12-2026

**Qué es:** el paso de la fase «Texto» que explica cada frase antes de la conversación y de sus preguntas. Lo pidió la usuaria tras probar las clases: sin saber qué es *hura* o *nola duzu*, contestar era adivinar.

**Estado:** programado en las clases 1 a 6 y 12. El contenido vive en `explainEs` y `whyEs` de cada frase (`src/utils/lessons/`). Falta la revisión del especialista.

## Cómo funciona

1. «Antes de leer»: las expresiones, por grupos.
2. **«Frase a frase»**: una sola frase desplegada, con su traducción, cada palabra sobre su significado y una explicación corta. «El porqué» va plegado. El botón «Siguiente» abre otra frase; las vistas quedan arriba y se pueden reabrir.
3. La conversación entera y «¿Lo has entendido?».

Quien ya lo sabe salta a cualquier paso desde la barra de arriba.

## Reglas para escribir una clase nueva

- Cada frase del texto lleva explicación: el tipo `ModelSentence` la exige.
- Una glosa por palabra. Ninguna expresión «se aprende entera» sin decir qué es cada pieza. Lo comprueba `lessons.test.ts`.
- La explicación no repite las glosas: dice quién habla, de quién, y lo que no se deduce de ellas.
- No adelanta lo que se descubre en «La regla» (el orden, la *-a*, la *-k*): lo anuncia.

## Textos

### Clase 1

| Id | Frase | Explicación | El porqué (plegado) |
| :--- | :--- | :--- | :--- |
| `c1-t1` | *Egun on!* | Es el saludo de la mañana. Con él, Miren saluda a Ane. |  |
| `c1-t2` | *Egun on! Zer moduz?* | Ane devuelve el saludo y pregunta. «Zer moduz?» se usa como «¿qué tal?». | «Moduz» viene de «modu», que es «modo», y la -z del final indica la manera. Al pie de la letra: «¿de qué modo?». |
| `c1-t3` | *Ondo, eta zu?* | Miren contesta y devuelve la pregunta con «eta zu?». | «Zu» vale para cualquier persona: una amiga, un desconocido o tu médica. No hay otra palabra para «usted». |
| `c1-t4` | *Ondo.* | Ane contesta que está bien. Con una palabra basta. |  |
| `c1-t5` | *Agur!* | Miren se despide: «agur» es «adiós». |  |
| `c1-t6` | *Gero arte!* | Ane se despide de otra manera: «hasta luego». Sirve cuando esperáis volver a veros. |  |

### Clase 2

| Id | Frase | Explicación | El porqué (plegado) |
| :--- | :--- | :--- | :--- |
| `c2-t1` | *Kaixo! Nola duzu izena?* | Miren pregunta el nombre. Donde el castellano dice «¿cómo te llamas?», el euskera dice, literalmente, «¿cómo tienes el nombre?». | No hace falta decir «zu», «tú»: ya está en el final de «duzu». Y «izena» es «izen», «nombre», más una -a que hace de «el»: la verás en la clase 3. |
| `c2-t2` | *Ni Ane naiz. Eta zu?* | Ane dice quién es y devuelve la pregunta con «eta zu?», como en la clase 1. |  |
| `c2-t3` | *Ni Miren naiz.* | Es la misma frase que la de Ane. Solo cambia el nombre. |  |
| `c2-t4` | *Nor da hura?* | Ane pregunta por otra persona. «Hura» es alguien que está lejos de las dos: «él» o «ella». | «Hura» también es «aquel» y «aquella»: señala a quien no está cerca ni de quien habla ni de quien escucha. Y no distingue entre hombre y mujer. |
| `c2-t5` | *Hura Ander da.* | Miren contesta. «Hura» sigue siendo la persona de allí, y «da» es «es»: es Ander. |  |
| `c2-t6` | *Kaixo! Zu Ander zara?* | Ahora Ane habla con Ander, no de él. Por eso dice «zu», «tú», en vez de «hura». Y «zara» es «eres». |  |
| `c2-t7` | *Bai, ni Ander naiz.* | «Bai» es «sí». Ander habla de sí mismo, así que vuelven «ni», «yo», y «naiz», «soy». |  |

### Clase 3

| Id | Frase | Explicación | El porqué (plegado) |
| :--- | :--- | :--- | :--- |
| `c3-t1` | *Kaixo, Ander! Zu irakaslea zara?* | «Zu … zara?» es «¿tú eres…?», como en la clase 2. Donde iba el nombre va ahora la profesión: «irakaslea». | Para preguntar no cambia ninguna palabra: cambian la entonación y, al escribir, el «?» del final. |
| `c3-t2` | *Ez, ni medikua naiz. Eta zu?* | «Ez» es «no». Después, Ander dice a qué se dedica con «ni … naiz», «yo soy», y devuelve la pregunta. |  |
| `c3-t3` | *Ni irakaslea naiz.* | Miren contesta con la misma frase y su profesión. «Irakaslea» vale para «profesor» y para «profesora». |  |
| `c3-t4` | *Eta Ane?* | «Eta» es «y». Ander pregunta lo mismo de otra persona: a qué se dedica Ane. |  |
| `c3-t5` | *Ane ikaslea da.* | Miren habla de Ane, así que usa «da», «es». «Ikaslea» es «estudiante». |  |
| `c3-t6` | *Bai, ni ikaslea naiz.* | Ane dice que sí, «bai», y habla de sí misma: por eso «da» pasa a «naiz». ¿Has visto que todas las profesiones acaban en -a? Lo descubrirás en «La regla». |  |

### Clase 4

| Id | Frase | Explicación | El porqué (plegado) |
| :--- | :--- | :--- | :--- |
| `c4-t1` | *Kaixo, Ander! Zenbat ikasle?* | Miren pregunta cuántos estudiantes hay. No hace falta un verbo, igual que en castellano: «¿cuántos estudiantes?». | «Zenbat» pregunta por una cantidad y va delante del nombre. Vale para «cuántos» y para «cuántas». |
| `c4-t2` | *Bat, bi, hiru, lau, bost, sei, zazpi. Zazpi ikasle!* | Ander los cuenta uno a uno y da el total. Primero el número y después «ikasle». |  |
| `c4-t3` | *Eta Ane?* | Miren ve que falta alguien. «Eta Ane?» es «¿y Ane?», como en la clase 3: aquí quiere decir «¿has contado a Ane?». |  |
| `c4-t4` | *Ane ikaslea da?* | Ander no sabía que Ane es estudiante. Fíjate: al decir qué es Ane, «ikaslea» lleva la -a. Al contar, no la llevaba. |  |
| `c4-t5` | *Bai. Zortzi ikasle.* | Con Ane son uno más: de «zazpi», siete, a «zortzi», ocho. |  |
| `c4-t6` | *Eta irakasle bat: zu!* | «Bat» es «uno», y también «un» y «una». ¿Has visto dónde está? Lo descubrirás en «La regla». |  |

### Clase 5

| Id | Frase | Explicación | El porqué (plegado) |
| :--- | :--- | :--- | :--- |
| `c5-t1` | *Kaixo! Zu irakaslea zara?* | Iker se lo pregunta a Ander. Es la pregunta de la clase 3, con «zu» y «zara». |  |
| `c5-t2` | *Ez, ez naiz irakaslea.* | Dos veces «ez», igual que en castellano: «no, no soy profesor». El primero contesta y el segundo va con el verbo. | La coma importa. «Ez, irakaslea naiz» querría decir «no, soy profesor»: lo contrario. |
| `c5-t3` | *Ni ere ez. Ikaslea naiz.* | Ander ha dicho que no es profesor, y Ane tampoco lo es. Por eso termina con «ez». Después dice lo que sí es. |  |
| `c5-t4` | *Ni ere bai! Nor da irakaslea?* | Ane acaba de decir que es estudiante, e Iker también lo es: por eso termina con «bai». «Nor da» es de la clase 2. |  |
| `c5-t5` | *Miren. Ni medikua naiz.* | La profesora es Miren. Fíjate: al decir lo que es, Ander pone el verbo al final. Al decir lo que no era, no estaba ahí. |  |

### Clase 6

| Id | Frase | Explicación | El porqué (plegado) |
| :--- | :--- | :--- | :--- |
| `c6-t1` | *Kaixo! Ni Amaia naiz. Eta zu?* | Saludo de la clase 1 y nombre de la clase 2. Esta línea ya es tuya. |  |
| `c6-t2` | *Ni Jon naiz. Nongoa zara?* | Jon contesta y hace una pregunta nueva. Son dos palabras: «de dónde» y «eres». |  |
| `c6-t3` | *Bilbokoa naiz. Eta zu?* | Lo que en castellano son dos palabras, «de Bilbao», en euskera es una sola: Bilbo + koa. | La -a del final es la misma de «irakaslea». Al pie de la letra, «Bilbokoa» es «la de Bilbao» o «el de Bilbao». |
| `c6-t4` | *Ni ere bai! Kafe bat nahi duzu?* | Jon también es de Bilbao, y la invita. «Nahi duzu» va junto y quiere decir «quieres». | «Duzu» es el de «Nola duzu izena?», de la clase 2. Por eso no hace falta decir «tú». |
| `c6-t5` | *Barkatu, ez dut ulertzen. Poliki, mesedez.* | Amaia no lo ha pillado y lo dice sin salir del euskera. Por ahora, «ez dut ulertzen» es una frase hecha: «no entiendo». | Fíjate en «ez dut»: «ez» va pegado al verbo, igual que en «ez naiz». |
| `c6-t6` | *Kafe bat nahi duzu?* | La misma pregunta, más despacio. Ha funcionado. |  |
| `c6-t7` | *Bai, eskerrik asko!* | Acepta dando las gracias. Para decir que no, cambia solo la primera palabra: «Ez, eskerrik asko». |  |
| `c6-t8` | *Ez horregatik!* | La respuesta a «eskerrik asko». Al pie de la letra es «no por eso», parecido a «no hay de qué». |  |

### Clase 12

| Id | Frase | Explicación | El porqué (plegado) |
| :--- | :--- | :--- | :--- |
| `t1` | *Kaixo! Ni Miren naiz.* | Miren saluda y dice quién es: «ni … naiz» es «yo soy». |  |
| `t2` | *Gaur goizean, kafea edan dut.* | «Gaur goizean» es «hoy por la mañana». La acción va en dos piezas: «edan», «bebido», y «dut», «yo he». | «Dut» ya dice que es «yo». Por eso no hace falta añadirlo. |
| `t3` | *Anderrek ogia jan du.* | «Jan» es «comido» y «du», «él o ella ha». «Anderrek» es Ander: qué hace ese final lo descubrirás en «La regla». |  |
| `t4` | *Gero, Ane Donostiara joan da.* | «Joan» es «ido». «Donostiara» es «a Donostia»: el final -ra dice adónde. Aquí «ha» es «da», y no «du»: también lo verás en «La regla». |  |
| `t5` | *Han, Anek liburu bat erosi du.* | «Han» es «allí», en Donostia. «Liburu bat» es «un libro», y «erosi du» es «ha comprado». |  |
| `t6` | *Gauean, nik liburua irakurri dut.* | «Gauean» es «por la noche». «Nik» es «yo», e «irakurri dut», «he leído». «Liburua» es «el libro». |  |

## Respaldo

| Qué se dice | Dónde consta |
| :--- | :--- |
| *Hura*: quien no está cerca ni de quien habla ni de quien escucha | *Euskaltzaindiaren Hiztegia*, «hura», acepciones 1 y 2 (consultado el 29-12-2026); base, cap. 06 |
| *Hura* no distingue género; *zu* vale también para «usted» | Base, cap. 06 y 13 |
| *Duzu*, «tienes»; el verbo ya indica la persona | Base, cap. 06 y 08. *Izena* con ese verbo: «Mister Stephenson du izena» (EH, «izen») |
| *Moduz* = *modu* + *-z* de manera | EH, «modu» y su subentrada «zer moduz»; el instrumental de modo, base, cap. 05 |
| Preguntar sin cambiar las palabras | Base, cap. 10 |

Las traducciones «al pie de la letra» («¿cómo tienes el nombre?», «¿de qué modo?») están formadas aquí con esas piezas: que las mire el especialista.
