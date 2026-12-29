/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Persona y verbo cruzados en lo que se escribe al conversar: «Ni Ane da», «Zu Ane naiz», «Hura Ane zara»
 * (regla verbo-concordancia-persona).
 *
 * Solo mira oraciones enteras en las que se dice quién es alguien o a qué se dedica: ni/zu/hura, un nombre
 * propio o una profesión de la lista (professions.ts), y naiz/zara/da. Ante cualquier otra palabra calla, porque «ni» y «da» juntos no bastan para que haya un
 * error: «Ni baino altuagoa da», «Zu ikustera etorri da» y «Ni etortzea ona da» son correctas.
 */

import { couldBeProperName, isKnownProperName } from './euskeraGrammar';
import { findProfession } from './professions';
import type { SentenceCheck } from './lessons/types';

export type Person = 'ni' | 'zu' | 'hura';

export const VERB_OF: Record<Person, string> = { ni: 'naiz', zu: 'zara', hura: 'da' };
export const PERSON_RULE = 'verbo-concordancia-persona';

export const PERSONS = Object.keys(VERB_OF) as Person[];
const VERBS = Object.values(VERB_OF);
const MAX_NAME_WORDS = 3;

/** Palabras que pueden acompañar a la frase sin formar parte del nombre. */
export const FILLERS = new Set('kaixo egun on arratsalde gabon gau bai ez eta agur gero arte ondo zer moduz'.split(' '));

export interface PersonMismatch {
  /** La oración con el verbo de esa persona. */
  suggested: string;
  /** La otra salida: la persona de ese verbo. Con «Zu Ane naiz» quizá se quería decir «Ni Ane naiz». */
  alternative: string;
  explanation: string;
}

const isPerson = (word: string | undefined): word is Person => word !== undefined && word in VERB_OF;
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Oraciones de una frase. Null si «eta» o «baina» no separan oraciones: «Ni eta Ane…». */
function splitClauses(segment: string): string[][] | null {
  const clauses: string[][] = [[]];
  for (const word of segment.split(/\s+/).filter(Boolean)) {
    const current = clauses[clauses.length - 1];
    if (!['eta', 'baina'].includes(word.toLowerCase())) {
      current.push(word);
      continue;
    }
    const isWhole = current.every((w) => FILLERS.has(w.toLowerCase())) || current.some((w) => VERBS.includes(w.toLowerCase()));
    if (!isWhole) return null;
    clauses.push([]);
  }
  return clauses;
}

/** Todas las oraciones de un mensaje, sin el «eta zu?» con que se devuelve la pregunta. */
export function readClauses(text: string): string[][] {
  return text
    .split(/[^\p{L}\p{N}\s'’-]+/u)
    .map((segment) => segment.replace(/(?:^|\s)eta zuk?\s*$/i, ''))
    .flatMap((segment) => splitClauses(segment) ?? [segment.split(/\s+/).filter(Boolean)])
    .filter((clause) => clause.length > 0);
}

function checkClause(clause: string[], end: string): PersonMismatch | null {
  const start = clause.findIndex((w) => w.toLowerCase() === 'ez' || !FILLERS.has(w.toLowerCase()));
  const words = clause.slice(Math.max(start, 0));
  const lower = words.map((w) => w.toLowerCase());
  const [person] = lower;
  if (!isPerson(person)) return null;

  const verbIndex = lower.findIndex((w) => VERBS.includes(w));
  const verb = lower[verbIndex];
  if (verbIndex === -1 || verb === VERB_OF[person]) return null;

  // «Ni Ane da», «Ni da Ane» o «Ni ez da Ane». «Hura naiz…» también puede ser «soy aquel»: ahí no se entra.
  const isNegative = lower[1] === 'ez' && verbIndex === 2;
  const isVerbFirst = verbIndex === 1 && person !== 'hura';
  if (!isNegative && !isVerbFirst && verbIndex !== words.length - 1) return null;
  const names = words.filter((_, i) => i !== 0 && i !== verbIndex && !(isNegative && i === 1));
  if (names.length === 0 || names.length > MAX_NAME_WORDS) return null;
  // Si todo va en mayúsculas, la mayúscula no dice qué es un nombre
  const capitalsTell = words[verbIndex] === verb;
  const isJob = names.length === 1 && findProfession(names[0]) !== undefined;
  if (!isJob && !names.every((n) => isKnownProperName(n) || (capitalsTell && couldBeProperName(n)))) return null;

  const other = PERSONS.find((p) => VERB_OF[p] === verb)!;
  const write = (p: Person) =>
    `${[capitalize(p), ...words.slice(1).map((w, i) => (i + 1 === verbIndex ? VERB_OF[p] : w))].join(' ')}${end}`;
  return {
    suggested: write(person),
    alternative: write(other),
    explanation: `Con «${person}», el verbo es «${VERB_OF[person]}». «${capitalize(verb)}» es para «${other}».`,
  };
}

/** El primer cruce de persona y verbo de una frase, o null si no lo hay o no está claro. */
export function findPersonMismatch(sentence: string): PersonMismatch | null {
  // Entre comillas puede estar citando la frase, no diciéndola
  if (/[«»"“”]/.test(sentence)) return null;
  const segments = sentence.split(/[.,;:!?¡¿()…\n]+/).filter((s) => s.trim());
  for (const [s, segment] of segments.entries()) {
    const clauses = splitClauses(segment) ?? [];
    for (const [c, clause] of clauses.entries()) {
      const isLast = s === segments.length - 1 && c === clauses.length - 1;
      const found = checkClause(clause, isLast && /\?\s*$/.test(sentence) ? '?' : '.');
      if (found) return found;
    }
  }
  return null;
}

/** Persona y verbo cruzados: «Ni Ane da», como ajuste de una clase. */
export function checkPersonVerb(sentence: string): SentenceCheck | null {
  const found = findPersonMismatch(sentence);
  return found && { issue: 'person-verb', suggested: found.suggested, explanation: found.explanation };
}
