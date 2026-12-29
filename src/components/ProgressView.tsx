/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Progreso: vista aparte a la que se llega desde Hoy. Primero los objetivos, después las clases; el gráfico
 * semanal y las medallas solo aparecen si se activan en Ajustes.
 */

import React from 'react';
import { StudentProfile, WeeklyLessonRecord } from '../types';
import { ObjectiveAction, SelfAssessmentRating, UnitProgress } from '../utils/courseObjectives';
import { VisibleRewards } from '../utils/today';
import { LessonId } from '../utils/lessons/types';
import { LessonsPanel } from './LessonsPanel';
import { MilestoneMedalCard } from './MilestoneMedalCard';
import { ObjectivesPanel } from './ObjectivesPanel';
import { WeeklyProgressChart } from './WeeklyProgressChart';

interface ProgressViewProps {
  profile: StudentProfile;
  savedWords: number;
  weeklyLessons: WeeklyLessonRecord[];
  rewards: VisibleRewards;
  unitProgress: UnitProgress;
  objectiveActions: Record<string, ObjectiveAction>;
  completedLessons: LessonId[];
  lessonsInProgress: LessonId[];
  onOpenLesson: (id: LessonId) => void;
  onOpenTheory: (id: LessonId) => void;
  onPracticeObjective: (objectiveId: string) => void;
  onSelfAssessObjective: (objectiveId: string, rating: SelfAssessmentRating) => void;
  onBack: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  profile,
  savedWords,
  weeklyLessons,
  rewards,
  unitProgress,
  objectiveActions,
  completedLessons,
  lessonsInProgress,
  onOpenLesson,
  onOpenTheory,
  onPracticeObjective,
  onSelfAssessObjective,
  onBack,
}) => (
  <div className="space-y-6 pb-16">
    <div className="plat space-y-1">
      <button type="button" onClick={onBack} className="min-h-11 text-[15px] underline underline-offset-2">
        ← Volver a Hoy
      </button>
      <h1 className="font-rounded font-semibold text-4xl">Progreso</h1>
      <p className="text-[17px]">
        {profile.completedLessons} {profile.completedLessons === 1 ? 'clase completada' : 'clases completadas'} ·{' '}
        {savedWords} {savedWords === 1 ? 'palabra guardada' : 'palabras guardadas'}
      </p>
    </div>

    <ObjectivesPanel
      unitProgress={unitProgress}
      actions={objectiveActions}
      onPractice={onPracticeObjective}
      onSelfAssess={onSelfAssessObjective}
    />

    <LessonsPanel
      completedLessons={completedLessons}
      lessonsInProgress={lessonsInProgress}
      onOpenLesson={onOpenLesson}
      onOpenTheory={onOpenTheory}
    />

    {rewards.weeklyChart && <WeeklyProgressChart weeklyLessons={weeklyLessons} />}
    {rewards.medals && <MilestoneMedalCard profile={profile} />}
  </div>
);
