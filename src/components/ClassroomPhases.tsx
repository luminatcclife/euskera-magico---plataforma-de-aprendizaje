/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Las seis fases de la sesión del aula (ver classSession.ts). Cada fase muestra una sola
 * actividad; en las listas de preguntas solo aparece la siguiente cuando se termina la anterior.
 */

import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookmarkPlus, Check, Mic, MicOff, RefreshCw, Send } from 'lucide-react';
import { ChatMessage, LearningProfileMode, MessageAdjustment, MoodCheckInEntry } from '../types';
import {
  ClassDoubt,
  CollectedCorrection,
  ISSUE_PROMPTS,
  ItemAttemptState,
  SessionSummary,
  getCorrectionSecondHint,
  isItemFinished,
  normalizeAnswer,
} from '../utils/classSession';
import {
  ChoiceItem,
  ClassLesson,
  DiscoveryCell,
  KeyExpressionGroup,
  LessonTask,
  ModelSentence,
  ProductionItem,
} from '../utils/lessons/types';
import {
  ObjectiveProgress,
  SELF_ASSESSMENT_OPTIONS,
  SelfAssessmentRating,
} from '../utils/courseObjectives';
import { ClassStartHomework, HomeworkTask, getMinutes, shortTaskTitle } from '../utils/homework';
import { getInternalSpeechProtocol } from '../utils/neuroAdaptive';
import { hasBasqueVoice, isSpeechSupported, speakBasque } from '../utils/speechSynthesis';
import {
  ChangedWords,
  ChoiceQuestionCard,
  Disclosure,
  FeedbackBox,
  Notice,
  ProductionCard,
  SpeakButton,
  useBasqueDictation,
} from './ClassroomShared';
import { toReadingGuide, transcribeWord } from '../utils/euskeraPhonetics';
import { BiokLegend, BiokText } from './BiokText';
import { LessonTheorySection } from './LessonTheory';
import { ObjectiveStatusChip, describeCalibration } from './ObjectivesPanel';
import { SaveWordInput } from './ClassroomTools';
import { HomeworkReviewPanel } from './HomeworkReviewPanel';

/** Cuántos elementos mostrar: los terminados y el primero sin terminar. */
function countVisible(ids: string[], items: Record<string, ItemAttemptState>): number {
  const firstOpen = ids.findIndex((id) => !isItemFinished(items[id]));
  return firstOpen === -1 ? ids.length : firstOpen + 1;
}

const PhaseIntro: React.FC<{ eyebrow: string; title: string; children?: React.ReactNode }> = ({
  eyebrow,
  title,
  children,
}) => (
  <div className="space-y-1">
    <p className="text-sm font-semibold uppercase tracking-wide text-plat-menta-strong">{eyebrow}</p>
    <h3 className="font-display text-2xl text-plat-ink leading-snug">{title}</h3>
    {children && <div className="text-base text-plat-muted leading-relaxed">{children}</div>}
  </div>
);

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h4 className="text-base font-semibold text-plat-ink">{children}</h4>
);

/* ================================================================== */
/* 1. Inicio                                                           */
/* ================================================================== */

interface PendingHomeworkProps {
  tasks: HomeworkTask[];
  onOpen: (taskId: string) => void;
  onMove: (taskIds: string[]) => void;
  onArchive: (taskIds: string[]) => void;
}

/** Lo que está sin entregar: se dice una sola vez y decide el alumno. */
const PendingHomework: React.FC<PendingHomeworkProps> = ({ tasks, onOpen, onMove, onArchive }) => {
  const [decisionEs, setDecisionEs] = useState<string | null>(null);
  if (decisionEs) {
    return (
      <p role="status" className="p-4 bg-plat-surface border border-plat-line rounded-2xl text-base text-plat-ink">
        {decisionEs}
      </p>
    );
  }
  if (tasks.length === 0) return null;
  const ids = tasks.map((t) => t.id);
  const isOne = tasks.length === 1;
  const buttonClass =
    'px-4 py-2 text-sm font-semibold rounded-xl border border-plat-line-strong bg-plat-raised text-plat-ink hover:border-plat-menta-strong';
  return (
    <section aria-label="Deberes sin entregar" className="p-4 bg-plat-surface border border-plat-line rounded-2xl space-y-3">
      <p className="text-base text-plat-ink leading-relaxed">
        {isOne ? `Tienes sin entregar «${shortTaskTitle(tasks[0])}».` : `Tienes ${tasks.length} deberes sin entregar.`} Sin
        entregar no puedo corregirlos, y esos fallos no se repasan. ¿Qué prefieres?
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onOpen(ids[0])} className={buttonClass}>
          Hacerlos ahora
        </button>
        <button
          type="button"
          onClick={() => {
            onMove(ids);
            setDecisionEs('Hecho: los tienes en «Deberes» con una semana más. Seguimos con la clase.');
          }}
          className={buttonClass}
        >
          Moverlos una semana
        </button>
        <button
          type="button"
          onClick={() => {
            onArchive(ids);
            setDecisionEs('De acuerdo, los dejamos. Si cambias de idea, siguen en «Deberes». Seguimos con la clase.');
          }}
          className={buttonClass}
        >
          Dejarlos
        </button>
      </div>
      <p className="text-sm text-plat-muted">Solo te lo digo ahora. También puedes seguir con la clase sin decidir nada.</p>
    </section>
  );
};

interface InicioPhaseProps {
  tutorName: string;
  homework: HomeworkTask[];
  startHomework: ClassStartHomework;
  onOpenHomework: (taskId: string) => void;
  onMoveHomework: (taskIds: string[]) => void;
  onArchiveHomework: (taskIds: string[]) => void;
  lesson: ClassLesson;
  studentName: string;
  isRepeat: boolean;
  sessionObjectives: ObjectiveProgress[];
  latestMood: MoodCheckInEntry | null;
  items: Record<string, ItemAttemptState>;
  onAnswer: (item: ChoiceItem, optionId: string) => void;
}

