/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Sesión del aula interactiva (ver analisis_psicopedagogico.md, sección 4).
 *
 * - Seis fases con una sola actividad central cada vez: inicio, texto modelo, regla, tarea,
 *   correcciones y cierre. Las duraciones son orientativas; no hay cuenta atrás.
 * - En la práctica controlada la corrección es inmediata y primero pide reformular: una pista,
 *   después otra más concreta y, al final, la solución.
 * - En la tarea comunicativa la corrección es ligera: un ajuste por mensaje como máximo, dentro de la
 *   respuesta de la profesora y solo con una regla que lo respalde. Todos se recogen para la fase de
 *   correcciones, donde el alumno reformula su propia frase.
 *
 * Aquí está el funcionamiento, común a todas las clases. El contenido de cada una está en lessons/.
 */

import { ChatMessage, MessageAdjustment, NOTE_KINDS } from '../types';
import { analyzeSentence, ErgativeIssue, SentenceAnalysis } from './euskeraGrammar';
import { etiquetaRespaldo, paraAlumno, puedeMarcarError, regla } from './gramatikaRepository';
import { diagnoseAnswer } from './answerDiagnosis';
import { ERE_RULE, EZ_RULE } from './negation';
import { BAT_RULE } from './quantities';
import { PERSONS, PERSON_RULE, findPersonMismatch } from './personAgreement';
import { reframeErrorNeutrally } from './neuroAdaptive';
import { isValidDateKey, toDateKey } from './spacedReview';
import { CLASS_LESSONS, LEGACY_LESSON_ID, getLesson, isLessonId } from './lessons';
import { checkErgative } from './lessons/lesson12';
import { removeOpeningSigns } from './lessons/signs';
import { normalizeAnswer, splitSentences, tokenize } from './lessons/text';
import {
  CLASS_PHASE_IDS,
  ChoiceItem,
  ClassLesson,
  ClassPhaseId,
  CorrectionIssue,
  LessonId,
  ProductionItem,
} from './lessons/types';

export { normalizeAnswer, splitSentences };

export const CLASS_SESSION_STORAGE_KEY = 'euskera_class_session';

/* ------------------------------------------------------------------ */
/* Fases                                                               */
/* ------------------------------------------------------------------ */

export function getAdjacentPhaseId(id: ClassPhaseId, step: 1 | -1): ClassPhaseId | null {
  const index = CLASS_PHASE_IDS.indexOf(id) + step;
  return index >= 0 && index < CLASS_PHASE_IDS.length ? CLASS_PHASE_IDS[index] : null;
}

/* ------------------------------------------------------------------ */
/* Correcciones recogidas y reformulación                              */
/* ------------------------------------------------------------------ */

export type CorrectionStatus = 'pendiente' | 'reformulada' | 'vista';

export interface CollectedCorrection {
  id: string;
  original: string;
  suggested: string;
  issue: CorrectionIssue;
  explanation: string;
  status: CorrectionStatus;
  attempts: number;
  lastAttempt?: string;
}

/** Correcciones que se guardan como mucho en una sesión (las más recientes). */
export const MAX_SESSION_CORRECTIONS = 8;

/** Primera invitación a reformular, según el tipo de ajuste. No da la respuesta. */
export const ISSUE_PROMPTS: Record<CorrectionIssue, string> = {
  'missing-ergative': 'Aquí alguien actúa sobre algo. ¿Lleva su marca quien actúa?',
  'unexpected-ergative': 'Aquí nadie actúa sobre un objeto. ¿Hace falta la marca -k?',
  'double-r-spelling': 'La marca está bien. Revisa cómo se escribe el nombre al añadir -ek.',
  'person-verb': 'Mira quién es y el verbo. ¿Qué verbo acompaña a esa persona?',
  'bat-order': 'Mira dónde está «bat». ¿Va delante o detrás del nombre?',
  'ere-order': 'Mira dónde está «ere». ¿Qué palabra lleva delante?',
  'ez-order': 'Mira qué hay entre «ez» y el verbo. ¿Van juntos?',
  'opening-sign': 'Mira los signos. ¿Cuántos usa el euskera?',
};

type SentenceChecker = ClassLesson['checkSentence'];

