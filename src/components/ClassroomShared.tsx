/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Piezas comunes del aula: audio, preguntas de opción y ejercicios de escritura con
 * corrección que primero da una pista y, después, la solución.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Check, Lightbulb, Volume2 } from 'lucide-react';
import { ItemAttemptState, isItemFinished } from '../utils/classSession';
import { ChoiceItem, ProductionItem } from '../utils/lessons/types';
import { isSpeechSupported, speakBasque } from '../utils/speechSynthesis';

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
  if (!isSpeechSupported()) return null;
  return (
    <button
      type="button"
      onClick={() => speakBasque(text, undefined, { slow })}
      className={`inline-flex items-center justify-center p-1.5 rounded-lg text-[#66625C] hover:text-[#C04A38] hover:bg-[#FBF9F4] transition-colors shrink-0 ${className}`}
      title={`${label}: ${text}`}
      aria-label={`${label}: ${text}`}
    >
      <Volume2 className="w-4 h-4" aria-hidden="true" />
    </button>
  );
};

type FeedbackTone = 'pista' | 'correcta' | 'solucion';

const FEEDBACK_STYLES: Record<FeedbackTone, string> = {
  pista: 'bg-[#FFFBEB] border-[#FDE68A]',
  correcta: 'bg-[#F0FDF4] border-[#86EFAC]',
  solucion: 'bg-[#EBF4FF] border-[#93C5FD]',
};

const FEEDBACK_TITLES: Record<FeedbackTone, string> = {
  pista: 'Pista · inténtalo otra vez',
  correcta: 'Bien',
  solucion: 'Solución',
};

export const FeedbackBox: React.FC<{ tone: FeedbackTone; children: React.ReactNode }> = ({ tone, children }) => (
  <div role="status" className={`p-3 rounded-xl border text-sm text-[#1C1B1A] space-y-1 ${FEEDBACK_STYLES[tone]}`}>
    <div className="font-semibold flex items-center gap-1.5">
      {tone === 'pista' ? (
        <Lightbulb className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
      ) : (
        <Check className="w-4 h-4 text-[#2D5D46]" aria-hidden="true" />
      )}
      {FEEDBACK_TITLES[tone]}
    </div>
    <div className="leading-relaxed">{children}</div>
  </div>
);

export function toneFromState(state: ItemAttemptState | undefined): FeedbackTone | null {
  if (!state || state.attempts === 0) return null;
  if (state.solved) return 'correcta';
  if (state.revealed) return 'solucion';
  return 'pista';
}

/** Frase en euskera con audio y traducción a demanda. */
export const PhraseLine: React.FC<{ eu: string; es?: string }> = ({ eu, es }) => {
  const [showEs, setShowEs] = useState(false);
  return (
    <div className="p-3 bg-[#FBF9F4] border border-[#E4DFD5] rounded-xl space-y-1">
      <div className="flex items-start justify-between gap-2">
        <p className="font-serif text-lg font-semibold text-[#1C1B1A]" lang="eu">
          {eu}
        </p>
        <SpeakButton text={eu} />
      </div>
      {es && (
        <button
          type="button"
          onClick={() => setShowEs((v) => !v)}
          className="text-sm text-[#2B6CB0] hover:underline"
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
    <fieldset className="p-4 bg-white border border-[#E4DFD5] rounded-2xl space-y-3">
      <legend className="sr-only">{item.promptEs}</legend>
      <p className="text-base font-medium text-[#1C1B1A]" aria-hidden="true">
        {number !== undefined && <span className="text-[#66625C] mr-1.5 tabular-nums">{number}.</span>}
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
                  ? 'bg-[#F0FDF4] border-[#2D5D46] text-[#2D5D46] font-semibold'
                  : discarded
                    ? 'bg-[#EFECE4] border-[#E4DFD5] text-[#8A857C] line-through'
                    : finished
                      ? 'bg-white border-[#E4DFD5] text-[#8A857C]'
                      : 'bg-white border-[#C4BCAD] text-[#1C1B1A] hover:border-[#2D5D46] hover:text-[#2D5D46]'
              }`}
            >
              {option.label}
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
}

export const ProductionCard: React.FC<ProductionCardProps> = ({ item, state, onSubmit, number }) => {
  const [answer, setAnswer] = useState(state?.lastAnswer ?? '');
  const finished = isItemFinished(state);
  const tone = toneFromState(state);
  const inputId = `prod-${item.id}`;
  return (
    <div className="p-4 bg-white border border-[#E4DFD5] rounded-2xl space-y-3">
      <label htmlFor={inputId} className="block text-base font-medium text-[#1C1B1A]">
        {number !== undefined && <span className="text-[#66625C] mr-1.5 tabular-nums">{number}.</span>}
        {item.promptEs}
      </label>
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
          className="flex-1 px-3 py-2 text-base font-serif bg-white border border-[#C4BCAD] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2B6CB0] disabled:bg-[#FBF9F4]"
        />
        <button
          type="submit"
          disabled={finished || !answer.trim()}
          className="px-4 py-2 text-sm font-semibold bg-[#2D5D46] disabled:bg-[#C4BCAD] text-white rounded-xl hover:bg-[#23503B] transition-colors"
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
    <div className="border border-[#E4DFD5] rounded-xl bg-[#FBF9F4]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full px-3 py-2 text-sm font-semibold text-left text-[#1C1B1A] flex items-center justify-between gap-2"
      >
        <span>{summary}</span>
        <span className="text-[#66625C]" aria-hidden="true">
          {open ? '−' : '+'}
        </span>
      </button>
      {open && <div className="px-3 pb-3 text-sm text-[#1C1B1A] space-y-2">{children}</div>}
    </div>
  );
};
