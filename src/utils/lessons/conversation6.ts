/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Clase 6 · Nire lehen elkarrizketa · La conversación que cierra el bloque 1.
 * Contenido y criterio: especificaciones/2027-01-01_clase_6.md
 *
 * Saludar, el nombre y la ocupación los leen las clases 1, 2 y 3. Aquí está lo nuevo: de dónde eres, avisar de que no
 * entiendes y contestar a un café. El paso 5 usa a propósito una frase que nadie ha enseñado: de eso va el objetivo.
 */

import type { NoteKind } from '../../types';
import { findIntendedWord } from '../answerDiagnosis';
import { describeMeaning, isCourseWord } from '../courseMeanings';
import { isKnownProperName } from '../euskeraGrammar';
import { readEreClause } from '../negation';
import { FILLERS, readClauses } from '../personAgreement';
import { NUMBER_NAMES } from '../quantities';
import { findSpanishProfession, professionEs, withArticle } from '../professions';
import { readJobClause } from './jobs';
import { greetingForHour, respondLesson1 } from './lesson1';
import { findOwnName, respondLesson2 } from './lesson2';
import { respondLesson3 } from './lesson3';
import { SAYS, SPANISH, readNameClause } from './names';
import { findPlace, readOriginClause, removePlaces, type OriginClause } from './places';
import { removeOpeningSigns } from './signs';
import { tokenize } from './text';
import { answerThroughTypos } from './typos';
import type { TaskGoal, TaskTurnInput, TaskTutorTurn } from './types';

type GoalId = 'c6-g1' | 'c6-g2' | 'c6-g3' | 'c6-g4' | 'c6-g5' | 'c6-g6' | 'c6-g7';
interface Line {
  eu: string;
  es: string;
}

const COFFEE: Line = { eu: 'Kafe bat nahi duzu?', es: '¿Quieres un café?' };
/** Nadie la ha enseñado: sirve para tener que decir «Ez dut ulertzen». */
export const SURPRISE: Line = { eu: 'Zerbait hartuko dugu?', es: '¿Tomamos algo?' };

export const GOALS_6: (TaskGoal & { id: GoalId })[] = [
  { id: 'c6-g1', labelEs: 'Saludar y decir qué tal', question: { eu: 'Zer moduz?', es: '¿Qué tal?' }, exampleEu: 'Ondo, eta zu?' },
  { id: 'c6-g2', labelEs: 'Decir tu nombre', question: { eu: 'Nola duzu izena?', es: '¿Cómo te llamas?' }, exampleEu: 'Ni … naiz.' },
  { id: 'c6-g3', labelEs: 'Decir de dónde eres', question: { eu: 'Nongoa zara?', es: '¿De dónde eres?' }, exampleEu: '… naiz.' },
  { id: 'c6-g4', labelEs: 'Decir a qué te dedicas', question: { eu: 'Ni irakaslea naiz. Eta zu?', es: 'Yo soy profesor o profesora. ¿Y tú?' }, exampleEu: 'Ni … naiz.' },
  { id: 'c6-g5', labelEs: 'Avisar de que no entiendes', question: SURPRISE, exampleEu: 'Barkatu, ez ….' },
  { id: 'c6-g6', labelEs: 'Contestar si quieres un café', question: COFFEE, exampleEu: 'Kafe bat, mesedez.' },
  { id: 'c6-g7', labelEs: 'Despedirte', question: { eu: 'Agur!', es: '¡Adiós!' }, exampleEu: 'Agur!' },
];

const EXPECTED: Record<GoalId, string> = {
  'c6-g1': 'Te pregunta qué tal estás. «Ondo, eta zu?» es «bien, ¿y tú?».',
  'c6-g2': 'Te pregunta cómo te llamas: «Ni … naiz.»',
  'c6-g3': 'Te pregunta de dónde eres. Por ejemplo, «Bilbokoa naiz.» es «soy de Bilbao».',
  'c6-g4': 'Te pregunta a qué te dedicas. Por ejemplo, «Ni ikaslea naiz.» es «soy estudiante».',
  'c6-g5': 'Esa frase no la hemos visto, así que es normal no entenderla. Díselo: «Barkatu, ez ….»',
  'c6-g6': 'Te pregunta si quieres un café. Di que sí o que no: «Bai …», «Ez …».',
  'c6-g7': 'Se está despidiendo: «Agur!» o «Gero arte!»',
};
const EXPECTED_WORDS: Record<GoalId, string[]> = {
  'c6-g1': [],
  'c6-g2': [],
  'c6-g3': ['ni', 'naiz'],
  'c6-g4': [],
  'c6-g5': ['barkatu', 'ez', 'dut', 'ulertzen', 'poliki', 'mesedez'],
  'c6-g6': ['bai', 'ez', 'kafe', 'bat', 'mesedez', 'eskerrik', 'asko', 'nahi', 'dut'],
  'c6-g7': [],
};