/** Añade las correcciones de un mensaje de la tarea, sin duplicar frases ya recogidas. */
export function collectCorrections(
  list: CollectedCorrection[],
  message: string,
  createId: (index: number) => string,
  check: SentenceChecker = checkErgative
): CollectedCorrection[] {
  const known = new Set(list.map((c) => normalizeAnswer(c.original)));
  const added: CollectedCorrection[] = [];
  splitSentences(message).forEach((sentence, index) => {
    const found = check(sentence);
    const key = normalizeAnswer(sentence);
    if (!found || known.has(key)) return;
    known.add(key);
    added.push({
      id: createId(index),
      original: sentence,
      ...found,
      status: 'pendiente',
      attempts: 0,
    });
  });
  if (added.length === 0) return list;
  return [...list, ...added].slice(-MAX_SESSION_CORRECTIONS);
}

/** Regla de la base que cubre cada ajuste que puede salir en la conversación. Los signos solo van a «Correcciones». */
const ISSUE_RULES: Partial<Record<CorrectionIssue, string>> = {
  'missing-ergative': 'decl-nork',
  'unexpected-ergative': 'decl-nor',
  'double-r-spelling': 'orto-r-final',
  'person-verb': PERSON_RULE,
  'bat-order': BAT_RULE,
  'ere-order': ERE_RULE,
  'ez-order': EZ_RULE,
};

/** Veces que se muestra el mismo ajuste en la conversación; el resto queda para «Correcciones». */
export const MAX_LIVE_ADJUSTMENTS_PER_RULE = 2;

/**
 * El ajuste de una frase, solo si su regla tiene respaldo para marcar error (puedeMarcarError).
 * La explicación es la de la base; con la persona y el verbo, la misma, dicha para las palabras de la frase.
 */
export function findBackedAdjustment(sentence: string, check: SentenceChecker = checkErgative): MessageAdjustment | null {
  const found = check(sentence);
  const ruleId = found && ISSUE_RULES[found.issue];
  const rule = ruleId ? regla(ruleId) : undefined;
  if (!found || !rule?.errorTipico || !puedeMarcarError(rule)) return null;
  return {
    ruleId: rule.id,
    original: sentence,
    suggested: found.suggested,
    explanationEs: found.issue === 'person-verb' ? found.explanation : rule.errorTipico.explicacion,
    whyEs: paraAlumno(rule.porque ?? rule.regla),
    sourceLabel: etiquetaRespaldo(rule),
  };
}

/** El ajuste que se enseña dentro de la respuesta de la profesora: uno por mensaje como máximo. */
export function findLiveAdjustment(
  message: string,
  previous: ChatMessage[],
  check: SentenceChecker = checkErgative
): MessageAdjustment | null {
  for (const sentence of splitSentences(message)) {
    const adjustment = findBackedAdjustment(sentence, check);
    if (!adjustment) continue;
    const shown = previous.filter((m) => m.adjustment?.ruleId === adjustment.ruleId).length;
    if (shown < MAX_LIVE_ADJUSTMENTS_PER_RULE) return adjustment;
  }
  return null;
}

export type AttemptOutcome = 'correcta' | 'pista' | 'solucion';

/** Segunda pista de una corrección: el dato concreto, sin escribir la frase corregida. */
export function getCorrectionSecondHint(correction: CollectedCorrection): string {
  // Con una errata, el sitio o la persona ya están bien: se dice la letra, no otra vez la regla
  const typo = correction.lastAttempt ? diagnoseAnswer(correction.lastAttempt, [correction.suggested]) : null;
  if (typo?.isOnlySpelling) return typo.textEs;
  if (correction.issue === 'person-verb') return 'La primera letra ayuda: ni – naiz, zu – zara. Y «hura» va con «da».';
  if (correction.issue === 'bat-order') return 'Primero el nombre y después «bat».';
  if (correction.issue === 'ere-order') return 'Primero quién, y «ere» justo detrás.';
  if (correction.issue === 'ez-order') return 'Junta «ez» con el verbo y deja la profesión para el final.';
  if (correction.issue === 'opening-sign') return 'Quita el signo del principio y deja solo el del final.';
  const analysis = analyzeSentence(correction.original);
  return reframeErrorNeutrally(correction.issue, analysis.detectedSubject).calibrationMessage;
}

/**
 * ¿Casan ya la persona y el verbo? Vale cambiar el verbo o la persona («Zu Ane naiz» → «Ni Ane naiz»), y también
 * quitar «ni», «zu» o «hura»: el verbo ya dice quién es. El resto del mensaje puede ir o no.
 */
