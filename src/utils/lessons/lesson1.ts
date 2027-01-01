/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Clase 1 · Kaixo! · Saludar y despedirse. No exige nada previo.
 * Contenido: especificaciones/2026-12-26_clases_1_y_2.md
 */

import type { NoteKind } from '../../types';
import { describeMeaning, isCourseWord } from '../courseMeanings';
import { isCommonWord, isKnownProperName } from '../euskeraGrammar';
import { readClauses } from '../personAgreement';
import { checkOpeningSigns } from './signs';
import { editDistance, normalizeAnswer, tokenize } from './text';
import { SAYS, readNameClause } from './names';
import type { ClassLesson, TaskTurnInput, TaskTutorTurn } from './types';

interface Greeting {
  eu: string;
  es: string;
}

const EGUN_ON: Greeting = { eu: 'Egun on!', es: '¡Buenos días!' };
const ARRATSALDE_ON: Greeting = { eu: 'Arratsalde on!', es: '¡Buenas tardes!' };
const GABON: Greeting = { eu: 'Gabon!', es: '¡Buenas noches!' };

/** Mismas horas que el saludo de la aplicación (getGreetingByTime). */
export function greetingForHour(hour: number): Greeting {
  if (hour >= 14 && hour < 20) return ARRATSALDE_ON;
  return hour >= 20 || hour < 6 ? GABON : EGUN_ON;
}

const GOALS: ClassLesson['task']['goals'] = [
  {
    id: 'c1-g1',
    labelEs: 'Devolver el saludo',
    question: { eu: 'Kaixo!', es: '¡Hola!' },
    exampleEu: 'Kaixo!',
  },
  {
    id: 'c1-g2',
    labelEs: 'Decir cómo estás y preguntarlo',
    question: { eu: 'Zer moduz?', es: '¿Qué tal?' },
    exampleEu: 'Ondo, eta zu?',
  },
  {
    id: 'c1-g3',
    labelEs: 'Despedirte',
    question: { eu: 'Ondo. Agur!', es: 'Bien. ¡Adiós!' },
    exampleEu: 'Agur!',
  },
];

/** Lo que se suele escribir en castellano, con su expresión. De más larga a más corta. */
const FROM_SPANISH: [es: string, eu: string][] = [
  ['buenos dias', 'Egun on!'],
  ['buenas tardes', 'Arratsalde on!'],
  ['buenas noches', 'Gabon!'],
  ['hasta luego', 'Gero arte!'],
  ['que tal', 'Zer moduz?'],
  ['y tu', 'eta zu?'],
  ['adios', 'Agur!'],
  ['hola', 'Kaixo!'],
  ['bien', 'Ondo'],
];

const withoutAccents = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '');

/* Lo que contesta a cada paso. Incluye formas correctas que la clase no enseña. */
const HELLO = ['kaixo', 'aupa', 'hepa', 'epa', 'baita zuri ere', 'zuri ere bai'];
const HOW_ARE_YOU = ['ondo', 'ongi', 'gaizki', 'txarto', 'primeran', 'ederki', 'bikain', 'pozik', 'nekatuta', 'nago'];
const GOODBYE = ['agur', 'gero arte', 'bihar arte', 'laster arte', 'ikusi arte'];
const ASK_BACK = ['eta zu', 'ta zu', 'zer moduz'];
const TIMED: [form: string, greeting: Greeting][] = [
  ['egun on', EGUN_ON],
  ['arratsalde on', ARRATSALDE_ON],
  ['gabon', GABON],
  ['gau on', GABON],
];
const KNOWN_FORMS = [...HELLO, ...HOW_ARE_YOU, ...GOODBYE, ...ASK_BACK, ...TIMED.map(([form]) => form)]
  .map((form) => form.split(' '))
  .sort((a, b) => b.length - a.length);

/** Las expresiones que enseña la clase, para reconocerlas aunque tengan una errata. */
const TAUGHT = ['Kaixo!', 'Egun on!', 'Arratsalde on!', 'Gabon!', 'Gau on!', 'Zer moduz?', 'Ondo', 'Eta zu?', 'Agur!', 'Gero arte!'];

/** Trozos seguidos del mensaje que no son ninguna expresión conocida. */
function findUnknownRuns(tokens: string[]): string[][] {
  const runs: string[][] = [[]];
  for (let i = 0; i < tokens.length; ) {
    const form = KNOWN_FORMS.find((f) => f.every((word, n) => tokens[i + n] === word));
    if (form) runs.push([]);
    else runs[runs.length - 1].push(tokens[i]);
    i += form?.length ?? 1;
  }
  return runs.filter((run) => run.length > 0);
}

