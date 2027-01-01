/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  ActiveTab,
  StudentProfile,
  MoodCheckInEntry,
  PersonalGlossaryEntry,
  VoiceNoteEntry,
  WeeklyLessonRecord,
} from './types';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { ClassroomEntryView } from './components/ClassroomEntryView';
import { StudyView } from './components/StudyView';
import { ProgressView } from './components/ProgressView';
import { SettingsView } from './components/SettingsView';
import { PendingAreaView } from './components/PendingAreaView';
import { ClassroomView } from './components/ClassroomView';
import { NotebookView } from './components/NotebookView';
import { GrammarToolsView } from './components/GrammarToolsView';
import { HomeworkTasksView } from './components/HomeworkTasksView';
import { OralGamesView } from './components/OralGamesView';
import { PrintableSheetModal } from './components/PrintableSheetModal';
import { SpacedReviewModal } from './components/SpacedReviewModal';
import { WEEKLY_SCHEDULE } from './utils/classSchedule';
import {
  HomeworkTask,
  INITIAL_HOMEWORK_LIST,
  archiveHomework,
  assignDueDates,
  homeworkOfLesson,
  markTold,
  moveDueDate,
  normalizeHomeworkTasks,
  resumeHomework,
  saveAnswer,
  sortHomework,
  submitHomework,
  visibleHomework,
} from './utils/homework';
import {
  getRecentWeeks,
  getTotalLessons,
  normalizeWeeklyHistory,
  recordLessonCompletionInWeeklyHistory,
  recordWordLearnedInWeeklyHistory,
} from './utils/weeklyProgress';
import {
  addWordToPersonalGlossary,
  removeWordFromPersonalGlossary,
  toggleTagOnGlossaryEntry,
} from './utils/personalGlossary';
import {
  addVoiceNoteToGlossaryEntries,
  removeVoiceNoteFromGlossaryEntries,
} from './utils/voiceNotes';
import {
  DEFAULT_STUDENT_PROFILE,
  HOMEWORK_TASKS_STORAGE_KEY,
  STUDENT_PROFILE_STORAGE_KEY,
  normalizeStudentProfile,
  readStoredJson,
  writeStoredJson,
} from './utils/profileStorage';
import {
  REVIEW_SCHEDULE_STORAGE_KEY,
  REVIEW_SESSION_SIZE,
  ReviewCard,
  ReviewOutcome,
  ReviewSchedule,
  applyReviewOutcome,
  buildReviewCards,
  getDueReviewCards,
  getReviewSummary,
  glossaryCardId,
  introduceReviewCards,
  normalizeReviewSchedule,
  removeReviewCard,
  toDateKey,
} from './utils/spacedReview';
import {
  ALL_OBJECTIVES,
  COURSE_UNITS,
  EvidenceResult,
  EvidenceSource,
  OBJECTIVE_EVIDENCE_STORAGE_KEY,
  OBJECTIVE_SELF_ASSESSMENT_STORAGE_KEY,
  ObjectiveAction,
  ObjectiveEvidence,
  SelfAssessmentRating,
  SelfAssessments,
  appendEvidence,
  computeUnitProgress,
  createEvidence,
  getObjectiveAction,
  normalizeObjectiveEvidence,
  normalizeSelfAssessments,
  objectiveIdsForClassItem,
  objectiveIdsForGame,
  objectiveIdsForReviewCard,
  objectiveIdsForSprint,
  objectiveIdsForTask,
} from './utils/courseObjectives';

import { CLASS_SESSION_STORAGE_KEY, getLessonsInProgress, getSessionInProgress, normalizeClassSessions } from './utils/classSession';
import {
  COMPLETED_LESSONS_STORAGE_KEY,
  addCompletedLesson,
  getLesson,
  getNextLesson,
  normalizeCompletedLessons,
  theorySheetId,
} from './utils/lessons';
import { LessonId } from './utils/lessons/types';
import {
  CLASS_DAYS_STORAGE_KEY,
  ClassDays,
  PracticeGame,
  REWARDS_STORAGE_KEY,
  TUTORS,
  TUTOR_STORAGE_KEY,
  TodayAction,
  TutorId,
  VisibleRewards,
  normalizeClassDays,
  normalizeTutorId,
  normalizeVisibleRewards,
  planToday,
  recordClassDay,
} from './utils/today';

