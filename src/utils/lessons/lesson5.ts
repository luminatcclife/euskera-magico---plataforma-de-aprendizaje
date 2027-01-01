/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Clase 5 · Ez naiz irakaslea · Decir que no y «yo también», «yo tampoco».
 * Contenido: especificaciones/2027-01-01_clase_5.md
 *
 * Se ajustan «Ere ni bai» (orac-ere-detras) y «Ni ez irakaslea naiz» (orac-negacion). «Ez irakaslea naiz», sin coma ni
 * sujeto, puede querer decir dos cosas: se pregunta, no se marca. «Ni ere», «Baita ni ere» y «Ezta ni ere» valen.
 */

import type { NoteKind } from '../../types';
import { findIntendedWord } from '../answerDiagnosis';
import { describeMeaning } from '../courseMeanings';
import { checkEreOrder, checkEzOrder, readEreClause, type EreClause } from '../negation';
import { checkPersonVerb, readClauses } from '../personAgreement';
import { findSpanishProfession, professionEs, withArticle, type Profession } from '../professions';
import { readJobClause, type JobClause } from './jobs';
import { SPANISH } from './names';
import { checkOpeningSigns, removeOpeningSigns } from './signs';
import { describeTypo, findResemblance } from './spelling';
import { tokenize } from './text';
import { answerThroughTypos } from './typos';
import type { ClassLesson, TaskTurnInput, TaskTutorTurn } from './types';

type GoalId = 'c5-g1' | 'c5-g2' | 'c5-g3';

const GOALS: ClassLesson['task']['goals'] = [
  {
    id: 'c5-g1',
    labelEs: 'Decir que no: no eres profesor ni profesora',
    question: { eu: 'Zu irakaslea zara?', es: '¿Tú eres profesor o profesora?' },
    exampleEu: 'Ez … irakaslea.',
  },
  {
    id: 'c5-g2',
    labelEs: 'Decir «yo también»: Ane es estudiante, y tú igual',
    question: { eu: 'Ane ikaslea da. Eta zu?', es: 'Ane es estudiante. ¿Y tú?' },
    exampleEu: 'Ni ….',
  },
  {
    id: 'c5-g3',
    labelEs: 'Decir «yo tampoco»: no eres médico ni médica',
    question: { eu: 'Ni ez naiz medikua. Eta zu?', es: 'Yo no soy médico (o médica). ¿Y tú?' },
    exampleEu: 'Ni ….',
  },
];

const EXPECTED: Record<GoalId, string> = {
  'c5-g1': 'Te pregunta si eres profesor o profesora, y hoy no lo eres: «Ez … irakaslea.»',
  'c5-g2': 'Ane es estudiante, y tú también. Dilo con «ere» y «bai».',
  'c5-g3': 'Te dice que no se dedica a la medicina, y tú tampoco. Dilo con «ere» y «ez».',
};
const MODEL: Record<GoalId, string> = { 'c5-g1': 'Ez naiz irakaslea.', 'c5-g2': 'Ni ere bai.', 'c5-g3': 'Ni ere ez.' };
/** Las palabras de cada respuesta, para reconocerlas con una errata. */
const EXPECTED_WORDS: Record<GoalId, string[]> = {
  'c5-g1': ['ez', 'naiz', 'irakaslea', 'ikaslea'],
  'c5-g2': ['ni', 'ere', 'bai', 'ikaslea', 'naiz'],
  'c5-g3': ['ni', 'ere', 'ez', 'naiz', 'medikua'],
};
/** Otras maneras de decir la misma profesión (EH). */
const SAME_JOB: Record<GoalId, string[]> = {
  'c5-g1': ['irakasle', 'maisu', 'andereño'],
  'c5-g2': ['ikasle'],
  'c5-g3': ['mediku', 'sendagile'],
};
const ROLE = 'Hoy haces de estudiante';
const MORE_SPANISH = /\b(?:tambi[eé]n|tampoco)\b/i;
const OTHER_VERBS = /\bez (?:nago|dago|dut|daukat|nintzen)\b/;

const NOT_TO_BE = '«Ez» está en su sitio, pero ese verbo no es «ser». Para decir qué eres, el verbo es «naiz».';

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/* ------------------------------------------------------------------ */
/* Espacios y «es» por «ez»                                            */
/* ------------------------------------------------------------------ */

/** «Niere bai», «eznaiz», «ni ere es»: lo que se oye junto se escribe separado, y «es» también es castellano. */
function readSpacing(text: string): { text: string; notes: string[] } {
  const notes: string[] = [];
  const separate = (pattern: RegExp, good: string, noteEs: (written: string) => string) => (current: string) =>
    current.replace(pattern, (written) => {
      const note = noteEs(written);
      if (!notes.includes(note)) notes.push(note);
      return good;
    });
  const two = (good: string) => (written: string) => `«${written}» son dos palabras: «${good}».`;
  const steps = [
    separate(/\bnik?ere\b/gi, 'ni ere', two('ni ere')),
    separate(/\berebai\b/gi, 'ere bai', two('ere bai')),
    separate(/\bereez\b/gi, 'ere ez', two('ere ez')),
    separate(/\be(?:z|s)?nai[zs]\b/gi, 'ez naiz', (written) => `«${written}» suena así, pero se escribe separado: «ez naiz».`),
    separate(/^es(?=[\s.,!]*$)|^es(?=,)|\bes(?=\s+(?:nai[zs]|irakas|ikas|medik))|(?<=\b(?:ere|ni)\s+)es\b/gi, 'ez', (written) => describeTypo(written.toLowerCase(), 'ez')),
  ];
  return { text: steps.reduce((current, step) => step(current), text), notes };
}

export function respondLesson5(input: TaskTurnInput): TaskTutorTurn {
  const pending = GOALS.find((g) => !input.coveredGoalIds.includes(g.id)) ?? GOALS[2];
  const { text, notes } = readSpacing(input.text);
  const turn = answerThroughTypos({ ...input, text }, EXPECTED_WORDS[pending.id as GoalId], respond);
  if (notes.length === 0 || turn.noteKind === 'en-castellano') return turn;
  return { ...turn, noteEs: [...notes, turn.noteEs].filter(Boolean).join(' '), noteKind: turn.noteKind ?? 'revisa' };
}

