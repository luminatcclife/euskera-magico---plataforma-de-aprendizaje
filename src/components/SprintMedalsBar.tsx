/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Insignias por micro-sprints consecutivos: retroalimentación inmediata, clara y sin penalización.
 * Su efecto en el aprendizaje es pequeño; conviene que el alumno pueda ocultarlas
 * (ver revision_evidencia.md).
 */

import React from 'react';
import {
  BadgeAccentColor,
  BadgeIconKey,
  EvaluatedStreakBadge,
  SprintStreakBadge,
} from '../utils/neuroAdaptive';
import { Zap, Flame, Compass, Award, Lock, Check, X } from 'lucide-react';

interface SprintMedalsBarProps {
  consecutiveStreak: number;
  badges: EvaluatedStreakBadge[];
  unlockedCount: number;
  newlyUnlockedBadge: SprintStreakBadge | null;
  onDismissUnlockBanner: () => void;
}

const getBadgeStyles = (accent: BadgeAccentColor, unlocked: boolean) => {
  if (!unlocked) {
    return {
      card: 'bg-[#FBF9F4] border-dashed border-[#C4BCAD] text-[#66625C]',
      sealFill: '#EFECE4',
      sealStroke: '#C4BCAD',
      iconColor: 'text-[#66625C]',
      titleColor: 'text-[#66625C]',
    };
  }
  switch (accent) {
    case 'ochre':
      return {
        card: 'bg-[#FFFBEB] border-[#D9822B] text-[#1C1B1A] shadow-2xs',
        sealFill: '#FEF3C7',
        sealStroke: '#D9822B',
        iconColor: 'text-[#B45309]',
        titleColor: 'text-[#B45309]',
      };
    case 'mar':
      return {
        card: 'bg-[#EBF4FF] border-[#2B6CB0] text-[#1C1B1A] shadow-2xs',
        sealFill: '#DBEAFE',
        sealStroke: '#2B6CB0',
        iconColor: 'text-[#2B6CB0]',
        titleColor: 'text-[#2B6CB0]',
      };
    case 'brand':
      return {
        card: 'bg-[#FEF2F2] border-[#C04A38] text-[#1C1B1A] shadow-2xs',
        sealFill: '#FEE2E2',
        sealStroke: '#C04A38',
        iconColor: 'text-[#C04A38]',
        titleColor: 'text-[#C04A38]',
      };
    case 'accent':
      return {
        card: 'bg-[#F0FDF4] border-[#2D5D46] text-[#1C1B1A] shadow-2xs',
        sealFill: '#DCFCE7',
        sealStroke: '#2D5D46',
        iconColor: 'text-[#2D5D46]',
        titleColor: 'text-[#2D5D46]',
      };
  }
};

const renderBadgeIcon = (key: BadgeIconKey, className: string) => {
  switch (key) {
    case 'spark':
      return <Zap className={className} aria-hidden="true" />;
    case 'flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'compass':
      return <Compass className={className} aria-hidden="true" />;
    case 'award':
      return <Award className={className} aria-hidden="true" />;
  }
};

export const SprintMedalsBar: React.FC<SprintMedalsBarProps> = ({
  consecutiveStreak,
  badges,
  unlockedCount,
  newlyUnlockedBadge,
  onDismissUnlockBanner,
}) => {
  return (
    <div
      role="region"
      aria-label="Insignias por micro-sprints consecutivos"
      className="space-y-2.5 pt-2 border-t border-[#E4DFD5]"
    >
      {/* Cabecera de racha e insignias */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#1C1B1A] flex items-center gap-1.5">
          <Award className="w-3.5 h-3.5 text-[#D9822B]" aria-hidden="true" />
          <span>Insignias por racha consecutiva</span>
        </span>
        <span className="font-mono text-[11px] font-bold text-[#2D5D46] tabular-nums">
          {unlockedCount}/{badges.length} · Racha {consecutiveStreak}
        </span>
      </div>

      {/* Aviso inmediato al desbloquear una insignia */}
      {newlyUnlockedBadge && (
        <div
          role="status"
          className="p-3 bg-[#FFFBEB] border border-[#D9822B] rounded-xl flex items-start justify-between gap-2.5 text-xs"
        >
          <div className="flex items-start gap-2.5">
            <div className="relative w-8 h-8 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 36 36" className="w-8 h-8" aria-hidden="true">
                <polygon
                  points="18,2 30,9 30,27 18,34 6,27 6,9"
                  fill="#FEF3C7"
                  stroke="#D9822B"
                  strokeWidth="2"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center">
                {renderBadgeIcon(newlyUnlockedBadge.iconKey, 'w-3.5 h-3.5 text-[#B45309]')}
              </span>
            </div>
            <div className="space-y-0.5">
              <div className="font-bold text-[#B45309]">
                Insignia desbloqueada: {newlyUnlockedBadge.titleEu} ({newlyUnlockedBadge.titleEs})
              </div>
              <div className="text-[11px] text-[#1C1B1A]">
                {newlyUnlockedBadge.rewardCue}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onDismissUnlockBanner}
            className="p-1 text-[#66625C] hover:text-[#1C1B1A] rounded"
            aria-label="Cerrar aviso de insignia"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Galería de 4 medallas visuales geométricas */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {badges.map((badge) => {
          const styles = getBadgeStyles(badge.accentColor, badge.unlocked);
          return (
            <div
              key={badge.id}
              title={`${badge.titleEu} (${badge.titleEs}): ${badge.rewardCue}`}
              className={`p-2.5 rounded-xl border text-center space-y-1.5 transition-all ${styles.card}`}
            >
              <div className="relative mx-auto w-9 h-9 flex items-center justify-center">
                <svg viewBox="0 0 36 36" className="w-9 h-9" aria-hidden="true">
                  <polygon
                    points="18,2 30,9 30,27 18,34 6,27 6,9"
                    fill={styles.sealFill}
                    stroke={styles.sealStroke}
                    strokeWidth="1.75"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center">
                  {badge.unlocked ? (
                    renderBadgeIcon(badge.iconKey, `w-4 h-4 ${styles.iconColor}`)
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-[#66625C]" aria-hidden="true" />
                  )}
                </span>
              </div>

              <div className="space-y-0.5">
                <div className={`font-display text-xs font-bold leading-tight ${styles.titleColor}`}>
                  {badge.titleEu}
                </div>
                <div className="text-[10px] text-[#66625C] flex items-center justify-center gap-1">
                  {badge.unlocked && <Check className="w-2.5 h-2.5 text-[#2D5D46]" aria-hidden="true" />}
                  <span>{badge.unlocked ? 'Lograda' : badge.titleEs}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