/** Una expresión de la clase mal escrita, con lo que cambia; o null si no se parece a ninguna. */
function findMisspelling(tokens: string[]): { distance: number; taught: string; note: string } | null {
  let best: ReturnType<typeof findMisspelling> = null;
  for (const run of findUnknownRuns(tokens)) {
    for (let from = 0; from < run.length; from++) {
      for (let to = from + 1; to <= Math.min(run.length, from + 3); to++) {
        const words = run.slice(from, to);
        // «gaur» o «etorri» son otras palabras, no una errata. «Egun», si va solo, es media expresión
        if (words.length === 1 && isRealWord(words[0]) && !(HALF_EXPRESSIONS.has(words[0]) && run.length === 1)) continue;
        const written = words.join(' ');
        for (const taught of TAUGHT) {
          const target = tokenize(taught);
          const joined = target.join('');
          const isSwapped = words.length > 1 && [...words].reverse().join(' ') === target.join(' ');
          const distance = isSwapped ? 0 : editDistance(words.join(''), joined);
          // «Egun bat» son dos palabras del curso; «eta su» también, pero se queda a una letra de «eta zu»
          const limit = joined.length <= 4 || words.every((w) => isCourseWord(w)) ? 1 : 2;
          if (distance > (HALF_EXPRESSIONS.has(written) ? 2 : limit) || (best && best.distance <= distance)) continue;
          const reason = isSwapped
            ? 'Las palabras son esas, pero en el otro orden'
            : distance > 0
              ? 'Casi'
              : target.length > 1
                ? 'Las letras son esas, pero va separado'
                : 'Las letras son esas, pero va todo junto';
          const note = HALF_EXPRESSIONS.has(written)
            ? `A «${written}» le falta una palabra: «${taught}»`
            : `«${written}» no está bien escrito. ${reason}: «${taught}»`;
          best = { distance, taught, note };
        }
      }
    }
  }
  return best;
}

const HALF_EXPRESSIONS = new Set(['egun', 'gau', 'arratsalde']);

/** Desde las cinco de la tarde, «gabon» ya se dice aunque sea de día (Azkue, citado en el OEH). */
const GABON_FROM_HOUR = 17;
const isGabonTime = (hour: number, openingEu?: string) => hour >= GABON_FROM_HOUR || hour < 6 || openingEu === GABON.eu;

const isRealWord = (word: string) => isCommonWord(word) || isKnownProperName(word) || isCourseWord(word);

const quote = (form: string) => `«${form.charAt(0).toUpperCase()}${form.slice(1)}»`;

/**
 * Los saludos con hora también despiden: el EH da «Elkarri gabon esanda abiatu ziren», y el OEH
 * recoge «egun on» como despedida, aunque menos. Cada uno vale solo a su hora: la real o la del saludo
 * de apertura. «Gabon» y «gau on» no valen de día, por indicación del especialista (31-12-2026).
 */
function findTimedFarewell(
  said: string,
  { coveredGoalIds, feeling, hour, openingEu }: Pick<TaskTurnInput, 'coveredGoalIds' | 'hour' | 'openingEu'> & { feeling?: string },
): { noteEs?: string } | null {
  const night = TIMED.find(([form, greeting]) => greeting === GABON && said.includes(` ${form} `))?.[0];
  const isGoodbyeStep = coveredGoalIds.includes('c1-g2');
  if (night) {
    // «Ondo. Gabon!» contesta y se despide de una vez
    const isAfterAnswer =
      coveredGoalIds.includes('c1-g1') && !!feeling && said.lastIndexOf(` ${night} `) > said.indexOf(` ${feeling} `);
    if (!isGoodbyeStep && !isAfterAnswer) return null;
    return isGabonTime(hour, openingEu) ? {} : null;
  }
  if (!isGoodbyeStep) return null;
  const day = TIMED.find(
    ([form, greeting]) => said.includes(` ${form} `) && (greeting === greetingForHour(hour) || greeting.eu === openingEu),
  )?.[0];
  return day ? { noteEs: `${quote(day)} se usa sobre todo para saludar. Para despedirte, lo más habitual es «Agur!»` } : null;
}

