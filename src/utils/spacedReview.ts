/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Repaso espaciado con práctica de recuperación (ver revision_evidencia.md, sección 5).
 *
 * - Las palabras del glosario personal y las estructuras y expresiones de la unidad vuelven a intervalos
 *   crecientes de 1, 2, 4, 8, 16 y 32 días (sistema de cajas de tipo Leitner): el intervalo óptimo
 *   entre repasos crece con el tiempo durante el que se quiere recordar (Cepeda et al., 2006).
 * - El alumno escribe la respuesta: recuperar y producir la forma, no reconocerla entre opciones.
 * - Sin penalización: un despiste de una letra no hace perder el progreso, y olvidar una tarjeta
 *   solo la trae de vuelta al día siguiente.
 * - Las fechas son del calendario local (AAAA-MM-DD): «hoy» es el día del alumno, no el de UTC.
 */

import { PersonalGlossaryEntry } from '../types';
import { numberToEuskera } from './euskeraGrammar';

export const REVIEW_SCHEDULE_STORAGE_KEY = 'euskera_review_schedule';

/** Días hasta el siguiente repaso en cada nivel. Tras acertar se sube un nivel. */
export const REVIEW_INTERVAL_DAYS = [1, 2, 4, 8, 16, 32] as const;
export const MAX_REVIEW_LEVEL = REVIEW_INTERVAL_DAYS.length - 1;

/** Tarjetas por sesión: sesiones cortas, de unos cinco minutos. */
export const REVIEW_SESSION_SIZE = 10;

/** Tiempo orientativo por tarjeta, para anunciar la duración de la sesión. */
const SECONDS_PER_CARD = 30;

export type ReviewOutcome = 'correcta' | 'casi' | 'incorrecta' | 'olvidada';

export interface ReviewState {
  /** Caja actual: 0 a MAX_REVIEW_LEVEL. */
  level: number;
  /** Fecha local (AAAA-MM-DD) en la que la tarjeta vuelve a tocar. */
  dueOn: string;
  reviewCount: number;
  lapses: number;
  lastReviewedOn?: string;
}

export type ReviewSchedule = Record<string, ReviewState>;

/** Palabra del glosario personal, estructura gramatical o expresión fija de la unidad. */
export type ReviewCardKind = 'palabra' | 'estructura' | 'expresion';

export interface ReviewCard {
  id: string;
  kind: ReviewCardKind;
  /** Forma que el alumno debe escribir. */
  answer: string;
  /** Otras formas igual de buenas, como «Gau on» por «Gabon». */
  alsoAccepted?: string[];
  /** Significado en castellano. */
  promptEs?: string;
  /** Frase en euskera con un hueco (_____) donde va la respuesta. */
  clozeEu?: string;
  pronunciation?: string;
  topic: string;
  state: ReviewState;
}

export interface UnitReviewItem {
  id: string;
  kind: 'estructura' | 'expresion';
  promptEs: string;
  clozeEu?: string;
  answer: string;
  alsoAccepted?: string[];
  topic: string;
}

export const CLOZE_GAP = '_____';

const NORK_TOPIC = 'NORK kasua (ergatiboa)';
const GREETINGS_TOPIC = 'Agurrak · Saludos';
const INTRODUCTIONS_TOPIC = 'Aurkezpenak · Presentarse';
const JOBS_TOPIC = 'Lanbideak · Profesiones';
const NEGATION_TOPIC = 'Ez eta ere · Decir que no y «también»';
const CONVERSATION_TOPIC = 'Elkarrizketa · Conversar';
const NUMBERS_TOPIC = 'Zenbakiak · Números';

const structure = (id: string, promptEs: string, clozeEu: string, answer: string, topic = NORK_TOPIC): UnitReviewItem => ({
  id, kind: 'estructura', promptEs, clozeEu, answer, topic,
});

/**
 * Estructuras de la clase de ergativo. Mezcla casos con -k / -ek y casos sin marca, para que
 * el repaso obligue a decidir y no a añadir -k por costumbre.
 */
