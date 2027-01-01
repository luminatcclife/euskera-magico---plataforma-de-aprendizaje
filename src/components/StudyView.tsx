/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Estudiar: la teoría y las palabras de cada clase terminada, sin entrar en el aula, y el repaso de hoy.
 * Sale de `lesson.theory` y `lesson.vocabulary`, así que dice lo mismo que la clase y su hoja.
 */

import React, { useState } from 'react';
import { CLASS_LESSONS, getNextLesson } from '../utils/lessons';
import { ClassLesson, LessonId, TheoryArea } from '../utils/lessons/types';
import { ReviewSummary } from '../utils/spacedReview';
import { describeReviewWithTime } from '../utils/today';
import { BiokLegend, BiokText } from './BiokText';
import { Disclosure, SpeakButton } from './ClassroomShared';
import { SourceList } from './LessonTheory';
import { LINK_BUTTON, PRIMARY_BUTTON } from './platStyles';

interface StudyViewProps {
  completedLessons: LessonId[];
  selectedLessonId: LessonId | null;
  onSelectLesson: (id: LessonId) => void;
  review: ReviewSummary;
  onStartReview: () => void;
  onOpenSheet: (id: LessonId) => void;
  onRepeatLesson: (id: LessonId) => void;
  onOpenClassroom: () => void;
}

type StudySection = TheoryArea | 'Palabras';

const SECTION_LABELS: Record<StudySection, string> = {
  Gramática: 'Gramática',
  Sintaxis: 'Sintaxis',
  'Escritura y pronunciación': 'Pronunciación',
  Uso: 'Uso',
  Palabras: 'Palabras',
};

const SPEAK = 'w-11 h-11 rounded-full! bg-plat-menta-tint text-plat-menta-strong!';