export function respondLesson1({ text, coveredGoalIds, hour, openingEu }: TaskTurnInput): TaskTutorTurn {
  // «Gabón» es lo que pone el corrector del móvil: las tildes no cuentan
  const tokens = tokenize(withoutAccents(text));
  const said = ` ${tokens.join(' ')} `;
  const find = (forms: string[]) => forms.find((p) => said.includes(` ${p} `));
  const has = (...forms: string[]) => find(forms) !== undefined;
  // El saludo que se devuelve es el que ha dicho la profesora, aunque desde entonces haya cambiado la hora
  const usual = [EGUN_ON, ARRATSALDE_ON, GABON].find((g) => g.eu === openingEu) ?? greetingForHour(hour);
  const turn = (
    reply: Greeting,
    covered: string[],
    noteEs?: string,
    { noteKind, speakSlowly = false }: { noteKind?: NoteKind; speakSlowly?: boolean } = {}
  ): TaskTutorTurn => ({
    ...reply,
    coveredGoalIds: covered,
    isComplete: GOALS.every((g) => covered.includes(g.id)),
    speakSlowly,
    noteEs,
    noteKind,
  });

  const pendingBefore = GOALS.find((g) => !coveredGoalIds.includes(g.id));
  const questionBefore = pendingBefore?.id === 'c1-g1' ? usual : pendingBefore?.question ?? GOALS[2].question;
  if (has('errepikatu', 'poliki', 'mantso')) {
    return turn(questionBefore, coveredGoalIds, undefined, { speakSlowly: has('poliki', 'mantso') });
  }
  if (has('ez dakit')) {
    return turn(questionBefore, coveredGoalIds, `Puedes escribir: «${pendingBefore?.exampleEu ?? 'Agur!'}»`);
  }

  const covered = new Set(coveredGoalIds);
  const [timedForm, timed] = TIMED.find(([form]) => has(form)) ?? [];
  const isOffHour = timed !== undefined && timed !== usual;
  const goodbye = find(GOODBYE);
  const feeling = find(HOW_ARE_YOU);
  // «Agur!» también puede ser un saludo: si es lo primero que se dice, vale como tal.
  if ((timed && !isOffHour) || has(...HELLO) || (has('agur') && !covered.has('c1-g1'))) covered.add('c1-g1');
  const asksBack = has(...ASK_BACK);
  if (feeling && covered.has('c1-g1')) covered.add('c1-g2');
  const farewell = findTimedFarewell(said, { coveredGoalIds, feeling, hour, openingEu });
  if ((goodbye && covered.has('c1-g2')) || farewell) covered.add('c1-g3');

  const next = GOALS.find((g) => !covered.has(g.id));
  const coveredIds = GOALS.map((g) => g.id).filter((id) => covered.has(id));
  const isNew = coveredIds.length > coveredGoalIds.length;
  const misspelling = findMisspelling(tokens);

  const step = pendingBefore?.id ?? 'c1-g3';
  const plain = (greeting: Greeting) => `«${greeting.es.replace(/[¡!]/g, '').toLowerCase()}»`;
  const { said: toldEu, expected, answers } = {
    'c1-g1': {
      said: usual.eu,
      expected: `Te ha dicho «${usual.eu}», ${plain(usual)}: devuélvele «${usual.eu}» o «Kaixo!»`,
      answers: ['kaixo', ...TIMED.filter(([, g]) => g === usual).map(([form]) => form)],
    },
    'c1-g2': {
      said: 'Zer moduz?',
      expected: 'Te pregunta qué tal estás. «Ondo, eta zu?» es «bien, ¿y tú?».',
      answers: ['ondo', 'eta zu'],
    },
    'c1-g3': { said: 'Agur!', expected: 'Se está despidiendo: puedes decir «Agur!» o «Gero arte!»', answers: ['agur', 'gero arte', ...(isGabonTime(hour, openingEu) ? ['gabon', 'gau on'] : [])] },
  }[step]!;

  /** Una expresión correcta que no contesta a lo que ha dicho la profesora: qué significa. */
  const describeOffTopic = (): string | null => {
    const doesNotAnswer = (form: string, why: string) => `${quote(form)} no contesta a «${toldEu}»: ${why}.`;
    // Lo de otras clases se reconoce: «Ni Sol naiz» está bien, pero dice quién eres
    const clauses = readClauses(text).map(readNameClause);
    const identity = clauses.find((c) => c.name && c.person);
    if (identity) {
      return identity.isClear && !identity.isNegative
        ? `La frase está bien hecha, pero no contesta a «${toldEu}»: dice ${SAYS[identity.person!](identity.name!)}.`
        : `Eso no contesta a «${toldEu}»: habla de quién es alguien, y se ve en la clase 2.`;
    }
    // Al despedirse, un saludo de otro momento del día falla por la hora, no por ser un saludo
    if (timed && step === 'c1-g3') return `${quote(timedForm!)} es ${plain(timed)}, y a esta hora no toca.`;
    if (timed) return doesNotAnswer(timedForm!, `es ${plain(timed)}`);
    if (goodbye && step !== 'c1-g3') return doesNotAnswer(goodbye, 'sirve para despedirse');
    const hello = find(HELLO);
    if (hello && step !== 'c1-g1') return doesNotAnswer(hello, 'es un saludo');
    if (feeling && step !== 'c1-g2') return doesNotAnswer(feeling, 'sirve para decir cómo estás');
    return asksBack ? 'Preguntar qué tal viene después.' : null;
  };

  if (!isNew && (!asksBack || step === 'c1-g1')) {
    const known = FROM_SPANISH.filter(([es]) => said.includes(` ${es} `)).sort(([a], [b]) => said.indexOf(` ${a} `) - said.indexOf(` ${b} `));
    // Si la forma buena tampoco contesta, se dice de una vez
    const unlessAnswers = (forms: string[]) => (forms.some((f) => answers.includes(normalizeAnswer(f))) ? '' : `. ${expected}`);
    const offTopic = describeOffTopic();
    let note: string;
    let noteKind: NoteKind;
    if (known.length > 0) {
      const forms = known.map(([, eu]) => eu);
      noteKind = 'en-castellano';
      note = `Te he entendido. En euskera sería ${forms.map((eu) => `«${eu}»`).join(' y ')}${unlessAnswers(forms)}`;
    } else if (misspelling && !offTopic) {
      noteKind = 'revisa';
      note = `${misspelling.note}${unlessAnswers([misspelling.taught])}`;
    } else {
      const unknown = `No reconozco «${text.trim()}»: no está en el curso, así que no puedo decirte si está bien.`;
      const meaning = offTopic ? null : describeMeaning(text, toldEu);
      noteKind = offTopic || (meaning && !meaning.hasUnknown) ? 'no-contesta' : 'no-reconocido';
      note = `${offTopic ?? meaning?.textEs ?? unknown} ${expected}`;
    }
    return turn(questionBefore, coveredGoalIds, note, { noteKind });
  }

  const offHour = isOffHour && !farewell ? `${quote(timedForm!)} es para otra hora: ahora toca «${usual.eu}»` : undefined;
  const comment = misspelling?.note ?? (goodbye ? undefined : farewell?.noteEs) ?? offHour;
  const kind = { noteKind: misspelling ? ('revisa' as const) : undefined };
  if (!next) return turn({ eu: 'Gero arte!', es: '¡Hasta luego!' }, coveredIds, comment, kind);
  if (next.id === 'c1-g3') {
    return asksBack
      ? turn(next.question, coveredIds, comment, kind)
      : turn({ eu: 'Agur!', es: '¡Adiós!' }, coveredIds, comment ?? '¿Quieres devolver la pregunta? «Eta zu?»', kind);
  }
  if (next.id === 'c1-g2' && asksBack) {
    return turn({ eu: 'Ondo, eta zu?', es: 'Bien, ¿y tú?' }, coveredIds, comment, kind);
  }
  return turn(next.id === 'c1-g1' ? usual : next.question, coveredIds, comment, kind);
}

