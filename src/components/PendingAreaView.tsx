/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Área que ya está en la barra pero aún está en preparación: lo dice y ofrece lo más cercano que sí existe.
 */

import React from 'react';

interface PendingAreaViewProps {
  title: string;
  meanwhileLabel: string;
  onMeanwhile: () => void;
}

export const PendingAreaView: React.FC<PendingAreaViewProps> = ({ title, meanwhileLabel, onMeanwhile }) => (
  <div className="plat max-w-xl space-y-4 pb-16">
    <h1 className="font-rounded font-semibold text-4xl">{title}</h1>
    <p className="text-[19px] leading-[30px]">La estamos preparando. Mientras tanto, puedes seguir por aquí:</p>
    <button
      type="button"
      onClick={onMeanwhile}
      className="min-h-14 px-6 rounded-2xl border-2 border-plat-line-strong bg-plat-raised text-[17px] font-bold"
    >
      {meanwhileLabel}
    </button>
  </div>
);
