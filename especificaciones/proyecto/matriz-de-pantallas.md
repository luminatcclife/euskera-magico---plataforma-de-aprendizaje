# Matriz de pantallas · Euskera mágico

**Fecha:** 19-11-2026 · **Estado:** borrador. Se trabaja por orden: Hoy (recibidor, wireframes hechos) → Aula virtual (wireframes hechos) → Deberes (wireframes hechos, estructura de la plataforma actual). Las áreas 3 a 7 están **en pausa**: lo que figura aquí sobre ellas es una propuesta sin decidir.
**Alcance:** las 7 áreas de la plataforma, qué hace cada una y qué funciones integraría. **No se asocia todavía con la base de conocimiento**, que se desarrolla aparte y se conectará después.
**Origen de la estructura:** la definió Sol; no hay rastro escrito previo en la carpeta ni en el Project, así que este documento pasa a ser la referencia.
**Actualizado el 19-11** con «Decisiones 19-11 (recibidor, deberes, visibilidad sin castigo)»; ese documento detalla las decisiones. **Comprobado el 23-11-2026:** no quedan contradicciones con «Decisiones 19-11», que está integrado también en «Aula virtual» y en «Hoy». Las decisiones abiertas de abajo tienen ya fecha en el alcance v2 (§11), y las posteriores viven en `_master_index.md`.

## Orden de trabajo

| Orden | Pantalla | Estado |
| :--- | :--- | :--- |
| 0 | **Hoy** (recibidor; sustituye a «Mis clases») | **Definida y con wireframes** (escritorio y 5 móviles) → «Hoy (pantalla de inicio)» y «Decisiones 19-11» |
| 1 | Aula virtual | **Wireframes hechos** (escritorio y móvil) → «Aula virtual (definición)» y «Decisiones 19-11» |
| 2 | Deberes | **Wireframes hechos** (escritorio y móvil) → «Decisiones 19-11». Programada el 26-12-2026, sin «Añadir deberes» |
| 3–7 | Patio de juegos, Vocabulario, Cuaderno, Sala de fonética, Trucos y reglas | En pausa |

## Cómo leer las etiquetas

- **Existe:** ya está en la app actual. **Ajustar:** existe pero cambiaría. **Nuevo:** no existe.
- **Núcleo:** va en la primera versión de los wireframes. **Después:** se diseña, pero no entra en la primera ronda.

## Principios comunes (valen para todas las áreas)

1. **Un foco por pantalla.** Una acción principal visible; lo demás, a un clic y plegado.
2. **Un solo botón para empezar.** Cada área abre con la siguiente acción lista, sin menús.
3. **El alumno marca el ritmo, no el reloj.** Sin cuentas atrás obligatorias. Los temporizadores son opcionales y de uno en uno.
4. **Visibilidad sin castigo.** Se aprende un idioma porque se quiere: se minimiza la culpa y el castigo (sin vidas, sin rachas que se pierden, sin rankings, sin rojo agresivo), pero **no se pasa por alto lo que no se hizo**. Se dice el hecho con fecha y sin adjetivos («Pendiente · era del 19 oct»), la consecuencia real con calma y se ofrece una decisión al alumno (hacer ahora, mover fecha, dejarlo). El progreso es un conteo que suma y no se reinicia.
5. **Recuperar antes que releer.** Se prioriza preguntar y practicar sobre volver a leer la explicación.
6. **Lenguaje al alumno sobre conducta, no sobre el cerebro.** Se mantiene el criterio de `revision_evidencia.md`.
7. **Guardar con un solo gesto.** Un único botón «Guardar» en toda la plataforma, que decide el destino: palabra al Vocabulario, apunte al Cuaderno, duda a «Dudas».
8. **Todo se puede pausar y retomar** en el mismo punto.
9. *(Desde el 01-01-2027 el recibidor es el dashboard, sin barra de áreas: [Hoy](hoy-pantalla-de-inicio.md) §16.)* **El recibidor reparte.** Hoy es la entrada: desde su barra de áreas se llega a cada ambiente y desde «Empezar clase» al Aula.