/* ------------------------------------------------------------------ */
/* Contestar                                                           */
/* ------------------------------------------------------------------ */

/** Cómo sale una respuesta: vale, quizá con un comentario, o no, y se dice por qué. */
type Reading = { isDone: true; noteEs?: string } | { isDone: false; noteEs: string; noteKind: NoteKind };

const done = (noteEs?: string): Reading => ({ isDone: true, noteEs });
const review = (noteEs: string): Reading => ({ isDone: false, noteEs, noteKind: 'revisa' });
const offTopic = (noteEs: string): Reading => ({ isDone: false, noteEs, noteKind: 'no-contesta' });

/** «Ni ikaslea naiz», «Ikaslea naiz» o «Ikaslea». «Zortzi ikasle» no habla de quien contesta. */
const isOwn = (job: JobClause) => job.subject === null && (job.person === 'ni' || (job.person === null && job.others.length === 0));
const isSameJob = (job: Profession | null, goalId: GoalId) => job !== null && SAME_JOB[goalId].includes(job.eu);
const hasNo = (clause: string[]) => clause.some((w) => w.toLowerCase() === 'ez');

const lacksArticleNote = (profession: Profession) =>
  `«${profession.eu.replace(/^./, (c) => c.toUpperCase())}», sin la -a, también existe. Lo más habitual es «${withArticle(profession)}».`;

/** «Ez naiz irakaslea» y sus variantes, para «no soy» profesora o médica. */
function readDenial(clauses: string[][], goalId: 'c5-g1' | 'c5-g3'): Reading | null {
  const jobEu = goalId === 'c5-g1' ? 'irakaslea' : 'medikua';
  for (const clause of clauses) {
    const words = clause.map((w) => w.toLowerCase());
    if (!hasNo(clause) || words.includes('ere')) continue;
    const job = readJobClause(clause);
    const { profession } = job;
    const usesNaiz = words.includes('naiz');
    const ez = words.indexOf('ez');
    if (job.person === 'zu' || job.person === 'hura' || job.subject) {
      const who = job.subject ? `«${job.subject}»` : job.person === 'zu' ? '«tú»' : '«él» o «ella»';
      return offTopic(`Eso habla de ${who}, y te pregunta por ti: con «ni» va «naiz».`);
    }
    if (job.isNegative) {
      // «Ez naiz», a secas, también contesta
      if (!profession) {
        if (job.others.length > 0 || job.misspelled || job.unlisted) continue;
        return done(`Con la frase entera: «Ez naiz ${jobEu}.»`);
      }
      if (!isSameJob(profession, goalId)) {
        return offTopic(`La frase está bien hecha, pero con otra profesión: «${professionEs(profession)}». ${EXPECTED[goalId]}`);
      }
      if (job.lacksArticle) return done(lacksArticleNote(profession));
      if (words.indexOf(withArticle(profession)) < ez) {
        return done(`Ese orden existe, pero destaca otra cosa. El de la clase deja la profesión para el final: «Ez naiz ${withArticle(profession)}.»`);
      }
      return done();
    }
    if (!profession) continue;
    const good = `Ez naiz ${withArticle(profession)}.`;
    if (!usesNaiz && OTHER_VERBS.test(words.join(' '))) return review(NOT_TO_BE);
    if (!usesNaiz) return review(`Falta el verbo, justo detrás de «ez». «Soy» es «naiz».`);
    // «Ni ez irakaslea naiz» no admite otra lectura: lo señala su regla
    if (checkEzOrder(clause.join(' ')) && isSameJob(profession, goalId)) return done();
    if (ez < words.indexOf('naiz')) {
      return review(`Puede querer decir dos cosas. «${good}» es que no lo eres. Con una coma, «Ez, ${withArticle(profession)} naiz.», que sí.`);
    }
    return review(`«Ez» va justo delante del verbo, no detrás: «Ez naiz …».`);
  }
  return null;
}

/** Contestar que no a «¿Tú eres profesora?». */
function readFirst(clauses: string[][], said: string): Reading | null {
  const ere = clauses.map(readEreClause).find(Boolean);
  if (ere) return offTopic(`«Ere» es «también», y aquí aún no hay con quién coincidir: te hace una pregunta. ${EXPECTED['c5-g1']}`);
  const denial = readDenial(clauses, 'c5-g1');
  if (denial) return denial;

  const jobs = clauses.map(readJobClause);
  const positive = jobs.find((job) => isOwn(job) && (job.profession || job.unlisted) && !job.isNegative);
  // «Ez, ikaslea naiz»: el «no» va aparte
  const saysNo = clauses.some((c) => ['ez', 'ni ez', 'ez ni'].includes(c.join(' ').toLowerCase()));
  const saysYes = clauses.some((c) => c.join(' ').toLowerCase() === 'bai') || /^bai\b/.test(said);
  if (positive && isSameJob(positive.profession, 'c5-g1')) {
    return offTopic(`${saysNo ? 'Con la coma dices «no, soy profesor o profesora»' : 'Eso dice que sí lo eres'}. ${ROLE}: di que no, con «ez» delante de «naiz».`);
  }
  if (saysNo) {
    if (positive?.profession && !isSameJob(positive.profession, 'c5-g2')) return done(`Bien contestado. ${ROLE}, así que también podrías decir «Ikaslea naiz.»`);
    return done(positive ? undefined : 'Con la frase entera: «Ez, ez naiz irakaslea.»');
  }
  if (saysYes) return offTopic(`«Bai» es «sí». ${ROLE}, así que di que no: «Ez … irakaslea.»`);
  if (positive) return offTopic('La frase está bien hecha, pero te pregunta si eres profesor o profesora, y falta el «no». Empieza por «Ez».');
  return null;
}

