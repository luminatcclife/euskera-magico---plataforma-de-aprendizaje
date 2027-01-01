/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Clase 2 · Ni Miren naiz · Decir quién soy.
 * Contenido: especificaciones/2026-12-26_clases_1_y_2.md
 *
 * Si se mezclan la persona y el verbo («Ni Ane da»), la conversación sigue: la profesora enseña la forma
 * habitual con su regla (personAgreement.ts) y la frase vuelve en «Correcciones».
 */

import { diagnoseAnswer, findIntendedWord } from '../answerDiagnosis';
import { answerThroughTypos } from './typos';
import type { NoteKind } from '../../types';
import { isKnownProperName } from '../euskeraGrammar';
import { FILLERS, PERSONS, VERB_OF, checkPersonVerb, readClauses } from '../personAgreement';
import { SAYS, SPANISH, capitalize, readNameClause, type NameClause } from './names';
import { checkOpeningSigns, removeOpeningSigns } from './signs';
import { tokenize } from './text';
import type { ClassLesson, TaskTurnInput, TaskTutorTurn } from './types';

/** El nombre propio que dice el alumno, de cualquiera de las maneras habituales. */
export function findOwnName(clauses: NameClause[]): NameClause | undefined {
  return clauses.find((c) => {
    if (!c.name || c.isNegative) return false;
    return c.isBare ? c.name.split(' ').length <= 2 : c.person === 'ni';
  });
}

const GREETING = /(?:^| )(?:kaixo|agur|gabon|on|arte)(?: |$)/;

/** ¿Dice quién es la persona señalada? «Kaixo, Ander» la saluda, no contesta. */
function findPointedName(clauses: NameClause[], texts: string[]): NameClause | undefined {
  return clauses.find((c, i) => {
    if (!c.name?.split(' ').includes('Ander') || c.isNegative) return false;
    return c.isBare ? !texts.slice(Math.max(0, i - 1), i + 1).some((t) => GREETING.test(t)) : c.person === 'hura';
  });
}

const ASKS_ABOUT: Record<'ni' | 'hura', string> = {
  ni: 'Te pregunta por ti: con «ni» va «naiz».',
  hura: 'Te pregunta por la persona que te señala: con «hura» va «da».',
};

/**
 * La frase habla de otra persona que la pregunta: a «Nor da hura?», «Ander naiz». No es un error de gramática,
 * así que se dice qué significa y por quién se preguntaba, sin marcar un ajuste.
 */
function commentOtherPerson(clauses: NameClause[], asked: 'ni' | 'hura'): string | undefined {
  const other = clauses.find((c) => c.name && !c.isNegative && c.person !== null && c.person !== asked);
  if (!other) return undefined;
  const meaning = other.isClear ? `La frase está bien hecha, pero dice ${SAYS[other.person!](other.name!)}. ` : '';
  return `${meaning}${ASKS_ABOUT[asked]}`;
}

const asksName = (text: string): boolean => {
  const said = ` ${tokenize(text).join(' ')} `;
  return (
    [' eta zu ', ' eta zuk ', ' nola duzu izena ', ' zein da zure izena ', ' nor zara '].some((p) => said.includes(p)) ||
    / zure izena (?:zein da )?$/.test(said)
  );
};

const GOALS: ClassLesson['task']['goals'] = [
  {
    id: 'c2-g1',
    labelEs: 'Decir tu nombre',
    question: { eu: 'Nola duzu izena?', es: '¿Cómo te llamas?' },
    exampleEu: 'Ni … naiz.',
  },
  {
    id: 'c2-g2',
    labelEs: 'Preguntarle el suyo',
    question: { eu: 'Kaixo!', es: '¡Hola!' },
    exampleEu: 'Eta zu?',
  },
  {
    id: 'c2-g3',
    labelEs: 'Decir quién es la persona que te señala',
    question: { eu: 'Nor da hura?', es: '¿Quién es esa persona de allí?' },
    exampleEu: 'Hura Ander da.',
  },
];

const POINTS_AT_ANDER = 'Te señala a alguien que está lejos. Es Ander.';
const ASK_BACK = '¿Quieres saber cómo se llama? Pregúntaselo: «Eta zu?»';