## Vista general

| # | Área | Pregunta del alumno | Hoy en la app | Función central |
| :--- | :--- | :--- | :--- | :--- |
| 0 | **Hoy** (recibidor) | «¿Qué hago ahora?» | Mis clases | Orientar, arrancar con un clic y repartir a las demás áreas |
| 1 | Aula virtual | «¿Qué aprendo hoy?» | Clase en vivo (desarrollada) | Sesión guiada con el tutor |
| 2 | Deberes | «¿Qué hago para casa?» | Deberes (lista desplegable y «Añadir deberes») | Hacer y entregar los deberes del tutor; ver su corrección |
| 3 | Patio de juegos | «¿Practicamos un rato?» | Práctica oral (2 juegos) | Práctica breve con recuperación |
| 4 | Vocabulario | «¿Qué palabras tengo y cuáles repaso?» | Repartido en 3 sitios | Léxico propio con repaso espaciado |
| 5 | Cuaderno | «¿Dónde está lo que apunté?» | Cuaderno modular | Apuntes y materiales propios |
| 6 | Sala de fonética | «¿Cómo suena y cómo lo digo?» | Solo piezas sueltas | Oír, imitar y comparar sonidos |
| 7 | Trucos y reglas | «¿Cómo funciona esto?» | Gramática batua (parcial) | Consulta rápida de reglas |

Qué separa a unas áreas de otras: el **Aula** enseña lo nuevo (y en ella el tutor pone ejercicios que se resuelven en la clase); **Deberes** es lo que el tutor manda para casa, con fecha de entrega; **Patio** es práctica libre; **Vocabulario**, **Cuaderno**, **Fonética** y **Trucos** son consulta y práctica a demanda. Cuaderno es lo **mío** (lo que apunté o generó mi sesión); Trucos es referencia **general**.

---

## 0. Hoy (recibidor)

**Para qué:** ser la entrada y el reparto. Orienta («¿qué hago ahora?») y lleva a cada ambiente.

| Función | Estado | Fase | Por qué |
| :--- | :--- | :--- | :--- |
| Barra de áreas: Hoy · Deberes · Vocabulario · Fonética · Reglas · Trucos | Existe | Núcleo | Reparte a los ambientes |
| «Siguiente clase» con tutor a elegir y **Empezar clase** como acción principal | Existe | Núcleo | Un clic para empezar |
| «Seguimos donde lo dejaste» cuando hay clase a medias | Nuevo | Núcleo | Cero decisiones al volver |
| Tarjeta de **Deberes**: tarea de hoy y enlace a «pendientes de antes» | Ajustar | Núcleo | Lleva a la pantalla de Deberes sin saturar |
| «Tengo poco tiempo» (3, 5 o 10 min) | Nuevo | Núcleo | Opción para días de poca energía |
| «Esta semana»: conteo que suma, sin racha que se rompa | Ajustar | Núcleo | Visibilidad sin castigo |
| Mascota (120 px escritorio, 48 px móvil, 240 px primer uso) | Nuevo | Núcleo | Calidez; una por pantalla |
| Estados: clase a medias, primer uso, todo al día | Nuevo | Núcleo | Cada situación con su propia pantalla |

**No incluir:** estadísticas, gráficos, listas largas de pendientes, rachas que se pierden.

## 1. Aula virtual

**Para qué:** una sesión guiada de unos 45 minutos, con el tutor, sobre una unidad. Cuando acaba, el alumno sabe qué ha aprendido y qué le toca después.

**Forma:** una **conversación de burbujas** con **una sola activa**. Las fases (Inicio, Texto, La regla, Tarea, Retroalimentación, Cierre) son la estructura de la clase, **no botones**: arriba solo hay una línea de avance sin botones («La regla · 3 de 6»).

