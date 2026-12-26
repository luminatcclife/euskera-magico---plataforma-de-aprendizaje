/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Clase 1 · Kaixo! · Saludar y despedirse. No exige nada previo.
 * Contenido: especificaciones/2026-12-26_clases_1_y_2.md
 */

import { checkOpeningSigns } from './signs';
import { tokenize } from './text';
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
    exampleEu: 'Agur! Gero arte!',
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

export function respondLesson1({ text, coveredGoalIds, hour }: TaskTurnInput): TaskTutorTurn {
  const said = ` ${tokenize(text).join(' ')} `;
  const has = (...phrases: string[]) => phrases.some((p) => said.includes(` ${p} `));
  const usual = greetingForHour(hour);
  const turn = (reply: Greeting, covered: string[], noteEs?: string, speakSlowly = false): TaskTutorTurn => ({
    ...reply,
    coveredGoalIds: covered,
    isComplete: GOALS.every((g) => covered.includes(g.id)),
    speakSlowly,
    noteEs,
  });

  const pendingBefore = GOALS.find((g) => !coveredGoalIds.includes(g.id));
  const questionBefore = pendingBefore?.id === 'c1-g1' ? usual : pendingBefore?.question ?? GOALS[2].question;
  if (has('errepikatu', 'poliki', 'mantso')) {
    return turn(questionBefore, coveredGoalIds, undefined, has('poliki', 'mantso'));
  }
  if (has('ez dakit')) {
    return turn(questionBefore, coveredGoalIds, `Puedes escribir: «${pendingBefore?.exampleEu ?? 'Agur!'}»`);
  }

  const covered = new Set(coveredGoalIds);
  const timed = has('egun on') ? EGUN_ON : has('arratsalde on') ? ARRATSALDE_ON : has('gabon', 'gau on') ? GABON : null;
  const isGoodbye = has('agur', 'gero arte');
  // «Agur!» también puede ser un saludo: si es lo primero que se dice, vale como tal.
  const isGreeting = timed !== null || has('kaixo') || (has('agur') && !covered.has('c1-g1'));
  if (isGreeting) covered.add('c1-g1');
  const asksBack = has('eta zu', 'zer moduz');
  if (has('ondo')) covered.add('c1-g2');
  if (isGoodbye && covered.has('c1-g2')) covered.add('c1-g3');

  const next = GOALS.find((g) => !covered.has(g.id));
  const coveredIds = GOALS.map((g) => g.id).filter((id) => covered.has(id));
  const isNew = coveredIds.length > coveredGoalIds.length;

  if (!isNew && !asksBack) {
    const plain = withoutAccents(said);
    const known = FROM_SPANISH.find(([es]) => plain.includes(` ${es} `));
    return turn(
      questionBefore,
      coveredGoalIds,
      known
        ? `Te he entendido. En euskera sería «${known[1]}»`
        : 'No he reconocido la expresión. En «Frases útiles» tienes todas las de hoy.'
    );
  }

  const offHour =
    timed && timed !== usual ? `A esta hora lo habitual es «${usual.eu}»` : undefined;
  if (!next) return turn({ eu: 'Gero arte!', es: '¡Hasta luego!' }, coveredIds, offHour);
  if (next.id === 'c1-g3') {
    return asksBack
      ? turn(next.question, coveredIds, offHour)
      : turn({ eu: 'Agur!', es: '¡Adiós!' }, coveredIds, offHour ?? '¿Quieres devolver la pregunta? «Eta zu?»');
  }
  if (next.id === 'c1-g2' && asksBack) {
    return turn({ eu: 'Ondo, eta zu?', es: 'Bien, ¿y tú?' }, coveredIds, offHour);
  }
  return turn(next.id === 'c1-g1' ? usual : next.question, coveredIds, offHour);
}

const PRODUCTION: ClassLesson['production'] = [
  {
    id: 'c1-prod-1',
    promptEs: 'Escribe en euskera: «Buenos días».',
    accepted: ['Egun on'],
    hintsEs: ['Primero «día», después «bueno».', '«Día» es «egun».'],
    explanationEs: 'Egun on!: literalmente, «día bueno».',
  },
  {
    id: 'c1-prod-2',
    promptEs: 'Escribe en euskera: «¿Qué tal?».',
    accepted: ['Zer moduz'],
    hintsEs: ['Son dos palabras. La primera empieza por «z».', '«Zer m…»'],
    explanationEs: 'Zer moduz? se aprende entero, y el signo va solo al final.',
  },
  {
    id: 'c1-prod-3',
    promptEs: 'Escribe en euskera: «Bien, ¿y tú?».',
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
      },
      {
        id: 'c1-t2',
        speaker: 'Ane',
        eu: 'Egun on! Zer moduz?',
        es: '¡Buenos días! ¿Qué tal?',
        words: [
          { eu: 'Egun', es: 'día' },
          { eu: 'on!', es: 'bueno' },
          { eu: 'Zer moduz?', es: '¿qué tal? (se aprende entero)' },
        ],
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
      },
      { id: 'c1-t4', speaker: 'Ane', eu: 'Ondo.', es: 'Bien.', words: [{ eu: 'Ondo.', es: 'bien' }] },
      { id: 'c1-t5', speaker: 'Miren', eu: 'Agur!', es: '¡Adiós!', words: [{ eu: 'Agur!', es: '¡adiós!' }] },
      {
        id: 'c1-t6',
        speaker: 'Ane',
        eu: 'Gero arte!',
        es: '¡Hasta luego!',
        words: [
          { eu: 'Gero', es: 'luego' },
          { eu: 'arte!', es: 'hasta' },
        ],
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
          { text: 'Gau on!', lang: 'eu', strong: 'on' },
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
      'En euskera, «bueno» va detrás. «Egun on!» es, palabra por palabra, «día bueno».',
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
      '«Gabon!» es la forma del sur, y «Gau on!» significa lo mismo.',
      '«Agur!» sirve sobre todo para despedirse, aunque también puede ser un saludo.',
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
    'No hay nada que ajustar. Hoy solo se revisa una cosa, los signos ? y !, y los has puesto como se hace en euskera.',
  help: {
    inicio: [
      'Hoy solo vas a saludar, preguntar qué tal y despedirte.',
      'Ejemplo: «Kaixo!» es «hola».',
      'Pulsa «Siguiente» para ver una conversación muy corta. No hay que saber nada antes.',
    ],
    input: [
      'Ve de una en una: lee la expresión en euskera y su significado. No hay que memorizar nada.',
      'En la conversación, toca una palabra para ver qué significa o pulsa «Traducir» debajo de una frase para verla en castellano.',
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
