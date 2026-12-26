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
  WeekSummary,
  describeReviewWithTime,
} from '../utils/today';
import { shortTaskTitle } from '../utils/homework';
import { ReviewSummary } from '../utils/spacedReview';

interface TodayViewProps {
  studentName: string;
  plan: TodayPlan;
  week: WeekSummary;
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
const OUTLINE_BUTTON =
  'w-full min-h-14 px-6 rounded-2xl border-2 border-plat-line-strong bg-plat-raised text-[17px] font-bold';

export const TodayView: React.FC<TodayViewProps> = ({
  studentName,
  plan,
  week,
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
      <div className="plat flex-1 flex flex-col items-center justify-center gap-5 py-4 text-center">
        <img
          src="/assets/mascota.webp"
          alt=""
          className="w-60 h-60 [@media(max-height:600px)]:w-40 [@media(max-height:600px)]:h-40 rounded-[28px] object-cover"
        />
        <h1 className="font-rounded font-semibold text-[32px] leading-[38px]">
          <span lang="eu">Kaixo</span>
          {studentName && `, ${studentName}`}
        </h1>
        <p className="text-[19px] leading-7 max-w-[320px]">{card.detail}</p>
        <div className="w-full max-w-sm flex flex-col items-center gap-1">
          <button type="button" onClick={() => onAction(card.action)} className={PRIMARY_BUTTON}>
            {card.buttonLabel}
          </button>
          <button type="button" onClick={() => onSelectTutor(otherTutor.id)} className={LINK_BUTTON}>
            Con {tutor.name} · Cambiar a {otherTutor.name}
          </button>
        </div>
      </div>
    );
  }

  const isDone = ['todo-hecho', 'unidad-terminada', 'clases-al-dia'].includes(card.kind);
  const rows = [
    pendingTasks.length > 0 &&
      card.kind !== 'deberes' && {
        title: 'Deberes',
        detail:
          pendingTasks.length === 1
            ? shortTaskTitle(pendingTasks[0])
            : `${shortTaskTitle(pendingTasks[0])} · ${pendingTasks.length - 1} más`,
        onClick: onOpenHomework,
      },
    review.dueCount > 0 &&
      card.kind !== 'repaso' && {
        title: 'Repaso de hoy',
        detail: describeReviewWithTime(review),
        onClick: onStartReview,
      },
    {
      title: 'Unidad 1',
      detail:
        achievedObjectives > 0
          ? `${achievedObjectives} de ${totalObjectives} objetivos logrados`
          : `Tus ${totalObjectives} objetivos`,
      onClick: onOpenProgress,
    },
  ].filter((row) => row !== false);

  return (
    <div className="plat flex flex-col lg:flex-row lg:items-start gap-4 lg:gap-10 pt-4 lg:pt-6 pb-4 short:gap-3 short:pt-3 short:pb-2">
      <section
        aria-label="Qué toca ahora"
        className="bg-plat-raised border-2 border-plat-ink rounded-[28px] p-5 lg:p-8 flex flex-col gap-3 lg:flex-[1.6] min-w-0 short:py-3 short:gap-2"
      >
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
              <p className="text-[15px] leading-5 text-plat-muted">{card.kicker}</p>
              <h2 className="font-rounded font-semibold text-2xl leading-[30px] lg:text-[32px] lg:leading-[38px]">
                {card.title}
              </h2>
              {card.detail && <p className="text-[17px] leading-6">{card.detail}</p>}
            </div>

            {card.kind === 'siguiente' && (
              <>
                <div className="flex lg:hidden items-center justify-between gap-3">
                  <span className="text-[17px]">
                    Con <strong>{tutor.name}</strong>
                  </span>
                  <button type="button" onClick={() => onSelectTutor(otherTutor.id)} className={LINK_BUTTON}>
                    Cambiar a {otherTutor.name}
                  </button>
                </div>
                <div className="hidden lg:flex flex-col gap-2">
                  <span id="elegir-tutor" className="text-[17px] font-bold">
                    ¿Con quién hoy?
                  </span>
                  <div role="group" aria-labelledby="elegir-tutor" className="flex gap-3">
                    {TUTORS.map((option) => {
                      const isSelected = option.id === tutorId;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => onSelectTutor(option.id)}
                          className={`flex-1 min-h-[72px] px-4 py-3 rounded-2xl text-left border-2 ${
                            isSelected ? 'border-plat-ink bg-plat-menta-tint' : 'border-plat-line-strong bg-plat-raised'
                          }`}
                        >
                          <span className="block font-rounded font-semibold text-xl leading-[26px]">
                            {option.name}
                            {isSelected && ' · elegido'}
                          </span>
                          <span className="block text-[15px] leading-5 text-plat-muted">{option.focusEs}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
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
      </section>

      {/* En el móvil, elegir cuánto tiempo hay es lo único que se ve */}
      <div
        className={`${isShortTime && shortOptions.length > 0 ? 'hidden lg:flex' : 'flex'} flex-col gap-4 lg:gap-6 lg:flex-1 min-w-0 short:gap-3`}
      >
        <ul className="border-y border-plat-line divide-y divide-plat-line">
          {rows.map((row) => (
            <li key={row.title}>
              <button
                type="button"
                onClick={row.onClick}
                className="flex items-center justify-between gap-3 w-full min-h-[60px] short:min-h-[52px] py-1 text-left group"
              >
                <span className="flex flex-col min-w-0">
                  <span className="text-[17px] leading-[22px] font-bold group-hover:underline">{row.title}</span>
                  <span className="text-[15px] leading-5 text-plat-muted truncate">{row.detail}</span>
                </span>
                <span aria-hidden="true">→</span>
              </button>
            </li>
          ))}
        </ul>

        <section aria-label="Esta semana" className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-[17px] font-bold">Esta semana</h2>
            <p className="text-[15px] text-plat-muted">
              {week.weekCount} de 7 días · este mes {week.monthCount}
            </p>
          </div>
          <ul className="flex justify-between">
            {week.days.map((day) => (
              <li key={day.nameEs} className="flex flex-col items-center gap-0.5">
                <span
                  aria-hidden="true"
                  className={`w-[22px] h-[22px] lg:w-7 lg:h-7 rounded-full ${
                    day.done
                      ? 'bg-plat-ink'
                      : day.isToday
                        ? 'border-2 border-plat-ink'
                        : 'border-[1.5px] border-dashed border-plat-line-strong'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`text-sm leading-[18px] ${day.isToday ? 'font-bold' : 'text-plat-muted'}`}
                >
                  {day.letter}
                </span>
                <span className="sr-only">
                  {day.nameEs}
                  {day.isToday && ', hoy'}
                  {day.done && ': con clase'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