/** Las palabras con las que se contesta a cada paso, para reconocerlas con una errata. */
const EXPECTED_WORDS: Record<string, string[]> = {
  'c2-g1': ['ni', 'naiz', 'dut', 'izena'],
  'c2-g2': ['eta', 'zu', 'nola', 'duzu', 'izena', 'nor', 'zara'],
  'c2-g3': ['hura', 'ander', 'da'],
};

/** Una errata en «naiz» o en «hura» no impide entender la frase, pero se dice. */
export function respondLesson2(input: TaskTurnInput): TaskTutorTurn {
  const pending = GOALS.find((g) => !input.coveredGoalIds.includes(g.id));
  return answerThroughTypos(input, EXPECTED_WORDS[pending?.id ?? ''] ?? [], respond);
}

function respond({ text, coveredGoalIds, tutorName }: TaskTurnInput): TaskTutorTurn {
  const said = ` ${tokenize(text).join(' ')} `;
  const has = (...phrases: string[]) => phrases.some((p) => said.includes(` ${p} `));
  const covered = new Set(coveredGoalIds);
  const wasPending = GOALS.find((g) => !covered.has(g.id)) ?? GOALS[2];

  const build = (
    eu: string[],
    es: string[],
    notes: (string | false | undefined)[],
    { noteKind, speakSlowly = false }: { noteKind?: NoteKind; speakSlowly?: boolean } = {}
  ): TaskTutorTurn => {
    const ids = GOALS.map((g) => g.id).filter((id) => covered.has(id));
    return {
      eu: eu.join(' '),
      es: es.join(' '),
      coveredGoalIds: ids,
      isComplete: ids.length === GOALS.length,
      speakSlowly,
      noteEs: notes.filter(Boolean).join(' ') || undefined,
      noteKind,
    };
  };
  const contextNote =
    wasPending.id === 'c2-g2' ? ASK_BACK : wasPending.id === 'c2-g3' ? POINTS_AT_ANDER : undefined;

  if (has('errepikatu', 'poliki', 'mantso')) {
    return build([wasPending.question.eu], [wasPending.question.es], [contextNote], { speakSlowly: has('poliki', 'mantso') });
  }
  if (has('ez dakit')) {
    return build([wasPending.question.eu], [wasPending.question.es], [`Puedes escribir: «${wasPending.exampleEu}»`]);
  }

  const clauseWords = readClauses(text);
  const clauses = clauseWords.map(readNameClause);
  const own = wasPending.id === 'c2-g1' ? findOwnName(clauses) : undefined;
  if (own) covered.add('c2-g1');
  const asksNow = asksName(text) && !covered.has('c2-g2');
  if (asksNow) covered.add('c2-g2');
  const isPointing = wasPending.id === 'c2-g3';
  // Si solo dice «Ander», o «Hura Ander naiz», se entiende igual. «Ander naiz» no: habla de sí.
  const other = isPointing ? findPointedName(clauses, clauseWords.map((c) => c.join(' ').toLowerCase())) : undefined;
  if (other) covered.add('c2-g3');

  const order =
    (own?.isMarkedOrder || other?.isMarkedOrder) &&
    `Ese orden existe, pero destaca otra cosa. El neutro lleva el verbo al final: «${
      own ? `Ni ${own.name} naiz.` : 'Hura Ander da.'
    }»`;

  if (other) {
    return build(['Bai, hura Ander da.', 'Agur! Gero arte!'], ['Sí, es Ander.', '¡Adiós! ¡Hasta luego!'], [order]);
  }

  const isOpen = !coveredGoalIds.includes(wasPending.id);
  const otherPerson =
    isOpen && !own && wasPending.id !== 'c2-g2' && commentOtherPerson(clauses, wasPending.id === 'c2-g1' ? 'ni' : 'hura');
  if (otherPerson && !asksNow) return build([wasPending.question.eu], [wasPending.question.es], [otherPerson], { noteKind: 'no-contesta' });
  // La persona es la que se pregunta, pero el nombre no
  const misnamed = isOpen && isPointing && clauses.find((c) => c.person === 'hura' && c.isClear && !c.isNegative && c.name);
  if (misnamed) {
    const note = `La frase está bien hecha, pero esa persona no es ${misnamed.name}: es Ander.`;
    return build([wasPending.question.eu], [wasPending.question.es], [note], { noteKind: 'no-contesta' });
  }

  if (!own && !asksNow) {
    const spanishName = /(?:me llamo|mi nombre es|soy)\s+(\p{L}+)/iu.exec(text)?.[1];
    const isSpanish = tokenize(text).some((t) => SPANISH.has(t));
    const example =
      wasPending.id === 'c2-g1' && spanishName ? `Ni ${capitalize(spanishName)} naiz.` : wasPending.exampleEu;
    // Un saludo o una palabra del curso se reconocen, aunque no sean la respuesta
    const isKnown = tokenize(text).every((t) => FILLERS.has(t) || PERSONS.some((p) => p === t || VERB_OF[p] === t) || isKnownProperName(t));
    const intended =
      isOpen && !isSpanish
        ? findIntendedWord(text, EXPECTED_WORDS[wasPending.id] ?? []) ??
          (wasPending.id === 'c2-g2' ? diagnoseAnswer(text, ['Nola duzu izena', 'Eta zu'])?.textEs : undefined)
        : undefined;
    if (intended) return build([wasPending.question.eu], [wasPending.question.es], [intended], { noteKind: 'revisa' });
    const noteKind = isSpanish ? 'en-castellano' : isKnown ? 'no-contesta' : 'no-reconocido';
    return build(
      [wasPending.question.eu],
      [wasPending.question.es],
      [isSpanish ? `En euskera sería «${example}»` : `Prueba con «${example}»`, wasPending.id === 'c2-g3' && POINTS_AT_ANDER],
      { noteKind: isOpen ? noteKind : undefined }
    );
  }

  const eu: string[] = [];
  const es: string[] = [];
  const say = (e: string, c: string) => {
    eu.push(e);
    es.push(c);
  };
  if (own) say(`Zu ${own.name} zara. Kaixo!`, `Tú eres ${own.name}. ¡Hola!`);
  if (asksNow) say(`Ni ${tutorName} naiz.`, `Yo soy ${tutorName}.`);

  const next = GOALS.find((g) => !covered.has(g.id)) ?? GOALS[2];
  if (next.id !== 'c2-g2') say(next.question.eu, next.question.es);
  return build(eu, es, [
    order,
    otherPerson,
    own?.isBare && `Con la frase entera: «Ni ${own.name} naiz.»`,
    next.id === 'c2-g2' && ASK_BACK,
    next.id === 'c2-g3' && POINTS_AT_ANDER,
  ]);
}

