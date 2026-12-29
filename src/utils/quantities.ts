/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Leer cantidades: «Zortzi ikasle», «Irakasle bat», «8 ikasle». También detecta «Bat irakasle» (regla num-bat-detras).
 *
 * Solo ese orden se marca como error: EG2021 dice que «bat» va siempre detrás. «Etxe bi» es una variante,
 * y lo demás («Ikasle zortzi», «Zortzi ikaslea») se comenta en la clase 4, sin ir a «Correcciones».
 */

import { isCourseWord } from './courseMeanings';
import { isAuxiliary, isCommonWord, isKnownProperName, numberToEuskera } from './euskeraGrammar';
import { editDistance } from './lessons/text';
import type { SentenceCheck } from './lessons/types';
import { PROFESSIONS } from './professions';

export const BAT_RULE = 'num-bat-detras';

/** Del 0 al 10, como en el cap. 07 de la base. */
export const NUMBER_NAMES = ['zero', 'bat', 'bi', 'hiru', 'lau', 'bost', 'sei', 'zazpi', 'zortzi', 'bederatzi', 'hamar'];
export const SPANISH_NUMBERS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];

/** Todas las formas que se entienden. «Bortz» y «hirur» son del norte y de Navarra (EH); «huts» es otra manera de decir «cero» (EG2021, §16.2.5h). */
const VALUE_OF = new Map<string, number>([
  ...Array.from({ length: 101 }, (_, n) => [numberToEuskera(n).text, n] as const),
  ...NUMBER_NAMES.map((name, n) => [name, n] as const),
  ['bortz', 5], ['hirur', 3], ['biga', 2],
]);

/** Algo que se cuenta, con su castellano en singular y en plural. */
export interface CountedNoun {
  eu: string;
  one: string;
  many: string;
}

function pluralEs(word: string): string {
  if (/[aeiouáéó]$/.test(word)) return `${word}s`;
  if (word.endsWith('z')) return `${word.slice(0, -1)}ces`;
  return `${word.replace(/ín$/, 'in')}es`;
}

const NOUNS: CountedNoun[] = [
  ...PROFESSIONS.map(({ eu, es }) => ({
    eu,
    one: es.length === 2 ? `un ${es[0]} o una ${es[1]}` : `un o una ${es[0]}`,
    many: pluralEs(es[0]),
  })),
  { eu: 'etxe', one: 'una casa', many: 'casas' },
  { eu: 'lagun', one: 'un amigo o una amiga', many: 'amigos' },
  { eu: 'pertsona', one: 'una persona', many: 'personas' },
  { eu: 'gizon', one: 'un hombre', many: 'hombres' },
  { eu: 'emakume', one: 'una mujer', many: 'mujeres' },
  { eu: 'liburu', one: 'un libro', many: 'libros' },
];

/** Sin artículo («mediku»), con él («medikua») o en plural («medikuak»). */
export type NounForm = 'base' | 'article' | 'plural';

const BY_FORM = new Map<string, { noun: CountedNoun; form: NounForm }>();
for (const noun of NOUNS) {
  const stem = noun.eu.replace(/a$/, '');
  BY_FORM.set(`${stem}ak`, { noun, form: 'plural' });
  // «Artista» es igual con artículo y sin él
  BY_FORM.set(`${stem}a`, { noun, form: noun.eu.endsWith('a') ? 'base' : 'article' });
  BY_FORM.set(noun.eu, { noun, form: 'base' });
}

export const findCountedNoun = (word: string) => BY_FORM.get(word.toLowerCase());

/** El nombre que se cuenta, dicho en castellano: «ocho estudiantes». */
export function findSpanishNoun(text: string): CountedNoun | undefined {
  const words = new Set(withoutAccents(text.toLowerCase()).split(/[^\p{L}]+/u));
  return NOUNS.find(({ one, many }) => {
    const singular = one.split(' ').filter((w) => w.length > 3);
    return [many, ...singular, ...singular.map(pluralEs)].some((w) => words.has(withoutAccents(w)));
  });
}

/** «medico» y «médico» se leen igual. */
const withoutAccents = (text: string) => text.normalize('NFD').replace(/[\u0300\u0301]/g, '');

/** Un nombre con una errata: «ikazle», «mediko». */
export function findMisspelledNoun(word: string): CountedNoun | undefined {
  if (word.length < 4 || findCountedNoun(word) || isCommonWord(word) || isKnownProperName(word)) return undefined;
  return NOUNS.find(({ eu }) => editDistance(word, eu) <= 1);
}

export function findSpanishNumber(text: string): number | undefined {
  const words = text.toLowerCase().split(/[^\p{L}]+/u).map((w) => (['un', 'una'].includes(w) ? 'uno' : w));
  return words.map((w) => SPANISH_NUMBERS.indexOf(w)).find((n) => n !== -1);
}

export interface Quantity {
  value: number;
  isDigits: boolean;
  /** Un número con una errata, y cómo se escribe. */
  misspelled: { written: string; good: string } | null;
  noun: CountedNoun | null;
  form: NounForm | null;
  /** El nombre va delante del número: «Etxe bat», «Ikasle zortzi». */
  isNounFirst: boolean;
  /** En el sitio del nombre hay una palabra que no se reconoce: «Zortzi blabla». */
  unknown: string | null;
  /** Sobra un «bat»: «Zortzi ikasle bat». */
  hasExtraBat: boolean;
  hasVerb: boolean;
  /** «Ez dira zortzi». */
  isNegative: boolean;
}