const WEEKLY_LESSONS_STORAGE_KEY = 'euskera_weekly_lessons';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab]);

  // Histórico completo por semanas reales del calendario; el gráfico muestra las últimas.
  const [weeklyLessons, setWeeklyLessons] = useState<WeeklyLessonRecord[]>(() =>
    normalizeWeeklyHistory(readStoredJson(WEEKLY_LESSONS_STORAGE_KEY))
  );
  useEffect(() => {
    writeStoredJson(WEEKLY_LESSONS_STORAGE_KEY, weeklyLessons);
  }, [weeklyLessons]);

  const [profile, setProfile] = useState<StudentProfile>(() => {
    const stored = readStoredJson(STUDENT_PROFILE_STORAGE_KEY);
    if (stored !== null) return normalizeStudentProfile(stored);
    // Sin perfil guardado, el contador parte de las lecciones que ya consten en el histórico.
    return { ...DEFAULT_STUDENT_PROFILE, completedLessons: getTotalLessons(weeklyLessons) };
  });
  useEffect(() => {
    writeStoredJson(STUDENT_PROFILE_STORAGE_KEY, profile);
  }, [profile]);

  // Qué clases se han terminado, y cuál está abierta en el Aula.
  const [completedLessons, setCompletedLessons] = useState<LessonId[]>(() =>
    normalizeCompletedLessons(readStoredJson(COMPLETED_LESSONS_STORAGE_KEY), profile.completedLessons)
  );
  useEffect(() => {
    writeStoredJson(COMPLETED_LESSONS_STORAGE_KEY, completedLessons);
  }, [completedLessons]);
  const [openLessonId, setOpenLessonId] = useState<LessonId>('c1');
  // Clase elegida en Estudiar; sin elegir, el móvil enseña la lista y el escritorio, la última clase hecha.
  const [studyLessonId, setStudyLessonId] = useState<LessonId | null>(null);
  const [moodHistory, setMoodHistory] = useState<MoodCheckInEntry[]>(() => {
    try {
      const saved = localStorage.getItem('euskera_mood_history');
      return saved ? (JSON.parse(saved) as MoodCheckInEntry[]) : [];
    } catch {
      return [];
    }
  });
  const latestMood = moodHistory.length > 0 ? moodHistory[moodHistory.length - 1] : null;

  // Solo decide en qué cuaderno se guardan los apuntes de la clase.
  const [currentPlan] = useState(() => {
    const dayOfWeek = new Date().getDay() || 1;
    return WEEKLY_SCHEDULE[dayOfWeek] || WEEKLY_SCHEDULE[1];
  });

  const [tasks, setTasks] = useState<HomeworkTask[]>(() =>
    normalizeHomeworkTasks(readStoredJson(HOMEWORK_TASKS_STORAGE_KEY), INITIAL_HOMEWORK_LIST)
  );
  useEffect(() => {
    writeStoredJson(HOMEWORK_TASKS_STORAGE_KEY, tasks);
  }, [tasks]);
  // Al terminar una clase, el tutor pone fecha a los deberes que manda.
  useEffect(() => {
    setTasks(prev => assignDueDates(prev, completedLessons, new Date()));
  }, [completedLessons]);
  const homework = sortHomework(visibleHomework(tasks, completedLessons));
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);
  const [personalGlossary, setPersonalGlossary] = useState<PersonalGlossaryEntry[]>(() => {
    const saved = readStoredJson('euskera_personal_glossary');
    return Array.isArray(saved) ? (saved as PersonalGlossaryEntry[]) : [];
  });
  const [printableSheetId, setPrintableSheetId] = useState<string | null>(null);
  const [glossaryPrintSnapshot, setGlossaryPrintSnapshot] = useState<{
    entries: PersonalGlossaryEntry[];
    activeTag: string | null;
    searchQuery: string;
  } | null>(null);

  // Repaso espaciado: programación por tarjeta y sesión en curso (instantánea de las que tocaban al empezar).
  const [reviewSchedule, setReviewSchedule] = useState<ReviewSchedule>(() =>
    normalizeReviewSchedule(readStoredJson(REVIEW_SCHEDULE_STORAGE_KEY))
  );
  useEffect(() => {
    writeStoredJson(REVIEW_SCHEDULE_STORAGE_KEY, reviewSchedule);
  }, [reviewSchedule]);
  const [reviewSession, setReviewSession] = useState<{ id: number; cards: ReviewCard[] } | null>(null);
  const reviewCards = buildReviewCards(personalGlossary, reviewSchedule, new Date());
  const reviewSummary = getReviewSummary(reviewCards, new Date());

  // Objetivos «Puedo…»: evidencias de la práctica y valoración del alumno.
  const [objectiveEvidence, setObjectiveEvidence] = useState<ObjectiveEvidence[]>(() =>
    normalizeObjectiveEvidence(readStoredJson(OBJECTIVE_EVIDENCE_STORAGE_KEY))
  );
  useEffect(() => {
    writeStoredJson(OBJECTIVE_EVIDENCE_STORAGE_KEY, objectiveEvidence);
  }, [objectiveEvidence]);
  const [selfAssessments, setSelfAssessments] = useState<SelfAssessments>(() =>
    normalizeSelfAssessments(readStoredJson(OBJECTIVE_SELF_ASSESSMENT_STORAGE_KEY))
  );
  useEffect(() => {
    writeStoredJson(OBJECTIVE_SELF_ASSESSMENT_STORAGE_KEY, selfAssessments);
  }, [selfAssessments]);

  const unitProgress = computeUnitProgress(COURSE_UNITS[0], objectiveEvidence, selfAssessments);
  const lessonObjectives = (id: LessonId) =>
    unitProgress.objectives.filter(p => getLesson(id).objectiveIds.includes(p.objective.id));
  const dueReviewCards = getDueReviewCards(reviewCards, new Date());
  const objectiveActions: Record<string, ObjectiveAction> = Object.fromEntries(
    ALL_OBJECTIVES.map(objective => {
      const dueForObjective = dueReviewCards.filter(card =>
        objectiveIdsForReviewCard(card, personalGlossary).includes(objective.id)
      ).length;
      return [objective.id, getObjectiveAction(objective, dueForObjective)];
    })
  );

  const recordObjectiveEvidence = (objectiveIds: string[], result: EvidenceResult, source: EvidenceSource) => {
    if (objectiveIds.length === 0) return;
    setObjectiveEvidence(prev => appendEvidence(prev, createEvidence(objectiveIds, result, source, new Date())));
  };

  // Dashboard: días con clase, tutor elegido y recompensas que se quieren ver.
  const [classDays, setClassDays] = useState<ClassDays>(() =>
    normalizeClassDays(readStoredJson(CLASS_DAYS_STORAGE_KEY))
  );
  useEffect(() => {
    writeStoredJson(CLASS_DAYS_STORAGE_KEY, classDays);
  }, [classDays]);
  const [tutorId, setTutorId] = useState<TutorId>(() => normalizeTutorId(readStoredJson(TUTOR_STORAGE_KEY)));
  useEffect(() => {
    writeStoredJson(TUTOR_STORAGE_KEY, tutorId);
  }, [tutorId]);
  const tutor = TUTORS.find(t => t.id === tutorId) ?? TUTORS[0];
  const [rewards, setRewards] = useState<VisibleRewards>(() =>
    normalizeVisibleRewards(readStoredJson(REWARDS_STORAGE_KEY))
  );
  useEffect(() => {
    writeStoredJson(REWARDS_STORAGE_KEY, rewards);
  }, [rewards]);
  const [practiceGame, setPracticeGame] = useState<PracticeGame>('vigesimal');

  // El Aula guarda la clase a cada paso, así que basta con leerla al pintar las demás pantallas.
  const classSessions = normalizeClassSessions(readStoredJson(CLASS_SESSION_STORAGE_KEY));
  const sessionInProgress = getSessionInProgress(classSessions);
  const todayPlan = planToday({
    today: new Date(),
    session: sessionInProgress,
    classDays,
    completedLessons,
    lessonsToRepeat: completedLessons.filter(id => lessonObjectives(id).some(p => p.status !== 'logrado')),
    tasks: homework,
    review: reviewSummary,
    achievedObjectives: unitProgress.achievedCount,
    totalObjectives: unitProgress.objectives.length,
    hasOtherActivity:
      personalGlossary.length > 0 || objectiveEvidence.length > 0 || tasks.some(t => t.status === 'entregada'),
  });

  const handleSelectTab = (tab: ActiveTab) => {
    setStudyLessonId(null);
    setActiveTab(tab);
  };

  const handleOpenLesson = (id: LessonId) => {
    setOpenLessonId(id);
    setActiveTab('clase');
  };

  const handleOpenHomework = (taskId: string) => {
    setOpenTaskId(taskId);
    setActiveTab('tareas');
  };

  const handleTodayAction = (action: TodayAction) => {
    switch (action.type) {
      case 'clase':
        handleOpenLesson(action.lessonId);
        break;
      case 'progreso':
        handleSelectTab('progreso');
        break;
      case 'repaso':
        handleStartReview();
        break;
      case 'tarea':
        handleOpenHomework(action.taskId);
        break;
      case 'practica':
        setPracticeGame(action.game);
        handleSelectTab('juegos');
        break;
    }
  };

  const startReviewSession = (filter?: (card: ReviewCard) => boolean) => {
    const now = new Date();
    const due = getDueReviewCards(buildReviewCards(personalGlossary, reviewSchedule, now), now);
    const cards = (filter ? due.filter(filter) : due).slice(0, REVIEW_SESSION_SIZE);
    if (cards.length > 0) {
      setReviewSession({ id: Date.now(), cards });
    }
  };

  const handleStartReview = () => startReviewSession();

  const handleReviewAnswer = (card: ReviewCard, outcome: ReviewOutcome) => {
    setReviewSchedule(prev => applyReviewOutcome(prev, card, outcome, new Date()));
    // «Casi» cuenta como práctica, no como acierto ni como ajuste
    const result: EvidenceResult = outcome === 'correcta' ? 'correcta' : outcome === 'casi' ? 'practicada' : 'incorrecta';
    recordObjectiveEvidence(objectiveIdsForReviewCard(card, personalGlossary), result, 'repaso');
  };

  const handleSprintAnswer = (sprintId: string, isCorrect: boolean) => {
    recordObjectiveEvidence(objectiveIdsForSprint(sprintId), isCorrect ? 'correcta' : 'incorrecta', 'sprint');
  };

  const handleClassItemAnswer = (itemId: string, isCorrect: boolean) => {
    recordObjectiveEvidence(objectiveIdsForClassItem(itemId), isCorrect ? 'correcta' : 'incorrecta', 'clase');
  };

  const handleGameAnswer = (gameKey: string, isCorrect: boolean) => {
    recordObjectiveEvidence(objectiveIdsForGame(gameKey), isCorrect ? 'correcta' : 'incorrecta', 'juego');
  };

  const handleSelfAssess = (objectiveId: string, rating: SelfAssessmentRating) => {
    setSelfAssessments(prev => {
      // Pulsar de nuevo la misma valoración la retira
      if (prev[objectiveId]?.rating === rating) {
        const { [objectiveId]: _removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [objectiveId]: { rating, on: toDateKey(new Date()) } };
    });
  };

  const handlePracticeObjective = (objectiveId: string) => {
    const action = objectiveActions[objectiveId];
    if (!action) return;
    if (action.target === 'repaso') {
      startReviewSession(card => objectiveIdsForReviewCard(card, personalGlossary).includes(objectiveId));
    } else if (action.target === 'clase') {
      handleOpenLesson(action.lessonId ?? sessionInProgress?.lessonId ?? getNextLesson(completedLessons)?.id ?? 'c1');
    } else {
      if (action.target === 'juegos') setPracticeGame('vigesimal');
      handleSelectTab(action.target);
    }
  };

  const handleFinishClass = (moodEntry: MoodCheckInEntry | null, homeworkId: string | null) => {
    setCompletedLessons(prev => addCompletedLesson(prev, openLessonId));
    setClassDays(prev => recordClassDay(prev, new Date(), true));
    // Las tarjetas de la clase entran en el repaso y vuelven al día siguiente.
    setReviewSchedule(prev => introduceReviewCards(prev, getLesson(openLessonId).reviewCardIds, new Date()));
    setProfile(prev => ({ ...prev, completedLessons: prev.completedLessons + 1 }));
    setWeeklyLessons(prev => recordLessonCompletionInWeeklyHistory(prev));
    if (moodEntry) {
      setMoodHistory(prev => {
        const updated = [...prev, moodEntry];
        try {
          localStorage.setItem('euskera_mood_history', JSON.stringify(updated));
        } catch {
          // Ignorar errores de cuota de almacenamiento
        }
        return updated;
      });
    }
    if (homeworkId) handleOpenHomework(homeworkId);
    else setActiveTab('dashboard');
  };

  const handleSaveToPersonalGlossary = (input: {
    wordEu: string;
    translationEs: string;
    pronunciation?: string;
    exampleEu?: string;
    tags?: string[];
    lessonTopic?: string;
  }) => {
    const { entries, added } = addWordToPersonalGlossary(personalGlossary, input);
    setPersonalGlossary(entries);
    try {
      localStorage.setItem('euskera_personal_glossary', JSON.stringify(entries));
    } catch {
      // Ignorar errores de cuota de almacenamiento
    }
    if (added) {
      setWeeklyLessons(prevWeeks => recordWordLearnedInWeeklyHistory(prevWeeks, 1));
    }
  };

  const handleToggleGlossaryTag = (entryId: string, tag: string) => {
    setPersonalGlossary(prev => {
      const updated = toggleTagOnGlossaryEntry(prev, entryId, tag);
      try {
        localStorage.setItem('euskera_personal_glossary', JSON.stringify(updated));
      } catch {
        // Ignorar errores de cuota de almacenamiento
      }
      return updated;
    });
  };

  const handleRemoveGlossaryEntry = (entryId: string) => {
    setReviewSchedule(prev => removeReviewCard(prev, glossaryCardId(entryId)));
    setPersonalGlossary(prev => {
      const updated = removeWordFromPersonalGlossary(prev, entryId);
      try {
        localStorage.setItem('euskera_personal_glossary', JSON.stringify(updated));
      } catch {
        // Ignorar errores de cuota de almacenamiento
      }
      return updated;
    });
  };

  const handleAddVoiceNote = (entryId: string, voiceNote: VoiceNoteEntry) => {
    setPersonalGlossary(prev => {
      const updated = addVoiceNoteToGlossaryEntries(prev, entryId, voiceNote);
      try {
        localStorage.setItem('euskera_personal_glossary', JSON.stringify(updated));
      } catch {
        // Ignorar errores de cuota de almacenamiento
      }
      return updated;
    });
  };

  const handleRemoveVoiceNote = (entryId: string, voiceNoteId: string) => {
    setPersonalGlossary(prev => {
      const updated = removeVoiceNoteFromGlossaryEntries(prev, entryId, voiceNoteId);
      try {
        localStorage.setItem('euskera_personal_glossary', JSON.stringify(updated));
      } catch {
        // Ignorar errores de cuota de almacenamiento
      }
      return updated;
    });
  };

  const handleSubmitHomework = (taskId: string) => {
    recordObjectiveEvidence(objectiveIdsForTask(taskId), 'practicada', 'tarea');
    setTasks(prev => submitHomework(prev, taskId, new Date()));
  };

  return (
    <div className="min-h-dvh print:min-h-0 bg-plat-surface print:bg-white text-[#1C1B1A] flex flex-col print:block font-sans selection:bg-[#E4DFD5]">
      {/* Cabecera general de navegación */}
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onBackToStudyList={activeTab === 'estudiar' && studyLessonId ? () => setStudyLessonId(null) : undefined}
      />

      <div className="flex-1 min-w-0 flex flex-col print:block">
        {/* Contenido principal por pestañas */}
        <main
          className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 ${
            activeTab === 'dashboard' || activeTab === 'aula' ? 'flex flex-col' : 'pt-8'
          } ${printableSheetId ? 'no-print' : ''}`}
        >
          {activeTab === 'dashboard' && (
            <DashboardView
              studentName={profile.name}
              plan={todayPlan}
              review={reviewSummary}
              unitProgress={unitProgress}
              hasCompletedLessons={completedLessons.length > 0}
              savedWords={personalGlossary.length}
              onAction={handleTodayAction}
              onSelectTab={handleSelectTab}
              onOpenHomework={() => {
                const pending = todayPlan.pendingTasks;
                setOpenTaskId(pending.length === 1 ? pending[0].id : null);
                handleSelectTab('tareas');
              }}
            />
          )}

          {activeTab === 'aula' && (
            <ClassroomEntryView
              card={todayPlan.classroom}
              tutorId={tutorId}
              onSelectTutor={setTutorId}
              completedLessons={completedLessons}
              lessonsInProgress={getLessonsInProgress(classSessions)}
              onOpenLesson={handleOpenLesson}
            />
          )}

          {activeTab === 'estudiar' && (
            <StudyView
              completedLessons={completedLessons}
              selectedLessonId={studyLessonId}
              onSelectLesson={setStudyLessonId}
              review={reviewSummary}
              onStartReview={handleStartReview}
              onOpenSheet={(id) => setPrintableSheetId(theorySheetId(id))}
              onRepeatLesson={handleOpenLesson}
              onOpenClassroom={() => handleSelectTab('aula')}
            />
          )}

          {activeTab === 'progreso' && (
            <ProgressView
              profile={profile}
              savedWords={personalGlossary.length}
              weeklyLessons={getRecentWeeks(weeklyLessons)}
              rewards={rewards}
              unitProgress={unitProgress}
              objectiveActions={objectiveActions}
              onPracticeObjective={handlePracticeObjective}
              onSelfAssessObjective={handleSelfAssess}
            />
          )}

          {activeTab === 'ajustes' && (
            <SettingsView
              profile={profile}
              setProfile={setProfile}
              rewards={rewards}
              onChangeRewards={setRewards}
            />
          )}

          {activeTab === 'fonetica' && (
            <PendingAreaView
              title="Fonética"
              meanwhileLabel="Ir a la práctica oral"
              onMeanwhile={() => handleSelectTab('juegos')}
            />
          )}

          {activeTab === 'trucos' && (
            <PendingAreaView
              title="Trucos"
              meanwhileLabel="Ir a las reglas"
              onMeanwhile={() => handleSelectTab('gramatica')}
            />
          )}

          {activeTab === 'clase' && (
            <ClassroomView
              key={openLessonId}
              lesson={getLesson(openLessonId)}
              isRepeat={completedLessons.includes(openLessonId)}
              currentPlan={currentPlan}
              profile={profile}
              latestMood={latestMood}
              personalGlossary={personalGlossary}
              sessionObjectives={lessonObjectives(openLessonId)}
              homework={homework}
              lessonHomework={homeworkOfLesson(tasks, openLessonId).filter(t => t.status === 'pendiente')}
              onHomeworkTold={(ids) => setTasks(prev => markTold(prev, ids, new Date()))}
              onOpenHomework={handleOpenHomework}
              onMoveHomework={(ids) => setTasks(prev => markTold(moveDueDate(prev, ids, new Date()), ids, new Date()))}
              onArchiveHomework={(ids) => setTasks(prev => archiveHomework(prev, ids))}
              onSaveToPersonalGlossary={handleSaveToPersonalGlossary}
              onSprintAnswer={handleSprintAnswer}
              onClassItemAnswer={handleClassItemAnswer}
              onStudied={() => setClassDays(prev => recordClassDay(prev, new Date(), false))}
              tutorName={tutor.name}
              onSelfAssess={handleSelfAssess}
              onBackToDashboard={() => setActiveTab('dashboard')}
              onFinishClass={handleFinishClass}
              onOpenPrintModal={(sheetId) => setPrintableSheetId(sheetId)}
            />
          )}

          {activeTab === 'cuaderno' && (
            <NotebookView
              personalGlossary={personalGlossary}
              onToggleGlossaryTag={handleToggleGlossaryTag}
              onRemoveGlossaryEntry={handleRemoveGlossaryEntry}
              onAddVoiceNote={handleAddVoiceNote}
              onRemoveVoiceNote={handleRemoveVoiceNote}
              onOpenPrintModal={(sheetId) => setPrintableSheetId(sheetId)}
              onExportGlossaryPdf={(entries, activeTag, searchQuery) => {
                setGlossaryPrintSnapshot({ entries, activeTag, searchQuery });
                setPrintableSheetId('sheet-glosario-personal');
              }}
            />
          )}

          {activeTab === 'gramatica' && (
            <GrammarToolsView />
          )}

          {activeTab === 'tareas' && (
            <HomeworkTasksView
              tasks={homework}
              tutorName={tutor.name}
              openTaskId={openTaskId}
              onOpenTask={setOpenTaskId}
              onAnswer={(id, fieldId, value) => setTasks(prev => saveAnswer(prev, id, fieldId, value))}
              onSubmit={handleSubmitHomework}
              onMoveDate={(id) => setTasks(prev => moveDueDate(prev, [id], new Date()))}
              onArchive={(id) => setTasks(prev => archiveHomework(prev, [id]))}
              onResume={(id) => setTasks(prev => resumeHomework(prev, id, new Date()))}
            />
          )}

          {activeTab === 'juegos' && (
            <OralGamesView initialGame={practiceGame} onGameAnswer={handleGameAnswer} />
          )}
        </main>

        {/* Pie de página; en el dashboard y la entrada del aula no aparece, para que todo quepa sin desplazarse */}
        {activeTab !== 'dashboard' && activeTab !== 'aula' && (
          <footer className="border-t border-[#E4DFD5] py-8 text-center text-xs text-[#66625C] no-print">
            <div className="max-w-7xl mx-auto px-4 space-y-1">
              <div className="font-display text-sm font-semibold text-[#1C1B1A]">
                Euskera mágico
              </div>
              <p>
                Sistema pedagógico para el aprendizaje del euskera desde cero · Euskera batua eta metodologia aktiboa
              </p>
              <p className="text-[11px] text-[#ADA493] pt-2">
                Material descargable e imprimible adaptado a norma A4 · Papel crema y tinta oscura
              </p>
            </div>
          </footer>
        )}
      </div>

      {/* Modal de impresión A4 */}
      <PrintableSheetModal
        sheetId={printableSheetId}
        onClose={() => {
          setPrintableSheetId(null);
          setGlossaryPrintSnapshot(null);
        }}
        glossaryEntries={glossaryPrintSnapshot?.entries ?? personalGlossary}
        glossaryFilterTag={glossaryPrintSnapshot?.activeTag ?? null}
        glossarySearchQuery={glossaryPrintSnapshot?.searchQuery ?? ''}
        studentName={profile.name}
        studentLevel={profile.level}
        diaryDayIndex={currentPlan.dayIndex}
      />

      {/* Sesión de repaso espaciado */}
      {reviewSession && (
        <SpacedReviewModal
          key={reviewSession.id}
          cards={reviewSession.cards}
          remainingDueCount={reviewSummary.dueCount}
          onAnswer={handleReviewAnswer}
          onContinue={handleStartReview}
          onClose={() => setReviewSession(null)}
        />
      )}
    </div>
  );
}
