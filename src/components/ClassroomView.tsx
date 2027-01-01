/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Aula interactiva (analisis_psicopedagogico.md, sección 4):
 * - Barra superior con los objetivos, las seis fases (la actual destacada), pausa y «Salir y guardar».
 * - Zona central con una sola actividad y, abajo, «No lo entiendo» con ayuda graduada.
 * - Panel lateral de herramientas plegadas, una abierta a la vez.
 * - La sesión se guarda sola: al volver, se retoma en el mismo punto.
 */

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock, HelpCircle, Pause, Play, X } from 'lucide-react';
import { DayLessonPlan } from '../utils/classSchedule';
import { ChatMessage, MoodCheckInEntry, PersonalGlossaryEntry, StudentProfile } from '../types';
import { answerDoubt } from '../services/tutor';
import { speakBasque } from '../utils/speechSynthesis';
import { inferGlossaryTags } from '../utils/personalGlossary';
import { readStoredJson, readStoredText, writeStoredJson, writeStoredText } from '../utils/profileStorage';
import { ObjectiveProgress, SelfAssessmentRating } from '../utils/courseObjectives';
import {
  CLASS_SESSION_STORAGE_KEY,
  ClassSessionState,
  collectCorrections,
  createClassSession,
  evaluateChoice,
  evaluateProduction,
  evaluateReformulation,
  findLiveAdjustment,
  getAdjacentPhaseId,
  getPreviousKeyStep,
  getTextSteps,
  goToKeyStep,
  hasSessionProgress,
  isItemFinished,
  normalizeClassSessions,
  removeSession,
  saveSession,
  summarizeSession,
} from '../utils/classSession';
import { HomeworkTask, homeworkForClassStart } from '../utils/homework';
import {
  CLASS_PHASE_IDS,
  ChoiceItem,
  ClassLesson,
  ClassPhaseId,
  LessonId,
  PHASE_NAMES_ES,
  PracticeChoiceItem,
  ProductionItem,
} from '../utils/lessons/types';
import { theorySheetId } from '../utils/lessons';
import { MoodCheckInModal } from './MoodCheckInModal';
import { ClassToolId, ClassroomTools, SaveWordInput } from './ClassroomTools';
import {
  CierrePhase,
  FormaPhase,
  InicioPhase,
  InputPhase,
  KeyExpressionsStep,
  SentencesStep,
  RetroPhase,
  TareaPhase,
} from './ClassroomPhases';

interface ClassroomViewProps {
  lesson: ClassLesson;
  /** Ya se había terminado antes: se puede preguntar por ella al empezar. */
  isRepeat: boolean;
  currentPlan: DayLessonPlan;
  profile: StudentProfile;
  latestMood?: MoodCheckInEntry | null;
  personalGlossary?: PersonalGlossaryEntry[];
  /** Objetivos «Puedo…» que trabaja esta clase, con su estado. */
  sessionObjectives?: ObjectiveProgress[];
  /** Deberes que ya se ven: los entregados se comentan al empezar. */
  homework: HomeworkTask[];
  /** Los que manda esta clase y siguen sin entregar: se proponen al cerrar. */
  lessonHomework: HomeworkTask[];
  /** El tutor ya ha comentado, o recordado, estos deberes. */
  onHomeworkTold: (taskIds: string[]) => void;
  onOpenHomework: (taskId: string) => void;
  onMoveHomework: (taskIds: string[]) => void;
  onArchiveHomework: (taskIds: string[]) => void;
  onSaveToPersonalGlossary?: (input: {
    wordEu: string;
    translationEs: string;
    pronunciation?: string;
    exampleEu?: string;
    tags?: string[];
    lessonTopic?: string;
  }) => void;
  /** Primer intento de un sprint de la clase (evidencia de los objetivos). */
  onSprintAnswer?: (sprintId: string, isCorrect: boolean) => void;
  /** Primer intento de una pregunta o ejercicio de escritura de la clase (evidencia). */
  onClassItemAnswer?: (itemId: string, isCorrect: boolean) => void;
  /** El alumno ha contestado o escrito algo: hoy cuenta como día con clase. */
  onStudied?: () => void;
  tutorName: string;
  onSelfAssess?: (objectiveId: string, rating: SelfAssessmentRating) => void;
  onBackToDashboard?: () => void;
  /** Con `homeworkId`, después de la clase se abren esos deberes. */
  onFinishClass: (moodEntry: MoodCheckInEntry | null, homeworkId: string | null) => void;
  onOpenPrintModal: (sheetId: string) => void;
}

