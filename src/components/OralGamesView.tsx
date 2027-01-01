/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Práctica corta: elegir cómo se dice un número o qué marca falta en una frase.
 */

import React, { useMemo, useRef, useState } from 'react';
import { numberToEuskera } from '../utils/euskeraGrammar';
import { PracticeGame } from '../utils/today';
import { SpeakButton } from './ClassroomShared';
import { PRIMARY_BUTTON, SPEAK_BUTTON, filterPill } from './platStyles';

interface OralGamesViewProps {
  /** Juego con el que se abre. */
  initialGame?: PracticeGame;
  /** Primer intento de cada ronda: cuenta como evidencia para los objetivos. */
  onGameAnswer?: (gameKey: string, isCorrect: boolean) => void;
}

interface Question {
  /** Clave con la que se guarda la respuesta. */
  key: string;
  promptEs: string;
  /** Lo que se ve en grande. */
  shown: string;
  isBasque?: boolean;
  detailEs?: string;
  options: string[];
  correct: string;
  explanationEs: string;
  /** Lo que se escucha al contestar. */
  solutionEu: string;
}

const PRACTICE_NUMBERS = [35, 57, 20, 75, 40, 97, 25, 60, 47, 80, 30, 65, 50, 85, 70, 90];
const NO_MARK = 'sin marca';

/** La respuesta y tres números parecidos: los que solo cambian la veintena o lo que se suma. */
function numberQuestion(n: number): Question {
  const { text, breakdown } = numberToEuskera(n);
  const near = [n + 20, n - 20, n + 10, n - 10, n + 1].filter((x) => x >= 20 && x < 100).slice(0, 3);
  return {
    key: 'vigesimal',
    promptEs: '¿Cómo se dice?',
    shown: String(n),
    options: [n, ...near].sort((a, b) => a - b).map((x) => numberToEuskera(x).text),
    correct: text,
    explanationEs: `${n} es ${breakdown}.`,
    solutionEu: text,
  };
}

export const MARK_QUESTIONS: Question[] = [
  {
    key: 'ergatibo:0',
    promptEs: '¿Qué le falta al nombre?',
    shown: 'Ander___ liburu bat irakurri du.',
    detailEs: 'Ander ha leído un libro.',
    options: ['-rek', '-k', '-ak', NO_MARK],
    correct: '-rek',
    explanationEs:
      'Ander lee un libro: actúa sobre algo y lleva la marca. Acaba en consonante, así que es -ek, y la r final se escribe doble: Anderrek.',
    solutionEu: 'Anderrek liburu bat irakurri du.',
  },
  {
    key: 'ergatibo:1',
    promptEs: '¿Qué le falta al nombre?',
    shown: 'Amaia___ mendira joan da.',
    detailEs: 'Amaia ha ido al monte.',
    options: ['-k', '-ek', '-ak', NO_MARK],
    correct: NO_MARK,
    explanationEs: 'Con «joan da» nadie actúa sobre un objeto, así que el nombre va sin -k: Amaia mendira joan da.',
    solutionEu: 'Amaia mendira joan da.',
  },
  {
    key: 'ergatibo:2',
    promptEs: '¿Qué verbo falta?',
    shown: 'Neskak kafesnea edan ___.',
    detailEs: 'La chica ha bebido el café con leche.',
    options: ['du', 'da', 'dute', 'gara'],
    correct: 'du',
    explanationEs: 'Es una sola chica y actúa sobre una cosa, el café con leche: le toca «du».',
    solutionEu: 'Neskak kafesnea edan du.',
  },
].map((question) => ({ ...question, isBasque: true }));

const GAMES: Record<PracticeGame, { label: string; count: number; question: (round: number) => Question }> = {
  vigesimal: {
    label: 'Números',
    count: PRACTICE_NUMBERS.length,
    question: (round) => numberQuestion(PRACTICE_NUMBERS[round]),
  },
  ergatibo: { label: 'La marca \u2011k', count: MARK_QUESTIONS.length, question: (round) => MARK_QUESTIONS[round] },
};