/** Junto a un número pueden ir otras palabras: «irakasle bakar bat», «guztira zortzi» (en total, ocho). */
const BESIDE_NUMBER = new Set(['bakar', 'bakarra', 'bakarrik', 'soilik', 'guztira', 'denera', 'orotara', 'hemen', 'gaur', 'orain']);
const isKnownWord = (word: string) =>
  BESIDE_NUMBER.has(word) || VALUE_OF.has(word) || isVerb(word) || isCourseWord(word) || isCommonWord(word) || isKnownProperName(word) || /^\d+$/.test(word);

const isVerb = (word: string) => isAuxiliary(word) || ['dago', 'daude', 'gaude', 'zaudete', 'dauzka', 'dauzkagu'].includes(word);

const toSegments = (text: string): string[][] =>
  text
    .toLowerCase()
    .split(/[^\p{L}\p{N}\s-]+/u)
    .map((segment) => segment.split(/\s+/).filter(Boolean))
    .flatMap((words) => {
      const parts: string[][] = [[]];
      for (const word of words) {
        if (['eta', 'edo', 'baina'].includes(word)) parts.push([]);
        else parts[parts.length - 1].push(word);
      }
      // «Bat bi hiru», sin comas: cada número por su lado
      return parts.flatMap((part) =>
        part.length > 2 && part.every((w) => NUMBER_NAMES.includes(w)) ? part.map((w) => [w]) : [part]
      );
    })
    .filter((words) => words.length > 0);

function findMisspelledNumber(word: string, isAfterNoun: boolean): number | null {
  if (isAfterNoun && ['bad', 'bt', 'vat', 'pat'].includes(word)) return 1;
  // «Zortziak» no es una errata: es «los ocho» y «las ocho»
  if (/^(?:bata|biak|hirurak|laurak|bostak|seiak|zazpiak|zortziak|bederatziak|hamarrak)$/.test(word)) return null;
  if (word.length < 4 || VALUE_OF.has(word) || findCountedNoun(word) || isVerb(word) || isCommonWord(word) || isKnownProperName(word)) return null;
  const limit = word.length >= 7 ? 2 : 1;
  const [best] = NUMBER_NAMES.map((name, value) => ({ value, distance: editDistance(word, name) }))
    .filter(({ distance }) => distance <= limit)
    .sort((a, b) => a.distance - b.distance);
  return best?.value ?? null;
}

function readSegment(words: string[]): Quantity | null {
  for (let i = 0; i < words.length; i++) {
    const pair = VALUE_OF.get(words.slice(i, i + 2).join(' '));
    const size = i + 1 < words.length && pair !== undefined ? 2 : 1;
    const isDigits = /^\d+$/.test(words[i]);
    const wrong = isDigits ? null : findMisspelledNumber(words[i], findCountedNoun(words[i - 1] ?? '') !== undefined);
    const value = (size === 2 ? pair : VALUE_OF.get(words[i])) ?? (isDigits ? Number(words[i]) : wrong);
    if (value === null || value === undefined) continue;

    const before = words.slice(0, i).reverse().map(findCountedNoun).find(Boolean);
    const after = words.slice(i + size).map(findCountedNoun).find(Boolean);
    const isNounFirst = value === 1 ? before !== undefined : before !== undefined && after === undefined;
    const found = isNounFirst ? before : after;
    const beside = value === 1 ? words[i - 1] : words[i + size];
    const ez = words.indexOf('ez');
    return {
      value,
      isDigits,
      misspelled: wrong === null ? null : { written: words[i], good: NUMBER_NAMES[wrong] },
      noun: found?.noun ?? null,
      form: found?.form ?? null,
      isNounFirst,
      unknown: found || beside === undefined || isKnownWord(beside) ? null : beside,
      hasExtraBat: value !== 1 && found !== undefined && words.at(-1) === 'bat',
      hasVerb: words.some(isVerb),
      isNegative: ez !== -1 && words[ez + 1] !== undefined && isVerb(words[ez + 1]),
    };
  }
  return null;
}

/** Las cantidades de un mensaje, en orden: una por trozo entre comas, puntos, «eta» o «edo». */
export const readQuantities = (text: string): Quantity[] =>
  toSegments(text).map(readSegment).filter((q) => q !== null);

/** «ocho estudiantes», «una casa», «siete». */
export function quantityEs({ value, noun }: Pick<Quantity, 'value' | 'noun'>): string {
  if (noun && value === 1) return noun.one;
  return [SPANISH_NUMBERS[value] ?? String(value), noun?.many].filter(Boolean).join(' ');
}

/** «Zortzi ikasle.», «Irakasle bat.» */
export function quantityEu(value: number, noun: Pick<CountedNoun, 'eu'>): string {
  const name = NUMBER_NAMES[value] ?? numberToEuskera(value).text;
  const text = value === 1 ? `${noun.eu} ${name}` : `${name} ${noun.eu}`;
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
}

const BEFORE_BAT = new Set(['kaixo', 'bai', 'ez', 'ondo']);

/**
 * «Bat irakasle» → «Irakasle bat». Solo si no hay nada más: «Bat irakaslea da» (uno es profesor) y
 * «Beste bat ikasle da» son correctas.
 */
export function checkBatOrder(sentence: string): SentenceCheck | null {
  // Entre comillas puede estar citando la frase, no diciéndola
  if (/[«»"“”]/.test(sentence)) return null;
  for (const words of toSegments(sentence)) {
    const start = words.findIndex((w) => !BEFORE_BAT.has(w));
    const [bat, noun, ...rest] = words.slice(Math.max(start, 0));
    const found = noun && findCountedNoun(noun);
    if (bat !== 'bat' || !found || found.form !== 'base' || rest.length > 0) continue;
    return {
      issue: 'bat-order',
      suggested: `${quantityEu(1, found.noun)}${/\?\s*$/.test(sentence) ? '?' : '.'}`,
      explanation: '«Bat» va siempre detrás del nombre.',
    };
  }
  return null;
}
