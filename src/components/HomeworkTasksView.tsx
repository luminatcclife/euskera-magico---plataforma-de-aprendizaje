/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Deberes: una lista desplegable. Cada tarea se hace, se entrega y se ve corregida en el mismo sitio.
 * Sin rojo ni «fuera de plazo»: lo no entregado se dice con su fecha, y el alumno decide qué hacer.
 */

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  DONE_ANSWER,
  HomeworkField,
  HomeworkTask,
  countAnswered,
  describeLesson,
  describeStatus,
  getFields,
  getMinutes,
  isPastDue,
  sortHomework,
} from '../utils/homework';
import { HomeworkReviewPanel } from './HomeworkReviewPanel';

interface HomeworkTasksViewProps {
  tasks: HomeworkTask[];
  tutorName: string;
  openTaskId: string | null;
  onOpenTask: (taskId: string | null) => void;
  onAnswer: (taskId: string, fieldId: string, value: string) => void;
  onSubmit: (taskId: string) => void;
  onMoveDate: (taskId: string) => void;
  onArchive: (taskId: string) => void;
  onResume: (taskId: string) => void;
}

const PRIMARY =
  'min-h-14 px-6 rounded-2xl bg-plat-menta text-plat-ink text-[17px] font-bold hover:brightness-95 transition-[filter] disabled:bg-plat-line disabled:text-plat-muted disabled:hover:brightness-100';
const SECONDARY = 'min-h-11 px-4 rounded-2xl border-[1.5px] border-plat-line-strong bg-plat-raised text-[15px] font-bold';
const LINK = 'min-h-11 px-1 text-[15px] underline underline-offset-2';

const AnswerField: React.FC<{
  taskId: string;
  field: HomeworkField;
  value: string;
  onChange: (value: string) => void;
}> = ({ taskId, field, value, onChange }) => {
  if (field.kind === 'hecho') {
    return (
      <label className="flex items-center gap-3 min-h-11 text-[17px]">
        <input
          type="checkbox"
          checked={value === DONE_ANSWER}
          onChange={(e) => onChange(e.target.checked ? DONE_ANSWER : '')}
          className="w-6 h-6 accent-plat-menta-strong"
        />
        {field.promptEs}
      </label>
    );
  }
  const inputId = `${taskId}-${field.id}`;
  return (
    <div className="space-y-1">
      <label htmlFor={inputId} className="block text-[17px] leading-6">
        {field.id} · {field.promptEs}
      </label>
      <input
        id={inputId}
        type="text"
        lang="eu"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="En euskera"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        className="w-full min-h-[52px] px-4 rounded-lg border-[1.5px] border-plat-line-strong bg-plat-raised text-[17px]"
      />
    </div>
  );
};

type TaskFormProps = Omit<HomeworkTasksViewProps, 'tasks' | 'openTaskId' | 'onOpenTask' | 'onResume'> & {
  task: HomeworkTask;
};

const TaskForm: React.FC<TaskFormProps> = ({ task, tutorName, onAnswer, onSubmit, onMoveDate, onArchive }) => {
  // En el móvil se ve un paso cada vez; en pantallas anchas, todos.
  const [step, setStep] = useState(0);
  const total = getFields(task).length;
  const answered = countAnswered(task);
  const missing = total - answered;
  const hasSteps = task.steps.length > 1;
  const isLastStep = step === task.steps.length - 1;
  const late = isPastDue(task, new Date());

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (answered > 0) onSubmit(task.id);
      }}
      className="space-y-5"
    >
      {late && (
        <p className="text-[17px] leading-[26px]">
          Sin entregar, no se puede corregir y esos fallos no se repasan. Tú decides: hacerlos ahora, mover la fecha o
          dejarlos.
        </p>
      )}

      {task.steps.map((s, index) => (
        <section
          key={s.titleEs}
          aria-label={s.titleEs}
          className={`space-y-3 ${index === step ? '' : 'hidden lg:block'} ${index > 0 ? 'lg:pt-5 lg:border-t lg:border-plat-line' : ''}`}
        >
          <h3 className="font-rounded font-semibold text-[22px] leading-7">
            {hasSteps && `Paso ${index + 1} de ${task.steps.length} · `}
            {s.titleEs}{' '}
            <span className="font-legible text-[15px] font-normal text-plat-muted whitespace-nowrap">unos {s.minutes} min</span>
          </h3>
          <p className="text-[17px] leading-[26px]">{s.introEs}</p>
          {s.fields.map((field) => (
            <AnswerField
              key={field.id}
              taskId={task.id}
              field={field}
              value={task.answers[field.id] ?? ''}
              onChange={(value) => onAnswer(task.id, field.id, value)}
            />
          ))}
        </section>
      ))}

      {hasSteps && (
        <div className="flex justify-between gap-3 lg:hidden">
          <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)} className={`${SECONDARY} disabled:invisible`}>
            Anterior
          </button>
          {!isLastStep && (
            <button type="button" onClick={() => setStep(step + 1)} className={SECONDARY}>
              Siguiente paso
            </button>
          )}
        </div>
      )}

      <div className="pt-4 border-t border-plat-line space-y-3">
        <p className="text-[15px] leading-[22px] text-plat-muted" role="status">
          {answered === 0
            ? 'Se guarda sola mientras escribes: puedes dejarla a medias y volver.'
            : missing === 0
              ? 'Guardado. Está todo listo para entregar.'
              : `Guardado. ${missing === 1 ? 'Falta 1' : `Faltan ${missing}`}: puedes seguir otro día o entregar solo lo que tienes.`}
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="submit" disabled={answered === 0} className={`${PRIMARY} w-full sm:w-auto`}>
            Entregar a {tutorName}
          </button>
          <button type="button" onClick={() => onMoveDate(task.id)} className={LINK}>
            Mover una semana
          </button>
          <button type="button" onClick={() => onArchive(task.id)} className={LINK}>
            Dejarlo
          </button>
        </div>
      </div>
    </form>
  );
};

