/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * «Hoy», la pantalla de inicio: dice qué toca ahora y deja empezar con un clic.
 * Una sola acción principal, sin reloj, sin rachas y sin desplazamiento.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  TUTORS,
  TodayAction,
  TodayPlan,
  TutorId,
  describeReviewWithTime,
} from '../utils/today';
import { ClipboardList, LucideIcon, RotateCcw } from 'lucide-react';
import { ALL_OBJECTIVES } from '../utils/courseObjectives';
import { getLesson } from '../utils/lessons';
import { Greeting } from './Greeting';
import { shortTaskTitle } from '../utils/homework';
import { ReviewSummary } from '../utils/spacedReview';

interface TodayViewProps {
  studentName: string;
  plan: TodayPlan;
  review: ReviewSummary;
  achievedObjectives: number;
  totalObjectives: number;
  tutorId: TutorId;
  onSelectTutor: (id: TutorId) => void;
  onAction: (action: TodayAction) => void;
  onOpenHomework: () => void;
  onStartReview: () => void;
  onOpenProgress: () => void;
}

const LINK_BUTTON = 'min-h-11 px-1 text-[15px] underline underline-offset-2';
const PRIMARY_BUTTON =
  'w-full min-h-14 px-6 rounded-2xl bg-plat-menta text-plat-ink text-[17px] font-bold hover:brightness-95 transition-[filter]';
const CARD_BUTTON = 'w-full h-full rounded-[28px] shadow-plat-card text-left hover:brightness-[0.98] transition-[filter]';
const CARD_TITLE = 'font-rounded font-medium text-xl leading-[26px] lg:text-[22px] lg:leading-7';
const OUTLINE_BUTTON =
  'w-full min-h-14 px-6 rounded-2xl border-2 border-plat-line-strong bg-plat-raised text-[17px] font-bold';

