/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Cabecera: el nombre en el dashboard y en la clase (de ella se sale con «Salir y guardar»), y la vuelta a
 * Inicio en lo demás. A las áreas se entra desde el dashboard, así que no hay barra que atender.
 */

import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { ActiveTab } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  /** En el móvil, la teoría de una clase ocupa la pantalla y se vuelve antes a la lista. */
  onBackToStudyList?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, onSelectTab, onBackToStudyList }) => (
  <header className="plat no-print sticky top-0 z-40 bg-plat-menta">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 short:py-2 flex items-center justify-between gap-4">
      {activeTab === 'dashboard' || activeTab === 'clase' ? (
        <p className="font-rounded font-semibold text-[22px] leading-7">Euskera mágico</p>
      ) : (
        <>
          {onBackToStudyList && <BackButton label="Estudiar" onClick={onBackToStudyList} className="flex lg:hidden" />}
          <BackButton
            label="Inicio"
            onClick={() => onSelectTab('dashboard')}
            className={onBackToStudyList ? 'hidden lg:flex' : 'flex'}
          />
        </>
      )}
      {activeTab !== 'ajustes' && (
        <button
          type="button"
          onClick={() => onSelectTab('ajustes')}
          className="min-h-11 px-4 rounded-2xl border-[1.5px] border-plat-line-strong bg-plat-raised text-[15px] font-bold shrink-0"
        >
          Ajustes
        </button>
      )}
    </div>
  </header>
);

const BackButton: React.FC<{ label: string; onClick: () => void; className: string }> = ({
  label,
  onClick,
  className,
}) => (
  <button type="button" onClick={onClick} className={`items-center gap-2 min-h-11 pr-3 text-[17px] font-bold ${className}`}>
    <ArrowLeft size={22} aria-hidden="true" />
    {label}
  </button>
);