/** Lo que falla o se comenta en una frase con «ere», cuando se espera «yo también» o «yo tampoco». */
function readCoincidence(clause: string[], ere: EreClause, lead: 'bai' | 'ez' | null, goalId: 'c5-g2' | 'c5-g3', text: string): Reading {
  const wanted = goalId === 'c5-g2' ? 'bai' : 'ez';
  const model = `«${MODEL[goalId]}»`;
  const words = clause.map((w) => w.toLowerCase());
  const job = readJobClause(clause);
  const polarity = ere.polarity ?? (goalId === 'c5-g2' ? lead : null);

  if (ere.isAboutJob) {
    return review(`Ahí «ere» amplía la profesión: «también soy ${job.profession ? professionEs(job.profession) : 'eso'}», además de otra cosa. Para «yo ${wanted === 'bai' ? 'también' : 'tampoco'}», ponlo detrás de «ni».`);
  }
  if (ere.who === null) {
    return review(`${words[0] === 'ere' ? '«Ere» no puede ir la primera. ' : ''}Falta decir quién, justo delante de «ere»: «yo» es «ni».`);
  }
  if (ere.who === 'nik') {
    return review(`Aquí va «ni», sin la -k. Con «naiz» se dice «ni»; «nik» es para otros verbos, que verás más adelante.`);
  }
  if (!['ni', 'neu'].includes(ere.who)) {
    const who = ['zu', 'zuk'].includes(ere.who) ? 'tú' : ['hura', 'hark'].includes(ere.who) ? 'él o ella' : ere.who.charAt(0).toUpperCase() + ere.who.slice(1);
    return offTopic(`Eso dice «${who} ${polarity === 'ez' ? 'tampoco' : 'también'}», y te pregunta por ti: empieza por «Ni».`);
  }
  if (job.profession && !isSameJob(job.profession, goalId)) {
    return offTopic(`Eso habla de otra profesión: «${professionEs(job.profession)}». ${EXPECTED[goalId]}`);
  }
  if (polarity !== null && polarity !== wanted) {
    return offTopic(
      wanted === 'bai'
        ? 'Eso es «yo tampoco», y acompaña a un «no». Aquí te han dicho que Ane sí es estudiante: el final cambia.'
        : 'Eso es «yo también», y acompaña a un «sí». Aquí te han dicho «ez naiz», no soy: el final cambia.'
    );
  }
  if (ere.place === 'last') return review('Las palabras son esas. Cambia el orden: «ere» va justo detrás de «ni».');
  if (words.some((w) => ['zara', 'da'].includes(w))) {
    return review(`«Ere» está en su sitio. Con «ni», el verbo es «naiz».`);
  }
  if (/\b(?:nago|dut|daukat)\b/.test(words.join(' '))) {
    return review('«Ere» está en su sitio, pero ese verbo no es «ser». Aquí puedes dejarlo sin verbo.');
  }
  // «Ni ere bay», «ni ere ezz», «ni ere ondo»
  const rest = polarity === null && ere.place === 'usual' ? words.slice(words.indexOf('ere') + 1) : [];
  if (rest.length === 1) {
    return findResemblance(rest[0], wanted) || rest[0].startsWith(wanted)
      ? review(`«Ni ere» está bien. ${describeTypo(rest[0], wanted)}`)
      : offTopic(`«Ni ere» está bien, pero detrás no va «${rest[0]}»: termina con «${wanted}».`);
  }
  if (wanted === 'ez' && polarity === null) {
    return review('Falta el «no». Cuando se coincide en un «no», «ere» lleva «ez» detrás.');
  }
  if (wanted === 'ez' && job.profession && words.includes('naiz') && !job.isNegative) {
    // «Ni ere ez medikua naiz» lo señala su regla
    return checkEzOrder(text) ? done() : review('«Ez» va justo delante del verbo: «ez naiz …».');
  }
  if (ere.place === 'first') return done();
  if (ere.isModel || job.profession) return done(job.profession && job.lacksArticle ? lacksArticleNote(job.profession) : undefined);
  if (words.length === 2) return done(`«Ni ere» también se dice. Con «bai» queda más claro: ${model}`);
  return done(`Así también se dice. En la clase usamos ${model}`);
}

/** «Yo también» y «yo tampoco». */
function readSecond(clauses: string[][], goalId: 'c5-g2' | 'c5-g3', text: string): Reading | null {
  const isToo = goalId === 'c5-g2';
  const model = `«${MODEL[goalId]}»`;
  const plain = clauses.map((c) => c.join(' ').toLowerCase());
  const lead = plain.includes('ez') ? 'ez' : plain.includes('bai') ? 'bai' : null;

  const withEre = clauses.flatMap((clause) => {
    const ere = readEreClause(clause);
    return ere ? [readCoincidence(clause, ere, lead, goalId, text)] : [];
  });
  const answer = withEre.find((r) => r.isDone) ?? withEre[0];
  if (answer) return answer;

  const jobs = clauses.map(readJobClause);
  const own = jobs.find((job) => isOwn(job) && job.profession && !job.isNegative);
  if (isToo) {
    if (own && isSameJob(own.profession, goalId)) return done(`Eso también contesta. Para decir «yo también»: ${model}`);
    if (own) return offTopic(`La frase se entiende, pero ${lowerFirst(ROLE)}, como Ane. Di «yo también», con «ere».`);
    if (jobs.some((job) => job.isNegative) || plain.some((c) => ['ez', 'ni ez'].includes(c))) {
      return offTopic(`Eso dice que no. ${ROLE}, como Ane: di «yo también», con «ere» y «bai».`);
    }
    if (plain.includes('ni bai')) return offTopic('«Ni bai» es «yo sí», como si Ane no lo fuera. Para «yo también» falta «ere», detrás de «ni».');
    if (plain.includes('bai')) return offTopic('«Bai» es «sí», pero falta decir «yo también»: «ni», «ere» y «bai», en ese orden.');
    return null;
  }
  const denial = readDenial(clauses, 'c5-g3');
  if (denial?.isDone) return done([denial.noteEs, `También contesta. Para decir «yo tampoco»: ${model}`].filter(Boolean).join(' '));
  if (denial) return denial;
  if (own && isSameJob(own.profession, goalId)) return offTopic(`Eso dice que sí lo eres. ${ROLE}: di «yo tampoco», con «ere» y «ez».`);
  if (own) return offTopic(`La frase está bien hecha, pero no dice si eres médico o médica. ${EXPECTED[goalId]}`);
  if (plain.includes('ni ez')) return offTopic('«Ni ez» es «yo no». Para «yo tampoco» falta «ere», detrás de «ni».');
  if (plain.includes('ez')) return offTopic('«Ez» es «no», pero falta decir «yo tampoco»: «ni», «ere» y «ez», en ese orden.');
  if (plain.some((c) => ['bai', 'ni bai'].includes(c))) return offTopic(`Eso dice que sí. ${ROLE}: di «yo tampoco», con «ere» y «ez».`);
  return null;
}