const markedOrder = (neutral: string) => `Existe, pero destaca otra cosa. El orden neutro es «${neutral}»`;

const PRODUCTION: ClassLesson['production'] = [
  {
    id: 'c2-prod-1',
    promptEs: 'Escribe en euskera: «Yo soy Ane».',
    thinkStepsEs: [
      '¿De quién hablo? Busco la palabra para esa persona.',
      '¿Qué verbo hace pareja con ella?',
      '¿Dónde va el verbo en euskera?',
    ],
    accepted: ['Ni Ane naiz', 'Ane naiz'],
    marked: [{ forms: ['Ni naiz Ane'], commentEs: markedOrder('Ni Ane naiz.') }],
    hintsEs: ['El verbo va al final.', '«Soy» es «naiz».'],
    explanationEs: 'Ni Ane naiz. También vale «Ane naiz»: el verbo ya dice que eres tú.',
  },
  {
    id: 'c2-prod-2',
    promptEs: 'Escribe en euskera: «¿Tú eres Miren?».',
    thinkStepsEs: [
      '¿De quién hablo ahora? Busco la persona y su verbo.',
      'Al preguntar, ¿cambia el orden de la frase?',
      'Reviso el signo de la pregunta.',
    ],
    accepted: ['Zu Miren zara', 'Miren zara'],
    marked: [{ forms: ['Zu zara Miren'], commentEs: markedOrder('Zu Miren zara?') }],
    hintsEs: ['Es el mismo orden que «Yo soy Ane».', '«Tú» y «eres» empiezan por la misma letra: zu – zara.'],
    explanationEs: 'Zu Miren zara? También vale «Miren zara?».',
  },
  {
    id: 'c2-prod-3',
    promptEs: 'Escribe en euskera: «Él es Ander».',
    thinkStepsEs: [
      '¿Ander participa en la conversación o hablo de él?',
      'Busco la palabra para esa persona y su verbo.',
      'Reviso dónde queda el verbo.',
    ],
    accepted: ['Hura Ander da', 'Ander da'],
    marked: [{ forms: ['Hura da Ander'], commentEs: markedOrder('Hura Ander da.') }],
    hintsEs: ['«Él» y «ella» se dicen igual.', 'La pareja es hura – da.'],
    explanationEs: 'Hura Ander da. También vale «Ander da».',
  },
];

