/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Panel de apoyos para TDAH, TDAH con altas capacidades y sobrecarga cognitiva:
 * - Pistas en el momento de actuar (tarjetas con la estructura de la frase)
 * - Micro-sprints de 2-4 min con retroalimentación inmediata
 * - Explicación opcional de cada regla ("¿Por qué funciona esta regla?")
 * - Autoinstrucciones opcionales
 * - Retos conceptuales en pasos cortos (altas capacidades)
 */

import React, { useState, useEffect, useRef } from 'react';
import { LearningProfileMode, SpeedMode } from '../types';
import {
  COGNITIVE_CUE_CARDS,
  CLASS_MICRO_SPRINTS,
  SELF_INSTRUCTION_STEPS,
  HIGH_CAPACITY_CHALLENGES,
  MICRO_BREAK_PROMPTS,
  MicroBreakMode,
  getNextActiveSprint,
  calculateSprintMomentum,
  shouldTriggerMicroBreak,
  getBreathingPhaseLabel,
  getAdjustedMicroBreakSeconds,
  evaluateSprintStreakBadges,
  getNewlyUnlockedBadge,
  SprintStreakBadge,
} from '../utils/neuroAdaptive';
import { speakBasque, isSpeechSupported } from '../utils/speechSynthesis';
import { InternalSpeechPanel } from './InternalSpeechPanel';
import { SprintMedalsBar } from './SprintMedalsBar';
import {
  Volume2,
  Zap,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Clock,
  Brain,
  MessageSquare,
  Send,
  Wind,
  Eye,
  Play,
  Pause,
  ArrowRight
} from 'lucide-react';

interface NeuroAdaptivePanelProps {
  learningProfile: LearningProfileMode;
  speedMode?: SpeedMode;
  completedSprintIds: string[];
  sprintSeconds: number;
  isPaused?: boolean;
  isSprintPrepActive?: boolean;
  onStartSprintTask?: () => void;
  onReopenSprintPrep?: () => void;
  onCompleteSprint: (sprintId: string) => void;
  onResetSprints: () => void;
  onSendPromptToTutor: (promptText: string) => void;
  onRequestFinishClass?: () => void;
  /** Primer intento de cada sprint: cuenta como evidencia para los objetivos. */
  onSprintAnswer?: (sprintId: string, isCorrect: boolean) => void;
}

