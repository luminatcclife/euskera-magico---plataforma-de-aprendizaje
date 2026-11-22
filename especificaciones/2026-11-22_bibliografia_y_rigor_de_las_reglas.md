# Bibliografía y rigor de las reglas · 22-11-2026

**Contexto:** la usuaria ha hecho un estudio de la gramática del euskera y ha reunido una base bibliográfica para fundamentar las reglas. Esta propuesta explica cómo meterla en el proyecto para que cada regla tenga, a partir de ahora, una fuente concreta y comprobable.

**Estado:** en cola (tarea 16). No se ha implementado nada.

**Sin comprobar todavía:** el formato y el contenido de la base bibliográfica de la usuaria (Zotero, Excel, Word o PDF). La propuesta se ajustará cuando se vea.

## Punto de partida (contado el 22-11-2026)

- **Cap. 17** ([bibliografía](../base_conocimiento/17_bibliografia.md)): unas 30 fuentes con clave ([EG2021], [EGLU], [EBE], [EH], [OEH], [HO2003]…). Hay una columna que dice si cada fuente se consultó, si solo se comprobó que existe o si se cita «de memoria».
- **Reglas** (`base_conocimiento/reglas/`, 163 en 12 dominios):
  - La norma se cita en un campo de texto libre (`fuentes[].norma`), y solo lo tienen 30 reglas.
  - Estado: 23 verificadas y 140 pendientes de especialista.
  - Claves que aparecen en ese campo: Arauak (14), EBAZ (9), EGLU (7) y EBE (5).
- **Lo que ya vigila un test** (`src/utils/knowledgeRules.test.ts`): que cada regla salga de un capítulo de la base y que sus ejemplos aparezcan en él.
- **Lo que no vigila:** que la fuente citada exista y diga lo que afirma la regla.

## Propuesta

### 1. La bibliografía como datos

Un archivo `base_conocimiento/bibliografia.json` con la base de la usuaria. Cada fuente tiene:

- **Clave:** las mismas que el cap. 17; las fuentes nuevas, con el mismo estilo.
- **Referencia completa y enlace**, si existe.
- **Peso:** norma, descriptiva o didáctica (punto 2).
- **Consulta:** directa, solo existencia comprobada o «de memoria».
- **Acceso y licencia:** en línea y libre, PDF de Euskaltzaindia, libro…

El cap. 17 sigue siendo la versión legible. Un test comprueba que el capítulo y el archivo coinciden.

### 2. El peso de cada fuente

| Peso | Para qué sirve | Ejemplos |
| :--- | :--- | :--- |
| Norma | Decide qué es correcto | Arauak, EBE, EH, EG2021/EGLU, EBAZ (norma 87) |
| Descriptiva | Explica cómo funciona | HO2003, deRijk2008, EGEO, SEG |
| Didáctica | Ayuda a enseñarlo | Zubiri1995, King1994, Ikasbil |

Si dos fuentes no coinciden, manda la norma, y la discrepancia queda anotada en la regla. Ejemplo: *ari du* / *ari da* con el tiempo atmosférico (tarea 15).

### 3. Citas con su ubicación en cada regla

El texto libre de `fuentes[].norma` se sustituye por citas estructuradas. Por ejemplo:

```json
"citas": [
  {
    "clave": "EGLU",
    "ubicacion": "II, §15.1.1, p. 437",
    "consultado": "2026-11-21",
    "dice": "El sujeto de ari izan va en absolutivo; a veces se usa edun (elurra urtzen ari du)."
  }
]
```

- **`dice`:** un resumen breve con nuestras palabras. No se copian párrafos: se enlaza, no se copia.
- **Se conservan `documento` y `seccion`**, que apuntan al capítulo de la base: la regla sigue saliendo de la base, y la cita respalda al capítulo.

### 4. Un test que vigile el rigor

Se amplía `knowledgeRules.test.ts`, o se añade un test nuevo, para que compruebe tres cosas:

- Toda clave citada existe en `bibliografia.json`.
- Una regla solo puede estar «verificada» si tiene al menos una cita de peso «norma», con su ubicación y consultada directamente (no «de memoria»).
- Un resumen cuenta cuántas reglas hay en cada nivel:
  1. verificada con la norma;
  2. apoyada en una gramática descriptiva;
  3. «⚠ comprobar»;
  4. pendiente de especialista.

## Qué gana el proyecto

- **El tutor da «el porqué» con su fuente** («según el EBE…»). Encaja con el perfil de altas capacidades, y obliga al tutor a apoyarse en la base en lugar de explicar de memoria.
- **Se ve qué reglas no tienen respaldo** y se puede repartir el trabajo de verificación por lotes.
- **La revisión del especialista (tarea 6)** usa los mismos campos: su visto bueno queda como una cita más, con fecha.

## Orden de trabajo propuesto

1. Ver el formato de la base de la usuaria. Si es Zotero, exportarla como CSL-JSON o BibTeX.
2. Crear `bibliografia.json` con ella y unirla al cap. 17: mismas claves, y las fuentes nuevas marcadas.
3. Pasar al formato nuevo las 30 citas que ya existen.
4. Añadir el test.
5. Verificar primero las reglas A1–A2 y las que usa la prueba del tutor. Después, el resto por lotes.

## Decisiones abiertas

- Formato de la base de la usuaria (punto 1 del orden de trabajo).
- Si `dice` es obligatorio en toda cita o solo en las de peso «norma».
- Si el cap. 17 se genera a partir del JSON o se mantiene a mano, con el test vigilando que coincidan.
