/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { StudyReminderStatus } from '../types';
import { DayLessonPlan, WEEKLY_SCHEDULE } from '../utils/classSchedule';
import { ArrowRight, Bell, X } from 'lucide-react';

interface StudyNotificationCardProps {
  status: StudyReminderStatus;
  onResumePendingLesson: (plan: DayLessonPlan) => void;
  onDismiss: () => void;
}

export const StudyNotificationCard: React.FC<StudyNotificationCardProps> = ({
  status,
  onResumePendingLesson,
  onDismiss,
}) => {
  if (!status.shouldShow) return null;

  const pendingPlan = WEEKLY_SCHEDULE[status.pendingDayIndex] || WEEKLY_SCHEDULE[1];

  return (
    <aside
      role="status"
      aria-label="Notificación de Estudio por inactividad mayor a 48 horas"
      className="bg-[#FFFBEB] border border-[#E6C57F] rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-9 h-9 rounded-lg bg-white border border-[#E6C57F] flex items-center justify-center shrink-0 text-[#B45309] mt-0.5">
          <Bell className="w-4 h-4" aria-hidden="true" />
        </div>

        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#854D0E]">
            <span className="font-semibold text-[#1C1B1A]">Notificación de Estudio</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {status.elapsedLabelEs} desde tu última sesión ({status.elapsedHours} h)
            </span>
          </div>

          <p className="text-sm text-[#1C1B1A] leading-snug">
            Tienes una lección pendiente de{' '}
            <strong className="font-semibold">{status.pendingDayNameEs}</strong>:{' '}
            <span className="font-serif font-semibold">{status.pendingTopic}</span>
          </p>

          <p className="text-xs text-[#66625C] leading-relaxed">{status.encouragementEs}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
        <a
          href={`#retomar-leccion-${pendingPlan.dayIndex}`}
          onClick={(e) => {
            e.preventDefault();
            onResumePendingLesson(pendingPlan);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#1C1B1A] hover:bg-[#33312E] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B6CB0]"
        >
          <span>Retomar lección pendiente</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </a>

        <button
          type="button"
          onClick={onDismiss}
          className="p-2 rounded-lg border border-[#E6C57F] bg-white text-[#66625C] hover:text-[#1C1B1A] hover:bg-[#FBF9F4] transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B6CB0]"
          aria-label="Cerrar notificación de estudio"
          title="Descartar aviso por ahora"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
};
