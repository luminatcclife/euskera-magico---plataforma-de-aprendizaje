/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Registro de Ánimo al finalizar cada clase:
 * Permite al estudiante elegir un icono representativo de su estado cognitivo y emocional
 * para calibrar automáticamente el ritmo de micro-sprints y el tono de la profesora IA.
 */

import React, { useEffect, useState } from 'react';
import { MoodCheckInEntry, SessionMoodId } from '../types';
import {
  MoodIconKey,
  SESSION_MOOD_OPTIONS,
  SPEED_MODE_CONFIGS,
  SessionMoodConfig,
  buildMoodCheckInEntry,
  computeCognitiveCalibrationFromMood,
} from '../utils/neuroAdaptive';
import {
  Sun,
  Compass,
  Flame,
  BatteryLow,
  CloudRain,
  Check,
  X,
  Brain,
  ArrowRight,
} from 'lucide-react';

interface MoodCheckInModalProps {
  isOpen: boolean;
  lessonTopic: string;
  completedSprintsCount: number;
  totalSprintsCount: number;
  onCancel: () => void;
  onConfirmFinish: (entry: MoodCheckInEntry | null) => void;
}

export const renderMoodIcon = (iconKey: MoodIconKey, className: string) => {
  switch (iconKey) {
    case 'sun':
      return <Sun className={className} aria-hidden="true" />;
    case 'compass':
      return <Compass className={className} aria-hidden="true" />;
    case 'flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'battery-low':
      return <BatteryLow className={className} aria-hidden="true" />;
    case 'cloud-rain':
      return <CloudRain className={className} aria-hidden="true" />;
  }
};

export const getMoodToneClasses = (
  tone: SessionMoodConfig['accentTone'],
  isSelected: boolean
) => {
  if (!isSelected) {
    return {
      card: 'bg-white border-[#E4DFD5] hover:border-[#1C1B1A] text-[#1C1B1A]',
      medallion: 'bg-[#FBF9F4] border-[#E4DFD5] text-[#66625C]',
      label: 'text-[#1C1B1A]',
      sublabel: 'text-[#66625C]',
    };
  }

  switch (tone) {
    case 'accent':
      return {
        card: 'bg-[#F0FDF4] border-[#2D5D46] ring-1 ring-[#2D5D46] text-[#1C1B1A]',
        medallion: 'bg-white border-[#2D5D46] text-[#2D5D46]',
        label: 'text-[#2D5D46]',
        sublabel: 'text-[#2D5D46]',
      };
    case 'mar':
      return {
        card: 'bg-[#EBF4FF] border-[#2B6CB0] ring-1 ring-[#2B6CB0] text-[#1C1B1A]',
        medallion: 'bg-white border-[#2B6CB0] text-[#2B6CB0]',
        label: 'text-[#2B6CB0]',
        sublabel: 'text-[#2B6CB0]',
      };
    case 'brand':
      return {
        card: 'bg-[#FEF2F2] border-[#C04A38] ring-1 ring-[#C04A38] text-[#1C1B1A]',
        medallion: 'bg-white border-[#C04A38] text-[#C04A38]',
        label: 'text-[#C04A38]',
        sublabel: 'text-[#C04A38]',
      };
    case 'ochre':
      return {
        card: 'bg-[#FFFBEB] border-[#D9822B] ring-1 ring-[#D9822B] text-[#1C1B1A]',
        medallion: 'bg-white border-[#D9822B] text-[#B45309]',
        label: 'text-[#B45309]',
        sublabel: 'text-[#B45309]',
      };
    case 'muted':
      return {
        card: 'bg-[#EFECE4] border-[#1C1B1A] ring-1 ring-[#1C1B1A] text-[#1C1B1A]',
        medallion: 'bg-white border-[#1C1B1A] text-[#1C1B1A]',
        label: 'text-[#1C1B1A]',
        sublabel: 'text-[#66625C]',
      };
  }
};

