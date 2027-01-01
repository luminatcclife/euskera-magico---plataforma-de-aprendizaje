/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Entrada del aula virtual: la clase que toca, con quién, y la lista para elegir otra. Aquí no hay nada más.
 */

import React, { useState } from 'react';
import { getLesson } from '../utils/lessons';
import { LessonId } from '../utils/lessons/types';
import { TUTORS, TodayCard, TutorId } from '../utils/today';
import { Kimu } from './Kimu';
import { LessonsPanel } from './LessonsPanel';
import { LINK_BUTTON, PRIMARY_BUTTON } from './platStyles';

interface ClassroomEntryViewProps {
  card: TodayCard | null;
  tutorId: TutorId;
  onSelectTutor: (id: TutorId) => void;
  completedLessons: LessonId[];
  lessonsInProgress: LessonId[];
  onOpenLesson: (id: LessonId) => void;
}

export const ClassroomEntryView: React.FC<ClassroomEntryViewProps> = ({
  card,
  tutorId,
  onSelectTutor,
  completedLessons,
  lessonsInProgress,
  onOpenLesson,
}) => {
  const [isListOpen, setIsListOpen] = useState(false);
  const lesson = card?.action.type === 'clase' ? getLesson(card.action.lessonId) : null;
  const tutor = TUTORS.find((t) => t.id === tutorId) ?? TUTORS[0];
  const otherTutor = TUTORS.find((t) => t.id !== tutorId) ?? TUTORS[0];
  const list = (
    <LessonsPanel completedLessons={completedLessons} lessonsInProgress={lessonsInProgress} onOpenLesson={onOpenLesson} />
  );

  if (!card || !lesson) {
    return (
      <div className="plat w-full max-w-2xl mx-auto space-y-6 py-8">
        <div className="space-y-1">
          <h1 className="font-rounded font-semibold text-4xl">Aula virtual</h1>
          <p className="text-[17px] leading-[26px]">Las clases siguientes se están escribiendo. Mientras, puedes abrir cualquiera de estas.</p>
        </div>
        {list}
      </div>
    );
  }

  return (
    <div className="plat flex-1 flex flex-col items-center justify-center gap-5 py-6 short:py-3 short:gap-3 text-center">
      <Kimu className="w-60 h-60 short:w-32 short:h-32 rounded-[28px]" />
      <div>
        <p className="text-[15px] leading-5">{card.kicker}</p>
        <h1 lang="eu" className="mt-1 font-rounded font-semibold text-4xl leading-[42px]">
          {lesson.titleEu}
        </h1>
        <p className="text-[17px] leading-6 italic text-plat-muted">{lesson.titleEs}</p>
        {card.detail && <p className="mt-2 max-w-sm text-[17px] leading-6">{card.detail}</p>}
      </div>
      <div className="w-full max-w-sm flex flex-col gap-1">
        <button type="button" onClick={() => onOpenLesson(lesson.id)} className={`${PRIMARY_BUTTON} w-full`}>
          {card.buttonLabel}
        </button>
        <button type="button" onClick={() => onSelectTutor(otherTutor.id)} className={`${LINK_BUTTON} self-center`}>
          Con {tutor.name} · Cambiar a {otherTutor.name}
        </button>
        <button
          type="button"
          aria-expanded={isListOpen}
          onClick={() => setIsListOpen((open) => !open)}
          className={`${LINK_BUTTON} self-center`}
        >
          Elegir otra clase
        </button>
      </div>
      {isListOpen && <div className="w-full max-w-2xl">{list}</div>}
    </div>
  );
};