function fixesPerson(original: string, attempt: string): boolean {
  const found = findPersonMismatch(removeOpeningSigns(original));
  const written = ` ${normalizeAnswer(attempt)} `;
  return found !== null && [found.suggested, found.alternative].some((form) => {
    const [person, ...rest] = tokenize(form);
    const bare = ` ${rest.join(' ')} `;
    return written.includes(` ${person}${bare}`) || (written.includes(bare) && !PERSONS.some((p) => written.includes(` ${p}${bare}`)));
  });
}

/** ¿Dice lo mismo que la forma sugerida? Con los signos, cuentan justo los signos de apertura. */
function matchesSuggested(correction: CollectedCorrection, attempt: string): boolean {
  const written = normalizeAnswer(attempt);
  const suggested = normalizeAnswer(correction.suggested);
  if (correction.issue === 'opening-sign') return written === suggested && !/[¿¡]/.test(attempt);
  if (correction.issue === 'person-verb' && fixesPerson(correction.original, attempt)) return true;
  // Sin «ni» o «zu» también vale: «Ez naiz irakaslea»
  if (correction.issue === 'ez-order' && PERSONS.some((p) => suggested === `${p} ${written}`)) return true;
  return written === suggested;
}

const isErgativeIssue = (issue: CorrectionIssue): issue is ErgativeIssue =>
  !['person-verb', 'bat-order', 'ere-order', 'ez-order', 'opening-sign'].includes(issue);

/**
 * Comprueba la reformulación de una frase propia. Vale la forma sugerida o cualquier otra frase
 * correcta con verbo auxiliar distinta de la original. Tras dos intentos se muestra la solución.
 */
export function evaluateReformulation(
  correction: CollectedCorrection,
  attempt: string
): { next: CollectedCorrection; outcome: AttemptOutcome; feedbackEs: string } {
  if (correction.status !== 'pendiente') {
    return { next: correction, outcome: correction.status === 'reformulada' ? 'correcta' : 'solucion', feedbackEs: '' };
  }
  const normalized = normalizeAnswer(attempt);
  const analysis = analyzeSentence(attempt);
  const matchesSuggestion = matchesSuggested(correction, attempt);
  const isOtherCorrectSentence =
    isErgativeIssue(correction.issue) &&
    analysis.isCorrect && Boolean(analysis.auxiliary) && normalized !== normalizeAnswer(correction.original);
  const attempts = correction.attempts + 1;

  if (matchesSuggestion || isOtherCorrectSentence) {
    return {
      next: { ...correction, attempts, status: 'reformulada', lastAttempt: attempt },
      outcome: 'correcta',
      feedbackEs: matchesSuggestion
        ? 'Bien reformulada.'
        : `Bien: tu frase es correcta. Otra forma de decirlo: «${correction.suggested}».`,
    };
  }
  if (attempts >= 2) {
    return {
      next: { ...correction, attempts, status: 'vista', lastAttempt: attempt },
      outcome: 'solucion',
      feedbackEs: correction.explanation,
    };
  }
  return {
    next: { ...correction, attempts, lastAttempt: attempt },
    outcome: 'pista',
    feedbackEs: getCorrectionSecondHint({ ...correction, lastAttempt: attempt }),
  };
}

/* ------------------------------------------------------------------ */
/* Intentos de los ejercicios                                          */
/* ------------------------------------------------------------------ */

export interface ItemAttemptState {
  attempts: number;
  solved: boolean;
  /** Se ha mostrado la solución sin acertar. */
  revealed: boolean;
  /** Resultado del primer intento (el que cuenta como evidencia). */
  firstCorrect: boolean | null;
  wrongOptionIds: string[];
  lastAnswer?: string;
  feedbackEs?: string;
  /** La última respuesta es una frase bien hecha, pero no la que se pedía. */
  isOffTopic?: boolean;
}

export const EMPTY_ATTEMPT: ItemAttemptState = {
  attempts: 0,
  solved: false,
  revealed: false,
  firstCorrect: null,
  wrongOptionIds: [],
};

export function isItemFinished(state: ItemAttemptState | undefined): boolean {
  return Boolean(state && (state.solved || state.revealed));
}

/**
 * Respuesta a una pregunta de opción: al primer fallo, pista; al segundo, solución.
 * Con dos opciones, tras la pista solo queda la correcta.
 */
