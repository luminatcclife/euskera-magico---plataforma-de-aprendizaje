/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Clase 4 · Zenbat ikasle? · Contar del 0 al 10 y decir cuántos hay.
 * Contenido: especificaciones/2026-12-29_clase_4.md
 *
 * «Bat irakasle» se ajusta con su regla (num-bat-detras). «Mediku bi», no: es una variante. Lo demás que no
 * encaja («Ikasle zortzi», «Zortzi ikaslea») se comenta en la conversación y no va a «Correcciones».
 */

import type { NoteKind } from '../../types';
import { describeMeaning, isCourseWord } from '../courseMeanings';
import { findIntendedWord } from '../answerDiagnosis';
import { isAuxiliary, isCommonWord } from '../euskeraGrammar';
import { checkPersonVerb } from '../personAgreement';
import {
  NUMBER_NAMES,
  SPANISH_NUMBERS,
  checkBatOrder,
  findCountedNoun,
  findMisspelledNoun,
  findSpanishNoun,
  findSpanishNumber,
  quantityEs,
  quantityEu,
  readQuantities,
  type CountedNoun,
  type Quantity,
} from '../quantities';
import { SPANISH } from './names';
import { checkOpeningSigns, removeOpeningSigns } from './signs';
import { describeTypo } from './spelling';
import { splitSentences, tokenize } from './text';
import type { ClassLesson, TaskTurnInput, TaskTutorTurn } from './types';

const noun = (eu: string): CountedNoun => findCountedNoun(eu)!.noun;
const IKASLE = noun('ikasle');
const IRAKASLE = noun('irakasle');
const MEDIKU = noun('mediku');

type CountGoalId = 'c4-g1' | 'c4-g2';

const GOALS: ClassLesson['task']['goals'] = [
  {
    id: 'c4-g1',
    labelEs: 'Decir cuántos estudiantes hay: son ocho',
    question: { eu: 'Zenbat ikasle?', es: '¿Cuántos estudiantes?' },
    exampleEu: '… ikasle.',
  },
  {
    id: 'c4-g2',
    labelEs: 'Decir cuántos profesores hay: solo una profesora',
    question: { eu: 'Zenbat irakasle?', es: '¿Cuántos profesores?' },
    exampleEu: 'Irakasle ….',
  },
  {
    id: 'c4-g3',
    labelEs: 'Preguntar tú cuántos médicos hay',
    question: { eu: 'Ander medikua da.', es: 'Ander es médico.' },
    exampleEu: 'Zenbat …?',
  },
];

const COUNTS: Record<CountGoalId, { value: number; noun: CountedNoun; expected: string }> = {
  'c4-g1': { value: 8, noun: IKASLE, expected: 'Te pregunta cuántos estudiantes hay. Son ocho: «… ikasle.»' },
  'c4-g2': { value: 1, noun: IRAKASLE, expected: 'Te pregunta cuántos profesores hay. Hay una: «Irakasle ….»' },
};
const EXPECTED_ASK = 'Ahora preguntas tú: ¿cuántos médicos hay? Empieza por «Zenbat».';

/** Lo que se sabe del grupo. Las demás profesiones, cero. */
const IN_GROUP: Record<string, { value: number; who?: string }> = {
  ikasle: { value: 8 },
  irakasle: { value: 1 },
  mediku: { value: 2 },
  sendagile: { value: 2 },
  idazle: { value: 1, who: 'Jon' },
};

/** «Zortzi lagun», «zortzi pertsona»: también dicen cuánta gente hay. */
const isPeople = ({ eu }: CountedNoun) => ['lagun', 'pertsona'].includes(eu);
/** De esto no se ha hablado: no se sabe cuántos hay. */
const isUntold = (counted: CountedNoun) => isPeople(counted) || ['gizon', 'emakume'].includes(counted.eu);
const isVerb = (word: string) => isAuxiliary(word) || ['dago', 'daude', 'zarete'].includes(word);
/** Del 2 al 10 con -ak: «los ocho» y «las ocho». */
const WITH_AK = ['biak', 'hirurak', 'laurak', 'bostak', 'seiak', 'zazpiak', 'zortziak', 'bederatziak', 'hamarrak'];
const SPANISH_ASKS = /\bcu[aá]nt[oa]s?\b|\bhay\b/i;

const withoutArticle = (counted: CountedNoun, good: string) =>
  `Con un número, «${counted.eu}» va sin la -a: «${good}»`;

/** Qué hay que cambiar en una cantidad bien contada, o null si vale. */
function findFormIssue(q: Quantity, asked: { value: number; noun: CountedNoun }): { noteEs: string; noteKind?: NoteKind } | null {
  const counted = q.noun ?? asked.noun;
  const good = `${quantityEu(q.value, counted)}.`;
  if (q.isDigits) {
    const place = q.value === 1 ? ', y va detrás' : '';
    return { noteEs: `Está bien contado. Ahora, con letras: ${q.value} es «${NUMBER_NAMES[q.value]}»${place}.`, noteKind: 'revisa' };
  }
  if (q.unknown) {
    const near = findMisspelledNoun(q.unknown);
    const note = near ? describeTypo(q.unknown, near.eu) : findIntendedWord(q.unknown, [asked.noun.eu]);
    return note
      ? { noteEs: `El número está bien. ${note}`, noteKind: 'revisa' }
      : { noteEs: `El número está bien. No reconozco «${q.unknown}», así que no sé qué cuentas.`, noteKind: 'no-reconocido' };
  }
  if (q.hasExtraBat) return { noteEs: `«Bat» es «uno», y aquí sobra: «${good}»`, noteKind: 'revisa' };
  if (q.misspelled) {
    return { noteEs: describeTypo(q.misspelled.written, q.misspelled.good), noteKind: 'revisa' };
  }
  if (!q.noun) return null;
  if (q.value === 1) {
    // «Bat irakaslea da» (uno es profesor) e «Irakaslea bat da» (de profesores, uno) contestan
    if (q.hasVerb || q.form !== 'article') return null;
    return { noteEs: q.isNounFirst ? withoutArticle(counted, good) : `«Bat» va detrás, y el nombre, sin la -a: «${good}»`, noteKind: 'revisa' };
  }
  if (q.isNounFirst) {
    // «Ikasleak zortzi dira» (los estudiantes son ocho) está bien, y «mediku bi» es una variante
    if (q.value === 2 || q.form !== 'base') return null;
    return { noteEs: `«${NUMBER_NAMES[q.value]}» va delante del nombre: «${good}» Detrás solo va «bat».`, noteKind: 'revisa' };
  }
  if (q.form === 'article') return { noteEs: withoutArticle(counted, good), noteKind: 'revisa' };
  if (q.form === 'plural') {
    return {
      noteEs: `La frase está bien hecha, pero dice «los ${quantityEs(q)}», un grupo del que ya se ha hablado. Para decir cuántos hay: «${good}»`,
      noteKind: 'no-contesta',
    };
  }
  return null;
}