export const OralGamesView: React.FC<OralGamesViewProps> = ({ initialGame = 'vigesimal', onGameAnswer }) => {
  const [game, setGame] = useState<PracticeGame>(initialGame);
  const [rounds, setRounds] = useState<Record<PracticeGame, number>>(() => ({
    vigesimal: Math.floor(Math.random() * PRACTICE_NUMBERS.length),
    ergatibo: 0,
  }));
  const [choice, setChoice] = useState<string | null>(null);
  // Solo cuenta el primer intento de cada pregunta
  const isRecordedRef = useRef(false);

  const round = rounds[game];
  const question = useMemo(() => GAMES[game].question(round), [game, round]);
  const isCorrect = choice === question.correct;

  const startQuestion = () => {
    setChoice(null);
    isRecordedRef.current = false;
  };
  const choose = (option: string) => {
    if (!isRecordedRef.current) {
      isRecordedRef.current = true;
      onGameAnswer?.(question.key, option === question.correct);
    }
    setChoice(option);
  };

  return (
    <div className="plat w-full max-w-2xl mx-auto space-y-4 lg:space-y-6 pb-16">
      <div>
        <h1 className="font-rounded font-semibold text-4xl">Práctica corta</h1>
        <p className="text-[17px] leading-[26px] lg:text-[19px] lg:leading-[30px]">
          Una pregunta cada vez. Para cuando quieras.
        </p>
      </div>

      <div role="group" aria-label="Qué practicar" className="flex flex-wrap gap-2">
        {(Object.keys(GAMES) as PracticeGame[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === game}
            onClick={() => {
              setGame(id);
              startQuestion();
            }}
            className={filterPill(id === game)}
          >
            {GAMES[id].label}
          </button>
        ))}
      </div>

      <section
        aria-label={question.promptEs}
        className="bg-plat-raised rounded-[20px] lg:rounded-[28px] shadow-plat-card p-4 lg:p-6 space-y-5"
      >
        <div className="space-y-1">
          <h2 className="text-[17px] leading-6">{question.promptEs}</h2>
          <p
            lang={question.isBasque ? 'eu' : undefined}
            className={`font-rounded font-semibold ${
              question.isBasque ? 'text-[28px] leading-9' : 'text-6xl tabular-nums'
            }`}
          >
            {question.shown}
          </p>
          {question.detailEs && <p className="text-[17px] leading-6 text-plat-muted">{question.detailEs}</p>}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {question.options.map((option) => {
            const isChosen = option === choice;
            return (
              <button
                key={option}
                type="button"
                lang={option === NO_MARK ? undefined : 'eu'}
                aria-pressed={isChosen}
                onClick={() => choose(option)}
                className={`min-h-14 px-4 rounded-2xl border-2 text-left text-[19px] font-bold ${
                  isChosen && isCorrect
                    ? 'border-plat-menta-strong bg-plat-menta-tint'
                    : isChosen
                      ? 'border-plat-warning border-dashed bg-plat-sun-tint'
                      : 'border-plat-line-strong bg-plat-raised hover:bg-plat-menta-tint'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        <div role="status">
          {choice && (
            <div className={`rounded-[20px] p-4 space-y-2 ${isCorrect ? 'bg-plat-menta-tint' : 'bg-plat-sun-tint'}`}>
              <p className="text-[17px] leading-6 font-bold">{isCorrect ? 'Eso es.' : 'Revisa: no es esa.'}</p>
              <p className="text-[17px] leading-[26px]">{question.explanationEs}</p>
              <div className="flex items-center gap-3">
                <SpeakButton text={question.solutionEu} className={`${SPEAK_BUTTON} bg-plat-raised!`} />
                <p lang="eu" className="text-[19px] leading-7 font-bold">
                  {question.solutionEu}
                </p>
              </div>
            </div>
          )}
        </div>

        {choice && (
          <button
            type="button"
            onClick={() => {
              setRounds((prev) => ({ ...prev, [game]: (prev[game] + 1) % GAMES[game].count }));
              startQuestion();
            }}
            className={PRIMARY_BUTTON}
          >
            Otra pregunta
          </button>
        )}
      </section>
    </div>
  );
};
