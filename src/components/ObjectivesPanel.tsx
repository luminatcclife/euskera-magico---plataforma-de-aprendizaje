/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Objetivos de la unidad en formato «Puedo…»: estado según la evidencia de la práctica,
 * valoración del propio alumno y una única acción siguiente por objetivo.
 */

import React from 'react';
import { ArrowRight, Target } from 'lucide-react';
import {
  MASTERY_CORRECT_DAYS,
  OBJECTIVE_STATUS_LABELS,
  ObjectiveAction,
  ObjectiveProgress,
  ObjectiveStatus,
  SELF_ASSESSMENT_OPTIONS,
  SelfAssessmentRating,
  UnitProgress,
} from '../utils/courseObjectives';

const STATUS_STYLES: Record<ObjectiveStatus, string> = {
  logrado: 'bg-[#F0FDF4] border-[#86EFAC] text-[#2D5D46]',
  'en-practica': 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]',
  'sin-empezar': 'bg-[#EFECE4] border-[#E4DFD5] text-[#5A564F]',
};

export const ObjectiveStatusChip: React.FC<{ status: ObjectiveStatus }> = ({ status }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-semibold whitespace-nowrap ${STATUS_STYLES[status]}`}>
    {OBJECTIVE_STATUS_LABELS[status]}
  </span>
);

/** Si la valoración del alumno y la evidencia no coinciden, lo dice sin juzgar. */
export function describeCalibration(progress: ObjectiveProgress): string | null {
  if (progress.selfAssessment === 'lo-consigo' && progress.status !== 'logrado') {
    return 'Lo ves conseguido; la práctica todavía no lo confirma.';
  }
  if (progress.selfAssessment === 'todavia-no' && progress.status === 'logrado') {
    return 'La práctica muestra que ya lo consigues, aunque todavía no lo sientas así.';
  }
  return null;
}

interface ObjectivesPanelProps {
  unitProgress: UnitProgress;
  actions: Record<string, ObjectiveAction>;
  onPractice: (objectiveId: string) => void;
  onSelfAssess: (objectiveId: string, rating: SelfAssessmentRating) => void;
}

export const ObjectivesPanel: React.FC<ObjectivesPanelProps> = ({ unitProgress, actions, onPractice, onSelfAssess }) => {
  const { unit, objectives, achievedCount } = unitProgress;
  const percent = Math.round((achievedCount / Math.max(1, objectives.length)) * 100);

  return (
    <section
      aria-label="Objetivos de la unidad"
      className="bg-white border border-[#E4DFD5] rounded-2xl p-6 shadow-xs space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#2D5D46] flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Helburuak · Objetivos de la unidad</span>
          </div>
          <h3 className="font-display text-xl text-[#1C1B1A] leading-snug">
            {unit.titleEu} · {unit.titleEs} ({unit.level})
          </h3>
        </div>
        <div className="sm:text-right space-y-1.5 sm:min-w-[11rem]">
          <div className="text-sm text-[#1C1B1A] tabular-nums">
            {achievedCount} de {objectives.length} logrados
          </div>
          <div
            className="h-1.5 bg-[#EFECE4] rounded-full overflow-hidden"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label="Objetivos logrados en la unidad"
          >
            <div className="h-full bg-[#2D5D46]" style={{ width: `${percent}%` }} />
          </div>
        </div>
      </div>

      <ul className="divide-y divide-[#E4DFD5]">
        {objectives.map((progress) => {
          const { objective } = progress;
          const action = actions[objective.id] ?? objective.practice;
          const calibration = describeCalibration(progress);
          return (
            <li key={objective.id} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <ObjectiveStatusChip status={progress.status} />
                  <span className="text-base font-medium text-[#1C1B1A]">{objective.canDoEs}</span>
                </div>
                <p className="font-serif text-base text-[#1C1B1A]">
                  {objective.exampleEu} <span className="font-sans text-sm text-[#66625C]">· {objective.exampleEs}</span>
                </p>
                <p className="text-sm text-[#66625C]">{progress.reasonEs}</p>

                <div className="flex flex-wrap items-center gap-1.5 pt-1" role="group" aria-label={`Tu valoración: ${objective.canDoEs}`}>
                  <span className="text-sm text-[#66625C] mr-1">Tu valoración:</span>
                  {SELF_ASSESSMENT_OPTIONS.map((option) => {
                    const isSelected = progress.selfAssessment === option.rating;
                    return (
                      <button
                        key={option.rating}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onSelfAssess(objective.id, option.rating)}
                        className={`px-2.5 py-1 text-sm rounded-lg border transition-colors ${
                          isSelected
                            ? 'bg-[#1C1B1A] border-[#1C1B1A] text-white'
                            : 'bg-white border-[#E4DFD5] text-[#1C1B1A] hover:border-[#C4BCAD]'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
                {calibration && <p className="text-sm text-[#66625C]">{calibration}</p>}
              </div>

              <button
                type="button"
                onClick={() => onPractice(objective.id)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-lg border border-[#2D5D46] text-[#2D5D46] hover:bg-[#F0FDF4] transition-colors whitespace-nowrap shrink-0 self-start"
              >
                {action.label}
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>

      <p className="text-sm text-[#66625C] border-t border-[#E4DFD5] pt-4">
        Un objetivo cuenta como logrado cuando aciertas en {MASTERY_CORRECT_DAYS} días distintos y tu último intento es
        correcto. Tu valoración no cambia el estado: sirve para comparar lo que sientes con lo que muestra la práctica.
      </p>
    </section>
  );
};