export const InicioPhase: React.FC<InicioPhaseProps> = ({
  lesson,
  studentName,
  isRepeat,
  sessionObjectives,
  latestMood,
  items,
  onAnswer,
  tutorName,
  homework,
  startHomework,
  onOpenHomework,
  onMoveHomework,
  onArchiveHomework,
}) => {
  const questions = lesson.retrievalOnlyOnRepeat && !isRepeat ? [] : lesson.retrieval;
  const visible = countVisible(
    questions.map((q) => q.id),
    items
  );
  const finishedAll = questions.every((q) => isItemFinished(items[q.id]));
  const needsCalm = latestMood?.moodId === 'cansado' || latestMood?.moodId === 'saturado';
  return (
    <div className="space-y-6">
      <PhaseIntro eyebrow="Hasiera · Inicio" title={studentName ? `Kaixo, ${studentName}!` : 'Kaixo!'}>
        {lesson.introEs}
      </PhaseIntro>

      {startHomework.toDiscuss.map((task) => (
        <section
          key={task.id}
          aria-label={`Corrección de los deberes: ${shortTaskTitle(task)}`}
          className="p-4 sm:p-5 bg-plat-raised border border-plat-line-strong rounded-2xl space-y-3"
        >
          <SectionTitle>
            {tutorName}: antes de empezar, te cuento cómo te han salido los deberes «{shortTaskTitle(task)}»
          </SectionTitle>
          <HomeworkReviewPanel task={task} allTasks={homework} isSummary />
        </section>
      ))}
      <PendingHomework
        tasks={startHomework.toRemind}
        onOpen={onOpenHomework}
        onMove={onMoveHomework}
        onArchive={onArchiveHomework}
      />

      {sessionObjectives.length > 0 && (
        <section aria-label="Objetivos de hoy" className="space-y-2">
          <SectionTitle>Al terminar, podrás:</SectionTitle>
          <ul className="space-y-2">
            {sessionObjectives.map((progress) => (
              <li key={progress.objective.id} className="p-3 bg-plat-surface border border-plat-line rounded-xl space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <ObjectiveStatusChip status={progress.status} />
                  <span className="text-base text-plat-ink">{progress.objective.canDoEs}</span>
                </div>
                <p className="font-serif text-base text-plat-ink" lang="eu">
                  {progress.objective.exampleEu}{' '}
                  <span className="font-sans text-sm text-plat-muted">· {progress.objective.exampleEs}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {needsCalm && (
        <p className="p-3 bg-plat-ur-tint border border-plat-ur rounded-xl text-sm text-plat-ink">
          La última clase terminó con cansancio. Hoy no hay cuenta atrás: ve a tu ritmo y usa «Pausa» cuando lo necesites.
        </p>
      )}

      {lesson.number === 1 && !isRepeat && (
        <p className="p-3 bg-plat-surface border border-plat-line rounded-xl text-sm text-plat-ink">
          Es tu primera clase: todavía no hay nada que recordar. En las próximas, aquí empezarás con dos o tres preguntas
          sobre la clase anterior.
        </p>
      )}
      {questions.length > 0 && (
        <section aria-label="Recuerda la clase anterior" className="space-y-3">
          <SectionTitle>{lesson.retrievalOnlyOnRepeat ? 'Recuerda esta clase' : 'Recuerda la clase anterior'}</SectionTitle>
          <p className="text-sm text-plat-muted">
            Intenta responder de memoria, sin mirar las herramientas: recordar es lo que más ayuda a retener.
          </p>
          {questions.slice(0, visible).map((q, index) => (
            <ChoiceQuestionCard
              key={q.id}
              item={q}
              number={index + 1}
              state={items[q.id]}
              onAnswer={(optionId) => onAnswer(q, optionId)}
            />
          ))}
          {finishedAll && <p className="text-sm text-plat-menta-strong font-semibold">Hecho. Sigue con el texto.</p>}
        </section>
      )}
    </div>
  );
};

/* ================================================================== */
/* 2. Texto modelo                                                     */
/* ================================================================== */

const KeyExpressionList: React.FC<{ group: KeyExpressionGroup }> = ({ group }) => (
  <>
    <ul className="grid gap-2 sm:grid-cols-2">
      {group.items.map((item) => (
        <li
          key={item.eu}
          className="p-3 bg-plat-surface border border-plat-line rounded-xl flex items-start justify-between gap-2"
        >
          <div>
            <p className="font-serif text-xl text-plat-ink" lang="eu">
              {item.eu}
            </p>
            <p className="text-base text-plat-ink">{item.es}</p>
            {item.useEs && <p className="text-sm text-plat-muted">{item.useEs}</p>}
          </div>
          <SpeakButton text={item.eu} />
        </li>
      ))}
    </ul>
    {group.noteEs && <p className="text-sm text-plat-ink">{group.noteEs}</p>}
  </>
);

const cleanWord = (word: string) => word.replace(/[.,!?¡¿]/g, '');

interface TextStepsNavProps {
  /** Títulos de las pantallas, en orden (getTextSteps). */
  titles: string[];
  step: number;
  onSelect: (step: number) => void;
}

/** Pasos de la fase del texto, siempre a la vista: se puede ir a cualquiera y volver. */
const TextStepsNav: React.FC<TextStepsNavProps> = ({ titles, step, onSelect }) => (
  <nav aria-label="Pasos del texto">
    <ol className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
      {titles.map((title, index) => {
        const isCurrent = index === step;
        return (
          <li key={title} className="flex">
            <button
              type="button"
              onClick={() => onSelect(index)}
              aria-current={isCurrent ? 'step' : undefined}
              className={`w-full px-3 py-2 text-sm text-left rounded-xl border ${
                isCurrent
                  ? 'bg-plat-menta border-plat-menta-strong text-plat-ink font-semibold'
                  : 'bg-plat-raised border-plat-line-strong text-plat-ink hover:border-plat-menta-strong'
              }`}
            >
              {index + 1}. {title}
            </button>
          </li>
        );
      })}
    </ol>
  </nav>
);

/** «Antes de leer»: un grupo de expresiones por pantalla. */
export const KeyExpressionsStep: React.FC<TextStepsNavProps & { group: KeyExpressionGroup }> = ({ group, ...nav }) => (
  <div className="space-y-4">
    <TextStepsNav {...nav} />
    <PhaseIntro eyebrow="Testua · Antes de leer" title={group.titleEs}>
      {group.introEs}
    </PhaseIntro>
    <KeyExpressionList group={group} />
  </div>
);

/** Una frase con cada palabra encima de su significado y lo que hace falta para entenderla. */
const SentenceExplanation: React.FC<{ sentence: ModelSentence }> = ({ sentence }) => (
  <>
    {sentence.words.length > 1 && (
      <dl className="flex flex-wrap gap-2">
        {sentence.words.map((word, index) => (
          <div key={index} className="px-2.5 py-1.5 bg-plat-raised border border-plat-line rounded-lg">
            <dt className="font-serif text-lg leading-tight text-plat-ink" lang="eu">
              <BiokText text={cleanWord(word.eu)} />
            </dt>
            <dd className="text-sm text-plat-muted">{word.es}</dd>
          </div>
        ))}
      </dl>
    )}
    <p className="text-base text-plat-ink leading-relaxed">{sentence.explainEs}</p>
    {sentence.whyEs && (
      <Disclosure summary="El porqué">
        <p>{sentence.whyEs}</p>
      </Disclosure>
    )}
  </>
);

interface SentencesStepProps extends TextStepsNavProps {
  sentences: ModelSentence[];
  /** Última frase abierta: las siguientes aún no se ven. */
  lastOpen: number;
}

/**
 * «Frase a frase»: el texto explicado antes de leerlo seguido y de cualquier pregunta. Solo hay una frase
 * desplegada; las anteriores se quedan arriba, con su traducción, y se pueden volver a abrir.
 */
export const SentencesStep: React.FC<SentencesStepProps> = ({ sentences, lastOpen, ...nav }) => {
  const [expanded, setExpanded] = useState(lastOpen);
  const currentRef = useRef<HTMLLIElement | null>(null);
  const previousOpen = useRef(lastOpen);
  useEffect(() => {
    if (previousOpen.current === lastOpen) return;
    previousOpen.current = lastOpen;
    setExpanded(lastOpen);
    currentRef.current?.focus({ preventScroll: true });
    currentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [lastOpen]);

  return (
    <div className="space-y-4">
      <TextStepsNav {...nav} />
      <PhaseIntro eyebrow="Testua · Antes de leer" title="Frase a frase">
        Esto es lo que vas a leer después, explicado. No hay que memorizar nada.
      </PhaseIntro>
      <ol className="space-y-2">
        {sentences.slice(0, lastOpen + 1).map((sentence, index) => {
          const isExpanded = index === expanded;
          return (
            <li
              key={sentence.id}
              ref={index === lastOpen ? currentRef : undefined}
              tabIndex={-1}
              aria-label={`Frase ${index + 1} de ${sentences.length}`}
              className={`rounded-xl border outline-none ${
                isExpanded ? 'p-4 bg-plat-surface border-plat-line-strong space-y-3' : 'px-4 py-2 bg-plat-raised border-plat-line'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  {sentence.speaker && <p className="text-sm font-semibold text-plat-muted">{sentence.speaker}</p>}
                  <p className={`font-serif text-plat-ink ${isExpanded ? 'text-2xl' : 'text-lg'}`} lang="eu">
                    <BiokText text={sentence.eu} />
                  </p>
                  <p className={isExpanded ? 'text-base text-plat-ink' : 'text-sm text-plat-muted'}>{sentence.es}</p>
                </div>
                <span className="flex items-center shrink-0">
                  {!isExpanded && (
                    <button
                      type="button"
                      onClick={() => setExpanded(index)}
                      aria-label={`Ver la explicación de «${sentence.eu}»`}
                      className="px-2 py-1 text-sm text-plat-ur hover:underline"
                    >
                      Ver
                    </button>
                  )}
                  <SpeakButton text={sentence.eu} />
                </span>
              </div>
              {isExpanded && <SentenceExplanation sentence={sentence} />}
            </li>
          );
        })}
      </ol>
      <BiokLegend texts={sentences.slice(0, lastOpen + 1).map((s) => s.eu)} />
      <p className="text-sm text-plat-muted">
        {lastOpen + 1 < sentences.length
          ? `Frase ${lastOpen + 1} de ${sentences.length}`
          : 'Ya las tienes todas. Ahora, léelas seguidas.'}
      </p>
    </div>
  );
};

interface InputPhaseProps {
  lesson: ClassLesson;
  items: Record<string, ItemAttemptState>;
  onAnswer: (item: ChoiceItem, optionId: string) => void;
  isWordSaved: (wordEu: string) => boolean;
  onSaveWord: (input: SaveWordInput) => void;
  /** Pantallas de la fase; el texto es la última. */
  stepTitles: string[];
  onSelectStep: (step: number) => void;
}

export const InputPhase: React.FC<InputPhaseProps> = ({
  lesson,
  items,
  onAnswer,
  isWordSaved,
  onSaveWord,
  stepTitles,
  onSelectStep,
}) => {
  const { modelText, comprehension } = lesson;
  const [slow, setSlow] = useState(false);
  const [selected, setSelected] = useState<{ sentenceId: string; index: number } | null>(null);
  const [translated, setTranslated] = useState<string[]>([]);
  const [voiceNote] = useState(() => isSpeechSupported() && !hasBasqueVoice());
  const visible = countVisible(
    comprehension.map((q) => q.id),
    items
  );

  const toggleTranslation = (id: string) =>
    setTranslated((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="space-y-6">
      <TextStepsNav titles={stepTitles} step={stepTitles.length - 1} onSelect={onSelectStep} />
      <PhaseIntro eyebrow="Testua · Texto" title={`${modelText.titleEu} · ${modelText.titleEs}`}>
        {modelText.introEs}
      </PhaseIntro>

      <div className="flex flex-wrap items-center gap-3">
        {isSpeechSupported() && (
          <button
            type="button"
            onClick={() =>
              speakBasque(
                modelText.sentences.map((s) => s.eu).join(' '),
                undefined,
                { slow }
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold border border-plat-line-strong rounded-xl hover:border-plat-menta-strong hover:text-plat-menta-strong"
          >
            Escuchar todo el texto
          </button>
        )}
        <label className="inline-flex items-center gap-2 text-sm text-plat-ink cursor-pointer">
          <input type="checkbox" checked={slow} onChange={(e) => setSlow(e.target.checked)} />
          Más despacio
        </label>
      </div>
      {voiceNote && (
        <p className="text-sm text-plat-muted">
          Este navegador no tiene voz en euskera: el audio usa una voz castellana y es solo orientativo.
        </p>
      )}

      <article lang="eu" className="space-y-3">
        {modelText.sentences.map((sentence) => {
          const selectedWord =
            selected?.sentenceId === sentence.id ? sentence.words[selected.index] : null;
          const isTranslated = translated.includes(sentence.id);
          return (
            <div key={sentence.id} className="p-3 bg-plat-surface border border-plat-line rounded-xl space-y-2">
              <div className="flex items-start justify-between gap-2">
                <p className="font-serif text-xl leading-relaxed text-plat-ink">
                  {sentence.speaker && (
                    <span className="block font-sans text-sm font-semibold text-plat-muted">{sentence.speaker}</span>
                  )}
                  {sentence.words.map((word, index) => {
                    const isSelected = selected?.sentenceId === sentence.id && selected.index === index;
                    return (
                      <React.Fragment key={`${sentence.id}-${index}`}>
                        <button
                          type="button"
                          onClick={() => setSelected(isSelected ? null : { sentenceId: sentence.id, index })}
                          aria-pressed={isSelected}
                          className={`rounded px-0.5 underline decoration-dotted decoration-plat-line-strong underline-offset-4 hover:bg-plat-raised ${
                            isSelected ? 'bg-plat-raised text-plat-ur' : ''
                          }`}
                        >
                          <BiokText text={word.eu} />
                        </button>{' '}
                      </React.Fragment>
                    );
                  })}
                </p>
                <SpeakButton text={sentence.eu} slow={slow} />
              </div>
              {selectedWord && (
                <div lang="es" className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-serif font-semibold" lang="eu">
                    {cleanWord(selectedWord.eu)}
                  </span>
                  <span className="text-plat-muted">· {selectedWord.es}</span>
                  <span
                    className="font-mono text-plat-muted"
                    title={`Se lee: ${toReadingGuide(selectedWord.eu)}`}
                    aria-label={`Pronunciación: ${toReadingGuide(selectedWord.eu)}`}
                  >
                    {transcribeWord(selectedWord.eu)}
                  </span>
                  <SpeakButton text={cleanWord(selectedWord.eu)} slow={slow} />
                  <button
                    type="button"
                    disabled={isWordSaved(cleanWord(selectedWord.eu))}
                    onClick={() =>
                      onSaveWord({
                        wordEu: cleanWord(selectedWord.eu),
                        translationEs: selectedWord.es,
                        exampleEu: sentence.eu,
                      })
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-sm text-plat-muted hover:text-plat-menta-strong disabled:text-plat-menta-strong disabled:font-semibold"
                  >
                    {isWordSaved(cleanWord(selectedWord.eu)) ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" /> Guardada
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-4 h-4" aria-hidden="true" /> Guardar en mi glosario
                      </>
                    )}
                  </button>
                </div>
              )}
              <button
                type="button"
                lang="es"
                onClick={() => toggleTranslation(sentence.id)}
                aria-expanded={isTranslated}
                className="text-sm text-plat-ur hover:underline"
              >
                {isTranslated ? sentence.es : 'Traducir'}
              </button>
            </div>
          );
        })}
      </article>
      <BiokLegend texts={modelText.sentences.map((s) => s.eu)} />

      <section aria-label="Comprensión" className="space-y-3">
        <SectionTitle>¿Lo has entendido?</SectionTitle>
        {comprehension.slice(0, visible).map((q, index) => (
          <ChoiceQuestionCard
            key={q.id}
            item={q}
            number={index + 1}
            state={items[q.id]}
            onAnswer={(optionId) => onAnswer(q, optionId)}
          />
        ))}
      </section>
    </div>
  );
};

/* ================================================================== */
/* 3. La regla                                                         */
/* ================================================================== */

interface FormaPhaseProps {
  lesson: ClassLesson;
  items: Record<string, ItemAttemptState>;
  onAnswer: (item: ChoiceItem, optionId: string) => void;
  onProduce: (item: ProductionItem, answer: string) => void;
  learningProfile: LearningProfileMode;
  onOpenRule: () => void;
}

const DiscoveryText: React.FC<{ cell: DiscoveryCell }> = ({ cell }) => {
  // La última aparición: en «irakaslea» se destaca la -a del final, no la primera «a»
  const start = cell.strong ? cell.text.lastIndexOf(cell.strong) : -1;
  if (!cell.strong || start === -1) return <>{cell.text}</>;
  return (
    <>
      {cell.text.slice(0, start)}
      <strong className="text-plat-ur">{cell.strong}</strong>
      {cell.text.slice(start + cell.strong.length)}
    </>
  );
};

/** Preguntas para razonar antes de contestar. Desaparecen al resolver el ejercicio. */
const ThinkSteps: React.FC<{ steps: string[]; defaultOpen: boolean }> = ({ steps, defaultOpen }) => (
  <Disclosure summary="Pensarlo paso a paso" defaultOpen={defaultOpen}>
    <ol className="space-y-1 list-decimal pl-5">
      {steps.map((step) => (
        <li key={step}>{step}</li>
      ))}
    </ol>
  </Disclosure>
);

export const FormaPhase: React.FC<FormaPhaseProps> = ({
  lesson,
  items,
  onAnswer,
  onProduce,
  learningProfile,
  onOpenRule,
}) => {
  const { discovery, ruleCard, sounds, practice, production, extension } = lesson;
  const discovered = isItemFinished(items[discovery.id]);
  const practiceIds = [...practice, ...production].map((item) => item.id);
  const visible = countVisible(practiceIds, items);
  const practiceDone = practiceIds.every((id) => isItemFinished(items[id]));
  const thinkAloudOpen = learningProfile !== 'estandar';

  return (
    <div className="space-y-6">
      <PhaseIntro eyebrow="Araua · La regla" title={lesson.formTitleEs}>
        Primero descubre la regla en el texto; después practícala. Si fallas, verás una pista antes de la solución.
      </PhaseIntro>

      <section aria-label="Descubre la regla" className="space-y-3">
        <SectionTitle>1. Descubre la regla</SectionTitle>
        <div className="overflow-x-auto">
          <table className="w-full text-left border border-plat-line rounded-xl overflow-hidden">
            <caption className="sr-only">{discovery.table.captionEs}</caption>
            <thead className="bg-plat-surface text-sm text-plat-muted">
              <tr>
                {discovery.table.headersEs.map((header) => (
                  <th key={header} scope="col" className="px-3 py-2 font-semibold">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-plat-line">
              {discovery.table.rows.map((row) => (
                <tr key={row[0].text}>
                  {row.map((cell) => (
                    <td
                      key={cell.text}
                      lang={cell.lang}
                      className={`px-3 py-2 ${cell.lang === 'eu' ? 'font-serif text-lg' : 'text-base text-plat-muted'}`}
                    >
                      <DiscoveryText cell={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ChoiceQuestionCard
          item={discovery}
          state={items[discovery.id]}
          onAnswer={(optionId) => onAnswer(discovery, optionId)}
        />
        {discovered && (
          <div className="p-4 bg-plat-surface border border-plat-line rounded-2xl space-y-2">
            {discovery.noticeEs && <p className="text-sm text-plat-ink">{discovery.noticeEs}</p>}
            <ul className="space-y-1">
              {ruleCard.points.map((point) => (
                <li key={point.labelEs} className="text-base">
                  <strong>{point.labelEs}:</strong>{' '}
                  <span className="font-serif" lang="eu">
                    {point.exampleEu}
                  </span>
                </li>
              ))}
            </ul>
            <button type="button" onClick={onOpenRule} className="text-sm font-semibold text-plat-ur hover:underline">
              Abrir la ficha de la regla
            </button>
          </div>
        )}
      </section>

      {discovered && sounds.length > 0 && (
        <section aria-label="Los sonidos" className="space-y-3">
          <SectionTitle>{sounds.length === 1 ? 'Un sonido' : 'Los sonidos'}</SectionTitle>
          <p className="text-sm text-plat-muted">
            Escucha y repite en voz alta. No se puntúa.
            {isSpeechSupported() &&
              !hasBasqueVoice() &&
              ' Este navegador no tiene voz en euskera y la castellana no hace bien estos sonidos: fíate de la descripción.'}
          </p>
          <ul className="space-y-2">
            {sounds.map((sound) => (
              <li key={sound.letter} className="p-3 bg-plat-surface border border-plat-line rounded-xl space-y-1">
                <p className="text-base text-plat-ink">
                  <strong className="font-serif text-lg text-plat-ur" lang="eu">
                    {sound.letter}
                  </strong>{' '}
                  · {sound.howEs}
                </p>
                <p className="flex flex-wrap gap-x-4" lang="eu">
                  {sound.words.map((word) => (
                    <span key={word} className="inline-flex items-center gap-1 font-serif text-lg">
                      {word}
                      <SpeakButton text={word} />
                    </span>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {discovered && (
        <section aria-label="Practica" className="space-y-3">
          <SectionTitle>2. Practica</SectionTitle>
          {practice.slice(0, visible).map((item, index) => {
            const steps =
              item.thinkStepsEs ??
              (item.sprintId ? getInternalSpeechProtocol(item.sprintId).steps.map((s) => s.privateSpeechPhrase) : undefined);
            return (
              <ChoiceQuestionCard
                key={item.id}
                item={item}
                number={index + 1}
                state={items[item.id]}
                onAnswer={(optionId) => onAnswer(item, optionId)}
              >
                {steps && !isItemFinished(items[item.id]) && <ThinkSteps steps={steps} defaultOpen={thinkAloudOpen} />}
              </ChoiceQuestionCard>
            );
          })}
          {production.slice(0, Math.max(0, visible - practice.length)).map((item, index) => (
            <ProductionCard
              key={item.id}
              item={item}
              number={practice.length + index + 1}
              state={items[item.id]}
              onSubmit={(answer) => onProduce(item, answer)}
            >
              {item.thinkStepsEs && !isItemFinished(items[item.id]) && (
                <ThinkSteps steps={item.thinkStepsEs} defaultOpen={thinkAloudOpen} />
              )}
            </ProductionCard>
          ))}
        </section>
      )}

      {practiceDone && (
        <section aria-label="Para ir más allá" className="space-y-3">
          <SectionTitle>3. Para ir más allá (opcional)</SectionTitle>
          <Disclosure
            summary="Un reto sobre cómo funciona el euskera"
            defaultOpen={learningProfile === 'tdah_altas_capacidades'}
          >
            <ChoiceQuestionCard
              item={extension}
              state={items[extension.id]}
              onAnswer={(optionId) => onAnswer(extension, optionId)}
            />
          </Disclosure>
        </section>
      )}
    </div>
  );
};

/* ================================================================== */
/* 4. Tarea                                                            */
/* ================================================================== */

/** Forma habitual dentro de la respuesta de la profesora. Sin rojo: es un ajuste, no una nota. */
const AdjustmentNote: React.FC<{ adjustment: MessageAdjustment }> = ({ adjustment }) => (
  <Notice kind="revisa">
    <div>
      <p className="text-sm text-plat-muted">Forma habitual</p>
      <p className="font-serif text-lg font-semibold flex items-center gap-1" lang="eu">
        <span>
          <ChangedWords text={adjustment.suggested} comparedTo={adjustment.original} />
        </span>
        <SpeakButton text={adjustment.suggested} />
      </p>
    </div>
    <p>{adjustment.explanationEs}</p>
    <Disclosure summary="El porqué">
      <p>{adjustment.whyEs}</p>
      <p className="text-sm text-plat-muted">{adjustment.sourceLabel}</p>
    </Disclosure>
  </Notice>
);

const TutorBubble: React.FC<{
  message: ChatMessage;
  isSaved: boolean;
  onSave: () => void;
}> = ({ message, isSaved, onSave }) => {
  const [showEs, setShowEs] = useState(false);
  return (
    <div className="flex flex-col items-start">
      <div className="max-w-[92%] p-4 bg-plat-surface border border-plat-line rounded-2xl space-y-1.5">
        {message.adjustment && <AdjustmentNote adjustment={message.adjustment} />}
        {message.noteKind && message.noteEs && (
          <Notice kind={message.noteKind}>
            <p>{message.noteEs}</p>
          </Notice>
        )}
        <div className="flex items-start justify-between gap-2">
          <p className="font-serif text-lg font-semibold text-plat-ink" lang="eu">
            <BiokText text={message.text} />
          </p>
          <span className="flex items-center shrink-0">
            <SpeakButton text={message.text} />
            <SpeakButton text={message.text} slow label="Más despacio" className="opacity-70" />
            <button
              type="button"
              onClick={onSave}
              disabled={isSaved}
              className="p-1.5 rounded-lg text-plat-muted hover:text-plat-menta-strong disabled:text-plat-menta-strong"
              aria-label={isSaved ? 'Frase guardada en el glosario' : 'Guardar la frase en el glosario'}
              title={isSaved ? 'Guardada' : 'Guardar en el glosario'}
            >
              {isSaved ? <Check className="w-4 h-4" aria-hidden="true" /> : <BookmarkPlus className="w-4 h-4" aria-hidden="true" />}
            </button>
          </span>
        </div>
        {message.translation && (
          <button
            type="button"
            onClick={() => setShowEs((v) => !v)}
            aria-expanded={showEs}
            className="text-sm text-plat-ur hover:underline text-left"
          >
            {showEs ? message.translation : 'Traducir'}
          </button>
        )}
        {message.noteEs && !message.noteKind && (
          <p className="pt-1.5 border-t border-plat-line text-sm text-plat-ink">{message.noteEs}</p>
        )}
      </div>
    </div>
  );
};

interface TareaPhaseProps {
  task: LessonTask;
  messages: ChatMessage[];
  coveredGoalIds: string[];
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: () => void;
  onOpenPhrases: () => void;
  isWordSaved: (wordEu: string) => boolean;
  onSavePhrase: (eu: string, es: string) => void;
  onGoToRetro: () => void;
}

export const TareaPhase: React.FC<TareaPhaseProps> = ({
  task,
  messages,
  coveredGoalIds,
  draft,
  onDraftChange,
  onSend,
  onOpenPhrases,
  isWordSaved,
  onSavePhrase,
  onGoToRetro,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastAnswerRef = useRef<HTMLDivElement>(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const dictation = useBasqueDictation((text) =>
    onDraftChange(draftRef.current ? `${draftRef.current} ${text}` : text)
  );
  const isComplete = task.goals.every((g) => coveredGoalIds.includes(g.id));

  useEffect(() => {
    // Arriba queda lo último que ha escrito el alumno: así se ven juntos su frase y el principio del aviso
    const box = scrollRef.current;
    const lastAnswer = lastAnswerRef.current;
    if (!box) return;
    const top = lastAnswer
      ? box.scrollTop + lastAnswer.getBoundingClientRect().top - box.getBoundingClientRect().top - 12
      : box.scrollHeight;
    box.scrollTo({ top, behavior: 'smooth' });
  }, [messages.length]);

  return (
    <div className="space-y-5">
      <PhaseIntro eyebrow="Ataza · Tarea" title={task.titleEs}>
        {task.instructionsEs}
      </PhaseIntro>

      <section aria-label="Qué tienes que hacer" className="space-y-2">
        <SectionTitle>{task.goalsTitleEs}</SectionTitle>
        <ul className="space-y-1">
          {task.goals.map((goal) => {
            const done = coveredGoalIds.includes(goal.id);
            return (
              <li key={goal.id} className="flex items-center gap-2 text-base">
                <span
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                    done ? 'bg-plat-menta border-plat-menta-strong text-plat-ink' : 'border-plat-line-strong'
                  }`}
                  aria-hidden="true"
                >
                  {done && <Check className="w-3.5 h-3.5" />}
                </span>
                <span className={done ? 'text-plat-menta-strong' : 'text-plat-ink'}>
                  {goal.labelEs}
                  <span className="sr-only">{done ? ' (hecho)' : ' (pendiente)'}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <div
        ref={scrollRef}
        className="h-[360px] overflow-y-auto p-4 bg-plat-raised border border-plat-line rounded-2xl space-y-3"
        aria-live="polite"
      >
        {messages.map((message) =>
          message.sender === 'tutor' ? (
            <TutorBubble
              key={message.id}
              message={message}
              isSaved={isWordSaved(message.text)}
              onSave={() => onSavePhrase(message.text, message.translation ?? '')}
            />
          ) : (
            <div key={message.id} ref={lastAnswerRef} className="flex justify-end">
              <p className="max-w-[85%] px-4 py-3 bg-plat-menta text-plat-ink rounded-2xl font-serif text-lg" lang="eu">
                {message.text}
              </p>
            </div>
          )
        )}
      </div>
      <BiokLegend texts={messages.filter((m) => m.sender === 'tutor').map((m) => m.text)} />

      {isComplete && (
        <div className="p-3 bg-plat-menta-tint border border-plat-menta-strong rounded-xl flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-plat-ink">{task.doneEs}</p>
          <button
            type="button"
            onClick={onGoToRetro}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold bg-plat-menta text-plat-ink rounded-xl hover:brightness-95"
          >
            Ir a correcciones
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSend();
        }}
        className="space-y-2"
      >
        <label htmlFor="task-answer" className="text-sm text-plat-muted">
          Tu respuesta en euskera
        </label>
        <div className="flex items-center gap-2">
          <input
            id="task-answer"
            type="text"
            lang="eu"
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            placeholder={task.placeholder}
            autoComplete="off"
            spellCheck={false}
            className="flex-1 min-w-0 px-4 py-3 text-base font-serif bg-plat-raised border border-plat-line-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-plat-menta-strong"
          />
          {dictation.isSupported && (
            <button
              type="button"
              onClick={dictation.toggle}
              className={`p-3 rounded-xl border transition-colors ${
                dictation.isListening
                  ? 'bg-plat-sun-tint border-plat-warning text-plat-warning'
                  : 'bg-plat-raised border-plat-line-strong text-plat-muted hover:text-plat-ink'
              }`}
              aria-label={dictation.isListening ? 'Detener el dictado' : 'Dictar en euskera'}
              aria-pressed={dictation.isListening}
            >
              {dictation.isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          )}
          <button
            type="submit"
            disabled={!draft.trim()}
            className="p-3 bg-plat-menta disabled:bg-plat-line disabled:text-plat-muted disabled:hover:brightness-100 text-plat-ink rounded-xl hover:brightness-95 transition-colors"
            aria-label="Enviar"
          >
            <Send className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <button type="button" onClick={onOpenPhrases} className="text-sm font-semibold text-plat-ur hover:underline">
          ¿Te faltan palabras? Abre «Frases útiles»
        </button>
      </form>
    </div>
  );
};

/* ================================================================== */
/* 5. Correcciones                                                     */
/* ================================================================== */

const CorrectionCard: React.FC<{
  correction: CollectedCorrection;
  number: number;
  onReformulate: (id: string, attempt: string) => void;
}> = ({ correction, number, onReformulate }) => {
  const [attempt, setAttempt] = useState(correction.lastAttempt ?? correction.original);
  const inputId = `reform-${correction.id}`;
  const isAlternative =
    correction.status === 'reformulada' &&
    correction.lastAttempt !== undefined &&
    normalizeAnswer(correction.lastAttempt) !== normalizeAnswer(correction.suggested);
  return (
    <div className="p-4 bg-plat-raised border border-plat-line rounded-2xl space-y-3">
      <div className="space-y-1">
        <p className="text-sm text-plat-muted">
          <span className="tabular-nums">{number}.</span> Tu frase:
        </p>
        <p className="font-serif text-lg text-plat-ink" lang="eu">
          {correction.original}
        </p>
      </div>

      {correction.status === 'pendiente' && (
        <>
          <div role="status">
            <Notice kind="revisa" titleEs={correction.attempts > 0 ? 'Revisa · inténtalo otra vez' : undefined}>
              <p>{correction.attempts > 0 ? getCorrectionSecondHint(correction) : ISSUE_PROMPTS[correction.issue]}</p>
            </Notice>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (attempt.trim()) onReformulate(correction.id, attempt);
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <label htmlFor={inputId} className="sr-only">
              Reformula tu frase
            </label>
            <input
              id={inputId}
              type="text"
              lang="eu"
              value={attempt}
              onChange={(e) => setAttempt(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              className="flex-1 px-3 py-2 text-base font-serif bg-plat-raised border border-plat-line-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-plat-menta-strong"
            />
            <button
              type="submit"
              disabled={!attempt.trim()}
              className="px-4 py-2 text-sm font-semibold bg-plat-menta disabled:bg-plat-line disabled:text-plat-muted disabled:hover:brightness-100 text-plat-ink rounded-xl hover:brightness-95"
            >
              Comprobar
            </button>
          </form>
        </>
      )}

      {correction.status === 'reformulada' && (
        <FeedbackBox tone="correcta">
          <p className="font-serif" lang="eu">
            {correction.lastAttempt}
          </p>
          {isAlternative && (
            <p>
              Tu frase es correcta. Otra forma de decirlo:{' '}
              <span className="font-serif" lang="eu">
                {correction.suggested}
              </span>
            </p>
          )}
        </FeedbackBox>
      )}

      {correction.status === 'vista' && (
        <FeedbackBox tone="solucion">
          <p>
            Forma correcta:{' '}
            <strong className="font-serif text-lg" lang="eu">
              <ChangedWords text={correction.suggested} comparedTo={correction.original} />
            </strong>
          </p>
          <p>{correction.explanation}</p>
        </FeedbackBox>
      )}
    </div>
  );
};

interface RetroPhaseProps {
  noCorrectionsEs: string;
  corrections: CollectedCorrection[];
  onReformulate: (id: string, attempt: string) => void;
  doubts: ClassDoubt[];
  onAskDoubt: (id: string) => void;
  askingDoubtId: string | null;
  hasTaskMessages: boolean;
  onGoToTask: () => void;
}

export const RetroPhase: React.FC<RetroPhaseProps> = ({
  noCorrectionsEs,
  corrections,
  onReformulate,
  doubts,
  onAskDoubt,
  askingDoubtId,
  hasTaskMessages,
  onGoToTask,
}) => (
  <div className="space-y-6">
    <PhaseIntro eyebrow="Zuzenketak · Correcciones" title="Lo esencial de tu tarea">
      Aquí tienes las frases de la tarea con algún ajuste: intenta corregirlas tú. Si no
      sale, verás otra pista y, después, la forma correcta.
    </PhaseIntro>

    {!hasTaskMessages ? (
      <div className="p-4 bg-plat-surface border border-plat-line rounded-2xl space-y-2">
        <p className="text-base text-plat-ink">Todavía no has escrito nada en la tarea.</p>
        <button type="button" onClick={onGoToTask} className="text-sm font-semibold text-plat-ur hover:underline">
          Volver a la tarea
        </button>
      </div>
    ) : corrections.length === 0 ? (
      <p className="p-4 bg-plat-menta-tint border border-plat-menta-strong rounded-2xl text-base text-plat-ink">
        {noCorrectionsEs}
      </p>
    ) : (
      <section aria-label="Frases para reformular" className="space-y-3">
        {corrections.map((correction, index) => (
          <CorrectionCard
            key={correction.id}
            correction={correction}
            number={index + 1}
            onReformulate={onReformulate}
          />
        ))}
      </section>
    )}

    {doubts.length > 0 && (
      <section aria-label="Tus dudas" className="space-y-3">
        <SectionTitle>Tus dudas de hoy</SectionTitle>
        <ul className="space-y-2">
          {doubts.map((doubt) => (
            <li key={doubt.id} className="p-3 bg-plat-raised border border-plat-line rounded-xl space-y-2">
              <p className="text-base text-plat-ink">{doubt.text}</p>
              {doubt.answerEs ? (
                <div className="text-sm space-y-1">
                  {doubt.answerEu && (
                    <p className="font-serif text-base flex items-center gap-1" lang="eu">
                      {doubt.answerEu}
                      <SpeakButton text={doubt.answerEu} />
                    </p>
                  )}
                  <p className="text-plat-ink">{doubt.answerEs}</p>
                  {doubt.rule && (
                    <Disclosure summary="La regla" defaultOpen>
                      <p>{doubt.rule.textEs}</p>
                      <p className="text-plat-muted">{doubt.rule.sourceLabel}</p>
                    </Disclosure>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onAskDoubt(doubt.id)}
                  disabled={askingDoubtId !== null}
                  className="text-sm font-semibold text-plat-ur hover:underline disabled:text-plat-muted"
                >
                  {askingDoubtId === doubt.id ? 'Preguntando…' : 'Preguntar a la profesora'}
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    )}
  </div>
);

/* ================================================================== */
/* 6. Cierre                                                           */
/* ================================================================== */

interface CierrePhaseProps {
  vocabulary: ClassLesson['vocabulary'];
  theory: ClassLesson['theory'];
  onOpenTheorySheet: () => void;
  sessionObjectives: ObjectiveProgress[];
  onSelfAssess?: (objectiveId: string, rating: SelfAssessmentRating) => void;
  summary: SessionSummary;
  isWordSaved: (wordEu: string) => boolean;
  onSaveWord: (input: SaveWordInput) => void;
  lessonHomework: HomeworkTask[];
  tutorName: string;
  unansweredDoubts: number;
  /** Con un identificador, al terminar se abren esos deberes. */
  onFinish: (homeworkId: string | null) => void;
}

const countLabel = (n: number, total: number) => `${n} de ${total}`;

export const CierrePhase: React.FC<CierrePhaseProps> = ({
  vocabulary,
  theory,
  onOpenTheorySheet,
  sessionObjectives,
  onSelfAssess,
  summary,
  isWordSaved,
  onSaveWord,
  lessonHomework,
  tutorName,
  unansweredDoubts,
  onFinish,
}) => {
  const unsaved = vocabulary.filter((w) => !isWordSaved(w.eu));
  return (
    <div className="space-y-6">
      <PhaseIntro eyebrow="Amaiera · Cierre" title="¿Cómo lo ves?">
        Valora cada objetivo. Tu valoración no cambia el progreso: sirve para compararla con lo que muestra la práctica.
      </PhaseIntro>

      {sessionObjectives.length > 0 && (
        <ul className="space-y-3">
          {sessionObjectives.map((progress) => {
            const calibration = describeCalibration(progress);
            return (
              <li key={progress.objective.id} className="p-4 bg-plat-raised border border-plat-line rounded-2xl space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <ObjectiveStatusChip status={progress.status} />
                  <span className="text-base text-plat-ink">{progress.objective.canDoEs}</span>
                </div>
                <p className="text-sm text-plat-muted">{progress.reasonEs}</p>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Tu valoración: ${progress.objective.canDoEs}`}>
                  {SELF_ASSESSMENT_OPTIONS.map((option) => {
                    const isSelected = progress.selfAssessment === option.rating;
                    return (
                      <button
                        key={option.rating}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onSelfAssess?.(progress.objective.id, option.rating)}
                        className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                          isSelected
                            ? 'bg-plat-menta border-plat-menta-strong text-plat-ink'
                            : 'bg-plat-raised border-plat-line text-plat-ink hover:border-plat-line-strong'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
                {calibration && <p className="text-sm text-plat-muted">{calibration}</p>}
              </li>
            );
          })}
        </ul>
      )}

      <section aria-label="Lo que has hecho hoy" className="space-y-2">
        <SectionTitle>Lo que has hecho hoy</SectionTitle>
        <ul className="text-base text-plat-ink space-y-1 list-disc pl-5">
          <li>
            Comprensión del texto: {countLabel(summary.comprehension.solved, summary.comprehension.total)} preguntas.
          </li>
          <li>
            Práctica de la regla: {countLabel(summary.practiceFirstTry.answered, summary.practiceFirstTry.total)} ejercicios
            {summary.practiceFirstTry.answered > 0 && `, ${summary.practiceFirstTry.correct} a la primera`}.
          </li>
          <li>Tarea: {countLabel(summary.taskGoals.covered, summary.taskGoals.total)} puntos.</li>
          {summary.corrections.total > 0 && (
            <li>Correcciones: {countLabel(summary.corrections.reformulated, summary.corrections.total)} reformuladas por ti.</li>
          )}
        </ul>
      </section>

      <section aria-label="Vocabulario de la lección" className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SectionTitle>Vocabulario para tu glosario</SectionTitle>
          {unsaved.length > 0 && (
            <button
              type="button"
              onClick={() => unsaved.forEach((w) => onSaveWord({ wordEu: w.eu, translationEs: w.es }))}
              className="text-sm font-semibold text-plat-ur hover:underline"
            >
              Guardar todas ({unsaved.length})
            </button>
          )}
        </div>
        <p className="text-sm text-plat-muted">Las palabras que guardes entran en tu repaso espaciado.</p>
        <div className="flex flex-wrap gap-1.5">
          {vocabulary.map((w) => {
            const saved = isWordSaved(w.eu);
            return (
              <button
                key={w.eu}
                type="button"
                disabled={saved}
                onClick={() => onSaveWord({ wordEu: w.eu, translationEs: w.es })}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-sm ${
                  saved
                    ? 'bg-plat-menta-tint border-plat-menta-strong text-plat-menta-strong'
                    : 'bg-plat-raised border-plat-line-strong text-plat-ink hover:border-plat-menta-strong'
                }`}
                title={w.es}
              >
                {saved ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />}
                <span className="font-serif" lang="eu">
                  {w.eu}
                </span>
                <span className="text-plat-muted">· {w.es}</span>
              </button>
            );
          })}
        </div>
      </section>

      <LessonTheorySection theory={theory} onOpenSheet={onOpenTheorySheet} />

      <section aria-label="Lo que viene" className="space-y-2">
        <SectionTitle>Lo que viene</SectionTitle>
        <ul className="text-base text-plat-ink space-y-1 list-disc pl-5">
          <li>Lo esencial de esta clase entra en tu repaso espaciado al terminarla: volverá cuando toque.</li>
          {unansweredDoubts > 0 && (
            <li>
              {unansweredDoubts === 1 ? 'Tienes 1 duda sin preguntar' : `Tienes ${unansweredDoubts} dudas sin preguntar`}:
              están en tus apuntes.
            </li>
          )}
        </ul>
      </section>

      {lessonHomework.length > 0 && (
        <section aria-label="Deberes" className="p-4 sm:p-5 bg-plat-surface border border-plat-menta-strong rounded-2xl space-y-2">
          <SectionTitle>Tus deberes, para cuando quieras</SectionTitle>
          <ul className="text-base text-plat-ink space-y-1 list-disc pl-5">
            {lessonHomework.map((task) => (
              <li key={task.id}>
                {task.titleEs}. Unos {getMinutes(task)} min.
              </li>
            ))}
          </ul>
          <p className="text-sm text-plat-muted leading-relaxed">
            Los tendrás en «Deberes». Se guardan solos, así que puedes dejarlos a medias. Cuando los entregues, {tutorName}{' '}
            los corrige y los comentáis al empezar la clase siguiente.
          </p>
        </section>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={() => onFinish(null)}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-plat-menta hover:brightness-95 text-plat-ink text-base font-semibold rounded-xl transition-colors"
        >
          <Check className="w-5 h-5" aria-hidden="true" />
          Terminar la clase
        </button>
        {lessonHomework.length > 0 && (
          <button
            type="button"
            onClick={() => onFinish(lessonHomework[0].id)}
            className="px-6 py-3 bg-plat-raised border border-plat-menta-strong text-plat-menta-strong text-base font-semibold rounded-xl hover:bg-plat-menta-tint transition-colors"
          >
            Terminar y hacer los deberes ahora
          </button>
        )}
      </div>
    </div>
  );
};
