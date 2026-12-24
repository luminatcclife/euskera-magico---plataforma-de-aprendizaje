/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Cabecera y barra de áreas. En Hoy saluda, con la mascota; en las demás pantallas se queda en una línea.
 */

import React from 'react';
import { ActiveTab } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  studentName: string;
}

const AREAS: { tab: ActiveTab; label: string }[] = [
  { tab: 'dashboard', label: 'Hoy' },
  { tab: 'tareas', label: 'Deberes' },
  { tab: 'cuaderno', label: 'Vocabulario' },
  { tab: 'fonetica', label: 'Fonética' },
  { tab: 'gramatica', label: 'Reglas' },
  { tab: 'trucos', label: 'Trucos' },
];

export const Header: React.FC<HeaderProps> = ({ activeTab, onSelectTab, studentName }) => {
  const isToday = activeTab === 'dashboard';

  return (
    <header className={`plat bg-plat-surface no-print ${isToday ? '' : 'sticky top-0 z-40'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 lg:pt-6 short:pt-2">
        <div className="flex items-center justify-between gap-4">
          {isToday ? (
            <div className="flex items-center gap-3 lg:gap-5 min-w-0">
              <img
                src="/assets/mascota.webp"
                alt=""
                className="w-12 h-12 lg:w-[120px] lg:h-[120px] rounded-2xl lg:rounded-[28px] object-cover shrink-0"
              />
              <h1 className="font-rounded font-semibold text-[26px] leading-8 lg:text-4xl lg:leading-[42px] truncate">
                <span lang="eu">Kaixo</span>
                {studentName && `, ${studentName}`}
              </h1>
            </div>
          ) : (
            <p className="font-rounded font-semibold text-xl">Euskera mágico</p>
          )}
          <button
            type="button"
            aria-current={activeTab === 'ajustes' ? 'page' : undefined}
            onClick={() => onSelectTab('ajustes')}
            className="min-h-11 px-4 rounded-2xl border-[1.5px] border-plat-line-strong bg-plat-raised text-[15px] font-bold shrink-0"
          >
            Ajustes
          </button>
        </div>

        <nav
          aria-label="Áreas"
          className="flex justify-between sm:justify-start gap-1.5 sm:gap-7 mt-4 lg:mt-6 short:mt-2 border-b border-plat-line overflow-x-auto"
        >
          {AREAS.map(({ tab, label }) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectTab(tab)}
                className={`min-h-11 lg:min-h-12 border-b-[3px] text-sm sm:text-[17px] whitespace-nowrap -outline-offset-4! ${
                  isActive ? 'border-plat-ink font-bold' : 'border-transparent text-plat-muted hover:text-plat-ink'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
