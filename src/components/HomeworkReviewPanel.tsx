/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Corrección de unos deberes: los ajustes de uno en uno, lo que se repite, y cada respuesta con su
 * comentario. La usan la pantalla de Deberes y el inicio de la clase siguiente.
 */

import React, { useState } from 'react';
import { HomeworkTask, describeLesson } from '../utils/homework';
import { FieldReview, GroupedAdjustment, VERDICT_LABELS, reviewHomework } from '../utils/homeworkReview';
import { getLesson } from '../utils/lessons';
import { RuleTool } from './ClassroomTools';
import { Disclosure } from './ClassroomShared';

const EYEBROW = 'text-[13px] leading-[18px] font-bold uppercase tracking-wide text-plat-muted';

/** La misma frase en dos apartados se enseña una vez; la observación ya dice cuántas veces sale. */
const uniqueExamples = ({ examples }: GroupedAdjustment) =>
  examples.filter((e, i) => examples.findIndex((other) => other.original === e.original) === i);

const Adjustment: React.FC<{ adjustment: GroupedAdjustment }> = ({ adjustment }) => (
  <>
    <p className="text-[17px] font-bold">{adjustment.topicEs}</p>
    <ul className="space-y-3">
      {uniqueExamples(adjustment).map(({ original, suggested }) => (
        <li key={original} className="grid gap-1 sm:grid-cols-2 sm:gap-4">
          <p>
            <span className="block text-[15px] text-plat-muted">Escribiste</span>
            <span className="font-serif text-lg break-words" lang="eu">
              {original}
            </span>
          </p>
          <p>
            <span className="block text-[15px] text-plat-muted">Mejor así</span>
            <span className="font-serif text-lg font-semibold text-plat-menta-strong break-words" lang="eu">
              {suggested}
            </span>
          </p>
        </li>
      ))}
    </ul>
    <p className="text-[17px] leading-[26px]">
      <strong>Por qué:</strong> {adjustment.whyEs}
    </p>
    <p className="text-[15px] text-plat-muted">{adjustment.sourceLabel}</p>
    <Disclosure summary={`Repasar: ${describeLesson(adjustment.lessonId)}`}>
      <RuleTool card={getLesson(adjustment.lessonId).ruleCard} />
    </Disclosure>
  </>
);

const FieldRow: React.FC<{ field: FieldReview }> = ({ field }) => (
  <li className="py-3 space-y-1">
    <div className="flex items-start justify-between gap-3">
      <p className="text-[15px] leading-5 text-plat-muted">
        {field.fieldId} · {field.promptEs}
      </p>
      <span className="shrink-0 px-2.5 py-0.5 rounded-full border border-plat-line-strong text-sm font-bold">
        {VERDICT_LABELS[field.verdict]}
      </span>
    </div>
    {field.answer && (
      <p className="font-serif text-lg break-words" lang="eu">
        {field.answer}
      </p>
    )}
    {field.noteEs && <p className="text-[15px] leading-[22px]">{field.noteEs}</p>}
  </li>
);

interface HomeworkReviewPanelProps {
  task: HomeworkTask;
  allTasks: HomeworkTask[];
  /** Al empezar la clase, las respuestas quedan plegadas: primero, lo importante. */
  isSummary?: boolean;
}

export const HomeworkReviewPanel: React.FC<HomeworkReviewPanelProps> = ({ task, allTasks, isSummary = false }) => {
  const [index, setIndex] = useState(0);
  const review = reviewHomework(task, allTasks);
  const { adjustments } = review;
  const adjustment = adjustments[Math.min(index, adjustments.length - 1)];
  const answers = (
    <ul className="divide-y divide-plat-line">
      {review.fields.map((field) => (
        <FieldRow key={field.fieldId} field={field} />
      ))}
    </ul>
  );

  return (
    <div className="space-y-4 text-plat-ink">
      <p className="text-[17px] leading-[26px]">{review.summaryEs}</p>

      {task.looseText !== undefined && (
        <p className="font-serif text-lg whitespace-pre-wrap break-words" lang="eu">
          {task.looseText}
        </p>
      )}

      {adjustment && (
        <section aria-label="Ajustes" className="p-4 sm:p-5 bg-plat-surface border border-plat-line rounded-2xl space-y-3">
          <p className={EYEBROW} aria-live="polite">
            Ajuste {index + 1} de {adjustments.length}
          </p>
          <Adjustment key={adjustment.ruleId} adjustment={adjustment} />
          {adjustments.length > 1 && (
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % adjustments.length)}
              className="min-h-11 px-4 rounded-2xl border-[1.5px] border-plat-line-strong bg-plat-raised text-[15px] font-bold"
            >
              {index + 1 < adjustments.length ? 'Siguiente ajuste' : 'Volver al primero'}
            </button>
          )}
        </section>
      )}

      {review.patternEs && (
        <p className="text-[17px] leading-[26px]">
          <strong>Una observación:</strong> {review.patternEs}
        </p>
      )}

      {review.fields.length > 0 &&
        (isSummary ? (
          <Disclosure summary="Ver respuesta por respuesta">{answers}</Disclosure>
        ) : (
          <section aria-label="Tus respuestas">
            <p className={EYEBROW}>Tus respuestas</p>
            {answers}
          </section>
        ))}
    </div>
  );
};
