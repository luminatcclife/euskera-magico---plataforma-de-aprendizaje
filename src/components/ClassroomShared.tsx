/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Piezas comunes del aula: audio, preguntas de opción y ejercicios de escritura con
 * corrección que primero da una pista y, después, la solución.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CircleQuestionMark,
  Languages,
  LucideIcon,
  MessageCircleQuestionMark,
  PencilLine,
  Volume2,
} from 'lucide-react';
import { NoteKind } from '../types';
import { ItemAttemptState, isItemFinished } from '../utils/classSession';
import { markChangedWords } from '../utils/lessons/text';
import { ChoiceItem, ProductionItem } from '../utils/lessons/types';
import { speakBasque, useCanSpeakBasque } from '../utils/speechSynthesis';

/**
 * Reconocimiento de voz en euskera con la API del navegador, si existe (eu-ES).
 * Devuelve el texto que ha entendido el reconocedor; no evalúa los sonidos uno a uno.
 */
export function useBasqueDictation(onText: (text: string) => void) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<any>(null);
  const onTextRef = useRef(onText);
  onTextRef.current = onText;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Recognition) return;
    const recognition = new Recognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'eu-ES';
    recognition.onresult = (event: any) => {
      onTextRef.current(event.results[0][0].transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    setIsSupported(true);
    return () => recognition.abort?.();
  }, []);

  const toggle = () => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    if (isListening) {
      recognition.stop();
      setIsListening(false);
      return;
    }
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
    }
  };

  return { isSupported, isListening, toggle };
}

export const SpeakButton: React.FC<{ text: string; slow?: boolean; label?: string; className?: string }> = ({
  text,
  slow = false,
  label = 'Escuchar',
  className = '',
}) => {
  if (!useCanSpeakBasque(text)) return null;
  return (
    <button
      type="button"
      onClick={() => speakBasque(text, undefined, { slow })}
      className={`inline-flex items-center justify-center p-1.5 rounded-lg text-plat-muted hover:text-plat-menta-strong hover:bg-plat-surface transition-colors shrink-0 ${className}`}
      title={`${label}: ${text}`}
      aria-label={`${label}: ${text}`}
    >
      <Volume2 className="w-4 h-4" aria-hidden="true" />
    </button>
  );
};

/**
 * Aviso sobre una respuesta. Cada caso tiene su palabra, su icono y su borde, además del color: el ocre (borde
 * discontinuo) pide revisar algo; el azul dice que falta contestar; el neutro, que no se ha podido valorar.
 * Son colores del sistema «Plataforma». Sin rojo: no castiga, y además es el del auxiliar UKAN.
 */
const NOTICES: Record<NoteKind, { titleEs: string; icon: LucideIcon; box: string; chip: string }> = {
  revisa: {
    titleEs: 'Revisa',
    icon: PencilLine,
    box: 'bg-plat-sun-tint border-dashed border-plat-warning',
    chip: 'bg-plat-sun border-plat-sun text-plat-ink',
  },
  'no-contesta': {
    titleEs: 'Todavía no contesta',
    icon: MessageCircleQuestionMark,
    box: 'bg-plat-ur-tint border-plat-ur',
    chip: 'bg-plat-ur border-plat-ur text-white',
  },
  'en-castellano': {
    titleEs: 'Dilo en euskera',
    icon: Languages,
    box: 'bg-plat-sunken border-plat-line-strong',
    chip: 'bg-plat-raised border-plat-line-strong text-plat-ink',
  },
  'no-reconocido': {
    titleEs: 'No lo reconozco',
    icon: CircleQuestionMark,
    box: 'bg-plat-sunken border-plat-line-strong',
    chip: 'bg-plat-raised border-plat-line-strong text-plat-ink',
  },
};

