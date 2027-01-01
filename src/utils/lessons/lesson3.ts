/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Clase 3 · Irakaslea naiz · Decir a qué me dedico, con la -a final.
 * Contenido: especificaciones/2026-12-26_clase_3.md
 *
 * «Irakasle naiz», sin la -a, también existe (sint-atributo-articulo): se comenta y nunca se marca como error.
 * Persona y verbo cruzados («Ni irakaslea da») sí se ajustan, con su regla (personAgreement.ts).
 */

import { findIntendedWord } from '../answerDiagnosis';
import { answerThroughTypos } from './typos';
import { describeTypo } from './spelling';
import type { NoteKind } from '../../types';
import { describeMeaning, isCourseWord } from '../courseMeanings';
import { isCommonWord, isKnownProperName } from '../euskeraGrammar';
import { checkPersonVerb, readClauses, type Person } from '../personAgreement';
import { findProfession, findSpanishProfession, professionEs, withArticle, type Profession } from '../professions';
import { readJobClause, type JobClause } from './jobs';
import { SAYS, SPANISH, readNameClause } from './names';
import { checkOpeningSigns, removeOpeningSigns } from './signs';
import { tokenize } from './text';
import type { ClassLesson, TaskTurnInput, TaskTutorTurn } from './types';

const ANDER = findProfession('mediku')!;
const JON = findProfession('idazle')!;
/** «Sendagile» es otra manera de decir «mediku» (EH). */
const isAnderJob = ({ eu }: Profession) => ['mediku', 'sendagile'].includes(eu);

type GoalId = 'c3-g1' | 'c3-g2' | 'c3-g3';

const GOALS: ClassLesson['task']['goals'] = [
  {
    id: 'c3-g1',
    labelEs: 'Decir a qué te dedicas',
    question: { eu: 'Ni irakaslea naiz. Eta zu?', es: 'Yo soy profesor o profesora. ¿Y tú?' },
    exampleEu: 'Ni … naiz.',
  },
  {
    id: 'c3-g2',
    labelEs: 'Decir a qué se dedica Ander, que es médico',
    question: { eu: 'Eta Ander?', es: '¿Y Ander?' },
    exampleEu: 'Ander … da.',
  },
  {
    id: 'c3-g3',
    labelEs: 'Preguntar a qué se dedica Jon: prueba con una profesión, a ver si aciertas',
    question: { eu: 'Hura Jon da.', es: 'Aquel es Jon.' },
    exampleEu: 'Jon … da?',
  },
];

const STEPS: Record<GoalId, { asked: Person; told: string; expected: string; write: (job: string) => string; notAsked: string }> = {
  'c3-g1': {
    asked: 'ni',
    told: 'Eta zu?',
    expected: 'Te pregunta a qué te dedicas. Por ejemplo, «Ni ikaslea naiz.» es «soy estudiante».',
    write: (job) => `Ni ${job} naiz.`,
    notAsked: 'Te pregunta por ti: con «ni» va «naiz».',
  },
  'c3-g2': {
    asked: 'hura',
    told: 'Eta Ander?',
    expected: 'Te pregunta a qué se dedica Ander. Es médico: «Ander … da.»',
    write: (job) => `Ander ${job} da.`,
    notAsked: 'Te pregunta por Ander: con él va «da».',
  },
  'c3-g3': {
    asked: 'hura',
    told: 'Hura Jon da.',
    expected: 'Ahora preguntas tú a qué se dedica Jon. Por ejemplo: «Jon medikua da?»',
    write: (job) => `Jon ${job} da?`,
    notAsked: 'Se trata de preguntar por Jon: con él va «da».',
  },
};

const SAYS_JOB: Record<Person, string> = { ni: 'soy', zu: 'tú eres', hura: 'es' };

/** Respuestas válidas que no son una profesión: «Bankuan lan egiten dut», «Erretiratuta nago», «Ni ere bai». */
const OWN_SITUATION = /\blan(?:ean)? .*\b(?:dut|naiz|nago)\b|\blan egiten\b.*|\bdut lan\b|\b(?:erretiratu|jubilatu)(?:a|ta)?\b|\blangabezian\b|\bikasten (?:ari naiz|dut)\b/;
const ME_TOO = /\bni ere(?: bai)?$/;
const ASKS_JON = /\bzer (?:al )?da (?:jon|hura)\b|\b(?:jon|hura) zer da\b|\beta (?:jon|hura)$|\bzertan\b.*\blan\b|\blanbide/;

const lacksArticleNote = (profession: Profession) =>
  `«${profession.eu.charAt(0).toUpperCase()}${profession.eu.slice(1)}», sin la -a, también existe. Lo más habitual es «${withArticle(profession)}».`;

const commentForm = (job: JobClause, write: (job: string) => string): string | undefined => {
  if (job.lacksArticle) return lacksArticleNote(job.profession!);
  if (job.isMarkedOrder && job.profession) {
    return `Ese orden existe, pero destaca otra cosa. El neutro lleva el verbo al final: «${write(withArticle(job.profession))}»`;
  }
  return undefined;
};

