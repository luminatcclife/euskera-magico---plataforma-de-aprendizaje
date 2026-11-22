/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Seguimiento semanal de lecciones completadas y palabras aprendidas
 * para el gráfico evolutivo en el Dashboard.
 *
 * Cada registro corresponde a una semana real del calendario (de lunes a domingo, hora local)
 * y se identifica por la fecha de su lunes. La etiqueta, el rango de fechas y la marca de
 * «semana actual» se derivan siempre de esa fecha y del momento en que se consulta.
 */

import { WeeklyLessonRecord } from '../types';

/** Número de semanas que muestra el gráfico, terminando en la semana en curso. */
export const WEEKLY_CHART_WINDOW = 8;

const MONTH_ABBREVIATIONS_ES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const CURRENT_WEEK_LABEL = 'Esta sem.';

/**
 * Las versiones anteriores arrancaban con el historial de una estudiante de ejemplo en ocho
 * semanas fijas («w-1» … «w-8») y sumaban encima la actividad real. Al migrar esos datos se
 * descuenta esta parte de ejemplo para conservar solo lo que hizo de verdad quien usa la app.
 */
const LEGACY_SAMPLE_ACTIVITY: { lessons: number; words: number }[] = [
  { lessons: 1, words: 6 },
  { lessons: 1, words: 8 },
  { lessons: 2, words: 12 },
  { lessons: 1, words: 9 },
  { lessons: 2, words: 14 },
  { lessons: 2, words: 15 },
  { lessons: 2, words: 16 },
  { lessons: 1, words: 11 },
];

/** Las semanas fijas «w-1» … «w-8» correspondían a estas semanas reales de 2026 (desde el lunes 21 de septiembre). */
const LEGACY_FIRST_WEEK_START = new Date(2026, 8, 21);
const LEGACY_WEEK_ID = /^w-([1-8])$/;

/** Lunes (00:00, hora local) de la semana a la que pertenece la fecha. */
export function getWeekStart(date: Date): Date {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const daysSinceMonday = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - daysSinceMonday);
  return start;
}

function shiftWeeks(weekStart: Date, weeks: number): Date {
  const shifted = new Date(weekStart);
  shifted.setDate(shifted.getDate() + weeks * 7);
  return shifted;
}

function formatWeekId(weekStart: Date): string {
  const month = String(weekStart.getMonth() + 1).padStart(2, '0');
  const day = String(weekStart.getDate()).padStart(2, '0');
  return `${weekStart.getFullYear()}-${month}-${day}`;
}

/** Identificador de la semana de una fecha: el día de su lunes en formato AAAA-MM-DD. */
export function toWeekId(date: Date): string {
  return formatWeekId(getWeekStart(date));
}

function parseWeekId(weekId: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(weekId);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const parsed = new Date(year, month - 1, day);
  const isRealDate = parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day;
  return isRealDate ? getWeekStart(parsed) : null;
}

/** Rango de lunes a domingo en formato breve: «9-15 Nov», «28 Sep-4 Oct». */
export function formatWeekDateRange(weekStart: Date): string {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  const startMonth = MONTH_ABBREVIATIONS_ES[weekStart.getMonth()];
  const endMonth = MONTH_ABBREVIATIONS_ES[weekEnd.getMonth()];
  return startMonth === endMonth
    ? `${weekStart.getDate()}-${weekEnd.getDate()} ${startMonth}`
    : `${weekStart.getDate()} ${startMonth}-${weekEnd.getDate()} ${endMonth}`;
}

function buildRecord(
  weekStart: Date,
  lessonsCompleted: number,
  wordsLearned: number,
  currentWeekId: string
): WeeklyLessonRecord {
  const weekId = formatWeekId(weekStart);
  const isCurrentWeek = weekId === currentWeekId;
  return {
    weekId,
    weekLabel: isCurrentWeek
      ? CURRENT_WEEK_LABEL
      : `${weekStart.getDate()} ${MONTH_ABBREVIATIONS_ES[weekStart.getMonth()]}`,
    dateRange: formatWeekDateRange(weekStart),
    lessonsCompleted,
    wordsLearned,
    isCurrentWeek,
  };
}

function toCount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

