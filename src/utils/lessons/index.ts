/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Las clases escritas del curso, en orden. Entre la 6 y la 12 faltan las que aún no se han escrito.
 */

import { LESSON_1 } from './lesson1';
import { LESSON_2 } from './lesson2';
import { LESSON_3 } from './lesson3';
import { LESSON_4 } from './lesson4';
import { LESSON_5 } from './lesson5';
import { LESSON_6 } from './lesson6';
import { LESSON_12 } from './lesson12';
import type { ClassLesson, LessonId } from './types';

export const CLASS_LESSONS: ClassLesson[] = [LESSON_1, LESSON_2, LESSON_3, LESSON_4, LESSON_5, LESSON_6, LESSON_12];

export const COMPLETED_LESSONS_STORAGE_KEY = 'euskera_completed_lessons';

/** Antes de que hubiera varias clases, la única era la que hoy es la 12. */
export const LEGACY_LESSON_ID: LessonId = 'c12';

export const isLessonId = (value: unknown): value is LessonId => CLASS_LESSONS.some((l) => l.id === value);

export function getLesson(id: LessonId): ClassLesson {
  return CLASS_LESSONS.find((l) => l.id === id) ?? CLASS_LESSONS[0];
}

/** Lee las clases terminadas. Sin lista guardada, quien ya había hecho alguna clase hizo la 12. */
export function normalizeCompletedLessons(raw: unknown, legacyCount: number): LessonId[] {
  if (!Array.isArray(raw)) return legacyCount > 0 ? [LEGACY_LESSON_ID] : [];
  return CLASS_LESSONS.map((l) => l.id).filter((id) => raw.includes(id));
}

export function addCompletedLesson(completed: LessonId[], id: LessonId): LessonId[] {
  return completed.includes(id) ? completed : normalizeCompletedLessons([...completed, id], 0);
}

/**
 * La clase que toca: la primera sin terminar, siempre que todas las anteriores del plan estén escritas.
 * Nunca propone saltar un hueco (de la 6 a la 12); esa clase se puede abrir desde Progreso.
 */
export function getNextLesson(completed: LessonId[]): ClassLesson | null {
  const next = CLASS_LESSONS.find((l) => !completed.includes(l.id));
  if (!next) return null;
  const index = CLASS_LESSONS.indexOf(next);
  return next.number === index + 1 ? next : null;
}

const THEORY_SHEET_PREFIX = 'sheet-teoria-';

/** Identificador de la hoja de teoría de una clase en la vista de impresión. */
export const theorySheetId = (id: LessonId): string => `${THEORY_SHEET_PREFIX}${id}`;

/** La clase cuya hoja de teoría se pide, o null si el identificador es de otra hoja. */
export function lessonOfTheorySheet(sheetId: string | null): ClassLesson | null {
  return CLASS_LESSONS.find((lesson) => theorySheetId(lesson.id) === sheetId) ?? null;
}