export function evaluateChoice(
  item: ChoiceItem,
  state: ItemAttemptState | undefined,
  optionId: string
): { next: ItemAttemptState; outcome: AttemptOutcome; isFirstAttempt: boolean } | null {
  const current = state ?? EMPTY_ATTEMPT;
  const option = item.options.find((o) => o.id === optionId);
  if (!option || isItemFinished(current) || current.wrongOptionIds.includes(optionId)) return null;
  const attempts = current.attempts + 1;
  const isFirstAttempt = current.attempts === 0;
  const firstCorrect = isFirstAttempt ? option.isCorrect : current.firstCorrect;

  if (option.isCorrect) {
    return {
      next: { ...current, attempts, solved: true, firstCorrect, feedbackEs: item.explanationEs },
      outcome: 'correcta',
      isFirstAttempt,
    };
  }
  const wrongOptionIds = [...current.wrongOptionIds, optionId];
  if (attempts >= 2) {
    return {
      next: { ...current, attempts, revealed: true, firstCorrect, wrongOptionIds, feedbackEs: item.explanationEs },
      outcome: 'solucion',
      isFirstAttempt,
    };
  }
  return {
    next: { ...current, attempts, firstCorrect, wrongOptionIds, feedbackEs: item.hintEs },
    outcome: 'pista',
    isFirstAttempt,
  };
}

/**
 * Respuesta escrita: dos pistas y, al tercer fallo, la solución. La pista dice qué falla en lo escrito
 * (el analizador o diagnoseAnswer); la del ejercicio, `hintsEs`, solo sale si no se sabe.
 */
export function evaluateProduction(
  item: ProductionItem,
  state: ItemAttemptState | undefined,
  answer: string,
  usesErgative = true
): { next: ItemAttemptState; outcome: AttemptOutcome; isFirstAttempt: boolean } | null {
  const current = state ?? EMPTY_ATTEMPT;
  if (isItemFinished(current) || !answer.trim()) return null;
  // El analizador solo entiende de la marca -k: en las demás clases daría por buena «Ni Ane da».
  const analysis: SentenceAnalysis | null = usesErgative ? analyzeSentence(answer) : null;
  const attempts = current.attempts + 1;
  const isFirstAttempt = current.attempts === 0;
  const matches = (forms: string[]) => forms.some((form) => normalizeAnswer(form) === normalizeAnswer(answer));
  const marked = item.marked?.find(({ forms }) => matches(forms));
  const isCorrect = marked !== undefined || matches(item.accepted);
  const firstCorrect = isFirstAttempt ? isCorrect : current.firstCorrect;
  const base = { ...current, attempts, firstCorrect, lastAnswer: answer, isOffTopic: false };

  if (isCorrect) {
    const feedbackEs = marked?.commentEs ?? item.explanationEs;
    return { next: { ...base, solved: true, feedbackEs }, outcome: 'correcta', isFirstAttempt };
  }
  if (attempts >= 3) {
    return { next: { ...base, revealed: true, feedbackEs: item.explanationEs }, outcome: 'solucion', isFirstAttempt };
  }
  const diagnosis = diagnoseAnswer(answer, [...item.accepted, ...(item.marked ?? []).flatMap(({ forms }) => forms)], attempts > 1);
  let feedbackEs: string;
  let isOffTopic = false;
  if (attempts === 1 && analysis?.issue) {
    feedbackEs = ISSUE_PROMPTS[analysis.issue];
  } else if (diagnosis?.isOnlySpelling) {
    feedbackEs = diagnosis.textEs;
  } else if (analysis?.isCorrect && analysis.auxiliary) {
    isOffTopic = true;
    feedbackEs = `La frase está bien construida, pero no dice lo que se pide. ${item.hintsEs[attempts - 1]}`;
  } else {
    feedbackEs = diagnosis ? diagnosis.textEs : item.hintsEs[attempts - 1];
  }
  return { next: { ...base, feedbackEs, isOffTopic }, outcome: 'pista', isFirstAttempt };
}

/* ------------------------------------------------------------------ */
/* Estado guardado de la sesión                                         */
/* ------------------------------------------------------------------ */

export interface ClassDoubt {
  id: string;
  text: string;
  answerEu?: string;
  answerEs?: string;
  /** Regla de la base en que se apoya la respuesta, con su texto exacto. */
  rule?: { textEs: string; sourceLabel: string };
}