export const STRUCTURE_REVIEW_DECK: UnitReviewItem[] = [
  structure('estructura:mirenek-liburua', 'Miren ha leído el libro.', `${CLOZE_GAP} liburua irakurri du.`, 'Mirenek'),
  structure('estructura:anderrek-ura', 'Ander ha bebido agua.', `${CLOZE_GAP} ura edan du.`, 'Anderrek'),
  structure('estructura:anek-sagarra', 'Ane ha comido la manzana.', `${CLOZE_GAP} sagarra jan du.`, 'Anek'),
  structure('estructura:ane-donostiara', 'Ane ha ido a Donostia.', `${CLOZE_GAP} Donostiara joan da.`, 'Ane'),
  structure('estructura:ikasleak-ariketa', 'El estudiante ha hecho el ejercicio.', `${CLOZE_GAP} ariketa egin du.`, 'Ikasleak'),
  structure('estructura:gizona-etorri', 'El hombre ha venido.', `${CLOZE_GAP} etorri da.`, 'Gizona'),
  structure('estructura:nik-kafea', 'Yo he bebido el café.', `${CLOZE_GAP} kafea edan dut.`, 'Nik'),
];

/** Clase 2: la pareja de persona y verbo. */
export const IZAN_REVIEW_DECK: UnitReviewItem[] = [
  structure('estructura:ni-naiz', 'Yo soy Miren.', `Ni Miren ${CLOZE_GAP}.`, 'naiz', INTRODUCTIONS_TOPIC),
  structure('estructura:zu-zara', '¿Tú eres Ander?', `Zu Ander ${CLOZE_GAP}?`, 'zara', INTRODUCTIONS_TOPIC),
  structure('estructura:hura-da', 'Ella es Ane.', `Hura Ane ${CLOZE_GAP}.`, 'da', INTRODUCTIONS_TOPIC),
];

/** Clase 3: la -a final al decir a qué se dedica alguien. Sin ella también existe (sint-atributo-articulo). */
export const JOBS_REVIEW_DECK: UnitReviewItem[] = [
  { ...structure('estructura:irakaslea-naiz', 'Yo soy profesora.', `Ni ${CLOZE_GAP} naiz.`, 'irakaslea', JOBS_TOPIC), alsoAccepted: ['irakasle'] },
  { ...structure('estructura:ikaslea-zara', '¿Tú eres estudiante?', `Zu ${CLOZE_GAP} zara?`, 'ikaslea', JOBS_TOPIC), alsoAccepted: ['ikasle'] },
  { ...structure('estructura:medikua-da', 'Ander es médico.', `Ander ${CLOZE_GAP} da.`, 'medikua', JOBS_TOPIC), alsoAccepted: ['mediku', 'sendagilea'] },
];

/** Clase 4: el número y su sitio. Los demás números van como expresión, a partir de la cifra. */
export const QUANTITY_REVIEW_DECK: UnitReviewItem[] = [
  structure('estructura:etxe-bat', 'Una casa.', `Etxe ${CLOZE_GAP}.`, 'bat', NUMBERS_TOPIC),
  structure('estructura:bi-etxe', 'Dos casas.', `${CLOZE_GAP} etxe.`, 'Bi', NUMBERS_TOPIC),
  structure('estructura:hiru-mediku', 'Tres médicos.', `${CLOZE_GAP} mediku.`, 'Hiru', NUMBERS_TOPIC),
  { ...structure('estructura:bost-ikasle', 'Cinco estudiantes.', `${CLOZE_GAP} ikasle.`, 'Bost', NUMBERS_TOPIC), alsoAccepted: ['Bortz'] },
  structure('estructura:zenbat-ikasle', '¿Cuántos estudiantes?', `${CLOZE_GAP} ikasle?`, 'Zenbat', NUMBERS_TOPIC),
];

