/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Signos de apertura en lo que escribe el alumno (regla orto-signos-final, norma 202).
 */

import type { SentenceCheck } from './types';

export const removeOpeningSigns = (text: string): string => text.replace(/[¿¡]\s*/g, '').trim();

export function checkOpeningSigns(sentence: string): SentenceCheck | null {
  if (!/[¿¡]/.test(sentence)) return null;
  return {
    issue: 'opening-sign',
    suggested: removeOpeningSigns(sentence),
    explanation: 'El euskera solo usa el signo del final (norma 202 de Euskaltzaindia).',
  };
}
