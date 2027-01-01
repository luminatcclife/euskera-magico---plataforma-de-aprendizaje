/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Qué significa una palabra o una frase que el alumno escribe donde no toca: «Gaur» a «Zer moduz?».
 * Sale del material del curso (clases, diccionarios y ejemplos de las reglas); aquí no se traduce nada.
 */

import networkDictionary from '../../base_conocimiento/diccionario_en_red.json';
import { OFFICIAL_BATUA_DICTIONARY } from './dictionaryData';
import { isAuxiliary, isCommonWord, isKnownProperName } from './euskeraGrammar';
import { ejemplosDeReglas } from './gramatikaRepository';
import { LESSON_12 } from './lessons/lesson12';
import { LESSON_2 } from './lessons/lesson2';
import { NUMBER_NAMES, SPANISH_NUMBERS } from './quantities';
import { PROFESSIONS, professionEs, withArticle } from './professions';
import { tokenize } from './lessons/text';

interface Meaning {
  eu: string;
  es: string;
}

const keyOf = (text: string) => tokenize(text.normalize('NFD').replace(/\p{M}/gu, '')).join(' ');
const bare = (text: string) => text.replace(/^[¡\s]+|[.,:;!\s]+$/g, '');
/** En mitad de la explicación va en minúscula, salvo que empiece por un nombre. */
const lowerFirst = (text: string) =>
  isKnownProperName(text.split(/\P{L}/u)[0]) ? text : text.replace(/\p{L}/u, (letter) => letter.toLowerCase());

let meanings: Map<string, Meaning> | null = null;
let longest = 1;

function getMeanings(): Map<string, Meaning> {
  if (meanings) return meanings;
  const all: Meaning[] = [
    ...[LESSON_2, LESSON_12].flatMap((lesson) => [
      ...lesson.vocabulary,
      ...lesson.keyExpressions.flatMap((group) => group.items),
      ...lesson.modelText.sentences.flatMap((sentence) => [sentence, ...sentence.words]),
      ...lesson.phrases,
    ]),
    ...PROFESSIONS.flatMap((p) => [p.eu, withArticle(p)].map((eu) => ({ eu, es: professionEs(p) }))),
    // De la clase 4, que también usa este módulo
    ...NUMBER_NAMES.map((eu, value) => ({ eu, es: SPANISH_NUMBERS[value] })),
    { eu: 'zenbat', es: 'cuántos, cuántas' },
    // De la clase 5, que también lo usa
    { eu: 'ere', es: 'también' },
    { eu: 'ni ere bai', es: 'yo también' },
    { eu: 'ni ere ez', es: 'yo tampoco' },
    // De la clase 6, que también lo usa
    ...[
      ['nongoa zara', '¿de dónde eres?'], ['nongoa', 'de dónde'], ['bilbokoa', 'de Bilbao'], ['donostiakoa', 'de San Sebastián'],
      ['barkatu', 'perdona'], ['ez dut ulertzen', 'no entiendo'], ['ulertzen', 'entender'], ['poliki', 'despacio'], ['mesedez', 'por favor'],
      ['eskerrik asko', 'muchas gracias'], ['mila esker', 'muchas gracias'], ['ez horregatik', 'de nada'], ['kafe bat', 'un café'], ['kafe', 'café'], ['nahi duzu', '¿quieres?'],
      ['nahi dut', 'quiero'], ['su', 'fuego'], ['sei', 'seis'],
    ].map(([eu, es]) => ({ eu, es })),
    ...OFFICIAL_BATUA_DICTIONARY.map((d) => ({ eu: d.wordEu, es: d.wordEs })),
    // De la clase 1, que usa este módulo y por eso no se puede leer aquí
    { eu: 'egun', es: 'día' },
    { eu: 'arratsalde', es: 'tarde' },
    { eu: 'gau', es: 'noche' },
    { eu: 'ez', es: 'no' },
    ...networkDictionary.familias.flatMap((family) => family.palabras),
    ...ejemplosDeReglas(),
  ];
  meanings = new Map();
  for (const { eu, es } of all) {
    const key = keyOf(eu);
    // Con «→», «+» o un paréntesis, el ejemplo explica una forma: no es una traducción
    if (!key || /[…→+(]/.test(`${eu}${es}`) || meanings.has(key)) continue;
    meanings.set(key, { eu: bare(eu), es: lowerFirst(bare(es)) });
    longest = Math.max(longest, key.split(' ').length);
  }
  return meanings;
}

/** ¿Es una palabra que aparece, con su significado, en el curso? */
export const isCourseWord = (word: string): boolean => getMeanings().has(keyOf(word));

/** Qué significa una palabra suelta, si el curso lo dice. */
export const findWordMeaning = (word: string): string | undefined => getMeanings().get(keyOf(word))?.es;

const MAX_LISTED = 3;

/**
 * Qué se reconoce de un mensaje que no contesta a `toldEu`. Null si no se reconoce nada: entonces no se puede
 * saber si está bien.
 */
export function describeMeaning(text: string, toldEu: string): { textEs: string; hasUnknown: boolean } | null {
  const known = getMeanings();
  const tokens = keyOf(text).split(' ').filter(Boolean);
  const found: string[] = [];
  let hasOtherWords = false;
  const unknown: string[] = [];
  for (let i = 0; i < tokens.length; ) {
    let size = Math.min(longest, tokens.length - i);
    while (size > 0 && !known.has(tokens.slice(i, i + size).join(' '))) size--;
    const meaning = known.get(tokens.slice(i, i + size).join(' '));
    if (meaning) found.push(`«${meaning.eu}» significa «${meaning.es}»`);
    else if (isKnownProperName(tokens[i])) found.push(`«${tokens[i].charAt(0).toUpperCase()}${tokens[i].slice(1)}» es un nombre`);
    // Son palabras del euskera, aunque el curso no dé su traducción suelta: «dut»
    else if (isCommonWord(tokens[i]) || isAuxiliary(tokens[i])) hasOtherWords = true;
    else unknown.push(tokens[i]);
    i += size || 1;
  }
  const listed = found.slice(0, MAX_LISTED).join('; ');
  if (unknown.length > 0) {
    return listed ? { textEs: `${listed}. No reconozco «${unknown.join(' ')}».`, hasUnknown: true } : null;
  }
  if (found.length === 0) {
    return hasOtherWords ? { textEs: `Es euskera, pero no contesta a «${toldEu}».`, hasUnknown: false } : null;
  }
  const textEs =
    found.length === 1 && !hasOtherWords
      ? `${listed}, pero no contesta a «${toldEu}».`
      : `Son palabras en euskera, pero no contestan a «${toldEu}»: ${listed}.`;
  return { textEs, hasUnknown: false };
}