/** Lo que ha escrito en castellano, en euskera. */
function spanishNote(text: string, goalId: GoalId): string {
  const job = findSpanishProfession(text);
  if (/\byo tambi[eé]n\b/i.test(text)) return `«Yo también» es «Ni ere bai.»${goalId === 'c5-g2' ? '' : ` ${EXPECTED[goalId]}`}`;
  if (/\byo tampoco\b/i.test(text)) return `«Yo tampoco» es «Ni ere ez.»${goalId === 'c5-g3' ? '' : ` ${EXPECTED[goalId]}`}`;
  if (job && /\bno soy\b/i.test(text)) return `Te he entendido. En euskera sería «Ez naiz ${withArticle(job)}.»`;
  if (job && /\bsoy\b/i.test(text)) return `En euskera, eso sería «Ni ${withArticle(job)} naiz.» ${EXPECTED[goalId]}`;
  if (job) return `«${professionEs(job).replace(/^./, (c) => c.toUpperCase())}» es «${withArticle(job)}». ${EXPECTED[goalId]}`;
  if (MORE_SPANISH.test(text)) return `«También» es «ere», y «tampoco», «ere ez». ${EXPECTED[goalId]}`;
  if (/^\s*no[\s.!]*$/i.test(text)) return `«No» es «ez». ${EXPECTED[goalId]}`;
  if (/\bno soy\b/i.test(text)) return `«No soy» es «ez naiz». ${EXPECTED[goalId]}`;
  if (/^\s*yo\b/i.test(text)) return `«Yo» es «ni». ${EXPECTED[goalId]}`;
  return `Prueba en euskera. ${EXPECTED[goalId]}`;
}

function respond({ text: written, coveredGoalIds }: TaskTurnInput): TaskTutorTurn {
  const text = removeOpeningSigns(written);
  const said = tokenize(text).join(' ');
  const covered = new Set(coveredGoalIds);
  const pending = GOALS.find((g) => !covered.has(g.id)) ?? GOALS[2];
  const goalId = pending.id as GoalId;
  const expected = EXPECTED[goalId];

  const build = (eu: string, es: string, noteEs?: string, noteKind?: NoteKind, speakSlowly = false): TaskTutorTurn => {
    const ids = GOALS.map((g) => g.id).filter((id) => covered.has(id));
    return { eu, es, coveredGoalIds: ids, isComplete: ids.length === GOALS.length, speakSlowly, noteEs, noteKind };
  };
  const repeat = (noteEs: string, noteKind?: NoteKind, speakSlowly = false) =>
    build(pending.question.eu, pending.question.es, noteEs, noteKind, speakSlowly);

  if (/\b(?:errepikatu|poliki|mantso)\b/.test(said)) return repeat(expected, undefined, /\b(?:poliki|mantso)\b/.test(said));
  if (/\bez dakit\b/.test(said)) return repeat(expected);

  // Castellano, también mezclado: «no soy irakaslea», «yo ere bai»
  if (tokenize(text).some((t) => SPANISH.has(t)) || MORE_SPANISH.test(text) || (findSpanishProfession(text) && !/\b(?:naiz|ere)\b/.test(said))) {
    return repeat(spanishNote(text, goalId), 'en-castellano');
  }

  const clauses = readClauses(text);
  const reading = goalId === 'c5-g1' ? readFirst(clauses, said) : readSecond(clauses, goalId, text);
  if (reading?.isDone) {
    if (text.includes('?') && !/\beta zu\s*\?/i.test(text)) {
      return repeat('Las palabras son esas, pero lo has escrito como pregunta. Contéstalo sin «?».', 'no-contesta');
    }
    covered.add(goalId);
    const asksBack = /\beta zu\b/.test(said);
    if (goalId === 'c5-g1') {
      const next = GOALS[1].question;
      const own = asksBack ? { eu: ' Ni irakaslea naiz.', es: ' Yo soy profesor o profesora.' } : { eu: '', es: '' };
      return build(`Ondo, ez zara irakaslea.${own.eu} ${next.eu}`, `Bien, no eres profesor ni profesora.${own.es} ${next.es}`, reading.noteEs);
    }
    if (goalId === 'c5-g2') {
      const next = GOALS[2].question;
      return build(`Ondo, zu ere bai! ${next.eu}`, `Bien, ¡tú también! ${next.es}`, reading.noteEs);
    }
    return build('Zu ere ez! Agur! Gero arte!', '¡Tú tampoco! ¡Adiós! ¡Hasta luego!', reading.noteEs);
  }
  if (reading) return repeat(reading.noteEs, reading.noteKind);

  /* No contesta a lo que se preguntaba: se dice qué significa, sin marcarlo como error */

  const jobs = clauses.map(readJobClause);
  const misspelled = jobs.find((job) => job.misspelled)?.misspelled;
  if (misspelled) {
    const good = withArticle(misspelled.profession);
    return repeat(
      misspelled.isPlural ? `«${misspelled.written}» lleva -ak. Para una sola persona, basta la -a: «${good}»` : describeTypo(misspelled.written, good),
      'revisa'
    );
  }
  if (OTHER_VERBS.test(said)) return repeat(NOT_TO_BE, 'revisa');

  const intended = findIntendedWord(text, EXPECTED_WORDS[goalId]);
  if (intended) return repeat(intended, 'revisa');
  const other = jobs.find((job) => job.profession);
  if (other) return repeat(`La frase se entiende, pero te pregunta por ti. ${expected}`, 'no-contesta');

  const told = goalId === 'c5-g1' ? pending.question.eu : 'Eta zu?';
  const meaning = describeMeaning(text, told);
  const unknown = `No reconozco «${text.trim()}»: no está en el curso, así que no puedo decirte si está bien.`;
  return repeat(`${meaning?.textEs ?? unknown} ${expected}`, meaning && !meaning.hasUnknown ? 'no-contesta' : 'no-reconocido');
}

/* ------------------------------------------------------------------ */
/* Contenido                                                           */
/* ------------------------------------------------------------------ */