const unlistedNote = (word: string) =>
  `«${word}» no está entre las profesiones que puedo comprobar. La frase está bien montada.`;

/** Lo que ha escrito en castellano, en euskera y sin cambiarle la persona; si no contesta, además se dice qué se pregunta. */
function spanishJobNote(profession: Profession, text: string, goalId: GoalId): string {
  const step = STEPS[goalId];
  const job = withArticle(profession);
  const person: Person | null = /\b(?:soy|ni|naiz)\b/i.test(text) ? 'ni' : /\b(?:eres|zu|zara)\b/i.test(text) ? 'zu' : /\b(?:es|da)\b/i.test(text) ? 'hura' : null;
  if (person !== null && person !== step.asked) {
    return `Te he entendido: «${professionEs(profession)}» es «${job}». ${person === 'ni' ? `De ti dirías «Ni ${job} naiz.» ` : ''}${step.expected}`;
  }
  if (goalId === 'c3-g2' && !isAnderJob(profession)) return `Te he entendido: «${professionEs(profession)}» es «${job}». Pero Ander es médico: «Ander … da.»`;
  return `Te he entendido. En euskera sería «${step.write(job)}»`;
}

interface TurnOptions {
  noteKind?: NoteKind;
  speakSlowly?: boolean;
}

/** Las palabras con las que se contesta a cada paso, para reconocerlas con una errata. */
const EXPECTED_WORDS: Record<GoalId, string[]> = {
  'c3-g1': ['ni', 'naiz', 'irakaslea', 'ikaslea', 'medikua', 'idazlea'],
  'c3-g2': ['ander', 'medikua', 'da'],
  'c3-g3': ['jon', 'irakaslea', 'ikaslea', 'medikua', 'idazlea', 'da'],
};

const VERBS_AND_NAMES: Record<GoalId, string[]> = { 'c3-g1': ['ni', 'naiz'], 'c3-g2': ['ander', 'da'], 'c3-g3': ['jon', 'da'] };

/** Una errata en «naiz» o en «da» no impide entender la frase, pero se dice. */
export function respondLesson3(input: TaskTurnInput): TaskTutorTurn {
  const pending = GOALS.find((g) => !input.coveredGoalIds.includes(g.id)) ?? GOALS[2];
  return answerThroughTypos(input, VERBS_AND_NAMES[pending.id as GoalId], respond);
}