/** Clase 5: «ez» junto al verbo. */
export const NEGATION_REVIEW_DECK: UnitReviewItem[] = [
  structure('estructura:ez-naiz', 'Yo no soy profesora.', `Ni ${CLOZE_GAP} irakaslea.`, 'ez naiz', NEGATION_TOPIC),
  structure('estructura:ez-da', 'Ane no es médica.', `Ane ${CLOZE_GAP} medikua.`, 'ez da', NEGATION_TOPIC),
];

/** Saludos, presentaciones y números de la unidad 1: se escriben a partir del significado o de la cifra. */
export const EXPRESSION_REVIEW_DECK: UnitReviewItem[] = [
  ...[
    ['kaixo', 'Hola', 'Kaixo'],
    ['egun-on', 'Buenos días', 'Egun on'],
    ['arratsalde-on', 'Buenas tardes', 'Arratsalde on'],
    ['gabon', 'Buenas noches', 'Gabon'],
    ['zer-moduz', '¿Qué tal?', 'Zer moduz'],
    ['ondo-eta-zu', 'Bien, ¿y tú?', 'Ondo, eta zu'],
    ['agur', 'Adiós', 'Agur'],
    ['gero-arte', 'Hasta luego', 'Gero arte'],
  ].map(([slug, promptEs, answer]): UnitReviewItem => ({
    id: `expresion:${slug}`, kind: 'expresion', promptEs, answer, topic: GREETINGS_TOPIC,
    ...(slug === 'gabon' ? { alsoAccepted: ['Gau on'] } : {}),
  })),
  ...[
    ['nola-duzu-izena', '¿Cómo te llamas?', 'Nola duzu izena'],
    ['nor-da', '¿Quién es?', 'Nor da'],
    ['bai', 'Sí', 'Bai'],
  ].map(([slug, promptEs, answer]): UnitReviewItem => ({
    id: `expresion:${slug}`, kind: 'expresion', promptEs, answer, topic: INTRODUCTIONS_TOPIC,
  })),
  ...[
    ['etxea', 'La casa', 'Etxea'],
    ['ez', 'No', 'Ez'],
  ].map(([slug, promptEs, answer]): UnitReviewItem => ({
    id: `expresion:${slug}`, kind: 'expresion', promptEs, answer, topic: JOBS_TOPIC,
  })),
  ...[
    ['ni-ere-bai', 'Yo también', 'Ni ere bai', 'Baita ni ere'],
    ['ni-ere-ez', 'Yo tampoco', 'Ni ere ez', 'Ezta ni ere'],
  ].map(([slug, promptEs, answer, other]): UnitReviewItem => ({
    id: `expresion:${slug}`, kind: 'expresion', promptEs, answer, alsoAccepted: [other], topic: NEGATION_TOPIC,
  })),
  ...[
    ['nongoa-zara', '¿De dónde eres?', 'Nongoa zara?'],
    ['bilbokoa-naiz', 'Soy de Bilbao', 'Bilbokoa naiz', 'Ni Bilbokoa naiz'],
    ['barkatu', 'Perdona', 'Barkatu'],
    ['ez-dut-ulertzen', 'No entiendo', 'Ez dut ulertzen', 'Nik ez dut ulertzen'],
    ['kafe-bat-mesedez', 'Un café, por favor', 'Kafe bat, mesedez', 'Mesedez, kafe bat'],
    ['eskerrik-asko', 'Muchas gracias', 'Eskerrik asko', 'Mila esker'],
  ].map(([slug, promptEs, answer, ...others]): UnitReviewItem => ({
    id: `expresion:${slug}`, kind: 'expresion', promptEs, answer, alsoAccepted: others, topic: CONVERSATION_TOPIC,
  })),
  ...[4, 6, 7, 8, 9, 10, 21, 35, 40, 57, 80, 99].map((n): UnitReviewItem => ({
    id: `expresion:zenbakia-${n}`, kind: 'expresion', promptEs: String(n), answer: numberToEuskera(n).text, topic: NUMBERS_TOPIC,
  })),
];

