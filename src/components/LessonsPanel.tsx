/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Las clases escritas del curso, para abrir o repetir cualquiera desde la entrada del aula, que propone solo la que toca.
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
}

export const LessonsPanel: React.FC<LessonsPanelProps> = ({
  completedLessons,
  lessonsInProgress,
  onOpenLesson,
}) => (
  <section aria-label="Clases" className="bg-plat-raised rounded-[28px] shadow-plat-card p-6 text-left space-y-4">
    <h2 className="font-rounded font-medium text-[22px] leading-7">Clases</h2>
    <ol className="divide-y divide-plat-line">
      {CLASS_LESSONS.map((lesson, index) => {
        const previous = CLASS_LESSONS[index - 1]?.number ?? 0;
        const inProgress = lessonsInProgress.includes(lesson.id);
        const isDone = completedLessons.includes(lesson.id);
        return (
          <React.Fragment key={lesson.id}>
            {lesson.number > previous + 1 && (
              <li className="py-4 text-sm text-plat-muted">
                Las clases {previous + 1} a {lesson.number - 1} todavía no están escritas. La {lesson.number} da por sabido
                lo que se verá en ellas.
              </li>
            )}
            <li className="py-4 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-base font-bold">
                  {lesson.number}. {lesson.titleEs}
                </p>
                <p className="text-sm text-plat-muted">
                  <span className="font-rounded text-base text-plat-ink" lang="eu">
                    {lesson.titleEu}
                  </span>{' '}
                  · unos {estimateMinutesFrom(lesson, 'inicio')} min
                  {inProgress ? ' · a medias' : isDone ? ' · terminada' : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenLesson(lesson.id)}
                aria-label={`${inProgress ? 'Continuar' : isDone ? 'Repetir' : 'Empezar'} la clase ${lesson.number}`}
                className="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 text-[15px] font-bold rounded-2xl border-[1.5px] border-plat-line-strong bg-plat-raised hover:bg-plat-menta-tint transition-colors whitespace-nowrap"
              >
                {inProgress ? 'Continuar' : isDone ? 'Repetir' : 'Empezar'}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </li>
          </React.Fragment>
        );
      })}
    </ol>
  </section>
);
