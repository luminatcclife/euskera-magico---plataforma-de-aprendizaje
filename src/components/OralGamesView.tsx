/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { numberToEuskera } from '../utils/euskeraGrammar';
import { PracticeGame } from '../utils/today';
import { speakBasque, isSpeechSupported } from '../utils/speechSynthesis';
import { 
  Gamepad2, 
  Volume2, 
  Sparkles, 
  Check, 
  RefreshCw, 
  Trophy,
  HelpCircle,
  Play
} from 'lucide-react';

interface OralGamesViewProps {
  /** Juego con el que se abre. */
  initialGame?: PracticeGame;
  /** Primer intento de cada ronda: cuenta como evidencia para los objetivos. */
  onGameAnswer?: (gameKey: string, isCorrect: boolean) => void;
}

export const OralGamesView: React.FC<OralGamesViewProps> = ({ initialGame = 'vigesimal', onGameAnswer }) => {
  const [activeGame, setActiveGame] = useState<PracticeGame>(initialGame);
  // Rondas ya registradas: solo cuenta el primer intento de cada una
  const [vigesimalRound, setVigesimalRound] = useState(0);
  const [ergRound, setErgRound] = useState(0);
  const recordedVigesimalRoundRef = useRef<number | null>(null);
  const recordedErgRoundRef = useRef<number | null>(null);

  // --- JUEGO 1: DESAFÍO VIGESIMAL ---
  const [currentNum, setCurrentNum] = useState<number>(35);
  const [userNumChoice, setUserNumChoice] = useState<string>('');
  const [numFeedback, setNumFeedback] = useState<string | null>(null);
  const [scoreVigesimal, setScoreVigesimal] = useState<number>(0);

  const generateNewNumber = () => {
    const list = [20, 25, 30, 35, 40, 47, 50, 57, 60, 65, 70, 75, 80, 85, 90, 97];
    const next = list[Math.floor(Math.random() * list.length)];
    setCurrentNum(next);
    setUserNumChoice('');
    setNumFeedback(null);
    setVigesimalRound(prev => prev + 1);
  };

  const currentNumInfo = numberToEuskera(currentNum);

  // Opciones para selección múltiple
  const vigesimalOptions = React.useMemo(() => {
    const correct = currentNumInfo.text;
    const pool = [
      'hogeita hamabost',
      'berrogeita hamazazpi',
      'berrogei',
      'hirurogei',
      'laurogei',
      'hogeita bost',
      'berrogeita hamar',
      'hirurogeita hamabost',
      'laurogeita hamazazpi'
    ];
    const wrongs = pool.filter(p => p !== correct).slice(0, 3);
    return [correct, ...wrongs].sort(() => Math.random() - 0.5);
  }, [currentNum]);

  const handleSelectNumOption = (opt: string) => {
    if (recordedVigesimalRoundRef.current !== vigesimalRound) {
      recordedVigesimalRoundRef.current = vigesimalRound;
      onGameAnswer?.('vigesimal', opt === currentNumInfo.text);
    }
    setUserNumChoice(opt);
    if (opt === currentNumInfo.text) {
      setNumFeedback('Bikain! Oso ondo egina.');
      setScoreVigesimal(prev => prev + 10);
    } else {
      setNumFeedback(`Casi: ${currentNum} se dice «${currentNumInfo.text}» (${currentNumInfo.breakdown}).`);
    }
  };

  // --- JUEGO 2: PUZZLE DEL ERGATIVO (-K) ---
  const [ergIndex, setErgIndex] = useState(0);
  const [ergFeedback, setErgFeedback] = useState<string | null>(null);
  const [scoreErg, setScoreErg] = useState(0);

  const ergativeChallenges = [
    {
      sentenceEu: 'Ander___ liburu bat irakurri du.',
      options: ['rek', 'k', 'ak', '— (inork ez)'],
      correct: 'rek',
      explanation: 'Ander es nombre propio terminado en consonante: añade -ek (Mirenek bezala) y la -r final se escribe doble: Anderrek.',
      translation: 'Ander ha leído un libro.'
    },
    {
      sentenceEu: 'Amaia___ mendira joan da.',
      options: ['k', 'ek', '— (inork ez)', 'ak'],
      correct: '— (inork ez)',
      explanation: '¡Atención! "Joan da" es intransitivo (NOR kasua). El sujeto NO lleva marca de ergativo.',
      translation: 'Amaia ha ido al monte.'
    },
    {
      sentenceEu: 'Neskak kafesnea edan ___ .',
      options: ['du', 'da', 'dute', 'gara'],
      correct: 'du',
      explanation: 'El sujeto es singular (neskak) y el verbo ukan en 3.ª persona singular es "du".',
      translation: 'La chica ha bebido el café con leche.'
    }
  ];

  const currentErg = ergativeChallenges[ergIndex];

  const handleSelectErg = (choice: string) => {
    if (recordedErgRoundRef.current !== ergRound) {
      recordedErgRoundRef.current = ergRound;
      onGameAnswer?.(`ergatibo:${ergIndex}`, choice === currentErg.correct);
    }
    if (choice === currentErg.correct) {
      setErgFeedback('Oso ondo! Ezin hobea.');
      setScoreErg(prev => prev + 10);
    } else {
      setErgFeedback(`Revisa la función: ${currentErg.explanation}`);
    }
  };

  const handleNextErg = () => {
    setErgIndex((ergIndex + 1) % ergativeChallenges.length);
    setErgFeedback(null);
    setErgRound(prev => prev + 1);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* CABECERA DE JUEGOS Y PRÁCTICA ORAL */}
      <section className="bg-white border border-[#E4DFD5] rounded-xl p-6 sm:p-8 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-[#2B6CB0] uppercase tracking-wider">
              Ahozko Jolasak & Ekoizpen Praktikoa
            </div>
            <h2 className="font-display text-3xl font-semibold text-[#1C1B1A]">
              Juegos didácticos y agilidad oral
            </h2>
            <p className="text-xs sm:text-sm text-[#66625C]">
              Pierde el miedo al error a través de dinámicas lúdicas de reconocimiento auditivo y automatización sintáctica.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveGame('vigesimal')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeGame === 'vigesimal'
                  ? 'bg-[#D9822B] text-white shadow-xs'
                  : 'bg-[#EFECE4] text-[#1C1B1A] hover:bg-[#E4DFD5]'
              }`}
            >
              1. Números vigesimales
            </button>
            <button
              onClick={() => setActiveGame('ergatibo')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeGame === 'ergatibo'
                  ? 'bg-[#C04A38] text-white shadow-xs'
                  : 'bg-[#EFECE4] text-[#1C1B1A] hover:bg-[#E4DFD5]'
              }`}
            >
              2. Reto del Ergativo (-k)
            </button>
          </div>
        </div>
      </section>

      {/* JUEGO 1: DESAFÍO DE NÚMEROS VIGESIMALES */}
      {activeGame === 'vigesimal' && (
        <section className="bg-white border-2 border-[#D9822B] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#D9822B] uppercase tracking-wide flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Zenbaki Vigesimalen Jolasa
            </span>

            <div className="text-xs font-semibold text-[#1C1B1A] flex items-center gap-1">
              <Trophy className="w-4 h-4 text-[#D9822B]" />
              Puntuazioa: <span className="font-mono text-sm">{scoreVigesimal} pt</span>
            </div>
          </div>

          <div className="p-8 bg-[#FFFBEB] rounded-xl border border-[#FDE68A] text-center space-y-3">
            <div className="text-xs text-[#66625C] uppercase tracking-wider font-semibold">
              ¿Cómo se dice en euskera el número...?
            </div>
            <div className="font-display text-6xl sm:text-7xl font-bold text-[#1C1B1A]">
              {currentNum}
            </div>

            <div className="flex items-center justify-center gap-2 pt-2">
              {isSpeechSupported() && (
                <button
                  onClick={() => speakBasque(currentNumInfo.text)}
                  className="px-3 py-1 bg-white text-xs text-[#D9822B] font-medium rounded border border-[#FDE68A] hover:bg-[#FDFBF7] flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Escuchar solución al oído
                </button>
              )}
              <button
                onClick={generateNewNumber}
                className="px-3 py-1 bg-white text-xs text-[#66625C] font-medium rounded border border-[#C4BCAD] hover:bg-[#EFECE4] flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Otro número
              </button>
            </div>
          </div>

          {/* Opciones */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {vigesimalOptions.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleSelectNumOption(opt)}
                className={`p-4 rounded-xl border text-left text-sm font-serif font-semibold transition-all ${
                  userNumChoice === opt
                    ? opt === currentNumInfo.text
                      ? 'bg-[#EBF4FF] border-[#2B6CB0] text-[#2B6CB0]'
                      : 'bg-[#FEF2F2] border-[#C04A38] text-[#C04A38]'
                    : 'bg-white border-[#E4DFD5] hover:border-[#ADA493] text-[#1C1B1A]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          {numFeedback && (
            <div className={`p-4 rounded-xl text-xs sm:text-sm font-medium ${
              numFeedback.includes('Bikain')
                ? 'bg-[#F0FDF4] text-[#2D5D46] border border-[#86EFAC]'
                : 'bg-[#FFFBEB] text-[#D9822B] border border-[#FDE68A]'
            }`}>
              {numFeedback}
            </div>
          )}
        </section>
      )}

      {/* JUEGO 2: RETO DEL ERGATIVO */}
      {activeGame === 'ergatibo' && (
        <section className="bg-white border-2 border-[#C04A38] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#C04A38] uppercase tracking-wide flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Ergatiboaren Erronka
            </span>

            <div className="text-xs font-semibold text-[#1C1B1A] flex items-center gap-1">
              <Trophy className="w-4 h-4 text-[#C04A38]" />
              Puntuazioa: <span className="font-mono text-sm">{scoreErg} pt</span>
            </div>
          </div>

          <div className="p-8 bg-[#FEF2F2] rounded-xl border border-[#FCA5A5] text-center space-y-3">
            <div className="text-xs text-[#66625C] uppercase tracking-wider font-semibold">
              Completa la frase con la marca gramatical adecuada:
            </div>

            <div className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1B1A]">
              {currentErg.sentenceEu}
            </div>

            <div className="text-xs text-[#66625C] italic">
              «{currentErg.translation}»
            </div>
          </div>

          {/* Opciones */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {currentErg.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleSelectErg(opt)}
                className="p-3.5 rounded-xl border border-[#E4DFD5] hover:border-[#C04A38] bg-white text-sm font-bold text-[#1C1B1A] text-center transition-all"
              >
                {opt}
              </button>
            ))}
          </div>

          {ergFeedback && (
            <div className={`p-4 rounded-xl text-xs sm:text-sm font-medium ${
              ergFeedback.includes('Oso ondo')
                ? 'bg-[#F0FDF4] text-[#2D5D46] border border-[#86EFAC]'
                : 'bg-[#FFFBEB] text-[#D9822B] border border-[#FDE68A]'
            }`}>
              {ergFeedback}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              onClick={handleNextErg}
              className="px-4 py-2 bg-[#1C1B1A] text-white text-xs font-semibold rounded-lg hover:bg-[#33312E] transition-colors"
            >
              Hurrengo galdera (Siguiente reto) →
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
