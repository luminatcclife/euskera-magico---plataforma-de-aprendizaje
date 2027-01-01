/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Qué falla de verdad en una respuesta escrita: una letra, el orden, la -a, una palabra que falta…
 *
 * Compara la respuesta, palabra por palabra, con la forma prevista que más se le parece. Antes, los ejercicios daban
 * una pista fija: a «zenbat medicu?» le hablaban del orden, que estaba bien. Si no hay nada que señalar con
 * seguridad devuelve null, y entonces sí se da la pista del ejercicio.
 */

import { findWordMeaning, isCourseWord } from './courseMeanings';
import { isAuxiliary, isCommonWord, isKnownProperName } from './euskeraGrammar';
import { SPANISH } from './lessons/names';
import { bySound, describeLetter, describeTypo, findClosest, findResemblance } from './lessons/spelling';
import { tokenize } from './lessons/text';
import { findProfession, findSpanishProfession } from './professions';
import { findCountedNoun, findSpanishNoun, findSpanishNumber } from './quantities';

type WordIssue = 'article' | 'ergative' | 'typo' | 'loose' | 'spanish' | 'digits' | 'name' | 'other' | 'unknown';

interface Pair {
  written: string;
  good: string;
  issue: WordIssue;
}

interface Comparison {
  target: string[];
  pairs: Pair[];
  missing: string[];
  extra: string[];
  isOrderWrong: boolean;
  /** Palabras iguales o casi: si no hay ninguna, no hay nada con qué comparar. */
  recognized: number;
  cost: number;
}

const COST: Record<WordIssue, number> = { article: 1, ergative: 1, typo: 1, digits: 1, spanish: 1.5, loose: 1.5, name: 1.5, other: 2, unknown: 2 };

const isKnownWord = (word: string) => isCourseWord(word) || isCommonWord(word) || isAuxiliary(word) || isKnownProperName(word);
/** Otras palabras de los enunciados, también sin tilde. */
const MORE_SPANISH = new Set(['bien', 'tal', 'dias', 'y', 'un', 'una', 'casa', 'casas', 'agua', 'pan', 'cuantos', 'cuantas']);
const isSpanishWord = (word: string) =>
  !isKnownWord(word) && (SPANISH.has(word) || MORE_SPANISH.has(word) || /[áéíóú]/.test(word) || !!findSpanishProfession(word) || !!findSpanishNoun(word) || findSpanishNumber(word) !== undefined);

/** «mediku», «medikua» y «medikuak»: el mismo nombre. */
const nounOf = (word: string) => findCountedNoun(word)?.noun.eu ?? findProfession(word)?.eu;

/** Anek – Ane, Mirenek – Miren, Anderrek – Ander. */
const isErgativeOf = (marked: string, name: string) => [`${name}k`, `${name}ek`, `${name}rek`].includes(marked);
/** Un nombre de persona empieza por mayúscula, aunque aquí se compare en minúscula. */
const show = (word: string) => (isKnownProperName(word) ? word.charAt(0).toUpperCase() + word.slice(1) : word);

const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** «Médico» quiere decir «mediku»; «un» no quiere decir «on». */
function isTranslation(spanish: string, good: string): boolean {
  const noun = findSpanishNoun(spanish)?.eu ?? findSpanishProfession(spanish)?.eu;
  if (noun !== undefined) return noun === nounOf(good);
  return tokenize(plain(findWordMeaning(good) ?? '')).includes(plain(spanish));
}

function classify(written: string, good: string): WordIssue {
  if (/^\d+$/.test(written)) return 'digits';
  if (nounOf(written) !== undefined && nounOf(written) === nounOf(good)) return 'article';
  if (isErgativeOf(written, good)) return 'ergative';
  if (written === `${good}a` && isKnownWord(written) && !isAuxiliary(good)) return 'article';
  // «Egun un»: «un» es castellano, pero no quiere decir «on». Ahí es una letra cambiada
  if (isSpanishWord(written) && (isTranslation(written, good) || findResemblance(written, good) !== 'typo')) return 'spanish';
  // «Sara» por «zara»: es un nombre, pero ahí no va ninguno
  const isOtherWord = isKnownWord(written) && !(isKnownProperName(written) && !isKnownProperName(good));
  const resemblance = isOtherWord ? null : findResemblance(written, good);
  if (resemblance) return resemblance;
  if (isKnownProperName(good)) return 'name';
  return isKnownWord(written) ? 'other' : 'unknown';
}

const CLEAR: WordIssue[] = ['article', 'ergative', 'typo', 'loose'];