export const StudyView: React.FC<StudyViewProps> = ({
  completedLessons,
  selectedLessonId,
  onSelectLesson,
  review,
  onStartReview,
  onOpenSheet,
  onRepeatLesson,
  onOpenClassroom,
}) => {
  const lessons = CLASS_LESSONS.filter((lesson) => completedLessons.includes(lesson.id));
  const shownLesson = lessons.find((lesson) => lesson.id === selectedLessonId) ?? lessons[lessons.length - 1];
  const nextLesson = getNextLesson(completedLessons);
  // En el móvil, la clase elegida ocupa la pantalla.
  const listOnly = selectedLessonId === null ? '' : 'hidden lg:block';

  return (
    <div className="plat w-full max-w-6xl mx-auto space-y-4 lg:space-y-6 pb-16">
      <div className={listOnly}>
        <h1 className="font-rounded font-semibold text-4xl">Estudiar</h1>
        <p className="text-[17px] leading-[26px] lg:text-[19px] lg:leading-[30px]">
          La teoría de las clases que ya has hecho, sin entrar en el aula.
        </p>
      </div>

      {review.dueCount > 0 && (
        <div className={listOnly}>
          <section
            aria-label="Repaso de hoy"
            className="bg-plat-ur-tint rounded-[20px] lg:rounded-[28px] shadow-plat-card p-4 lg:px-6 flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <h2 className="font-rounded font-medium text-[22px] leading-7">Repaso de hoy</h2>
              <p className="text-[17px] leading-6">{describeReviewWithTime(review)}</p>
            </div>
            <button type="button" onClick={onStartReview} className={PRIMARY_BUTTON}>
              Repasar
            </button>
          </section>
        </div>
      )}

      {!shownLesson ? (
        <section className="bg-plat-raised rounded-[28px] shadow-plat-card p-6 space-y-4 max-w-xl">
          <p className="text-[17px] leading-[26px]">
            Al terminar tu primera clase, aquí tendrás lo que se haya explicado en ella.
          </p>
          <button type="button" onClick={onOpenClassroom} className={PRIMARY_BUTTON}>
            Ir al aula virtual
          </button>
        </section>
      ) : (
        <div className="lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8 lg:items-start">
          <nav aria-label="Clases terminadas" className={listOnly}>
            <ol className="space-y-3">
              {lessons.map((lesson) => (
                <li key={lesson.id}>
                  <LessonButton
                    lesson={lesson}
                    isShown={lesson.id === shownLesson.id}
                    onClick={() => onSelectLesson(lesson.id)}
                  />
                </li>
              ))}
            </ol>
            {nextLesson && (
              <p className="mt-3 px-1 text-[15px] leading-[22px] text-plat-muted">
                La clase {nextLesson.number} aparecerá aquí cuando la termines.
              </p>
            )}
          </nav>
          <div className={selectedLessonId === null ? 'hidden lg:block' : ''}>
            <LessonStudy
              key={shownLesson.id}
              lesson={shownLesson}
              onOpenSheet={() => onOpenSheet(shownLesson.id)}
              onRepeat={() => onRepeatLesson(shownLesson.id)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

const LessonButton: React.FC<{ lesson: ClassLesson; isShown: boolean; onClick: () => void }> = ({
  lesson,
  isShown,
  onClick,
}) => (
  <button
    type="button"
    aria-current={isShown ? 'true' : undefined}
    onClick={onClick}
    className={`w-full min-h-[72px] px-4 py-3 flex items-center gap-3.5 rounded-[20px] border-2 text-left border-plat-line bg-plat-raised hover:border-plat-line-strong ${
      isShown ? 'lg:border-plat-menta-strong lg:bg-plat-menta-tint' : ''
    }`}
  >
    <span className="w-10 h-10 shrink-0 rounded-full bg-plat-menta-strong text-plat-raised font-bold flex items-center justify-center">
      {lesson.number}
    </span>
    <span className="min-w-0">
      <span lang="eu" className="block font-rounded font-medium text-xl leading-[26px]">
        {lesson.titleEu}
      </span>
      <span className="block text-[15px] leading-5 text-plat-muted">{lesson.titleEs}</span>
    </span>
  </button>
);

const LessonStudy: React.FC<{ lesson: ClassLesson; onOpenSheet: () => void; onRepeat: () => void }> = ({
  lesson,
  onOpenSheet,
  onRepeat,
}) => {
  const sections: StudySection[] = [...lesson.theory.map((group) => group.area), 'Palabras'];
  const [section, setSection] = useState<StudySection>(sections[0]);
  const group = lesson.theory.find((g) => g.area === section);

  return (
    <article className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <div>
          <p className="lg:hidden text-[15px] leading-5">
            Clase {lesson.number} · {lesson.titleEs}
          </p>
          <h2 lang="eu" className="font-rounded font-semibold text-[32px] leading-10 lg:text-[28px] lg:leading-[34px]">
            {lesson.titleEu}
          </h2>
        </div>
        <div className="flex gap-5">
          <button type="button" onClick={onOpenSheet} className={LINK_BUTTON}>
            Hoja para imprimir
          </button>
          <button type="button" onClick={onRepeat} className={LINK_BUTTON}>
            Repetir la clase
          </button>
        </div>
      </div>

      <div role="group" aria-label="Qué estudiar" className="flex flex-wrap gap-2">
        {sections.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === section}
            onClick={() => setSection(name)}
            className={`min-h-11 px-4 rounded-full border-2 text-base ${
              name === section
                ? 'border-plat-ink bg-plat-sun-tint font-bold'
                : 'border-plat-line-strong bg-plat-raised hover:bg-plat-menta-tint'
            }`}
          >
            {SECTION_LABELS[name]}
          </button>
        ))}
      </div>

      {group ? (
        <>
          <ul className="grid gap-3 lg:gap-5 xl:grid-cols-2">
            {group.points.map((point) => (
              <li
                key={point.titleEs}
                className="bg-plat-raised rounded-[20px] lg:rounded-[28px] shadow-plat-card p-4 lg:p-6 space-y-2"
              >
                <div className="flex items-center gap-3">
                  <SpeakButton text={point.example.eu} className={SPEAK} />
                  <p className="min-w-0">
                    <span lang="eu" className="block font-rounded font-medium text-[22px] leading-7">
                      <BiokText text={point.example.eu} />
                    </span>
                    <span className="block italic text-plat-muted">{point.example.es}</span>
                  </p>
                </div>
                <h3 className="text-[17px] leading-6 font-bold">{point.titleEs}</h3>
                <p className="text-[17px] leading-[26px]">{point.textEs}</p>
              </li>
            ))}
          </ul>
          <BiokLegend texts={group.points.map((p) => p.example.eu)} />
          <Disclosure summary="De dónde sale">
            <SourceList theory={[group]} className="text-[15px] leading-[22px] text-plat-muted space-y-1 list-disc pl-5" />
          </Disclosure>
        </>
      ) : (
        <ul className="bg-plat-raised rounded-[20px] lg:rounded-[28px] shadow-plat-card px-4 lg:px-6 py-2 divide-y divide-plat-line">
          {lesson.vocabulary.map((word) => (
            <li key={word.eu} className="flex items-center gap-3 py-2">
              <SpeakButton text={word.eu} className={SPEAK} />
              <span lang="eu" className="font-rounded font-medium text-xl">
                {word.eu}
              </span>
              <span className="text-[17px] text-plat-muted">{word.es}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
};
