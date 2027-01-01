/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { LessonMilestone, StudentProfile } from '../types';
import {
  LESSON_MILESTONES,
  buildMilestoneMedalSpec,
  generateMilestoneMedalDataUrl,
  getMilestoneStatus,
} from '../utils/milestoneMedals';
import { Download, Lock } from 'lucide-react';
import { LINK_BUTTON, filterPill } from './platStyles';

interface MilestoneMedalCardProps {
  profile: StudentProfile;
}

export const MilestoneMedalCard: React.FC<MilestoneMedalCardProps> = ({ profile }) => {
  const status = useMemo(
    () => getMilestoneStatus(profile.completedLessons),
    [profile.completedLessons]
  );

  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>(
    () => status.latestUnlocked?.id || LESSON_MILESTONES[0].id
  );
  const [variantByMilestone, setVariantByMilestone] = useState<Record<string, number>>({});
  const [medalDataUrl, setMedalDataUrl] = useState<string>('');

  // Si se desbloquea un nuevo hito al finalizar clase, enfocarlo automáticamente
  useEffect(() => {
    if (status.latestUnlocked) {
      setSelectedMilestoneId(status.latestUnlocked.id);
    }
  }, [status.latestUnlocked?.id]);

  const activeMilestone: LessonMilestone = useMemo(() => {
    return (
      LESSON_MILESTONES.find((m) => m.id === selectedMilestoneId) ||
      status.latestUnlocked ||
      LESSON_MILESTONES[0]
    );
  }, [selectedMilestoneId, status.latestUnlocked]);

  const isSelectedUnlocked = profile.completedLessons >= activeMilestone.thresholdLessons;
  const activeVariant = variantByMilestone[activeMilestone.id] || 0;

  const medalSpec = useMemo(
    () => buildMilestoneMedalSpec(profile, activeMilestone, activeVariant),
    [profile, activeMilestone, activeVariant]
  );

  useEffect(() => {
    if (!isSelectedUnlocked) {
      setMedalDataUrl('');
      return;
    }
    const url = generateMilestoneMedalDataUrl(medalSpec, activeVariant);
    setMedalDataUrl(url);
  }, [isSelectedUnlocked, medalSpec, activeVariant]);

  const handleGenerateVariant = () => {
    setVariantByMilestone((prev) => ({
      ...prev,
      [activeMilestone.id]: (prev[activeMilestone.id] || 0) + 1,
    }));
  };

  const missing = Math.max(0, activeMilestone.thresholdLessons - profile.completedLessons);

  return (
    <section
      aria-label="Medallas"
      className="bg-plat-raised rounded-[20px] lg:rounded-[28px] shadow-plat-card p-4 lg:p-6 space-y-5"
    >
      <div className="space-y-1">
        <h2 className="font-rounded font-semibold text-[28px] leading-[34px]">Medallas</h2>
        <p className="text-[17px] leading-[26px]">
          {status.nextMilestone
            ? `${status.lessonsToNext === 1 ? 'Falta 1 clase' : `Faltan ${status.lessonsToNext} clases`} para la ${
                status.latestUnlocked ? 'siguiente' : 'primera'
              }.`
            : 'Las tienes todas.'}
        </p>
      </div>

      <div role="group" aria-label="Elegir medalla" className="flex flex-wrap gap-2">
        {LESSON_MILESTONES.map((milestone) => {
          const isSelected = milestone.id === activeMilestone.id;
          const isLocked = profile.completedLessons < milestone.thresholdLessons;
          return (
            <button
              key={milestone.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedMilestoneId(milestone.id)}
              className={`${filterPill(isSelected)} inline-flex items-center gap-2`}
            >
              {isLocked && <Lock className="w-4 h-4" aria-label="Por conseguir" />}
              {milestone.thresholdLessons} clases
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        {isSelectedUnlocked && medalDataUrl ? (
          <img
            src={medalDataUrl}
            alt={`Medalla «${activeMilestone.titleEu}», por ${activeMilestone.thresholdLessons} clases`}
            className="w-40 h-40 shrink-0 rounded-[20px] object-contain"
          />
        ) : (
          <div className="w-40 h-40 shrink-0 rounded-[20px] bg-plat-sunken flex items-center justify-center text-plat-muted">
            <Lock className="w-8 h-8" aria-hidden="true" />
          </div>
        )}
        <div className="space-y-3">
          <div>
            <h3 lang="eu" className="font-rounded font-medium text-[22px] leading-7">
              {activeMilestone.titleEu}
            </h3>
            <p className="text-[17px] leading-6">{activeMilestone.titleEs}</p>
          </div>
          {!isSelectedUnlocked && (
            <p className="text-[17px] leading-6 text-plat-muted">
              {missing === 1 ? 'Te falta 1 clase.' : `Te faltan ${missing} clases.`}
            </p>
          )}
          {isSelectedUnlocked && medalDataUrl && (
            <div className="flex flex-wrap gap-x-5">
              <a
                href={medalDataUrl}
                download={`medalla-${activeMilestone.id}.png`}
                className={`${LINK_BUTTON} inline-flex items-center gap-2`}
              >
                <Download className="w-5 h-5" aria-hidden="true" />
                Descargar
              </a>
              <button type="button" onClick={handleGenerateVariant} className={LINK_BUTTON}>
                Otro dibujo
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
