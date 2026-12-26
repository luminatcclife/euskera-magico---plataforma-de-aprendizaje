/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Sesión de repaso espaciado: una tarjeta cada vez, respuesta escrita, sin cronómetro.
 * La lógica de programación y de corrección está en utils/spacedReview.ts.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Lightbulb, Repeat, Volume2, X } from 'lucide-react';
import {
  AnswerCheck,
  REVIEW_SESSION_SIZE,
  ReviewCard,
  ReviewFeedback,
  ReviewOutcome,
  buildAnswerHint,
  checkAnswer,
  describeReviewFeedback,
  describeSessionResult,
  fillCloze,
  scheduleNextReview,
} from '../utils/spacedReview';
import { isSpeechSupported, speakBasque } from '../utils/speechSynthesis';

interface SpacedReviewModalProps {
  cards: ReviewCard[];
  /** Tarjetas que siguen tocando hoy, fuera de esta sesión. */
  remainingDueCount: number;
  onAnswer: (card: ReviewCard, outcome: ReviewOutcome) => void;
  onContinue: () => void;
  onClose: () => void;
}

interface AnsweredState {
  outcome: ReviewOutcome;
  check: AnswerCheck | null;
  feedback: ReviewFeedback;
  given: string;
}

const plural = (n: number, singular: string, pluralForm: string) => `${n} ${n === 1 ? singular : pluralForm}`;

const KIND_LABELS: Record<ReviewCard['kind'], string> = {
  palabra: 'Palabra de tu glosario',
  estructura: 'Estructura',
  expresion: 'Expresión de la unidad',
};

