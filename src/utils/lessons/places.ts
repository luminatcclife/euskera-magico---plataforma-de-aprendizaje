/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Leer de dónde es alguien: «Bilbokoa naiz», «Ni Madrilgoa naiz», «Bilbotarra naiz».
 *
 * Tras n o l conviven dos formas, «Irungoa» e «Irunekoa» (EBE, «-go / -ko»; EGLB, págs. 162-163): las dos valen.
 */

import { isCommonWord } from '../euskeraGrammar';
import { isCourseWord } from '../courseMeanings';
import type { Person } from '../personAgreement';
import { readNameClause } from './names';
import { describeTypo, findClosest } from './spelling';

export interface Place {
  /** Nombre oficial en euskera. */
  eu: string;
  es: string;
  /** «de Bilbao»: la forma que se enseña. */
  origin: string;
}

const ENTRIES: [eu: string, es: string, origin: string][] = [
  ['Bilbo', 'Bilbao', 'Bilbokoa'],
  ['Donostia', 'San Sebastián', 'Donostiakoa'],
  ['Gasteiz', 'Vitoria', 'Gasteizkoa'],
  ['Iruñea', 'Pamplona', 'Iruñekoa'],
  ['Baiona', 'Bayona', 'Baionakoa'],
  ['Barakaldo', 'Baracaldo', 'Barakaldokoa'],
  ['Basauri', 'Basauri', 'Basaurikoa'],
  ['Durango', 'Durango', 'Durangokoa'],
  ['Eibar', 'Éibar', 'Eibarkoa'],
  ['Gernika', 'Guernica', 'Gernikakoa'],
  ['Getxo', 'Guecho', 'Getxokoa'],
  ['Irun', 'Irún', 'Irungoa'],
  ['Tolosa', 'Tolosa', 'Tolosakoa'],
  ['Madril', 'Madrid', 'Madrilgoa'],
  ['Bartzelona', 'Barcelona', 'Bartzelonakoa'],
  ['Valentzia', 'Valencia', 'Valentziakoa'],
  ['Sevilla', 'Sevilla', 'Sevillakoa'],
  ['Zaragoza', 'Zaragoza', 'Zaragozakoa'],
  ['Argentina', 'Argentina', 'Argentinakoa'],
  ['Kolombia', 'Colombia', 'Kolombiakoa'],
  ['Mexiko', 'México', 'Mexikokoa'],
  ['Venezuela', 'Venezuela', 'Venezuelakoa'],
  ['Buenos Aires', 'Buenos Aires', 'Buenos Aireskoa'],
];
export const PLACES: Place[] = ENTRIES.map(([eu, es, origin]) => ({ eu, es, origin }));

/** Sin tildes, pero con la ñ: «Iruñekoa» es de Pamplona e «Irunekoa», de Irún. */
const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/(?!\u0303)\p{M}/gu, '').normalize('NFC');
const keyOf = (text: string) => plain(text).replace(/ /g, '');
const stemOf = (place: Place) => keyOf(place.origin).replace(/[kg]oa$/, '');
const BY_NAME = new Map<string, Place>([
  ...PLACES.flatMap((p) => [[keyOf(p.eu), p], [keyOf(p.es), p], [stemOf(p), p]] as const),
  // Otras maneras de escribirlos o de decirlos
  ...([['donosti', 'Donostia'], ['eibarr', 'Eibar'], ['mejico', 'Mexiko']] as const).map(([key, eu]) => [key, PLACES.find((p) => p.eu === eu)!] as const),
]);
/** Los nombres de dos palabras se leen como una. */
const join = (text: string) => text.replace(/san\s+(?=sebasti[aá]n)/gi, 'san').replace(/buenos\s+(?=aires)/gi, 'buenos');

/** El mensaje sin los lugares, para no tomar «Buenos Aires» por castellano. */
export const removePlaces = (text: string) => text.replace(/\bbuenos\s+aires/gi, 'X');

/** Un lugar dicho en castellano o en euskera, en cualquier sitio del texto: «soy de Bilbao». */
export const findPlace = (text: string): Place | undefined =>
  join(text).split(/[^\p{L}]+/u).map((w) => BY_NAME.get(keyOf(w))).find(Boolean);

export interface OriginClause {
  /**
   * `origin`: «Bilbokoa», «Bilbotarra». `bare`: «Bilbo». `from`: «Bilbotik». `in`: «Bilbon».
   * Solo `origin` dice de dónde se es.
   */
  kind: 'origin' | 'bare' | 'from' | 'in';
  person: Person | null;
  place: Place | null;
  isNegative: boolean;
  isMarkedOrder: boolean;
  /** Comentario sobre la forma, si no es la de la clase. */
  noteEs?: string;
  /** El comentario es una errata. */
  isTypo: boolean;
}

