/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Comparar y dividir lo que escribe el alumno.
 */

/** Divide un texto en palabras en minúscula, sin puntuación. */
export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[.,;:!?¡¿«»"'()]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/** Normaliza para comparar respuestas: minúsculas, sin puntuación ni espacios de más. */
export function normalizeAnswer(text: string): string {
  return tokenize(text).join(' ');
}

/** Divide un mensaje en frases para analizarlas por separado. */
export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * Palabras de `text` que no están en `other`, en orden: lo que cambia entre lo escrito y la forma corregida.
 * No cuentan las mayúsculas ni el punto o la coma del final.
 */
export function markChangedWords(text: string, other: string): { word: string; isChanged: boolean }[] {
  const keyOf = (word: string) => word.toLowerCase().replace(/[.,]+$/, '');
  const words = text.split(/\s+/).filter(Boolean);
  const a = words.map(keyOf);
  const b = other.split(/\s+/).filter(Boolean).map(keyOf);
  // common[i][j]: palabras en común, en el mismo orden, desde a[i] y b[j]
  const common = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      common[i][j] = a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);
    }
  }
  let j = 0;
  return words.map((word, i) => {
    while (j < b.length && a[i] !== b[j] && common[i][j + 1] === common[i][j]) j++;
    const isChanged = j >= b.length || a[i] !== b[j];
    if (!isChanged) j++;
    return { word, isChanged };
  });
}

/** Distancia de edición, para reconocer una errata. */
export function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}
