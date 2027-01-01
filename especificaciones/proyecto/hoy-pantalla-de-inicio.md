# Hoy · pantalla de inicio de Euskera mágico

**Fecha:** 18-11-2026 · **Estado:** wireframes validados por Sol el 24-12-2026 ([lienzo](https://claude.ai/artifact/HH12ahCyH4svcYwM2w4aQB), página «24-12 · Hoy corregido») y pantalla programada (`src/components/TodayView.tsx`; la lógica, en `src/utils/today.ts`).
**Sustituye a:** «Mis clases» (el panel actual). Se parte de cero; la app actual solo sirve de referencia.
**Decisiones de Sol (18-11-2026):** ritmo libre con sugerencia · «Tengo poco tiempo» como control opcional · progreso en una vista aparte · objetivos «Puedo…» como único indicador de avance · **la mascota aparece en Hoy** (más adelante tendrá otras funciones).

> **Integrado el 23-11-2026** con «Decisiones 19-11»: Hoy es el recibidor, con barra de áreas; «Empezar clase» con tutor a elegir; tarjeta de Deberes; «Esta semana» como conteo que suma; «visibilidad sin castigo» en lugar de «sin culpa». Los móviles 2, 3 y 4 se rehicieron el 19-11 y se corrigieron el 24-12. Las decisiones posteriores viven en `_master_index.md`.

> **Diseño nuevo, 01-01-2027** («C2 · Más viva», del lienzo [Prueba de estilos](https://claude.ai/artifact/4etmLK32V6qeive5FWT6CC)). Donde este documento diga otra cosa, vale §16.

## 1. Para qué sirve

Decir qué toca ahora y dejar empezar con un clic. Hoy no enseña, no consulta y no mide: **orienta y arranca**.

**Pregunta que responde el alumno al abrirla:** «¿Qué hago ahora?». Debe poder contestarla en menos de dos segundos, sin leer párrafos.

## 2. Principios

1. **Una sola acción principal** visible. El resto, en segundo plano y a un nivel de interacción.
2. **Sin scroll:** todo cabe en la pantalla, en móvil y en escritorio.
3. **Visibilidad sin castigo** (19-11): ningún mensaje culpa, compara ni habla de rachas perdidas. Lo no hecho se dice con fecha y sin adjetivos («Pendiente · era del 19 oct»), en color neutro y con texto.
4. **Sin reloj:** no hay cuentas atrás ni temporizadores. Los tiempos que se muestran son estimaciones.
5. **Ritmo libre.** No hay agenda por días de la semana; la plataforma sugiere, no impone.
6. **Un solo control opcional** («Tengo poco tiempo»). Si el alumno no lo toca, no tiene que decidir nada.
7. **La mascota acompaña, no compite:** no tapa la tarjeta principal ni añade una segunda acción (ver §3).
8. **Hoy es el recibidor** (19-11): reparte a los demás ambientes con una barra de áreas, y «Empezar clase» lleva al Aula.

## 3. Contenido de la pantalla

| Zona | Qué muestra | Comportamiento |
| :--- | :--- | :--- |
| **Barra de áreas** (19-11) | Hoy · Deberes · Vocabulario · Fonética · Reglas · Trucos | Arriba; lleva a cada ambiente |
| Saludo y mascota | «Kaixo» y el nombre, si lo hay, con la **mascota** al lado. Acceso a Ajustes | Una línea; sin métricas |
| **Tarjeta principal** | La acción recomendada: «Siguiente clase» con el tutor a elegir (Basajaun, Markel…), o dónde se quedó, y duración estimada | Botón **Empezar clase** (o **Continuar**); es el foco de la pantalla |
| Enlace «Tengo poco tiempo» | Cambia la tarjeta por un camino corto (ver §5) | Opcional; no se recuerda para la próxima vez |
| **Tarjeta de Deberes** (19-11) | La tarea de hoy y un enlace a «pendientes de antes» | «Ver todos los deberes» abre la pantalla de Deberes |
| **Esta semana** (19-11) | Conteo que suma y no se reinicia («0 de 7 días · este mes 0»); los días sin clase son círculos vacíos | Sin rachas que vuelvan a cero |
| Lista secundaria | Repaso de hoy · Objetivos de la unidad | Dos líneas, cada una con su número y un acceso directo |
| Pie | La siguiente sugerencia, en una línea | Informativo; no obliga |

### La mascota en Hoy

Según el sistema «Euskera mágico — Plataforma»:

| Dónde | Tamaño | Notas |
| :--- | :--- | :--- |
| Móvil | 48 px, junto al saludo | Avatar; no ocupa espacio de la tarjeta |
| Escritorio | 120 px, a la izquierda del saludo | |
| Primer uso (bienvenida) | 240 px, sobre la tarjeta de primera clase | Única pantalla donde es grande |

- **Máximo una por pantalla** y nunca encima de la tarjeta principal ni de sus botones.
- **No se pone triste ni decepcionada** ante nada; en Hoy no hay errores que marcar.
- **No explica reglas:** eso lo hace la profesora (el tutor), en el Aula. La mascota anima.
- **No habla en Hoy** (24-12-2026): sin burbuja de texto, para no sumar lectura.
- **Más adelante** tendrá otras funciones (por decidir al definir cada área).
- Hasta que existan las poses de uso (saluda, piensa, celebra, descansa), Hoy usa la imagen base del sistema de diseño.

### Boceto

```
┌──────────────────────────────────────────┐
│ Hoy · Deberes · Vocabulario · Fonética · │
│ Reglas · Trucos                          │
│  ◯ Kaixo, Sol                 ⚙ Ajustes  │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │  Siguiente clase · Unidad 1        │  │
│  │  Tutor: Basajaun ▾ · unos 45 min   │  │
│  │        [  Empezar clase  ]         │  │
│  └────────────────────────────────────┘  │
│   Tengo poco tiempo →                    │
│                                          │
│  Deberes · tarea de hoy               →  │
│    Pendiente · era del 19 oct            │
│  Esta semana · ●●○○○○○ · este mes 2      │
│  Repaso de hoy · 8 palabras · ~3 min  →  │
│  Unidad 1: 1 de 4 objetivos logrados  →  │
└──────────────────────────────────────────┘
```

(Boceto actualizado el 23-11-2026 con «Decisiones 19-11»; el wireframe de escritorio es la referencia.)

(◯ = mascota, 48 px en móvil).

## 4. Qué propone la tarjeta principal

Se evalúa en este orden y se muestra **solo la primera** que se cumpla:

| # | Situación | Tarjeta | Botón |
| :--- | :--- | :--- | :--- |
| 1 | Hay una clase a medias | «Seguimos donde lo dejaste» + fase y minutos aproximados | Continuar |
| 2 | No hay clase a medias y toca la siguiente de la unidad | «Siguiente clase» + título, tutor a elegir y duración estimada | Empezar clase |
| 3 | Ya se ha hecho clase hoy y hay repaso pendiente | «Repaso de hoy» + número de palabras y minutos | Repasar |
| 4 | Ya se ha hecho clase y no hay repaso, pero hay deberes | «Deberes» + la siguiente cápsula | Hacer los deberes; si están a medias, Seguir con los deberes (26-12) |
| 5 | Todo al día | «Todo al día por hoy» + una práctica libre opcional | Practicar un rato |

**Ritmo libre con sugerencia:** la «siguiente clase» es el siguiente paso de la unidad, no la del día de la semana. Si el alumno no viene en una semana, no se acumula nada.

**Primer uso (sin datos):** una sola tarjeta: «Primera clase» con el botón Empezar clase, y la mascota grande como bienvenida. La lista secundaria y los objetivos no se muestran hasta que haya algo que mostrar.

## 5. «Tengo poco tiempo» (opcional)

Un enlace bajo la tarjeta. Al tocarlo, la tarjeta ofrece tres opciones y propone el camino.

**Duraciones y caminos** (validados el 24-12-2026):

| Tiempo | Camino | Si no hay |
| :--- | :--- | :--- |
| 3 min | Repaso de hoy, o una parte si lleva más | Práctica corta: los números |
| 5 min | Los deberes pendientes (la tarea entera, hasta que estén divididos en pasos) | Práctica corta: ¿con -k o sin -k? |
| 10 min | Una parte de la clase | — |

- La elección **vale solo para esa visita**; no se recuerda ni se convierte en ajuste.
- Si el alumno no toca el enlace, la pantalla funciona igual.
- Las «prácticas cortas» usan lo que exista en cada momento en el Patio de juegos, sin depender de cómo se rediseñe.
- El enlace solo aparece cuando la tarjeta propone una clase; en «Todo al día» no hay nada que acortar (24-12-2026).

## 6. Lista secundaria

| Línea | Qué muestra | Al tocar |
| :--- | :--- | :--- |
| Repaso de hoy | Número de palabras y minutos aproximados | Abre el repaso |
| Deberes | Ya no va en la lista: tiene tarjeta propia, con la tarea de hoy y los «pendientes de antes» (19-11) | Abre la pantalla de Deberes |
| Objetivos de la unidad | «N de 4 objetivos logrados» | Abre la vista de progreso en la sección de objetivos |

- Una línea se oculta si su número es cero. No se muestra «0 pendientes».
- Los números son informativos, no urgentes: sin rojos ni insignias de aviso.
- Los pendientes se dicen con fecha y sin adjetivos: «Pendiente · era del 19 oct». Nunca «fuera de plazo».

## 7. Objetivos «Puedo…»

Se mantiene el sistema actual como **único indicador de avance** visible en Hoy:

- Cuatro objetivos en la unidad 1, cada uno con estado: sin empezar, en práctica o logrado.
- Se considera logrado al acertar en dos días distintos, con el último intento correcto.
- La evidencia sale del primer intento en clases, juegos, repaso y tareas.
- La autovaloración del alumno («Lo consigo», «Casi», «Todavía no») vive en la vista de progreso, no en Hoy.

## 8. Progreso (vista aparte)

Accesible con un enlace discreto, no es la octava área ni una pestaña.

| Contenido | Estado por defecto |
| :--- | :--- |
| Objetivos de la unidad, con su estado y la autovaloración | Visible |
| Clases completadas y palabras guardadas | Visible, sin metas |
| Gráfico semanal | Oculto; se activa en Ajustes |
| Medallas e insignias | Ocultas; se activan en Ajustes |

## 9. Ajustes

Accesibles desde el icono de Hoy. Nada de esto aparece en la pantalla principal.

- Nombre del alumno.
- Perfil de aprendizaje: **pendiente** (decisión 9 de la Matriz y 6 del alcance v2, 13-12-2026: hoy hay tres perfiles fijos; falta decidir si se pasa a ajustes por dimensión; para el Aula ya se decidió ajustes por dimensión).
- Tiempo: avisos de tiempo activados o no.
- Sonido y voz.
- Recompensas visibles: gráfico semanal y medallas (desactivadas por defecto).

## 10. Lo que ya no está en Hoy

| Elemento actual | Destino |
| :--- | :--- |
| Agenda semanal de seis días | Sustituida por la sugerencia; se elimina |
| Temporizador maestro de 45 minutos en el panel | Se elimina. El tiempo es una estimación, no un reloj |
| Gráfico semanal | Vista de progreso, oculto por defecto |
| Medallas por hitos y barra de impulso | Vista de progreso, ocultas por defecto |
| Aviso tras 48 horas sin sesión | Se elimina; lo sustituye «Seguimos donde lo dejaste» |
| Registro de ánimo como señal de adaptación | Fuera de Hoy; en el Aula solo hay una pregunta opcional de esfuerzo al cierre |
| Nombre y selector de perfil en la cabecera | Ajustes |
| Calibración visible del modo de velocidad | Se elimina de Hoy |

## 11. Lo que Hoy necesita de las demás áreas

Hoy no depende del diseño interno de cada área, solo de que cada una responda a una pregunta sencilla:

| Área | Qué debe poder decirle a Hoy |
| :--- | :--- |
| Aula | ¿Hay clase a medias? ¿En qué fase y cuántos minutos aproximados quedan? ¿Cuál es la siguiente clase y cuánto dura? ¿Se hizo clase hoy? |
| Vocabulario | ¿Cuántas palabras tocan hoy y cuánto tiempo llevan? |
| Deberes | ¿Cuál es la tarea de hoy? ¿Cuántos pendientes de antes hay, y de qué fecha? |
| Patio de juegos | Una práctica corta lista para lanzar |
| Objetivos | Estado de cada objetivo de la unidad |

## 12. Criterios de aceptación

Hoy pasa si:

1. En menos de dos segundos se entiende cuál es la acción principal.
2. Solo hay un botón principal visible.
3. Todo cabe sin hacer scroll en móvil y en escritorio.
4. Ningún mensaje culpa, urge o compara.
5. El color se usa para algo con significado y nunca es la única señal.
6. Si el alumno vuelve tras una interrupción, ve en una línea dónde se quedó y puede reanudar con un clic.
7. Funciona igual sin tocar «Tengo poco tiempo».
8. La mascota está presente pero no tapa la tarjeta ni compite con el botón principal.
9. La barra de áreas lleva a cada ambiente, y «Empezar clase», al Aula (19-11).
10. «Esta semana» es un conteo que suma: no hay rachas que vuelvan a cero (19-11).

## 13. Casos límite

| Caso | Qué pasa |
| :--- | :--- |
| Sin datos (primer uso) | Solo la tarjeta de primera clase, con la mascota grande |
| Clase a medias de hace varios días | «Seguimos donde lo dejaste», sin mencionar el tiempo transcurrido |
| Nada pendiente y clase hecha | «Todo al día por hoy» + práctica libre opcional |
| Unidad terminada | Tarjeta de cierre con la siguiente unidad o un repaso general |
| Sin conexión | Funciona con lo que esté guardado; el tutor avisa cuando lo necesite |

## 14. Cómo está programada (24-12-2026)

Lo que la app todavía no permite cumplir del todo, y qué hace mientras tanto:

- **Una sola clase escrita.** Desde la segunda vez, la tarjeta dice «Repetir la clase», no «Siguiente clase».
- **Día con clase:** cuenta el día en que se contesta o escribe algo en el Aula, aunque la clase quede a medias. El registro empieza ahora: las clases anteriores no tenían fecha exacta y no se inventan.
- **Tutor a elegir:** la elección se guarda y se ve en el Aula, pero Basajaun y Markel aún dan la misma clase.
- **Deberes sin fecha de entrega:** la fila dice cuántos hay, no «de hoy» ni «era del…».
- **Barra de áreas:** Vocabulario abre el Cuaderno, donde está el glosario; Reglas, las herramientas de gramática. Fonética y Trucos dicen que no están hechas y llevan a la práctica oral y a las reglas.
- **Ajustes:** nombre, perfil de aprendizaje, gráfico semanal y medallas. Los avisos de tiempo y el sonido no están, porque la app no tiene nada que activar con ellos.
- **Minutos restantes:** suma fija de las partes que quedan, no según el ritmo del alumno.
- **Pantallas muy bajas** (unos 600 px de alto o menos): la fila de la semana puede quedar por debajo; el botón principal se ve siempre.

## 15. Pendiente

- Minutos estimados según el ritmo del alumno.
- Perfil de aprendizaje en Ajustes (decisión 9 de la Matriz y 6 del alcance v2, 13-12-2026).
- Poses de la mascota para Hoy.
- Pantallas propias de Vocabulario, Fonética, Reglas y Trucos.

## 16. Dashboard, Estudiar y aula por separado (01-01-2027)

Sustituye a lo anterior donde no coincida: la barra de áreas, «Hoy» como nombre de la pantalla y la fila «Esta semana». Palabras de Sol: «que el dashboard sea la pantalla de entrada» y «que aula virtual sea solo para la clase y que luego para todo lo demas estudiar repasar consultar etc sea desde el dashboard». Wireframes aprobados el mismo día.

| Pantalla | Qué tiene |
| :--- | :--- |
| Dashboard (entrada) | Kimu, saludo según la hora, lo que ya se consigue («Ya puedo»), objetivos logrados y lo que toca, con «Aula virtual» siempre a mano. Debajo, seis accesos: Estudiar, Deberes, Vocabulario, Reglas, Fonética y Trucos. Estas dos salen «En preparación» |
| Estudiar | La teoría y las palabras de cada clase terminada, de `lesson.theory` y `lesson.vocabulary`, y el repaso de hoy |
| Entrada del aula | La clase que toca, con quién, y «Elegir otra clase» |
| Aula | Solo la clase. Sin barra de áreas: se sale con «Salir y guardar» |

- **Una acción principal.** Con la clase de hoy hecha, lo principal pasa a ser el repaso o los deberes, y «Aula virtual» queda como botón secundario.
- **Volver:** todas las pantallas menos el aula llevan «← Inicio» en la cabecera.
- **La lista de clases** sale de Progreso y pasa a la entrada del aula.
- **Fuera, confirmado por Sol:** los días de la semana, los minutos del día y las medallas. Los días con clase se siguen guardando, porque deciden qué propone el dashboard.
- **Colores:** los del sistema «Plataforma», también en el aula. Los de la gramática, en [código de colores](codigo-de-colores-prototipo.md) §7.
- **Sin desplazamiento:** el dashboard cabe entero en 1440 × 900, 1280 × 720, 390 × 844 y 390 × 664. En 360 × 640 sobran unos 30 px, y con la clase de hoy hecha, unos 20 en 390 × 844; el botón principal se ve siempre.