/** Todas las tarjetas de la unidad. Cada clase indica cuáles trae (reviewCardIds). */
export const UNIT_REVIEW_DECK: UnitReviewItem[] = [...IZAN_REVIEW_DECK, ...JOBS_REVIEW_DECK, ...QUANTITY_REVIEW_DECK, ...NEGATION_REVIEW_DECK, ...STRUCTURE_REVIEW_DECK, ...EXPRESSION_REVIEW_DECK];

/* ------------------------------------------------------------------ */
/* Fechas locales                                                      */
/* ------------------------------------------------------------------ */

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function parseDateKey(key: string): { year: number; month: number; day: number } | null {
  const match = DATE_KEY_PATTERN.exec(key);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const check = new Date(year, month - 1, day);
  const isReal = check.getFullYear() === year && check.getMonth() === month - 1 && check.getDate() === day;
  return isReal ? { year, month, day } : null;
}

export function isValidDateKey(key: unknown): key is string {
  return typeof key === 'string' && parseDateKey(key) !== null;
}

export function addDaysToKey(key: string, days: number): string {
  const parts = parseDateKey(key);
  if (!parts) throw new Error(`Fecha no válida: ${key}`);
  return toDateKey(new Date(parts.year, parts.month - 1, parts.day + days));
}

/** Días de calendario entre hoy y la fecha (negativo si ya pasó). */
export function daysUntil(key: string, today: Date): number {
  const parts = parseDateKey(key);
  if (!parts) return 0;
  const target = Date.UTC(parts.year, parts.month - 1, parts.day);
  const current = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((target - current) / 86_400_000);
}

/* ------------------------------------------------------------------ */
/* Programación de repasos                                             */
/* ------------------------------------------------------------------ */

export function createInitialReviewState(learnedOn: string): ReviewState {
  return { level: 0, dueOn: addDaysToKey(learnedOn, REVIEW_INTERVAL_DAYS[0]), reviewCount: 0, lapses: 0 };
}

/**
 * Siguiente estado de una tarjeta tras responderla.
 * - Correcta: sube un nivel y el intervalo se alarga (1 → 2 → 4 → 8 → 16 → 32 días).
 * - Casi (una letra, o correcta con pista): conserva el nivel y vuelve mañana.
 * - Incorrecta u olvidada: vuelve al primer nivel y reaparece mañana.
 */
export function scheduleNextReview(state: ReviewState, outcome: ReviewOutcome, today: Date): ReviewState {
  const todayKey = toDateKey(today);
  const reviewed = { reviewCount: state.reviewCount + 1, lastReviewedOn: todayKey };

  if (outcome === 'correcta') {
    const level = Math.min(state.level + 1, MAX_REVIEW_LEVEL);
    return { ...state, ...reviewed, level, dueOn: addDaysToKey(todayKey, REVIEW_INTERVAL_DAYS[level]) };
  }
  if (outcome === 'casi') {
    return { ...state, ...reviewed, dueOn: addDaysToKey(todayKey, REVIEW_INTERVAL_DAYS[0]) };
  }
  return {
    ...state,
    ...reviewed,
    level: 0,
    lapses: state.lapses + 1,
    dueOn: addDaysToKey(todayKey, REVIEW_INTERVAL_DAYS[0]),
  };
}

/** Aplica la respuesta a la programación guardada. */
export function applyReviewOutcome(
  schedule: ReviewSchedule,
  card: ReviewCard,
  outcome: ReviewOutcome,
  today: Date
): ReviewSchedule {
  const current = schedule[card.id] ?? card.state;
  return { ...schedule, [card.id]: scheduleNextReview(current, outcome, today) };
}

/** Las tarjetas de una clase entran en el repaso al terminarla; no reinicia las que ya estaban. */
export function introduceReviewCards(schedule: ReviewSchedule, cardIds: string[], today: Date): ReviewSchedule {
  const todayKey = toDateKey(today);
  const updated = { ...schedule };
  for (const id of cardIds) {
    if (!updated[id]) {
      updated[id] = createInitialReviewState(todayKey);
    }
  }
  return updated;
}

export function removeReviewCard(schedule: ReviewSchedule, cardId: string): ReviewSchedule {
  if (!(cardId in schedule)) return schedule;
  const updated = { ...schedule };
  delete updated[cardId];
  return updated;
}

