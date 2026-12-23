/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Las dudas del aula: latxa-qwen-4b en local (llama-server, API compatible con OpenAI) y la base
 * de conocimiento. El sistema lleva el control (aula-virtual-definicion.md, §5 y Anexo técnico):
 * - la conversación y sus ajustes los lleva el sistema (classSession.ts), no el modelo: en las pruebas
 *   del 23-12-2026 repetía la frase del estudiante o le cambiaba el sentido;
 * - en las dudas, el modelo solo recibe reglas con respaldo y tiene que citar una de ellas;
 * - lo que no pasa las comprobaciones no se muestra: hay una respuesta preparada.
 */

import {
  EMOJI,
  MAX_EXPLANATION,
  buildTutorMessages,
  citedRule,
  parseReply,
  type ChatMessage as ModelMessage,
  type TutorJson,
} from '../utils/tutorMessages';
import { answerDoubtLocally, splitSentences } from '../utils/classSession';
import { analyzeSentence } from '../utils/euskeraGrammar';
import { etiquetaRespaldo, paraAlumno, reglasCandidatas } from '../utils/gramatikaRepository';

/** Vite reenvía /tutor a llama-server (vite.config.ts). */
const BASE_URL = '/tutor/v1';
const MODEL = 'HiTZ/Latxa-Qwen3.5-4B';
export const TUTOR_TIMEOUT_MS = 60_000;
const MAX_ATTEMPTS = 2;

/** Pide una respuesta al modelo. Se puede sustituir en los tests. */
export type AskModel = (messages: ModelMessage[]) => Promise<string>;

export const askLocalModel: AskModel = async (messages) => {
  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL, messages, temperature: 0.2, max_tokens: 400 }),
    signal: AbortSignal.timeout(TUTOR_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`El servidor del tutor responde ${response.status}`);
  const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content ?? '';
};

/** Un reintento si la respuesta no vale. Si el servidor falla o tarda, no se insiste: se usa lo preparado. */
async function askValid(
  ask: AskModel,
  messages: ModelMessage[],
  isValid: (json: TutorJson) => boolean
): Promise<TutorJson | null> {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    let raw: string;
    try {
      raw = await ask(messages);
    } catch (error) {
      console.warn('El tutor local no responde; sigue la respuesta preparada.', error);
      return null;
    }
    const { json } = parseReply(raw);
    if (json && !EMOJI.test(raw) && isValid(json)) return json;
  }
  return null;
}

export interface DoubtAnswer {
  eu: string;
  es: string;
  /** La regla de la base en que se apoya, con su texto exacto: la explicación del modelo puede no ser literal. */
  rule?: { textEs: string; sourceLabel: string };
}

const NOT_COVERED: DoubtAnswer = {
  eu: '',
  es: 'Eso no lo tengo cubierto con una regla comprobada. Queda apuntado en tus dudas.',
};

/** Responde con la explicación preparada de la unidad o con una regla de la base. Si no hay ninguna, lo dice. */
export async function answerDoubt(question: string, ask: AskModel = askLocalModel): Promise<DoubtAnswer> {
  const local = answerDoubtLocally(question);
  if (local.isKnown) return { eu: local.eu, es: local.es };
  const rules = reglasCandidatas(question);
  if (rules.length === 0) return NOT_COVERED;
  const findCited = (json: TutorJson) => rules.find((rule) => rule.id === citedRule(json.reglaId));
  const json = await askValid(ask, buildTutorMessages('duda', question, rules), (j) => {
    const explanation = typeof j.correction === 'string' ? j.correction.trim() : '';
    return (
      Boolean(findCited(j)) &&
      explanation !== '' &&
      explanation.length <= MAX_EXPLANATION &&
      splitSentences(j.euskeraText).every((s) => analyzeSentence(s).isCorrect)
    );
  });
  // Sin respuesta válida del modelo, la regla tal como está escrita en la base.
  const rule = (json && findCited(json)) || rules[0];
  return {
    eu: json ? json.euskeraText : rule.ejemplos[0].eu,
    es: json ? json.correction! : 'Esto es lo que dice la regla:',
    rule: { textEs: paraAlumno(rule.regla), sourceLabel: etiquetaRespaldo(rule) },
  };
}
