/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Lógica pura para la Notificación de Estudio tras > 48 horas de inactividad.
 * Tono neuro-afirmativo (sin culpa ni penalización): invita a retomar la lección pendiente en 1 clic.
 */

import { DayLessonPlan, WEEKLY_SCHEDULE } from './classSchedule';
import { StudyReminderStatus } from '../types';

export const STUDY_INACTIVITY_THRESHOLD_HOURS = 48;
export const LAST_SESSION_STORAGE_KEY = 'euskera_last_session_at';

const MS_PER_HOUR = 60 * 60 * 1000;

export function formatElapsedInactivityEs(elapsedHours: number): string {
  const safeHours = Math.max(0, Math.floor(elapsedHours));
  if (safeHours < 24) {
    return `${safeHours} ${safeHours === 1 ? 'hora' : 'horas'}`;
  }
  const days = Math.floor(safeHours / 24);
  const remHours = safeHours % 24;
  const dayLabel = `${days} ${days === 1 ? 'día' : 'días'}`;
  if (remHours === 0) {
    return dayLabel;
  }
  const hourLabel = `${remHours} ${remHours === 1 ? 'hora' : 'horas'}`;
  return `${dayLabel} y ${hourLabel}`;
}

export function resolvePendingLessonPlan(
  completedLessons: number,
  fallbackDate: Date = new Date()
): DayLessonPlan {
  const activeDays = [1, 2, 3, 4, 5, 6];
  if (Number.isFinite(completedLessons) && completedLessons >= 0) {
    const dayIndex = activeDays[completedLessons % activeDays.length];
    if (WEEKLY_SCHEDULE[dayIndex]) {
      return WEEKLY_SCHEDULE[dayIndex];
    }
  }
  const currentDay = fallbackDate.getDay() || 1;
  return WEEKLY_SCHEDULE[currentDay] || WEEKLY_SCHEDULE[1];
}

export function evaluateStudyInactivity(params: {
  lastSessionAtIso: string | null | undefined;
  completedLessons: number;
  now?: Date;
  isDismissed?: boolean;
  thresholdHours?: number;
}): StudyReminderStatus {
  const now = params.now || new Date();
  const thresholdHours = params.thresholdHours ?? STUDY_INACTIVITY_THRESHOLD_HOURS;
  const pendingPlan = resolvePendingLessonPlan(params.completedLessons, now);

  if (!params.lastSessionAtIso) {
    return {
      shouldShow: false,
      elapsedHours: 0,
      elapsedLabelEs: '0 horas',
      pendingDayIndex: pendingPlan.dayIndex,
      pendingDayNameEs: pendingPlan.dayNameEs,
      pendingTopic: pendingPlan.todayTopic,
      encouragementEs: 'Tu ritmo de aprendizaje sigue activo.',
    };
  }

  const parsedMs = Date.parse(params.lastSessionAtIso);
  if (Number.isNaN(parsedMs)) {
    return {
      shouldShow: false,
      elapsedHours: 0,
      elapsedLabelEs: '0 horas',
      pendingDayIndex: pendingPlan.dayIndex,
      pendingDayNameEs: pendingPlan.dayNameEs,
      pendingTopic: pendingPlan.todayTopic,
      encouragementEs: 'Tu ritmo de aprendizaje sigue activo.',
    };
  }

  const elapsedMs = Math.max(0, now.getTime() - parsedMs);
  const elapsedHoursExact = elapsedMs / MS_PER_HOUR;
  const elapsedHours = Math.floor(elapsedHoursExact);
  const exceedsThreshold = elapsedHoursExact > thresholdHours;

  return {
    shouldShow: exceedsThreshold && !params.isDismissed,
    elapsedHours,
    elapsedLabelEs: formatElapsedInactivityEs(elapsedHours),
    pendingDayIndex: pendingPlan.dayIndex,
    pendingDayNameEs: pendingPlan.dayNameEs,
    pendingTopic: pendingPlan.todayTopic,
    encouragementEs:
      'Sin presión ni culpa: retoma exactamente donde lo dejaste con un primer micro-sprint suave.',
  };
}
