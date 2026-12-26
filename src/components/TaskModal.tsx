/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { HomeworkTask } from '../utils/classSchedule';
import { X, CheckCircle2, Send, Clock, AlertCircle } from 'lucide-react';

interface TaskModalProps {
  task: HomeworkTask | null;
  onClose: () => void;
  onSubmit: (taskId: string, answerText: string) => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  task,
  onClose,
  onSubmit,
}) => {
  const [answer, setAnswer] = useState('');

  useEffect(() => {
    if (!task) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [task, onClose]);

  if (!task) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.trim()) {
      onSubmit(task.id, answer.trim());
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Entrega de tarea: ${task.titleEs}`}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 no-print"
    >
      <div className="bg-white border border-[#E4DFD5] rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-5 right-5 text-[#66625C] hover:text-[#1C1B1A]"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <div className="text-xs font-semibold text-[#C04A38] uppercase tracking-wide">
            Entrega de tarea · {task.statusLabelEs}
          </div>
          <h3 className="font-display text-2xl font-semibold text-[#1C1B1A]">
            {task.titleEu}
          </h3>
          <p className="text-xs text-[#66625C]">
            {task.titleEs}
          </p>
        </div>

        <div className="p-4 bg-[#FBF9F4] border border-[#E4DFD5] rounded-xl space-y-2 text-xs">
          <strong className="text-[#1C1B1A] block">Argibideak (Instrucciones):</strong>
          <p className="text-[#66625C] leading-relaxed whitespace-pre-line">
            {task.instructions}
          </p>
          <div className="pt-2 text-[11px] text-[#C04A38] font-medium flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            Fecha límite: {task.dueDate}
          </div>
        </div>

        {task.status === 'entregada' ? (
          <div className="p-4 bg-[#EBF4FF] border border-[#93C5FD] rounded-xl text-xs space-y-2 text-[#2B6CB0]">
            <div className="flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Zeregina entregatuta dago (Tarea enviada correctamente)</span>
            </div>
            <p className="text-[#1C1B1A]">
              Tu entrega está registrada y lista para la revisión formativa de la profesora. Puedes seguir practicando en el aula interactiva.
            </p>
            {task.submittedAnswer && (
              <div className="pt-2 border-t border-[#93C5FD] space-y-1">
                <strong className="text-[#1C1B1A] block">Zure erantzuna (Tu respuesta):</strong>
                <p className="text-[#1C1B1A] whitespace-pre-wrap leading-relaxed">{task.submittedAnswer}</p>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-[#1C1B1A] block mb-1">
                Escribe tu solución o respuesta en euskera:
              </label>
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                rows={4}
                required
                placeholder={task.placeholder ?? 'Idatzi hemen zure erantzuna (ej: 1. Mirenek kafesnea edaten du...)'}
                className="w-full p-3 text-xs border border-[#C4BCAD] rounded-xl bg-[#FDFBF7] text-[#1C1B1A] focus:outline-none focus:ring-2 focus:ring-[#2D5D46]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs text-[#66625C] hover:text-[#1C1B1A]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#2D5D46] hover:bg-[#23503B] text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Entregar a la profesora</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
