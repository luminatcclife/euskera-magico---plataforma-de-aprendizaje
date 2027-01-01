/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Al terminar la clase: cómo se acaba. Si fue con cansancio, la siguiente lo tiene en cuenta al empezar.
 */

import React, { useEffect, useRef, useState } from 'react';
import { BatteryLow, CloudRain, Compass, Flame, type LucideIcon, Sun } from 'lucide-react';
import { MoodCheckInEntry, SessionMoodId } from '../types';
import { MoodIconKey, SESSION_MOOD_OPTIONS, buildMoodCheckInEntry } from '../utils/neuroAdaptive';
import { LINK_BUTTON, PRIMARY_BUTTON } from './platStyles';

interface MoodCheckInModalProps {
  isOpen: boolean;
  lessonTopic: string;
  completedSprintsCount: number;
  onCancel: () => void;
  onConfirmFinish: (entry: MoodCheckInEntry | null) => void;
}

const MOOD_ICONS: Record<MoodIconKey, LucideIcon> = {
  sun: Sun,
  compass: Compass,
  flame: Flame,
  'battery-low': BatteryLow,
  'cloud-rain': CloudRain,
};

export const MoodCheckInModal: React.FC<MoodCheckInModalProps> = ({
  isOpen,
  lessonTopic,
  completedSprintsCount,
  onCancel,
  onConfirmFinish,
}) => {
  const [moodId, setMoodId] = useState<SessionMoodId | null>(null);
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  useEffect(() => {
    if (!isOpen) return;
    setMoodId(null);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancelRef.current();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mood-checkin-title"
      className="plat fixed inset-0 z-50 bg-plat-ink/70 flex p-4 overflow-y-auto"
    >
      <div className="m-auto w-full max-w-lg bg-plat-surface rounded-[28px] shadow-plat-float p-5 sm:p-7 space-y-5">
        <div className="space-y-1">
          <h2 id="mood-checkin-title" className="font-rounded font-semibold text-[28px] leading-[34px]">
            ¿Cómo acabas la clase?
          </h2>
          <p className="text-[17px] leading-[26px]">Si acabas con cansancio, la próxima empezará con más calma.</p>
        </div>

        <div role="radiogroup" aria-labelledby="mood-checkin-title" className="space-y-2">
          {SESSION_MOOD_OPTIONS.map((option) => {
            const Icon = MOOD_ICONS[option.iconKey];
            const isSelected = moodId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setMoodId(option.id)}
                className={`w-full min-h-12 px-4 flex items-center gap-3 rounded-2xl border-2 text-left text-[17px] ${
                  isSelected
                    ? 'border-plat-ink bg-plat-sun-tint font-bold'
                    : 'border-plat-line-strong bg-plat-raised hover:bg-plat-menta-tint'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                {option.labelEs}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={!moodId}
          onClick={() =>
            moodId && onConfirmFinish(buildMoodCheckInEntry({ moodId, lessonTopic, completedSprintsCount }))
          }
          className={`${PRIMARY_BUTTON} w-full disabled:bg-plat-line disabled:text-plat-muted`}
        >
          Terminar la clase
        </button>
        <div className="flex flex-wrap justify-between gap-x-4">
          <button type="button" onClick={onCancel} className={LINK_BUTTON}>
            Volver a la clase
          </button>
          <button type="button" onClick={() => onConfirmFinish(null)} className={LINK_BUTTON}>
            Terminar sin contestar
          </button>
        </div>
      </div>
    </div>
  );
};