const PERSIST_EVERY_SECONDS = 15;

const formatClock = (totalSeconds: number) => {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const timestamp = () => new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

const readSessions = () => normalizeClassSessions(readStoredJson(CLASS_SESSION_STORAGE_KEY));

function loadInitialSession(lessonId: LessonId): { session: ClassSessionState; resumed: boolean } {
  const stored = readSessions().byLesson[lessonId];
  if (stored && hasSessionProgress(stored)) return { session: stored, resumed: true };
  return { session: createClassSession(new Date(), lessonId), resumed: false };
}

export const ClassroomView: React.FC<ClassroomViewProps> = ({
  lesson,
  isRepeat,
  currentPlan,
  profile,
  latestMood = null,
  personalGlossary = [],
  sessionObjectives = [],
  homework,
  lessonHomework,
  onHomeworkTold,
  onOpenHomework,
  onMoveHomework,
  onArchiveHomework,
  onSaveToPersonalGlossary,
  onSprintAnswer,
  onClassItemAnswer,
  onStudied,
  tutorName,
  onSelfAssess,
  onBackToDashboard,
  onFinishClass,
  onOpenPrintModal,
}) => {
  const [initial] = useState(() => loadInitialSession(lesson.id));
  const [session, setSession] = useState<ClassSessionState>(initial.session);
  const [showResumeNotice, setShowResumeNotice] = useState(initial.resumed);
  const [sessionKey, setSessionKey] = useState(0);
  const [elapsed, setElapsed] = useState(initial.session.elapsedSeconds);
  const [isPaused, setIsPaused] = useState(false);
  const [isMoodOpen, setIsMoodOpen] = useState(false);
  const [homeworkAfterClass, setHomeworkAfterClass] = useState<string | null>(null);
  const [openToolId, setOpenToolId] = useState<ClassToolId | null>(null);
  const [helpLevel, setHelpLevel] = useState(0);
  const [draft, setDraft] = useState('');
  const [askingDoubtId, setAskingDoubtId] = useState<string | null>(null);
  const [localSavedWords, setLocalSavedWords] = useState<string[]>([]);
  const activityRef = useRef<HTMLElement>(null);

  /* ---------------- Guardado de la sesión ---------------- */

  const sessionRef = useRef(session);
  sessionRef.current = session;
  const elapsedRef = useRef(elapsed);
  elapsedRef.current = elapsed;
  const isFinishedRef = useRef(false);

  const persist = () => {
    if (isFinishedRef.current) return;
    const current = { ...sessionRef.current, elapsedSeconds: elapsedRef.current };
    writeStoredJson(CLASS_SESSION_STORAGE_KEY, saveSession(readSessions(), current));
  };

  useEffect(persist, [session]);
  useEffect(() => () => persist(), []);

  useEffect(() => {
    if (isPaused || isMoodOpen) return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [isPaused, isMoodOpen]);

  useEffect(() => {
    if (elapsed > 0 && elapsed % PERSIST_EVERY_SECONDS === 0) persist();
  }, [elapsed]);

  useEffect(() => {
    if (!isPaused) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsPaused(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaused]);

  const lessonTopic = `Clase ${lesson.number} · ${lesson.titleEs}`;

  /* ---------------- Apuntes y vocabulario (diario imprimible) ---------------- */

  const notesKey = `euskera_notes_${currentPlan.dayIndex}`;
  const vocabKey = `euskera_vocab_${currentPlan.dayIndex}`;
  const [notes, setNotes] = useState<string>(() => readStoredText(notesKey) ?? '');

  const handleChangeNotes = (value: string) => {
    setNotes(value);
    writeStoredText(notesKey, value);
  };

  const appendVocabNote = (wordEu: string, translationEs: string, pronunciation?: string) => {
    const stored = readStoredJson(vocabKey);
    const list = Array.isArray(stored) ? stored.filter((item): item is string => typeof item === 'string') : [];
    const line = `${wordEu}${pronunciation ? ` [${pronunciation.replace(/[[\]]/g, '')}]` : ''} · ${translationEs}`;
    if (!list.includes(line)) writeStoredJson(vocabKey, [...list, line]);
  };

  const isWordSaved = (wordEu: string) => {
    const clean = wordEu.trim().toLowerCase();
    return localSavedWords.includes(clean) || personalGlossary.some((entry) => entry.wordEu.toLowerCase() === clean);
  };

  const handleSaveWord = ({ wordEu, translationEs, exampleEu, pronunciation, category }: SaveWordInput) => {
    const clean = wordEu.trim().toLowerCase();
    setLocalSavedWords((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
    appendVocabNote(wordEu, translationEs, pronunciation);
    onSaveToPersonalGlossary?.({
      wordEu,
      translationEs,
      pronunciation,
      exampleEu,
      tags: inferGlossaryTags(wordEu, translationEs, category ?? lessonTopic),
      lessonTopic,
    });
  };

  /* ---------------- Fases ---------------- */

  const { phaseId } = session;
  const phaseName = PHASE_NAMES_ES[phaseId];
  const phaseIndex = CLASS_PHASE_IDS.indexOf(phaseId);
  const helpSteps = lesson.help[phaseId];
  const prevPhaseId = getAdjacentPhaseId(phaseId, -1);
  const nextPhaseId = getAdjacentPhaseId(phaseId, 1);

  const { titles: textStepTitles, sentencesStep, textStep } = getTextSteps(lesson);
  const { sentences } = lesson.modelText;
  const isBeforeText = phaseId === 'input' && session.keyStep < textStep;
  const hasMoreSentences =
    phaseId === 'input' && session.keyStep === sentencesStep && session.sentenceStep < sentences.length - 1;
  const previousKeyStep = phaseId === 'input' ? getPreviousKeyStep(session, textStep) : null;

  const showKeyStep = (step: number) => {
    setSession((s) => ({ ...s, ...goToKeyStep(s, step, textStep) }));
    setHelpLevel(0);
    activityRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const showNextSentence = () => {
    setSession((s) => ({ ...s, sentenceStep: Math.min(s.sentenceStep + 1, sentences.length - 1) }));
    setHelpLevel(0);
  };

  /** Un solo botón para avanzar: la frase siguiente, la pantalla siguiente o la fase siguiente. */
  const goForward = () => {
    if (hasMoreSentences) showNextSentence();
    else if (isBeforeText) showKeyStep(session.keyStep + 1);
    else if (nextPhaseId) goToPhase(nextPhaseId);
  };

  const startHomework = homeworkForClassStart(homework, session.toldHomeworkIds);

  const goToPhase = (id: ClassPhaseId) => {
    // Al salir de «Inicio», lo que se ha visto ahí queda contado y no se repite en otra clase
    const discussedIds = startHomework.toDiscuss.map((t) => t.id);
    const leavesStart = phaseId === 'inicio' && id !== 'inicio';
    if (leavesStart) onHomeworkTold([...discussedIds, ...startHomework.toRemind.map((t) => t.id)]);
    setSession((s) => ({
      ...s,
      toldHomeworkIds: leavesStart ? discussedIds : s.toldHomeworkIds,
      phaseId: id,
      visitedPhaseIds: s.visitedPhaseIds.includes(id) ? s.visitedPhaseIds : [...s.visitedPhaseIds, id],
    }));
    setHelpLevel(0);
    setShowResumeNotice(false);
    activityRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openTool = (id: ClassToolId) => setOpenToolId(id);
  const toggleTool = (id: ClassToolId) => setOpenToolId((current) => (current === id ? null : id));

  /* ---------------- Respuestas ---------------- */

  const updateItem = (id: string, next: ClassSessionState['items'][string]) =>
    setSession((s) => ({ ...s, items: { ...s.items, [id]: next } }));

  const handleChoice = (item: ChoiceItem, optionId: string) => {
    const result = evaluateChoice(item, session.items[item.id], optionId);
    if (!result) return;
    onStudied?.();
    updateItem(item.id, result.next);
    const isCorrect = result.outcome === 'correcta';
    const sprintId = (item as PracticeChoiceItem).sprintId;
    if (!result.isFirstAttempt) return;
    if (sprintId) onSprintAnswer?.(sprintId, isCorrect);
    else if (lesson.evidenceItemIds.includes(item.id)) onClassItemAnswer?.(item.id, isCorrect);
  };

  const handleProduction = (item: ProductionItem, answer: string) => {
    const result = evaluateProduction(item, session.items[item.id], answer, lesson.usesErgative);
    if (!result) return;
    onStudied?.();
    updateItem(item.id, result.next);
    if (result.isFirstAttempt) onClassItemAnswer?.(item.id, result.outcome === 'correcta');
  };

  /* ---------------- Tarea ---------------- */

  const opening = lesson.task.opening(new Date().getHours());
  const openingMessage: ChatMessage = {
    id: 'task-opening',
    sender: 'tutor',
    text: opening.eu,
    translation: opening.es,
    timestamp: '',
  };
  const taskMessages = session.taskMessages.length > 0 ? session.taskMessages : [openingMessage];

  const handleSendTask = () => {
    const text = draft.trim();
    if (!text) return;
    onStudied?.();
    const studentMessage: ChatMessage = {
      id: `task-student-${Date.now()}`,
      sender: 'student',
      text,
      timestamp: timestamp(),
    };
    const history = [...taskMessages, studentMessage];
    const studentTurns = history.filter((m) => m.sender === 'student').length;
    const turn = lesson.task.respond({
      text,
      coveredGoalIds: session.taskGoalIds,
      turnIndex: studentTurns - 1,
      hour: new Date().getHours(),
      openingEu: taskMessages[0].text,
      tutorName,
    });
    const correctionPrefix = `corr-${Date.now()}`;
    // La respuesta y el ajuste salen de la base, sin esperar al modelo, que solo contesta dudas.
    const adjustment = findLiveAdjustment(text, taskMessages, lesson.checkSentence) ?? undefined;
    const tutorMessage: ChatMessage = {
      id: `task-tutor-${Date.now()}`,
      sender: 'tutor',
      text: turn.eu,
      translation: turn.es,
      adjustment,
      noteEs: turn.noteEs,
      // Un solo aviso por mensaje: si ya hay un ajuste, el comentario va sin destacar
      noteKind: adjustment ? undefined : turn.noteKind,
      timestamp: timestamp(),
    };
    setSession((s) => ({
      ...s,
      taskMessages: [...history, tutorMessage],
      taskGoalIds: turn.coveredGoalIds,
      corrections: collectCorrections(s.corrections, text, (i) => `${correctionPrefix}-${i}`, lesson.checkSentence),
    }));
    setDraft('');
    if (turn.speakSlowly) speakBasque(turn.eu, undefined, { slow: true });
  };

  const handleInsertPhrase = (text: string) => {
    setDraft((prev) => (prev.trim() ? `${prev.trimEnd()} ${text}` : text));
  };

  /* ---------------- Correcciones y dudas ---------------- */

  const handleReformulate = (id: string, attempt: string) => {
    setSession((s) => ({
      ...s,
      corrections: s.corrections.map((c) => (c.id === id ? evaluateReformulation(c, attempt).next : c)),
    }));
  };

  const handleAddDoubt = (text: string) => {
    setSession((s) => ({ ...s, doubts: [...s.doubts, { id: `duda-${Date.now()}`, text }] }));
    handleChangeNotes(`${notes.trimEnd()}${notes.trim() ? '\n' : ''}Duda: ${text}`);
  };

  const handleAskDoubt = async (id: string) => {
    const doubt = session.doubts.find((d) => d.id === id);
    if (!doubt || askingDoubtId) return;
    setAskingDoubtId(id);
    try {
      const reply = await answerDoubt(doubt.text);
      setSession((s) => ({
        ...s,
        doubts: s.doubts.map((d) =>
          d.id === id
            ? { ...d, answerEu: reply.eu || undefined, answerEs: reply.es, rule: reply.rule }
            : d
        ),
      }));
    } finally {
      setAskingDoubtId(null);
    }
  };

  /* ---------------- Salir, empezar de cero y terminar ---------------- */

  const handleExit = () => {
    persist();
    onBackToDashboard?.();
  };

  const handleRestart = () => {
    const fresh = createClassSession(new Date(), lesson.id);
    setSession(fresh);
    setElapsed(0);
    setDraft('');
    setHelpLevel(0);
    setShowResumeNotice(false);
    setSessionKey((k) => k + 1);
  };

  const handleConfirmFinish = (moodEntry: MoodCheckInEntry | null) => {
    isFinishedRef.current = true;
    writeStoredJson(CLASS_SESSION_STORAGE_KEY, removeSession(readSessions(), lesson.id));
    setIsMoodOpen(false);
    onFinishClass(moodEntry, homeworkAfterClass);
  };

  /* ---------------- Datos derivados ---------------- */

  const practiceChoices = [...lesson.practice, lesson.extension];
  const practiceReview = practiceChoices
    .filter((item) => session.items[item.id]?.firstCorrect === false)
    .map((item) => ({
      id: item.id,
      promptEs: item.promptEs,
      solution: item.options.find((o) => o.isCorrect)?.label ?? '',
    }))
    .concat(
      lesson.production.filter((item) => session.items[item.id]?.firstCorrect === false).map((item) => ({
        id: item.id,
        promptEs: item.promptEs,
        solution: item.accepted[0],
      }))
    );

  const renderPhase = () => {
    switch (phaseId) {
      case 'inicio':
        return (
          <InicioPhase
            studentName={profile.name}
            lesson={lesson}
            isRepeat={isRepeat}
            sessionObjectives={sessionObjectives}
            latestMood={latestMood}
            items={session.items}
            onAnswer={handleChoice}
            tutorName={tutorName}
            homework={homework}
            startHomework={startHomework}
            onOpenHomework={(taskId) => {
              persist();
              onHomeworkTold(startHomework.toRemind.map((t) => t.id));
              onOpenHomework(taskId);
            }}
            onMoveHomework={onMoveHomework}
            onArchiveHomework={onArchiveHomework}
          />
        );
      case 'input': {
        const nav = { titles: textStepTitles, step: session.keyStep, onSelect: showKeyStep };
        if (session.keyStep < sentencesStep) {
          return <KeyExpressionsStep {...nav} group={lesson.keyExpressions[session.keyStep]} />;
        }
        if (session.keyStep === sentencesStep) {
          return <SentencesStep {...nav} sentences={sentences} lastOpen={session.sentenceStep} />;
        }
        return (
          <InputPhase
            lesson={lesson}
            items={session.items}
            onAnswer={handleChoice}
            isWordSaved={isWordSaved}
            onSaveWord={handleSaveWord}
            stepTitles={textStepTitles}
            onSelectStep={showKeyStep}
          />
        );
      }
      case 'forma':
        return (
          <FormaPhase
            lesson={lesson}
            items={session.items}
            onAnswer={handleChoice}
            onProduce={handleProduction}
            learningProfile={profile.learningProfile}
            onOpenRule={() => openTool('regla')}
          />
        );
      case 'tarea':
        return (
          <TareaPhase
            task={lesson.task}
            messages={taskMessages}
            coveredGoalIds={session.taskGoalIds}
            draft={draft}
            onDraftChange={setDraft}
            onSend={handleSendTask}
            onOpenPhrases={() => openTool('frases')}
            isWordSaved={isWordSaved}
            onSavePhrase={(eu, es) => handleSaveWord({ wordEu: eu, translationEs: es, exampleEu: eu })}
            onGoToRetro={() => goToPhase('retro')}
          />
        );
      case 'retro':
        return (
          <RetroPhase
            noCorrectionsEs={lesson.noCorrectionsEs}
            corrections={session.corrections}
            onReformulate={handleReformulate}
            doubts={session.doubts}
            onAskDoubt={handleAskDoubt}
            askingDoubtId={askingDoubtId}
            hasTaskMessages={session.taskMessages.some((m) => m.sender === 'student')}
            onGoToTask={() => goToPhase('tarea')}
          />
        );
      case 'cierre':
        return (
          <CierrePhase
            vocabulary={lesson.vocabulary}
            theory={lesson.theory}
            onOpenTheorySheet={() => onOpenPrintModal(theorySheetId(lesson.id))}
            sessionObjectives={sessionObjectives}
            onSelfAssess={onSelfAssess}
            summary={summarizeSession(session)}
            isWordSaved={isWordSaved}
            onSaveWord={handleSaveWord}
            lessonHomework={lessonHomework}
            tutorName={tutorName}
            unansweredDoubts={session.doubts.filter((d) => !d.answerEs).length}
            onFinish={(homeworkId) => {
              setHomeworkAfterClass(homeworkId);
              setIsMoodOpen(true);
            }}
          />
        );
    }
  };

  return (
    <div className="plat aula relative space-y-4 pb-16">
      {/* BARRA SUPERIOR: título, objetivos, fases, reloj opcional, pausa y salida */}
      <header className="bg-plat-sun-tint rounded-[28px] p-4 sm:p-5 space-y-4 shadow-plat-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleExit}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-plat-ink bg-plat-surface border border-plat-line rounded-xl hover:border-plat-line-strong shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Salir y guardar
            </button>
            <div className="min-w-0">
              <p className="text-sm text-plat-muted">Clase {lesson.number} · A1 · Con {tutorName}</p>
              <h2 className="font-display text-xl font-bold text-plat-ink leading-tight">
                <span lang="eu">{lesson.titleEu}</span>{' '}
                <span className="font-sans text-base font-normal text-plat-muted">· {lesson.titleEs}</span>
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {session.showClock && (
              <span className="inline-flex items-center gap-1 font-mono text-sm tabular-nums text-plat-ink" aria-label={`Tiempo de clase: ${formatClock(elapsed)}`}>
                <Clock className="w-4 h-4 text-plat-muted" aria-hidden="true" />
                {formatClock(elapsed)}
              </span>
            )}
            <button
              type="button"
              onClick={() => setSession((s) => ({ ...s, showClock: !s.showClock }))}
              className="px-3 py-2 text-sm text-plat-muted hover:text-plat-ink rounded-xl"
              aria-pressed={session.showClock}
            >
              {session.showClock ? 'Ocultar reloj' : 'Mostrar reloj'}
            </button>
            <button
              type="button"
              onClick={() => setIsPaused(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-plat-ur bg-plat-ur-tint border border-plat-ur rounded-xl hover:bg-plat-ur-tint"
            >
              <Pause className="w-4 h-4" aria-hidden="true" />
              Pausa
            </button>
          </div>
        </div>

        {sessionObjectives.length > 0 && (
          <p className="text-sm text-plat-ink">
            <span className="font-semibold">Objetivos de hoy:</span>{' '}
            {sessionObjectives.map((p) => p.objective.canDoEs).join(' · ')}
          </p>
        )}

        <nav aria-label="Fases de la clase">
          <ol className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
            {CLASS_PHASE_IDS.map((id, index) => {
              const isCurrent = id === phaseId;
              const visited = session.visitedPhaseIds.includes(id);
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => goToPhase(id)}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`w-full h-full px-2 py-2 rounded-xl border text-left transition-colors ${
                      isCurrent
                        ? 'bg-plat-menta border-plat-menta-strong text-plat-ink'
                        : visited
                          ? 'bg-plat-menta-tint border-plat-line text-plat-ink hover:border-plat-line-strong'
                          : 'bg-plat-raised border-plat-line text-plat-muted hover:border-plat-line-strong'
                    }`}
                  >
                    <span className="flex items-center gap-1 text-xs tabular-nums opacity-80">
                      {index + 1}
                      {visited && !isCurrent && <Check className="w-3 h-3" aria-label="visitada" />}
                    </span>
                    <span className="block text-sm font-semibold leading-tight">{PHASE_NAMES_ES[id]}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </header>

      {showResumeNotice && (
        <div
          role="status"
          className="p-3 bg-plat-ur-tint border border-plat-ur rounded-2xl flex flex-wrap items-center justify-between gap-3"
        >
          <p className="text-sm text-plat-ink">
            Retomas la clase donde la dejaste: fase {phaseIndex + 1}, {phaseName.toLowerCase()}.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRestart}
              className="px-3 py-1.5 text-sm font-semibold border border-plat-ur rounded-lg bg-plat-raised hover:bg-plat-ur-tint"
            >
              Empezar de cero
            </button>
            <button
              type="button"
              onClick={() => setShowResumeNotice(false)}
              className="p-1.5 text-plat-muted hover:text-plat-ink"
              aria-label="Cerrar aviso"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* ZONA CENTRAL: la actividad en curso */}
        <section
          ref={activityRef}
          aria-label={`Fase ${phaseIndex + 1} de ${CLASS_PHASE_IDS.length}: ${phaseName}`}
          className="lg:col-span-8 bg-plat-raised border border-plat-line rounded-2xl shadow-xs scroll-mt-24"
        >
          <div className="px-4 sm:px-6 pt-4 text-sm text-plat-muted flex flex-wrap gap-x-3 gap-y-1">
            <span className="tabular-nums">
              Fase {phaseIndex + 1} de {CLASS_PHASE_IDS.length}
            </span>
            <span>Unos {lesson.minutes[phaseId]}</span>
          </div>
          <div key={`${sessionKey}-${phaseId}`} className="p-4 sm:p-6">
            {renderPhase()}
          </div>

          {/* ZONA INFERIOR: «No lo entiendo» y navegación entre fases */}
          <footer className="border-t border-plat-line bg-plat-surface rounded-b-2xl p-4 space-y-3">
            {helpLevel > 0 && (
              <div role="status" className="p-3 bg-plat-raised border border-plat-ur rounded-xl space-y-2">
                <p className="text-sm font-semibold text-plat-ur">
                  Ayuda {helpLevel} de {helpSteps.length}
                </p>
                <p className="text-base text-plat-ink leading-relaxed">{helpSteps[helpLevel - 1]}</p>
                <div className="flex flex-wrap gap-2">
                  {helpLevel < helpSteps.length && (
                    <button
                      type="button"
                      onClick={() => setHelpLevel((l) => l + 1)}
                      className="px-3 py-1.5 text-sm font-semibold border border-plat-ur rounded-lg hover:bg-plat-ur-tint"
                    >
                      Sigo sin entenderlo
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setHelpLevel(0)}
                    className="px-3 py-1.5 text-sm text-plat-muted hover:text-plat-ink"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setHelpLevel((l) => (l === 0 ? 1 : l))}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-plat-ur bg-plat-raised border border-plat-ur rounded-xl hover:bg-plat-ur-tint"
              >
                <HelpCircle className="w-4 h-4" aria-hidden="true" />
                No lo entiendo
              </button>
              <div className="flex items-center gap-2">
                {prevPhaseId && (
                  <button
                    type="button"
                    onClick={() => (previousKeyStep !== null ? showKeyStep(previousKeyStep) : goToPhase(prevPhaseId))}
                    className="px-3 py-2 text-sm text-plat-muted hover:text-plat-ink"
                  >
                    Anterior
                  </button>
                )}
                {nextPhaseId && (
                  <button
                    type="button"
                    onClick={goForward}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-plat-menta hover:brightness-95 text-plat-ink rounded-xl"
                  >
                    Siguiente:{' '}
                    {hasMoreSentences
                      ? 'otra frase'
                      : isBeforeText
                        ? textStepTitles[session.keyStep + 1]
                        : PHASE_NAMES_ES[nextPhaseId]}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </footer>
        </section>

        {/* PANEL LATERAL: herramientas plegadas */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto rounded-2xl">
          <ClassroomTools
            lesson={lesson}
            openToolId={openToolId}
            onToggleTool={toggleTool}
            phaseId={phaseId}
            isWordSaved={isWordSaved}
            onSaveWord={handleSaveWord}
            notes={notes}
            onChangeNotes={handleChangeNotes}
            onPrintDiary={() => onOpenPrintModal('sheet-diario-clase')}
            onInsertPhrase={handleInsertPhrase}
            draft={draft}
            doubts={session.doubts}
            onAddDoubt={handleAddDoubt}
            corrections={session.corrections}
            practiceReview={practiceReview}
          />
        </aside>
      </div>

      {/* PAUSA: congela el reloj y conserva el punto exacto */}
      {isPaused && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-title"
          className="fixed inset-0 z-40 bg-plat-ink/80 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-plat-surface border border-plat-ink rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 id="pause-title" className="font-display text-2xl font-bold text-plat-ink">
              Pausa
            </h3>
            <p className="text-base text-plat-ink leading-relaxed">
              Estás en la fase {phaseIndex + 1}, {phaseName.toLowerCase()}. Al volver, sigues en el mismo punto.
            </p>
            <p className="text-sm text-plat-muted">
              Si te ayuda, aparta la vista de la pantalla unos segundos o levántate un momento.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleExit}
                className="px-3 py-2 text-sm text-plat-muted hover:text-plat-ink"
              >
                Salir y guardar
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => setIsPaused(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-plat-menta hover:brightness-95 text-plat-ink text-sm font-semibold rounded-xl"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                Continuar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REGISTRO DE ÁNIMO AL TERMINAR LA CLASE */}
      <MoodCheckInModal
        isOpen={isMoodOpen}
        lessonTopic={lesson.titleEs}
        completedSprintsCount={practiceChoices.filter((item) => isItemFinished(session.items[item.id])).length}
        totalSprintsCount={practiceChoices.length}
        onCancel={() => setIsMoodOpen(false)}
        onConfirmFinish={handleConfirmFinish}
      />
    </div>
  );
};