/** Lo que se escribe en castellano, con su expresión. */
const FROM_SPANISH: [RegExp, string][] = [
  [/\b(?:perd[oó]n|perdona|disculpa|lo siento)(?!\p{L})/iu, 'Barkatu'],
  [/\bno (?:te |lo |he )?(?:entiendo|entend[ií]|entendido|comprendo)(?!\p{L})/iu, 'Ez dut ulertzen'],
  [/\bdespacio\b/i, 'Poliki'],
  [/\b(?:repite|repetir|otra vez)\b/i, 'Errepikatu'],
  [/\b(?:un )?caf[eé](?!\p{L})/iu, 'Kafe bat'],
  [/\bpor favor\b/i, 'mesedez'],
  [/\bgracias\b/i, 'Eskerrik asko'],
  [/\bde nada\b/i, 'Ez horregatik'],
  [/\bde d[oó]nde eres\b/i, 'Nongoa zara?'],
  [/\b(?:no quiero)\b/i, 'Ez dut nahi'],
];

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/* ------------------------------------------------------------------ */
/* Cómo sale una respuesta                                             */
/* ------------------------------------------------------------------ */

interface Done {
  isDone: true;
  noteEs?: string;
  noteKind?: NoteKind;
  /** Lo que el tutor repite de la respuesta antes de seguir. */
  echo?: Line;
}
interface NotYet {
  isDone: false;
  noteEs: string;
  noteKind?: NoteKind;
}
type Reading = Done | NotYet;

const done = (noteEs?: string, echo?: Line, noteKind?: NoteKind): Done => ({ isDone: true, noteEs, echo, noteKind });
const review = (noteEs: string): NotYet => ({ isDone: false, noteEs, noteKind: 'revisa' });
const offTopic = (noteEs: string): NotYet => ({ isDone: false, noteEs, noteKind: 'no-contesta' });

/** Lo que dice otra clase de la respuesta, sin la frase con la que ella seguiría. */
const fromLesson = (turn: TaskTutorTurn, goalId: string): Reading =>
  turn.coveredGoalIds.includes(goalId)
    ? done(turn.noteEs, undefined, turn.noteKind)
    : { isDone: false, noteEs: turn.noteEs ?? '', noteKind: turn.noteKind };

/* ------------------------------------------------------------------ */
/* 1 · Qué tal, 2 · nombre, 4 · ocupación                              */
/* ------------------------------------------------------------------ */

const FINE = /\b(?:ondo|ongi|primeran|ederki|bikain|pozik)\b/;
const GREETS = /^(?:kaixo|aupa|hepa|egun on|arratsalde on|gabon|gau on)(?: (?:kaixo|egun on|arratsalde on|gabon|gau on))*$/;
const ASKS_BACK = /\beta zuk?$|\beta zu\b|\bzer moduz\b/;

function readMood(input: TaskTurnInput, said: string): Reading {
  // «Gabon» por la mañana no devuelve el saludo: lo explica la clase 1
  const usual = tokenize(input.openingEu ?? greetingForHour(input.hour).eu).join(' ');
  if (GREETS.test(said) && (said.startsWith(usual) || /^(?:kaixo|aupa|hepa)/.test(said))) return { isDone: false, noteEs: 'Saludo devuelto. Falta contestar qué tal: «Ondo» es «bien».' };
  const reading = fromLesson(respondLesson1({ ...input, coveredGoalIds: ['c1-g1'] }), 'c1-g2');
  if (!reading.isDone) return reading;
  // La idea de devolver la pregunta llega tarde: aquí la conversación ya ha seguido
  const noteEs = reading.noteKind ? reading.noteEs : undefined;
  if (!ASKS_BACK.test(said)) return { ...reading, noteEs };
  return { ...reading, noteEs, echo: FINE.test(said) ? { eu: 'Ni ere ondo.', es: 'Yo también, bien.' } : { eu: 'Ni ondo.', es: 'Yo, bien.' } };
}

const MOODS = new Set(['nekatuta', 'gaizki', 'txarto', 'primeran', 'ederki', 'bikain', 'pozik', 'ongi', 'nago']);

/** Las oraciones que pueden decir un nombre: ni un lugar, ni una ocupación, ni cómo se está. */
const nameClauses = (clauses: string[][]) =>
  clauses.filter((clause) => readOriginClause(clause)?.kind !== 'origin' && !readJobClause(clause).profession && !clause.some((w) => MOODS.has(w.toLowerCase())));

