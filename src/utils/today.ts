/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Lógica pura de «Hoy», la pantalla de inicio: qué propone la tarjeta principal, los caminos
 * de «Tengo poco tiempo» y el conteo de días con clase, que suma y nunca vuelve a cero.
 * Definición: especificaciones/proyecto/hoy-pantalla-de-inicio.md
 */

import { HomeworkTask, countAnswered, getMinutes, shortTaskTitle } from './homework';
import { ClassSessionState, hasSessionProgress } from './classSession';
import { getLesson, getNextLesson } from './lessons';
import { CLASS_PHASE_IDS, ClassLesson, ClassPhaseId, LessonId, PHASE_NAMES_ES } from './lessons/types';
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
export function estimateMinutesFrom(lesson: ClassLesson, phaseId: ClassPhaseId): number {
  const remaining = CLASS_PHASE_IDS.slice(CLASS_PHASE_IDS.indexOf(phaseId));
  const minutes = remaining.reduce((sum, id) => sum + averageMinutes(lesson.minutes[id]), 0);
  return Math.max(5, Math.round(minutes / 5) * 5);
}

const aboutMinutes = (minutes: number) => (minutes === 1 ? 'un minuto' : `unos ${minutes} min`);

/* ------------------------------------------------------------------ */
/* Tarjeta principal                                                   */
/* ------------------------------------------------------------------ */

export type PracticeGame = 'vigesimal' | 'ergatibo';