const noArticle = (usual: string) => `También existe sin la -a, sobre todo en el norte y el este. Lo más habitual es «${usual}»`;
const markedOrder = (neutral: string) => `Existe, pero destaca otra cosa. El orden de la clase es «${neutral}»`;

const PRODUCTION: ClassLesson['production'] = [
  {
    id: 'c5-prod-1',
    promptEs: 'Escribe en euskera: «No soy profesora».',
    thinkStepsEs: [
      '¿Qué verbo me toca a mí?',
      '¿Dónde va el «no» respecto al verbo?',
      'Coloco la profesión y reviso cómo termina.',
    ],
    accepted: ['Ez naiz irakaslea', 'Ni ez naiz irakaslea'],
    marked: [
      { forms: ['Ez naiz irakasle', 'Ni ez naiz irakasle'], commentEs: noArticle('Ez naiz irakaslea.') },
      { forms: ['Irakaslea ez naiz', 'Ni irakaslea ez naiz'], commentEs: markedOrder('Ez naiz irakaslea.') },
      {
        forms: ['Ez naiz andereñoa', 'Ni ez naiz andereñoa'],
        commentEs: '«Andereño» es «maestra». En la clase usamos «irakasle»: «Ez naiz irakaslea.»',
      },
    ],
    hintsEs: ['Empieza por «no» y pon el verbo justo detrás.', '«No soy» es «ez naiz». La profesión va al final, con su -a.'],
    explanationEs: 'Ez naiz irakaslea. Con «ni» delante también vale: «Ni ez naiz irakaslea».',
  },
  {
    id: 'c5-prod-2',
    promptEs: 'Ane dice «Ikaslea naiz». Tú también eres estudiante. Escribe en euskera: «Yo también».',
    thinkStepsEs: [
      '¿Ane ha dicho un sí o un no? De eso depende el final.',
      '¿Quién contesta? Busco la palabra para esa persona.',
      '¿Dónde va «también»: delante o detrás de ella?',
    ],
    accepted: ['Ni ere bai'],
    marked: [
      { forms: ['Baita ni ere', 'Bai ni ere', 'Ni ere'], commentEs: 'También se dice. En la clase usamos «Ni ere bai.»' },
      { forms: ['Ni ere ikaslea naiz'], commentEs: 'Bien: es la frase entera, «yo también soy estudiante». Más corto: «Ni ere bai.»' },
    ],
    hintsEs: ['Son tres palabras, y la primera es «yo».', '«También» es «ere» y va detrás de «ni». Ane ha dicho que sí: termina con «sí».'],
    explanationEs: 'Ni ere bai. Literalmente, «yo también sí».',
  },
  {
    id: 'c5-prod-3',
    promptEs: 'Escribe en euskera: «Ane no es médica».',
    thinkStepsEs: [
      '¿De quién hablo? ¿Qué verbo le toca?',
      '¿Dónde va el «no» respecto al verbo?',
      'Coloco la profesión y reviso cómo termina.',
    ],
    accepted: ['Ane ez da medikua'],
    marked: [
      { forms: ['Ane ez da sendagilea'], commentEs: '«Sendagile» también es «médica». En la clase usamos «mediku»: «Ane ez da medikua.»' },
      { forms: ['Ane ez da mediku'], commentEs: noArticle('Ane ez da medikua.') },
      { forms: ['Ane medikua ez da', 'Ez da medikua Ane', 'Ez da Ane medikua'], commentEs: markedOrder('Ane ez da medikua.') },
    ],
    hintsEs: ['Primero Ane. Después, «no» y el verbo, juntos.', '«Es» es «da», y la profesión lleva la -a.'],
    explanationEs: 'Ane ez da medikua. «Ez» y «da», juntos, y la profesión detrás.',
  },
];

