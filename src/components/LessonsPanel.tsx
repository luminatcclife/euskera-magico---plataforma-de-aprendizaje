/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Las clases escritas del curso, para abrir o repetir cualquiera. Hoy propone solo la que toca.
 */

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CLASS_LESSONS } from '../utils/lessons';
import { LessonId } from '../utils/lessons/types';
import { estimateMinutesFrom } from '../utils/today';

interface LessonsPanelProps {
  completedLessons: LessonId[];
  lessonsInProgress: LessonId[];
  onOpenLesson: (id: LessonId) => void;
  onOpenTheory: (id: LessonId) => void;
}

export const LessonsPanel: React.FC<LessonsPanelProps> = ({
  completedLessons,
  lessonsInProgress,
  onOpenLesson,
  onOpenTheory,
}) => (
  <section aria-label="Clases" className="bg-white border border-[#E4DFD5] rounded-2xl p-6 shadow-xs space-y-4">
    <h2 className="font-display text-xl text-[#1C1B1A] leading-snug">Clases</h2>
    <ol className="divide-y divide-[#E4DFD5]">
      {CLASS_LESSONS.map((lesson, index) => {
        const previous = CLASS_LESSONS[index - 1]?.number ?? 0;
        const inProgress = lessonsInProgress.includes(lesson.id);
        const isDone = completedLessons.includes(lesson.id);
        return (
          <React.Fragment key={lesson.id}>
            {lesson.number > previous + 1 && (
              <li className="py-4 text-sm text-[#66625C]">
                Las clases {previous + 1} a {lesson.number - 1} todavía no están escritas. La {lesson.number} da por sabido
                lo que se verá en ellas.
              </li>
            )}
            <li className="py-4 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-base font-medium text-[#1C1B1A]">
                  {lesson.number}. {lesson.titleEs}
                </p>
                <p className="text-sm text-[#66625C]">
                  <span className="font-serif text-base text-[#1C1B1A]" lang="eu">
                    {lesson.titleEu}
                  </span>{' '}
                  · unos {estimateMinutesFrom(lesson, 'inicio')} min
                  {inProgress ? ' · a medias' : isDone ? ' · terminada' : ''}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {isDone && (
                  <button
                    type="button"
                    onClick={() => onOpenTheory(lesson.id)}
                    aria-label={`Hoja de teoría de la clase ${lesson.number}`}
                    className="px-3.5 py-2 text-sm font-semibold rounded-lg text-[#2B6CB0] hover:underline whitespace-nowrap"
                  >
                    Hoja de teoría
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenLesson(lesson.id)}
                  aria-label={`${inProgress ? 'Continuar' : isDone ? 'Repetir' : 'Empezar'} la clase ${lesson.number}`}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-lg border border-[#2D5D46] text-[#2D5D46] hover:bg-[#F0FDF4] transition-colors whitespace-nowrap"
                >
                  {inProgress ? 'Continuar' : isDone ? 'Repetir' : 'Empezar'}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          </React.Fragment>
        );
      })}
    </ol>
  </section>
);
