/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Aviso del repaso espaciado en el panel principal: cuánto toca hoy y un único botón para empezar.
 */

import React from 'react';
import { Repeat } from 'lucide-react';
import {
  REVIEW_INTERVAL_DAYS,
  REVIEW_SESSION_SIZE,
  ReviewSummary,
  daysUntil,
  describeSessionDuration,
} from '../utils/spacedReview';

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

interface ReviewDueCardProps {
  summary: ReviewSummary;
  onStartReview: () => void;
}

const plural = (n: number, singular: string, pluralForm: string) => `${n} ${n === 1 ? singular : pluralForm}`;

function describeDueContent(summary: ReviewSummary): string {
  const parts = [
    summary.dueWords > 0 ? plural(summary.dueWords, 'palabra', 'palabras') : '',
    summary.dueExpressions > 0 ? plural(summary.dueExpressions, 'expresión', 'expresiones') : '',
    summary.dueStructures > 0 ? plural(summary.dueStructures, 'estructura', 'estructuras') : '',
  ].filter(Boolean);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1]}` : parts.join('');
}

function describeNextDue(nextDueOn: string | null, today: Date): string {
  if (!nextDueOn) return '';
  const days = daysUntil(nextDueOn, today);
  return days <= 1 ? 'El próximo repaso es mañana.' : `El próximo repaso es dentro de ${days} días.`;
}

export const ReviewDueCard: React.FC<ReviewDueCardProps> = ({ summary, onStartReview }) => {
  const today = new Date();
  const hasDue = summary.dueCount > 0;
  const intervals = REVIEW_INTERVAL_DAYS.join(', ').replace(/, (\d+)$/, ' y $1');

  return (
    <section
      aria-label="Repaso espaciado"
      className="bg-white border border-[#E4DFD5] rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-9 h-9 rounded-lg bg-[#F0FDF4] border border-[#86EFAC] flex items-center justify-center shrink-0 text-[#2D5D46] mt-0.5">
          <Repeat className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="space-y-1 min-w-0">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#2D5D46]">
            Errepasoa · Repaso espaciado
          </div>
          {hasDue ? (
            <>
              <p className="text-base text-[#1C1B1A]">
                Hoy toca repasar <strong className="font-semibold">{describeDueContent(summary)}</strong>.
              </p>
              <p className="text-sm text-[#66625C]">
                {summary.dueCount > REVIEW_SESSION_SIZE
                  ? `Empezamos por ${REVIEW_SESSION_SIZE}, ${describeSessionDuration(summary.estimatedMinutes)}.`
                  : `${capitalize(describeSessionDuration(summary.estimatedMinutes))}.`}
              </p>
            </>
          ) : summary.totalCount > 0 ? (
            <>
              <p className="text-base text-[#1C1B1A]">Hoy no tienes nada que repasar.</p>
              <p className="text-sm text-[#66625C]">
                {describeNextDue(summary.nextDueOn, today)}
                {summary.consolidatedCount > 0 &&
                  ` ${plural(summary.consolidatedCount, 'tarjeta ya está', 'tarjetas ya están')} en el último nivel.`}
              </p>
            </>
          ) : (
            <>
              <p className="text-base text-[#1C1B1A]">Aún no hay nada que repasar.</p>
              <p className="text-sm text-[#66625C]">
                Las palabras que guardes en clase y las estructuras y expresiones de cada clase volverán aquí a los {intervals} días:
                cuanto mejor las recuerdes, más tardarán en volver.
              </p>
            </>
          )}
        </div>
      </div>

      {hasDue && (
        <button
          type="button"
          onClick={onStartReview}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#2D5D46] hover:bg-[#23503B] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 self-start md:self-center"
        >
          <Repeat className="w-4 h-4" aria-hidden="true" />
          Empezar repaso
        </button>
      )}
    </section>
  );
};