export const NeuroAdaptivePanel: React.FC<NeuroAdaptivePanelProps> = ({
  learningProfile,
  speedMode = 'enfocado',
  completedSprintIds,
  sprintSeconds,
  isPaused = false,
  isSprintPrepActive = false,
  onStartSprintTask,
  onReopenSprintPrep,
  onCompleteSprint,
  onResetSprints,
  onSendPromptToTutor,
  onRequestFinishClass,
  onSprintAnswer,
}) => {
  // Sprints cuyo primer intento ya se ha registrado en esta clase
  const answeredSprintIdsRef = useRef<Set<string>>(new Set());

  // 1. Tarjeta de Pista Cognitiva activa (Point of Performance)
  const [selectedCueIndex, setSelectedCueIndex] = useState(0);
  const [showWhyCueRule, setShowWhyCueRule] = useState(false);
  const activeCue = COGNITIVE_CUE_CARDS[selectedCueIndex];

  // 2. Micro-Sprint atómico pre-decidido y medallas por racha
  const activeSprint = getNextActiveSprint(CLASS_MICRO_SPRINTS, completedSprintIds);
  const momentum = calculateSprintMomentum(CLASS_MICRO_SPRINTS.length, completedSprintIds);
  const badgeEvaluation = evaluateSprintStreakBadges(CLASS_MICRO_SPRINTS, completedSprintIds);
  const [newlyUnlockedBadge, setNewlyUnlockedBadge] = useState<SprintStreakBadge | null>(null);

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [sprintFeedback, setSprintFeedback] = useState<{
    isCorrect: boolean;
    message: string;
    reward?: string;
  } | null>(null);
  const [showWhySprintRule, setShowWhySprintRule] = useState(false);

  // Reiniciar estado visual cuando cambia el sprint activo
  useEffect(() => {
    if (activeSprint) {
      setSelectedOptionId(null);
      setSprintFeedback(null);
      setShowWhySprintRule(false);
    }
  }, [activeSprint?.id]);

  // 3. Micro-descanso Pomodoro ajustado dinámicamente según el Modo de Velocidad
  const breakDurationSeconds = getAdjustedMicroBreakSeconds(speedMode);
  const [isMicroBreakActive, setIsMicroBreakActive] = useState(false);
  const [microBreakMode, setMicroBreakMode] = useState<MicroBreakMode>('breathing');
  const [microBreakSeconds, setMicroBreakSeconds] = useState(breakDurationSeconds);
  const [isMicroBreakRunning, setIsMicroBreakRunning] = useState(true);

  useEffect(() => {
    if (!isMicroBreakActive) {
      setMicroBreakSeconds(breakDurationSeconds);
    }
  }, [breakDurationSeconds, isMicroBreakActive]);

  useEffect(() => {
    let breakInterval: any = null;
    if (isMicroBreakActive && isMicroBreakRunning && !isPaused && microBreakSeconds > 0) {
      breakInterval = setInterval(() => {
        setMicroBreakSeconds(prev => (prev <= 1 ? 0 : prev - 1));
      }, 1000);
    }
    return () => clearInterval(breakInterval);
  }, [isMicroBreakActive, isMicroBreakRunning, isPaused, microBreakSeconds]);

  const startMicroBreak = (mode: MicroBreakMode = microBreakMode) => {
    setMicroBreakMode(mode);
    setMicroBreakSeconds(breakDurationSeconds);
    setIsMicroBreakRunning(true);
    setIsMicroBreakActive(true);
  };

  const finishMicroBreak = () => {
    setIsMicroBreakActive(false);
    setIsMicroBreakRunning(false);
  };

  // 4. Metacognición: Autoinstrucciones (habla en voz alta -> habla privada)
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [speechMode, setSpeechMode] = useState<'voz_alta' | 'habla_interna'>('voz_alta');
  const [showMetacognition, setShowMetacognition] = useState(false);

  const toggleSelfInstructionStep = (stepNumber: number) => {
    setCheckedSteps(prev =>
      prev.includes(stepNumber) ? prev.filter(n => n !== stepNumber) : [...prev, stepNumber]
    );
  };

  // 5. Desafíos Altas Capacidades
  const [challengeIndex, setChallengeIndex] = useState(0);
  const activeChallenge = HIGH_CAPACITY_CHALLENGES[challengeIndex];

  const handleSelectSprintOption = (optionId: string) => {
    if (!activeSprint) return;
    const option = activeSprint.options.find(o => o.id === optionId);
    if (!option) return;

    if (!answeredSprintIdsRef.current.has(activeSprint.id)) {
      answeredSprintIdsRef.current.add(activeSprint.id);
      onSprintAnswer?.(activeSprint.id, option.isCorrect);
    }

    setSelectedOptionId(optionId);
    setSprintFeedback({
      isCorrect: option.isCorrect,
      message: option.calibrationFeedback,
      reward: option.isCorrect ? activeSprint.completionMessage : undefined,
    });
  };

  const handleAdvanceSprint = () => {
    if (activeSprint) {
      const nextCompletedIds = completedSprintIds.includes(activeSprint.id)
        ? completedSprintIds
        : [...completedSprintIds, activeSprint.id];
      const earnedBadge = getNewlyUnlockedBadge(
        completedSprintIds,
        nextCompletedIds,
        CLASS_MICRO_SPRINTS
      );
      if (earnedBadge) {
        setNewlyUnlockedBadge(earnedBadge);
      }
      onCompleteSprint(activeSprint.id);
      if (shouldTriggerMicroBreak(nextCompletedIds.length, CLASS_MICRO_SPRINTS.length, speedMode)) {
        startMicroBreak('breathing');
      }
    }
  };

  const formatSecs = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const getSlotColors = (roleColor: 'brand' | 'mar' | 'accent') => {
    switch (roleColor) {
      case 'brand':
        return 'bg-[#FEF2F2] border-[#FCA5A5] text-[#C04A38]';
      case 'mar':
        return 'bg-[#EBF4FF] border-[#93C5FD] text-[#2B6CB0]';
      case 'accent':
        return 'bg-[#F0FDF4] border-[#86EFAC] text-[#2D5D46]';
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. MICRO-SPRINT PRE-DECIDIDO */}
      <div className="p-3.5 bg-[#FBF9F4] border border-[#E4DFD5] rounded-xl space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2D5D46]">
            <Zap className="w-4 h-4 text-[#D9822B]" />
            <span>{momentum.stateLabel}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {!isMicroBreakActive && (
              <button
                type="button"
                onClick={() => startMicroBreak('breathing')}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border border-[#C4BCAD] bg-white text-[#1C1B1A] hover:border-[#2B6CB0] hover:text-[#2B6CB0] transition-colors whitespace-nowrap"
                title={`Pausa guiada de ${breakDurationSeconds} segundos para evitar fatiga cognitiva`}
              >
                <Wind className="w-3 h-3 text-[#2B6CB0]" aria-hidden="true" />
                <span>Micro-descanso ({breakDurationSeconds} s)</span>
              </button>
            )}
            <span className="font-mono text-xs font-bold text-[#1C1B1A] tabular-nums">
              {momentum.percent}%
            </span>
          </div>
        </div>

        {/* Barra de progreso visual inmediata */}
        <div className="w-full h-2 bg-[#EFECE4] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#2D5D46] transition-all duration-300"
            style={{ width: `${momentum.percent}%` }}
          />
        </div>

        {/* Sistema de medallas e insignias por micro-sprints consecutivos */}
        <SprintMedalsBar
          consecutiveStreak={badgeEvaluation.consecutiveStreak}
          badges={badgeEvaluation.badges}
          unlockedCount={badgeEvaluation.unlockedCount}
          newlyUnlockedBadge={newlyUnlockedBadge}
          onDismissUnlockBanner={() => setNewlyUnlockedBadge(null)}
        />

        {isMicroBreakActive ? (() => {
          const activePrompt = MICRO_BREAK_PROMPTS[microBreakMode];
          const phaseInfo = getBreathingPhaseLabel(microBreakSeconds, microBreakMode, breakDurationSeconds);
          const dynamicBreakTitle = activePrompt.titleEs.replace('(30 s)', `(${breakDurationSeconds} s)`);
          return (
            <div
              role="region"
              aria-label={`Micro-descanso guiado de ${breakDurationSeconds} segundos`}
              className="pt-3 space-y-3 border-t border-[#E4DFD5]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#2B6CB0]">
                  {dynamicBreakTitle}
                </span>
                <span className="text-xs font-mono font-bold text-[#1C1B1A] tabular-nums flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#2B6CB0]" aria-hidden="true" />
                  {formatSecs(microBreakSeconds)}
                </span>
              </div>

              {/* Selector entre respiración y descanso visual */}
              <div className="flex items-center gap-1 p-1 bg-[#EFECE4] rounded-lg text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMicroBreakMode('breathing');
                    setMicroBreakSeconds(breakDurationSeconds);
                    setIsMicroBreakRunning(true);
                  }}
                  className={`flex-1 py-1.5 px-2 rounded-md font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                    microBreakMode === 'breathing'
                      ? 'bg-white text-[#1C1B1A] shadow-2xs font-semibold'
                      : 'text-[#66625C] hover:text-[#1C1B1A]'
                  }`}
                >
                  <Wind className="w-3.5 h-3.5 text-[#2B6CB0]" aria-hidden="true" />
                  <span>{MICRO_BREAK_PROMPTS.breathing.tabLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMicroBreakMode('look_away');
                    setMicroBreakSeconds(breakDurationSeconds);
                    setIsMicroBreakRunning(true);
                  }}
                  className={`flex-1 py-1.5 px-2 rounded-md font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                    microBreakMode === 'look_away'
                      ? 'bg-white text-[#1C1B1A] shadow-2xs font-semibold'
                      : 'text-[#66625C] hover:text-[#1C1B1A]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 text-[#2D5D46]" aria-hidden="true" />
                  <span>{MICRO_BREAK_PROMPTS.look_away.tabLabel}</span>
                </button>
              </div>

              {/* Guía visual calmada */}
              <div className="p-4 bg-[#EBF4FF]/60 border border-[#93C5FD] rounded-xl text-center space-y-2.5">
                <div className="font-display text-base font-bold text-[#1C1B1A]">
                  {phaseInfo.phaseLabel}
                </div>
                <p className="text-xs text-[#66625C] leading-relaxed">
                  {activePrompt.guidance}
                </p>
                <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#2B6CB0] transition-all duration-300"
                    style={{ width: `${phaseInfo.cycleProgressPercent}%` }}
                  />
                </div>
              </div>

              {/* Controles de pausa y reanudación al siguiente sprint */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setIsMicroBreakRunning(!isMicroBreakRunning)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C4BCAD] bg-white text-xs font-medium text-[#1C1B1A] hover:bg-[#EFECE4] transition-colors"
                >
                  {isMicroBreakRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isMicroBreakRunning ? 'Pausar' : 'Reanudar'}</span>
                </button>

                <button
                  type="button"
                  onClick={finishMicroBreak}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2D5D46] hover:bg-[#23503B] text-white text-xs font-semibold transition-colors"
                >
                  <span>
                    {microBreakSeconds === 0
                      ? activeSprint
                        ? `Continuar a ${activeSprint.titleEs.split('·')[0].trim()}`
                        : 'Volver a la sesión'
                      : activeSprint
                        ? `Saltar y seguir a ${activeSprint.titleEs.split('·')[0].trim()}`
                        : 'Volver a la sesión'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })() : activeSprint && isSprintPrepActive && onStartSprintTask ? (
          <InternalSpeechPanel
            sprintId={activeSprint.id}
            sprintTitleEs={activeSprint.titleEs}
            sprintTimerText={formatSecs(sprintSeconds)}
            onStartSprintTask={onStartSprintTask}
          />
        ) : activeSprint ? (
          <div className="pt-2 space-y-3 border-t border-[#E4DFD5]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#C04A38]">
                {activeSprint.titleEs}
              </span>
              <span
                className={`text-xs font-mono font-bold flex items-center gap-1 tabular-nums ${
                  isPaused ? 'text-[#2B6CB0]' : 'text-[#1C1B1A]'
                }`}
              >
                <Clock className="w-3.5 h-3.5 text-[#2B6CB0]" />
                <span>{formatSecs(sprintSeconds)}</span>
                {isPaused && <span className="font-sans text-[11px] font-semibold">· Pausado</span>}
              </span>
            </div>

            {/* Una sola instrucción física concreta (reducción de carga extrínseca) */}
            <p className="text-xs text-[#1C1B1A] leading-relaxed font-medium">
              {activeSprint.physicalActionPrompt}
            </p>

            {/* Estímulo en euskera con audio (doble codificación) */}
            <div className="p-3 bg-white border border-[#E4DFD5] rounded-lg flex items-center justify-between gap-3">
              <div>
                <div className="font-serif text-base font-bold text-[#1C1B1A]">
                  {activeSprint.targetPhraseEu}
                </div>
                <div className="text-[11px] text-[#66625C] font-mono italic">
                  {activeSprint.targetPronunciation} · {activeSprint.targetTranslation}
                </div>
              </div>
              {isSpeechSupported() && (
                <button
                  type="button"
                  onClick={() => speakBasque(activeSprint.targetPhraseEu)}
                  className="p-2 rounded-lg bg-[#FBF9F4] border border-[#C4BCAD] text-[#C04A38] hover:bg-[#FEF2F2] transition-colors shrink-0"
                  title="Escuchar estímulo auditivo"
                  aria-label="Escuchar estímulo auditivo del micro-sprint"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Opciones atómicas */}
            <div className="space-y-1.5">
              {activeSprint.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectSprintOption(opt.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
                      isSelected
                        ? opt.isCorrect
                          ? 'bg-[#EBF4FF] border-[#2B6CB0] text-[#1C1B1A] font-semibold'
                          : 'bg-[#FFFBEB] border-[#D9822B] text-[#1C1B1A]'
                        : 'bg-white border-[#C4BCAD] hover:border-[#1C1B1A] text-[#1C1B1A]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Retroalimentación inmediata centrada en la tarea */}
            {sprintFeedback && (
              <div
                className={`p-3 rounded-lg border text-xs space-y-2 ${
                  sprintFeedback.isCorrect
                    ? 'bg-[#F0FDF4] border-[#86EFAC] text-[#1C1B1A]'
                    : 'bg-[#FFFBEB] border-[#FDE68A] text-[#1C1B1A]'
                }`}
              >
                <div className="font-semibold text-[#2D5D46]">
                  {sprintFeedback.isCorrect ? sprintFeedback.reward : 'Calibración neutra (sin penalización)'}
                </div>
                <p className="leading-relaxed text-[#1C1B1A]">{sprintFeedback.message}</p>

                {sprintFeedback.isCorrect && (
                  <button
                    type="button"
                    onClick={handleAdvanceSprint}
                    className="w-full py-2 bg-[#2D5D46] hover:bg-[#23503B] text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Continuar al siguiente micro-sprint</span>
                  </button>
                )}
              </div>
            )}

            {/* Revelación progresiva opcional + acceso rápido al discurso interno */}
            <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowWhySprintRule(!showWhySprintRule)}
                aria-expanded={showWhySprintRule}
                className="text-xs text-[#2B6CB0] hover:underline font-medium flex items-center gap-1"
              >
                {showWhySprintRule ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                <span>¿Por qué funciona esta regla? (Opcional)</span>
              </button>

              {onReopenSprintPrep && (
                <button
                  type="button"
                  onClick={onReopenSprintPrep}
                  className="text-[11px] text-[#66625C] hover:text-[#1C1B1A] underline flex items-center gap-1"
                >
                  <MessageSquare className="w-3 h-3" aria-hidden="true" />
                  <span>Discurso interno</span>
                </button>
              )}
            </div>
            {showWhySprintRule && (
              <p className="mt-2 p-2.5 bg-white border border-[#E4DFD5] rounded-lg text-xs text-[#66625C] leading-relaxed">
                {activeSprint.whyRuleWorks}
              </p>
            )}
          </div>
        ) : (
          <div className="pt-2 space-y-2 border-t border-[#E4DFD5] text-xs">
            <div className="font-semibold text-[#2D5D46]">
              Has completado los 4 micro-sprints de la sesión.
            </div>
            <p className="text-[#66625C]">
              Puedes practicar libremente con la profesora IA o repetir la secuencia.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {onRequestFinishClass && (
                <button
                  type="button"
                  onClick={onRequestFinishClass}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#2D5D46] hover:bg-[#23503B] text-white rounded-lg text-xs font-semibold transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Registrar ánimo y finalizar</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setNewlyUnlockedBadge(null);
                  onResetSprints();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#C4BCAD] rounded-lg text-xs font-medium text-[#1C1B1A] hover:bg-[#EFECE4]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reiniciar micro-sprints</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 2. TARJETA DE PISTA COGNITIVA (Externalización de Memoria de Trabajo + Doble Codificación) */}
      <div className="p-4 bg-white border border-[#E4DFD5] rounded-xl space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold text-[#2B6CB0] uppercase tracking-wide">
              Memoria externa (Point of Performance)
            </div>
            <h4 className="font-display text-sm font-bold text-[#1C1B1A]">
              {activeCue.titleEs}
            </h4>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-[#EFECE4] p-0.5 rounded-lg text-[11px]">
            {COGNITIVE_CUE_CARDS.map((cue, idx) => (
              <button
                key={cue.id}
                type="button"
                onClick={() => {
                  setSelectedCueIndex(idx);
                  setShowWhyCueRule(false);
                }}
                className={`px-2 py-1 rounded font-medium transition-colors whitespace-nowrap ${
                  selectedCueIndex === idx
                    ? 'bg-white text-[#1C1B1A] shadow-2xs font-semibold'
                    : 'text-[#66625C] hover:text-[#1C1B1A]'
                }`}
              >
                {cue.shortTabLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Doble codificación visual (3 bloques espaciales con color + guía cinestésica) */}
        <div className="grid grid-cols-3 gap-2">
          {activeCue.visualFormula.map((slot, i) => (
            <div
              key={i}
              className={`p-2 rounded-lg border text-left space-y-1 ${getSlotColors(slot.roleColor)}`}
            >
              <div className="text-[10px] font-semibold uppercase tracking-tight">
                {slot.slotLabel}
              </div>
              <div className="font-serif text-sm font-bold text-[#1C1B1A]">
                {slot.tokenEu}
              </div>
              <div className="text-[10px] text-[#66625C] leading-snug">
                {slot.slotHint}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 text-xs text-[#66625C]">
          <span>{activeCue.pointOfPerformanceTip}</span>
          {isSpeechSupported() && (
            <button
              type="button"
              onClick={() => speakBasque(activeCue.audioPhrase)}
              className="p-1.5 rounded-lg border border-[#C4BCAD] text-[#1C1B1A] hover:bg-[#EFECE4] shrink-0"
              title="Escuchar modelo completo"
              aria-label={`Escuchar ${activeCue.audioPhrase}`}
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Revelación progresiva de la explicación extensa */}
        <div>
          <button
            type="button"
            onClick={() => setShowWhyCueRule(!showWhyCueRule)}
            aria-expanded={showWhyCueRule}
            className="text-xs text-[#2B6CB0] hover:underline font-medium flex items-center gap-1"
          >
            {showWhyCueRule ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            <span>¿Por qué funciona esta regla?</span>
          </button>
          {showWhyCueRule && (
            <p className="mt-2 p-2.5 bg-[#FBF9F4] border border-[#E4DFD5] rounded-lg text-xs text-[#1C1B1A] leading-relaxed">
              {activeCue.whyRuleWorks}
            </p>
          )}
        </div>
      </div>

      {/* 3. ENTRENADOR DE AUTOINSTRUCCIONES (Metacognición y Habla Interna) */}
      <div className="p-4 bg-white border border-[#E4DFD5] rounded-xl space-y-3">
        <button
          type="button"
          onClick={() => setShowMetacognition(!showMetacognition)}
          aria-expanded={showMetacognition}
          className="w-full flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#2D5D46]" />
            <div>
              <div className="text-xs font-bold text-[#1C1B1A]">
                Guía de autoinstrucciones (Habla interna)
              </div>
              <div className="text-[11px] text-[#66625C]">
                Secuencia tus 3 pasos mentales antes de responder
              </div>
            </div>
          </div>
          {showMetacognition ? <ChevronUp className="w-4 h-4 text-[#66625C]" /> : <ChevronDown className="w-4 h-4 text-[#66625C]" />}
        </button>

        {showMetacognition && (
          <div className="space-y-3 pt-2 border-t border-[#E4DFD5]">
            <div className="flex items-center gap-1 p-1 bg-[#EFECE4] rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setSpeechMode('voz_alta')}
                className={`flex-1 py-1 rounded font-medium ${
                  speechMode === 'voz_alta' ? 'bg-white text-[#1C1B1A] shadow-2xs font-semibold' : 'text-[#66625C]'
                }`}
              >
                Paso A: En voz alta
              </button>
              <button
                type="button"
                onClick={() => setSpeechMode('habla_interna')}
                className={`flex-1 py-1 rounded font-medium ${
                  speechMode === 'habla_interna' ? 'bg-white text-[#1C1B1A] shadow-2xs font-semibold' : 'text-[#66625C]'
                }`}
              >
                Paso B: Habla privada
              </button>
            </div>

            <div className="space-y-2">
              {SELF_INSTRUCTION_STEPS.map((step) => {
                const isChecked = checkedSteps.includes(step.stepNumber);
                return (
                  <label
                    key={step.stepNumber}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                      isChecked
                        ? 'bg-[#F0FDF4] border-[#86EFAC]'
                        : 'bg-[#FBF9F4] border-[#E4DFD5]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleSelfInstructionStep(step.stepNumber)}
                      className="mt-0.5 accent-[#2D5D46]"
                    />
                    <div className="space-y-0.5">
                      <div className="font-semibold text-[#1C1B1A]">{step.internalQuestion}</div>
                      <div className="text-[#2D5D46] italic">
                        {speechMode === 'voz_alta' ? step.aloudPrompt : 'Repítelo mentalmente en silencio.'}
                      </div>
                      <div className="text-[11px] text-[#66625C]">{step.actionCheck}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 4. DESAFÍO DE ALTAS CAPACIDADES (Alta Demanda / Baja Fricción) */}
      {(learningProfile === 'tdah_altas_capacidades' || learningProfile === 'tdah_ejecutivo') && (
        <div className="p-4 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D9822B]">
              <Brain className="w-4 h-4" />
              <span>Alta demanda · Baja fricción ({activeChallenge.domain})</span>
            </div>
            <button
              type="button"
              onClick={() => setChallengeIndex((challengeIndex + 1) % HIGH_CAPACITY_CHALLENGES.length)}
              className="text-[11px] text-[#1C1B1A] underline font-medium"
            >
              Cambiar tema
            </button>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-[#1C1B1A]">
              {activeChallenge.titleEs}
            </h4>
            <p className="text-xs text-[#66625C] mt-1 leading-relaxed">
              {activeChallenge.conceptualHook}
            </p>
          </div>

          <div className="p-2.5 bg-white border border-[#FDE68A] rounded-lg space-y-1">
            <div className="font-serif text-sm font-bold text-[#1C1B1A]">
              {activeChallenge.starterPromptEu}
            </div>
            <div className="text-[11px] text-[#66625C] italic">
              {activeChallenge.starterTranslation}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#66625C]">
              {activeChallenge.microStepInstruction}
            </span>
            <button
              type="button"
              onClick={() => onSendPromptToTutor(activeChallenge.starterPromptEu)}
              className="px-3 py-1.5 bg-[#1C1B1A] hover:bg-[#33312E] text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Debatir en 1 clic</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
