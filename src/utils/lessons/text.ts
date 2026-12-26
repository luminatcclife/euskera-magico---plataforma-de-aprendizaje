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