export const glossaryCardId = (entryId: string): string => `glosario:${entryId}`;

/** Valida lo guardado en `localStorage`; descarta lo que no sea reconocible. */
export function normalizeReviewSchedule(raw: unknown): ReviewSchedule {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return {};
  const schedule: ReviewSchedule = {};
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value !== 'object' || value === null) continue;
    const item = value as Record<string, unknown>;
    if (!isValidDateKey(item.dueOn)) continue;
    const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
    schedule[id] = {
      level: Math.min(count(item.level), MAX_REVIEW_LEVEL),
      dueOn: item.dueOn,
      reviewCount: count(item.reviewCount),
      lapses: count(item.lapses),
      ...(isValidDateKey(item.lastReviewedOn) ? { lastReviewedOn: item.lastReviewedOn } : {}),
    };
  }
  return schedule;
}

/* ------------------------------------------------------------------ */
/* Tarjetas                                                            */
/* ------------------------------------------------------------------ */

/** Traducciones de relleno que no sirven como pregunta. */
const GENERIC_TRANSLATIONS = new Set([
  'vocabulario detectado en clase',
  'expresión en euskera batua',
  'expresión de clase',
  'frase de clase',
]);

const isLetter = (char: string | undefined): boolean => Boolean(char && /\p{L}/u.test(char));

/** Sustituye la respuesta por un hueco en la frase de ejemplo, si aparece como palabra completa. */
export function buildCloze(sentence: string | undefined, answer: string): string | undefined {
  const text = sentence?.trim();
  const target = answer.trim();
  if (!text || !target || text.toLowerCase() === target.toLowerCase()) return undefined;
  const index = text.toLowerCase().indexOf(target.toLowerCase());
  if (index < 0) return undefined;
  if (isLetter(text[index - 1]) || isLetter(text[index + target.length])) return undefined;
  return text.slice(0, index) + CLOZE_GAP + text.slice(index + target.length);
}

export function fillCloze(cloze: string, answer: string): string {
  return cloze.replace(CLOZE_GAP, answer);
}

function glossaryCard(entry: PersonalGlossaryEntry, schedule: ReviewSchedule, todayKey: string): ReviewCard | null {
  const answer = entry.wordEu.trim();
  if (!answer) return null;

  const translation = entry.translationEs?.trim();
  const promptEs =
    translation && !GENERIC_TRANSLATIONS.has(translation.toLowerCase()) && translation.toLowerCase() !== answer.toLowerCase()
      ? translation
      : undefined;
  const clozeEu = buildCloze(entry.exampleEu, answer);
  const pronunciation = entry.pronunciation?.trim() || undefined;
  // Sin significado, sin frase y sin pronunciación no hay nada desde lo que recordar la palabra.
  if (!promptEs && !clozeEu && !pronunciation) return null;

  const id = glossaryCardId(entry.id);
  const savedAt = new Date(entry.savedAt);
  const learnedOn = Number.isNaN(savedAt.getTime()) ? todayKey : toDateKey(savedAt);
  return {
    id,
    kind: 'palabra',
    answer,
    promptEs,
    clozeEu,
    pronunciation,
    topic: entry.lessonTopic,
    state: schedule[id] ?? createInitialReviewState(learnedOn),
  };
}

/**
 * Todas las tarjetas en repaso: las palabras del glosario (desde el día siguiente a guardarlas)
 * y las estructuras y expresiones de la unidad ya introducidas al terminar una clase.
 */
export function buildReviewCards(
  glossary: PersonalGlossaryEntry[],
  schedule: ReviewSchedule,
  today: Date
): ReviewCard[] {
  const todayKey = toDateKey(today);
  const words = glossary.flatMap((entry) => {
    const card = glossaryCard(entry, schedule, todayKey);
    return card ? [card] : [];
  });
  const unitCards = UNIT_REVIEW_DECK.flatMap((item): ReviewCard[] => {
    const state = schedule[item.id];
    return state
      ? [{ id: item.id, kind: item.kind, answer: item.answer, alsoAccepted: item.alsoAccepted, promptEs: item.promptEs, clozeEu: item.clozeEu, topic: item.topic, state }]
      : [];
  });
  return [...words, ...unitCards];
}