export const MoodCheckInModal: React.FC<MoodCheckInModalProps> = ({
  isOpen,
  lessonTopic,
  completedSprintsCount,
  totalSprintsCount,
  onCancel,
  onConfirmFinish,
}) => {
  const [selectedMoodId, setSelectedMoodId] = useState<SessionMoodId | null>(null);
  const [note, setNote] = useState('');
  const onCancelRef = React.useRef(onCancel);
  onCancelRef.current = onCancel;

  useEffect(() => {
    if (isOpen) {
      setSelectedMoodId(null);
      setNote('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancelRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const calibration = selectedMoodId
    ? computeCognitiveCalibrationFromMood(selectedMoodId, completedSprintsCount)
    : null;

  const handleSave = () => {
    if (!selectedMoodId) return;
    const entry = buildMoodCheckInEntry({
      moodId: selectedMoodId,
      lessonTopic,
      completedSprintsCount,
      note,
    });
    onConfirmFinish(entry);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mood-checkin-title"
      className="fixed inset-0 z-50 bg-[#1C1B1A]/75 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl bg-[#FBF9F4] border-2 border-[#1C1B1A] rounded-2xl p-6 sm:p-8 shadow-xl space-y-6 text-[#1C1B1A]">
        {/* Cabecera */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E4DFD5] pb-4">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#2D5D46]">
              Gaurko saioaren itxiera · Registro de Ánimo
            </div>
            <h2
              id="mood-checkin-title"
              className="font-display text-2xl font-bold text-[#1C1B1A] tracking-tight"
            >
              ¿Cómo te has sentido durante la clase?
            </h2>
            <p className="text-xs text-[#66625C]">
              {lessonTopic} · <span className="tabular-nums font-medium">{completedSprintsCount}/{totalSprintsCount} micro-sprints completados</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="p-2 rounded-lg border border-[#C4BCAD] bg-white text-[#66625C] hover:text-[#1C1B1A] hover:bg-[#EFECE4] transition-colors shrink-0"
            aria-label="Seguir en clase"
            title="Seguir en clase"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Selector de 5 iconos representativos */}
        <div
          role="radiogroup"
          aria-label="Estado de ánimo y carga mental durante la sesión"
          className="grid grid-cols-2 sm:grid-cols-5 gap-2.5"
        >
          {SESSION_MOOD_OPTIONS.map((option) => {
            const isSelected = selectedMoodId === option.id;
            const toneClasses = getMoodToneClasses(option.accentTone, isSelected);
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedMoodId(option.id)}
                className={`p-3 rounded-xl border text-center flex flex-col items-center gap-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B6CB0] ${toneClasses.card}`}
              >
                <div
                  className={`w-11 h-11 rounded-full border flex items-center justify-center transition-colors ${toneClasses.medallion}`}
                >
                  {renderMoodIcon(option.iconKey, 'w-5 h-5')}
                </div>
                <div className="space-y-0.5">
                  <div className={`font-display text-xs font-bold leading-tight ${toneClasses.label}`}>
                    {option.labelEs}
                  </div>
                  <div className={`text-[10px] font-medium ${toneClasses.sublabel}`}>
                    {option.labelEu}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Vista previa en vivo del ajuste de carga cognitiva futura */}
        {calibration ? (
          <div
            role="status"
            className="p-4 bg-white border border-[#C4BCAD] rounded-xl space-y-2.5 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#1C1B1A] flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-[#2B6CB0]" aria-hidden="true" />
                <span>Calibración futura para la profesora IA</span>
              </span>
              <span className="font-mono text-[11px] font-bold text-[#2D5D46]">
                Próximo ritmo: {SPEED_MODE_CONFIGS[calibration.recommendedSpeedMode].label}
              </span>
            </div>

            <div className="text-[#1C1B1A] leading-relaxed">
              <strong className="font-semibold">{calibration.cognitiveLoadLabel}:</strong>{' '}
              {calibration.adjustmentSummary}
            </div>

            <div className="pt-2 border-t border-[#E4DFD5] text-[11px] text-[#66625C] leading-relaxed">
              Guía para la IA: {calibration.aiTutorDirective}
            </div>
          </div>
        ) : (
          <div className="p-4 bg-white border border-dashed border-[#C4BCAD] rounded-xl text-xs text-[#66625C]">
            Elige el icono que mejor refleja tu energía hoy. Sin juicios: este dato sirve para adaptar la velocidad de los micro-sprints y el ritmo de la IA en tu próxima clase.
          </div>
        )}

        {/* Nota opcional breve */}
        <div className="space-y-1.5">
          <label
            htmlFor="mood-checkin-note"
            className="block text-xs font-semibold text-[#1C1B1A]"
          >
            Nota breve de cierre (opcional)
          </label>
          <input
            id="mood-checkin-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={140}
            placeholder="Ej: Hoy me costó distinguir -k tras consonante, o me sentí muy ágil con los audios..."
            className="w-full px-3.5 py-2.5 text-xs bg-white border border-[#C4BCAD] rounded-xl text-[#1C1B1A] placeholder:text-[#66625C]/60 focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]"
          />
        </div>

        {/* Acciones finales */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E4DFD5]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-3 py-2 text-xs font-medium text-[#66625C] hover:text-[#1C1B1A] transition-colors"
            >
              Seguir en clase
            </button>
            <button
              type="button"
              onClick={() => onConfirmFinish(null)}
              className="px-3 py-2 text-xs font-medium text-[#66625C] hover:text-[#1C1B1A] underline transition-colors"
            >
              Omitir y salir
            </button>
          </div>

          <button
            type="button"
            disabled={!selectedMoodId}
            onClick={handleSave}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#2D5D46] hover:bg-[#23503B] disabled:bg-[#C4BCAD] disabled:cursor-not-allowed text-white text-xs font-semibold rounded-xl transition-colors shadow-xs"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Guardar ánimo y finalizar clase</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