| Función | Estado | Fase | Por qué |
| :--- | :--- | :--- | :--- |
| Objetivo «Puedo…», línea de avance, pausa y «Salir y guardar» | Existe | Núcleo | Orientación sin cuenta atrás |
| Conversación de burbujas con una activa | Nuevo | Núcleo | Evita el muro de texto y el scroll |
| **Inicio de clase con la corrección del deber anterior:** fallo, porqué, forma habitual, **lección a repasar**; después, si hay patrón, una observación colaborativa y práctica opcional | Nuevo | Núcleo | La corrección de los deberes se cuenta aquí, no se queda en una nota |
| **Una sola mención** de los deberes pendientes al empezar («¿los vemos hoy, los muevo o los dejamos?») | Nuevo | Núcleo | Visibilidad sin castigo |
| «No lo entiendo» **por mensaje**, con niveles: más simple, ejemplo, en castellano, desglose | Ajustar | Núcleo | Fusiona «Desglósame» y la ayuda graduada actual |
| Respuestas rápidas y modelos para «copiar y cambiar una palabra» | Nuevo | Núcleo | La caja vacía en un idioma que no hablas bloquea |
| Herramientas laterales: **Consultar, Frase, Voz, Mis cosas y Cuaderno** | Ajustar | Núcleo | Agrupan las nueve herramientas actuales; Cuaderno se añade (función por definir) |
| Corrección ligera en la conversación y 3–5 ajustes al final de la clase | Nuevo | Núcleo | Se corrige sin interrumpir; solo con regla verificada |
| Traducción y subtítulos a demanda, nunca por defecto | Existe | Núcleo | Apoyo sin dependencia |
| Guardar unificado en cada mensaje; duda para luego | Existe | Núcleo | Un gesto, destino automático |
| Pausa que congela todo y permite retomar | Existe | Núcleo | Accesibilidad |
| Saltar lo que ya sé, con mini-chequeo de 2 aciertos | Nuevo | Después | Evita repetir lo dominado sin saltarse lo que no se domina |
| Resumen de clase generado desde eventos (palabras guardadas, correcciones, objetivos) | Nuevo | Después | No resume el chat con el modelo; evita inventos |
| Color de Biok y subrayado de roles | Nuevo | Núcleo | Ver «Código de colores (prototipo)»; el color nunca es la única señal |

**No incluir:** varios cronómetros, varios paneles abiertos a la vez, puntuaciones durante la conversación libre, notificaciones ajenas a la clase, píldoras de fase como botones.

## 2. Deberes

**Para qué:** hacer y entregar lo que el tutor manda para casa, con fecha de entrega, y ver su corrección. **Se mantiene la estructura de la plataforma actual** (más ágil): lista desplegable y «Añadir deberes».

| Función | Estado | Fase | Por qué |
| :--- | :--- | :--- | :--- |
| **Lista de deberes desplegables**, con la tarea de hoy arriba, luego pendientes y luego corregidos | Ajustar | Núcleo | Una pantalla para todo |
| **«Añadir deberes»** a un lado: título, de quién, entrega, minutos (opcional), enunciado pegado | Existe | Núcleo | Ya funciona |
| **Deber desplegado:** enunciado y respuesta en la misma pantalla; guardado automático; **Entregar** ahí mismo | Existe | Núcleo | Cero saltos |
| **Responder en pantalla tipo formulario:** un campo por paso del enunciado (texto, campos a/b/c, casilla «ya lo he hecho»); se puede alternar con «Texto libre» y ver el enunciado original | Nuevo | Núcleo | Menos esfuerzo que un único cuadro grande |
| El formulario se genera **solo si el enunciado viene estructurado**; si no se puede dividir con seguridad, un único cuadro de texto | Nuevo | Núcleo | Evita pasos mal partidos |
| **Corrección automática por el tutor** tras entregar; se **cuenta al empezar la clase siguiente** (fallo, porqué, forma habitual, lección a repasar, observación de patrón) | Nuevo | Núcleo | Corrección sin esperar y sin estar en clase |
| **Deber corregido desplegable:** tu respuesta, ajustes uno a uno y observación del tutor | Nuevo | Núcleo | Se puede repasar cuando se quiera |
| Estados sin castigo: «Se entrega hoy», «Pendiente · era del [fecha]», «Corregida» | Ajustar | Núcleo | Visibilidad sin castigo |
| Salidas por deber atrasado: **Hacer ahora · Mover fecha · Dejarlo** (archivado; el tutor lo sabe) | Nuevo | Núcleo | El alumno decide |
| Frase con la consecuencia real sobre los pendientes («sin entregar no se pueden corregir…») | Nuevo | Núcleo | Honestidad sin amenaza |
| Si hay varios atrasos, el tutor propone **tareas más cortas**, **preguntando antes** | Nuevo | Después | Adaptar el ritmo con permiso |
| Historial de entregas y versiones | Nuevo | Después | Ver el propio progreso |
| Tareas que nacen de los errores de la clase | Nuevo | Después | Práctica donde hace falta |
| Reto opcional de síntesis al terminar | Nuevo | Después | Profundidad para quien la pide |