/** Tarjetas que tocan hoy, las más atrasadas y de nivel más bajo primero. */
export function getDueReviewCards(cards: ReviewCard[], today: Date, limit?: number): ReviewCard[] {
  const todayKey = toDateKey(today);
  const due = cards
    .filter((card) => card.state.dueOn <= todayKey)
    .sort((a, b) => a.state.dueOn.localeCompare(b.state.dueOn) || a.state.level - b.state.level || a.id.localeCompare(b.id));
  return limit === undefined ? due : due.slice(0, limit);
}

export interface ReviewSummary {
  dueCount: number;
  dueWords: number;
  dueExpressions: number;
  dueStructures: number;
  totalCount: number;
  consolidatedCount: number;
  /** Próxima fecha con repasos, si hoy no queda ninguno. */
  nextDueOn: string | null;
  estimatedMinutes: number;
}

export function getReviewSummary(cards: ReviewCard[], today: Date): ReviewSummary {
  const todayKey = toDateKey(today);
  const due = getDueReviewCards(cards, today);
  const upcoming = cards.map((c) => c.state.dueOn).filter((d) => d > todayKey).sort();
  const sessionCount = Math.min(due.length, REVIEW_SESSION_SIZE);
  return {
    dueCount: due.length,
    dueWords: due.filter((c) => c.kind === 'palabra').length,
    dueExpressions: due.filter((c) => c.kind === 'expresion').length,
    dueStructures: due.filter((c) => c.kind === 'estructura').length,
    totalCount: cards.length,
    consolidatedCount: cards.filter((c) => c.state.level === MAX_REVIEW_LEVEL).length,
    nextDueOn: due.length > 0 ? null : upcoming[0] ?? null,
    estimatedMinutes: Math.max(1, Math.round((sessionCount * SECONDS_PER_CARD) / 60)),
  };
}

/* ------------------------------------------------------------------ */
/* Comprobación de la respuesta                                        */
/* ------------------------------------------------------------------ */

