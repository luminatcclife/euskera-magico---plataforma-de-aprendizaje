/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Lógica pura de «Hoy», la pantalla de inicio: qué propone la tarjeta principal, los caminos
 * de «Tengo poco tiempo» y el conteo de días con clase, que suma y nunca vuelve a cero.
 * Definición: especificaciones/proyecto/hoy-pantalla-de-inicio.md
 */

import { HomeworkTask } from './classSchedule';
import {
  CLASS_PHASES,
  CLASS_SESSION_INFO,
  ClassPhaseId,
  ClassSessionState,
  getPhase,
  hasSessionProgress,
} from './classSession';
import { ReviewSummary, toDateKey } from './spacedReview';

/* ------------------------------------------------------------------ */
/* Días con clase                                                      */
/* ------------------------------------------------------------------ */

export const CLASS_DAYS_STORAGE_KEY = 'euskera_class_days';

/** Fechas locales AAAA-MM-DD, sin repetir y en orden. */
export interface ClassDays {
  /** Días en que se avanzó en una clase, aunque quedara a medias. */
  studied: string[];
  /** Días en que se terminó una clase. */
  finished: string[];
}

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

const normalizeDateKeys = (raw: unknown): string[] =>
  Array.isArray(raw)
    ? [...new Set(raw.filter((d): d is string => typeof d === 'string' && DATE_KEY.test(d)))].sort()
    : [];

export function normalizeClassDays(raw: unknown): ClassDays {
  const source = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const finished = normalizeDateKeys(source.finished);
  // Terminar una clase implica haber avanzado en ella ese día
  const studied = normalizeDateKeys([...normalizeDateKeys(source.studied), ...finished]);
  return { studied, finished };
}

export function recordClassDay(days: ClassDays, today: Date, finished: boolean): ClassDays {
  const key = toDateKey(today);
  const isNew = !days.studied.includes(key) || (finished && !days.finished.includes(key));
  if (!isNew) return days;
  return normalizeClassDays({
    studied: [...days.studied, key],
    finished: finished ? [...days.finished, key] : days.finished,
  });
}

export interface WeekDay {
  letter: string;
  nameEs: string;
  done: boolean;
  isToday: boolean;
}

export interface WeekSummary {
  days: WeekDay[];
  weekCount: number;
  monthCount: number;
}

const WEEK_DAYS: [letter: string, nameEs: string][] = [
  ['L', 'lunes'],
  ['M', 'martes'],
  ['X', 'miércoles'],
  ['J', 'jueves'],
  ['V', 'viernes'],
  ['S', 'sábado'],
  ['D', 'domingo'],
];

export function summarizeClassWeek(days: ClassDays, today: Date): WeekSummary {
  const todayKey = toDateKey(today);
  const mondayOffset = (today.getDay() + 6) % 7;
  const week = WEEK_DAYS.map(([letter, nameEs], index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - mondayOffset + index);
    const key = toDateKey(date);
    return { letter, nameEs, done: days.studied.includes(key), isToday: key === todayKey };
  });
  return {
    days: week,
    weekCount: week.filter((d) => d.done).length,
    monthCount: days.studied.filter((d) => d.slice(0, 7) === todayKey.slice(0, 7)).length,
  };
}

/* ------------------------------------------------------------------ */
/* Tutores                                                             */
/* ------------------------------------------------------------------ */

export const TUTOR_STORAGE_KEY = 'euskera_tutor';

export type TutorId = 'basajaun' | 'markel';

export const TUTORS: { id: TutorId; name: string; focusEs: string }[] = [
  { id: 'basajaun', name: 'Basajaun', focusEs: 'Mitología y las ovejas' },
  { id: 'markel', name: 'Markel', focusEs: 'Diálogos de práctica' },
];

export function normalizeTutorId(raw: unknown): TutorId {
  return TUTORS.find((t) => t.id === raw)?.id ?? TUTORS[0].id;
}

/* ------------------------------------------------------------------ */
/* Recompensas visibles                                                */
/* ------------------------------------------------------------------ */

export const REWARDS_STORAGE_KEY = 'euskera_visible_rewards';