export interface ClassSessionState {
  version: 1;
  lessonId: LessonId;
  /** Fecha local AAAA-MM-DD en que empezó. */
  startedOn: string;
  phaseId: ClassPhaseId;
  visitedPhaseIds: ClassPhaseId[];
  /** Pantalla de la fase del texto: los grupos de «Antes de leer», «Frase a frase» y la conversación (getTextSteps). */
  keyStep: number;
  /** Desde qué pantalla se entró en la conversación: «Anterior» vuelve ahí. */
  keyReturnStep: number;
  /** Última frase abierta en «Frase a frase», desde 0. */
  sentenceStep: number;
  items: Record<string, ItemAttemptState>;
  taskMessages: ChatMessage[];
  taskGoalIds: string[];
  corrections: CollectedCorrection[];
  doubts: ClassDoubt[];
  /** Deberes que el tutor ya ha comentado o recordado en esta clase: siguen a la vista en «Inicio». */
  toldHomeworkIds: string[];
  elapsedSeconds: number;
  showClock: boolean;
}

export function createClassSession(today: Date, lessonId: LessonId): ClassSessionState {
  return {
    version: 1,
    lessonId,
    startedOn: toDateKey(today),
    phaseId: 'inicio',
    visitedPhaseIds: ['inicio'],
    keyStep: 0,
    keyReturnStep: 0,
    sentenceStep: 0,
    items: {},
    taskMessages: [],
    taskGoalIds: [],
    corrections: [],
    doubts: [],
    toldHomeworkIds: [],
    elapsedSeconds: 0,
    showClock: false,
  };
}

type KeyStepState = Pick<ClassSessionState, 'keyStep' | 'keyReturnStep'>;

/**
 * Pantallas de la fase del texto, en orden. «Frase a frase» va siempre antes de la conversación, donde están
 * las preguntas: así no se pregunta nada que no se haya explicado.
 */
export function getTextSteps(lesson: ClassLesson): { titles: string[]; sentencesStep: number; textStep: number } {
  const groups = lesson.keyExpressions.map((group) => group.titleEs);
  const isConversation = lesson.modelText.sentences.some((sentence) => sentence.speaker);
  return {
    titles: [...groups, 'Frase a frase', isConversation ? 'La conversación' : 'El texto'],
    sentencesStep: groups.length,
    textStep: groups.length + 1,
  };
}

/** Pasa a otra pantalla de la fase del texto y, al entrar en la conversación (`textStep`), recuerda desde dónde. */
export function goToKeyStep(state: KeyStepState, step: number, textStep: number): KeyStepState {
  const entersText = step >= textStep && state.keyStep < textStep;
  return { keyStep: Math.min(step, textStep), keyReturnStep: entersText ? state.keyStep : state.keyReturnStep };
}

/** Pantalla anterior dentro de la fase del texto, o null si «Anterior» sale de la fase. */
export function getPreviousKeyStep(state: KeyStepState, textStep: number): number | null {
  if (state.keyStep >= textStep) return Math.min(state.keyReturnStep, textStep - 1);
  return state.keyStep > 0 ? state.keyStep - 1 : null;
}

/** Lee la pantalla guardada. Las sesiones anteriores no la tienen: si ya pasaron del texto, están en la conversación. */
function normalizeKeySteps(
  raw: Record<string, unknown>,
  textStep: number,
  isPastKeys: boolean
): KeyStepState {
  const read = (value: unknown, max: number, fallback: number) =>
    Number.isInteger(value) && (value as number) >= 0 ? Math.min(value as number, max) : fallback;
  const last = textStep - 1;
  return {
    // Con preguntas ya contestadas estaba en la conversación, aunque entonces hubiera una pantalla menos
    keyStep: raw.sentenceStep === undefined && isPastKeys ? textStep : read(raw.keyStep, textStep, 0),
    keyReturnStep: read(raw.keyReturnStep, last, isPastKeys ? last : 0),
  };
}