**No incluir:** nota numérica pública, rachas, «fuera de plazo» en rojo, listas de ejercicios de golpe sin guardado.
**Pendiente:** versión móvil; colocar «Mover fecha» y «Dejarlo» dentro del deber desplegado.

## 3. Patio de juegos (prácticas) *(en pausa)*

**Para qué:** practicar un rato, con ganas y sin presión. Son sesiones cortas de recuperación activa, no de repasar apuntes.

| Función | Estado | Fase | Por qué |
| :--- | :--- | :--- | :--- |
| Tarjeta «Practicar ahora»: 5–10 ítems mezclados de lo ya visto | Nuevo | Núcleo | Un clic; mezclar temas mejora la retención |
| Juegos actuales: desafío vigesimal y puzle del ergativo | Existe | Núcleo | Base ya hecha |
| Formatos nuevos: elegir, completar hueco, ordenar frase, oír y elegir, emparejar | Nuevo | Núcleo | Cambiar de formato mantiene el interés |
| Sin tiempo por defecto; temporizador opcional | Ajustar | Núcleo | La presión de tiempo perjudica a principiantes |
| Dificultad que se ajusta por aciertos, no por perfil | Nuevo | Núcleo | Adaptación por desempeño |
| Resumen final: qué dominas y qué repasar, sin puntos | Nuevo | Núcleo | Informativo, no recompensa externa |
| «Mis fallos de hoy» para reintentar | Nuevo | Núcleo | Vuelve a lo que cuesta |
| Resultados que alimentan los objetivos «Puedo…» y el repaso | Existe | Núcleo | Ya hay evidencia por primer intento |
| Reto de síntesis (deducir una frase con reglas combinadas) | Nuevo | Después | Reto para quien quiere más |
| Modo «sin conexión» de juegos cortos | Nuevo | Después | Uso en el móvil sin red |

**No incluir:** vidas, rachas que se pierden, ranking, «Intensivo» a base de menos tiempo (mejor más variedad o dificultad).
**Límite con Fonética:** aquí van vocabulario, gramática y números. Los juegos de discriminar sonidos viven en la Sala de fonética.

## 4. Vocabulario *(en pausa)*

**Para qué:** que el alumno tenga su léxico en un solo sitio y lo repase sin pensar cuándo.

| Función | Estado | Fase | Por qué |
| :--- | :--- | :--- | :--- |
| Glosario personal con etiquetas y búsqueda | Existe | Núcleo | Ya hecho |
| Botón «Repasar hoy (N)»: una acción principal | Ajustar | Núcleo | Repaso espaciado sin decidir nada |
| Ficha de palabra: euskera, castellano, audio, ejemplo, mi grabación, etiqueta | Ajustar | Núcleo | Siempre con frase de ejemplo, no palabras sueltas |
| Guardar desde cualquier pantalla con el botón unificado | Nuevo | Núcleo | Entrada sin fricción |
| Modos de repaso: euskera→castellano, castellano→euskera escribiendo, oír→escribir | Ajustar | Núcleo | Variedad en la recuperación |
| Diccionario y búsqueda (se traslada aquí desde «Gramática») | Ajustar | Núcleo | Un solo sitio para palabras |
| Estado de cada palabra: nueva, en aprendizaje, dominada; marcar «ya la sé» | Nuevo | Núcleo | Control sin repetir lo dominado |
| Vista por unidad o tema | Nuevo | Después | Contexto |
| Familias de palabras y raíces | Nuevo | Después | Interés analítico sin saturar |
| Imprimir ficha A4 | Existe | Después | Ya hecho |

