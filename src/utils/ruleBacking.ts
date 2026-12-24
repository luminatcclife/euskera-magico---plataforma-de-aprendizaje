/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Respaldo de nivel 2 de una regla: obras de consulta de Euskaltzaindia (alcance v2, §4; tarea 20).
 *
 * Con este respaldo, el tutor solo puede marcar el error típico de la regla si:
 * - se han consultado al menos dos obras distintas;
 * - al menos una lo da expresamente por incorrecto, o da sin excepciones la regla que el error incumple
 *   (decisión de la usuaria, 23-12-2026);
 * - ninguna lo describe como variante.
 * Si falta algo, el tutor explica la regla pero no marca error.
 *
 * El nivel 1 (una araua numerada) no se decide aquí: es parte de la tarea 16.
 */

/**
 * Qué dice la obra del error típico de la regla:
 * - `incorrecto`: lo da expresamente por incorrecto;
 * - `sin-excepciones`: no comenta el error, pero da sin excepciones la regla que incumple («siempre», o para toda
 *   la clase de verbos). Tiene que decirlo la obra: un modelo de declinación o unos ejemplos no bastan;
 * - `describe`: respalda la regla, pero con excepciones o sin decirlo de forma categórica (o la regla no tiene error típico);
 * - `variante`: describe como uso real la forma que la regla da por error.
 */
export const POSTURAS = ['incorrecto', 'sin-excepciones', 'describe', 'variante'] as const;
export type Postura = (typeof POSTURAS)[number];

export interface ObraConsultada {
  /** Clave de la obra en base_conocimiento/bibliografia.json. */
  clave: string;
  /** Apartado y página que se miraron. */
  ubicacion: string;
  /** Qué dice, resumido con nuestras palabras. */
  dice: string;
  postura: Postura;
}

export const MIN_OBRAS_NIVEL_2 = 2;

/** La obra da el error por incorrecto o da sin excepciones la regla que incumple. */
export const respaldaMarcarError = (o: ObraConsultada): boolean =>
  o.postura === 'incorrecto' || o.postura === 'sin-excepciones';

export function puedeMarcarErrorPorNivel2(regla: { errorTipico?: unknown; consultadas?: ObraConsultada[] }): boolean {
  const obras = regla.consultadas ?? [];
  return (
    Boolean(regla.errorTipico) &&
    new Set(obras.map((o) => o.clave)).size >= MIN_OBRAS_NIVEL_2 &&
    obras.some(respaldaMarcarError) &&
    !obras.some((o) => o.postura === 'variante')
  );
}
