/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Contestar a un mensaje con una errata en las palabras que se esperan: se entiende, y además se dice.
 */

import { readThroughTypos } from '../answerDiagnosis';
import type { TaskTurnInput, TaskTutorTurn } from './types';

export function answerThroughTypos(
  input: TaskTurnInput,
  expected: string[],
  respond: (input: TaskTurnInput) => TaskTutorTurn
): TaskTutorTurn {
  const { text, notes } = readThroughTypos(input.text, expected);
  const turn = respond({ ...input, text });
  if (notes.length === 0 || turn.noteKind === 'en-castellano') return turn;
  return { ...turn, noteEs: [...notes, turn.noteEs].filter(Boolean).join(' '), noteKind: turn.noteKind ?? 'revisa' };
}
