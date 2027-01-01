/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * El sitio de «ere» y de «ez» (clase 5): «Ere ni bai» → «Ni ere bai» (orac-ere-detras) y
 * «Ni ez irakaslea naiz» → «Ni ez naiz irakaslea» (orac-negacion).
 *
 * «Ez irakaslea naiz», sin sujeto, no se marca: con una coma es «No, soy profesora». Tampoco «bai ere ni» ni
 * «baita ere ni», que EG2021 (§42.19.2) da por usos del oeste, ni «eta ere ni», que recoge en el este.
 */

import { isKnownProperName } from './euskeraGrammar';
import { VERB_OF, readClauses, type Person } from './personAgreement';
import { findProfession } from './professions';
import type { SentenceCheck } from './lessons/types';

export const ERE_RULE = 'orac-ere-detras';
export const EZ_RULE = 'orac-negacion';

const QUOTES = /[«»"“”]/;
const isPerson = (word: string | undefined): word is Person => word !== undefined && word in VERB_OF;
/** Alguien de quien se habla: «ni», «zu», «hura» o un nombre de persona. */
const isSomeone = (word: string | undefined): word is string => word !== undefined && (isPerson(word) || isKnownProperName(word));
const show = (word: string) => (isKnownProperName(word) ? word.charAt(0).toUpperCase() + word.slice(1) : word);
const write = (words: string[], sentence: string) => {
  const text = words.map(show).join(' ');
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}${/\?\s*$/.test(sentence) ? '?' : '.'}`;
};
/** Las oraciones, en minúscula y sin el saludo del principio. */
const readWords = (text: string): string[][] =>
  readClauses(text)
    .map((clause) => clause.map((w) => w.toLowerCase()))
    .map((words) => (words[0] === 'kaixo' ? words.slice(1) : words))
    .filter((words) => words.length > 0);

/** «Ere ni bai», «Ere bai ni» y «Ere ni ikaslea naiz»: «ere» no puede empezar la frase. */
export function checkEreOrder(sentence: string): SentenceCheck | null {
  if (QUOTES.test(sentence) || /\b(?:eta|bai|ez|baita|ezta)\s+ere\b/i.test(sentence)) return null;
  for (const [ere, ...rest] of readWords(sentence)) {
    if (ere !== 'ere') continue;
    const at = ['bai', 'ez'].includes(rest[0]) ? 1 : 0;
    const who = rest[at];
    if (!isSomeone(who) || (at === 1 && rest.length > 2)) continue;
    return {
      issue: 'ere-order',
      suggested: write([who, 'ere', ...rest.filter((_, i) => i !== at)], sentence),
      explanation: '«Ere» va detrás de la palabra a la que se refiere.',
    };
  }
  return null;
}

/** «Ni ez irakaslea naiz»: entre «ez» y el verbo no cabe la profesión. Solo con sujeto, que es cuando no hay duda. */
export function checkEzOrder(sentence: string): SentenceCheck | null {
  if (QUOTES.test(sentence)) return null;
  for (const words of readWords(sentence)) {
    const start = ['ez', 'bai'].includes(words[0]) ? 1 : 0;
    const [who, ...rest] = words.slice(start);
    const hasEre = rest[0] === 'ere';
    const [ez, job, verb, ...others] = hasEre ? rest.slice(1) : rest;
    if (!isSomeone(who) || ez !== 'ez' || !job || !findProfession(job) || others.length > 0) continue;
    if (verb !== VERB_OF[isPerson(who) ? who : 'hura']) continue;
    return {
      issue: 'ez-order',
      suggested: write([who, ...(hasEre ? ['ere'] : []), 'ez', verb, job], sentence),
      explanation: '«Ez» va justo delante del verbo, y la profesión, detrás.',
    };
  }
  return null;
}

/** Lo que dice una oración con «ere»: «Ni ere bai», «Baita ni ere», «Ni ere ikaslea naiz». */
export interface EreClause {
  /** «ni», «nik», «zu», un nombre… Null si no se dice quién: «Ere bai». */
  who: string | null;
  /** Lo que se amplía es la profesión: «Ni ikaslea ere naiz» (también soy estudiante, además de otra cosa). */
  isAboutJob: boolean;
  /** Acompaña a un «sí» o a un «no». Null si no lo dice: «Ni ere». */
  polarity: 'bai' | 'ez' | null;
  /** `first`: «Ere ni bai». `last`: «Ni bai ere». */
  place: 'usual' | 'first' | 'last';
  /** «Ni ere bai», sin más. Las demás formas existen, pero no son la de la clase. */
  isModel: boolean;
}

const WHO = new Set(['ni', 'nik', 'neu', 'zu', 'zuk', 'hura', 'hark']);
const LEADS = ['bai', 'ez', 'baita', 'ezta'];
const isWho = (word: string | undefined): word is string => word !== undefined && (WHO.has(word) || isKnownProperName(word));

export function readEreClause(clause: string[]): EreClause | null {
  const words = clause.map((w) => w.toLowerCase());
  const at = words.indexOf('ere');
  if (at === -1) return null;
  const [before, after] = [words[at - 1], words[at + 1]];
  const hasNo = words.includes('ez') || words.includes('ezta');
  const hasVerb = words.some((w) => Object.values(VERB_OF).includes(w));
  const polarity = hasNo ? 'ez' : hasVerb || words.includes('bai') || words.includes('baita') ? 'bai' : null;
  const base = { polarity, isAboutJob: false, place: 'usual', isModel: false } as const;

  if (isWho(before)) {
    return { ...base, who: before, isModel: before !== 'neu' && at === 1 && words.length === 3 && ['bai', 'ez'].includes(after) };
  }
  if (before && findProfession(before)) return { ...base, who: words.find(isWho) ?? null, isAboutJob: true };
  // «Ni bai ere»
  if (['bai', 'ez'].includes(before) && isWho(words[at - 2])) return { ...base, who: words[at - 2], place: 'last' };
  const who = words.slice(at + 1).find(isWho) ?? null;
  // «Baita ere ni» y «bai ere ni» se usan en el oeste
  return { ...base, who, place: before !== undefined && LEADS.includes(before) ? 'usual' : who ? 'first' : 'usual' };
}