function readName(input: TaskTurnInput, clauses: string[][]): Reading | null {
  const own = findOwnName(nameClauses(clauses).map(readNameClause));
  if (own && tokenize(input.text).some((t) => SPANISH.has(t))) return { isDone: false, noteEs: `En euskera sería «Ni ${own.name} naiz.»`, noteKind: 'en-castellano' };
  // Un nombre suelto vale si no hay nada más: ni «Eskerrik asko», ni «Eta Ane?», ni «Miren. Ni medikua naiz.»
  const isAlone = clauses.every((clause) => clause.every((w) => own?.name?.toLowerCase().includes(w.toLowerCase()) || FILLERS.has(w.toLowerCase()) || w.toLowerCase() === 'ni'));
  const isQuestion = input.text.replace(/(?:eta zuk?|nola duzu izena|zer moduz)\s*\?/gi, '').includes('?');
  const isPhrase = !own?.name?.split(' ').some(isKnownProperName) && describeMeaning(own?.name ?? '', '') !== null;
  const isWord = own?.isBare && (!isAlone || isQuestion || isPhrase);
  const turn = respondLesson2({ ...input, coveredGoalIds: [] });
  if (own && !isWord && turn.coveredGoalIds.includes('c2-g1')) {
    // El nombre, ya sin erratas alrededor: «Zu Sol zara.»
    const name = /^Zu (.+?) zara\./.exec(turn.eu)?.[1] ?? own.name!;
    const notes = (turn.noteEs ?? '').replace(/\s*(?:¿Quieres saber cómo se llama\?|Te señala a alguien).*$/, '').trim();
    return done(notes || undefined, { eu: `Kaixo, ${name}!`, es: `¡Hola, ${name}!` }, turn.noteKind);
  }
  // «Ondo»: se dice qué significa, más abajo
  if (!isWord && turn.noteEs?.startsWith('Prueba con') && turn.noteKind !== 'en-castellano') return null;
  const meaning = isWord || turn.coveredGoalIds.length > 0 ? describeMeaning(input.text, 'Nola duzu izena?') : null;
  return turn.coveredGoalIds.length > 0 || isWord
    ? { isDone: false, noteEs: `${meaning?.textEs ?? 'Eso no es un nombre.'} ${EXPECTED['c6-g2']}`, noteKind: 'no-contesta' }
    : { isDone: false, noteEs: turn.noteEs ?? '', noteKind: turn.noteKind };
}

/** «Zortzi ikasle», «Irakasle bat»: hablan de cuántos hay. */
const isCount = (clause: string[]) => clause.some((w) => NUMBER_NAMES.includes(w.toLowerCase()) || w.toLowerCase() === 'zenbat') && !clause.some((w) => w.toLowerCase() === 'naiz');

function readJob(input: TaskTurnInput, clauses: string[][]): Reading {
  if (clauses.some(isCount) && !clauses.some((c) => c.some((w) => w.toLowerCase() === 'naiz'))) return offTopic(`Eso habla de cuántos, no de ti. ${EXPECTED['c6-g4']}`);
  const turn = respondLesson3({ ...input, coveredGoalIds: [] });
  const jobs = clauses.map(readJobClause);
  const own = jobs.find((job) => job.profession && !job.isNegative && !job.subject && [null, 'ni'].includes(job.person));
  const isSame = own?.profession?.eu === 'irakasle';
  const echo = isSame ? { eu: 'Zu ere bai!', es: '¡Tú también!' } : own ? { eu: `Zu ${withArticle(own.profession!)} zara.`, es: `Tú eres ${professionEs(own.profession!)}.` } : undefined;
  const ere = clauses.map(readEreClause).find((clause) => clause?.who === 'ni' && clause.place !== 'last');
  if (ere && !own) {
    // «Yo soy profesora. ¿Y tú?»
    return ere.polarity === 'ez'
      ? offTopic('Eso es «yo tampoco», y te han dicho que sí: «yo también» es «Ni ere bai.»')
      : done(ere.isModel ? undefined : 'En la clase 5 usamos «Ni ere bai.»', { eu: 'Zu ere bai!', es: '¡Tú también!' });
  }
  if (turn.coveredGoalIds.includes('c3-g1')) return done(turn.noteEs, echo ?? { eu: 'Ondo.', es: 'Bien.' }, turn.noteKind);
  const denies = jobs.some((job) => job.isNegative && !job.subject && [null, 'ni'].includes(job.person)) || clauses.some((c) => /^(?:ni )?ez(?: ni)?$/i.test(c.join(' ')));
  if (denies) return done('Ya has contestado. Si quieres decir qué eres: «Ni ikaslea naiz.»', { eu: 'Ondo.', es: 'Bien.' });
  return { isDone: false, noteEs: turn.noteEs ?? '', noteKind: turn.noteKind };
}

/* ------------------------------------------------------------------ */
/* 3 · De dónde eres                                                   */
/* ------------------------------------------------------------------ */

const TUTOR_ORIGIN = 'Donostiakoa';

