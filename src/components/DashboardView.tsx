/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Dashboard, la pantalla de entrada: por dónde vas, qué toca y el acceso a cada área. La clase se da en el
 * aula virtual; estudiar, repasar y consultar se hace desde aquí. Una sola acción principal, sin reloj ni rachas.
 */

import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, ClipboardList, Lightbulb, LucideIcon, Mic, NotebookText, Puzzle } from 'lucide-react';
import { ActiveTab } from '../types';
import { UnitProgress } from '../utils/courseObjectives';
import { getLesson } from '../utils/lessons';
import { ReviewSummary } from '../utils/spacedReview';
import { TodayAction, TodayPlan, describeReview } from '../utils/today';
import { Greeting } from './Greeting';
import { Kimu } from './Kimu';
import { LINK_BUTTON, OUTLINE_BUTTON, PRIMARY_BUTTON } from './platStyles';

interface DashboardViewProps {
  studentName: string;
  plan: TodayPlan;
  review: ReviewSummary;
  unitProgress: UnitProgress;
  hasCompletedLessons: boolean;
  savedWords: number;
  onAction: (action: TodayAction) => void;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenHomework: () => void;
}

interface AreaTile {
  title: string;
  detail: string;
  /** Si el detalle no cabe en una línea del móvil. */
  shortDetail?: string;
  Icon: LucideIcon;
  background: string;
  iconColors: string;
  /** Todavía sin contenido: se ve distinta y su pantalla lo dice. */
  isPending?: boolean;
  onClick: () => void;
}

const SHOWN_ACHIEVEMENTS = 2;