**No incluir:** listas largas de palabras sin contexto, contadores de «palabras aprendidas» como meta.

## 5. Cuaderno *(en pausa)*

**Para qué:** lo mío. Apuntes, dudas, correcciones y materiales personales, ordenados por clase y fáciles de encontrar. **Ya tiene un botón en las herramientas del Aula** (función por definir).

| Función | Estado | Fase | Por qué |
| :--- | :--- | :--- | :--- |
| Apuntes por clase, con guardado automático | Existe | Núcleo | Ya hecho |
| Ordenar **por clase y fecha**, con filtros por etiqueta, en lugar de cuadernos aislados | Ajustar | Núcleo | La propia app ya reconoce que cinco cuadernos separados marean |
| Bandeja de «Dudas»: pendientes y resueltas | Ajustar | Núcleo | Recoge lo que se aparca en clase |
| «Mis correcciones» acumuladas | Ajustar | Núcleo | Para repasar los errores propios |
| Búsqueda en todo el cuaderno | Nuevo | Núcleo | Encontrar sin recordar dónde |
| Fichas A4 imprimibles y diario de clase | Existe | Núcleo | Bajo consumo de tinta |
| Resumen de la unidad generado desde mis eventos | Nuevo | Después | Sin inventar contenido |
| Exportar a PDF | Existe | Después | Ya hecho |

**No incluir:** duplicar el glosario (vive en Vocabulario) ni las reglas (viven en Trucos).

## 6. Sala de fonética *(en pausa)*

**Para qué:** oír, imitar y comparar sonidos del euskera, en sesiones cortas, sin exponerse.

| Función | Estado | Fase | Por qué |
| :--- | :--- | :--- | :--- |
| Sonidos difíciles agrupados (sibilantes, africadas, vocales, j, r/rr) | Nuevo | Núcleo | Un sonido, un foco |
| Por sonido: audio modelo, cómo se hace (breve) y «¿por qué?» plegado | Nuevo | Núcleo | Profundidad a demanda |
| Pares mínimos para discriminar: oír y elegir | Nuevo | Núcleo | Entrenar el oído antes de producir |
| Grabar y comparar escuchando (A/B), **sin puntuación automática** | Ajustar | Núcleo | Evita falsos negativos mientras no haya evaluador calibrado |
| Lectura guiada: pegar una frase, oírla y ver cómo se lee | Existe | Núcleo | Ya hay guía de lectura |
| Voz que lea en euskera, no con voz castellana | Ajustar | Núcleo | La app actual lee euskera con voz castellana si el navegador no tiene voz vasca |
| «Mis sonidos difíciles» según lo que falla en clase y juegos | Nuevo | Después | Práctica donde hace falta |
| Varias voces nativas para el mismo sonido | Nuevo | Después | La variedad de hablantes ayuda a percibir |
| Evaluador por sonidos (GOP), con umbral de confianza y lenguaje neutro | Nuevo | Después | Solo cuando esté calibrado |
| Alternativa a «mantener pulsado»: tocar para empezar y parar | Nuevo | Núcleo | Accesibilidad motora |
| Borrar mis grabaciones | Nuevo | Núcleo | Privacidad |

**No incluir:** porcentajes de precisión sin calibrar, semáforo por letra en la primera versión, pronunciación «figurada» que desvirtúe sonidos.

## 7. Trucos y reglas *(en pausa)*

**Para qué:** consultar rápido cómo funciona algo, sin leer un capítulo.