type Ask =
  | { kind: 'asks'; noun: CountedNoun | null; eu: string; es: string; noteEs?: string }
  | { kind: 'issue'; noteEs: string; noteKind: NoteKind };

const answerAbout = (counted: CountedNoun): { eu: string; es: string } => {
  const { value, who } = IN_GROUP[counted.eu] ?? { value: 0 };
  if (value === 0) return { eu: 'Zero!', es: '¡Cero!' };
  const es = quantityEs({ value, noun: counted });
  return {
    eu: `${quantityEu(value, counted)}${who ? `: ${who}` : ''}.`,
    es: `${es.charAt(0).toUpperCase()}${es.slice(1)}${who ? `: ${who}` : ''}.`,
  };
};

/** Lee una pregunta por la cantidad: «Zenbat mediku?», «Bi mediku?», «Eta medikuak?». */
function readAsk(text: string): Ask | null {
  const words = tokenize(text).filter((w) => !/^[…-]+$/.test(w));
  const isQuestion = text.includes('?');
  const at = words.findIndex((w) => w.startsWith('zenbat'));
  if (at === -1) {
    const typo = findIntendedWord(text, ['zenbat']);
    if (typo) return { kind: 'issue', noteEs: typo, noteKind: 'revisa' };
    const guess = isQuestion ? readQuantities(text).find((q) => q.noun && !q.isNegative) : undefined;
    if (guess?.noun && findFormIssue(guess, { value: guess.value, noun: guess.noun }) === null && checkBatOrder(removeOpeningSigns(text)) === null) {
      const real = IN_GROUP[guess.noun.eu]?.value ?? 0;
      const answer = answerAbout(guess.noun);
      const isRight = guess.value === real;
      return {
        kind: 'asks',
        noun: guess.noun,
        eu: `${isRight ? 'Bai' : 'Ez'}, ${answer.eu.charAt(0).toLowerCase()}${answer.eu.slice(1)}`,
        es: `${isRight ? 'Sí' : 'No'}, ${answer.es.replace(/^¡?./, (c) => c.toLowerCase())}`,
        noteEs: `Así preguntas si aciertas. Para preguntar cuántos: «Zenbat ${guess.noun.eu}?»`,
      };
    }
    const about = isQuestion ? words.map(findCountedNoun).find((n) => n?.form === 'plural') : undefined;
    if (about && words.every((w) => ['eta', 'kaixo'].includes(w) || findCountedNoun(w))) {
      return { kind: 'asks', noun: about.noun, ...answerAbout(about.noun), noteEs: `Se entiende: «¿y los ${about.noun.many}?». Con lo de hoy: «Zenbat ${about.noun.eu}?»` };
    }
    return null;
  }

  const rest = words.slice(at + 1);
  const next = rest[0] ? findCountedNoun(rest[0]) : undefined;
  const found = next ?? words.map(findCountedNoun).find(Boolean);
  const mark = isQuestion ? undefined : 'Para que se lea como pregunta, añade «?» al final.';
  if (found) {
    if (next && next.form !== 'base') {
      return {
        kind: 'issue',
        noteEs: `Detrás de «zenbat», el nombre va sin ${next.form === 'plural' ? '-ak' : 'la -a'}: «Zenbat ${next.noun.eu}?»`,
        noteKind: 'revisa',
      };
    }
    // «Mediku zenbat?»: «zenbat» va delante del nombre (EH). «Medikuak zenbat dira?» está bien.
    if (!next && found.form === 'base' && !rest.some((w) => findCountedNoun(w))) {
      return { kind: 'issue', noteEs: `«Zenbat» va delante del nombre: «Zenbat ${found.noun.eu}?»`, noteKind: 'revisa' };
    }
    return { kind: 'asks', noun: found.noun, ...answerAbout(found.noun), noteEs: mark };
  }
  const other = rest.find((w) => !isVerb(w));
  // «Zenbat medikuk?»
  const marked = other?.endsWith('k') ? findCountedNoun(other.slice(0, -1)) : undefined;
  if (marked) return { kind: 'issue', noteEs: `«Zenbat» está bien puesto. A «${other}» le sobra la -k: «Zenbat ${marked.noun.eu}?»`, noteKind: 'revisa' };
  const near = other === undefined ? undefined : findMisspelledNoun(other);
  const typo = other === undefined ? null : near ? describeTypo(other, near.eu) : findIntendedWord(other, [MEDIKU.eu]);
  if (typo) return { kind: 'issue', noteEs: `«Zenbat» está bien puesto. ${typo}`, noteKind: 'revisa' };
  if (other === undefined) return { kind: 'issue', noteEs: 'Falta decir qué cuentas: «Zenbat … ?», con «mediku».', noteKind: 'no-contesta' };
  if (isCourseWord(other) || isCommonWord(other)) return { kind: 'asks', noun: null, eu: 'Zero!', es: '¡Cero!', noteEs: mark };
  return { kind: 'issue', noteEs: `«Zenbat» está bien puesto. No reconozco «${other}», así que no sé qué cuentas.`, noteKind: 'no-reconocido' };
}