export function normalizeAnswer(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[.,;:!?¡¿«»"“”()[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function editDistance(a: string, b: string): number {
  const previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let diagonal = previous[0];
    previous[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const above = previous[j];
      previous[j] = Math.min(previous[j] + 1, previous[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return previous[b.length];
}

export type AnswerHint = 'marca-ergativo' | 'r-doble';

export interface AnswerCheck {
  outcome: Exclude<ReviewOutcome, 'olvidada'>;
  hint?: AnswerHint;
  /** En una diferencia de ergativo: true si la forma correcta lleva la marca y la escrita no. */
  expectedHasErgative?: boolean;
}

/**
 * Compara lo escrito con la forma esperada.
 * Una letra de diferencia cuenta como «casi», salvo que esa diferencia sea justo la marca de
 * ergativo (-k / -ek): ese es el contenido que se practica, no un despiste.
 */
export function checkAnswer(input: string, expected: string, alsoAccepted: string[] = []): AnswerCheck {
  const given = normalizeAnswer(input);
  const target = normalizeAnswer(expected);
  if (given === target || alsoAccepted.some((form) => normalizeAnswer(form) === given)) return { outcome: 'correcta' };

  for (const suffix of ['ek', 'k']) {
    if (target === given + suffix) return { outcome: 'incorrecta', hint: 'marca-ergativo', expectedHasErgative: true };
    if (given === target + suffix) return { outcome: 'incorrecta', hint: 'marca-ergativo', expectedHasErgative: false };
  }

  if (target.includes('rr') && target.replace('rr', 'r') === given) {
    return { outcome: 'casi', hint: 'r-doble' };
  }
  if (target.length >= 4 && editDistance(given, target) === 1) {
    return { outcome: 'casi' };
  }
  return { outcome: 'incorrecta' };
}

/** Pista que no revela la respuesta entera: primera letra y longitud. */
export function buildAnswerHint(answer: string): string {
  const clean = answer.trim();
  const words = clean.split(/\s+/);
  const first = clean.charAt(0).toUpperCase();
  return words.length > 1
    ? `Empieza por «${first}» · ${words.length} palabras`
    : `Empieza por «${first}» · ${clean.length} letras`;
}

/* ------------------------------------------------------------------ */
/* Mensajes                                                            */
/* ------------------------------------------------------------------ */

export function describeNextReview(dueOn: string, today: Date): string {
  const days = daysUntil(dueOn, today);
  if (days <= 0) return 'Vuelve hoy.';
  if (days === 1) return 'Volverá mañana.';
  return `Próximo repaso en ${days} días.`;
}

/** Duración orientativa de la sesión, en palabras: «un minuto», «unos 5 min». */
export function describeSessionDuration(minutes: number): string {
  return minutes <= 1 ? 'un minuto' : `unos ${minutes} min`;
}

/** Resumen al terminar la sesión, sin contar «fallos». */
export function describeSessionResult(total: number, firstTry: number): string {
  const cards = total === 1 ? '1 tarjeta' : `${total} tarjetas`;
  const back = total - firstTry;
  const returns = (n: number) => (n === 1 ? 'volverá mañana para afianzarla' : 'volverán mañana para afianzarlas');
  if (back === 0) {
    return total === 1 ? 'Has repasado 1 tarjeta y salió bien a la primera.' : `Has repasado ${cards} y todas salieron bien a la primera.`;
  }
  if (firstTry === 0) {
    const sentence = returns(total);
    return `Has repasado ${cards}. ${sentence.charAt(0).toUpperCase()}${sentence.slice(1)}.`;
  }
  return `Has repasado ${cards}: ${firstTry} bien a la primera y ${back} ${returns(back)}.`;
}

export interface ReviewFeedback {
  title: string;
  detail: string;
  tone: 'acierto' | 'ajuste';
}

/** Retroalimentación centrada en la tarea, sin culpa: qué forma es y cuándo vuelve. */
export function describeReviewFeedback(
  card: ReviewCard,
  outcome: ReviewOutcome,
  check: AnswerCheck | null,
  nextState: ReviewState,
  today: Date,
  usedHint = false
): ReviewFeedback {
  const form = `«${card.answer}»`;
  const when = describeNextReview(nextState.dueOn, today);

  if (outcome === 'correcta') {
    const consolidated = nextState.level === MAX_REVIEW_LEVEL ? ' Ya está en el último nivel.' : '';
    return { title: `Bien: ${form}`, detail: `${when}${consolidated}`, tone: 'acierto' };
  }
  if (outcome === 'casi') {
    if (check?.hint === 'r-doble') {
      return { title: `Casi: ${form}`, detail: `La -r final se escribe doble ante el sufijo. ${when}`, tone: 'ajuste' };
    }
    if (usedHint && check?.outcome === 'correcta') {
      return { title: `Bien, con la pista: ${form}`, detail: `${when.replace('.', '')} para recordarla sin ayuda.`, tone: 'ajuste' };
    }
    return { title: `Casi: ${form}`, detail: `Solo cambia una letra. ${when}`, tone: 'ajuste' };
  }
  if (outcome === 'incorrecta' && check?.hint === 'marca-ergativo') {
    const reason = check.expectedHasErgative
      ? 'Aquí la forma lleva la marca de ergativo -k.'
      : 'Aquí la forma va sin la marca de ergativo -k.';
    return { title: `Dato de calibración: ${form}`, detail: `${reason} ${when}`, tone: 'ajuste' };
  }
  if (outcome === 'incorrecta') {
    return { title: `Dato de calibración: ${form}`, detail: `${when.replace('.', '')} para afianzarla.`, tone: 'ajuste' };
  }
  return { title: `La forma es ${form}`, detail: `${when.replace('.', '')} para afianzarla.`, tone: 'ajuste' };
}