function respond({ text, coveredGoalIds }: TaskTurnInput): TaskTutorTurn {
  const said = tokenize(text).join(' ');
  const covered = new Set(coveredGoalIds);
  const pending = GOALS.find((g) => !covered.has(g.id)) ?? GOALS[2];
  const step = STEPS[pending.id as GoalId];

  const build = (eu: string, es: string, noteEs?: string, { noteKind, speakSlowly = false }: TurnOptions = {}): TaskTutorTurn => {
    const ids = GOALS.map((g) => g.id).filter((id) => covered.has(id));
    return { eu, es, coveredGoalIds: ids, isComplete: ids.length === GOALS.length, speakSlowly, noteEs, noteKind };
  };
  const repeat = (noteEs: string, options?: TurnOptions) => build(pending.question.eu, pending.question.es, noteEs, options);
  const doesNotAnswer = (noteEs: string) => repeat(noteEs, { noteKind: 'no-contesta' });

  if (/\b(?:errepikatu|poliki|mantso)\b/.test(said)) return repeat(step.expected, { speakSlowly: /\b(?:poliki|mantso)\b/.test(said) });
  if (/\bez dakit\b/.test(said)) return repeat(step.expected);

  // Castellano, también mezclado: «Soy fontanera», «Ni fontanera naiz»
  const spanishJob = findSpanishProfession(text);
  const isSpanish = tokenize(text).some((t) => SPANISH.has(t));
  const saysUnlistedJob = pending.id === 'c3-g1' && /\bsoy\b/i.test(text) && !tokenize(text).some(isKnownProperName);
  if (isSpanish || (spanishJob && !tokenize(text).some((t) => findProfession(t)))) {
    return repeat(
      spanishJob ? spanishJobNote(spanishJob, text, pending.id as GoalId) : saysUnlistedJob
          ? 'Esa profesión no la tengo en la lista, y prefiero no darte una forma sin comprobar. Hoy puedes decir «Ni ikaslea naiz.»'
          : `Prueba en euskera. ${step.expected}`,
      { noteKind: 'en-castellano' }
    );
  }

  const clauses = readClauses(text);
  const jobs = clauses.map(readJobClause);
  const hasJob = (job: JobClause) => job.profession !== null || job.unlisted !== null;

  if (pending.id === 'c3-g1') {
    const own = jobs.find((job) => hasJob(job) && !job.isNegative && (job.person === 'ni' || (job.person === null && !job.subject)));
    const isOther = own === undefined && (OWN_SITUATION.test(said) || ME_TOO.test(said));
    if (own || isOther) {
      covered.add('c3-g1');
      const echo = own?.profession
        ? { eu: `Zu ${withArticle(own.profession)} zara.`, es: `Tú eres ${professionEs(own.profession)}.` }
        : { eu: 'Ondo.', es: 'Bien.' };
      const note = own?.unlisted
        ? unlistedNote(own.unlisted)
        : isOther
          ? 'Eso también contesta. Con lo de hoy, además, puedes decir «Ni ikaslea naiz.»'
          : (commentForm(own!, step.write) ?? (own!.person === null ? `Con la frase entera: «${step.write(withArticle(own!.profession!))}»` : undefined));
      // «Ni ikaslea naiz eta Ander medikua da»: contesta también a lo que viene
      const ander = jobs.find((job) => job.subject === 'Ander' && job.person === 'hura' && !job.isNegative && job.profession && isAnderJob(job.profession));
      if (ander) covered.add('c3-g2');
      const next = GOALS[ander ? 2 : 1];
      const nextNote = ander ? STEPS['c3-g3'].expected : undefined;
      return build(`${echo.eu} ${next.question.eu}`, `${echo.es} ${next.question.es}`, [note, nextNote].filter(Boolean).join(' ') || undefined);
    }
  }

  if (pending.id === 'c3-g2') {
    const about = jobs.find(
      (job) => job.profession && !job.isNegative && [null, 'Ander'].includes(job.subject) && [null, 'hura'].includes(job.person)
    );
    if (about && isAnderJob(about.profession!)) {
      covered.add('c3-g2');
      const note = commentForm(about, step.write);
      return build(
        `Bai, Ander ${withArticle(about.profession!)} da. ${GOALS[2].question.eu}`,
        `Sí, Ander es médico. ${GOALS[2].question.es}`,
        [note, STEPS['c3-g3'].expected].filter(Boolean).join(' ')
      );
    }
    if (about) return doesNotAnswer(`La frase se entiende, pero dice «${professionEs(about.profession!)}», y Ander es médico: «Ander … da.»`);
    if (jobs.some((job) => job.isNegative && job.profession)) return doesNotAnswer(`Has dicho lo que no es. ${step.expected}`);
  }

  if (pending.id === 'c3-g3') {
    const guess = jobs.find((job) => hasJob(job) && [null, 'Jon'].includes(job.subject) && [null, 'hura'].includes(job.person));
    const asks = ASKS_JON.test(said);
    if (guess || asks) {
      covered.add('c3-g3');
      const isRight = guess?.profession?.eu === JON.eu;
      const answer = guess ? (isRight ? ['Bai, ', 'Sí, '] : ['Ez, ', 'No, ']) : ['', ''];
      const note = guess
        ? [
            guess.unlisted && unlistedNote(guess.unlisted),
            commentForm(guess, step.write),
            !text.includes('?') && 'Sin el signo «?» lo estás afirmando. Para preguntar, basta con añadirlo al final.',
          ].filter(Boolean).join(' ')
        : 'Así también se pregunta. Con lo de hoy: «Jon idazlea da?»';
      return build(
        `${answer[0]}Jon ${withArticle(JON)} da. Agur! Gero arte!`,
        `${answer[1]}Jon es ${JON.es[0]}. ¡Adiós! ¡Hasta luego!`,
        note || undefined
      );
    }
    if (/\bnor da\b/.test(said)) return doesNotAnswer('«Nor da?» pregunta quién es, y ya te lo ha dicho: es Jon. Pregunta a qué se dedica: «Jon medikua da?»');
  }

  /* No contesta a lo que se preguntaba: se dice qué significa, sin marcarlo como error */

  const misspelled = jobs.find((job) => job.misspelled)?.misspelled;
  if (misspelled) {
    const good = `«${withArticle(misspelled.profession)}»`;
    const note = misspelled.isPlural
      ? `«${misspelled.written}» lleva -ak. Para una sola persona, basta la -a: ${good}`
      : describeTypo(misspelled.written, withArticle(misspelled.profession));
    return repeat(note, { noteKind: 'revisa' });
  }

  const intended = findIntendedWord(text, EXPECTED_WORDS[pending.id as GoalId]);
  if (intended) return repeat(intended, { noteKind: 'revisa' });

  const other = jobs.find((job) => job.profession);
  if (other?.isNegative) return doesNotAnswer(`La frase dice lo que no es. ${step.expected}`);
  if (other) {
    const isWrongSubject = other.subject && other.person === 'hura' && step.asked === 'hura';
    const isWellFormed = checkPersonVerb(text) === null && !(other.subject && other.person !== 'hura');
    const who = other.person === 'hura' && other.subject ? `${other.subject} es` : other.person ? SAYS_JOB[other.person] : '';
    return doesNotAnswer(
      `${isWellFormed ? 'La frase está bien hecha' : 'La frase se entiende'}, pero dice «${`${who} ${professionEs(other.profession!)}`.trim()}». ${isWrongSubject ? step.expected : step.notAsked}`
    );
  }

  const identity = clauses.map(readNameClause).find((c) => c.name && c.person && c.isClear && !c.isNegative);
  const isName = identity && !identity.name!.split(' ').some((w) => isCommonWord(w) || isCourseWord(w)) &&
    (readJobClause(identity.name!.split(' ')).subject !== null || /\p{L}.*\s\p{Lu}/u.test(text));
  if (isName) return doesNotAnswer(`La frase está bien hecha, pero dice ${SAYS[identity.person!](identity.name!)}. ${step.expected}`);

  const isUnknown = (w: string) => !isCourseWord(w) && !isCommonWord(w);
  const word = pending.id === 'c3-g1' && jobs.find((job) => job.person === 'ni')?.others.find(isUnknown);
  if (word) {
    return repeat(
      `No reconozco «${word}», así que no puedo decirte si es una profesión. Prueba a escribirla en castellano, por si la tengo, o sigue con «Ni ikaslea naiz.»`,
      { noteKind: 'no-reconocido' }
    );
  }
  const meaning = describeMeaning(text, step.told);
  const unknown = `No reconozco «${text.trim()}»: no está en el curso, así que no puedo decirte si está bien.`;
  return repeat(`${meaning?.textEs ?? unknown} ${step.expected}`, {
    noteKind: meaning && !meaning.hasUnknown ? 'no-contesta' : 'no-reconocido',
  });
}