function readOwnOrigin(clauses: string[][], text: string): Reading | null {
  const origins = clauses.flatMap((clause) => {
    const origin = readOriginClause(clause);
    return origin ? [{ origin, words: clause.map((w) => w.toLowerCase()) }] : [];
  });
  const found = origins.find(({ origin }) => origin.kind === 'origin' && !origin.isNegative && [null, 'ni'].includes(origin.person)) ?? origins[0];
  if (!found) {
    return clauses.some((c) => /\bnongoa\b/i.test(c.join(' ')))
      ? offTopic('«Nongoa» es «de dónde»: sirve para preguntar. Al contestar, en su lugar va tu ciudad: «Bilbokoa naiz.»')
      : null;
  }
  const { origin, words } = found;
  const good = `${origin.place?.origin ?? 'Bilbokoa'} naiz.`;
  const wrongKind = describeOtherKind(origin, good);
  if (wrongKind) return wrongKind;
  if (origin.person === 'zu' || origin.person === 'hura') {
    return offTopic(`Eso dice de dónde ${origin.person === 'zu' ? 'soy yo' : 'es otra persona'}. De ti, con «naiz»: «${good}»`);
  }
  if (origin.isNegative) return offTopic('Eso dice de dónde no eres. Falta decir de dónde sí, sin «ez».');
  if (/\?/.test(text.replace(/(?:eta zuk?|nongoa zara)\s*\?/gi, ''))) return offTopic('Las palabras son esas, pero lo has escrito como pregunta. Contéstalo sin «?».');
  const verb = words.find((w) => ['zara', 'da', 'nago', 'dut'].includes(w));
  const notes = [
    origin.noteEs,
    verb ? `Con «ni», el verbo es «naiz»: «${good}»` : undefined,
    !verb && !words.includes('naiz') ? `Con la frase entera: «${good}»` : undefined,
    origin.isMarkedOrder ? `Ese orden existe, pero destaca otra cosa. El neutro lleva el verbo al final: «${good}»` : undefined,
  ].filter(Boolean);
  const echo = origin.place ? { eu: `Zu ${origin.place.origin} zara.`, es: `Eres de ${origin.place.es}.` } : { eu: 'Ondo.', es: 'Bien.' };
  return done(notes.join(' ') || undefined, echo, origin.isTypo || verb ? 'revisa' : undefined);
}

function describeOtherKind({ kind, place }: OriginClause, good: string): NotYet | null {
  if (kind === 'bare') return review(`«${place!.eu}» es solo el nombre del sitio. Para decir «de ${place!.es}», el final cambia: «${good}»`);
  if (kind === 'from') return review(`Ese final, -tik, es «desde». Para decir de dónde eres: «${good}»`);
  if (kind === 'in') return offTopic(`Ese final, -n, dice dónde estás o vives: «en ${place!.es}». Para decir de dónde eres: «${good}»`);
  return null;
}

/* ------------------------------------------------------------------ */
/* 5 · No entiendo                                                     */
/* ------------------------------------------------------------------ */

const NOT_UNDERSTOOD = /\bulert(?:zen|u)\b/;
const ASKS_AGAIN = /\b(?:errepikatu|poliki|polikiago|mantso|mantsoago|berriro|berriz)\b/;

/** «Ez dut ulertzen», en cualquier paso. Null si no habla de entender. */
function readNotUnderstood(said: string): Reading | null {
  if (!NOT_UNDERSTOOD.test(said)) return null;
  if (/\bez (?:dut|dizut|nizun|nuen)\b.*\bulert(?:zen|u)\b/.test(said)) {
    return done(/\bni ez\b/.test(said) ? 'Se entiende, pero ahí «ni» sobra: «Ez dut ulertzen.» Con «dut» se dice «nik», que verás más adelante.' : undefined);
  }
  if (/\bulert(?:zen|u) ez (?:dut|dizut)\b/.test(said)) return done('Ese orden existe, pero destaca otra cosa. El de la clase es «Ez dut ulertzen.»');
  if (/\bez naiz\b/.test(said)) return review('Casi: «naiz» es «soy». Aquí el verbo es «dut»: «Ez dut ulertzen.»');
  if (/\bez\b/.test(said) && /\bdut\b/.test(said)) return review('Las palabras son esas. «Ez» va pegado al verbo, como en «ez naiz»: «Ez dut ulertzen.»');
  if (/\bez\b/.test(said)) return review('Falta «dut», justo detrás de «ez»: «Ez dut ulertzen.»');
  return offTopic('Sin «ez», eso dice que sí lo entiendes. Para decir que no: «Ez dut ulertzen.»');
}