export function respondLesson4({ text, coveredGoalIds }: TaskTurnInput): TaskTutorTurn {
  const said = tokenize(text).join(' ');
  const covered = new Set(coveredGoalIds);
  const pending = GOALS.find((g) => !covered.has(g.id)) ?? GOALS[2];
  const count = pending.id === 'c4-g3' ? null : COUNTS[pending.id as CountGoalId];
  const expected = count?.expected ?? EXPECTED_ASK;

  const build = (eu: string, es: string, noteEs?: string, noteKind?: NoteKind, speakSlowly = false): TaskTutorTurn => {
    const ids = GOALS.map((g) => g.id).filter((id) => covered.has(id));
    return { eu, es, coveredGoalIds: ids, isComplete: ids.length === GOALS.length, speakSlowly, noteEs, noteKind };
  };
  const repeat = (noteEs: string, noteKind?: NoteKind, speakSlowly = false) =>
    build(pending.question.eu, pending.question.es, noteEs, noteKind, speakSlowly);
  /** Sigue con lo que quede pendiente, o se despide. */
  const goOn = (eu: string, es: string, noteEs?: string) => {
    const next = GOALS.find((g) => !covered.has(g.id));
    if (!next) return build(`${eu} Agur! Gero arte!`, `${es} ¡Adiós! ¡Hasta luego!`, noteEs);
    const nextNote = next.id === 'c4-g3' ? EXPECTED_ASK : undefined;
    const isSecond = next.id === 'c4-g2' && !eu.endsWith('!');
    return build(
      `${eu} ${isSecond ? 'Eta zenbat irakasle?' : next.question.eu}`,
      `${es} ${isSecond ? '¿Y cuántos profesores?' : next.question.es}`,
      [noteEs, nextNote].filter(Boolean).join(' ') || undefined
    );
  };

  if (/\b(?:errepikatu|poliki|mantso)\b/.test(said)) return repeat(expected, undefined, /\b(?:poliki|mantso)\b/.test(said));
  if (/\bez dakit\b/.test(said)) return repeat(expected);

  // «Zortzi ikasle, eta zenbat mediku?»: lo que afirma va aparte de lo que pregunta
  const stated = splitSentences(text.replace(/,?\s+(?=eta zenbat)/i, '. ')).filter((s) => !s.includes('?')).join(' ');
  const quantities = readQuantities(count ? stated : text);

  /* Castellano, también mezclado: «ocho estudiantes», «zortzi estudiantes» */

  const spanishNumber = findSpanishNumber(text);
  const spanishNoun = findSpanishNoun(text);
  if (SPANISH_ASKS.test(text) || spanishNumber !== undefined || spanishNoun || tokenize(text).some((t) => SPANISH.has(t))) {
    if (!count) {
      return repeat(
        (SPANISH_ASKS.test(text) || /\bzenbat/.test(said)) && spanishNoun
          ? `Te he entendido. En euskera sería «Zenbat ${spanishNoun.eu}?»`
          : `Prueba en euskera. ${expected}`,
        'en-castellano'
      );
    }
    const value = spanishNumber ?? quantities[0]?.value;
    const counted = spanishNoun ?? quantities[0]?.noun ?? count.noun;
    if (value === undefined || SPANISH_ASKS.test(text)) return repeat(`Prueba en euskera. ${expected}`, 'en-castellano');
    const good = `«${quantityEu(value, counted)}.»`;
    const isRight = value === count.value && counted === count.noun;
    return repeat(isRight ? `Te he entendido. En euskera sería ${good}` : `En euskera, eso sería ${good} ${expected}`, 'en-castellano');
  }

  /* Contestar cuántos hay */

  if (count) {
    const answers = (goal: { value: number; noun: CountedNoun }, needsNoun = false) =>
      quantities.filter(
        (q) =>
          !q.isNegative && q.value === goal.value &&
          (q.noun ? q.noun === goal.noun || (goal.value > 1 && isPeople(q.noun)) : !needsNoun)
      );
    const right = answers(count);
    const issues = right.map((q) => findFormIssue(q, count));
    const good = right[issues.indexOf(null)];
    if (good) {
      covered.add(pending.id);
      const second = COUNTS['c4-g2'];
      const both = count !== second && answers(second, true).some((q) => findFormIssue(q, second) === null);
      if (both) covered.add('c4-g2');
      const ask = readAsk(text);
      const model = quantityEu(count.value, count.noun);
      const note = good.noun ? undefined : `Con la frase entera: «${model}.»`;
      const echo = {
        eu: `Bai, ${model.charAt(0).toLowerCase()}${model.slice(1)}${both ? ' eta irakasle bat' : ''}.`,
        es: `Sí, ${quantityEs(count)}${both ? ' y una profesora' : ''}.`,
      };
      // «Zortzi ikasle. Eta zenbat mediku?»: contesta y pregunta
      if (ask?.kind === 'asks' && ask.noun && ![IKASLE, IRAKASLE].includes(ask.noun)) {
        covered.add('c4-g3');
        return goOn(`${echo.eu} ${ask.eu}`, `${echo.es} ${ask.es}`, note);
      }
      return goOn(echo.eu, echo.es, note);
    }
    if (issues[0]) return repeat(issues[0].noteEs, issues[0].noteKind);
    if (!stated && !/zenbat/.test(said) && readQuantities(text).some((q) => q.value === count.value && (!q.noun || q.noun === count.noun))) {
      return repeat('Está bien contado, pero lo has escrito como pregunta. Contéstalo sin «?».', 'no-contesta');
    }
    // «Bakarra»: una sola
    if (count.value === 1 && quantities.length === 0 && !text.includes('?') && /\bbakarra?\b/.test(said)) {
      covered.add(pending.id);
      return goOn('Bai, irakasle bat.', 'Sí, una profesora.', '«Bakarra» es «solo una». Con lo de hoy: «Irakasle bat.»');
    }
    if (count.value === 8 && quantities.some((q) => q.value === 7) && /\bane\b/.test(said)) {
      return repeat('Siete y Ane: eso es. ¿Cuántos son en total?', 'no-contesta');
    }
    const withAk = WITH_AK.findIndex((form) => new RegExp(`\\b${form}\\b`).test(said));
    if (withAk !== -1) {
      const es = SPANISH_NUMBERS[withAk + 2];
      return repeat(`«${WITH_AK[withAk]}» lleva -ak: es «los ${es}» o, en la hora, «las ${es}». Para contar, el número va solo. ${expected}`, 'no-contesta');
    }
    if (/\p{L}{3,}rik\b/u.test(said)) return repeat(`Con «ez» y «-rik» se dice que no hay ninguno. ${expected}`, 'no-contesta');
  }

  /* Preguntar */

  const ask = readAsk(text);
  if (ask?.kind === 'issue' && !count) return repeat(ask.noteEs, ask.noteKind);
  if (ask?.kind === 'asks' && !count && ask.noun && [IKASLE, IRAKASLE].includes(ask.noun)) {
    return repeat(`Bien preguntado, pero eso ya lo sabemos: «${ask.eu}» Pregunta por los médicos.`, 'no-contesta');
  }
  if (ask?.kind === 'asks' && ask.noun && isUntold(ask.noun)) {
    return repeat(`Está bien preguntado, pero de eso no hemos hablado. ${expected}`, 'no-contesta');
  }
  if (ask?.kind === 'asks' && (!count || (ask.noun && ![IKASLE, IRAKASLE].includes(ask.noun)))) {
    covered.add('c4-g3');
    return goOn(ask.eu, ask.es, ask.noteEs);
  }
  if (ask && count) return repeat(`Esa es una pregunta. Ahora te toca contestar. ${expected}`, 'no-contesta');

  /* No contesta a lo que se preguntaba: se dice qué significa, sin marcarlo como error */

  if (!count && quantities.length > 0) {
    return repeat(`Eso dice cuántos hay. ${expected}`, 'no-contesta');
  }
  if (!count && /\p{L}{3,}rik\b/u.test(said)) {
    return repeat(`Con «-rik» se pregunta si hay alguno, no cuántos. ${expected}`, 'no-contesta');
  }
  const other = quantities.find((q) => !q.isNegative);
  if (count && other) {
    if (other.misspelled) return repeat(`${describeTypo(other.misspelled.written, other.misspelled.good)} ${expected}`, 'revisa');
    const unknown = tokenize(text).filter((w) => !isCourseWord(w) && !isCommonWord(w) && !isAuxiliary(w) && !/^\d+$/.test(w) && !findCountedNoun(w));
    if (!other.noun && unknown.length > 0) return repeat(`No reconozco «${unknown.join(' ')}», así que no sé qué cuentas. ${expected}`, 'no-reconocido');
    return repeat(`Eso dice «${quantityEs(other)}». ${expected}`, 'no-contesta');
  }
  if (quantities.some((q) => q.isNegative)) return repeat(`Has dicho cuántos no son. ${expected}`, 'no-contesta');
  if (count && tokenize(text).every((w) => findCountedNoun(w)?.noun === count.noun)) {
    return repeat(`Falta decir cuántos. ${expected}`, 'no-contesta');
  }

  const intended = findIntendedWord(text, count ? [NUMBER_NAMES[count.value], count.noun.eu, 'dira', 'daude'] : ['zenbat', MEDIKU.eu]);
  if (intended) return repeat(intended, 'revisa');
  const meaning = describeMeaning(text, pending.question.eu);
  // En el último objetivo pregunta el alumno: no hay nada que contestar
  const told = count ? meaning?.textEs : meaning?.textEs.replace(/,? pero no contestan? a «[^»]*»/, '');
  const unknown = `No reconozco «${text.trim()}»: no está en el curso, así que no puedo decirte si está bien.`;
  return repeat(`${told ?? unknown} ${expected}`, meaning && !meaning.hasUnknown ? 'no-contesta' : 'no-reconocido');
}