/** ¿Merece la pena ofrecer retomar esta sesión? (ya se hizo algo en ella) */
export function hasSessionProgress(state: ClassSessionState): boolean {
  return (
    state.phaseId !== 'inicio' ||
    Object.keys(state.items).length > 0 ||
    state.taskMessages.length > 0 ||
    state.doubts.length > 0
  );
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const isString = (value: unknown): value is string => typeof value === 'string';
const ISSUES = Object.keys(ISSUE_PROMPTS) as CorrectionIssue[];
const STATUSES: CorrectionStatus[] = ['pendiente', 'reformulada', 'vista'];

function normalizeAttempt(raw: unknown): ItemAttemptState | null {
  if (!isRecord(raw) || typeof raw.attempts !== 'number' || raw.attempts < 0) return null;
  return {
    attempts: Math.floor(raw.attempts),
    solved: raw.solved === true,
    revealed: raw.revealed === true,
    firstCorrect: typeof raw.firstCorrect === 'boolean' ? raw.firstCorrect : null,
    wrongOptionIds: Array.isArray(raw.wrongOptionIds) ? raw.wrongOptionIds.filter(isString) : [],
    lastAnswer: isString(raw.lastAnswer) ? raw.lastAnswer : undefined,
    feedbackEs: isString(raw.feedbackEs) ? raw.feedbackEs : undefined,
    isOffTopic: raw.isOffTopic === true,
  };
}

const ADJUSTMENT_FIELDS = ['ruleId', 'original', 'suggested', 'explanationEs', 'whyEs', 'sourceLabel'] as const;

function normalizeAdjustment(raw: unknown): MessageAdjustment | undefined {
  if (!isRecord(raw) || !ADJUSTMENT_FIELDS.every((field) => isString(raw[field]))) return undefined;
  return Object.fromEntries(ADJUSTMENT_FIELDS.map((field) => [field, raw[field]])) as unknown as MessageAdjustment;
}

function normalizeMessage(raw: unknown): ChatMessage | null {
  if (!isRecord(raw) || !isString(raw.id) || !isString(raw.text)) return null;
  if (raw.sender !== 'tutor' && raw.sender !== 'student') return null;
  return {
    id: raw.id,
    sender: raw.sender,
    text: raw.text,
    translation: isString(raw.translation) ? raw.translation : undefined,
    pronunciation: isString(raw.pronunciation) ? raw.pronunciation : undefined,
    adjustment: normalizeAdjustment(raw.adjustment),
    noteEs: isString(raw.noteEs) ? raw.noteEs : undefined,
    noteKind: NOTE_KINDS.find((kind) => kind === raw.noteKind),
    timestamp: isString(raw.timestamp) ? raw.timestamp : '',
  };
}

function normalizeCorrection(raw: unknown): CollectedCorrection | null {
  if (!isRecord(raw) || !isString(raw.id) || !isString(raw.original) || !isString(raw.suggested)) return null;
  if (!ISSUES.includes(raw.issue as CorrectionIssue) || !STATUSES.includes(raw.status as CorrectionStatus)) return null;
  return {
    id: raw.id,
    original: raw.original,
    suggested: raw.suggested,
    issue: raw.issue as CorrectionIssue,
    explanation: isString(raw.explanation) ? raw.explanation : '',
    status: raw.status as CorrectionStatus,
    attempts: typeof raw.attempts === 'number' && raw.attempts >= 0 ? Math.floor(raw.attempts) : 0,
    lastAttempt: isString(raw.lastAttempt) ? raw.lastAttempt : undefined,
  };
}

function normalizeDoubt(raw: unknown): ClassDoubt | null {
  if (!isRecord(raw) || !isString(raw.id) || !isString(raw.text) || !raw.text.trim()) return null;
  return {
    id: raw.id,
    text: raw.text,
    answerEu: isString(raw.answerEu) ? raw.answerEu : undefined,
    answerEs: isString(raw.answerEs) ? raw.answerEs : undefined,
    rule:
      isRecord(raw.rule) && isString(raw.rule.textEs) && isString(raw.rule.sourceLabel)
        ? { textEs: raw.rule.textEs, sourceLabel: raw.rule.sourceLabel }
        : undefined,
  };
}

const compact = <T,>(values: (T | null)[]): T[] => values.filter((v): v is T => v !== null);

/** Lee una sesión guardada; devuelve null si no hay o no se reconoce. Las antiguas, sin clase, son de la 12. */
export function normalizeClassSession(raw: unknown): ClassSessionState | null {
  if (!isRecord(raw) || raw.version !== 1 || !isValidDateKey(raw.startedOn)) return null;
  const lessonId = raw.lessonId === undefined ? LEGACY_LESSON_ID : raw.lessonId;
  if (!isLessonId(lessonId)) return null;
  const lesson = getLesson(lessonId);
  const phaseId = CLASS_PHASE_IDS.includes(raw.phaseId as ClassPhaseId) ? (raw.phaseId as ClassPhaseId) : 'inicio';
  const visited = Array.isArray(raw.visitedPhaseIds)
    ? raw.visitedPhaseIds.filter((id): id is ClassPhaseId => CLASS_PHASE_IDS.includes(id as ClassPhaseId))
    : [];
  const items: Record<string, ItemAttemptState> = {};
  if (isRecord(raw.items)) {
    Object.entries(raw.items).forEach(([id, value]) => {
      const attempt = normalizeAttempt(value);
      if (attempt) items[id] = attempt;
    });
  }
  const isPastKeys = visited.includes('forma') || lesson.comprehension.some((item) => items[item.id]);
  return {
    version: 1,
    lessonId,
    startedOn: raw.startedOn as string,
    phaseId,
    visitedPhaseIds: Array.from(new Set<ClassPhaseId>([...visited, phaseId])),
    ...normalizeKeySteps(raw, getTextSteps(lesson).textStep, isPastKeys),
    sentenceStep: Number.isInteger(raw.sentenceStep)
      ? Math.max(0, Math.min(raw.sentenceStep as number, lesson.modelText.sentences.length - 1))
      : 0,
    items,
    taskMessages: Array.isArray(raw.taskMessages) ? compact(raw.taskMessages.map(normalizeMessage)) : [],
    taskGoalIds: Array.isArray(raw.taskGoalIds)
      ? raw.taskGoalIds.filter((id): id is string => lesson.task.goals.some((g) => g.id === id))
      : [],
    corrections: Array.isArray(raw.corrections)
      ? compact(raw.corrections.map(normalizeCorrection)).slice(-MAX_SESSION_CORRECTIONS)
      : [],
    doubts: Array.isArray(raw.doubts) ? compact(raw.doubts.map(normalizeDoubt)) : [],
    toldHomeworkIds: Array.isArray(raw.toldHomeworkIds) ? raw.toldHomeworkIds.filter(isString) : [],
    elapsedSeconds:
      typeof raw.elapsedSeconds === 'number' && raw.elapsedSeconds >= 0 ? Math.floor(raw.elapsedSeconds) : 0,
    showClock: raw.showClock === true,
  };
}

/** Clases a medias: una por clase, y cuál fue la última que se abrió. */
export interface ClassSessions {
  lastLessonId: LessonId | null;
  byLesson: Partial<Record<LessonId, ClassSessionState>>;
}

/** Lee las clases a medias. También entiende el formato anterior, con una sola sesión suelta. */
export function normalizeClassSessions(raw: unknown): ClassSessions {
  const single = normalizeClassSession(raw);
  if (single) return { lastLessonId: single.lessonId, byLesson: { [single.lessonId]: single } };
  if (!isRecord(raw) || !isRecord(raw.byLesson)) return { lastLessonId: null, byLesson: {} };
  const byLesson: ClassSessions['byLesson'] = {};
  for (const { id } of CLASS_LESSONS) {
    const session = normalizeClassSession(raw.byLesson[id]);
    if (session?.lessonId === id) byLesson[id] = session;
  }
  return { lastLessonId: isLessonId(raw.lastLessonId) ? raw.lastLessonId : null, byLesson };
}

export function saveSession(sessions: ClassSessions, session: ClassSessionState): ClassSessions {
  return { lastLessonId: session.lessonId, byLesson: { ...sessions.byLesson, [session.lessonId]: session } };
}

export function removeSession(sessions: ClassSessions, id: LessonId): ClassSessions {
  const { [id]: _removed, ...byLesson } = sessions.byLesson;
  return { lastLessonId: sessions.lastLessonId === id ? null : sessions.lastLessonId, byLesson };
}

export const getLessonsInProgress = ({ byLesson }: ClassSessions): LessonId[] =>
  Object.values(byLesson)
    .filter(hasSessionProgress)
    .map((session) => session.lessonId);

/** La clase que se ofrece retomar: la última abierta si tiene algo hecho o, si no, otra que lo tenga. */
export function getSessionInProgress({ lastLessonId, byLesson }: ClassSessions): ClassSessionState | null {
  const last = lastLessonId ? byLesson[lastLessonId] : undefined;
  return [last, ...Object.values(byLesson)].find((s) => s !== undefined && hasSessionProgress(s)) ?? null;
}

/* ------------------------------------------------------------------ */
/* Resumen para el cierre                                               */
/* ------------------------------------------------------------------ */

export interface SessionSummary {
  comprehension: { solved: number; total: number };
  practiceFirstTry: { correct: number; answered: number; total: number };
  taskGoals: { covered: number; total: number };
  corrections: { reformulated: number; total: number };
}

export function summarizeSession(state: ClassSessionState, lesson: ClassLesson = getLesson(state.lessonId)): SessionSummary {
  const practiceIds = [...lesson.practice, ...lesson.production].map((item) => item.id);
  const practice = practiceIds.map((id) => state.items[id]).filter((s): s is ItemAttemptState => Boolean(s && s.attempts > 0));
  return {
    comprehension: {
      solved: lesson.comprehension.filter((q) => isItemFinished(state.items[q.id])).length,
      total: lesson.comprehension.length,
    },
    practiceFirstTry: {
      correct: practice.filter((s) => s.firstCorrect === true).length,
      answered: practice.length,
      total: practiceIds.length,
    },
    taskGoals: { covered: state.taskGoalIds.length, total: lesson.task.goals.length },
    corrections: {
      reformulated: state.corrections.filter((c) => c.status === 'reformulada').length,
      total: state.corrections.length,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Dudas                                                                */
/* ------------------------------------------------------------------ */

/**
 * Respuesta local a una duda frecuente de la unidad. Si no reconoce la duda, lo dice: no inventa.
 */
export function answerDoubtLocally(question: string): { eu: string; es: string; isKnown: boolean } {
  const lower = question.toLowerCase();
  const tokens = new Set(tokenize(question));
  const hasAny = (...words: string[]) => words.some((w) => tokens.has(w));
  const asksDoubleR =
    lower.includes('doble') ||
    lower.includes('dos r') ||
    hasAny('rr', 'erre') ||
    Array.from(tokens).some((t) => /rrek$/.test(t));
  if (asksDoubleR) {
    return {
      eu: 'Ander → Anderrek.',
      es: 'Cuando un nombre propio termina en -r y le añades -ek, la r se escribe doble: Ander → Anderrek. Algunas palabras comunes no la duplican: ur (agua) → ura.',
      isKnown: true,
    };
  }
  if (hasAny('nik', 'ni')) {
    return {
      eu: 'Ni Miren naiz. / Nik liburua irakurri dut.',
      es: '«Ni» es «yo» cuando solo eres, vas o vienes. «Nik» es «yo» cuando actúas sobre algo. Igual que con -k en los nombres.',
      isKnown: true,
    };
  }
  if (lower.includes('auxiliar') || hasAny('da', 'du', 'dut', 'naiz')) {
    return {
      eu: 'Kafea edan dut. / Donostiara joan naiz.',
      es: 'Con verbos que actúan sobre algo (jan, edan, erosi, irakurri), el auxiliar es «du» («dut» con «yo»). Con ir, venir o ser (joan, etorri, izan), es «da» («naiz» con «yo»).',
      isKnown: true,
    };
  }
  if (hasAny('-ak', 'ikasleak') || lower.includes('común') || lower.includes('comun')) {
    return {
      eu: 'Ikasleak liburua erosi du.',
      es: 'Con nombres comunes en singular, la marca es -ak: ikaslea → ikasleak. Ojo: «ikasleak» también puede significar «los estudiantes». El verbo lo aclara: en «Ikasleak liburua erosi du», uno compra; en «Ikasleak joan dira», se van varios.',
      isKnown: true,
    };
  }
  if (hasAny('-k', 'k', '-ek', 'nork') || lower.includes('ergativ') || lower.includes('ergatib') || lower.includes('marca')) {
    return {
      eu: 'Anek liburu bat erosi du. / Ane Donostiara joan da.',
      es: 'Quien actúa sobre algo lleva -k (Anek liburu bat erosi du). Quien solo es, va o viene, no (Ane Donostiara joan da). Tras consonante es -ek: Mirenek.',
      isKnown: true,
    };
  }
  if (lower.includes('número') || lower.includes('numero') || lower.includes('zenbaki') || lower.includes('hogei')) {
    return {
      eu: 'Hogeita hamabost = 20 + 15.',
      es: 'Los números del 20 al 99 se cuentan por veintenas: 35 es «hogeita hamabost» (veinte y quince); 57 es «berrogeita hamazazpi» (dos veintes y diecisiete).',
      isKnown: true,
    };
  }
  return {
    eu: '',
    es: 'No tengo una respuesta preparada para esta duda. Está guardada en tus apuntes para que la consultes con tu docente.',
    isKnown: false,
  };
}