const noArticle = (usual: string) =>
  `También existe sin la -a, sobre todo en el norte y el este. Lo más habitual es «${usual}»`;
const markedOrder = (neutral: string) => `Existe, pero destaca otra cosa. El orden neutro es «${neutral}»`;

const PRODUCTION: ClassLesson['production'] = [
  {
    id: 'c3-prod-1',
    promptEs: 'Escribe en euskera: «Yo soy estudiante».',
    thinkStepsEs: [
      '¿De quién hablo? Busco la persona y su verbo.',
      'Busco la palabra para «estudiante». ¿Cómo termina en la frase?',
      'Ordeno las piezas: ¿cuál va la última?',
    ],
    accepted: ['Ni ikaslea naiz', 'Ikaslea naiz'],
    marked: [
      { forms: ['Ni ikasle naiz', 'Ikasle naiz'], commentEs: noArticle('Ni ikaslea naiz.') },
      { forms: ['Ni naiz ikaslea'], commentEs: markedOrder('Ni ikaslea naiz.') },
    ],
    hintsEs: ['Primero «yo», después la profesión y al final el verbo.', '«Estudiante» es «ikasle». Añádele la -a.'],
    explanationEs: 'Ni ikaslea naiz. También vale «Ikaslea naiz»: el verbo ya dice que eres tú.',
  },
  {
    id: 'c3-prod-2',
    promptEs: 'Escribe en euskera: «¿Tú eres profesora?».',
    thinkStepsEs: [
      'Cambia la persona. ¿Qué verbo le toca?',
      'Busco la palabra para «profesora» y reviso cómo termina.',
      'Al preguntar, ¿cambia el orden?',
    ],
    accepted: ['Zu irakaslea zara', 'Irakaslea zara'],
    marked: [
      { forms: ['Zu irakaslea al zara', 'Irakaslea al zara'], commentEs: 'Con «al» también se pregunta. Hoy basta con «Zu irakaslea zara?»' },
      { forms: ['Zu irakasle zara', 'Irakasle zara'], commentEs: noArticle('Zu irakaslea zara?') },
      { forms: ['Zu zara irakaslea'], commentEs: markedOrder('Zu irakaslea zara?') },
    ],
    hintsEs: ['Es el mismo orden que «Yo soy estudiante».', '«Profesora» es «irakasle» más la -a, y «zu» va con «zara».'],
    explanationEs: 'Zu irakaslea zara? También vale «Irakaslea zara?».',
  },
  {
    id: 'c3-prod-3',
    promptEs: 'Escribe en euskera: «Ander es médico».',
    thinkStepsEs: [
      'Ander es otra persona, ni yo ni tú. ¿Qué verbo le toca?',
      'Ander es un hombre. ¿Cambia eso el final de la profesión?',
      'Reviso dónde queda el verbo.',
    ],
    accepted: ['Ander medikua da'],
    marked: [
      { forms: ['Ander sendagilea da'], commentEs: '«Sendagile» también es «médico». En la clase usamos «mediku»: «Ander medikua da.»' },
      { forms: ['Ander mediku da'], commentEs: noArticle('Ander medikua da.') },
      { forms: ['Ander da medikua'], commentEs: markedOrder('Ander medikua da.') },
    ],
    hintsEs: ['La -a va también con un hombre: no es femenino.', '«Médico» es «mediku» más la -a, y el verbo es «da».'],
    explanationEs: 'Ander medikua da. Con una mujer es igual: «Miren medikua da».',
  },
];