const PRODUCTION: ClassLesson['production'] = [
  {
    id: 'c4-prod-1',
    promptEs: 'Escribe en euskera: «Diez casas».',
    thinkStepsEs: [
      'Busco el número y decido dónde va.',
      '«Casas» es plural en castellano. ¿Se nota eso aquí en euskera?',
    ],
    accepted: ['Hamar etxe'],
    hintsEs: ['El número va delante, y el nombre, como en el diccionario.', '«Diez» es «hamar», y «etxe» va tal cual, sin la -a.'],
    explanationEs: 'Hamar etxe. El nombre no cambia: ni -a ni marca de plural.',
  },
  {
    id: 'c4-prod-2',
    promptEs: 'Escribe en euskera: «Una profesora».',
    thinkStepsEs: [
      '¿Qué número hay detrás de «una»?',
      '¿Va en el mismo sitio que los demás números?',
      '¿Cómo queda el nombre cuando lleva un número?',
    ],
    accepted: ['Irakasle bat'],
    hintsEs: ['«Bat» no va en el sitio de los demás números, y el nombre va como en el diccionario.', 'Primero «irakasle», sin la -a, y después «bat».'],
    explanationEs: 'Irakasle bat. Vale para «un profesor» y para «una profesora».',
  },
  {
    id: 'c4-prod-3',
    promptEs: 'Escribe en euskera: «¿Cuántos médicos?».',
    thinkStepsEs: [
      '¿Qué palabra pregunta por una cantidad?',
      'Hace el trabajo de un número. ¿Dónde la pongo?',
      '¿Cómo queda entonces el nombre?',
    ],
    accepted: ['Zenbat mediku'],
    marked: [
      { forms: ['Zenbat sendagile'], commentEs: '«Sendagile» también es «médico». En la clase usamos «mediku»: «Zenbat mediku?»' },
      {
        forms: ['Zenbat mediku dira', 'Zenbat mediku daude', 'Zenbat mediku dago'],
        commentEs: 'Con verbo también se dice. Hoy basta con «Zenbat mediku?»',
      },
    ],
    hintsEs: ['La palabra de pregunta va delante, como los números, y el nombre, como en el diccionario.', '«Cuántos» es «zenbat», y «mediku» va sin la -a.'],
    explanationEs: 'Zenbat mediku? Detrás de «zenbat», el nombre va igual que detrás de un número.',
  },
];