/** Ocultas por defecto: se activan en Ajustes y solo se ven en Progreso. */
export interface VisibleRewards {
  weeklyChart: boolean;
  medals: boolean;
}

export function normalizeVisibleRewards(raw: unknown): VisibleRewards {
  const source = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  return { weeklyChart: source.weeklyChart === true, medals: source.medals === true };
}

/* ------------------------------------------------------------------ */
/* Tiempo estimado                                                     */
/* ------------------------------------------------------------------ */

/** Punto medio de «8–10 min» o «5 min». */
function averageMinutes(label: string): number {
  const numbers = (label.match(/\d+/g) ?? []).map(Number);
  return numbers.length === 0 ? 0 : numbers.reduce((a, b) => a + b, 0) / numbers.length;
}

/** Minutos aproximados desde el principio de una fase, redondeados de 5 en 5. */
export function estimateMinutesFrom(phaseId: ClassPhaseId): number {
  const index = CLASS_PHASES.findIndex((p) => p.id === phaseId);
  const minutes = CLASS_PHASES.slice(index).reduce((sum, p) => sum + averageMinutes(p.minutesLabel), 0);
  return Math.max(5, Math.round(minutes / 5) * 5);
}

const aboutMinutes = (minutes: number) => (minutes === 1 ? 'un minuto' : `unos ${minutes} min`);

/* ------------------------------------------------------------------ */
/* Tarjeta principal                                                   */
/* ------------------------------------------------------------------ */

export type PracticeGame = 'vigesimal' | 'ergatibo';

export type TodayAction =
  | { type: 'clase' }
  | { type: 'repaso' }
  | { type: 'tarea'; taskId: string }
  | { type: 'practica'; game: PracticeGame };

export type TodayCardKind =
  | 'primer-uso'
  | 'a-medias'
  | 'siguiente'
  | 'repaso'
  | 'deberes'
  | 'unidad-terminada'
  | 'todo-hecho';

export interface TodayCard {
  kind: TodayCardKind;
  kicker: string;
  title: string;
  detail: string | null;
  buttonLabel: string;
  action: TodayAction;
}

export interface ShortTimeOption {
  minutes: 3 | 5 | 10;
  label: string;
  action: TodayAction;
}

export interface TodayInput {
  today: Date;
  session: ClassSessionState | null;
  classDays: ClassDays;
  completedLessons: number;
  tasks: HomeworkTask[];
  review: ReviewSummary;
  achievedObjectives: number;
  totalObjectives: number;
  /** Hay palabras guardadas o práctica registrada, aunque no se haya hecho ninguna clase. */
  hasOtherActivity: boolean;
}

export interface TodayPlan {
  card: TodayCard;
  /** Vacía cuando no hay nada que acortar. */
  shortOptions: ShortTimeOption[];
  pendingTasks: HomeworkTask[];
}

/** «Ejercicio de NORK: 5 oraciones…» → «Ejercicio de NORK». */
export const shortTaskTitle = (task: HomeworkTask): string => task.titleEs.split(':')[0].trim();

export function describeReview(review: ReviewSummary): string {
  const onlyWords = review.dueWords === review.dueCount;
  const noun = onlyWords
    ? review.dueCount === 1 ? 'palabra' : 'palabras'
    : review.dueCount === 1 ? 'tarjeta' : 'tarjetas';
  return `${review.dueCount} ${noun}`;
}

export const describeReviewWithTime = (review: ReviewSummary): string =>
  `${describeReview(review)} · ${aboutMinutes(review.estimatedMinutes)}`;

