/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Ajustes: lo que antes ocupaba la cabecera, fuera de la pantalla principal. Se guarda al momento.
 */

import React from 'react';
import { LearningProfileMode, StudentProfile } from '../types';
import { LEARNING_PROFILES } from '../utils/neuroAdaptive';
import { VisibleRewards } from '../utils/today';

interface SettingsViewProps {
  profile: StudentProfile;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfile>>;
  rewards: VisibleRewards;
  onChangeRewards: (rewards: VisibleRewards) => void;
  onBack: () => void;
}

const REWARD_OPTIONS: { key: keyof VisibleRewards; label: string }[] = [
  { key: 'weeklyChart', label: 'Gráfico semanal' },
  { key: 'medals', label: 'Medallas' },
];

const OPTION = 'flex items-start gap-3 min-h-11 py-2 cursor-pointer';
const CONTROL = 'w-5 h-5 mt-0.5 shrink-0 accent-plat-menta-strong';

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  setProfile,
  rewards,
  onChangeRewards,
  onBack,
}) => (
  <div className="plat max-w-2xl space-y-8 pb-16">
    <div className="space-y-1">
      <button type="button" onClick={onBack} className="min-h-11 text-[15px] underline underline-offset-2">
        ← Volver a Hoy
      </button>
      <h1 className="font-rounded font-semibold text-4xl">Ajustes</h1>
      <p className="text-[17px] text-plat-muted">Los cambios se guardan solos.</p>
    </div>

    <div className="space-y-2">
      <label htmlFor="ajustes-nombre" className="block font-rounded font-medium text-[22px]">
        Tu nombre
      </label>
      <input
        id="ajustes-nombre"
        type="text"
        autoComplete="given-name"
        maxLength={40}
        value={profile.name}
        onChange={(e) => {
          const name = e.target.value;
          setProfile((prev) => ({ ...prev, name }));
        }}
        className="w-full max-w-sm min-h-12 px-4 text-[17px] rounded-lg border-[1.5px] border-plat-line-strong bg-plat-raised"
      />
    </div>

    <fieldset aria-describedby="ajustes-perfil-nota">
      <legend className="font-rounded font-medium text-[22px]">Cómo aprendes</legend>
      <p id="ajustes-perfil-nota" className="text-[17px] text-plat-muted">
        Elegir una opción orientada a TDAH o altas capacidades no significa que tengas un diagnóstico: solo activa ese
        tipo de adaptación. Puedes cambiarla cuando quieras.
      </p>
      {(Object.keys(LEARNING_PROFILES) as LearningProfileMode[]).map((mode) => (
        <label key={mode} className={OPTION}>
          <input
            type="radio"
            name="perfil"
            checked={profile.learningProfile === mode}
            onChange={() => setProfile((prev) => ({ ...prev, learningProfile: mode }))}
            className={CONTROL}
          />
          <span className="text-[17px] leading-6">
            <span className="block font-bold">{LEARNING_PROFILES[mode].label}</span>
            <span className="block text-plat-muted">{LEARNING_PROFILES[mode].summary}</span>
          </span>
        </label>
      ))}
    </fieldset>

    <fieldset>
      <legend className="font-rounded font-medium text-[22px]">Qué ves en Progreso</legend>
      <p className="text-[17px] text-plat-muted">Tus objetivos se ven siempre. Esto es opcional.</p>
      {REWARD_OPTIONS.map(({ key, label }) => (
        <label key={key} className={OPTION}>
          <input
            type="checkbox"
            checked={rewards[key]}
            onChange={(e) => onChangeRewards({ ...rewards, [key]: e.target.checked })}
            className={CONTROL}
          />
          <span className="text-[17px] leading-6">{label}</span>
        </label>
      ))}
    </fieldset>
  </div>
);