/** Terminaciones de los gentilicios: «bilbotarra», «madrildarra», «donostiarra». */
const GENTILIC = /(?:[td]arr?|iarr?|ztarr?)a?$/;
const OTHER_GENTILICS = new Set(['espainola', 'espainol', 'frantsesa', 'frantses', 'katalana', 'euskalduna', 'euskaldun', 'donostiarra', 'donostiar', 'iruindarra', 'iruñearra', 'galiziarra']);
const PRONOUNS_AND_VERBS = new Set(['ni', 'nik', 'zu', 'hura', 'naiz', 'zara', 'da', 'ez', 'bai', 'ere', 'izena', 'baina', 'euskal']);

interface Form {
  kind: OriginClause['kind'];
  place: Place | null;
  noteEs?: string;
  isTypo?: boolean;
}

function readWord(written: string): Form | null {
  const word = plain(written);
  if (PRONOUNS_AND_VERBS.has(word)) return null;
  const bare = BY_NAME.get(word);
  if (bare) return { kind: 'bare', place: bare };
  if (['herrikoa', 'hemengoa', 'hangoa'].includes(word)) return { kind: 'origin', place: null };

  const [, stem, ending] = /^(.{2,}?)(e?ko|go)(?:a)?$/.exec(word.replace(/ua$/, 'oa')) ?? [];
  const place = stem ? BY_NAME.get(stem) ?? BY_NAME.get(`${stem}${ending.startsWith('e') ? 'e' : ''}`) : undefined;
  if (place) {
    if (/ua$/.test(word)) return { kind: 'origin', place, isTypo: true, noteEs: `En muchas zonas suena así, pero se escribe «${place.origin}».` };
    if (!word.endsWith('a')) return { kind: 'origin', place, noteEs: `Lo habitual es con la -a del final: «${place.origin} naiz.»` };
    if (word === keyOf(place.origin)) return { kind: 'origin', place };
    const usesOfficialName = word.startsWith(stemOf(place));
    // «Irunekoa» y «Madrilekoa» se usan igual que las de la lista
    if (usesOfficialName && ending === 'eko' && !/[aeiou]$/.test(stemOf(place))) return { kind: 'origin', place };
    if (usesOfficialName) return { kind: 'origin', place, noteEs: `La forma habitual es «${place.origin}».` };
    return { kind: 'origin', place, noteEs: `En euskera, el nombre oficial es «${place.eu}»: «${place.origin} naiz.»` };
  }
  const closest = findClosest(written, PLACES.map((p) => p.origin));
  if (closest?.resemblance === 'typo') {
    return { kind: 'origin', place: PLACES.find((p) => p.origin === closest.good)!, isTypo: true, noteEs: describeTypo(written, closest.good) };
  }

  const [, from] = /^(.+?)(?:e?tik|dik)$/.exec(word) ?? [];
  if (from && BY_NAME.has(from)) return { kind: 'from', place: BY_NAME.get(from)! };
  const [, inside] = /^(.+?)(?:e?n)$/.exec(word) ?? [];
  if (inside && BY_NAME.has(inside)) return { kind: 'in', place: BY_NAME.get(inside)! };

  const gentilicOf = BY_NAME.get(word.replace(/(?:[td]arr?|rr?)a?$/, ''));
  const isGentilic = gentilicOf !== undefined || OTHER_GENTILICS.has(written.toLowerCase()) || (GENTILIC.test(word) && word.length >= 7 && !isCommonWord(written) && !isCourseWord(written));
  if (isGentilic) {
    return { kind: 'origin', place: null, noteEs: gentilicOf ? `Así también se dice. Con la forma de la clase: «${gentilicOf.origin} naiz.»` : 'Así también se dice. Con una ciudad es así: «Bilbokoa naiz.»' };
  }
  // «Teruelgoa»: bien montada, pero el nombre no se puede comprobar. «Etxekoa» no es una ciudad
  if (stem && word.endsWith('a') && !isCommonWord(written) && !isCourseWord(written) && !isCourseWord(stem) && !isCommonWord(stem)) {
    return { kind: 'origin', place: null, noteEs: `La frase está bien montada, pero no tengo ese lugar en la lista y no puedo comprobar cómo se escribe «${written}».` };
  }
  return null;
}

export function readOriginClause(clause: string[]): OriginClause | null {
  const words = join(clause.join(' ')).split(' ');
  for (const word of words) {
    const form = readWord(word);
    if (!form) continue;
    const { person, isNegative } = readNameClause(words);
    const lower = words.map((w) => w.toLowerCase());
    const verb = lower.indexOf('naiz');
    return {
      ...form,
      isTypo: form.isTypo ?? false,
      person,
      isNegative,
      isMarkedOrder: !isNegative && verb !== -1 && verb < words.indexOf(word),
    };
  }
  return null;
}
