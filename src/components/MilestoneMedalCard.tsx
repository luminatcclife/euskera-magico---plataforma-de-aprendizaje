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
import { Award, Download, Lock, RefreshCw, Sparkles } from 'lucide-react';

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

  return (
    <section
      aria-label="Medalla digital personalizada por hitos"
      className="bg-white border border-[#E4DFD5] rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-5"
    >
      <div className="space-y-4">
        {/* Cabecera */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#B45309] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hitos de aprendizaje · Medalla digital</span>
            </div>
            <h3 className="font-display text-xl font-semibold text-[#1C1B1A] leading-snug">
              {status.latestUnlocked
                ? `${status.latestUnlocked.titleEu} · ${status.latestUnlocked.thresholdLessons} lecciones`
                : 'Camino al primer hito (5 lecciones)'}
            </h3>
            <p className="text-xs text-[#66625C] leading-relaxed">
              Generación local de insignia conmemorativa personalizada a partir de{' '}
              <strong className="text-[#1C1B1A] tabular-nums">
                {profile.completedLessons} {profile.completedLessons === 1 ? 'lección' : 'lecciones'}
              </strong>{' '}
              {profile.completedLessons === 1 ? 'completada' : 'completadas'}
              {profile.name ? ` por ${profile.name}` : ''}.
            </p>
          </div>

          <div className="px-2.5 py-1.5 bg-[#FBF9F4] border border-[#E4DFD5] rounded-lg text-right shrink-0">
            <div className="text-[10px] uppercase tracking-wide text-[#66625C]">Desbloqueadas</div>
            <div className="font-display text-sm font-bold text-[#1C1B1A] tabular-nums">
              {status.unlockedMilestones.length}/{LESSON_MILESTONES.length}
            </div>
          </div>
        </div>

        {/* Selector de hitos (5, 10, 20, 30, 40) */}
        <div
          role="tablist"
          aria-label="Seleccionar hito de medalla"
          className="grid grid-cols-5 gap-1.5"
        >
          {LESSON_MILESTONES.map((milestone) => {
            const unlocked = profile.completedLessons >= milestone.thresholdLessons;
            const isSelected = milestone.id === activeMilestone.id;
            return (
              <button
                key={milestone.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedMilestoneId(milestone.id)}
                className={`px-2 py-2 rounded-lg border text-center transition-colors text-xs ${
                  isSelected
                    ? 'bg-[#1C1B1A] text-white border-[#1C1B1A] font-semibold'
                    : unlocked
                    ? 'bg-[#FBF9F4] text-[#1C1B1A] border-[#C4BCAD] hover:border-[#2D5D46]'
                    : 'bg-[#FBF9F4]/60 text-[#66625C] border-[#E4DFD5] hover:border-[#C4BCAD]'
                }`}
                title={`${milestone.titleEs} (${milestone.thresholdLessons} lecciones)`}
              >
                <div className="font-mono font-bold tabular-nums flex items-center justify-center gap-1">
                  {!unlocked && <Lock className="w-3 h-3 opacity-70" aria-hidden="true" />}
                  <span>{milestone.thresholdLessons}</span>
                </div>
                <div className="text-[10px] opacity-80 truncate">eskola</div>
              </button>
            );
          })}
        </div>

        {/* Lienzo visual de la medalla generada */}
        <div className="bg-[#FBF9F4] border border-[#E4DFD5] rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4">
          {isSelectedUnlocked && medalDataUrl ? (
            <div className="w-40 h-40 shrink-0 rounded-xl overflow-hidden border border-[#C4BCAD] bg-white shadow-2xs">
              <img
                src={medalDataUrl}
                alt={`Medalla digital personalizada ${activeMilestone.titleEu} para ${profile.name || 'Ikaslea'} por ${activeMilestone.thresholdLessons} lecciones`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <div className="w-40 h-40 shrink-0 rounded-xl border border-dashed border-[#C4BCAD] bg-white flex flex-col items-center justify-center p-4 text-center space-y-1.5">
              <Lock className="w-6 h-6 text-[#66625C]" aria-hidden="true" />
              <span className="text-xs font-semibold text-[#1C1B1A]">
                Hito {activeMilestone.thresholdLessons} lecciones
              </span>
              <span className="text-[11px] text-[#66625C] tabular-nums">
                {activeMilestone.thresholdLessons - profile.completedLessons === 1
                  ? 'Falta 1 clase'
                  : `Faltan ${Math.max(0, activeMilestone.thresholdLessons - profile.completedLessons)} clases`}
              </span>
            </div>
          )}

          <div className="flex-1 space-y-2.5 text-xs w-full">
            <div>
              <div className="font-display text-base font-bold text-[#1C1B1A]">
                {activeMilestone.titleEu}
              </div>
              <div className="font-medium text-[#2D5D46]">{activeMilestone.titleEs}</div>
            </div>

            <p className="text-[#66625C] leading-relaxed">{activeMilestone.description}</p>

            {isSelectedUnlocked ? (
              <div className="space-y-2 pt-1">
                <div className="text-[11px] font-mono text-[#66625C]">
                  {medalSpec.editionLabel} · {medalSpec.serialCode}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleGenerateVariant}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C4BCAD] bg-white hover:bg-[#EFECE4] text-[#1C1B1A] font-semibold transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-[#2D5D46]" aria-hidden="true" />
                    <span>Generar nueva variante</span>
                  </button>

                  {medalDataUrl && (
                    <a
                      href={medalDataUrl}
                      download={`medalla-${activeMilestone.id}-${(profile.name || 'ikaslea').toLowerCase()}.png`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2D5D46] hover:bg-[#23503B] text-white font-semibold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Descargar PNG</span>
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-2.5 bg-white border border-[#E4DFD5] rounded-lg text-[11px] text-[#66625C] flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#D9822B] shrink-0" aria-hidden="true" />
                <span>
                  Completa{' '}
                  <strong className="text-[#1C1B1A]">
                    {activeMilestone.thresholdLessons - profile.completedLessons}
                  </strong>{' '}
                  {activeMilestone.thresholdLessons - profile.completedLessons === 1 ? 'lección' : 'lecciones'} más
                  para generar tu medalla personalizada.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Barra hacia el próximo hito */}
      {status.nextMilestone && (
        <div className="pt-3 border-t border-[#E4DFD5] space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#66625C]">
              Próximo hito: <strong className="text-[#1C1B1A]">{status.nextMilestone.titleEu}</strong> (
              {status.nextMilestone.thresholdLessons} lecciones)
            </span>
            <span className="font-mono font-semibold text-[#2D5D46] tabular-nums">
              Faltan {status.lessonsToNext}
            </span>
          </div>
          <div className="w-full h-2 bg-[#EFECE4] rounded-md overflow-hidden">
            <div
              className="h-full bg-[#2D5D46] transition-all duration-300"
              style={{ width: `${status.progressPercentToNext}%` }}
            />
          </div>
        </div>
      )}
    </section>
  );
};
