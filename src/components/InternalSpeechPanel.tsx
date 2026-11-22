/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Panel de Discurso Interno (Metacognición y Habla Privada):
 * Aparece al inicio de cada micro-sprint para que el estudiante lea en voz alta
 * una secuencia breve de autoinstrucciones antes de comenzar la tarea.
 */

import React, { useState, useEffect } from 'react';
import {
  getInternalSpeechProtocol,
  areAllSpeechStepsRead,
} from '../utils/neuroAdaptive';
import { MessageSquare, CheckCircle2, Circle, ArrowRight, Clock } from 'lucide-react';

interface InternalSpeechPanelProps {
  sprintId: string;
  sprintTitleEs: string;
  sprintTimerText: string;
  onStartSprintTask: () => void;
}

export const InternalSpeechPanel: React.FC<InternalSpeechPanelProps> = ({
  sprintId,
  sprintTitleEs,
  sprintTimerText,
  onStartSprintTask,
}) => {
  const protocol = getInternalSpeechProtocol(sprintId);
  const [readStepIds, setReadStepIds] = useState<string[]>([]);

  useEffect(() => {
    setReadStepIds([]);
  }, [sprintId]);

  const toggleStepRead = (stepId: string) => {
    setReadStepIds((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId]
    );
  };

  const allRead = areAllSpeechStepsRead(protocol, readStepIds);

  return (
    <div
      role="region"
      aria-label="Panel de Discurso Interno"
      className="pt-2.5 space-y-3 border-t border-[#E4DFD5]"
    >
      {/* Cabecera del panel de preparación */}
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#2B6CB0]">
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Panel de Discurso Interno · Habla privada</span>
          </div>
          <div className="text-xs font-bold text-[#1C1B1A]">{sprintTitleEs}</div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className="text-[11px] font-mono font-semibold text-[#66625C] tabular-nums flex items-center gap-1"
            title="El cronómetro espera hasta que termines de leer tu discurso interno"
          >
            <Clock className="w-3 h-3 text-[#2B6CB0]" aria-hidden="true" />
            <span>{sprintTimerText}</span>
          </span>
          <span className="text-[11px] font-mono font-bold text-[#2D5D46] tabular-nums">
            {readStepIds.length}/{protocol.steps.length}
          </span>
        </div>
      </div>

      <p className="text-xs text-[#66625C] leading-relaxed">
        {protocol.introPrompt}
      </p>

      {/* Secuencia de frases de habla privada */}
      <div className="space-y-2">
        {protocol.steps.map((step) => {
          const isRead = readStepIds.includes(step.id);
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => toggleStepRead(step.id)}
              aria-pressed={isRead}
              className={`w-full text-left p-3 rounded-xl border transition-colors flex items-start gap-2.5 ${
                isRead
                  ? 'bg-[#F0FDF4] border-[#86EFAC]'
                  : 'bg-white border-[#C4BCAD] hover:border-[#2B6CB0]'
              }`}
            >
              <span className="mt-0.5 shrink-0">
                {isRead ? (
                  <CheckCircle2 className="w-4 h-4 text-[#2D5D46]" aria-hidden="true" />
                ) : (
                  <Circle className="w-4 h-4 text-[#C4BCAD]" aria-hidden="true" />
                )}
              </span>

              <span className="flex-1 space-y-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[#2B6CB0]">
                    0{step.stepOrder} · {step.mentalCueLabel}
                  </span>
                  <span className="text-[10px] font-medium text-[#66625C]">
                    {isRead ? 'Leído en voz alta' : 'Pulsa tras leerlo'}
                  </span>
                </span>

                <span className="block font-serif text-sm font-bold text-[#1C1B1A] leading-snug">
                  {step.privateSpeechPhrase}
                </span>

                <span className="block text-[11px] text-[#66625C] leading-snug">
                  {step.executivePurpose}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Controles de inicio de tarea */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={onStartSprintTask}
          className="text-[11px] font-medium text-[#66625C] hover:text-[#1C1B1A] underline"
        >
          Omitir lectura previa
        </button>

        <button
          type="button"
          onClick={onStartSprintTask}
          disabled={!allRead}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
            allRead
              ? 'bg-[#2D5D46] hover:bg-[#23503B] text-white shadow-xs'
              : 'bg-[#EFECE4] text-[#66625C] cursor-not-allowed'
          }`}
        >
          <span>
            {allRead
              ? 'Comenzar tarea del sprint'
              : `Lee las ${protocol.steps.length} frases en voz alta (${readStepIds.length}/${protocol.steps.length})`}
          </span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