export const LESSON_2: ClassLesson = {
  id: 'c2',
  number: 2,
  titleEu: 'Ni Miren naiz',
  titleEs: 'Decir quién soy',
  minutes: { inicio: '4 min', input: '8 min', forma: '10 min', tarea: '8 min', retro: '3 min', cierre: '3 min' },
  introEs: 'Hoy vas a decir quién eres, preguntar a otra persona cómo se llama y decir quién es alguien.',
  objectiveIds: ['obj-aurkezpena'],
  retrieval: [
    {
      id: 'c2-rec-1',
      promptEs: 'Son las 5 de la tarde. ¿Qué dices?',
      options: [
        { id: 'a', label: 'Egun on!', isCorrect: false },
        { id: 'b', label: 'Arratsalde on!', isCorrect: true },
        { id: 'c', label: 'Gau on!', isCorrect: false },
      ],
      hintEs: '«Tarde» es la palabra más larga.',
      explanationEs: '«Arratsalde on!» se dice por la tarde.',
    },
    {
      id: 'c2-rec-2',
      promptEs: 'Te han preguntado qué tal y ya has contestado. ¿Cómo preguntas «¿y tú?»?',
      options: [
        { id: 'a', label: 'Eta zu?', isCorrect: true },
        { id: 'b', label: 'Zer moduz?', isCorrect: false },
        { id: 'c', label: 'Gero arte!', isCorrect: false },
      ],
      hintEs: '«Y» es «eta».',
      explanationEs: '«Ondo, eta zu?»: «Bien, ¿y tú?».',
    },
  ],
  retrievalOnlyOnRepeat: false,
  keyExpressions: [
    {
      titleEs: 'Decir quién eres',
      introEs: 'Para presentarte te basta con una pregunta y su respuesta.',
      items: [
        { eu: 'Nola duzu izena?', es: '¿Cómo te llamas?', useEs: 'Al pie de la letra, «¿cómo tienes el nombre?»' },
        { eu: 'Ni Ane naiz.', es: 'Yo soy Ane.', useEs: 'Para responder' },
        { eu: 'Zu Ander zara?', es: '¿Tú eres Ander?', useEs: 'Para comprobar quién es' },
      ],
      noteEs: 'Ane, Miren y Ander son nombres de persona.',
    },
    {
      titleEs: 'Hablar de otra persona',
      introEs: 'Con esto preguntas por alguien que está lejos.',
      items: [
        { eu: 'Nor da hura?', es: '¿Quién es esa persona de allí?', useEs: '«Nor» es «quién» y «da», «es»' },
        { eu: 'Hura Ander da.', es: 'Es Ander.', useEs: '«Hura» es «él» y también «ella»' },
        { eu: 'Bai', es: 'Sí' },
      ],
    },
  ],
  modelText: {
    titleEu: 'Nor da hura?',
    titleEs: '¿Quién es?',
    introEs: 'Miren y Ane no se conocen. Después llega alguien más. Escúchalo y léelo.',
    sentences: [
      {
        id: 'c2-t1',
        speaker: 'Miren',
        eu: 'Kaixo! Nola duzu izena?',
        es: '¡Hola! ¿Cómo te llamas?',
        words: [
          { eu: 'Kaixo!', es: '¡hola!' },
          { eu: 'Nola', es: 'cómo' },
          { eu: 'duzu', es: 'tienes' },
          { eu: 'izena?', es: 'el nombre' },
        ],
        explainEs: 'Miren pregunta el nombre. Donde el castellano dice «¿cómo te llamas?», el euskera dice, literalmente, «¿cómo tienes el nombre?».',
        whyEs: 'No hace falta decir «zu», «tú»: ya está en el final de «duzu». Y «izena» es «izen», «nombre», más una -a que hace de «el»: la verás en la clase 3.',
      },
      {
        id: 'c2-t2',
        speaker: 'Ane',
        eu: 'Ni Ane naiz. Eta zu?',
        es: 'Yo soy Ane. ¿Y tú?',
        words: [
          { eu: 'Ni', es: 'yo' },
          { eu: 'Ane', es: 'Ane (nombre)' },
          { eu: 'naiz.', es: 'soy' },
          { eu: 'Eta', es: 'y' },
          { eu: 'zu?', es: 'tú' },
        ],
        explainEs: 'Ane dice quién es y devuelve la pregunta con «eta zu?», como en la clase 1.',
      },
      {
        id: 'c2-t3',
        speaker: 'Miren',
        eu: 'Ni Miren naiz.',
        es: 'Yo soy Miren.',
        words: [
          { eu: 'Ni', es: 'yo' },
          { eu: 'Miren', es: 'Miren (nombre)' },
          { eu: 'naiz.', es: 'soy' },
        ],
        explainEs: 'Es la misma frase que la de Ane. Solo cambia el nombre.',
      },
      {
        id: 'c2-t4',
        speaker: 'Ane',
        eu: 'Nor da hura?',
        es: '¿Quién es esa persona de allí?',
        words: [
          { eu: 'Nor', es: 'quién' },
          { eu: 'da', es: 'es' },
          { eu: 'hura?', es: 'él, ella' },
        ],
        explainEs: 'Ane pregunta por otra persona. «Hura» es alguien que está lejos de las dos: «él» o «ella».',
        whyEs: '«Hura» también es «aquel» y «aquella»: señala a quien no está cerca ni de quien habla ni de quien escucha. Y no distingue entre hombre y mujer.',
      },
      {
        id: 'c2-t5',
        speaker: 'Miren',
        eu: 'Hura Ander da.',
        es: 'Es Ander.',
        words: [
          { eu: 'Hura', es: 'él, ella' },
          { eu: 'Ander', es: 'Ander (nombre)' },
          { eu: 'da.', es: 'es' },
        ],
        explainEs: 'Miren contesta. «Hura» sigue siendo la persona de allí, y «da» es «es»: es Ander.',
      },
      {
        id: 'c2-t6',
        speaker: 'Ane',
        eu: 'Kaixo! Zu Ander zara?',
        es: '¡Hola! ¿Tú eres Ander?',
        words: [
          { eu: 'Kaixo!', es: '¡hola!' },
          { eu: 'Zu', es: 'tú' },
          { eu: 'Ander', es: 'Ander (nombre)' },
          { eu: 'zara?', es: 'eres' },
        ],
        explainEs: 'Ahora Ane habla con Ander, no de él. Por eso dice «zu», «tú», en vez de «hura». Y «zara» es «eres».',
      },
      {
        id: 'c2-t7',
        speaker: 'Ander',
        eu: 'Bai, ni Ander naiz.',
        es: 'Sí, yo soy Ander.',
        words: [
          { eu: 'Bai,', es: 'sí' },
          { eu: 'ni', es: 'yo' },
          { eu: 'Ander', es: 'Ander (nombre)' },
          { eu: 'naiz.', es: 'soy' },
        ],
        explainEs: '«Bai» es «sí». Ander habla de sí mismo, así que vuelven «ni», «yo», y «naiz», «soy».',
      },
    ],
  },
  comprehension: [
    {
      id: 'c2-comp-1',
      promptEs: '¿Qué le pregunta Miren a Ane?',
      options: [
        { id: 'a', label: 'Qué tal está', isCorrect: false },
        { id: 'b', label: 'Cómo se llama', isCorrect: true },
        { id: 'c', label: 'De dónde es', isCorrect: false },
      ],
      hintEs: 'Mira lo que contesta Ane.',
      explanationEs: '«Nola duzu izena?» es «¿cómo te llamas?».',
    },
    {
      id: 'c2-comp-2',
      promptEs: '¿Quién es la persona de allí?',
      options: [
        { id: 'a', label: 'Miren', isCorrect: false },
        { id: 'b', label: 'Ane', isCorrect: false },
        { id: 'c', label: 'Ander', isCorrect: true },
      ],
      hintEs: 'Busca la frase que empieza por «Hura».',
      explanationEs: '«Hura Ander da»: es Ander.',
    },
    {
      id: 'c2-comp-3',
      promptEs: '¿Qué responde Ander al final?',
      options: [
        { id: 'a', label: 'Que sí, que es Ander', isCorrect: true },
        { id: 'b', label: 'Que no es Ander', isCorrect: false },
        { id: 'c', label: 'Que no conoce a Ane', isCorrect: false },
      ],
      hintEs: 'Empieza por «Bai».',
      explanationEs: '«Bai» es «sí».',
    },
  ],
  formTitleEs: '¿Dónde va «soy, eres, es»?',
  discovery: {
    id: 'c2-descubrir',
    promptEs: 'Compara estas frases. ¿Dónde está «soy, eres, es»?',
    table: {
      captionEs: 'Frases del texto y su traducción',
      headersEs: ['Euskera', 'Castellano'],
      rows: [
        [
          { text: 'Ni Ane naiz.', lang: 'eu' },
          { text: 'Yo soy Ane.', lang: 'es' },
        ],
        [
          { text: 'Zu Ander zara?', lang: 'eu' },
          { text: '¿Tú eres Ander?', lang: 'es' },
        ],
        [
          { text: 'Hura Ander da.', lang: 'eu' },
          { text: 'Él es Ander.', lang: 'es' },
        ],
      ],
    },
    options: [
      { id: 'a', label: 'En medio, como en castellano', isCorrect: false },
      { id: 'b', label: 'Al final', isCorrect: true },
      { id: 'c', label: 'Al principio', isCorrect: false },
    ],
    hintEs: '«Ane» y «Ander» son los nombres. ¿Qué viene después?',
    explanationEs: 'En el orden habitual, el verbo cierra la frase: «yo Ane soy».',
    noticeEs: 'Un truco: la primera letra coincide. Ni – naiz, zu – zara. «Da» va por libre.',
  },
  ruleCard: {
    titleEs: 'Soy, eres, es',
    points: [
      { labelEs: 'Yo: ni … naiz', exampleEu: 'Ni Ane naiz.', detailEs: 'La n- coincide: ni – naiz.' },
      {
        labelEs: 'Tú, usted: zu … zara',
        exampleEu: 'Zu Ander zara?',
        detailEs: 'La z- coincide: zu – zara. Vale para una amiga, un desconocido o tu médica.',
      },
      {
        labelEs: 'Él, ella: hura … da',
        exampleEu: 'Hura Ander da.',
        detailEs: 'Es «él» y también «ella»: los pronombres no tienen género.',
      },
    ],
    formsCaptionEs: 'Preguntar quién es',
    forms: [
      { caseEs: '¿Cómo te llamas?', exampleEu: 'Nola duzu izena?' },
      { caseEs: '¿Quién es?', exampleEu: 'Nor da?' },
      { caseEs: 'Sí', exampleEu: 'Bai' },
    ],
    extendedEs: [
      'El truco no es casualidad: la n- y la z- son marcas de persona y volverán en otros verbos, como «nago» y «zaude», o «noa» y «zoaz».',
      'El orden se puede mover. «Ni naiz Miren» también existe, pero destaca otra cosa: «soy yo quien es Miren». Para empezar, usa el orden neutro.',
      'Hay otros tratos: existe «hi», muy familiar, y en zonas del este «zu» suena más respetuoso. El curso usa siempre «zu».',
      '«Hura» también es «aquel» y «aquella».',
    ],
  },
  sounds: [{ letter: 'h', howEs: 'Muda en el sur (Hegoalde); aspirada en el norte (Iparralde). Las dos valen, y siempre se escribe.', words: ['hura'] }],
  practice: [
    {
      id: 'c2-p1',
      promptEs: 'Completa: «Ni Miren ___.»',
      thinkStepsEs: [
        'La primera palabra dice de quién se habla. ¿Quién es aquí?',
        '¿Qué verbo hacía pareja con esa palabra?',
      ],
      options: [
        { id: 'a', label: 'naiz', isCorrect: true },
        { id: 'b', label: 'zara', isCorrect: false },
        { id: 'c', label: 'da', isCorrect: false },
      ],
      hintEs: 'Empieza por la misma letra que «ni».',
      explanationEs: 'Ni – naiz: «Ni Miren naiz.»',
    },
    {
      id: 'c2-p2',
      promptEs: 'Completa: «Zu Ane ___?»',
      thinkStepsEs: [
        'Miro la primera palabra. ¿De quién se habla ahora?',
        'Busco su verbo. Que sea una pregunta no cambia la pareja.',
      ],
      options: [
        { id: 'a', label: 'naiz', isCorrect: false },
        { id: 'b', label: 'zara', isCorrect: true },
        { id: 'c', label: 'da', isCorrect: false },
      ],
      hintEs: 'Empieza por la misma letra que «zu».',
      explanationEs: 'Zu – zara: «Zu Ane zara?»',
    },
    {
      id: 'c2-p3',
      promptEs: 'Hablas de Miren, que está lejos: «Ella es Miren».',
      thinkStepsEs: [
        'Me fijo en dónde está Miren: ¿participa en la conversación?',
        'Elijo primero la palabra para esa persona y después compruebo el verbo.',
      ],
      options: [
        { id: 'a', label: 'Hura Miren da.', isCorrect: true },
        { id: 'b', label: 'Zu Miren zara.', isCorrect: false },
        { id: 'c', label: 'Ni Miren naiz.', isCorrect: false },
      ],
      hintEs: '¿Hablas de ti, con ella o de ella?',
      explanationEs: '«Hura» es «ella» y también «él».',
    },
    {
      id: 'c2-p4',
      promptEs: 'Hablas con una médica que no conoces. ¿Cómo le dices «usted»?',
      thinkStepsEs: [
        '¿Qué papel tiene la médica: habla, me escucha o hablo de ella?',
        'En euskera, ¿cambia la palabra según la confianza? Recuerdo la regla.',
      ],
      options: [
        { id: 'a', label: 'hura', isCorrect: false },
        { id: 'b', label: 'zu', isCorrect: true },
        { id: 'c', label: 'ni', isCorrect: false },
      ],
      hintEs: 'Se usa la misma palabra que con una amiga.',
      explanationEs: '«Zu» sirve para cualquier persona.',
    },
  ],
  production: PRODUCTION,
  extension: {
    id: 'c2-reto',
    promptEs:
      '«Gu» es «nosotros» o «nosotras», y «haiek», «ellos» o «ellas». Las formas que faltan son «dira» y «gara». ¿Cuál va con cada uno?',
    options: [
      { id: 'a', label: 'gu – gara · haiek – dira', isCorrect: true },
      { id: 'b', label: 'gu – dira · haiek – gara', isCorrect: false },
    ],
    hintEs: 'Usa el truco de la primera letra.',
    explanationEs: '«Gu – gara», por la misma letra; «haiek – dira», que empieza como «da».',
  },
  evidenceItemIds: ['c2-rec-1', 'c2-rec-2', 'c2-p1', 'c2-p2', 'c2-p3', ...PRODUCTION.map((p) => p.id)],
  task: {
    titleEs: 'Preséntate',
    instructionsEs:
      'Di cómo te llamas, pregunta el nombre a la otra persona y dile quién es la persona que te señala. Puedes copiar de «Frases útiles».',
    goalsTitleEs: 'En esta conversación:',
    goals: GOALS,
    doneEs: 'Os habéis presentado. Ahora revisa lo esencial de lo que has escrito.',
    placeholder: 'Ej.: Ni … naiz.',
    opening: () => ({ eu: 'Kaixo! Nola duzu izena?', es: '¡Hola! ¿Cómo te llamas?' }),
    respond: respondLesson2,
  },
  phrases: [
    { eu: 'Ni … naiz.', es: 'Yo soy…', insert: 'Ni … naiz.' },
    { eu: 'Eta zu?', es: '¿Y tú?', insert: 'Eta zu?' },
    { eu: 'Nola duzu izena?', es: '¿Cómo te llamas?', insert: 'Nola duzu izena?' },
    { eu: 'Hura … da.', es: 'Él o ella es…', insert: 'Hura … da.' },
    { eu: 'Bai', es: 'Sí', insert: 'Bai' },
    { eu: 'Agur!', es: '¡Adiós!', insert: 'Agur!' },
  ],
  usesErgative: false,
  checkSentence: (sentence) => {
    const mixed = checkPersonVerb(removeOpeningSigns(sentence));
    return mixed ?? checkOpeningSigns(sentence);
  },
  noCorrectionsEs:
    'No hay nada que ajustar. Hoy solo se revisan dos cosas: que la persona y el verbo vayan juntos (ni – naiz) y los signos ? y !. Si tienes otras dudas, apúntalas en «Duda para luego».',
  help: {
    inicio: [
      'Primero, dos preguntas para recordar los saludos. Fallar aquí también ayuda.',
      'Ejemplo de lo que dirás hoy: «Ni Miren naiz» (yo soy Miren).',
      'En castellano: hoy aprendes a decir «soy», «eres» y «es».',
    ],
    input: [
      'Ve de una en una: lee la expresión en euskera y su significado. No hay que memorizar nada.',
      'En «Frase a frase» tienes qué significa cada palabra. En la conversación, toca una palabra para ver qué significa o pulsa «Traducir» debajo de una frase para verla en castellano.',
      'En castellano: Miren y Ane se dicen cómo se llaman. Después llega Ander.',
    ],
    forma: [
      'Fíjate solo en la última palabra de cada frase.',
      'Ejemplo: «Ni Ane naiz». «Naiz» es «soy» y va al final.',
      'En castellano: primero la persona, después el nombre y al final el verbo. Ni … naiz, zu … zara, hura … da.',
    ],
    tarea: [
      'Responde solo a lo último que te han dicho.',
      'Copia este modelo y pon tu nombre: «Ni … naiz.»',
      'En castellano: di tu nombre, pregunta «Eta zu?» y, cuando te señale a alguien, responde «Hura Ander da».',
    ],
    retro: [
      'Mira la primera palabra de tu frase y busca su verbo en la ficha.',
      'Ejemplo: «ni» va con «naiz».',
      'En castellano: ni – naiz, zu – zara, hura – da. Al segundo intento verás la forma correcta.',
    ],
    cierre: [
      'Elige cómo te ves con el objetivo. No cambia tu progreso.',
      'Ejemplo: si has necesitado mirar la ficha, puedes elegir «Casi».',
      'En castellano: pulsa «Terminar la clase». Las frases de hoy entrarán en tu repaso.',
    ],
  },
  vocabulary: [
    { eu: 'ni', es: 'yo' },
    { eu: 'zu', es: 'tú, usted' },
    { eu: 'hura', es: 'él, ella' },
    { eu: 'nor', es: 'quién' },
    { eu: 'izena', es: 'el nombre' },
  ],
  theory: [
    {
      area: 'Gramática',
      points: [
        {
          ruleId: 'verbo-concordancia-persona',
          titleEs: 'El verbo cambia con la persona',
          textEs: '«ni» va con «naiz», «zu» con «zara» y «hura» con «da».',
          example: { eu: 'Ni Ane naiz.', es: 'Yo soy Ane.' },
        },
        {
          ruleId: 'pronom-hura-sin-genero',
          titleEs: '«hura» es «él» y «ella»',
          textEs: 'El euskera no distingue masculino y femenino en los pronombres.',
          example: { eu: 'Hura Ander da.', es: 'Él es Ander.' },
        },
        {
          ruleId: 'pronom-sujeto-omitido',
          titleEs: '«ni» se puede quitar',
          textEs: 'El verbo ya dice quién es: «naiz» lleva dentro el «yo».',
          example: { eu: 'Ane naiz.', es: 'Soy Ane.' },
        },
        {
          ruleId: 'pronom-interrogativos',
          titleEs: 'Dos palabras para preguntar',
          textEs: '«nor» es «quién» y «nola» es «cómo».',
          example: { eu: 'Nola duzu izena?', es: '¿Cómo te llamas?' },
        },
      ],
    },
    {
      area: 'Sintaxis',
      points: [
        {
          ruleId: 'orac-verbo-al-final',
          titleEs: 'El verbo, al final',
          textEs: 'El orden neutro es: quién, lo que dices de esa persona y, al final, el verbo.',
          example: { eu: 'Ni Miren naiz.', es: 'Yo soy Miren.' },
        },
        {
          ruleId: 'orac-interrogativo-pegado',
          titleEs: 'La palabra de pregunta, delante del verbo',
          textEs: '«nor» y «nola» van, en general, justo delante del verbo.',
          example: { eu: 'Nor da hura?', es: '¿Quién es él? / ¿Quién es ella?' },
        },
      ],
    },
    {
      area: 'Escritura y pronunciación',
      points: [
        {
          ruleId: 'pron-h',
          titleEs: 'La «h» puede sonar o no',
          textEs: 'En el sur (Hegoalde) no se pronuncia; en el norte (Iparralde) se aspira. Las dos formas son correctas, y la «h» se escribe siempre.',
          example: { eu: 'hura', es: 'él, ella' },
        },
      ],
    },
  ],
  reviewCardIds: [
    'expresion:nola-duzu-izena',
    'expresion:nor-da',
    'expresion:bai',
    'estructura:ni-naiz',
    'estructura:zu-zara',
    'estructura:hura-da',
  ],
};
