/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Leer lo que dice una oración sobre quién es alguien: «Ni Ane naiz», «Hura Ander da», «Ane dut izena».
 */

import { isCommonWord } from '../euskeraGrammar';
import { FILLERS, PERSONS, VERB_OF, type Person } from '../personAgreement';

export const SPANISH = new Set(
  'hola soy es eres yo tu él ella usted me llamo llamas llama cómo como mi nombre buenos días buenas tardes noches adiós sí no sé quién quien que qué'.split(
    ' '
  )
);
/** Lo que se dice en el café o para pedir ayuda: «Eskerrik asko» no es nadie que se llame Eskerrik. */
const SET_PHRASES = 'eskerrik asko kafe kafea kafesne mesedez barkatu horregatik poliki errepikatu ulertzen nahi'.split(' ');
const NOT_A_NAME = new Set([...FILLERS, ...SPANISH, ...SET_PHRASES, 'nor', 'izena', 'dut', 'duzu', 'nola', 'zein', 'nire', 'zure', 'dakit']);

const hasLetters = (token: string) => /\p{L}/u.test(token);

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Lo que dice una oración sobre quién es alguien. */
export interface NameClause {
  /** De quién habla: lo dicen «ni», «zu» y «hura» y, si no están, el verbo. Null si solo hay un nombre. */
  person: Person | null;
  name: string | null;
  /** Solo el nombre, sin verbo. */
  isBare: boolean;
  /** El verbo va delante del nombre: orden marcado, no un error. */
  isMarkedOrder: boolean;
  /** «Ez da Ander»: dice quién no es. */
  isNegative: boolean;
  /** La persona y el verbo casan, y no hay más palabras: se puede decir qué significa. */
  isClear: boolean;
}

const PERSON_OF_VERB = new Map(PERSONS.map((person) => [VERB_OF[person], person]));
/** «Nire izena Ane da», «Ane dut izena»: con «izena», la persona la dicen estas palabras. */
const PERSON_OF_NAME = new Map<string, Person>([
  ['nire', 'ni'], ['dut', 'ni'], ['zure', 'zu'], ['duzu', 'zu'], ['haren', 'hura'], ['bere', 'hura'], ['du', 'hura'],
]);

/** Lee «Ni Ane naiz», «Ane da», «Ane dut izena», «Ane»… */
export function readNameClause(words: string[]): NameClause {
  const tokens = words.map((w) => w.toLowerCase());
  const verbIndex = tokens.findIndex((t) => PERSON_OF_VERB.has(t));
  const verbPerson = PERSON_OF_VERB.get(tokens[verbIndex]);
  const pronoun = PERSONS.find((p) => tokens.includes(p));
  const saysIzena = tokens.includes('izena');
  const izenaPerson = saysIzena ? PERSON_OF_NAME.get(tokens.find((t) => PERSON_OF_NAME.has(t)) ?? '') : undefined;

  const others = tokens.flatMap((t, i) => (PERSON_OF_VERB.has(t) || t in VERB_OF || NOT_A_NAME.has(t) || !hasLetters(t) ? [] : [i]));
  // Una mayúscula en medio de la frase indica un nombre, aunque la palabra exista: «Ni Argi naiz»
  const nameIndexes = others.filter((i) => !isCommonWord(words[i]) || (i > 0 && /^\p{Lu}\p{Ll}/u.test(words[i])));
  const ez = tokens.indexOf('ez');
  return {
    person: izenaPerson ?? pronoun ?? verbPerson ?? null,
    // «Nor da Ander?» pregunta: no dice quién es nadie
    name: nameIndexes.length > 0 && !tokens.includes('nor') ? nameIndexes.map((i) => capitalize(tokens[i])).join(' ') : null,
    isBare: verbIndex === -1 && !pronoun && !saysIzena,
    isMarkedOrder: !saysIzena && verbIndex !== -1 && nameIndexes.length > 0 && verbIndex < nameIndexes[nameIndexes.length - 1],
    isNegative: ez !== -1 && (verbIndex === -1 || verbIndex === ez + 1),
    isClear:
      nameIndexes.length === others.length &&
      !tokens.some((t) => SPANISH.has(t)) &&
      (saysIzena || (verbPerson !== undefined && (pronoun ?? verbPerson) === verbPerson)),
  };
}

/** Qué significa, en castellano. */
export const SAYS: Record<Person, (name: string) => string> = {
  ni: (name) => `«soy ${name}»`,
  zu: (name) => `«tú eres ${name}»`,
  hura: (name) => `«es ${name}»`,
};