const PRODUCTION: ClassLesson['production'] = [
  {
    id: 'c1-prod-1',
    promptEs: 'Escribe en euskera: «Buenos días».',
    thinkStepsEs: [
      'Intento decirlo en voz alta antes de escribirlo.',
      '¿Qué va primero en euskera: «bueno» o el momento del día?',
    ],
    accepted: ['Egun on'],
    hintsEs: ['Primero «día», después «bueno».', '«Día» es «egun».'],
    explanationEs: 'Egun on!: literalmente, «día bueno».',
  },
  {
    id: 'c1-prod-2',
    promptEs: 'Escribe en euskera: «¿Qué tal?».',
    thinkStepsEs: [
      '¿Dónde he visto esa pregunta en la clase? Intento oírla.',
      'La digo en voz alta y después la escribo.',
      'Reviso el signo de la pregunta: ¿dónde va en euskera?',
    ],
    accepted: ['Zer moduz'],
    hintsEs: ['Son dos palabras. La primera empieza por «z».', '«Zer m…»'],
    explanationEs: 'Zer moduz? es «¿qué tal?», y el signo va solo al final.',
  },
  {
    id: 'c1-prod-3',
    promptEs: 'Escribe en euskera: «Bien, ¿y tú?».',
    thinkStepsEs: [
      'Son dos partes: primero contesto, después devuelvo la pregunta.',
      'Busco cada parte por separado y luego las junto.',
    ],
    accepted: ['Ondo, eta zu'],
    hintsEs: ['«Bien» es «ondo».', '«Y» es «eta»; «tú» es «zu».'],
    explanationEs: 'Ondo, eta zu?: respondes y devuelves la pregunta.',
  },
];