/** «Puedo saludar y despedirme…» → «Saludar y despedirme…», para leerse detrás de «Ya puedo». */
const withoutPuedo = (canDoEs: string) => {
  const text = canDoEs.replace(/^Puedo /, '').replace(/\.$/, '');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  studentName,
  plan,
  review,
  unitProgress,
  hasCompletedLessons,
  savedWords,
  onAction,
  onSelectTab,
  onOpenHomework,
}) => {
  const { card, pendingTasks } = plan;
  const isFirstUse = card.kind === 'primer-uso';

  const areas: AreaTile[] = [
    {
      title: 'Estudiar',
      ...(review.dueCount > 0
        ? { detail: `Repaso de hoy: ${describeReview(review)}`, shortDetail: `${review.dueCount} por repasar` }
        : { detail: hasCompletedLessons ? 'La teoría de tus clases' : 'Tras tu primera clase', shortDetail: hasCompletedLessons ? 'Tus clases' : undefined }),
      Icon: BookOpen,
      background: 'bg-plat-menta-tint',
      iconColors: 'bg-plat-menta-strong text-plat-raised',
      onClick: () => onSelectTab('estudiar'),
    },
    {
      title: 'Deberes',
      detail:
        pendingTasks.length > 0 ? `${pendingTasks.length} por hacer` : hasCompletedLessons ? 'Todo hecho' : 'Tras tu primera clase',
      Icon: ClipboardList,
      background: 'bg-plat-ur-tint',
      iconColors: 'bg-plat-ur text-plat-raised',
      onClick: onOpenHomework,
    },
    {
      title: 'Vocabulario',
      detail: savedWords > 0 ? 'Tus palabras' : 'Aún sin palabras',
      shortDetail: savedWords > 0 ? undefined : 'Sin palabras',
      Icon: NotebookText,
      background: 'bg-plat-sun-tint',
      iconColors: 'bg-plat-sun text-plat-ink',
      onClick: () => onSelectTab('cuaderno'),
    },
    {
      title: 'Reglas',
      detail: 'Consulta una regla',
      shortDetail: 'Consultar',
      Icon: Puzzle,
      background: 'bg-plat-sunken',
      iconColors: 'bg-plat-madera text-plat-raised',
      onClick: () => onSelectTab('gramatica'),
    },
    {
      title: 'Fonética',
      detail: 'En preparación',
      Icon: Mic,
      background: '',
      iconColors: 'border-2 border-plat-txapela bg-plat-raised text-plat-txapela',
      isPending: true,
      onClick: () => onSelectTab('fonetica'),
    },
    {
      title: 'Trucos',
      detail: 'En preparación',
      Icon: Lightbulb,
      background: '',
      iconColors: 'border-2 border-plat-ink bg-plat-raised text-plat-ink',
      isPending: true,
      onClick: () => onSelectTab('trucos'),
    },
  ];

  return (
    <div className="plat w-full max-w-6xl mx-auto flex flex-col gap-4 lg:gap-6 py-4 lg:py-6 short:py-2 short:gap-2">
      {isFirstUse ? (
        <section
          aria-label="Empezar"
          className="bg-plat-sun-tint rounded-[28px] shadow-plat-card p-4 lg:p-10 flex flex-col lg:flex-row items-center gap-3 lg:gap-10 text-center lg:text-left"
        >
          <Kimu className="w-36 h-36 lg:w-60 lg:h-60 short:w-24 short:h-24 rounded-full" />
          <div className="w-full lg:flex-1 flex flex-col gap-3">
            <h1 className="font-rounded font-semibold text-4xl lg:text-[56px] lg:leading-[64px]" lang="eu">
              Kaixo{studentName && `, ${studentName}`}!
            </h1>
            <p className="text-[17px] leading-[26px] lg:text-[19px] lg:leading-[30px]">
              Aquí verás por dónde vas. Empieza por el aula: es tu primera clase.
            </p>
            <ClassroomButton isMain onClick={() => onSelectTab('aula')} className="w-full lg:max-w-sm" />
          </div>
        </section>
      ) : (
        <section
          aria-label="Por dónde vas"
          className="bg-plat-sun-tint rounded-[28px] shadow-plat-card p-4 lg:p-8 short:p-3 grid lg:grid-cols-[240px_minmax(0,1fr)_340px] lg:items-center gap-3 lg:gap-x-10 short:gap-2"
        >
          <Kimu className="hidden lg:block w-60 h-60 rounded-full" />
          <div className="min-w-0 flex flex-col gap-2 lg:gap-4 short:gap-1">
            <div className="flex items-center gap-3.5">
              <Kimu className="lg:hidden w-[68px] h-[68px] short:w-12 short:h-12 rounded-full" />
              <Greeting
                studentName={studentName}
                className="min-w-0 text-[28px] leading-8 short:text-2xl lg:text-[48px] lg:leading-[56px] xl:text-[56px] xl:leading-[64px]"
              />
            </div>
            <ProgressSummary unitProgress={unitProgress} plan={plan} onOpenProgress={() => onSelectTab('progreso')} />
          </div>
          <NextStep plan={plan} onAction={onAction} onOpenClassroom={() => onSelectTab('aula')} />
        </section>
      )}

      <nav aria-label="Áreas">
        <ul className="grid grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-5 short:gap-2">
          {areas.map((area) => (
            <li key={area.title} className="min-w-0">
              <AreaButton {...area} />
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

const ClassroomButton: React.FC<{ isMain: boolean; onClick: () => void; className?: string }> = ({
  isMain,
  onClick,
  className = 'w-full',
}) => (
  <button type="button" onClick={onClick} className={`${isMain ? PRIMARY_BUTTON : OUTLINE_BUTTON} ${className}`}>
    Aula virtual
    <ArrowRight size={22} aria-hidden="true" />
  </button>
);

/** Lo que ya se consigue y cuánto queda; antes del primer logro, el objetivo de la clase que toca. */
const ProgressSummary: React.FC<{ unitProgress: UnitProgress; plan: TodayPlan; onOpenProgress: () => void }> = ({
  unitProgress,
  plan,
  onOpenProgress,
}) => {
  const { objectives, achievedCount } = unitProgress;
  const classroomAction = plan.classroom?.action;
  const currentIds = classroomAction?.type === 'clase' ? getLesson(classroomAction.lessonId).objectiveIds : [];
  const achieved = objectives.filter((p) => p.status === 'logrado').slice(-SHOWN_ACHIEVEMENTS);
  const shown = achieved.length > 0 ? achieved : objectives.filter((p) => currentIds.includes(p.objective.id));

  return (
    <div className="flex flex-col gap-2 short:gap-1">
      {shown.length > 0 && (
        <>
          <h2 className="text-[17px] leading-6 font-bold">{achieved.length > 0 ? 'Ya puedo' : 'Mi próximo objetivo'}</h2>
          <ul className="flex flex-col gap-1 lg:gap-2">
            {shown.map(({ objective }, index) => (
              <li
                key={objective.id}
                // En el móvil solo cabe el último
                className={`${index < shown.length - 1 ? 'hidden lg:flex' : 'flex'} gap-2.5 text-base leading-[22px] lg:text-[17px] lg:leading-6`}
              >
                {achieved.length > 0 && (
                  <Check size={22} className="shrink-0 text-plat-menta-strong" aria-hidden="true" />
                )}
                <span>{withoutPuedo(objective.canDoEs)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <div aria-hidden="true" className="h-3 short:h-2 rounded-full bg-plat-raised overflow-hidden">
        <div
          className="h-full rounded-full bg-plat-menta-strong"
          style={{ width: `${(achievedCount / objectives.length) * 100}%` }}
        />
      </div>
      <p className="text-[15px] leading-5">
        {achievedCount} de {objectives.length} objetivos ·{' '}
        <button type="button" onClick={onOpenProgress} className="py-3 -my-3 underline underline-offset-2">
          Ver mi progreso
        </button>
      </p>
    </div>
  );
};

/** Lo que toca ahora. El aula está siempre a mano; si hoy ya hubo clase, lo principal es lo que queda fuera de ella. */
const NextStep: React.FC<{
  plan: TodayPlan;
  onAction: (action: TodayAction) => void;
  onOpenClassroom: () => void;
}> = ({ plan: { card, shortOptions }, onAction, onOpenClassroom }) => {
  // Vale solo para esta visita: no se guarda.
  const [isShortTime, setIsShortTime] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const linkRef = useRef<HTMLButtonElement>(null);
  const hasToggledRef = useRef(false);

  useEffect(() => {
    if (!hasToggledRef.current) return;
    (isShortTime ? titleRef.current : linkRef.current)?.focus();
  }, [isShortTime]);

  const toggleShortTime = (open: boolean) => {
    hasToggledRef.current = true;
    setIsShortTime(open);
  };

  const panel = 'min-w-0 bg-plat-raised rounded-3xl p-4 lg:p-7 short:p-3 flex flex-col';
  const title = 'font-rounded font-semibold text-[26px] leading-8 lg:text-[28px] lg:leading-[34px] short:text-[22px] short:leading-7';

  if (isShortTime && shortOptions.length > 0) {
    return (
      <div className={`${panel} gap-3 short:gap-2`}>
        <h2 ref={titleRef} tabIndex={-1} className={`${title} outline-none!`}>
          ¿Cuánto tiempo tienes?
        </h2>
        {shortOptions.map((option) => (
          <button
            key={option.minutes}
            type="button"
            onClick={() => onAction(option.action)}
            className="flex items-center gap-3 min-h-14 short:min-h-12 px-4 py-2 rounded-2xl border-2 border-plat-line-strong hover:bg-plat-menta-tint text-left"
          >
            <span className="font-rounded font-semibold text-lg whitespace-nowrap w-14 shrink-0">{option.minutes} min</span>
            <span className="text-base leading-[22px]">{option.label}</span>
          </button>
        ))}
        <button type="button" onClick={() => toggleShortTime(false)} className={`${LINK_BUTTON} self-center`}>
          Volver a la clase completa
        </button>
      </div>
    );
  }

  const isClass = card.kind === 'a-medias' || card.kind === 'siguiente';
  const hasOwnAction = card.action.type !== 'clase' && card.action.type !== 'progreso';
  // Con una clase por delante, el título va en euskera y la traducción debajo.
  const titleEu = card.kind === 'siguiente' && card.action.type === 'clase' ? getLesson(card.action.lessonId).titleEu : null;

  return (
    <div className={panel}>
      <p className="text-[15px] leading-5">{card.kicker}</p>
      <h2 lang={titleEu ? 'eu' : undefined} className={`${title} mt-1`}>
        {titleEu ?? card.title}
      </h2>
      {titleEu && <p className="text-[17px] leading-6 italic text-plat-muted">{card.title}</p>}
      {card.detail && <p className="text-base leading-[22px]">{card.detail}</p>}
      <div className="flex flex-col gap-2 mt-3 short:mt-2">
        {hasOwnAction && (
          <button type="button" onClick={() => onAction(card.action)} className={`${PRIMARY_BUTTON} w-full`}>
            {card.buttonLabel}
          </button>
        )}
        <ClassroomButton isMain={isClass} onClick={onOpenClassroom} />
      </div>
      {shortOptions.length > 0 && (
        <button
          ref={linkRef}
          type="button"
          onClick={() => toggleShortTime(true)}
          className={`${LINK_BUTTON} self-center -mb-2 lg:mb-0`}
        >
          Tengo poco tiempo
        </button>
      )}
    </div>
  );
};

const AreaButton: React.FC<AreaTile> = ({
  title,
  detail,
  shortDetail,
  Icon,
  background,
  iconColors,
  isPending = false,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full h-full min-h-[68px] lg:min-h-[96px] short:min-h-14 px-3 py-2.5 lg:px-6 lg:py-4 short:py-1 flex items-center gap-2.5 lg:gap-4 rounded-[20px] lg:rounded-[28px] text-left hover:brightness-[0.98] transition-[filter] ${
      isPending ? 'border-2 border-dashed border-plat-line-strong' : `shadow-plat-card ${background}`
    }`}
  >
    <span
      aria-hidden="true"
      className={`w-10 h-10 lg:w-14 lg:h-14 short:w-9 short:h-9 shrink-0 rounded-full flex items-center justify-center ${iconColors}`}
    >
      <Icon className="w-[22px] h-[22px] lg:w-7 lg:h-7" />
    </span>
    <span className="min-w-0 flex flex-col">
      <span className="font-rounded font-medium text-[19px] leading-[22px] lg:text-2xl lg:leading-[30px]">{title}</span>
      <span className="text-[15px] leading-[18px] lg:leading-5 text-plat-muted">
        {shortDetail ? (
          <>
            <span className="lg:hidden">{shortDetail}</span>
            <span className="hidden lg:inline">{detail}</span>
          </>
        ) : (
          detail
        )}
      </span>
    </span>
  </button>
);
