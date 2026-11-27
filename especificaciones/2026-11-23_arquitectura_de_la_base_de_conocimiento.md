# Arquitectura de la base de conocimiento · 23-11-2026

**Contexto:** Sol propuso organizar la base en tres pilares: separar la fuente de verdad de los datos derivados, guardar cada tipo de contenido con el modelo que le conviene y acceder a todo a través de una interfaz (`GramatikaRepository`). Esta especificación adapta esa propuesta al proyecto: un equipo de una persona y la arquitectura de la v1 que se decidió el 23-11-2026 (Vite, `localStorage` y un servidor local para el modelo).

**Estado:** en cola (tarea 23). No se ha implementado nada.

## Punto de partida (comprobado el 23-11-2026)

| Pilar de la propuesta | Lo que ya existe |
| :--- | :--- |
| Fuente de verdad | `base_conocimiento/`: 21 capítulos en Markdown, 164 reglas en JSON y el diccionario en red, versionados en git y vigilados por tests de trazabilidad. Unos 576 KB en total |
| Datos derivados | `indice.json` (capas, documentos y código de colores) y lo que cada parte del código calcula al cargar |
| Capa de documentos | Las reglas: JSON con campos opcionales (`noCorregir`, `variantes`, `comprobar`…) |
| Capa de grafos | El campo `prerrequisitos` de cada regla, con un test que comprueba que apuntan a reglas que existen y de nivel igual o anterior |
| Interfaz de acceso | **No existe.** Leen la base por su cuenta `src/utils/euskeraPhonetics.ts`, `src/utils/networkDictionary.ts` y la prueba del tutor (`evaluacion/tutor/lib.ts`, `ejecutar.ts`, `preparar.ts`) |

**Dónde falla hoy el principio DRY:** el contenido de las clases está escrito dentro del código. *liburu bat* aparece en unos nueve sitios de la Unidad 1 (`classSession.ts`, `OralGamesView.tsx`, `dictionaryData.ts`).

## Propuesta

### 1. Interfaz de acceso: `GramatikaRepository` (v1)

Una interfaz única en el núcleo, por la que piden la base el tutor, la app y la prueba del tutor. Detrás, en la v1, los archivos actuales. Detrás, después de la v1, lo que se decida en la tarea 4 (por ejemplo, PostgreSQL), sin cambiar a quien la usa.

Métodos que necesita la v1, y solo esos:

| Método | Para qué |
| :--- | :--- |
| `regla(id)` | Una regla completa, con sus citas, `noCorregir` y `variantes` |
| `reglasDeUnidad(unidad)` | Las reglas que enseña una unidad (decisión 4: las que bloquean su entrada en la v1) |
| `reglasCandidatas(frase)` | Las reglas que pueden aplicar a lo que escribe el alumno, para dárselas al tutor |
| `puedeMarcarError(regla)` | Aplica el criterio del índice: una araua, o dos obras de consulta de Euskaltzaindia que lo den por incorrecto sin describir variación (campo `consultadas`, tarea 20) |
| `fuente(clave)` | La ficha de una obra de la bibliografía (tarea 16) |

- **Se deja para más adelante:** `validarConjugacion(verbo, tiempo)` y `buscarEjerciciosPorNivel(nivel)`. Necesitan datos que hoy no existen como tales: las tablas del cap. 09 están en Markdown y los ejercicios, dentro del código (punto 2).
- **Tests:** cada método, con casos de la base real. El test de trazabilidad actual sigue igual.

### 2. Fuente de verdad y datos derivados: sin motor nuevo

- **La fuente de verdad son los archivos en git.** Cada cambio pasa por un commit y por los tests. Es lo «único y autorizado» de la propuesta, sin un servicio aparte.
- **Datos derivados, generados a partir de la base**, no mantenidos a mano:
  - un índice de búsqueda (palabras clave, casos, etiquetas → id de regla), construido al compilar o al cargar;
  - `indice.json`, que debería salir de los archivos y no escribirse a mano.
- **Sin capa de caché.** La base entera cabe en la memoria del navegador. La latencia que importa es la del modelo (75–175 s en el Mac de 2012), no la de leer reglas. Se reconsidera si la base deja de caber o si hay servidor.
- **Después del hito:** sacar los textos de las clases del código a la base, como un tipo de contenido más («textos de clase»), y que la clase, el juego y el diccionario los pidan a la interfaz.

### 3. Tipos de contenido: un formato, varios esquemas

Distinguir tipos de contenido es acertado; usar un motor para cada uno, todavía no. Tres motores (documentos, relacional y grafos) son tres cosas que instalar, sincronizar y mantener, para unos pocos cientos de registros.

**Propuesta:** JSON en git para todo, con un esquema distinto por tipo, validado por tests:

| Tipo | Hoy | Esquema |
| :--- | :--- | :--- |
| Reglas | `reglas/*.json` | El actual, más `consultadas` (tarea 20) y el nivel de respaldo (tarea 16) |
| Fichas de fuentes | Cap. 17 en Markdown | `bibliografia.json` (tarea 16): clave, referencia, enlace, peso y consulta |
| Tablas (declinación, conjugación) | Cap. 09 en Markdown | Datos estructurados con claves exactas (caso, número, persona, tiempo). Es lo que hace posible `validarConjugacion` |
| Textos de clase | Dentro del código | Texto, glosas, ejercicios y reglas que usa cada uno |
| Diccionario | `diccionario_en_red.json` | El actual |
| Prerrequisitos | Campo de cada regla | Sigue igual: el grafo se calcula en la interfaz |

**Cuando haya usuarios (tarea 4):** PostgreSQL cubre los tres modelos de la propuesta original. JSONB para lo flexible, tablas para las declinaciones y conjugaciones, y una tabla de relaciones para el grafo de prerrequisitos. Todo detrás de la misma interfaz.

### 4. Bibliografía y «enlazar, no copiar»

Las obras de consulta (EGLU, la Laburra, EG2021…) son de Euskaltzaindia y no se copian en el proyecto. La base guarda **fichas**: obra, apartado, página, qué dice con nuestras palabras y enlace al original. Las reglas citan las fichas por clave, y `puedeMarcarError` las cuenta. Si Sol quiere consultar los libros enteros (por ejemplo, con NotebookLM), es una herramienta personal fuera del proyecto, que sirve para encontrar las páginas que luego van a las fichas.

## Orden de trabajo propuesto

1. **v1:** `GramatikaRepository` sobre los archivos actuales, con los cinco métodos y sus tests. Que la prueba del tutor la use. Es parte de «conectar el tutor a las reglas», en la ruta de la v1.
2. **v1, con la tarea 16:** `bibliografia.json` a partir del PDF de bibliografía de Sol, y `fuente(clave)`.
3. **Después del hito:** textos de clase fuera del código; tablas del cap. 09 como datos; índice de búsqueda y `indice.json` generados.
4. **Con la tarea 4:** la misma interfaz sobre PostgreSQL, si se decide.

## Decisiones abiertas

- Nombre de la interfaz y de los métodos (castellano, euskera o inglés), que el código siga una sola convención.
- Si el índice de búsqueda se genera al compilar o al cargar la app.
- Qué tablas del cap. 09 pasan primero a datos: las del auxiliar (*izan*, *ukan*) son las que necesita la Unidad 1.
