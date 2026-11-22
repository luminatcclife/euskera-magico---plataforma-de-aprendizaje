/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { HomeworkTask } from '../utils/classSchedule';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  FileCheck, 
  Send, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface HomeworkTasksViewProps {
  tasks: HomeworkTask[];
  onUpdateTaskStatus: (taskId: string, newStatus: HomeworkTask['status'], submissionText?: string) => void;
  onOpenTaskModal: (task: HomeworkTask) => void;
}

export const HomeworkTasksView: React.FC<HomeworkTasksViewProps> = ({
  tasks,
  onUpdateTaskStatus,
  onOpenTaskModal
}) => {
  const [filter, setFilter] = useState<'all' | 'pendiente' | 'entregada' | 'fuera_de_plazo'>('all');

  const filteredTasks = tasks.filter(t => filter === 'all' || t.status === filter);

  return (
    <div className="space-y-8 pb-16">
      <section className="bg-white border border-[#E4DFD5] rounded-xl p-6 sm:p-8 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#C04A38] uppercase tracking-wider">
              Zereginak & Ebaluazio Jarraitua
            </div>
            <h2 className="font-display text-3xl font-semibold text-[#1C1B1A]">
              Tareas y entregas del curso
            </h2>
            <p className="text-xs sm:text-sm text-[#66625C]">
              Evaluación formativa continua sin penalizaciones: practica, entrega y recibe correcciones claras.
            </p>
          </div>

          {/* Filtro por estado */}
          <div className="flex items-center gap-1.5 p-1 bg-[#EFECE4] rounded-lg text-xs self-start sm:self-auto">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                filter === 'all' ? 'bg-white text-[#1C1B1A] shadow-xs font-semibold' : 'text-[#66625C] hover:text-[#1C1B1A]'
              }`}
            >
              Todas ({tasks.length})
            </button>
            <button
              onClick={() => setFilter('pendiente')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                filter === 'pendiente' ? 'bg-white text-[#C04A38] shadow-xs font-semibold' : 'text-[#66625C] hover:text-[#1C1B1A]'
              }`}
            >
              Pendientes
            </button>
            <button
              onClick={() => setFilter('entregada')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                filter === 'entregada' ? 'bg-white text-[#2B6CB0] shadow-xs font-semibold' : 'text-[#66625C] hover:text-[#1C1B1A]'
              }`}
            >
              Entregadas
            </button>
            <button
              onClick={() => setFilter('fuera_de_plazo')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                filter === 'fuera_de_plazo' ? 'bg-white text-[#66625C] shadow-xs font-semibold' : 'text-[#66625C] hover:text-[#1C1B1A]'
              }`}
            >
              Fuera de plazo
            </button>
          </div>
        </div>
      </section>

      {/* Listado de tareas */}
      <section className="space-y-4">
        {filteredTasks.map((task) => (
          <div
            key={task.id}
            className="bg-white border border-[#E4DFD5] rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs hover:border-[#ADA493] transition-all"
          >
            <div className="space-y-2 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-bold text-[#1C1B1A]">
                  {task.titleEu}
                </span>
                <span className="text-xs text-[#66625C]">· {task.titleEs}</span>
              </div>

              <p className="text-xs text-[#66625C] leading-relaxed max-w-3xl">
                {task.instructions}
              </p>

              <div className="text-[11px] text-[#66625C] flex items-center gap-3 pt-1">
                <span>Epea (Plazo): <strong className="text-[#1C1B1A]">{task.dueDate}</strong></span>
                <span>·</span>
                <span>Área: <strong>{task.areaId === 1 ? 'Fonética' : task.areaId === 2 ? 'Mecánica' : 'Fórmulas'}</strong></span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
              {task.status === 'pendiente' && (
                <div className="text-xs font-medium text-[#C04A38] flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C04A38]" />
                  Pendiente de entrega
                </div>
              )}
              {task.status === 'entregada' && (
                <div className="text-xs font-medium text-[#2B6CB0] flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#2B6CB0]" />
                  Entregada · pendiente de corregir
                </div>
              )}
              {task.status === 'fuera_de_plazo' && (
                <div className="text-xs font-medium text-[#66625C] flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-[#C04A38]" />
                  Fuera de plazo
                </div>
              )}

              <button
                onClick={() => onOpenTaskModal(task)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#2D5D46] hover:bg-[#23503B] text-white transition-colors flex items-center gap-1.5"
              >
                <span>{task.status === 'pendiente' ? 'Realizar entrega' : 'Ver corrección / Detalles'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};