export const SpacedReviewModal: React.FC<SpacedReviewModalProps> = ({
  cards,
  remainingDueCount,
  onAnswer,
  onContinue,
  onClose,
}) => {
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [usedHint, setUsedHint] = useState(false);
  const [answered, setAnswered] = useState<AnsweredState | null>(null);
  const [outcomes, setOutcomes] = useState<ReviewOutcome[]>([]);
  // La fecha de la sesión queda fija aunque cruce la medianoche.
  const today = useMemo(() => new Date(), []);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);

  const isFinished = index >= cards.length;
  const card = cards[index];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (answered) {
      nextButtonRef.current?.focus();
    } else {
      inputRef.current?.focus();
    }
  }, [answered, index]);

  const resolve = (outcome: ReviewOutcome, check: AnswerCheck | null) => {
    if (!card) return;
    const nextState = scheduleNextReview(card.state, outcome, today);
    setAnswered({
      outcome,
      check,
      feedback: describeReviewFeedback(card, outcome, check, nextState, today, usedHint),
      given: input.trim(),
    });
    setOutcomes((prev) => [...prev, outcome]);
    onAnswer(card, outcome);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!card || !input.trim() || answered) return;
    const check = checkAnswer(input, card.answer, card.alsoAccepted);
    // Acertar con pista cuenta como «casi»: conserva el nivel y vuelve mañana para recordarla sin ayuda.
    const outcome: ReviewOutcome = check.outcome === 'correcta' && usedHint ? 'casi' : check.outcome;
    resolve(outcome, check);
  };

  const handleNext = () => {
    setIndex((i) => i + 1);
    setInput('');
    setUsedHint(false);
    setAnswered(null);
  };

  const firstTryCount = outcomes.filter((o) => o === 'correcta').length;
  const progressPercent = Math.round((Math.min(index + (answered ? 1 : 0), cards.length) / Math.max(1, cards.length)) * 100);
  const speakText = card ? (card.clozeEu ? fillCloze(card.clozeEu, card.answer) : card.answer) : '';
  const isDictation = card && !card.promptEs && !card.clozeEu;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="repaso-titulo"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/50 flex items-center justify-center p-4 sm:p-6 no-print"
    >
      <div className="bg-white border border-[#E4DFD5] rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar el repaso"
          className="absolute top-5 right-5 p-1 text-[#66625C] hover:text-[#1C1B1A]"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="space-y-2 pr-8">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#2D5D46] flex items-center gap-1.5">
            <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Errepasoa · Repaso espaciado</span>
          </div>
          <h2 id="repaso-titulo" className="font-display text-2xl text-[#1C1B1A]">
            {isFinished ? 'Repaso terminado' : 'Repaso de hoy'}
          </h2>
          {!isFinished && (
            <div className="space-y-1.5">
              <div className="text-sm text-[#66625C] tabular-nums">
                Tarjeta {index + 1} de {cards.length}
              </div>
              <div
                className="h-1.5 bg-[#EFECE4] rounded-full overflow-hidden"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercent}
                aria-label="Progreso del repaso"
              >
                <div className="h-full bg-[#2D5D46] transition-all" style={{ width: `${progressPercent}%` }} />
              </div>
            </div>
          )}
        </div>

        {isFinished ? (
          <div className="space-y-5">
            <p className="text-base text-[#1C1B1A] leading-relaxed">
              {describeSessionResult(outcomes.length, firstTryCount)}
            </p>
            {remainingDueCount > 0 && (
              <p className="text-sm text-[#66625C]">
                Quedan {plural(remainingDueCount, 'tarjeta', 'tarjetas')} para hoy. Puedes seguir ahora o dejarlas para luego.
              </p>
            )}
            <div className="flex flex-wrap items-center justify-end gap-3">
              {remainingDueCount > 0 && (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm text-[#66625C] hover:text-[#1C1B1A]"
                >
                  Terminar
                </button>
              )}
              <button
                type="button"
                ref={nextButtonRef}
                onClick={remainingDueCount > 0 ? onContinue : onClose}
                autoFocus
                className="px-5 py-2.5 bg-[#2D5D46] hover:bg-[#23503B] text-white text-sm font-semibold rounded-xl transition-colors"
              >
                {remainingDueCount > 0
                  ? `Repasar ${Math.min(remainingDueCount, REVIEW_SESSION_SIZE)} más`
                  : 'Terminar'}
              </button>
            </div>
          </div>
        ) : (
          card && (
            <div className="space-y-5">
              <div className="space-y-3">
                <div className="text-xs font-medium text-[#66625C]">
                  {KIND_LABELS[card.kind]} · {card.topic}
                </div>

                {card.promptEs && <p className="text-base text-[#1C1B1A] leading-relaxed">{card.promptEs}</p>}

                {card.clozeEu && (
                  <p className="font-serif text-xl text-[#1C1B1A] leading-snug">
                    {answered ? fillCloze(card.clozeEu, card.answer) : card.clozeEu}
                  </p>
                )}

                {isDictation && (
                  <div className="space-y-1">
                    <p className="text-base text-[#1C1B1A]">Escribe la palabra que se pronuncia así:</p>
                    <p className="font-serif text-xl text-[#1C1B1A]">{card.pronunciation}</p>
                  </div>
                )}
              </div>

              {!answered ? (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <label htmlFor="repaso-respuesta" className="text-sm text-[#1C1B1A] block">
                    {card.clozeEu ? 'Escribe la palabra que falta:' : 'Escríbelo en euskera:'}
                  </label>
                  <input
                    id="repaso-respuesta"
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    lang="eu"
                    className="w-full px-3 py-2.5 text-base border border-[#C4BCAD] rounded-xl bg-[#FDFBF7] text-[#1C1B1A] focus:outline-none focus:ring-2 focus:ring-[#2D5D46]"
                  />

                  {usedHint && (
                    <p className="text-sm text-[#66625C] flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
                      {buildAnswerHint(card.answer)}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2">
                      {!usedHint && (
                        <button
                          type="button"
                          onClick={() => {
                            setUsedHint(true);
                            inputRef.current?.focus();
                          }}
                          className="px-3 py-2 text-sm text-[#66625C] hover:text-[#1C1B1A] rounded-lg border border-[#E4DFD5] hover:border-[#C4BCAD]"
                        >
                          Ver pista
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => resolve('olvidada', null)}
                        className="px-3 py-2 text-sm text-[#66625C] hover:text-[#1C1B1A] rounded-lg border border-[#E4DFD5] hover:border-[#C4BCAD]"
                      >
                        No me acuerdo
                      </button>
                    </div>
                    <button
                      type="submit"
                      disabled={!input.trim()}
                      className="px-5 py-2.5 bg-[#2D5D46] hover:bg-[#23503B] disabled:bg-[#C4BCAD] disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-colors"
                    >
                      Comprobar
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div
                    aria-live="polite"
                    className={`p-4 rounded-xl border space-y-1.5 ${
                      answered.feedback.tone === 'acierto'
                        ? 'bg-[#F0FDF4] border-[#86EFAC]'
                        : 'bg-[#FFFBEB] border-[#FDE68A]'
                    }`}
                  >
                    <p className="text-base font-semibold text-[#1C1B1A]">{answered.feedback.title}</p>
                    <p className="text-sm text-[#1C1B1A]">{answered.feedback.detail}</p>
                    {answered.given && answered.outcome !== 'correcta' && (
                      <p className="text-sm text-[#66625C]">Has escrito: «{answered.given}»</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {isSpeechSupported() ? (
                      <button
                        type="button"
                        onClick={() => speakBasque(speakText)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-[#1C1B1A] rounded-lg border border-[#E4DFD5] hover:border-[#C4BCAD]"
                      >
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                        Escuchar
                      </button>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      ref={nextButtonRef}
                      onClick={handleNext}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#2D5D46] hover:bg-[#23503B] text-white text-sm font-semibold rounded-xl transition-colors"
                    >
                      {index + 1 < cards.length ? 'Siguiente' : 'Ver resumen'}
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
};
