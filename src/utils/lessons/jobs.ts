/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Leer lo que dice una oración sobre a qué se dedica alguien: «Ni irakaslea naiz», «Ander medikua da».
 */

import { isCommonWord, isKnownProperName } from '../euskeraGrammar';
import { FILLERS, PERSONS, VERB_OF, type Person } from '../personAgreement';
import { PROFESSIONS, findProfession, withArticle, type Profession } from '../professions';
import { editDistance } from './text';

/** Terminaciones con las que se forman nombres de oficio. Con ellas, una palabra que no está en la lista puede serlo. */
const JOB_ENDING = /(?:.{2}(?:tzaile|gile|lari|zain|logo|ista|grafo)|.{3}(?:ari|gin|le))a?$/;

/** Palabras que acompañan a la frase sin decir la ocupación. */
const COMPANIONS = new Set([...FILLERS, 'ere', 'al', 'bat', 'orain', 'gaur']);

/** Lo que dice una oración sobre a qué se dedica alguien. */
export interface JobClause {
  /** Lo dicen «ni», «zu» y «hura» o, si no están, el verbo. Null si no hay ni una cosa ni la otra. */
  person: Person | null;
  /** El nombre de quien se habla: «Ander medikua da». */
  subject: string | null;
  profession: Profession | null;
  /** Parece un oficio, pero no está en la lista: no se puede comprobar. */
  unlisted: string | null;
  /** Una profesión con una errata, o en plural. */
  misspelled: { written: string; profession: Profession; isPlural: boolean } | null;
  /** «Irakasle naiz», sin la -a: existe, pero no es lo habitual. */
  lacksArticle: boolean;
  isMarkedOrder: boolean;
  isNegative: boolean;
  /** Palabras que no se han comprobado. */
  others: string[];
}

const PERSON_OF_VERB = new Map(PERSONS.map((person) => [VERB_OF[person], person]));

function findMisspelled(words: string[]): JobClause['misspelled'] {
  for (const written of words) {
    // «Ni irakasleak naiz»
    const plural = written.endsWith('ak') ? findProfession(written.slice(0, -1)) : undefined;
    if (plural) return { written, profession: plural, isPlural: true };
    if (written.length < 5 || isCommonWord(written) || isKnownProperName(written)) continue;
    const limit = written.length >= 8 ? 2 : 1;
    const [best] = PROFESSIONS.map((profession) => ({
      profession,
      distance: Math.min(...[profession.eu, withArticle(profession)].map((form) => editDistance(written, form))),
    }))
      .filter(({ distance }) => distance <= limit)
      .sort((a, b) => a.distance - b.distance);
    if (best) return { written, profession: best.profession, isPlural: false };
  }
  return null;
}

export function readJobClause(words: string[]): JobClause {
  const raw = words.join(' ').replace(/\bile apaintzaile/gi, 'ile-apaintzaile').split(' ').filter(Boolean);
  const tokens = raw.map((w) => w.toLowerCase());
  const verbIndex = tokens.findIndex((t) => PERSON_OF_VERB.has(t));
  const pronoun = PERSONS.find((p) => tokens.includes(p));
  const ez = tokens.indexOf('ez');
  const content = raw.filter((w, i) => i !== verbIndex && !(tokens[i] in VERB_OF) && !COMPANIONS.has(tokens[i]));
  const names = content.filter((w) => isKnownProperName(w) && !findProfession(w));
  const rest = content.filter((w) => !names.includes(w)).map((w) => w.toLowerCase());

  const word = [...rest].reverse().find((w) => findProfession(w));
  const profession = word === undefined ? null : findProfession(word)!;
  const misspelled = profession ? null : findMisspelled(rest);
  const unlisted =
    profession || misspelled ? null : ([...rest].reverse().find((w) => JOB_ENDING.test(w) && !isCommonWord(w)) ?? null);
  const said = word ?? misspelled?.written ?? unlisted;
  const jobIndex = said ? tokens.lastIndexOf(said) : -1;
  return {
    person: pronoun ?? PERSON_OF_VERB.get(tokens[verbIndex]) ?? null,
    subject: names[0] ? names[0].charAt(0).toUpperCase() + names[0].slice(1) : null,
    profession,
    unlisted,
    misspelled,
    lacksArticle: profession !== null && word !== withArticle(profession),
    isMarkedOrder: verbIndex !== -1 && ez === -1 && verbIndex < jobIndex,
    isNegative: ez !== -1 && verbIndex === ez + 1,
    others: rest.filter((w) => w !== said),
  };
}
