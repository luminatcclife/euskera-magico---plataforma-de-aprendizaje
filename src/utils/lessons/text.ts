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