function readSurprise(said: string): Reading | null {
  const understood = readNotUnderstood(said);
  if (understood) return understood;
  if (ASKS_AGAIN.test(said)) return done('También sirve: pides que te lo repita. Para decir que no entiendes: «Ez dut ulertzen.»');
  if (/^(?:barkatu )?zer(?: esan duzu)?$/.test(said)) return done('«Zer?» es «¿qué?», y también sirve. Más amable: «Barkatu, ez dut ulertzen.»');
  if (/\bez dakit\b/.test(said)) return offTopic('«Ez dakit» es «no lo sé». Lo que pasa aquí es que no entiendes la frase: «Ez dut ulertzen.»');
  if (/^(?:barkatu|mesedez|barkatu mesedez)$/.test(said)) return offTopic(`Buen comienzo, pero falta decir qué pasa: «no entiendo» es «Ez dut ulertzen.»`);
  if (/^barkatu ez$/.test(said)) return review('Vas bien. Falta el resto: «Barkatu, ez dut ulertzen.»');
  if (/^(?:barkatu )?ez dut$/.test(said)) return review('Falta la última palabra, «entender»: «Ez dut ulertzen.»');
  const coffee = readCoffee(said);
  if (coffee?.isDone || /^(?:bai|ez)\b.*\bhartuko dugu$|^bai goazen$/.test(said)) {
    return done('Has contestado a «¿tomamos algo?». Si la has entendido, perfecto. Si era por salir del paso, tienes «Ez dut ulertzen».', { eu: 'Ondo.', es: 'Bien.' });
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* 6 · El café                                                         */
/* ------------------------------------------------------------------ */

interface CoffeeDone extends Done {
  wants: boolean;
  thanks: boolean;
  isOther: boolean;
}

const DRINKS: Record<string, string> = { ura: 'agua', ur: 'agua', tea: 'té', te: 'té', zukua: 'zumo', zuku: 'zumo', garagardoa: 'cerveza', garagardo: 'cerveza' };
const COFFEE_WORDS = new Set(
  'bai ez kafe kafea kafesne kafesnea bat mesedez eskerrik asko mila esker nahi dut nik ni barkatu ondo ados noski orain kaixo horregatik eta zu zuk esnearekin esnea hutsa ebakia bi gaur gero baina'.split(' ')
);

function readCoffee(saidRaw: string): (CoffeeDone | NotYet) | null {
  const said = saidRaw.replace(/\bez horregatik\b/g, '').trim();
  const words = said.split(' ').filter(Boolean);
  if (words.length === 0 || !words.every((w) => COFFEE_WORDS.has(w) || w in DRINKS)) {
    if (/\bnahi naiz\b/.test(said)) return review('Casi: «naiz» es «soy». Con «nahi», el verbo es «dut»: «Nahi dut.»');
    return /\bnahi duzu\b/.test(said) ? offTopic('Eso es la pregunta: «¿quieres un café?». Contéstala: «Bai …» o «Ez …».') : null;
  }
  const has = (word: string) => words.includes(word);
  const thanks = /\b(?:eskerrik asko|mila esker)\b/.test(said);
  const drink = words.find((w) => w in DRINKS);
  const coffee = ['kafe', 'kafea', 'kafesne', 'kafesnea'].some(has);
  const ok = (wants: boolean, noteEs?: string, noteKind?: NoteKind): CoffeeDone => ({ isDone: true, wants, thanks, isOther: !!drink && !coffee, noteEs, noteKind });

  if (has('bai') && has('ez')) return offTopic('Has dicho que sí y que no a la vez. Quédate con uno: «Bai …» o «Ez …».');
  if (/\bez nahi$/.test(said)) return review('Falta «dut», justo detrás de «ez»: «Ez dut nahi.»');
  if (/\bez nahi\b|\bnahi ez\b(?! dut)/.test(said)) return review('«Ez» va pegado al verbo, como en «ez naiz»: «Ez dut nahi.»');
  if (has('ez')) {
    if (/^ez dut$/.test(said)) return review('Falta «querer»: «Ez dut nahi.» Más corto y más amable: «Ez, eskerrik asko.»');
    if (drink) return ok(true);
    if (has('mesedez') && !thanks) return ok(false, 'Se entiende. Para rechazar algo con amabilidad, lo habitual es dar las gracias: «Ez, eskerrik asko.»');
    return ok(false, thanks || words.length > 1 ? undefined : 'Un «ez» a secas suena seco. Más amable: «Ez, eskerrik asko.»');
  }
  if (/\bbat (?:kafe|kafea)\b/.test(said)) return ok(true, '«Bat» va detrás del nombre: «Kafe bat, mesedez.»', 'revisa');
  if (/\bkafea bat\b/.test(said)) return ok(true, 'Con «bat», el nombre va sin la -a: «Kafe bat, mesedez.»', 'revisa');
  if (/\bni nahi dut\b|\bni kafe/.test(said)) return ok(true, 'Ahí «ni» sobra: «Nahi dut» ya dice que eres tú. Con «dut» se dice «nik», que verás más adelante.');
  if (/\bnahi\b/.test(said) && !has('dut')) return review('Falta «dut» detrás de «nahi»: «Nahi dut.» Más corto: «Kafe bat, mesedez.»');
  if (has('bai') || coffee || drink || /\bnahi dut\b/.test(said) || has('noski') || has('ados') || /\bbat mesedez\b/.test(said)) {
    const isShort = words.length === 1;
    return ok(true, isShort && coffee ? 'Se entiende. Entera y amable: «Kafe bat, mesedez.»' : isShort && has('bai') ? 'Más amable: «Bai, eskerrik asko.»' : undefined);
  }
  if (thanks) return offTopic('Das las gracias, pero no se sabe si es que sí o que no. Empieza por «Bai» o por «Ez».');
  if (has('mesedez')) return offTopic('«Mesedez» es «por favor». Falta decir qué quieres: «Kafe …, mesedez.»');
  return null;
}

/* ------------------------------------------------------------------ */
/* Lo que es de otro paso                                              */
/* ------------------------------------------------------------------ */

/** Una frase bien hecha que contesta a otra pregunta: qué dice. */
function describeOtherStep(clauses: string[][], goalId: GoalId): string | null {
  for (const clause of clauses) {
    const origin = readOriginClause(clause);
    if (goalId !== 'c6-g3' && origin?.kind === 'origin' && origin.place && origin.person !== null) {
      return `La frase se entiende, pero habla de dónde ${origin.person === 'ni' ? 'eres' : 'es alguien'}.`;
    }
    const job = readJobClause(clause);
    if (goalId !== 'c6-g4' && job.profession && job.person !== null) return `La frase se entiende, pero habla de a qué ${job.person === 'ni' ? 'te dedicas' : 'se dedica alguien'}.`;
    const name = nameClauses([clause]).map(readNameClause)[0];
    if (goalId !== 'c6-g2' && name?.name && name.person && name.isClear && !name.isNegative && !isCourseWord(name.name)) return `La frase está bien hecha, pero dice ${SAYS[name.person](name.name)}.`;
  }
  return null;
}

function spanishNote(text: string, goalId: GoalId): string | null {
  const isSpanish = tokenize(removePlaces(text)).some((t) => SPANISH.has(t));
  const place = goalId === 'c6-g3' && (isSpanish || /^\s*de\b/i.test(text)) ? findPlace(text) : undefined;
  if (place) return `En euskera sería «${place.origin} naiz.»`;
  const found = FROM_SPANISH.filter(([pattern]) => pattern.test(text)).map(([pattern, eu]) => ({ eu, at: text.search(pattern) })).sort((a, b) => a.at - b.at);
  if (found.length > 0) {
    const lead = goalId !== 'c6-g6' ? '' : /^\s*s[ií](?!\p{L})/iu.test(text) ? 'Bai, ' : /^\s*no(?!\p{L}| (?:quiero|entiendo))/iu.test(text) ? 'Ez, ' : '';
    const phrase = found.map(({ eu }, i) => (i > 0 || lead ? eu.charAt(0).toLowerCase() + eu.slice(1) : eu)).join(', ');
    const whole = lead ? `${lead}${phrase}` : capitalize(phrase);
    return `Te he entendido. En euskera sería «${whole}${/[?!]$/.test(whole) ? '' : '.'}»`;
  }
  if (!['c6-g3', 'c6-g5', 'c6-g6'].includes(goalId)) return null;
  if (!isSpanish && !/\b(?:quiero|caf[eé]|vale|entiendo)(?!\p{L})/iu.test(text)) return null;
  if (goalId === 'c6-g6' && /^\s*s[ií](?!\p{L})/iu.test(text)) return '«Sí» es «bai». Más completo: «Bai, eskerrik asko.»';
  if (goalId === 'c6-g6' && /^\s*no(?!\p{L})/iu.test(text)) return '«No» es «ez». Más completo: «Ez, eskerrik asko.»';
  if (goalId === 'c6-g3' && /\bsoy\b/i.test(text)) return 'Ese lugar no lo tengo en la lista, y prefiero no darte una forma sin comprobar. Con una ciudad es así: «Bilbokoa naiz.»';
  return `Prueba en euskera. ${EXPECTED[goalId]}`;
}

/* ------------------------------------------------------------------ */
/* La conversación                                                     */
/* ------------------------------------------------------------------ */

/** «Ezdut», «es dut»: lo que se oye junto se escribe separado, y «es» también es castellano. */
function readSpacing(text: string): { text: string; notes: string[] } {
  const notes: string[] = [];
  const fix = (current: string, pattern: RegExp, good: string, why: (written: string) => string) =>
    current.replace(pattern, (written) => {
      notes.push(why(written));
      return /^\p{Lu}/u.test(written) ? capitalize(good) : good;
    });
  const two = (good: string) => (written: string) => `«${written}» son dos palabras: «${good}».`;
  const isZ = () => 'En «es» va una «z», no una «s». Se escribe «ez».';
  let read = fix(text, /\be[zs]?dut\b/gi, 'ez dut', two('ez dut'));
  read = fix(read, /\bes(?=\s+(?:dut|naiz|horregatik|nahi|ulertzen)\b)|^es(?=\s*[,.!]|\s+(?:eskerrik|mesedez)\b|\s*$)/gi, 'ez', isZ);
  read = fix(read, /\beskerrikasko\b/gi, 'eskerrik asko', two('eskerrik asko'));
  read = fix(read, /\bkafebat\b/gi, 'kafe bat', two('kafe bat'));
  return { text: read, notes };
}

export function respondLesson6(input: TaskTurnInput): TaskTutorTurn {
  const pending = GOALS_6.find((g) => !input.coveredGoalIds.includes(g.id)) ?? GOALS_6[6];
  const { text, notes } = readSpacing(input.text);
  const turn = answerThroughTypos({ ...input, text }, EXPECTED_WORDS[pending.id], respond);
  if (notes.length === 0 || turn.noteKind === 'en-castellano') return turn;
  return { ...turn, noteEs: [...notes, turn.noteEs].filter(Boolean).join(' '), noteKind: turn.noteKind ?? 'revisa' };
}

function respond(input: TaskTurnInput): TaskTutorTurn {
  const { tutorName } = input;
  const text = removeOpeningSigns(input.text);
  const said = tokenize(text.replace(/[áéíóú]/gi, (v) => v.normalize('NFD')[0])).join(' ');
  const covered = new Set(input.coveredGoalIds);
  const pending = GOALS_6.find((g) => !covered.has(g.id)) ?? GOALS_6[6];
  const goalId = pending.id;
  const openingEu = input.openingEu?.split(/(?<=!)\s/)[0];
  const clauses = readClauses(text);

  const build = (lines: Line[], noteEs?: string, noteKind?: NoteKind, speakSlowly = false): TaskTutorTurn => {
    const ids = GOALS_6.map((g) => g.id).filter((id) => covered.has(id));
    return {
      eu: lines.map((l) => l.eu).join(' '),
      es: lines.map((l) => l.es).join(' '),
      coveredGoalIds: ids,
      isComplete: ids.length === GOALS_6.length,
      speakSlowly,
      noteEs: noteEs || undefined,
      noteKind,
    };
  };
  const repeat = (noteEs: string, noteKind?: NoteKind, speakSlowly = false) => build([pending.question], noteEs, noteKind, speakSlowly);
  /** Lo que viene ahora, con lo que el tutor cuenta de sí. */
  const nextLines = (isNew = true): Line[] => {
    const next = GOALS_6.find((g) => !covered.has(g.id));
    if (!next) return [{ eu: 'Gero arte!', es: '¡Hasta luego!' }];
    if (next.id === 'c6-g2' && isNew) return [{ eu: `Ni ${tutorName} naiz.`, es: `Yo soy ${tutorName}.` }, next.question];
    return [next.question];
  };

  if (!said) return repeat(EXPECTED[goalId]);

  /* Pedir que repita, en cualquier paso menos en el que se trata de eso */
  if (goalId !== 'c6-g5') {
    const understood = readNotUnderstood(said);
    if (understood?.isDone) covered.add('c6-g5');
    if (understood?.isDone || ASKS_AGAIN.test(said)) {
      return repeat(`${understood?.noteEs ?? (understood ? 'Bien dicho.' : '')} «${pending.question.eu}» es «${pending.question.es}». ${EXPECTED[goalId]}`.trim(), undefined, true);
    }
    if (understood) return repeat(understood.noteEs!, understood.noteKind);
    if (/\bez dakit\b/.test(said)) return repeat(EXPECTED[goalId]);
  }

  /* Solo devuelve la pregunta: se le contesta y se le vuelve a preguntar */
  const YOU: Line = { eu: 'Eta zu?', es: '¿Y tú?' };
  const ASKED: Partial<Record<GoalId, [RegExp, Line]>> = {
    'c6-g1': [/^(?:(?:kaixo|egun on|arratsalde on|gabon) )?(?:eta zu|zer moduz(?: zu)?)$/, { eu: 'Ni ondo.', es: 'Yo, bien.' }],
    'c6-g2': [/^(?:eta zuk?|(?:eta )?zuk? nola duzu izena|nola duzu izena|nor zara(?: zu)?)$/, { eu: `Ni ${tutorName} naiz.`, es: `Yo soy ${tutorName}.` }],
    'c6-g3': [/^(?:eta zu|(?:eta )?(?:zu )?nongoa zara(?: zu)?)$/, { eu: `Ni ${TUTOR_ORIGIN} naiz.`, es: 'Yo soy de San Sebastián.' }],
    'c6-g4': [/^(?:eta zu|zer zara(?: zu)?|(?:zu )?irakaslea zara)$/, { eu: 'Ni irakaslea naiz.', es: 'Yo soy profesor o profesora.' }],
  };
  const asked = ASKED[goalId];
  if (asked?.[0].test(said)) return build([asked[1], YOU], `Ya te ha contestado. Ahora tú. ${EXPECTED[goalId]}`);

  /* Castellano */
  const spanish = spanishNote(text, goalId);
  if (spanish && !(goalId === 'c6-g3' && /naiz$|naiz\b/.test(said) && readOwnOrigin(clauses, text)?.isDone)) return repeat(spanish, 'en-castellano');

  const coffee = ['c6-g5', 'c6-g6'].includes(goalId) ? readCoffee(said) : null;
  const READERS: Record<GoalId, () => Reading | null> = {
    'c6-g1': () => readMood({ ...input, text, openingEu }, said),
    'c6-g2': () => readName({ ...input, text }, clauses),
    'c6-g3': () => readOwnOrigin(clauses, text),
    'c6-g4': () => readJob({ ...input, text }, clauses),
    'c6-g5': () => readSurprise(said),
    'c6-g6': () => coffee,
    'c6-g7': () => fromLesson(respondLesson1({ ...input, text, openingEu, coveredGoalIds: ['c1-g1', 'c1-g2'] }), 'c1-g3'),
  };
  const reading = READERS[goalId]();

  if (reading?.isDone) {
    covered.add(goalId);
    const lines: Line[] = reading.echo ? [reading.echo] : [];
    const notes = [reading.noteEs];
    let speakSlowly = false;

    if (goalId === 'c6-g2' && /\beta zu\b|\bnola duzu izena\b/.test(said)) lines.push({ eu: `Ni ${tutorName} naiz.`, es: `Yo soy ${tutorName}.` });
    if (goalId === 'c6-g3' && /\beta zu\b|\bnongoa zara\b/.test(said)) {
      if (lines[0].eu === `Zu ${TUTOR_ORIGIN} zara.`) lines.splice(0, 1, { eu: 'Ni ere bai!', es: '¡Yo también!' });
      else lines.push({ eu: `Ni ${TUTOR_ORIGIN} naiz.`, es: 'Yo soy de San Sebastián.' });
    }

    /* Lo que ya se ha dicho de sí en el mismo mensaje no se vuelve a preguntar */
    if (['c6-g1', 'c6-g2', 'c6-g3'].includes(goalId)) {
      const isOwn = (clause: string[]) => clause.some((w) => w.toLowerCase() === 'naiz') && !clause.some((w) => w.toLowerCase() === 'ez');
      const rest = clauses.filter(isOwn);
      const name = covered.has('c6-g2') ? undefined : findOwnName(nameClauses(rest).map(readNameClause).filter((c) => c.isClear));
      if (name) {
        covered.add('c6-g2');
        lines.push({ eu: `Kaixo, ${name.name}! Ni ${tutorName} naiz.`, es: `¡Hola, ${name.name}! Yo soy ${tutorName}.` });
      }
      const origin = covered.has('c6-g3') || !covered.has('c6-g2') ? null : readOwnOrigin(rest, '');
      if (origin?.isDone) {
        covered.add('c6-g3');
        lines.push(origin.echo!);
        notes.push(origin.noteEs);
      }
      const job = covered.has('c6-g3') ? rest.map(readJobClause).find((j) => j.profession && !j.subject && j.person === 'ni') : undefined;
      if (job) {
        covered.add('c6-g4');
        lines.push({ eu: `Ondo, zu ${withArticle(job.profession!)} zara.`, es: `Bien, tú eres ${professionEs(job.profession!)}.` });
      }
    }

    // «Kafe bat, mesedez», a «¿tomamos algo?»: ya ha pedido
    const orders = goalId === 'c6-g5' && coffee?.isDone === true && /\bkafe/.test(said);
    if (orders) covered.add('c6-g6');
    if (goalId === 'c6-g5') {
      const isClear = reading.echo === undefined;
      speakSlowly = isClear;
      if (isClear) {
        lines.push({ eu: 'Barkatu! Poliki:', es: '¡Perdona! Despacio:' });
        notes.push(`«${SURPRISE.eu}» era «${SURPRISE.es}». Ahora te lo pregunta con palabras de hoy.`);
      }
    }
    if ((goalId === 'c6-g6' || orders) && coffee?.isDone) {
      if (coffee.thanks) lines.push({ eu: 'Ez horregatik!', es: '¡De nada!' });
      if (coffee.wants && !coffee.isOther) {
        lines.push({ eu: 'Bi kafe, mesedez!', es: '¡Dos cafés, por favor!' });
        notes.push('Pide dos cafés, os los tomáis y se despide. Te toca.');
      } else {
        lines.push({ eu: 'Ondo.', es: 'Bien.' });
      }
    }
    const next = nextLines();
    // Detrás de los dos puntos, en minúscula
    if (speakSlowly) next[0] = { eu: next[0].eu.charAt(0).toLowerCase() + next[0].eu.slice(1), es: next[0].es.toLowerCase() };
    return build([...lines, ...next], notes.filter(Boolean).join(' '), reading.noteKind, speakSlowly);
  }

  const elsewhere = describeOtherStep(clauses, goalId);
  if (elsewhere && reading?.noteKind !== 'revisa' && reading?.noteKind !== 'en-castellano') return repeat(`${elsewhere} ${EXPECTED[goalId]}`, 'no-contesta');
  if (reading && (reading.noteKind !== 'no-reconocido' || !describeMeaning(text, pending.question.eu))) return repeat(reading.noteEs || EXPECTED[goalId], reading.noteKind);

  const intended = findIntendedWord(text, EXPECTED_WORDS[goalId]);
  if (intended) return repeat(intended, 'revisa');
  if (findSpanishProfession(text)) return repeat(`Prueba en euskera. ${EXPECTED[goalId]}`, 'en-castellano');
  const meaning = describeMeaning(text, goalId === 'c6-g4' ? 'Eta zu?' : pending.question.eu);
  const unknown = `No reconozco «${text.trim()}»: no está en el curso, así que no puedo decirte si está bien.`;
  return repeat(`${meaning?.textEs ?? unknown} ${EXPECTED[goalId]}`, meaning && !meaning.hasUnknown ? 'no-contesta' : 'no-reconocido');
}

/** El saludo de la hora y la primera pregunta. */
export function openLesson6(hour: number): Line {
  const greeting = greetingForHour(hour);
  return { eu: `${greeting.eu} Zer moduz?`, es: `${greeting.es} ¿Qué tal?` };
}