export type TodayAction =
  | { type: 'clase'; lessonId: LessonId }
  | { type: 'progreso' }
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
  | 'clases-al-dia'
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
  /** Clases terminadas al menos una vez. */
  completedLessons: LessonId[];
  /** Clases terminadas con algún objetivo por confirmar. */
  lessonsToRepeat: LessonId[];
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
  const pendingTasks = input.tasks.filter((t) => t.status === 'pendiente');
  const inProgress = session !== null && hasSessionProgress(session) ? session : null;
  const nextLesson = getNextLesson(input.completedLessons);
  const finishedToday = input.classDays.finished.includes(toDateKey(input.today));
  const unitFinished = input.totalObjectives > 0 && input.achievedObjectives >= input.totalObjectives;

  const card = chooseCard();
  const lessonOnCard = card.action.type === 'clase' ? card.action.lessonId : null;
  return {
    card,
    shortOptions: lessonOnCard && (card.kind === 'a-medias' || card.kind === 'siguiente') ? buildShortOptions(lessonOnCard) : [],
    pendingTasks,
  };

  function chooseCard(): TodayCard {
    if (inProgress) {
      const lesson = getLesson(inProgress.lessonId);
      const { phaseId } = inProgress;
      const position = CLASS_PHASE_IDS.indexOf(phaseId) + 1;
      return {
        kind: 'a-medias',
        kicker: `Clase ${lesson.number} · ${PHASE_NAMES_ES[phaseId]}, ${position} de ${CLASS_PHASE_IDS.length}`,
        title: 'Seguimos donde lo dejaste',
        detail: `Quedan ${aboutMinutes(estimateMinutesFrom(lesson, phaseId))}`,
        buttonLabel: 'Continuar',
        action: { type: 'clase', lessonId: lesson.id },
      };
    }

    const isFirstUse =
      input.completedLessons.length === 0 && input.classDays.studied.length === 0 && !input.hasOtherActivity;
    if (isFirstUse && nextLesson) {
      return {
        kind: 'primer-uso',
        kicker: 'Primera clase',
        title: nextLesson.titleEs,
        detail: `Tu primera clase dura unos ${estimateMinutesFrom(nextLesson, 'inicio')} minutos. Puedes parar cuando quieras y seguir otro día.`,
        buttonLabel: 'Empezar clase',
        action: { type: 'clase', lessonId: nextLesson.id },
      };
    }

    if (nextLesson && !finishedToday) {
      return {
        kind: 'siguiente',
        kicker: `Clase ${nextLesson.number} · ${aboutMinutes(estimateMinutesFrom(nextLesson, 'inicio'))}`,
        title: nextLesson.titleEs,
        detail: null,
        buttonLabel: 'Empezar clase',
        action: { type: 'clase', lessonId: nextLesson.id },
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
        detail: `Te llevarán ${aboutMinutes(getMinutes(pendingTasks[0]))}. Al empezar la clase siguiente los comentamos.`,
        buttonLabel: countAnswered(pendingTasks[0]) > 0 ? 'Seguir con los deberes' : 'Hacer los deberes',
        action: { type: 'tarea', taskId: pendingTasks[0].id },
      };
    }

    if (nextLesson) {
      return {
        kind: 'todo-hecho',
        kicker: 'Clase, repaso y deberes',
        title: 'Por hoy, todo hecho',
        detail: `Si te apetece seguir, la clase ${nextLesson.number} ya está lista.`,
        buttonLabel: `Empezar la clase ${nextLesson.number}`,
        action: { type: 'clase', lessonId: nextLesson.id },
      };
    }

    // Sin clase nueva escrita: se repite la que aún tiene objetivos por confirmar.
    const toRepeat = finishedToday ? undefined : input.lessonsToRepeat[0];
    if (toRepeat && !unitFinished) {
      const lesson = getLesson(toRepeat);
      return {
        kind: 'siguiente',
        kicker: `Repetir la clase ${lesson.number} · ${aboutMinutes(estimateMinutesFrom(lesson, 'inicio'))}`,
        title: lesson.titleEs,
        detail: 'Cada objetivo pide acertar en dos días.',
        buttonLabel: 'Empezar clase',
        action: { type: 'clase', lessonId: lesson.id },
      };
    }

    if (unitFinished) {
      return {
        kind: 'unidad-terminada',
        kicker: `${input.achievedObjectives} de ${input.totalObjectives} objetivos logrados`,
        title: 'Unidad 1, terminada',
        detail: 'Las clases siguientes todavía no están listas. Mientras tanto, hay práctica corta.',
        buttonLabel: 'Practicar un rato',
        action: { type: 'practica', game: 'vigesimal' },
      };
    }

    return {
      kind: 'clases-al-dia',
      kicker: 'Clase, repaso y deberes',
      title: 'Por hoy, todo hecho',
      detail: 'Las clases siguientes se están escribiendo. En Progreso puedes repetir cualquiera de las que hay.',
      buttonLabel: 'Ver las clases',
      action: { type: 'progreso' },
    };
  }

  /** La práctica corta es de números y de la marca -k: antes de la clase 12 no se ofrece. */
  function buildShortOptions(lessonId: LessonId): ShortTimeOption[] {
    const canPractise = input.completedLessons.includes('c12') || inProgress?.lessonId === 'c12';
    const options: (ShortTimeOption | false)[] = [
      review.dueCount > 0
        ? {
            minutes: 3,
            label: review.estimatedMinutes > 3 ? 'Una parte del repaso de hoy' : `Repaso de hoy, ${describeReview(review)}`,
            action: { type: 'repaso' },
          }
        : canPractise && { minutes: 3, label: 'Práctica corta: los números', action: { type: 'practica', game: 'vigesimal' } },
      pendingTasks.length > 0
        ? {
            minutes: 5,
            label: `Deberes: ${shortTaskTitle(pendingTasks[0])}`,
            action: { type: 'tarea', taskId: pendingTasks[0].id },
          }
        : canPractise && {
            minutes: 5,
            label: 'Práctica corta: ¿con -k o sin -k?',
            action: { type: 'practica', game: 'ergatibo' },
          },
      {
        minutes: 10,
        label: inProgress ? `Una parte de la clase: ${PHASE_NAMES_ES[inProgress.phaseId]}` : 'Una parte de la clase',
        action: { type: 'clase', lessonId },
      },
    ];
    return options.filter((option) => option !== false);
  }
}