function compare(words: string[], target: string[]): Comparison {
  /** Para cada palabra escrita, su sitio en la forma prevista. */
  const placeOf = new Map<number, number>();
  const pairs: Pair[] = [];
  const free = () => target.map((_, j) => j).filter((j) => ![...placeOf.values()].includes(j));
  const rest = () => words.map((_, i) => i).filter((i) => !placeOf.has(i));

  for (const i of rest()) {
    const j = free().find((n) => target[n] === words[i]);
    if (j !== undefined) placeOf.set(i, j);
  }
  for (const issue of CLEAR) {
    for (const i of rest()) {
      const j = free().find((n) => classify(words[i], target[n]) === issue);
      if (j === undefined) continue;
      placeOf.set(i, j);
      pairs.push({ written: words[i], good: target[j], issue });
    }
  }
  const recognized = placeOf.size;
  // Lo que queda se empareja por su sitio, si cuadra
  const leftWords = rest();
  const leftTarget = free();
  if (leftWords.length === leftTarget.length) {
    leftWords.forEach((i, n) => {
      placeOf.set(i, leftTarget[n]);
      pairs.push({ written: words[i], good: target[leftTarget[n]], issue: classify(words[i], target[leftTarget[n]]) });
    });
  }
  const missing = free().map((j) => target[j]);
  const extra = rest().map((i) => words[i]);
  const places = [...placeOf.entries()].sort(([a], [b]) => a - b).map(([, j]) => j);
  const isOrderWrong = places.some((j, n) => n > 0 && j < places[n - 1]);
  const cost = pairs.reduce((sum, p) => sum + COST[p.issue], 0) + 2 * (missing.length + extra.length) + (isOrderWrong ? 1 : 0);
  return { target, pairs, missing, extra, isOrderWrong, recognized, cost };
}

function describePair({ written, good, issue }: Pair, reveal: boolean): string | null {
  const means = findWordMeaning(good);
  const needed = means ? ` Aquí va «${means}»${reveal ? `: «${good}»` : ''}.` : '';
  switch (issue) {
    case 'digits':
      return 'Escribe el número con letras.';
    case 'article':
      if (/ak$/.test(written)) return `«${written}» lleva -ak, y aquí va ${/a$/.test(good) ? 'solo la -a' : 'sin nada'}: «${good}».`;
      return written.length > good.length ? `«${written}» lleva la -a, y aquí va sin ella${reveal ? `: «${good}»` : ''}.` : `A «${written}» le falta la -a del final${reveal ? `: «${good}»` : ''}.`;
    case 'ergative':
      return `«${show(written)}» lleva la marca -k, y aquí va sin ella${reveal ? `: «${show(good)}»` : ''}.`;
    case 'typo': {
      const letter = describeLetter(written, good);
      return letter && !reveal ? letter : `${letter ?? `«${written}» no está bien escrito.`} Se escribe «${show(good)}».`;
    }
    case 'loose':
      return describeLoose(written, good);
    case 'spanish':
      return `«${written}» está en castellano.${reveal ? ` ${isTranslation(written, good) ? 'En euskera es' : 'Aquí va'} «${show(good)}».` : ''}`;
    case 'name':
      return `El nombre que se pide es «${show(good)}».`;
    case 'other': {
      const said = findWordMeaning(written);
      return said && means && said !== means ? `«${written}» es «${said}».${needed}` : null;
    }
    case 'unknown':
      return means ? `No reconozco «${written}».${needed}` : null;
  }
}

const describeLoose = (written: string, good: string) =>
  `No reconozco «${written}». Si querías decir «${findWordMeaning(good) ?? good}», se escribe «${good}».`;

/**
 * En la conversación: una palabra que no se conoce y se parece a alguna de las que se esperan. Las que ya están
 * bien escritas en el mensaje no cuentan, así «Ni Naia naiz» no toma el nombre por «naiz».
 */
export function findIntendedWord(text: string, expected: string[]): string | null {
  const words = tokenize(text);
  const pending = expected.filter((w) => !words.includes(w));
  for (const word of words) {
    if (isKnownWord(word) || isSpanishWord(word) || /^\d+$/.test(word)) continue;
    const closest = findClosest(word, pending);
    if (closest) return closest.resemblance === 'typo' ? describeTypo(word, closest.good) : describeLoose(word, closest.good);
  }
  return null;
}

/**
 * Lee el mensaje como si las palabras que se esperan estuvieran bien escritas: «Ni Sol nais» se entiende, pero la
 * errata se dice. Solo cambia lo que está a una letra o suena igual, y nunca deja «Ni Naim» sin el nombre.
 */