export function planToday(input: TodayInput): TodayPlan {
  const { session, review } = input;
  const pendingTasks = input.tasks.filter((t) => t.status !== 'entregada');
  const inProgress = session !== null && hasSessionProgress(session) ? session : null;
  const finishedToday = input.classDays.finished.includes(toDateKey(input.today));
  const unitFinished = input.totalObjectives > 0 && input.achievedObjectives >= input.totalObjectives;

  const card = chooseCard();
  const isClassCard = card.kind === 'a-medias' || card.kind === 'siguiente';
  return { card, shortOptions: isClassCard ? buildShortOptions() : [], pendingTasks };

  function chooseCard(): TodayCard {
    if (inProgress) {
      const phase = getPhase(inProgress.phaseId);
      const position = CLASS_PHASES.findIndex((p) => p.id === phase.id) + 1;
      return {
        kind: 'a-medias',
        kicker: `Unidad 1 · ${phase.nameEs}, ${position} de ${CLASS_PHASES.length}`,
        title: 'Seguimos donde lo dejaste',
        detail: `Quedan ${aboutMinutes(estimateMinutesFrom(phase.id))}`,
        buttonLabel: 'Continuar',
        action: { type: 'clase' },
      };
    }

    const isFirstUse =
      input.completedLessons === 0 && input.classDays.studied.length === 0 && !input.hasOtherActivity;
    if (isFirstUse) {
      return {
        kind: 'primer-uso',
        kicker: 'Primera clase',
        title: CLASS_SESSION_INFO.titleEs,
        detail: `Tu primera clase dura unos ${estimateMinutesFrom('inicio')} minutos. Puedes parar cuando quieras y seguir otro día.`,
        buttonLabel: 'Empezar clase',
        action: { type: 'clase' },
      };
    }

    if (!finishedToday && !unitFinished) {
      // Solo hay una clase escrita: a partir de la segunda vez se dice que se repite.
      const isRepeat = input.completedLessons > 0;
      return {
        kind: 'siguiente',
        kicker: `${isRepeat ? 'Repetir la clase' : 'Siguiente clase'} · ${aboutMinutes(estimateMinutesFrom('inicio'))}`,
        title: CLASS_SESSION_INFO.titleEs,
        detail: isRepeat ? 'Cada objetivo pide acertar en dos días.' : null,
        buttonLabel: 'Empezar clase',
        action: { type: 'clase' },
      };
    }

    if (review.dueCount > 0) {
      return {
        kind: 'repaso',
        kicker: 'Repaso de hoy',
        title: describeReview(review),
        detail: `Te llevará ${aboutMinutes(review.estimatedMinutes)}`,
        buttonLabel: 'Repasar',
        action: { type: 'repaso' },
      };
    }

    if (pendingTasks.length > 0) {
      return {
        kind: 'deberes',
        kicker: 'Deberes',
        title: shortTaskTitle(pendingTasks[0]),
        detail: null,
        buttonLabel: 'Continuar',
        action: { type: 'tarea', taskId: pendingTasks[0].id },
      };
    }

    if (unitFinished) {
      return {
        kind: 'unidad-terminada',
        kicker: `${input.achievedObjectives} de ${input.totalObjectives} objetivos logrados`,
        title: 'Unidad 1, terminada',
        detail: 'La unidad 2 todavía no está lista. Mientras tanto, hay práctica corta.',
        buttonLabel: 'Practicar un rato',
        action: { type: 'practica', game: 'vigesimal' },
      };
    }

    return {
      kind: 'todo-hecho',
      kicker: 'Clase, repaso y deberes',
      title: 'Por hoy, todo hecho',
      detail: 'Si te apetece seguir, hay una práctica corta.',
      buttonLabel: 'Practicar un rato',
      action: { type: 'practica', game: 'vigesimal' },
    };
  }

  function buildShortOptions(): ShortTimeOption[] {
    return [
      review.dueCount > 0
        ? {
            minutes: 3,
            label: review.estimatedMinutes > 3 ? 'Una parte del repaso de hoy' : `Repaso de hoy, ${describeReview(review)}`,
            action: { type: 'repaso' },
          }
        : { minutes: 3, label: 'Práctica corta: los números', action: { type: 'practica', game: 'vigesimal' } },
      pendingTasks.length > 0
        ? {
            minutes: 5,
            label: `Deberes: ${shortTaskTitle(pendingTasks[0])}`,
            action: { type: 'tarea', taskId: pendingTasks[0].id },
          }
        : { minutes: 5, label: 'Práctica corta: ¿con -k o sin -k?', action: { type: 'practica', game: 'ergatibo' } },
      {
        minutes: 10,
        label: inProgress ? `Una parte de la clase: ${getPhase(inProgress.phaseId).nameEs}` : 'Una parte de la clase',
        action: { type: 'clase' },
      },
    ];
  }
}