export const LESSON_1: ClassLesson = {
  id: 'c1',
  number: 1,
  titleEu: 'Kaixo!',
  titleEs: 'Saludar y despedirse',
  minutes: { inicio: '2 min', input: '6 min', forma: '8 min', tarea: '6 min', retro: '2 min', cierre: '2 min' },
  introEs:
    'Hoy vas a tener tu primera conversación en euskera. Es corta: saludar, preguntar qué tal y despedirte. No necesitas saber nada.',
  objectiveIds: ['obj-agurrak'],
  retrieval: [],
  retrievalOnlyOnRepeat: false,
  keyExpressions: [
    {
      titleEs: 'Saludar',
      introEs: 'En euskera, como en castellano, el saludo cambia con el momento del día.',
      items: [
        { eu: 'Egun on!', es: 'Buenos días', useEs: 'Por la mañana' },
        { eu: 'Arratsalde on!', es: 'Buenas tardes', useEs: 'Por la tarde' },
        { eu: 'Gabon!', es: 'Buenas noches', useEs: 'Por la noche. También se dice «Gau on!»' },
        { eu: 'Kaixo!', es: 'Hola', useEs: 'A cualquier hora, con confianza' },
      ],
      noteEs: 'Al escribir, los signos ? y ! van solo al final.',
    },
    {
      titleEs: 'Preguntar qué tal',
      introEs: 'Después del saludo se suele preguntar qué tal. Con estas tres piezas preguntas y respondes.',
      items: [
        { eu: 'Zer moduz?', es: '¿Qué tal?' },
        { eu: 'Ondo', es: 'Bien' },
        { eu: 'Eta zu?', es: '¿Y tú?', useEs: 'Para devolver la pregunta' },
      ],
    },
    {
      titleEs: 'Despedirse',
      introEs: 'Dos maneras de decir adiós. Con esto ya puedes seguir una conversación entera.',
      items: [
        { eu: 'Agur!', es: 'Adiós' },
        { eu: 'Gero arte!', es: 'Hasta luego' },
      ],
    },
  ],
  modelText: {
    titleEu: 'Kaixo!',
    titleEs: 'Un saludo',
    introEs: 'Miren y Ane se encuentran. Vas a reconocer lo que acabas de ver. Si dudas, toca una palabra.',
    sentences: [
      {
        id: 'c1-t1',
        speaker: 'Miren',
        eu: 'Egun on!',
        es: '¡Buenos días!',
        words: [
          { eu: 'Egun', es: 'día' },
          { eu: 'on!', es: 'bueno' },
        ],
        explainEs: 'Es el saludo de la mañana. Con él, Miren saluda a Ane.',
      },
      {
        id: 'c1-t2',
        speaker: 'Ane',
        eu: 'Egun on! Zer moduz?',
        es: '¡Buenos días! ¿Qué tal?',
        words: [
          { eu: 'Egun', es: 'día' },
          { eu: 'on!', es: 'bueno' },
          { eu: 'Zer', es: 'qué' },
          { eu: 'moduz?', es: 'de modo' },
        ],
        explainEs: 'Ane devuelve el saludo y pregunta. «Zer moduz?» se usa como «¿qué tal?».',
        whyEs: '«Moduz» viene de «modu», que es «modo», y la -z del final indica la manera. Al pie de la letra: «¿de qué modo?».',
      },
      {
        id: 'c1-t3',
        speaker: 'Miren',
        eu: 'Ondo, eta zu?',
        es: 'Bien, ¿y tú?',
        words: [
          { eu: 'Ondo,', es: 'bien' },
          { eu: 'eta', es: 'y' },
          { eu: 'zu?', es: 'tú' },
        ],
        explainEs: 'Miren contesta y devuelve la pregunta con «eta zu?».',
        whyEs: '«Zu» vale para cualquier persona: una amiga, un desconocido o tu médica. No hay otra palabra para «usted».',
      },
      {
        id: 'c1-t4',
        speaker: 'Ane',
        eu: 'Ondo.',
        es: 'Bien.',
        words: [{ eu: 'Ondo.', es: 'bien' }],
        explainEs: 'Ane contesta que está bien. Con una palabra basta.',
      },
      {
        id: 'c1-t5',
        speaker: 'Miren',
        eu: 'Agur!',
        es: '¡Adiós!',
        words: [{ eu: 'Agur!', es: '¡adiós!' }],
        explainEs: 'Miren se despide: «agur» es «adiós».',
      },
      {
        id: 'c1-t6',
        speaker: 'Ane',
        eu: 'Gero arte!',
        es: '¡Hasta luego!',
        words: [
          { eu: 'Gero', es: 'luego' },
          { eu: 'arte!', es: 'hasta' },
        ],
        explainEs: 'Ane se despide de otra manera: «hasta luego». Sirve cuando esperáis volver a veros.',
      },
    ],
  },
  comprehension: [
    {
      id: 'c1-comp-1',
      promptEs: '¿En qué momento del día se encuentran?',
      options: [
        { id: 'a', label: 'Por la mañana', isCorrect: true },
        { id: 'b', label: 'Por la tarde', isCorrect: false },
        { id: 'c', label: 'Por la noche', isCorrect: false },
      ],
      hintEs: 'Mira cómo se saludan. ¿Cuándo se usa ese saludo?',
      explanationEs: '«Egun on!» se dice por la mañana.',
    },
    {
      id: 'c1-comp-2',
      promptEs: '¿Qué pregunta Ane?',
      options: [
        { id: 'a', label: 'Cómo se llama Miren', isCorrect: false },
        { id: 'b', label: 'Qué tal está Miren', isCorrect: true },
        { id: 'c', label: 'Qué hora es', isCorrect: false },
      ],
      hintEs: 'Fíjate en la respuesta: «Ondo».',
      explanationEs: '«Zer moduz?» es «¿qué tal?».',
    },
    {
      id: 'c1-comp-3',
      promptEs: '¿Cómo se despide Miren?',
      options: [
        { id: 'a', label: 'Ondo', isCorrect: false },
        { id: 'b', label: 'Zer moduz?', isCorrect: false },
        { id: 'c', label: 'Agur!', isCorrect: true },
      ],
      hintEs: 'Es casi lo último que se dice.',
      explanationEs: '«Agur!» es «adiós».',
    },
  ],
  formTitleEs: '¿Qué significa «on»?',
  discovery: {
    id: 'c1-descubrir',
    promptEs: '«Egun» es «día», «arratsalde» es «tarde» y «gau» es «noche». Entonces, ¿qué significa «on» y dónde va?',
    table: {
      captionEs: 'Saludos y su traducción',
      headersEs: ['Euskera', 'Castellano'],
      rows: [
        [
          { text: 'Egun on!', lang: 'eu', strong: 'on' },
          { text: 'Buenos días', lang: 'es' },
        ],
        [
          { text: 'Arratsalde on!', lang: 'eu', strong: 'on' },
          { text: 'Buenas tardes', lang: 'es' },
        ],
        [
          { text: 'Gabon!', lang: 'eu', strong: 'on' },
          { text: 'Buenas noches', lang: 'es' },
        ],
      ],
    },
    options: [
      { id: 'a', label: '«Bueno», y va detrás', isCorrect: true },
      { id: 'b', label: '«Bueno», y va delante', isCorrect: false },
      { id: 'c', label: '«Hola», y va detrás', isCorrect: false },
    ],
    hintEs: 'Si «egun» es «día», ¿qué parte de «buenos días» queda para «on»? Mira también qué palabra va primero.',
    explanationEs:
      'En euskera, «bueno» va detrás. «Egun on!» es, palabra por palabra, «día bueno». En «Gabon!» va todo junto; en su otra forma, «Gau on!», se ven las dos palabras.',
    noticeEs: 'Responder es fácil: repite el mismo saludo. Al escribir, el signo va solo al final.',
  },
  ruleCard: {
    titleEs: 'Saludar según el momento',
    points: [
      { labelEs: 'Por la mañana', exampleEu: 'Egun on!', detailEs: 'Literalmente, «día bueno».' },
      { labelEs: 'Por la tarde', exampleEu: 'Arratsalde on!', detailEs: 'Literalmente, «tarde buena».' },
      { labelEs: 'Por la noche', exampleEu: 'Gabon!', detailEs: 'También se dice «Gau on!».' },
      { labelEs: 'A cualquier hora, con confianza', exampleEu: 'Kaixo!', detailEs: 'Es el «hola» coloquial.' },
    ],
    formsCaptionEs: 'Preguntar, responder y despedirse',
    forms: [
      { caseEs: '¿Qué tal?', exampleEu: 'Zer moduz?' },
      { caseEs: 'Bien, ¿y tú?', exampleEu: 'Ondo, eta zu?' },
      { caseEs: 'Adiós', exampleEu: 'Agur!' },
      { caseEs: 'Hasta luego', exampleEu: 'Gero arte!' },
    ],
    extendedEs: [
      'Al escribir, los signos ? y ! van solo al final: «Zer moduz?», sin el signo de apertura.',
      '«Gau on!» significa lo mismo que «Gabon!». Por la noche, las dos sirven también para despedirse.',
      '«Agur!» es «adiós»: se dice al despedirse.',
    ],
  },
  sounds: [
    { letter: 'x', howEs: 'Como «sh».', words: ['kaixo'] },
    {
      letter: 'z',
      howEs: 'Una s suave, con la lengua plana detrás de los dientes. Nunca como la z de «zapato».',
      words: ['zu', 'zer'],
    },
  ],
  practice: [
    {
      id: 'c1-p1',
      promptEs: '¿Qué significa «Arratsalde on!»?',
      thinkStepsEs: [
        '«On» sale en más de un saludo: no es la palabra que decide.',
        'Me quedo con la otra palabra. ¿En qué momento del día la he visto?',
      ],
      options: [
        { id: 'a', label: 'Buenos días', isCorrect: false },
        { id: 'b', label: 'Buenas tardes', isCorrect: true },
        { id: 'c', label: 'Buenas noches', isCorrect: false },
      ],
      hintEs: 'No es «egun» (día) ni «gau» (noche).',
      explanationEs: '«Arratsalde» es «tarde».',
    },
    {
      id: 'c1-p2',
      promptEs: 'Ane te dice: «Zer moduz?». ¿Qué respondes?',
      thinkStepsEs: [
        '¿Qué hace Ane: saluda, pregunta o se despide?',
        'Paso cada opción al castellano. ¿Cuál contesta a eso?',
      ],
      options: [
        { id: 'a', label: 'Gero arte!', isCorrect: false },
        { id: 'b', label: 'Ondo, eta zu?', isCorrect: true },
        { id: 'c', label: 'Gau on!', isCorrect: false },
      ],
      hintEs: 'Te pregunta qué tal estás.',
      explanationEs: '«Bien, ¿y tú?». Así, además, devuelves la pregunta.',
    },
    {
      id: 'c1-p3',
      promptEs: '¿Cuál está bien escrita?',
      thinkStepsEs: [
        'Las palabras son las mismas. ¿En qué se diferencian las dos opciones?',
        'Recuerdo cómo estaban escritos los saludos de la conversación.',
      ],
      options: [
        { id: 'a', label: '¡Egun on!', isCorrect: false },
        { id: 'b', label: 'Egun on!', isCorrect: true },
      ],
      hintEs: 'En euskera, ¿hay signo al principio?',
      explanationEs: 'El euskera solo usa el signo del final.',
    },
    {
      id: 'c1-p4',
      promptEs: '¿Cómo suena la x de «kaixo»?',
      thinkStepsEs: [
        'Recuerdo cómo sonaba «kaixo» en la clase y lo digo en voz alta.',
        'Comparo ese sonido con cada opción, sin fiarme de cómo se lee en castellano.',
      ],
      options: [
        { id: 'a', label: 'Como en «taxi»', isCorrect: false },
        { id: 'b', label: 'Como «sh»', isCorrect: true },
        { id: 'c', label: 'Como la jota', isCorrect: false },
      ],
      hintEs: 'Vuelve a mirar «Los sonidos», justo encima.',
      explanationEs: 'En las palabras propias del euskera, la x suena como «sh».',
    },
  ],
  production: PRODUCTION,
  extension: {
    id: 'c1-reto',
    promptEs: '«Gero arte!» es «hasta luego» y «Bihar arte!» es «hasta mañana». ¿Qué pieza significa «hasta» y dónde va?',
    options: [
      { id: 'a', label: '«Gero», delante', isCorrect: false },
      { id: 'b', label: '«Arte», detrás', isCorrect: true },
      { id: 'c', label: '«Bihar», delante', isCorrect: false },
    ],
    hintEs: '¿Qué palabra se repite en las dos despedidas?',
    explanationEs: '«Arte» es «hasta» y va detrás, igual que «on». «Gero» es «luego» y «bihar», «mañana».',
  },
  evidenceItemIds: ['c1-p1', 'c1-p2', ...PRODUCTION.map((p) => p.id)],
  task: {
    titleEs: 'Tu primera conversación',
    instructionsEs:
      'Responde con lo que acabas de aprender. Puedes copiar de «Frases útiles» o de la ficha: no es un examen.',
    goalsTitleEs: 'En esta conversación:',
    goals: GOALS,
    doneEs: 'Ya has tenido tu primera conversación en euskera. Echa un vistazo a las correcciones.',
    placeholder: 'Ej.: Kaixo!',
    opening: greetingForHour,
    respond: respondLesson1,
  },
  phrases: [
    { eu: 'Kaixo!', es: '¡Hola!', insert: 'Kaixo!' },
    { eu: 'Egun on!', es: '¡Buenos días!', insert: 'Egun on!' },
    { eu: 'Arratsalde on!', es: '¡Buenas tardes!', insert: 'Arratsalde on!' },
    { eu: 'Gabon!', es: '¡Buenas noches!', insert: 'Gabon!' },
    { eu: 'Zer moduz?', es: '¿Qué tal?', insert: 'Zer moduz?' },
    { eu: 'Ondo', es: 'Bien', insert: 'Ondo' },
    { eu: 'eta zu?', es: '¿y tú?', insert: 'eta zu?' },
    { eu: 'Agur!', es: '¡Adiós!', insert: 'Agur!' },
    { eu: 'Gero arte!', es: '¡Hasta luego!', insert: 'Gero arte!' },
  ],
  usesErgative: false,
  checkSentence: checkOpeningSigns,
  noCorrectionsEs:
    'No hay nada que ajustar. Aquí solo se revisan los signos ? y !, y los has puesto como se hace en euskera. Lo demás ya te lo ha comentado en la conversación.',
  help: {
    inicio: [
      'Hoy solo vas a saludar, preguntar qué tal y despedirte.',
      'Ejemplo: «Kaixo!» es «hola».',
      'Pulsa «Siguiente» para ver una conversación muy corta. No hay que saber nada antes.',
    ],
    input: [
      'Ve de una en una: lee la expresión en euskera y su significado. No hay que memorizar nada.',
      'En «Frase a frase» tienes qué significa cada palabra. En la conversación, toca una palabra para ver qué significa o pulsa «Traducir» debajo de una frase para verla en castellano.',
      'En castellano: Miren y Ane se dan los buenos días, se preguntan qué tal y se despiden.',
    ],
    forma: [
      'Fíjate solo en la segunda palabra de cada saludo.',
      'Ejemplo: «egun» es «día» y «on», «bueno».',
      'En castellano: el saludo se forma con el momento del día y «on» (bueno) detrás.',
    ],
    tarea: [
      'Responde solo a lo último que te han dicho.',
      'Abre «Frases útiles» y pulsa «Añadir» en la que quieras decir.',
      'En castellano: devuelve el saludo; si te dicen «Zer moduz?», responde «Ondo, eta zu?», y termina con «Agur!».',
    ],
    retro: [
      'Lee la pista que acompaña a tu frase.',
      'Ejemplo: «¡Kaixo!» → «Kaixo!».',
      'En castellano: el euskera no pone signo al principio de una pregunta ni de una exclamación.',
    ],
    cierre: [
      'Elige cómo te ves con el objetivo. No cambia tu progreso.',
      'Ejemplo: si has necesitado mirar la ficha, puedes elegir «Casi».',
      'En castellano: pulsa «Terminar la clase». Los saludos de hoy entrarán en tu repaso.',
    ],
  },
  vocabulary: [
    { eu: 'egun', es: 'día' },
    { eu: 'arratsalde', es: 'tarde' },
    { eu: 'gau', es: 'noche' },
    { eu: 'on', es: 'bueno' },
    { eu: 'ondo', es: 'bien' },
    { eu: 'eta', es: 'y' },
    { eu: 'zu', es: 'tú, usted' },
  ],
  theory: [
    {
      area: 'Gramática',
      points: [
        {
          ruleId: 'pronom-zu-trato',
          titleEs: '«zu» vale para todo el mundo',
          textEs: 'Con «zu» te diriges a una persona, la conozcas o no. No hay que elegir entre «tú» y «usted».',
          example: { eu: 'Eta zu?', es: '¿Y tú? / ¿Y usted?' },
        },
      ],
    },
    {
      area: 'Sintaxis',
      points: [
        {
          ruleId: 'sint-adjetivo-detras',
          titleEs: 'Primero el nombre, después cómo es',
          textEs: 'El adjetivo va detrás del nombre: «egun» es «día» y «on», «bueno».',
          example: { eu: 'Egun on!', es: '¡Buenos días! (literalmente, «día bueno»)' },
        },
      ],
    },
    {
      area: 'Escritura y pronunciación',
      points: [
        {
          ruleId: 'orto-signos-final',
          titleEs: '«?» y «!», solo al final',
          textEs: 'No existen los signos de apertura: ni «¿» ni «¡».',
          example: { eu: 'Zer moduz?', es: '¿Qué tal?' },
        },
        {
          ruleId: 'pron-x',
          titleEs: 'La «x» suena como «sh»',
          textEs: 'Es el sonido de «sh» en inglés.',
          example: { eu: 'Kaixo!', es: '¡Hola!' },
        },
        {
          ruleId: 'pron-z',
          titleEs: 'La «z» es una s suave',
          textEs: 'Con la lengua plana, detrás de los dientes. Nunca como la z de «zapato».',
          example: { eu: 'zu', es: 'tú, usted' },
        },
      ],
    },
    {
      area: 'Uso',
      points: [
        {
          ruleId: 'estilo-saludos',
          titleEs: 'El saludo depende de la hora',
          textEs: '«Egun on» por la mañana, «Arratsalde on» por la tarde y «Gabon» por la noche. «Kaixo» vale a cualquier hora, con confianza.',
          example: { eu: 'Arratsalde on!', es: '¡Buenas tardes!' },
        },
        {
          ruleId: 'estilo-saludos',
          titleEs: '«Agur», para despedirte',
          textEs: 'Es «adiós»: se dice al irse.',
          example: { eu: 'Agur!', es: '¡Adiós!' },
        },
      ],
    },
  ],
  reviewCardIds: [
    'expresion:kaixo',
    'expresion:egun-on',
    'expresion:arratsalde-on',
    'expresion:gabon',
    'expresion:zer-moduz',
    'expresion:ondo-eta-zu',
    'expresion:agur',
    'expresion:gero-arte',
  ],
};