export const LESSON_3: ClassLesson = {
  id: 'c3',
  number: 3,
  titleEu: 'Irakaslea naiz',
  titleEs: 'Decir a qué me dedico',
  minutes: { inicio: '4 min', input: '7 min', forma: '10 min', tarea: '8 min', retro: '3 min', cierre: '3 min' },
  introEs: 'Hoy vas a decir a qué te dedicas, preguntárselo a otra persona y descubrir qué hace la -a del final.',
  objectiveIds: ['obj-lanbidea'],
  retrieval: [
    {
      id: 'c3-rec-1',
      promptEs: 'Ves a alguien a lo lejos y no sabes quién es. ¿Qué preguntas?',
      options: [
        { id: 'a', label: 'Zer moduz?', isCorrect: false },
        { id: 'b', label: 'Nor da hura?', isCorrect: true },
        { id: 'c', label: 'Nola duzu izena?', isCorrect: false },
      ],
      hintEs: '«Quién» es «nor».',
      explanationEs: '«Nor da hura?» es «¿quién es esa persona de allí?».',
    },
    {
      id: 'c3-rec-2',
      promptEs: 'Completa: «Zu Ane ___?»',
      options: [
        { id: 'a', label: 'da', isCorrect: false },
        { id: 'b', label: 'naiz', isCorrect: false },
        { id: 'c', label: 'zara', isCorrect: true },
      ],
      hintEs: 'La primera letra coincide con la de «zu».',
      explanationEs: 'Zu – zara: «¿Tú eres Ane?».',
    },
  ],
  retrievalOnlyOnRepeat: false,
  keyExpressions: [
    {
      titleEs: 'Cuatro profesiones',
      introEs: 'Con estas cuatro basta para hoy. Si falta la tuya, en la conversación escríbela en castellano: si la tengo, te digo cómo es.',
      items: [
        { eu: 'irakaslea', es: 'profesor, profesora', useEs: 'En el diccionario, «irakasle»' },
        { eu: 'ikaslea', es: 'estudiante', useEs: 'En el diccionario, «ikasle»' },
        { eu: 'medikua', es: 'médico, médica', useEs: 'En el diccionario, «mediku»' },
        { eu: 'idazlea', es: 'escritor, escritora', useEs: 'En el diccionario, «idazle»' },
      ],
      noteEs: 'La misma palabra vale para un hombre y para una mujer.',
    },
    {
      titleEs: 'Decirlo y preguntarlo',
      introEs: 'Son las frases de la clase 2, con una profesión donde iba el nombre.',
      items: [
        { eu: 'Ni irakaslea naiz.', es: 'Yo soy profesora.' },
        { eu: 'Zu medikua zara?', es: '¿Tú eres médico?', useEs: 'La misma frase, con «?» al final' },
        { eu: 'Eta Ane?', es: '¿Y Ane?', useEs: 'Para preguntar lo mismo de otra persona' },
        { eu: 'Ez', es: 'No' },
      ],
    },
  ],
  modelText: {
    titleEu: 'Zu irakaslea zara?',
    titleEs: '¿Eres profesor?',
    introEs: 'Miren y Ander hablan de a qué se dedican. Ane está con ellos. Escúchalo y léelo.',
    sentences: [
      {
        id: 'c3-t1',
        speaker: 'Miren',
        eu: 'Kaixo, Ander! Zu irakaslea zara?',
        es: '¡Hola, Ander! ¿Tú eres profesor?',
        words: [
          { eu: 'Kaixo,', es: 'hola' },
          { eu: 'Ander!', es: 'Ander (nombre)' },
          { eu: 'Zu', es: 'tú' },
          { eu: 'irakaslea', es: 'profesor' },
          { eu: 'zara?', es: 'eres' },
        ],
        explainEs: '«Zu … zara?» es «¿tú eres…?», como en la clase 2. Donde iba el nombre va ahora la profesión: «irakaslea».',
        whyEs: 'Para preguntar no cambia ninguna palabra: cambian la entonación y, al escribir, el «?» del final.',
      },
      {
        id: 'c3-t2',
        speaker: 'Ander',
        eu: 'Ez, ni medikua naiz. Eta zu?',
        es: 'No, yo soy médico. ¿Y tú?',
        words: [
          { eu: 'Ez,', es: 'no' },
          { eu: 'ni', es: 'yo' },
          { eu: 'medikua', es: 'médico' },
          { eu: 'naiz.', es: 'soy' },
          { eu: 'Eta', es: 'y' },
          { eu: 'zu?', es: 'tú' },
        ],
        explainEs: '«Ez» es «no». Después, Ander dice a qué se dedica con «ni … naiz», «yo soy», y devuelve la pregunta.',
      },
      {
        id: 'c3-t3',
        speaker: 'Miren',
        eu: 'Ni irakaslea naiz.',
        es: 'Yo soy profesora.',
        words: [
          { eu: 'Ni', es: 'yo' },
          { eu: 'irakaslea', es: 'profesora' },
          { eu: 'naiz.', es: 'soy' },
        ],
        explainEs: 'Miren contesta con la misma frase y su profesión. «Irakaslea» vale para «profesor» y para «profesora».',
      },
      {
        id: 'c3-t4',
        speaker: 'Ander',
        eu: 'Eta Ane?',
        es: '¿Y Ane?',
        words: [
          { eu: 'Eta', es: 'y' },
          { eu: 'Ane?', es: 'Ane (nombre)' },
        ],
        explainEs: '«Eta» es «y». Ander pregunta lo mismo de otra persona: a qué se dedica Ane.',
      },
      {
        id: 'c3-t5',
        speaker: 'Miren',
        eu: 'Ane ikaslea da.',
        es: 'Ane es estudiante.',
        words: [
          { eu: 'Ane', es: 'Ane (nombre)' },
          { eu: 'ikaslea', es: 'estudiante' },
          { eu: 'da.', es: 'es' },
        ],
        explainEs: 'Miren habla de Ane, así que usa «da», «es». «Ikaslea» es «estudiante».',
      },
      {
        id: 'c3-t6',
        speaker: 'Ane',
        eu: 'Bai, ni ikaslea naiz.',
        es: 'Sí, yo soy estudiante.',
        words: [
          { eu: 'Bai,', es: 'sí' },
          { eu: 'ni', es: 'yo' },
          { eu: 'ikaslea', es: 'estudiante' },
          { eu: 'naiz.', es: 'soy' },
        ],
        explainEs: 'Ane dice que sí, «bai», y habla de sí misma: por eso «da» pasa a «naiz». ¿Has visto que todas las profesiones acaban en -a? Lo descubrirás en «La regla».',
      },
    ],
  },
  comprehension: [
    {
      id: 'c3-comp-1',
      promptEs: '¿A qué se dedica Ander?',
      options: [
        { id: 'a', label: 'Es profesor', isCorrect: false },
        { id: 'b', label: 'Es médico', isCorrect: true },
        { id: 'c', label: 'Es estudiante', isCorrect: false },
      ],
      hintEs: 'Mira lo que contesta después de «Ez».',
      explanationEs: '«Ez, ni medikua naiz»: no, yo soy médico.',
    },
    {
      id: 'c3-comp-2',
      promptEs: '¿Quién es profesora?',
      options: [
        { id: 'a', label: 'Miren', isCorrect: true },
        { id: 'b', label: 'Ane', isCorrect: false },
        { id: 'c', label: 'Las dos', isCorrect: false },
      ],
      hintEs: 'Busca «irakaslea» con «naiz» y mira quién habla.',
      explanationEs: 'Miren dice «Ni irakaslea naiz». Ane es estudiante.',
    },
    {
      id: 'c3-comp-3',
      promptEs: '¿Qué quiere saber Ander con «Eta Ane?»?',
      options: [
        { id: 'a', label: 'Qué tal está Ane', isCorrect: false },
        { id: 'b', label: 'Dónde está Ane', isCorrect: false },
        { id: 'c', label: 'A qué se dedica Ane', isCorrect: true },
      ],
      hintEs: 'Mira lo que responde Miren.',
      explanationEs: '«Eta Ane?» es «¿y Ane?»: pregunta lo mismo de lo que se estaba hablando.',
    },
  ],
  formTitleEs: '¿Qué hace la -a del final?',
  discovery: {
    id: 'c3-descubrir',
    promptEs: 'Compara «etxe» (casa) con «etxea» (la casa), y las otras dos parejas. ¿Qué hace la -a del final?',
    table: {
      captionEs: 'Palabras sin -a y con -a, y su traducción',
      headersEs: ['Sin -a', 'Con -a', 'Castellano'],
      rows: [
        [
          { text: 'etxe', lang: 'eu' },
          { text: 'etxea', lang: 'eu', strong: 'a' },
          { text: 'la casa', lang: 'es' },
        ],
        [
          { text: 'mediku', lang: 'eu' },
          { text: 'medikua', lang: 'eu', strong: 'a' },
          { text: 'el médico, la médica', lang: 'es' },
        ],
        [
          { text: 'irakasle', lang: 'eu' },
          { text: 'irakaslea', lang: 'eu', strong: 'a' },
          { text: 'el profesor, la profesora', lang: 'es' },
        ],
      ],
    },
    options: [
      { id: 'a', label: 'Es «el» o «la», pegado al final', isCorrect: true },
      { id: 'b', label: 'Indica que es femenino', isCorrect: false },
      { id: 'c', label: 'Significa «soy»', isCorrect: false },
    ],
    hintEs: 'Mira la columna del castellano. ¿«Medikua» sirve solo para una mujer?',
    explanationEs: 'Es el artículo: donde el castellano pone «el» o «la» delante, el euskera pega una -a detrás.',
    noticeEs: 'Al decir a qué se dedica alguien, la -a se queda. El castellano ahí no pone nada: «soy profesora».',
  },
  ruleCard: {
    titleEs: 'La -a del final',
    points: [
      { labelEs: 'El, la', exampleEu: 'etxe → etxea', detailEs: 'Casa → la casa. Va pegada al final de la palabra.' },
      {
        labelEs: 'Decir a qué te dedicas',
        exampleEu: 'Ni irakaslea naiz.',
        detailEs: 'La -a normalmente se queda, aunque en castellano digas «soy profesora», sin «la».',
      },
      {
        labelEs: 'No es femenino',
        exampleEu: 'Ander medikua da. Miren medikua da.',
        detailEs: 'Es igual para un hombre y para una mujer: el euskera no tiene género.',
      },
    ],
    formsCaptionEs: 'Preguntar y responder',
    forms: [
      { caseEs: '¿Eres médico?', exampleEu: 'Zu medikua zara?' },
      { caseEs: '¿Y Ane?', exampleEu: 'Eta Ane?' },
      { caseEs: 'Sí / No', exampleEu: 'Bai / Ez' },
    ],
    extendedEs: [
      '«Miren irakasle da», sin la -a, también existe. Se usa sobre todo en el norte y el este, y con nombres de profesión. No es un error: el curso usa la forma más habitual.',
      'Si la palabra ya acaba en -a, no se añade otra: «artista» es igual con artículo y sin él.',
      'En el diccionario, las palabras están sin la -a: busca «irakasle», no «irakaslea».',
    ],
  },
  sounds: [{ letter: 'tx', howEs: 'Como la «ch» castellana. Truco para verlo escrito: t + x.', words: ['etxe', 'etxea'] }],
  practice: [
    {
      id: 'c3-p1',
      promptEs: '«Etxe» es «casa». ¿Cómo se dice «la casa»?',
      thinkStepsEs: [
        'El artículo «la»: ¿va delante o detrás en euskera?',
        '¿Va suelto o pegado a la palabra?',
      ],
      options: [
        { id: 'a', label: 'a etxe', isCorrect: false },
        { id: 'b', label: 'etxea', isCorrect: true },
        { id: 'c', label: 'etxe', isCorrect: false },
      ],
      hintEs: '«La» va pegado, y al final.',
      explanationEs: 'Etxe + a: «etxea».',
    },
    {
      id: 'c3-p2',
      promptEs: 'Completa: «Ane ___ da.» (Ane es estudiante)',
      thinkStepsEs: [
        'Leo el paréntesis: ¿qué profesión u ocupación busco?',
        'Dos opciones se parecen mucho: las leo despacio, letra a letra.',
      ],
      options: [
        { id: 'a', label: 'irakaslea', isCorrect: false },
        { id: 'b', label: 'medikua', isCorrect: false },
        { id: 'c', label: 'ikaslea', isCorrect: true },
      ],
      hintEs: 'Es la más corta de las tres… y se parece a la de «profesora».',
      explanationEs: '«Ane ikaslea da»: Ane es estudiante.',
    },
    {
      id: 'c3-p3',
      promptEs: 'Ander es un hombre: «Ander medikua da». ¿Por qué lleva -a?',
      thinkStepsEs: [
        '¿Qué añadía la -a final a las palabras de la tabla?',
        'Pienso en una palabra que no sea una persona. ¿Me sirve la misma idea?',
      ],
      options: [
        { id: 'a', label: 'Está mal: sería solo para una mujer', isCorrect: false },
        { id: 'b', label: 'Porque la -a es el artículo, no el femenino', isCorrect: true },
      ],
      hintEs: 'Piensa en «etxea»: ¿qué era ahí la -a?',
      explanationEs: 'El euskera no tiene género: «Ander medikua da» y «Miren medikua da».',
    },
    {
      id: 'c3-p4',
      promptEs: '¿Cómo suena la tx de «etxe»?',
      thinkStepsEs: [
        'Recuerdo cómo sonaba «etxe» en la clase y lo digo en voz alta.',
        'Comparo ese sonido con cada opción.',
      ],
      options: [
        { id: 'a', label: 'Como la «ch» de «chico»', isCorrect: true },
        { id: 'b', label: 'Como la x de «taxi»', isCorrect: false },
        { id: 'c', label: 'Como una t sola', isCorrect: false },
      ],
      hintEs: 'Vuelve a mirar «Un sonido», justo encima.',
      explanationEs: 'Las dos letras forman un solo sonido.',
    },
  ],
  production: PRODUCTION,
  extension: {
    id: 'c3-reto',
    promptEs:
      '«Ikasi» es «aprender», e «ikasle», quien aprende. «Idatzi» es «escribir», e «idazle», quien escribe. Si «irakurri» es «leer», ¿qué es «irakurle»?',
    options: [
      { id: 'a', label: 'Lector o lectora', isCorrect: true },
      { id: 'b', label: 'Libro', isCorrect: false },
      { id: 'c', label: 'Lectura', isCorrect: false },
    ],
    hintEs: '¿Qué pieza comparten «ikasle» e «idazle», y qué tienen en común sus significados?',
    explanationEs: 'La pieza -le forma a quien hace la acción: «irakurle» es quien lee.',
  },
  evidenceItemIds: ['c3-rec-1', 'c3-rec-2', 'c3-p1', 'c3-p2', ...PRODUCTION.map((p) => p.id)],
  task: {
    titleEs: '¿A qué se dedica cada uno?',
    instructionsEs:
      'Di a qué te dedicas y a qué se dedica Ander. Después, adivina la profesión de Jon preguntando. Si no sabes cómo se dice la tuya, escríbela en castellano: si la tengo en la lista, te la digo.',
    goalsTitleEs: 'En esta conversación:',
    goals: GOALS,
    doneEs: 'Ya sabes decir a qué se dedica cada uno. Ahora revisa lo esencial de lo que has escrito.',
    placeholder: 'Ej.: Ni … naiz.',
    opening: () => ({ eu: `Kaixo! ${GOALS[0].question.eu}`, es: `¡Hola! ${GOALS[0].question.es}` }),
    respond: respondLesson3,
  },
  phrases: [
    { eu: 'Ni … naiz.', es: 'Yo soy…', insert: 'Ni … naiz.' },
    { eu: 'Ander … da.', es: 'Ander es…', insert: 'Ander … da.' },
    { eu: 'Jon … da?', es: '¿Jon es…?', insert: 'Jon … da?' },
    { eu: 'irakaslea', es: 'profesor, profesora', insert: 'irakaslea' },
    { eu: 'ikaslea', es: 'estudiante', insert: 'ikaslea' },
    { eu: 'medikua', es: 'médico, médica', insert: 'medikua' },
    { eu: 'idazlea', es: 'escritor, escritora', insert: 'idazlea' },
  ],
  usesErgative: false,
  checkSentence: (sentence) => checkPersonVerb(removeOpeningSigns(sentence)) ?? checkOpeningSigns(sentence),
  noCorrectionsEs:
    'No hay nada que ajustar. Hoy solo se revisan dos cosas: que la persona y el verbo vayan juntos (ni – naiz) y los signos ? y !. Si tienes otras dudas, apúntalas en «Duda para luego».',
  help: {
    inicio: [
      'Primero, dos preguntas para recordar la clase 2. Fallar aquí también ayuda.',
      'Ejemplo de lo que dirás hoy: «Ni irakaslea naiz» (yo soy profesora).',
      'En castellano: hoy aprendes a decir a qué se dedica alguien y qué significa la -a del final.',
    ],
    input: [
      'Ve de una en una: lee la expresión en euskera y su significado. No hay que memorizar nada.',
      'En «Frase a frase» tienes qué significa cada palabra. En la conversación, toca una palabra para ver qué significa o pulsa «Traducir» debajo de una frase para verla en castellano.',
      'En castellano: Ander es médico, Miren es profesora y Ane es estudiante.',
    ],
    forma: [
      'Fíjate solo en la última letra de cada palabra.',
      'Ejemplo: «etxe» es «casa» y «etxea», «la casa».',
      'En castellano: «el» y «la» se dicen con una -a pegada al final. Con «soy, eres, es», la -a normalmente se queda.',
    ],
    tarea: [
      'Responde solo a lo último que te han dicho.',
      'Abre «Frases útiles»: copia «Ni … naiz.» y cambia los puntos por una profesión.',
      'En castellano: di «Ni ikaslea naiz», después «Ander medikua da» y, para preguntar por Jon, «Jon medikua da?».',
    ],
    retro: [
      'Mira la primera palabra de tu frase y busca su verbo.',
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
    { eu: 'irakasle', es: 'profesor, profesora' },
    { eu: 'ikasle', es: 'estudiante' },
    { eu: 'mediku', es: 'médico, médica' },
    { eu: 'idazle', es: 'escritor, escritora' },
    { eu: 'etxe', es: 'casa' },
    { eu: 'ez', es: 'no' },
  ],
  theory: [
    {
      area: 'Gramática',
      points: [
        {
          ruleId: 'sint-articulo-final',
          titleEs: 'El artículo va pegado al final',
          textEs: '«irakasle» es la palabra del diccionario; con el artículo «-a», «irakaslea». Esa «-a» no es femenino: vale para cualquiera.',
          example: { eu: 'irakaslea', es: 'el profesor, la profesora' },
        },
        {
          ruleId: 'sint-atributo-articulo',
          titleEs: 'Con la profesión, lo habitual es la «-a»',
          textEs: 'En castellano dices «soy profesora», sin artículo. En euskera lo habitual es ponerlo. También oirás «irakasle naiz», y no es un error.',
          example: { eu: 'Ni irakaslea naiz.', es: 'Yo soy profesora.' },
        },
        {
          ruleId: 'verbo-concordancia-persona',
          titleEs: 'Con un nombre propio, «da»',
          textEs: 'Si hablas de otra persona, el verbo es «da», igual que con «hura».',
          example: { eu: 'Ane ikaslea da.', es: 'Ane es estudiante.' },
        },
      ],
    },
    {
      area: 'Sintaxis',
      points: [
        {
          ruleId: 'orac-verbo-al-final',
          titleEs: 'La profesión, delante del verbo',
          textEs: 'El orden neutro es: quién, qué es y, al final, el verbo.',
          example: { eu: 'Ni medikua naiz.', es: 'Yo soy médico.' },
        },
      ],
    },
  ],
  reviewCardIds: [
    'estructura:irakaslea-naiz',
    'estructura:ikaslea-zara',
    'estructura:medikua-da',
    'expresion:etxea',
    'expresion:ez',
  ],
};
