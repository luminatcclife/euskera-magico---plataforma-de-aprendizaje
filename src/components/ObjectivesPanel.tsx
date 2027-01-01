/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Objetivos de la unidad en formato «Puedo…»: estado según la evidencia de la práctica,
 * valoración del propio alumno y una única acción siguiente por objetivo.
 */

import React from 'react';
import { ArrowRight } from 'lucide-react';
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
import { SpeakButton } from './ClassroomShared';
import { filterPill } from './platStyles';

const STATUS_STYLES: Record<ObjectiveStatus, string> = {
  logrado: 'bg-plat-menta-tint text-plat-menta-strong',
  'en-practica': 'bg-plat-ur-tint text-plat-ur',
  'sin-empezar': 'bg-plat-sunken text-plat-muted',
};

export const ObjectiveStatusChip: React.FC<{ status: ObjectiveStatus }> = ({ status }) => (
  <span className={`inline-flex items-center px-3 py-0.5 rounded-full text-[15px] leading-6 font-semibold whitespace-nowrap ${STATUS_STYLES[status]}`}>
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
    <section aria-label="Objetivos de la unidad" className="space-y-4 lg:space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <h2 className="font-rounded font-semibold text-[28px] leading-[34px]">
          <span lang="eu">{unit.titleEu}</span>
          <span className="block font-sans font-normal text-[17px] leading-6">{unit.titleEs}</span>
        </h2>
        <div className="space-y-1.5 sm:w-56">
          <p className="text-[17px] leading-6 tabular-nums">
            {achievedCount} de {objectives.length} {objectives.length === 1 ? 'logrado' : 'logrados'}
          </p>
          <div
            className="h-3 bg-plat-sunken rounded-full overflow-hidden"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label="Objetivos logrados en la unidad"
          >
            <div className="h-full rounded-full bg-plat-menta-strong" style={{ width: `${percent}%` }} />
          </div>
        </div>
      </div>

      <ul className="grid gap-3 lg:gap-5 lg:grid-cols-2">
        {objectives.map((progress) => {
          const { objective } = progress;
          const action = actions[objective.id] ?? objective.practice;
          const calibration = describeCalibration(progress);
          return (
            <li
              key={objective.id}
              className="bg-plat-raised rounded-[20px] lg:rounded-[28px] shadow-plat-card p-4 lg:p-6 flex flex-col gap-3"
            >
              <div className="space-y-2">
                <ObjectiveStatusChip status={progress.status} />
                <h3 className="text-[19px] leading-[26px] font-bold">{objective.canDoEs}</h3>
                <div className="flex items-center gap-1 text-[17px] leading-6">
                  <p>
                    <span lang="eu">{objective.exampleEu}</span>{' '}
                    <span className="text-plat-muted">{objective.exampleEs}</span>
                  </p>
                  <SpeakButton text={objective.exampleEu} className="w-11 h-11" />
                </div>
                <p className="text-[15px] leading-[22px] text-plat-muted">{progress.reasonEs}</p>
              </div>

              <div className="space-y-1.5" role="group" aria-label={`Cómo lo ves tú: ${objective.canDoEs}`}>
                <p className="text-[15px] leading-[22px]">¿Cómo lo ves tú?</p>
                <div className="flex flex-wrap gap-2">
                  {SELF_ASSESSMENT_OPTIONS.map((option) => {
                    const isSelected = progress.selfAssessment === option.rating;
                    return (
                      <button
                        key={option.rating}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onSelfAssess(objective.id, option.rating)}
                        className={filterPill(isSelected)}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
                {calibration && <p className="text-[15px] leading-[22px] text-plat-muted">{calibration}</p>}
              </div>

              <button
                type="button"
                onClick={() => onPractice(objective.id)}
                className="mt-auto self-start inline-flex items-center gap-2 min-h-12 px-5 rounded-2xl border-2 border-plat-line-strong bg-plat-raised text-[17px] font-bold hover:bg-plat-menta-tint"
              >
                {action.label}
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>

      <p className="text-[15px] leading-[22px] text-plat-muted max-w-3xl">
        Un objetivo está logrado cuando aciertas en {MASTERY_CORRECT_DAYS} días distintos y el último intento es correcto.
        Lo que marques tú no cambia el estado: sirve para comparar cómo lo ves con lo que sale al practicar.
      </p>
    </section>
  );
};