export function readThroughTypos(text: string, expected: string[]): { text: string; notes: string[] } {
  const words = tokenize(text);
  const pending = new Set(expected.filter((w) => !words.includes(w)));
  const hasContent = words.filter((w) => !expected.includes(w)).length > 1;
  const notes: string[] = [];
  const read = text.replace(/\p{L}+/gu, (written) => {
    const word = written.toLowerCase();
    if (expected.includes(word) || isSpanishWord(word)) return written;
    const sameSound = [...pending].find((w) => bySound(w) === bySound(word));
    const isSafe = hasContent || sameSound !== undefined;
    const good = sameSound ?? (isKnownWord(word) || !isSafe ? undefined : [...pending].find((w) => findResemblance(word, w) === 'typo'));
    if (good === undefined) return written;
    pending.delete(good);
    const means = findWordMeaning(word);
    // «Ura» y «su» existen: se dice qué son
    notes.push(
      isKnownWord(word) && means && !isKnownProperName(word)
        ? `«${written}» es «${means}». Aquí va «${show(good)}».`
        : describeTypo(written, show(good))
    );
    return show(good);
  });
  return { text: read, notes };
}

const MAX_NOTES = 2;

export interface Diagnosis {
  textEs: string;
  /** Lo único que falla son letras: la frase está bien montada. */
  isOnlySpelling: boolean;
  /** Hay palabras que no están en la forma prevista: puede ser otra manera correcta de decirlo («Laster arte»). */
  hasOtherWords: boolean;
}

/** `reveal`: en el segundo intento se escribe también la forma buena de la palabra. */
export function diagnoseAnswer(answer: string, forms: string[], reveal = false): Diagnosis | null {
  const words = tokenize(answer);
  if (words.length === 0 || forms.length === 0) return null;
  const targets = forms.map((form) => tokenize(form));

  // «Egunon», «ira kasle bat»: las letras están, pero no los espacios
  const split = targets.find((t) => t.join('') === words.join('') && t.join(' ') !== words.join(' '));
  if (split) {
    const textEs = split.length > words.length ? 'Las letras son esas, pero va separado' : 'Las letras son esas, pero sobra un espacio';
    return { textEs: `${textEs}: «${split.join(' ')}».`, isOnlySpelling: true, hasOtherWords: false };
  }

  const best = targets.map((t) => compare(words, t)).reduce((a, b) => (b.cost < a.cost ? b : a));
  if (best.cost === 0 || best.pairs.some((p) => isErgativeOf(p.good, p.written))) return null;
  if (words.every((w) => isSpanishWord(w))) return { textEs: 'Eso está en castellano. Prueba en euskera.', isOnlySpelling: false, hasOtherWords: false };
  if (best.recognized === 0 && !best.pairs.some((p) => p.issue === 'digits')) return null;

  const notes: string[] = [];
  const isSpelling = (p: Pair) => p.issue === 'typo' || p.issue === 'loose';
  for (const pair of [...best.pairs].sort((a, b) => Number(isSpelling(b)) - Number(isSpelling(a)))) {
    const note = describePair(pair, reveal);
    // Si algo falla y no se sabe decir qué, mejor la pista del ejercicio que un aviso a medias
    if (note === null) return null;
    notes.push(note);
  }
  if (best.missing.length > 0) {
    const [word] = best.missing;
    const means = findWordMeaning(word);
    if (best.missing.length > 1) notes.push(`Vas bien, pero faltan ${best.missing.length} palabras${reveal ? `: «${best.missing.map(show).join('» y «')}»` : ''}.`);
    else if (isKnownProperName(word)) notes.push(`Falta el nombre: «${show(word)}».`);
    else notes.push(`${means ? `Falta la palabra para «${means}»` : 'Vas bien, pero falta una palabra'}${reveal ? `: «${word}»` : ''}.`);
  }
  for (const word of best.extra) notes.push(isKnownWord(word) ? `Sobra «${word}».` : `No reconozco «${word}», y aquí sobra.`);

  const isOnlySpelling = best.pairs.length > 0 && best.pairs.every(isSpelling) && best.missing.length + best.extra.length === 0 && !best.isOrderWrong;
  if (best.isOrderWrong) {
    notes.push(notes.length === 0 ? `Las palabras son esas, pero en otro orden${reveal ? `: empieza por «${show(best.target[0])}»` : ''}.` : 'Además, cambia el orden.');
  }
  const isWellPlaced = isOnlySpelling && words.length > 1;
  const hasOtherWords = best.extra.length > 0 || best.pairs.some((p) => p.issue === 'other' || p.issue === 'unknown');
  return { textEs: `${isWellPlaced ? 'El orden está bien. ' : ''}${notes.slice(0, MAX_NOTES).join(' ')}`, isOnlySpelling, hasOtherWords };
}