export const HomeworkTasksView: React.FC<HomeworkTasksViewProps> = (props) => {
  const { tasks, tutorName, openTaskId, onOpenTask, onResume } = props;
  const today = new Date();

  return (
    <div className="plat max-w-3xl pb-16 space-y-6">
      <div className="space-y-1">
        <h2 className="font-rounded font-semibold text-[28px] leading-9 lg:text-[34px] lg:leading-10">Deberes</h2>
        <p className="text-[17px] leading-[26px] text-plat-muted">
          {tasks.length === 0
            ? 'Todavía no hay ninguno. Aparecen aquí al terminar cada clase.'
            : 'Hazlos cuando quieras: la fecha solo orienta. Al empezar la clase siguiente los comentamos.'}
        </p>
      </div>

      <ul className="space-y-3">
        {sortHomework(tasks).map((task) => {
          const isOpen = task.id === openTaskId;
          const panelId = `deberes-${task.id}`;
          return (
            <li key={task.id} className="bg-plat-raised border-[1.5px] border-plat-line rounded-[20px]">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => onOpenTask(isOpen ? null : task.id)}
                className="w-full min-h-[76px] px-4 sm:px-6 py-4 flex items-center justify-between gap-3 text-left rounded-[20px]"
              >
                <span className="min-w-0 space-y-1">
                  <span className="block font-rounded font-semibold text-xl leading-[26px]">{task.titleEs}</span>
                  <span className="block text-[15px] leading-[22px] text-plat-muted">
                    {describeLesson(task.lessonId)} · unos {getMinutes(task)} min
                  </span>
                  <span className="inline-block px-3 py-0.5 rounded-full border-[1.5px] border-plat-line-strong text-[15px] font-bold">
                    {describeStatus(task, today)}
                    {task.status === 'pendiente' && countAnswered(task) > 0 && ' · a medias'}
                  </span>
                </span>
                <ChevronDown className={`w-6 h-6 shrink-0 ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>

              {isOpen && (
                <div id={panelId} className="px-4 sm:px-6 pb-6 pt-4 border-t border-plat-line">
                  {task.status === 'pendiente' && <TaskForm {...props} task={task} />}
                  {task.status === 'entregada' && (
                    <div className="space-y-4">
                      {!task.discussedOn && (
                        <p role="status" className="p-4 bg-plat-menta-tint rounded-2xl text-[17px] leading-[26px]">
                          Entregado. {tutorName} lo comentará contigo al empezar la próxima clase. Si tienes curiosidad,
                          aquí está ya lo que ha visto.
                        </p>
                      )}
                      <HomeworkReviewPanel task={task} allTasks={tasks} />
                    </div>
                  )}
                  {task.status === 'archivada' && (
                    <div className="space-y-3">
                      <p className="text-[17px] leading-[26px]">La dejaste sin entregar. Lo que escribiste sigue guardado.</p>
                      <button type="button" onClick={() => onResume(task.id)} className={SECONDARY}>
                        Retomarla
                      </button>
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};