export const LESSON_5: ClassLesson = {
  id: 'c5',
  number: 5,
  titleEu: 'Ez naiz irakaslea',
  titleEs: 'Decir que no y «yo también»',
  minutes: { inicio: '4 min', input: '7 min', forma: '10 min', tarea: '7 min', retro: '3 min', cierre: '3 min' },
  introEs: 'Hoy vas a decir que no eres algo, contestar «yo también» y «yo tampoco», y descubrir qué le pasa al verbo cuando dices que no.',
  objectiveIds: ['obj-ukatu'],
  retrieval: [
    {
      id: 'c5-rec-1',
      promptEs: '¿Cómo se dice «ocho estudiantes»?',
      options: [
        { id: 'a', label: 'ikasle zortzi', isCorrect: false },
        { id: 'b', label: 'zortzi ikaslea', isCorrect: false },
        { id: 'c', label: 'zortzi ikasle', isCorrect: true },
      ],
      hintEs: 'El número va delante, menos «bat». ¿Y la -a?',
      explanationEs: '«Zortzi ikasle»: el número delante y el nombre sin la -a.',
    },
    {
      id: 'c5-rec-2',
      promptEs: 'Alguien te pregunta «Zu irakaslea zara?» y sí lo eres. ¿Qué contestas?',
      options: [
        { id: 'a', label: 'Bai, ni irakaslea naiz.', isCorrect: true },
        { id: 'b', label: 'Bai, zu irakaslea zara.', isCorrect: false },
        { id: 'c', label: 'Bai, hura irakaslea da.', isCorrect: false },
      ],
      hintEs: 'Hablas de ti: ¿«ni», «zu» o «hura»?',
      explanationEs: '«Sí, yo soy profesora.» Hoy aprendes a contestar que no.',
    },
  ],
  retrievalOnlyOnRepeat: false,
  keyExpressions: [
    {
      titleEs: 'Decir que no',
      introEs: 'Ya conoces «ez», que es «no». Hoy lo juntas con el verbo para decir «no soy», «no eres» y «no es».',
      items: [
        { eu: 'Ez naiz irakaslea.', es: 'No soy profesor. / No soy profesora.', useEs: '«Ez naiz» es «no soy»' },
        { eu: 'Ez zara medikua.', es: 'No eres médico. / No eres médica.', useEs: '«Ez zara» es «no eres»' },
        { eu: 'Ez da ikaslea.', es: 'No es estudiante.', useEs: '«Ez da» es «no es»' },
      ],
    },
    {
      titleEs: 'Yo también, yo tampoco',
      introEs: 'Dos respuestas muy cortas que vas a usar todos los días. Las dos llevan una palabra nueva: «ere».',
      items: [
        { eu: 'ere', es: 'también', useEs: 'Nunca va la primera: se pone detrás de la persona' },
        { eu: 'Ni ere bai.', es: 'Yo también.', useEs: 'Literalmente, «yo también sí». Contesta a alguien que ha dicho que sí' },
        { eu: 'Ni ere ez.', es: 'Yo tampoco.', useEs: 'Literalmente, «yo también no». Contesta a alguien que ha dicho que no' },
      ],
      noteEs: 'El euskera no tiene una palabra suelta para «tampoco»: lo dice con «ere» y «ez».',
    },
  ],
  modelText: {
    titleEu: 'Nor da irakaslea?',
    titleEs: '¿Quién es la profesora?',
    introEs: 'Primer día de curso. Iker llega tarde y no sabe quién da la clase. Escúchalo y léelo.',
    sentences: [
      {
        id: 'c5-t1',
        speaker: 'Iker',
        eu: 'Kaixo! Zu irakaslea zara?',
        es: '¡Hola! ¿Tú eres el profesor?',
        words: [
          { eu: 'Kaixo!', es: 'hola' },
          { eu: 'Zu', es: 'tú' },
          { eu: 'irakaslea', es: 'profesor' },
          { eu: 'zara?', es: 'eres' },
        ],
        explainEs: 'Iker se lo pregunta a Ander. Es la pregunta de la clase 3, con «zu» y «zara».',
      },
      {
        id: 'c5-t2',
        speaker: 'Ander',
        eu: 'Ez, ez naiz irakaslea.',
        es: 'No, no soy profesor.',
        words: [
          { eu: 'Ez,', es: 'no' },
          { eu: 'ez', es: 'no' },
          { eu: 'naiz', es: 'soy' },
          { eu: 'irakaslea.', es: 'profesor' },
        ],
        explainEs: 'Dos veces «ez», igual que en castellano: «no, no soy profesor». El primero contesta y el segundo va con el verbo.',
        whyEs: 'La coma importa. «Ez, irakaslea naiz» querría decir «no, soy profesor»: lo contrario.',
      },
      {
        id: 'c5-t3',
        speaker: 'Ane',
        eu: 'Ni ere ez. Ikaslea naiz.',
        es: 'Yo tampoco. Soy estudiante.',
        words: [
          { eu: 'Ni', es: 'yo' },
          { eu: 'ere', es: 'también' },
          { eu: 'ez.', es: 'no' },
          { eu: 'Ikaslea', es: 'estudiante' },
          { eu: 'naiz.', es: 'soy' },
        ],
        explainEs: 'Ander ha dicho que no es profesor, y Ane tampoco lo es. Por eso termina con «ez». Después dice lo que sí es.',
      },
      {
        id: 'c5-t4',
        speaker: 'Iker',
        eu: 'Ni ere bai! Nor da irakaslea?',
        es: '¡Yo también! ¿Quién es la profesora?',
        words: [
          { eu: 'Ni', es: 'yo' },
          { eu: 'ere', es: 'también' },
          { eu: 'bai!', es: 'sí' },
          { eu: 'Nor', es: 'quién' },
          { eu: 'da', es: 'es' },
          { eu: 'irakaslea?', es: 'profesora' },
        ],
        explainEs: 'Ane acaba de decir que es estudiante, e Iker también lo es: por eso termina con «bai». «Nor da» es de la clase 2.',
      },
      {
        id: 'c5-t5',
        speaker: 'Ander',
        eu: 'Miren. Ni medikua naiz.',
        es: 'Miren. Yo soy médico.',
        words: [
          { eu: 'Miren.', es: 'Miren (nombre)' },
          { eu: 'Ni', es: 'yo' },
          { eu: 'medikua', es: 'médico' },
          { eu: 'naiz.', es: 'soy' },
        ],
        explainEs: 'La profesora es Miren. Fíjate: al decir lo que es, Ander pone el verbo al final. Al decir lo que no era, no estaba ahí.',
      },
    ],
  },
  comprehension: [
    {
      id: 'c5-comp-1',
      promptEs: '¿Quiénes son estudiantes?',
      options: [
        { id: 'a', label: 'Ane y Ander', isCorrect: false },
        { id: 'b', label: 'Ane e Iker', isCorrect: true },
        { id: 'c', label: 'Solo Ane', isCorrect: false },
      ],
      hintEs: 'Una persona dice «Ikaslea naiz». ¿Quién contesta justo después?',
      explanationEs: 'Ane dice que es estudiante, e Iker contesta «Ni ere bai!»: él también.',
    },
    {
      id: 'c5-comp-2',
      promptEs: 'Ane dice «Ni ere ez». ¿Qué es lo que no es?',
      options: [
        { id: 'a', label: 'Estudiante', isCorrect: false },
        { id: 'b', label: 'Médica', isCorrect: false },
        { id: 'c', label: 'Profesora', isCorrect: true },
      ],
      hintEs: 'Contesta a lo que acaba de decir Ander.',
      explanationEs: 'Ander ha dicho que no es profesor, y Ane dice «yo tampoco».',
    },
    {
      id: 'c5-comp-3',
      promptEs: '¿A qué se dedica Ander?',
      options: [
        { id: 'a', label: 'Es médico', isCorrect: true },
        { id: 'b', label: 'Es profesor', isCorrect: false },
        { id: 'c', label: 'Es estudiante', isCorrect: false },
      ],
      hintEs: 'Lo dice en la última frase.',
      explanationEs: '«Ni medikua naiz»: yo soy médico.',
    },
  ],
  formTitleEs: '¿Dónde va el verbo al decir que no?',
  discovery: {
    id: 'c5-descubrir',
    promptEs: 'Compara las dos columnas y busca el verbo. ¿Dónde se pone al decir que no?',
    table: {
      captionEs: 'La misma frase, diciendo que sí y diciendo que no',
      headersEs: ['Sí', 'No'],
      rows: [
        [
          { text: 'Ni irakaslea naiz.', lang: 'eu', strong: 'naiz' },
          { text: 'Ni ez naiz irakaslea.', lang: 'eu', strong: 'ez naiz' },
        ],
        [
          { text: 'Zu medikua zara.', lang: 'eu', strong: 'zara' },
          { text: 'Zu ez zara medikua.', lang: 'eu', strong: 'ez zara' },
        ],
        [
          { text: 'Ane ikaslea da.', lang: 'eu', strong: 'da' },
          { text: 'Ane ez da ikaslea.', lang: 'eu', strong: 'ez da' },
        ],
      ],
    },
    options: [
      { id: 'a', label: 'Se queda al final', isCorrect: false },
      { id: 'b', label: 'Justo detrás de «ez»', isCorrect: true },
      { id: 'c', label: 'Delante de «ez»', isCorrect: false },
    ],
    hintEs: 'En la primera columna el verbo cierra la frase. En la segunda, mira qué palabra tiene a su izquierda.',
    explanationEs: '«Ez» se lleva el verbo consigo: «ez naiz», «ez zara», «ez da». La profesión pasa al final.',
    noticeEs: 'La -a no se mueve ni se pierde: «irakaslea», «medikua», «ikaslea» son iguales en las dos columnas.',
  },
  ruleCard: {
    titleEs: '«Ez» con el verbo, «ere» con la persona',
    points: [
      { labelEs: '«Ez» y el verbo, juntos', exampleEu: 'Ez naiz irakaslea.', detailEs: 'Nada entre los dos. La profesión va detrás, con su -a.' },
      { labelEs: '«Ere», detrás de la persona', exampleEu: 'Ni ere bai.', detailEs: 'En castellano puedes decir «también yo». En euskera, «ere» nunca empieza.' },
      {
        labelEs: 'Termina como te lo han dicho',
        exampleEu: 'Ni ere bai. / Ni ere ez.',
        detailEs: 'Si te han dicho un sí, «bai»: yo también. Si te han dicho un no, «ez»: yo tampoco.',
      },
    ],
    formsCaptionEs: 'Negar con las tres personas',
    forms: [
      { caseEs: 'No soy…', exampleEu: '(Ni) ez naiz ikaslea.' },
      { caseEs: 'No eres…', exampleEu: '(Zu) ez zara ikaslea.' },
      { caseEs: 'No es…', exampleEu: '(Hura) ez da ikaslea.' },
    ],
    extendedEs: [
      'También oirás «Baita ni ere» (yo también) y «Ezta ni ere» (yo tampoco). Significan lo mismo. En algunas zonas basta con «Ni ere».',
      '«Irakaslea ez naiz», con la profesión delante, existe, pero destaca la profesión: «profesora no soy».',
      'Al hablar, «ez» se une al verbo: «ez da» suena «ezta» y «ez naiz» puede sonar «enaiz» o «eznaiz». Se escribe siempre separado.',
    ],
  },
  sounds: [],
  practice: [
    {
      id: 'c5-p1',
      promptEs: '¿Cómo se dice «no soy médico»?',
      thinkStepsEs: [
        'Busco en cada opción el «no» y el verbo.',
        '¿Van juntos o separados? ¿Cuál de los dos va antes?',
      ],
      options: [
        { id: 'a', label: 'Naiz ez medikua.', isCorrect: false },
        { id: 'b', label: 'Medikua naiz ez.', isCorrect: false },
        { id: 'c', label: 'Ez naiz medikua.', isCorrect: true },
      ],
      hintEs: 'Primero «no», y el verbo justo detrás.',
      explanationEs: '«Ez naiz» juntos, y la profesión al final.',
    },
    {
      id: 'c5-p2',
      promptEs: 'Completa: «Ane ez ___ medikua».',
      thinkStepsEs: [
        '¿De quién habla la frase?',
        'Al decir que no, ¿cambia el verbo o es el de siempre?',
      ],
      options: [
        { id: 'a', label: 'naiz', isCorrect: false },
        { id: 'b', label: 'da', isCorrect: true },
        { id: 'c', label: 'zara', isCorrect: false },
      ],
      hintEs: 'Hablas de Ane, como con «hura».',
      explanationEs: '«Ane ez da medikua»: Ane no es médica. Cada persona conserva su verbo.',
    },
    {
      id: 'c5-p3',
      promptEs: 'Miren dice: «Ni irakaslea naiz.» Tú también lo eres. ¿Qué contestas?',
      thinkStepsEs: [
        '¿Miren ha dicho un sí o un no?',
        '¿Con qué palabra termino para decir lo mismo que Miren?',
        '¿En qué sitio va «ere»?',
      ],
      options: [
        { id: 'a', label: 'Ni ere bai.', isCorrect: true },
        { id: 'b', label: 'Ni ere ez.', isCorrect: false },
        { id: 'c', label: 'Ere ni bai.', isCorrect: false },
      ],
      hintEs: 'Miren ha dicho un sí. Y «ere» no puede ir la primera.',
      explanationEs: '«Ni ere bai»: yo también.',
    },
    {
      id: 'c5-p4',
      promptEs: 'Ander dice: «Ni ez naiz ikaslea.» Tú tampoco lo eres. ¿Qué contestas?',
      thinkStepsEs: [
        '¿Ander ha dicho un sí o un no?',
        'Estoy en su mismo caso. ¿Con qué palabra termino?',
        '¿Detrás de qué palabra va «ere»?',
      ],
      options: [
        { id: 'a', label: 'Ni ere bai.', isCorrect: false },
        { id: 'b', label: 'Ni ere ez.', isCorrect: true },
        { id: 'c', label: 'Ni ez ere.', isCorrect: false },
      ],
      hintEs: 'Ander ha dicho un no. ¿Con qué palabra terminas?',
      explanationEs: '«Ni ere ez»: yo tampoco. Responde a un «ez» con otro «ez».',
    },
  ],
  production: PRODUCTION,
  extension: {
    id: 'c5-reto',
    promptEs: 'Junta las dos reglas de hoy. ¿Cómo se dice «Ane tampoco es médica»?',
    options: [
      { id: 'a', label: 'Ere Ane ez da medikua.', isCorrect: false },
      { id: 'b', label: 'Ane ere medikua ez.', isCorrect: false },
      { id: 'c', label: 'Ane ere ez da medikua.', isCorrect: true },
    ],
    hintEs: '«Ere» detrás de Ane, y «ez» pegado a su verbo.',
    explanationEs: '«Ane ere» es «también Ane» y «ez da medikua», «no es médica». Juntas: Ane tampoco es médica.',
  },
  evidenceItemIds: ['c5-rec-1', 'c5-rec-2', 'c5-p1', 'c5-p2', 'c5-p3', 'c5-p4', ...PRODUCTION.map((p) => p.id)],
  task: {
    titleEs: '¿Y tú?',
    instructionsEs: 'Hoy haces de estudiante: no eres profesor ni profesora, ni médico ni médica. Contesta a lo que te digan: que no, que tú también o que tú tampoco.',
    goalsTitleEs: 'En esta conversación:',
    goals: GOALS,
    doneEs: 'Ya sabes decir que no y contestar «yo también» y «yo tampoco». Ahora revisa lo esencial de lo que has escrito.',
    placeholder: 'Ej.: Ez …',
    opening: () => ({ eu: `Kaixo! ${GOALS[0].question.eu}`, es: `¡Hola! ${GOALS[0].question.es}` }),
    respond: respondLesson5,
  },
  phrases: [
    { eu: 'Ez naiz …', es: 'No soy…', insert: 'Ez naiz …' },
    { eu: 'ere', es: 'también', insert: 'ere' },
    { eu: 'ni', es: 'yo', insert: 'ni' },
    { eu: 'bai', es: 'sí', insert: 'bai' },
    { eu: 'ez', es: 'no', insert: 'ez' },
    { eu: 'irakaslea', es: 'profesor, profesora', insert: 'irakaslea' },
    { eu: 'ikaslea', es: 'estudiante', insert: 'ikaslea' },
    { eu: 'medikua', es: 'médico, médica', insert: 'medikua' },
  ],
  usesErgative: false,
  checkSentence: (sentence) => {
    const text = removeOpeningSigns(sentence);
    return checkPersonVerb(text) ?? checkEreOrder(text) ?? checkEzOrder(text) ?? checkOpeningSigns(sentence);
  },
  noCorrectionsEs:
    'No hay nada que ajustar. Hoy se revisan cuatro cosas: que «ez» vaya junto al verbo, que «ere» vaya detrás de la persona, que la persona y el verbo casen (ni – naiz) y los signos ? y !. Si tienes otras dudas, apúntalas en «Duda para luego».',
  help: {
    inicio: [
      'Primero, dos preguntas para recordar las clases 3 y 4. Fallar aquí también ayuda.',
      'Ejemplo de lo que dirás hoy: «Ez naiz irakaslea» (no soy profesora).',
      'En castellano: hoy aprendes a decir que no eres algo, «yo también» y «yo tampoco».',
    ],
    input: [
      'Ve de una en una. Fíjate en cómo acaba cada respuesta corta: con «bai» o con «ez».',
      'En «Frase a frase» tienes qué significa cada palabra. En la conversación, toca una palabra para ver qué significa o pulsa «Traducir» debajo de una frase para verla en castellano.',
      'En castellano: Ander no es profesor y Ane tampoco. Ane e Iker son estudiantes, y la profesora es Miren.',
    ],
    forma: [
      'Busca solo el verbo: «naiz», «zara» o «da». ¿Está al final o no?',
      'Ejemplo: «Ni irakaslea naiz» dice que sí, y «Ni ez naiz irakaslea», que no.',
      'En castellano: al decir que no, el verbo deja el final y va pegado a «ez».',
    ],
    tarea: [
      'Responde solo a lo último que te han dicho.',
      'Mira si te han dicho un sí o un no: la última palabra de «Ni ere …» es la misma.',
      'En castellano: di «Ez naiz irakaslea», después «Ni ere bai» y, al final, «Ni ere ez».',
    ],
    retro: [
      'Mira qué palabra va detrás de «ez» y cuál va delante de «ere».',
      'Ejemplo: «Ni ez naiz irakaslea», con «ez» y «naiz» juntos.',
      'En castellano: «no» junto al verbo y «también» detrás de la persona. Al segundo intento verás la forma correcta.',
    ],
    cierre: [
      'Elige cómo te ves con el objetivo. No cambia tu progreso.',
      'Ejemplo: si has dudado entre «bai» y «ez», puedes elegir «Casi».',
      'En castellano: pulsa «Terminar la clase». Las frases de hoy entrarán en tu repaso.',
    ],
  },
  vocabulary: [
    { eu: 'ez naiz', es: 'no soy' },
    { eu: 'ez zara', es: 'no eres' },
    { eu: 'ez da', es: 'no es' },
    { eu: 'ere', es: 'también' },
    { eu: 'ni ere bai', es: 'yo también' },
    { eu: 'ni ere ez', es: 'yo tampoco' },
  ],
  theory: [
    {
      area: 'Gramática',
      points: [
        {
          ruleId: 'pronom-sujeto-omitido',
          titleEs: '«ni» se puede quitar al negar',
          textEs: '«naiz» ya dice que eres tú. Pero en «ni ere bai» no hay verbo: ahí «ni» hace falta.',
          example: { eu: 'Ez naiz irakaslea.', es: 'No soy profesora.' },
        },
      ],
    },
    {
      area: 'Sintaxis',
      points: [
        {
          ruleId: 'orac-negacion',
          titleEs: '«ez», justo delante del verbo',
          textEs: 'Al decir que sí, el verbo va al final. Al decir que no, va pegado a «ez», y la profesión pasa detrás.',
          example: { eu: 'Ane ez da medikua.', es: 'Ane no es médica.' },
        },
        {
          ruleId: 'orac-ere-detras',
          titleEs: '«ere», detrás de la palabra que amplía',
          textEs: '«ni ere» es «yo también». Nunca empieza la frase.',
          example: { eu: 'Ni ere bai.', es: 'Yo también.' },
        },
      ],
    },
    {
      area: 'Escritura y pronunciación',
      points: [
        {
          ruleId: 'pron-ez-verbo',
          titleEs: 'Se escribe separado y suena junto',
          textEs: '«ez da» se dice «ezta», y «ez naiz», «enaiz» o «eznaiz». Al escribir, siempre dos palabras.',
          example: { eu: 'Ez da ikaslea.', es: 'No es estudiante.' },
        },
      ],
    },
  ],
  reviewCardIds: ['estructura:ez-naiz', 'estructura:ez-da', 'expresion:ni-ere-bai', 'expresion:ni-ere-ez'],
};