/** Suma las semanas repetidas, las ordena y recalcula etiquetas respecto a la fecha indicada. */
function assembleHistory(
  entries: { weekStart: Date; lessons: number; words: number }[],
  now: Date
): WeeklyLessonRecord[] {
  const totals = new Map<string, { weekStart: Date; lessons: number; words: number }>();
  for (const entry of entries) {
    const weekId = formatWeekId(entry.weekStart);
    const existing = totals.get(weekId);
    if (existing) {
      existing.lessons += entry.lessons;
      existing.words += entry.words;
    } else {
      totals.set(weekId, { ...entry });
    }
  }
  const currentWeekId = toWeekId(now);
  return Array.from(totals.values())
    .sort((a, b) => a.weekStart.getTime() - b.weekStart.getTime())
    .map((entry) => buildRecord(entry.weekStart, entry.lessons, entry.words, currentWeekId));
}

function resolveStoredWeekStart(item: Partial<WeeklyLessonRecord>, now: Date): Date | null {
  const weekId = typeof item.weekId === 'string' ? item.weekId : '';
  const parsed = parseWeekId(weekId);
  if (parsed) return parsed;

  const legacy = LEGACY_WEEK_ID.exec(weekId);
  if (legacy) return shiftWeeks(LEGACY_FIRST_WEEK_START, Number(legacy[1]) - 1);

  // Registro antiguo sin fecha reconocible: solo se conserva si estaba marcado como semana en curso.
  return item.isCurrentWeek || weekId === 'w-current' ? getWeekStart(now) : null;
}

/**
 * Convierte lo guardado en `localStorage` en un historial válido de semanas reales.
 * Acepta el formato antiguo de semanas fijas y descarta lo que no sea reconocible.
 */
export function normalizeWeeklyHistory(rawHistory: unknown, now: Date = new Date()): WeeklyLessonRecord[] {
  if (!Array.isArray(rawHistory)) return [];

  const entries: { weekStart: Date; lessons: number; words: number }[] = [];
  for (const raw of rawHistory) {
    if (typeof raw !== 'object' || raw === null) continue;
    const item = raw as Partial<WeeklyLessonRecord>;
    const weekStart = resolveStoredWeekStart(item, now);
    if (!weekStart) continue;

    const legacy = LEGACY_WEEK_ID.exec(typeof item.weekId === 'string' ? item.weekId : '');
    const sample = legacy ? LEGACY_SAMPLE_ACTIVITY[Number(legacy[1]) - 1] : { lessons: 0, words: 0 };
    entries.push({
      weekStart,
      lessons: Math.max(0, toCount(item.lessonsCompleted) - sample.lessons),
      words: Math.max(0, toCount(item.wordsLearned) - sample.words),
    });
  }
  // Las semanas sin actividad no se guardan: el gráfico las muestra a cero por sí mismo.
  return assembleHistory(entries, now).filter((week) => week.lessonsCompleted > 0 || week.wordsLearned > 0);
}

/** Lecciones completadas que constan en todo el histórico. */
export function getTotalLessons(history: WeeklyLessonRecord[]): number {
  return history.reduce((sum, week) => sum + week.lessonsCompleted, 0);
}

/**
 * Las últimas semanas del calendario hasta la actual, en orden cronológico.
 * Las semanas sin actividad aparecen con cero: el gráfico refleja también los descansos.
 */
export function getRecentWeeks(
  history: WeeklyLessonRecord[],
  now: Date = new Date(),
  weekCount: number = WEEKLY_CHART_WINDOW
): WeeklyLessonRecord[] {
  const currentWeekStart = getWeekStart(now);
  const currentWeekId = formatWeekId(currentWeekStart);
  const byWeekId = new Map(history.map((record) => [record.weekId, record]));

  const weeks: WeeklyLessonRecord[] = [];
  for (let offset = weekCount - 1; offset >= 0; offset -= 1) {
    const weekStart = shiftWeeks(currentWeekStart, -offset);
    const stored = byWeekId.get(formatWeekId(weekStart));
    weeks.push(buildRecord(weekStart, stored?.lessonsCompleted ?? 0, stored?.wordsLearned ?? 0, currentWeekId));
  }
  return weeks;
}

