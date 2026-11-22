/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Persistencia local del perfil del estudiante y de las tareas:
 * - Lectura y escritura tolerantes a fallos de `localStorage` (cuota, modo privado, datos corruptos)
 * - Normalización de lo guardado para que un dato inválido nunca rompa la aplicación
 */

import { LearningProfileMode, StudentProfile } from '../types';
import { HomeworkStatus, HomeworkTask } from './classSchedule';

export const STUDENT_PROFILE_STORAGE_KEY = 'euskera_student_profile';
export const HOMEWORK_TASKS_STORAGE_KEY = 'euskera_homework_tasks';

/** Punto de partida de quien abre la plataforma por primera vez: sin nombre y sin progreso. */
export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  name: '',
  level: 'A1.1',
  completedLessons: 0,
  totalLessons: 40,
  streakDays: 0,
  learningProfile: 'tdah_ejecutivo',
};

const LEARNING_PROFILE_MODES: LearningProfileMode[] = ['estandar', 'tdah_ejecutivo', 'tdah_altas_capacidades'];
const HOMEWORK_STATUSES: HomeworkStatus[] = ['pendiente', 'entregada', 'fuera_de_plazo'];
const MAX_NAME_LENGTH = 40;

/** Lee texto de `localStorage`; devuelve null si no existe o el almacenamiento no está disponible. */
export function readStoredText(key: string): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Lee y parsea JSON de `localStorage`; devuelve null si no existe o está corrupto. */
export function readStoredJson(key: string): unknown {
  const raw = readStoredText(key);
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Guarda texto; devuelve false si no se pudo (por ejemplo, cuota superada). */
export function writeStoredText(key: string, value: string): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function writeStoredJson(key: string, value: unknown): boolean {
  return writeStoredText(key, JSON.stringify(value));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toCount(value: unknown, fallback: number, minimum = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(minimum, Math.floor(value)) : fallback;
}

export function normalizeStudentProfile(
  raw: unknown,
  fallback: StudentProfile = DEFAULT_STUDENT_PROFILE
): StudentProfile {
  if (!isRecord(raw)) return fallback;

  const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, MAX_NAME_LENGTH) : '';
  const level = typeof raw.level === 'string' ? raw.level.trim() : '';
  const learningProfile = LEARNING_PROFILE_MODES.find((mode) => mode === raw.learningProfile);

  return {
    name: name || fallback.name,
    level: level || fallback.level,
    completedLessons: toCount(raw.completedLessons, fallback.completedLessons),
    totalLessons: toCount(raw.totalLessons, fallback.totalLessons, 1),
    streakDays: toCount(raw.streakDays, fallback.streakDays),
    learningProfile: learningProfile ?? fallback.learningProfile,
  };
}

/**
 * Aplica el estado guardado de cada tarea sobre la lista definida en el código, de modo que
 * títulos e instrucciones se mantengan al día y solo se conserve lo que aportó el estudiante.
 */
export function normalizeHomeworkTasks(raw: unknown, fallback: HomeworkTask[]): HomeworkTask[] {
  if (!Array.isArray(raw)) return fallback;

  return fallback.map((task) => {
    const stored = raw.find((item) => isRecord(item) && item.id === task.id);
    if (!isRecord(stored)) return task;

    const status = HOMEWORK_STATUSES.find((s) => s === stored.status);
    if (!status) return task;

    return {
      ...task,
      status,
      statusLabelEs: typeof stored.statusLabelEs === 'string' && stored.statusLabelEs ? stored.statusLabelEs : task.statusLabelEs,
      submittedAnswer: typeof stored.submittedAnswer === 'string' ? stored.submittedAnswer : undefined,
      submittedAt: typeof stored.submittedAt === 'string' ? stored.submittedAt : undefined,
    };
  });
}