export const LESSON_4: ClassLesson = {
  id: 'c4',
  number: 4,
  titleEu: 'Zenbat ikasle?',
  titleEs: 'Contar del 0 al 10',
  minutes: { inicio: '4 min', input: '9 min', forma: '10 min', tarea: '7 min', retro: '3 min', cierre: '3 min' },
  introEs: 'Hoy vas a contar del 0 al 10, decir cuántos hay y descubrir qué número no se pone como los demás.',
  objectiveIds: ['obj-zenbat'],
  retrieval: [
    {
      id: 'c4-rec-1',
      promptEs: 'Quieres saber si Miren es profesora. ¿Qué le preguntas?',
      options: [
        { id: 'a', label: 'Nor da hura?', isCorrect: false },
        { id: 'b', label: 'Zu irakaslea zara?', isCorrect: true },
        { id: 'c', label: 'Ni irakaslea naiz.', isCorrect: false },
      ],
      hintEs: 'Hablas con ella: busca «zu».',
      explanationEs: '«Zu irakaslea zara?» es «¿tú eres profesora?».',
    },
    {
      id: 'c4-rec-2',
      promptEs: '«Mediku» es la palabra del diccionario. ¿Cómo se dice «el médico»?',
      options: [
        { id: 'a', label: 'a mediku', isCorrect: false },
        { id: 'b', label: 'mediku', isCorrect: false },
        { id: 'c', label: 'medikua', isCorrect: true },
      ],
      hintEs: '«El» va pegado, y al final.',
      explanationEs: 'Mediku + a: «medikua». Hoy verás cuándo esa -a desaparece.',
    },
  ],
  retrievalOnlyOnRepeat: false,
  keyExpressions: [
    {
      titleEs: 'Del uno al cinco',
      introEs: 'Escucha cada número y repítelo en voz alta. No hace falta memorizarlos todavía: van a salir muchas veces.',
      items: [
        { eu: 'bat', es: 'uno' },
        { eu: 'bi', es: 'dos' },
        { eu: 'hiru', es: 'tres' },
        { eu: 'lau', es: 'cuatro' },
        { eu: 'bost', es: 'cinco' },
      ],
    },
    {
      titleEs: 'Del seis al diez, y el cero',
      introEs: 'Los otros cinco, y el cero para acabar.',
      items: [
        { eu: 'sei', es: 'seis' },
        { eu: 'zazpi', es: 'siete' },
        { eu: 'zortzi', es: 'ocho' },
        { eu: 'bederatzi', es: 'nueve' },
        { eu: 'hamar', es: 'diez' },
        { eu: 'zero', es: 'cero' },
      ],
    },
    {
      titleEs: 'Preguntar cuántos hay',
      introEs: 'Con una palabra nueva y las de la clase 3 ya puedes preguntarlo.',
      items: [
        { eu: 'Zenbat?', es: '¿Cuántos? / ¿Cuántas?', useEs: 'La misma palabra para las dos' },
        { eu: 'Zenbat ikasle?', es: '¿Cuántos estudiantes?', useEs: 'Es «ikasle», como en el diccionario, sin la -a' },
        { eu: 'Hiru ikasle.', es: 'Tres estudiantes.', useEs: 'Para contestar, el número y «ikasle»' },
      ],
    },
  ],
  modelText: {
    titleEu: 'Zenbat ikasle?',
    titleEs: '¿Cuántos estudiantes?',
    introEs: 'Va a empezar un curso de euskera. Miren es la profesora, y Ander le ayuda a contar a los estudiantes. Escúchalo y léelo.',
    sentences: [
      {
        id: 'c4-t1',
        speaker: 'Miren',
        eu: 'Kaixo, Ander! Zenbat ikasle?',
        es: '¡Hola, Ander! ¿Cuántos estudiantes?',
        words: [
          { eu: 'Kaixo,', es: 'hola' },
          { eu: 'Ander!', es: 'Ander (nombre)' },
          { eu: 'Zenbat', es: 'cuántos' },
          { eu: 'ikasle?', es: 'estudiantes' },
        ],
        explainEs: 'Miren pregunta cuántos estudiantes hay. No hace falta un verbo, igual que en castellano: «¿cuántos estudiantes?».',
        whyEs: '«Zenbat» pregunta por una cantidad y va delante del nombre. Vale para «cuántos» y para «cuántas».',
      },
      {
        id: 'c4-t2',
        speaker: 'Ander',
        eu: 'Bat, bi, hiru, lau, bost, sei, zazpi. Zazpi ikasle!',
        es: 'Uno, dos, tres, cuatro, cinco, seis, siete. ¡Siete estudiantes!',
        words: [
          { eu: 'Bat,', es: 'uno' },
          { eu: 'bi,', es: 'dos' },
          { eu: 'hiru,', es: 'tres' },
          { eu: 'lau,', es: 'cuatro' },
          { eu: 'bost,', es: 'cinco' },
          { eu: 'sei,', es: 'seis' },
          { eu: 'zazpi.', es: 'siete' },
          { eu: 'Zazpi', es: 'siete' },
          { eu: 'ikasle!', es: 'estudiantes' },
        ],
        explainEs: 'Ander los cuenta uno a uno y da el total. Primero el número y después «ikasle».',
      },
      {
        id: 'c4-t3',
        speaker: 'Miren',
        eu: 'Eta Ane?',
        es: '¿Y Ane?',
        words: [
          { eu: 'Eta', es: 'y' },
          { eu: 'Ane?', es: 'Ane (nombre)' },
        ],
        explainEs: 'Miren ve que falta alguien. «Eta Ane?» es «¿y Ane?», como en la clase 3: aquí quiere decir «¿has contado a Ane?».',
      },
      {
        id: 'c4-t4',
        speaker: 'Ander',
        eu: 'Ane ikaslea da?',
        es: '¿Ane es estudiante?',
        words: [
          { eu: 'Ane', es: 'Ane (nombre)' },
          { eu: 'ikaslea', es: 'estudiante' },
          { eu: 'da?', es: 'es' },
        ],
        explainEs: 'Ander no sabía que Ane es estudiante. Fíjate: al decir qué es Ane, «ikaslea» lleva la -a. Al contar, no la llevaba.',
      },
      {
        id: 'c4-t5',
        speaker: 'Miren',
        eu: 'Bai. Zortzi ikasle.',
        es: 'Sí. Ocho estudiantes.',
        words: [
          { eu: 'Bai.', es: 'sí' },
          { eu: 'Zortzi', es: 'ocho' },
          { eu: 'ikasle.', es: 'estudiantes' },
        ],
        explainEs: 'Con Ane son uno más: de «zazpi», siete, a «zortzi», ocho.',
      },
      {
        id: 'c4-t6',
        speaker: 'Ander',
        eu: 'Eta irakasle bat: zu!',
        es: '¡Y una profesora: tú!',
        words: [
          { eu: 'Eta', es: 'y' },
          { eu: 'irakasle', es: 'profesora' },
          { eu: 'bat:', es: 'una' },
          { eu: 'zu!', es: 'tú' },
        ],
        explainEs: '«Bat» es «uno», y también «un» y «una». ¿Has visto dónde está? Lo descubrirás en «La regla».',
      },
    ],
  },
  comprehension: [
    {
      id: 'c4-comp-1',
      promptEs: '¿Cuántos estudiantes hay al final?',
      options: [
        { id: 'a', label: 'Siete', isCorrect: false },
        { id: 'b', label: 'Ocho', isCorrect: true },
        { id: 'c', label: 'Nueve', isCorrect: false },
      ],
      hintEs: 'Mira lo que dice Miren después de «Bai».',
      explanationEs: '«Zortzi ikasle»: los siete de Ander y Ane.',
    },
    {
      id: 'c4-comp-2',
      promptEs: '¿Por qué cambia la cuenta?',
      options: [
        { id: 'a', label: 'Porque Ander no había contado a Ane', isCorrect: true },
        { id: 'b', label: 'Porque Ane es profesora', isCorrect: false },
        { id: 'c', label: 'Porque Ander se cuenta a sí mismo', isCorrect: false },
      ],
      hintEs: 'Mira qué pregunta Ander sobre Ane.',
      explanationEs: '«Ane ikaslea da?» «Bai.» Ane también es estudiante.',
    },
    {
      id: 'c4-comp-3',
      promptEs: '¿Quién es «irakasle bat»?',
      options: [
        { id: 'a', label: 'Ane', isCorrect: false },
        { id: 'b', label: 'Ander', isCorrect: false },
        { id: 'c', label: 'Miren', isCorrect: true },
      ],
      hintEs: 'Ander termina la frase con «zu». ¿Con quién habla?',
      explanationEs: 'Ander se lo dice a Miren: «una profesora: tú».',
    },
  ],
  formTitleEs: '¿Dónde va el número?',
  discovery: {
    id: 'c4-descubrir',
    promptEs: 'Mira dónde está el número en cada fila. ¿Cuál no va como los demás?',
    table: {
      captionEs: 'Casas contadas en castellano y en euskera',
      headersEs: ['Castellano', 'Euskera'],
      rows: [
        [
          { text: 'una casa', lang: 'es' },
          { text: 'etxe bat', lang: 'eu', strong: 'bat' },
        ],
        [
          { text: 'dos casas', lang: 'es' },
          { text: 'bi etxe', lang: 'eu', strong: 'bi' },
        ],
        [
          { text: 'tres casas', lang: 'es' },
          { text: 'hiru etxe', lang: 'eu', strong: 'hiru' },
        ],
        [
          { text: 'diez casas', lang: 'es' },
          { text: 'hamar etxe', lang: 'eu', strong: 'hamar' },
        ],
      ],
    },
    options: [
      { id: 'a', label: 'El uno: va detrás', isCorrect: true },
      { id: 'b', label: 'El diez: va delante', isCorrect: false },
      { id: 'c', label: 'Ninguno: van todos delante', isCorrect: false },
    ],
    hintEs: 'Compara la primera fila con las otras tres.',
    explanationEs: '«Bat» va detrás del nombre. Los demás números van delante, como en castellano.',
    noticeEs: 'Mira ahora «etxe»: es igual en las cuatro filas. Ni -a ni marca de plural. El número ya dice cuántas son.',
  },
  ruleCard: {
    titleEs: 'El número y su sitio',
    points: [
      { labelEs: 'Uno: detrás', exampleEu: 'etxe bat', detailEs: 'Una casa. «Bat» es «uno», «un» y «una».' },
      { labelEs: 'Los demás: delante', exampleEu: 'bi etxe, hamar etxe', detailEs: 'Dos casas, diez casas. Igual que en castellano.' },
      {
        labelEs: 'El nombre no cambia',
        exampleEu: 'Zortzi ikasle.',
        detailEs: 'Con un número, la -a de la clase 3 no aparece: «ikasle», y no «ikaslea».',
      },
    ],
    formsCaptionEs: 'Preguntar y responder',
    forms: [
      { caseEs: '¿Cuántas casas?', exampleEu: 'Zenbat etxe?' },
      { caseEs: 'Una casa', exampleEu: 'Etxe bat' },
      { caseEs: 'Seis casas', exampleEu: 'Sei etxe' },
    ],
    extendedEs: [
      'También oirás «etxe bi», con el «dos» detrás, sobre todo en el oeste. No es un error: «bi» puede ir en los dos sitios. «Bat», solo detrás.',
      'Con -ak, «bi etxeak» es «las dos casas», un grupo del que ya se ha hablado. Para contar, «bi etxe».',
      'En el norte y en Navarra, «cinco» es también «bortz». El curso usa «bost».',
    ],
  },
  sounds: [{ letter: 'tz', howEs: 'Una t y la z de «zu», en un solo golpe.', words: ['zortzi', 'bederatzi'] }],
  practice: [
    {
      id: 'c4-p1',
      promptEs: 'Sigue la cuenta: «sei, zazpi, zortzi, ___».',
      thinkStepsEs: [
        'Digo la cuenta en voz alta desde el principio, sin saltarme ninguno.',
        '¿Cuál es el último que leo? Busco el que viene después.',
      ],
      options: [
        { id: 'a', label: 'hamar', isCorrect: false },
        { id: 'b', label: 'bederatzi', isCorrect: true },
        { id: 'c', label: 'bost', isCorrect: false },
      ],
      hintEs: 'Seis, siete, ocho… Es el número más largo de los once.',
      explanationEs: 'Sei, zazpi, zortzi, bederatzi: seis, siete, ocho, nueve.',
    },
    {
      id: 'c4-p2',
      promptEs: '¿Cómo se dice «una casa»?',
      thinkStepsEs: [
        '«Una casa» y «la casa» no son lo mismo. ¿Cuál me piden?',
        'Ese número, ¿va delante o detrás del nombre? Recuerdo la tabla.',
      ],
      options: [
        { id: 'a', label: 'bat etxe', isCorrect: false },
        { id: 'b', label: 'etxea', isCorrect: false },
        { id: 'c', label: 'etxe bat', isCorrect: true },
      ],
      hintEs: '«Uno» es el que no va como los demás.',
      explanationEs: '«Etxe bat»: «bat» va detrás. «Etxea» es «la casa».',
    },
    {
      id: 'c4-p3',
      promptEs: '¿Cómo se dice «cuatro médicos»?',
      thinkStepsEs: [
        'Este número, ¿va delante o detrás del nombre?',
        'Miro el final del nombre: ¿cambia cuando lleva un número?',
      ],
      options: [
        { id: 'a', label: 'lau mediku', isCorrect: true },
        { id: 'b', label: 'mediku lau', isCorrect: false },
        { id: 'c', label: 'lau medikua', isCorrect: false },
      ],
      hintEs: 'El número va delante. ¿Y la -a, con un número?',
      explanationEs: '«Lau mediku»: el número delante y el nombre tal cual, sin la -a.',
    },
    {
      id: 'c4-p4',
      promptEs: '¿Cómo suena la tz de «zortzi»?',
      thinkStepsEs: [
        'Recuerdo cómo sonaba «zortzi» en la clase y lo digo en voz alta.',
        '¿La z del euskera suena como la del castellano?',
      ],
      options: [
        { id: 'a', label: 'Como la z de «zapato»', isCorrect: false },
        { id: 'b', label: 'Como una t sola', isCorrect: false },
        { id: 'c', label: 'Como una t y la z de «zu», juntas', isCorrect: true },
      ],
      hintEs: 'Vuelve a mirar «Un sonido», justo encima.',
      explanationEs: 'Las dos letras forman un solo sonido.',
    },
  ],
  production: PRODUCTION,
  extension: {
    id: 'c4-reto',
    promptEs: 'Después de «hamar» (10) los números se montan con piezas: «hamabi» es 12 y «hamahiru», 13. ¿Qué número es «hamabost»?',
    options: [
      { id: 'a', label: '5', isCorrect: false },
      { id: 'b', label: '15', isCorrect: true },
      { id: 'c', label: '50', isCorrect: false },
    ],
    hintEs: 'Separa la primera pieza, «hama-». ¿Qué número queda detrás?',
    explanationEs: '«Hama-» es diez y «bost», cinco: quince. Los verás en la clase 7.',
  },
  evidenceItemIds: ['c4-rec-1', 'c4-rec-2', 'c4-p1', 'c4-p2', 'c4-p3', ...PRODUCTION.map((p) => p.id)],
  task: {
    titleEs: '¿Cuántos hay?',
    instructionsEs:
      'Habláis del curso de euskera: hay ocho estudiantes y una profesora. Di cuántos hay, con los números en letras. Ander, que también está allí, es médico: al final, pregunta tú cuántos médicos hay.',
    goalsTitleEs: 'En esta conversación:',
    goals: GOALS,
    doneEs: 'Ya sabes decir cuántos hay y preguntarlo. Ahora revisa lo esencial de lo que has escrito.',
    placeholder: 'Ej.: … ikasle.',
    opening: () => ({ eu: `Kaixo! ${GOALS[0].question.eu}`, es: `¡Hola! ${GOALS[0].question.es}` }),
    respond: respondLesson4,
  },
  phrases: [
    { eu: 'Zenbat …?', es: '¿Cuántos…? / ¿Cuántas…?', insert: 'Zenbat …?' },
    { eu: '… bat', es: 'un… / una…', insert: '… bat' },
    { eu: 'ikasle', es: 'estudiante, estudiantes', insert: 'ikasle' },
    { eu: 'irakasle', es: 'profesor, profesora', insert: 'irakasle' },
    { eu: 'mediku', es: 'médico, médica', insert: 'mediku' },
    { eu: 'bat, bi, hiru, lau, bost', es: 'uno, dos, tres, cuatro, cinco', insert: '' },
    { eu: 'sei, zazpi, zortzi, bederatzi, hamar', es: 'seis, siete, ocho, nueve, diez', insert: '' },
  ],
  usesErgative: false,
  checkSentence: (sentence) =>
    checkPersonVerb(removeOpeningSigns(sentence)) ?? checkBatOrder(removeOpeningSigns(sentence)) ?? checkOpeningSigns(sentence),
  noCorrectionsEs:
    'No hay nada que ajustar. Hoy se revisan tres cosas: que «bat» vaya detrás, que la persona y el verbo vayan juntos (ni – naiz) y los signos ? y !. Si tienes otras dudas, apúntalas en «Duda para luego».',
  help: {
    inicio: [
      'Primero, dos preguntas para recordar la clase 3. Fallar aquí también ayuda.',
      'Ejemplo de lo que dirás hoy: «Zortzi ikasle» (ocho estudiantes).',
      'En castellano: hoy aprendes los números del 0 al 10 y dónde se pone cada uno.',
    ],
    input: [
      'Ve de una en una: escucha el número y dilo en voz alta. No hay que memorizar nada.',
      'En «Frase a frase» tienes qué significa cada palabra. En la conversación, toca una palabra para ver qué significa o pulsa «Traducir» debajo de una frase para verla en castellano.',
      'En castellano: Ander cuenta siete estudiantes, pero le falta Ane. Son ocho, y una profesora, que es Miren.',
    ],
    forma: [
      'Fíjate solo en si el número está delante o detrás de «etxe».',
      'Ejemplo: «bi etxe» es «dos casas» y «etxe bat», «una casa».',
      'En castellano: todos los números van delante, menos el uno. Y el nombre se queda sin la -a.',
    ],
    tarea: [
      'Responde solo a lo último que te han dicho.',
      'Abre «Frases útiles»: ahí tienes los números y las palabras que necesitas.',
      'En castellano: di «Zortzi ikasle», después «Irakasle bat» y, para preguntar por los médicos, «Zenbat mediku?».',
    ],
    retro: [
      'Mira dónde has puesto «bat».',
      'Ejemplo: «etxe bat», con «bat» detrás.',
      'En castellano: primero el nombre y después «bat». Al segundo intento verás la forma correcta.',
    ],
    cierre: [
      'Elige cómo te ves con el objetivo. No cambia tu progreso.',
      'Ejemplo: si has necesitado mirar los números, puedes elegir «Casi».',
      'En castellano: pulsa «Terminar la clase». Los números y las frases de hoy entrarán en tu repaso.',
    ],
  },
  vocabulary: [
    { eu: 'zero', es: 'cero' },
    { eu: 'bat', es: 'uno, un, una' },
    { eu: 'bi', es: 'dos' },
    { eu: 'hiru', es: 'tres' },
    { eu: 'lau', es: 'cuatro' },
    { eu: 'bost', es: 'cinco' },
    { eu: 'sei', es: 'seis' },
    { eu: 'zazpi', es: 'siete' },
    { eu: 'zortzi', es: 'ocho' },
    { eu: 'bederatzi', es: 'nueve' },
    { eu: 'hamar', es: 'diez' },
    { eu: 'zenbat', es: 'cuántos, cuántas' },
  ],
  theory: [
    {
      area: 'Gramática',
      points: [
        {
          ruleId: 'num-bat-detras',
          titleEs: 'Con un número, el nombre no cambia',
          textEs: 'Ni la «-a» del artículo ni marca de plural: «zortzi» ya dice cuántos son.',
          example: { eu: 'Zortzi ikasle.', es: 'Ocho estudiantes.' },
        },
        {
          ruleId: 'sint-articulo-final',
          titleEs: 'La «-a» vuelve cuando no cuentas',
          textEs: '«etxea» es «la casa» y «etxe bat», «una casa». La «-a» es «el» o «la»: con «bat» no se pone.',
          example: { eu: 'Etxe bat', es: 'Una casa' },
        },
      ],
    },
    {
      area: 'Sintaxis',
      points: [
        {
          ruleId: 'num-bat-detras',
          titleEs: '«bat», detrás; los demás, delante',
          textEs: '«bat» va siempre después del nombre. Los otros números van antes. «bi» puede ir también detrás, sobre todo en el oeste.',
          example: { eu: 'Irakasle bat', es: 'Una profesora' },
        },
      ],
    },
    {
      area: 'Escritura y pronunciación',
      points: [
        {
          ruleId: 'pron-tz',
          titleEs: 'La «tz» es un solo sonido',
          textEs: 'Una t y la «z» de «zu», en un solo golpe.',
          example: { eu: 'zortzi', es: 'ocho' },
        },
      ],
    },
  ],
  reviewCardIds: [
    'estructura:etxe-bat',
    'estructura:bi-etxe',
    'estructura:hiru-mediku',
    'estructura:bost-ikasle',
    'estructura:zenbat-ikasle',
    'expresion:zenbakia-4',
    'expresion:zenbakia-6',
    'expresion:zenbakia-7',
    'expresion:zenbakia-8',
    'expresion:zenbakia-9',
    'expresion:zenbakia-10',
  ],
};