| Función | Estado | Fase | Por qué |
| :--- | :--- | :--- | :--- |
| Buscador y menú por preguntas («¿cuándo pongo -k?») | Nuevo | Núcleo | Se busca por duda, no por tema de gramática |
| Ficha de una pantalla: regla en 1–2 líneas, ejemplo, error típico, truco, «¿por qué?» plegado | Ajustar | Núcleo | Divulgación progresiva |
| Tablas de consulta: casos, auxiliares, números | Existe | Núcleo | Descargan la memoria de trabajo |
| Comprobador de frases (inspector de ergativo) | Existe | Núcleo | Ya hecho |
| «Practicar esta regla»: salto directo al Patio | Nuevo | Núcleo | Cierra el ciclo consulta → práctica |
| «Lo que ya has visto» frente a «Adelantarme» | Nuevo | Núcleo | El alumno decide hasta dónde llegar |
| Constructor de frases por piezas | Nuevo | Después | Experimentar con la estructura |
| Reglas favoritas y «mis reglas con más fallos» | Nuevo | Después | Personalización por desempeño |

**No incluir:** todas las tablas a la vez, muros de texto, explicaciones largas por defecto.

---

## Cómo se conectan las áreas

```
Hoy (recibidor) ──► Aula ──► (corrección del deber al inicio de la clase siguiente)
 │                    ▲
 ├──► Deberes ────────┘   (entrega → el tutor corrige solo)
 ├──► Vocabulario · Fonética · Reglas · Trucos
 └──► «Tengo poco tiempo» (3, 5 o 10 min)

Aula ──► Patio ──► Vocabulario (repaso)
 │         ▲             │
 │         └─ errores ───┘
 └──► Cuaderno ◄──── Guardar ──► Dudas
Trucos y reglas ◄── «¿por qué?» ──► Patio («practicar esta regla»)
Fonética ◄── «mis sonidos difíciles»
```

## Qué va en móvil y qué en escritorio (propuesta)

- **Móvil:** Hoy (5 estados con wireframes), repaso de Vocabulario, Patio, grabar en la Sala de fonética, hacer un deber corto. Sesiones de pocos minutos.
- **Escritorio:** Aula, Deberes (lista y formulario), Cuaderno, Trucos y reglas. Sesiones largas y con consulta.
- Es una propuesta de uso, no una adaptación por perfil: nadie debería quedar bloqueado en un dispositivo.

## Decisiones

**Tomadas (18-11-2026):**
1. **Pantalla de entrada:** «Mis clases» pasa a ser **Hoy**. Ritmo libre con sugerencia, «Tengo poco tiempo» opcional, objetivos «Puedo…» como único indicador de avance. Detalle en «Hoy (pantalla de inicio)».

**Tomadas (19-11-2026)** *(detalle en «Decisiones 19-11»)*:
2. **Hoy es el recibidor** con barra de áreas; Deberes tiene pantalla propia.
3. **Aula:** sin píldoras de fase; herramienta **Cuaderno**; el tutor cuenta al inicio de clase la corrección del deber anterior.
4. **Deberes:** se conserva la estructura de la plataforma actual; añade responder **en pantalla tipo formulario** (solo con enunciado estructurado) y corrección automática contada al inicio de la clase siguiente.
5. **Criterio «visibilidad sin castigo»** en lugar de «sin culpa» a secas (principio común nº 4).

**Abiertas (afectan a áreas en pausa, salvo la 4):**
6. **Diccionario:** hoy vive en «Gramática batua». Propuesta: moverlo a Vocabulario.
7. **Límite entre Patio y Fonética:** propuesta arriba (sonidos en Fonética, el resto en Patio).
8. **Derechos del código de colores Biok:** fuera de alcance mientras sea un prototipo personal.
9. **Perfil del alumno:** hoy hay tres perfiles fijos. La revisión de evidencia recomienda pocos ajustes por dimensión en vez de tipos. En el Aula ya está decidido por dimensión; falta aplicarlo a Ajustes de Hoy.
10. **Función de Cuaderno** y qué hace la mascota en Hoy.

## Qué queda fuera de este documento

- Asociación con la base de conocimiento (a propósito).
- Diseño visual, que sigue esperando a los wireframes.
- Contenidos B1–C2 y la revisión de un especialista.