function addToCurrentWeek(
  history: WeeklyLessonRecord[],
  lessons: number,
  words: number,
  now: Date
): WeeklyLessonRecord[] {
  const entries = history.flatMap((record) => {
    const weekStart = parseWeekId(record.weekId);
    return weekStart ? [{ weekStart, lessons: record.lessonsCompleted, words: record.wordsLearned || 0 }] : [];
  });
  entries.push({ weekStart: getWeekStart(now), lessons, words });
  return assembleHistory(entries, now).map((record) => ({
    ...record,
    lessonsCompleted: Math.max(0, record.lessonsCompleted),
    wordsLearned: Math.max(0, record.wordsLearned),
  }));
}

/** Suma una lección completada a la semana del calendario en curso. */
export function recordLessonCompletionInWeeklyHistory(
  history: WeeklyLessonRecord[],
  now: Date = new Date()
): WeeklyLessonRecord[] {
  return addToCurrentWeek(history, 1, 0, now);
}

/** Suma palabras aprendidas a la semana del calendario en curso. */
export function recordWordLearnedInWeeklyHistory(
  history: WeeklyLessonRecord[],
  delta: number = 1,
  now: Date = new Date()
): WeeklyLessonRecord[] {
  return addToCurrentWeek(history, 0, delta, now);
}

export interface WeeklyProgressStats {
  totalLessons: number;
  averagePerWeek: number;
  totalWordsLearned: number;
  averageWordsPerWeek: number;
  bestWeekLabel: string;
  bestWeekCount: number;
  bestWeekWords: number;
  currentWeekCount: number;
  currentWeekWords: number;
  previousWeekCount: number;
  previousWeekWords: number;
  weekOverWeekDelta: number;
}

export function calculateWeeklyProgressStats(
  history: WeeklyLessonRecord[]
): WeeklyProgressStats {
  if (history.length === 0) {
    return {
      totalLessons: 0,
      averagePerWeek: 0,
      totalWordsLearned: 0,
      averageWordsPerWeek: 0,
      bestWeekLabel: '-',
      bestWeekCount: 0,
      bestWeekWords: 0,
      currentWeekCount: 0,
      currentWeekWords: 0,
      previousWeekCount: 0,
      previousWeekWords: 0,
      weekOverWeekDelta: 0,
    };
  }

  const totalLessons = history.reduce((sum, item) => sum + item.lessonsCompleted, 0);
  const averagePerWeek = Number((totalLessons / history.length).toFixed(1));
  const totalWordsLearned = history.reduce((sum, item) => sum + (item.wordsLearned || 0), 0);
  const averageWordsPerWeek = Number((totalWordsLearned / history.length).toFixed(1));

  const scoreOf = (item: WeeklyLessonRecord) => item.lessonsCompleted * 10 + (item.wordsLearned || 0);
  let bestWeek = history[0];
  for (const item of history) {
    if (scoreOf(item) >= scoreOf(bestWeek)) {
      bestWeek = item;
    }
  }
  const hasActivity = scoreOf(bestWeek) > 0;

  const currentIdx = history.findIndex((w) => w.isCurrentWeek);
  const activeIdx = currentIdx >= 0 ? currentIdx : history.length - 1;
  const currentWeekCount = history[activeIdx].lessonsCompleted;
  const currentWeekWords = history[activeIdx].wordsLearned || 0;
  const previousWeekCount = activeIdx > 0 ? history[activeIdx - 1].lessonsCompleted : 0;
  const previousWeekWords = activeIdx > 0 ? history[activeIdx - 1].wordsLearned || 0 : 0;

  return {
    totalLessons,
    averagePerWeek,
    totalWordsLearned,
    averageWordsPerWeek,
    // Sin actividad en el periodo no hay «mejor semana» que destacar.
    bestWeekLabel: hasActivity ? bestWeek.weekLabel : '-',
    bestWeekCount: hasActivity ? bestWeek.lessonsCompleted : 0,
    bestWeekWords: hasActivity ? bestWeek.wordsLearned || 0 : 0,
    currentWeekCount,
    currentWeekWords,
    previousWeekCount,
    previousWeekWords,
    weekOverWeekDelta: currentWeekCount - previousWeekCount,
  };
}