export const TodayView: React.FC<TodayViewProps> = ({
  studentName,
  plan,
  review,
  achievedObjectives,
  totalObjectives,
  tutorId,
  onSelectTutor,
  onAction,
  onOpenHomework,
  onStartReview,
  onOpenProgress,
}) => {
  const { card, shortOptions, pendingTasks } = plan;
  // Vale solo para esta visita: no se guarda.
  const [isShortTime, setIsShortTime] = useState(false);
  const shortTimeTitleRef = useRef<HTMLHeadingElement>(null);
  const shortTimeLinkRef = useRef<HTMLButtonElement>(null);
  const hasToggledRef = useRef(false);

  useEffect(() => {
    if (!hasToggledRef.current) return;
    (isShortTime ? shortTimeTitleRef.current : shortTimeLinkRef.current)?.focus();
  }, [isShortTime]);

  const toggleShortTime = (open: boolean) => {
    hasToggledRef.current = true;
    setIsShortTime(open);
  };

  const tutor = TUTORS.find((t) => t.id === tutorId) ?? TUTORS[0];
  const otherTutor = TUTORS.find((t) => t.id !== tutorId) ?? TUTORS[0];

  if (card.kind === 'primer-uso') {
    return (
      <div className="plat flex-1 flex items-center justify-center py-4">
        <div className="w-full max-w-4xl bg-plat-sun-tint rounded-[28px] shadow-plat-card p-6 sm:p-8 lg:p-12 flex flex-col lg:flex-row-reverse items-center gap-5 lg:gap-12 short:p-5 short:gap-3">
          <Kimu eu="Kaixo, ni Kimu naiz!" es="¡Hola, soy Kimu!" className="flex" />
          <div className="w-full max-w-sm lg:max-w-none lg:flex-1 flex flex-col gap-3 text-center lg:text-left">
            <h1 className="font-rounded font-semibold text-[28px] leading-[34px] lg:text-4xl lg:leading-[42px]">
              Tu primera clase{studentName && `, ${studentName}`}
            </h1>
            <p className="text-[17px] leading-[26px] lg:text-[19px] lg:leading-[30px]">{card.detail}</p>
            <button type="button" onClick={() => onAction(card.action)} className={PRIMARY_BUTTON}>
              {card.buttonLabel}
            </button>
            <button
              type="button"
              onClick={() => onSelectTutor(otherTutor.id)}
              className={`${LINK_BUTTON} self-center lg:self-start`}
            >
              Con {tutor.name} · Cambiar a {otherTutor.name}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isDone = ['todo-hecho', 'unidad-terminada', 'clases-al-dia'].includes(card.kind);
  const lesson = card.action.type === 'clase' ? getLesson(card.action.lessonId) : null;
  // Con una clase por delante, el título va en euskera y la traducción debajo.
  const titleEu = card.kind === 'siguiente' && lesson ? lesson.titleEu : null;
  const lessonObjectives = lesson && !isDone ? ALL_OBJECTIVES.filter((o) => lesson.objectiveIds.includes(o.id)) : [];

  const tiles = [
    pendingTasks.length > 0 &&
      card.kind !== 'deberes' && {
        title: 'Deberes',
        detail:
          pendingTasks.length === 1
            ? shortTaskTitle(pendingTasks[0])
            : `${shortTaskTitle(pendingTasks[0])} · ${pendingTasks.length - 1} más`,
        Icon: ClipboardList,
        background: 'bg-plat-ur-tint',
        iconBackground: 'bg-plat-ur',
        onClick: onOpenHomework,
      },
    review.dueCount > 0 &&
      card.kind !== 'repaso' && {
        title: 'Repaso de hoy',
        detail: describeReviewWithTime(review),
        Icon: RotateCcw,
        background: 'bg-plat-menta-tint',
        iconBackground: 'bg-plat-menta-strong',
        onClick: onStartReview,
      },
  ].filter((tile) => tile !== false);

  return (
    <div className="plat flex flex-col gap-6 pt-4 lg:pt-6 pb-4 short:pt-3 short:pb-2">
      <Greeting studentName={studentName} className="hidden xl:block text-[56px] leading-[64px]" />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start gap-4 lg:gap-6 short:gap-3">
        <section
          aria-label="Qué toca ahora"
          className="bg-plat-sun-tint rounded-[28px] shadow-plat-card p-5 lg:p-8 xl:px-12 flex items-center gap-8 min-w-0 short:py-3"
        >
          <div className="flex-1 min-w-0 flex flex-col gap-3 lg:gap-4 short:gap-2">
          {isShortTime && shortOptions.length > 0 ? (
            <>
              <div className="flex flex-col gap-1">
                <p className="text-[15px] leading-5 text-plat-muted">Elige uno y empiezas</p>
                <h2
                  ref={shortTimeTitleRef}
                  tabIndex={-1}
                  className="font-rounded font-semibold text-2xl lg:text-[32px] lg:leading-[38px] outline-none!"
                >
                  ¿Cuánto tiempo tienes?
                </h2>
              </div>
              <div className="flex flex-col gap-3">
                {shortOptions.map((option) => (
                  <button
                    key={option.minutes}
                    type="button"
                    onClick={() => onAction(option.action)}
                    className="flex items-center gap-4 min-h-[72px] px-4 py-3 rounded-2xl border-2 border-plat-line-strong bg-plat-raised hover:bg-plat-menta-tint text-left"
                  >
                    <span className="font-rounded font-semibold text-xl whitespace-nowrap w-16 shrink-0">
                      {option.minutes} min
                    </span>
                    <span className="text-[17px] leading-6">{option.label}</span>
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => toggleShortTime(false)} className={`${LINK_BUTTON} self-center`}>
                Volver a la clase completa
              </button>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-1">
                <p className="text-[15px] leading-5 text-plat-ink">{card.kicker}</p>
                <h2
                  lang={titleEu ? 'eu' : undefined}
                  className="font-rounded font-semibold text-[28px] leading-[34px] lg:text-[40px] lg:leading-[46px]"
                >
                  {titleEu ?? card.title}
                </h2>
                {titleEu && <p className="text-[17px] leading-6 italic text-plat-muted">{card.title}</p>}
                {card.detail && <p className="text-[17px] leading-6">{card.detail}</p>}
              </div>

              {card.kind === 'siguiente' && (
                <div className="flex flex-wrap items-center gap-x-4">
                  <span className="text-[17px]">
                    Con <strong>{tutor.name}</strong>
                  </span>
                  <button type="button" onClick={() => onSelectTutor(otherTutor.id)} className={LINK_BUTTON}>
                    Cambiar a {otherTutor.name}
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => onAction(card.action)}
                  className={isDone ? OUTLINE_BUTTON : PRIMARY_BUTTON}
                >
                  {card.buttonLabel}
                </button>
                {shortOptions.length > 0 && (
                  <button
                    ref={shortTimeLinkRef}
                    type="button"
                    onClick={() => toggleShortTime(true)}
                    className={`${LINK_BUTTON} self-center`}
                  >
                    Tengo poco tiempo
                  </button>
                )}
              </div>
            </>
          )}
          </div>
          <Kimu
            eu={isDone ? 'Ondo!' : 'Kaixo, ni Kimu naiz!'}
            es={isDone ? '¡Bien!' : '¡Hola, soy Kimu!'}
            className="hidden lg:flex"
          />
        </section>

        {/* En el móvil, elegir cuánto tiempo hay es lo único que se ve */}
        <div
          className={`${isShortTime && shortOptions.length > 0 ? 'hidden lg:flex' : 'flex'} flex-col gap-4 lg:row-span-2 min-w-0 short:gap-3`}
        >
          <button
            type="button"
            onClick={onOpenProgress}
            className={`${CARD_BUTTON} flex flex-col gap-2 bg-plat-raised p-4 lg:p-6 short:py-3 short:gap-1`}
          >
            <span className={CARD_TITLE}>{lessonObjectives.length > 0 ? 'Objetivo de hoy' : 'Tus objetivos'}</span>
            {lessonObjectives.map((objective) => (
              <span key={objective.id} className="text-[17px] leading-6">
                {objective.canDoEs}
              </span>
            ))}
            {achievedObjectives > 0 && (
              <span aria-hidden="true" className="h-3 mt-1 rounded-full bg-plat-sunken overflow-hidden short:hidden">
                <span
                  className="block h-full rounded-full bg-plat-menta"
                  style={{ width: `${(achievedObjectives / totalObjectives) * 100}%` }}
                />
              </span>
            )}
            <span className="flex justify-between gap-3 text-[15px] leading-5 text-plat-muted">
              {achievedObjectives > 0
                ? `${achievedObjectives} de ${totalObjectives} objetivos · Ver las clases`
                : 'Ver las clases y objetivos'}
              <span aria-hidden="true">→</span>
            </span>
          </button>
        </div>

        {tiles.length > 0 && (
          <ul
            className={`${isShortTime && shortOptions.length > 0 ? 'hidden lg:flex' : 'flex'} flex-col short:flex-row sm:flex-row gap-3 lg:gap-6 min-w-0`}
          >
            {tiles.map(({ title, detail, Icon, background, iconBackground, onClick }) => (
              <li key={title} className="flex-1 min-w-0">
                <button
                  type="button"
                  onClick={onClick}
                  className={`${CARD_BUTTON} flex items-center gap-4 ${background} px-4 py-3 lg:p-6 short:py-2`}
                >
                  <TileIcon Icon={Icon} background={iconBackground} />
                  <span className="flex flex-col min-w-0">
                    <span className={CARD_TITLE}>{title}</span>
                    <span className="text-[15px] leading-5 text-plat-muted">{detail}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

const TileIcon: React.FC<{ Icon: LucideIcon; background: string }> = ({ Icon, background }) => (
  <span
    aria-hidden="true"
    className={`w-11 h-11 lg:w-14 lg:h-14 shrink-0 rounded-full flex short:max-sm:hidden items-center justify-center text-plat-raised ${background}`}
  >
    <Icon size={26} strokeWidth={2} />
  </span>
);

/** La mascota saluda y anima; nunca explica reglas ni aparece en un error. */
const Kimu: React.FC<{ eu: string; es: string; className: string }> = ({ eu, es, className }) => (
  <div className={`flex-col items-center gap-4 shrink-0 short:gap-2 ${className}`}>
    <p className="bg-plat-menta-tint rounded-[28px] shadow-plat-float px-6 py-3 text-center short:py-1.5">
      <span lang="eu" className="block font-rounded font-medium text-[22px] leading-7">
        {eu}
      </span>
      <span className="block text-[17px] leading-6 italic text-plat-muted">{es}</span>
    </p>
    <img
      src="/assets/mascota.webp"
      alt="Kimu, un peluche verde menta con txapela roja"
      className="w-60 h-60 short:w-[120px] short:h-[120px] rounded-full object-cover"
    />
  </div>
);