export const NoticeChip: React.FC<{ kind: NoteKind; children?: React.ReactNode }> = ({ kind, children }) => {
  const { titleEs, icon: Icon, chip } = NOTICES[kind];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-sm font-bold ${chip}`}>
      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      {children ?? titleEs}
    </span>
  );
};

export const Notice: React.FC<{ kind: NoteKind; titleEs?: string; children: React.ReactNode }> = ({
  kind,
  titleEs,
  children,
}) => (
  <div className={`p-3 rounded-xl border-2 text-base text-plat-ink space-y-2 ${NOTICES[kind].box}`}>
    <p>
      <NoticeChip kind={kind}>{titleEs}</NoticeChip>
    </p>
    {children}
  </div>
);

/** Frase con lo que cambia respecto a otra resaltado: la forma corregida frente a lo escrito, o al revés. */
export const ChangedWords: React.FC<{ text: string; comparedTo: string }> = ({ text, comparedTo }) => (
  <>
    {markChangedWords(text, comparedTo).map(({ word, isChanged }, index) => (
      <React.Fragment key={index}>
        {index > 0 && ' '}
        {isChanged ? <mark className="px-1 rounded bg-plat-sun text-plat-ink">{word}</mark> : word}
      </React.Fragment>
    ))}
  </>
);

type FeedbackTone = 'pista' | 'no-contesta' | 'correcta' | 'solucion';

const FEEDBACK_NOTICES: Record<Exclude<FeedbackTone, 'correcta'>, { kind: NoteKind; titleEs: string }> = {
  pista: { kind: 'revisa', titleEs: 'Revisa · inténtalo otra vez' },
  'no-contesta': { kind: 'no-contesta', titleEs: 'Bien escrita, pero no es lo que se pide' },
  solucion: { kind: 'revisa', titleEs: 'Revisa · esta es la solución' },
};

export const FeedbackBox: React.FC<{ tone: FeedbackTone; children: React.ReactNode }> = ({ tone, children }) => (
  <div role="status">
    {tone === 'correcta' ? (
      <div className="p-3 rounded-xl border text-sm text-plat-ink space-y-1 bg-plat-menta-tint border-plat-menta-strong">
        <div className="font-semibold flex items-center gap-1.5">
          <Check className="w-4 h-4 text-plat-menta-strong" aria-hidden="true" />
          Bien
        </div>
        <div className="leading-relaxed">{children}</div>
      </div>
    ) : (
      <Notice {...FEEDBACK_NOTICES[tone]}>{children}</Notice>
    )}
  </div>
);

export function toneFromState(state: ItemAttemptState | undefined): FeedbackTone | null {
  if (!state || state.attempts === 0) return null;
  if (state.solved) return 'correcta';
  if (state.revealed) return 'solucion';
  return state.isOffTopic ? 'no-contesta' : 'pista';
}

/** Frase en euskera con audio y traducción a demanda. */
export const PhraseLine: React.FC<{ eu: string; es?: string }> = ({ eu, es }) => {
  const [showEs, setShowEs] = useState(false);
  return (
    <div className="p-3 bg-plat-surface border border-plat-line rounded-xl space-y-1">
      <div className="flex items-start justify-between gap-2">
        <p className="font-serif text-lg font-semibold text-plat-ink" lang="eu">
          {eu}
        </p>
        <SpeakButton text={eu} />
      </div>
      {es && (
        <button
          type="button"
          onClick={() => setShowEs((v) => !v)}
          className="text-sm text-plat-ur hover:underline"
          aria-expanded={showEs}
        >
          {showEs ? es : 'Traducir'}
        </button>
      )}
    </div>
  );
};

interface ChoiceQuestionCardProps {
  item: ChoiceItem;
  state?: ItemAttemptState;
  onAnswer: (optionId: string) => void;
  number?: number;
  children?: React.ReactNode;
}

export const ChoiceQuestionCard: React.FC<ChoiceQuestionCardProps> = ({ item, state, onAnswer, number, children }) => {
  const finished = isItemFinished(state);
  const tone = toneFromState(state);
  const correct = item.options.find((o) => o.isCorrect);
  return (
    <fieldset className="p-4 bg-plat-raised border border-plat-line rounded-2xl space-y-3">
      <legend className="sr-only">{item.promptEs}</legend>
      <p className="text-base font-medium text-plat-ink" aria-hidden="true">
        {number !== undefined && <span className="text-plat-muted mr-1.5 tabular-nums">{number}.</span>}
        {item.promptEs}
      </p>
      {item.phraseEu && <PhraseLine eu={item.phraseEu} es={item.phraseEs} />}
      {children}
      <div className="flex flex-wrap gap-2">
        {item.options.map((option) => {
          const discarded = state?.wrongOptionIds.includes(option.id) ?? false;
          const isAnswer = finished && option.isCorrect;
          return (
            <button
              key={option.id}
              type="button"
              disabled={finished || discarded}
              onClick={() => onAnswer(option.id)}
              className={`px-3.5 py-2 text-sm rounded-xl border text-left transition-colors ${
                isAnswer
                  ? 'bg-plat-menta-tint border-plat-menta-strong text-plat-menta-strong font-semibold'
                  : discarded
                    ? 'bg-plat-sun-tint border-dashed border-plat-warning text-plat-ink line-through'
                    : finished
                      ? 'bg-plat-raised border-plat-line text-plat-muted'
                      : 'bg-plat-raised border-plat-line-strong text-plat-ink hover:border-plat-menta-strong hover:text-plat-menta-strong'
              }`}
            >
              {option.label}
              {discarded && <span className="sr-only"> (no es esta)</span>}
            </button>
          );
        })}
      </div>
      {tone && (
        <FeedbackBox tone={tone}>
          {tone === 'solucion' && correct && (
            <p>
              La respuesta es: <strong>{correct.label}</strong>
            </p>
          )}
          <p>{state?.feedbackEs}</p>
        </FeedbackBox>
      )}
    </fieldset>
  );
};

interface ProductionCardProps {
  item: ProductionItem;
  state?: ItemAttemptState;
  onSubmit: (answer: string) => void;
  number?: number;
  children?: React.ReactNode;
}

export const ProductionCard: React.FC<ProductionCardProps> = ({ item, state, onSubmit, number, children }) => {
  const [answer, setAnswer] = useState(state?.lastAnswer ?? '');
  const finished = isItemFinished(state);
  const tone = toneFromState(state);
  const inputId = `prod-${item.id}`;
  return (
    <div className="p-4 bg-plat-raised border border-plat-line rounded-2xl space-y-3">
      <label htmlFor={inputId} className="block text-base font-medium text-plat-ink">
        {number !== undefined && <span className="text-plat-muted mr-1.5 tabular-nums">{number}.</span>}
        {item.promptEs}
      </label>
      {children}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(answer);
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
        <input
          id={inputId}
          type="text"
          lang="eu"
          value={answer}
          disabled={finished}
          onChange={(e) => setAnswer(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          className="flex-1 px-3 py-2 text-base font-serif bg-plat-raised border border-plat-line-strong rounded-xl focus:outline-none focus:ring-2 focus:ring-plat-menta-strong disabled:bg-plat-surface"
        />
        <button
          type="submit"
          disabled={finished || !answer.trim()}
          className="px-4 py-2 text-sm font-semibold bg-plat-menta disabled:bg-plat-line disabled:text-plat-muted disabled:hover:brightness-100 text-plat-ink rounded-xl hover:brightness-95 transition-colors"
        >
          Comprobar
        </button>
      </form>
      {tone && (
        <FeedbackBox tone={tone}>
          {tone === 'solucion' && (
            <p>
              Forma correcta: <strong className="font-serif">{item.accepted[0]}</strong>
            </p>
          )}
          <p>{state?.feedbackEs}</p>
        </FeedbackBox>
      )}
    </div>
  );
};

/** Bloque plegable sencillo. */
export const Disclosure: React.FC<{
  summary: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ summary, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-plat-line rounded-xl bg-plat-surface">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full px-3 py-2 text-sm font-semibold text-left text-plat-ink flex items-center justify-between gap-2"
      >
        <span>{summary}</span>
        <span className="text-plat-muted" aria-hidden="true">
          {open ? '−' : '+'}
        </span>
      </button>
      {open && <div className="px-3 pb-3 text-sm text-plat-ink space-y-2">{children}</div>}
    </div>
  );
};
