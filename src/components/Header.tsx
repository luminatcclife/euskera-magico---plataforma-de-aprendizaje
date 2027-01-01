/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Barra de áreas. En pantallas anchas (desde 1280 px) va a la izquierda; en las demás, arriba, y en Hoy
 * lleva el saludo con la mascota. En el Aula va siempre arriba y sin color: allí el color es de Biok.
 */

import React from 'react';
import { BookOpen, ClipboardList, House, Lightbulb, LucideIcon, Mic, Puzzle, Settings } from 'lucide-react';
import { ActiveTab } from '../types';
import { Greeting } from './Greeting';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  studentName: string;
}

/**
 * Áreas sin terminar, fuera de la barra mientras prueba la app el profesor. Sus pantallas siguen existiendo:
 * para devolver una a la barra, basta con quitarla de aquí.
 */
const HIDDEN_AREAS: ActiveTab[] = ['fonetica', 'gramatica', 'trucos'];

const ALL_AREAS: { tab: ActiveTab; label: string; Icon: LucideIcon; iconColors: string }[] = [
  { tab: 'dashboard', label: 'Hoy', Icon: House, iconColors: 'bg-plat-menta-strong text-plat-raised' },
  { tab: 'tareas', label: 'Deberes', Icon: ClipboardList, iconColors: 'bg-plat-ur text-plat-raised' },
  { tab: 'cuaderno', label: 'Vocabulario', Icon: BookOpen, iconColors: 'bg-plat-sun text-plat-ink' },
  { tab: 'fonetica', label: 'Fonética', Icon: Mic, iconColors: 'bg-plat-txapela text-plat-raised' },
  { tab: 'gramatica', label: 'Reglas', Icon: Puzzle, iconColors: 'bg-plat-madera text-plat-raised' },
  { tab: 'trucos', label: 'Trucos', Icon: Lightbulb, iconColors: 'bg-plat-ink text-plat-raised' },
];
const AREAS = ALL_AREAS.filter(({ tab }) => !HIDDEN_AREAS.includes(tab));

export const Header: React.FC<HeaderProps> = ({ activeTab, onSelectTab, studentName }) => {
  const isToday = activeTab === 'dashboard';
  const isClass = activeTab === 'clase';

  return (
    <>
      {!isClass && (
        <aside className="plat no-print hidden xl:flex flex-col gap-8 w-60 shrink-0 sticky top-0 h-dvh overflow-y-auto bg-plat-menta px-4 py-8">
          <p className="font-rounded font-semibold text-[28px] leading-[34px] px-4">Euskera mágico</p>
          <nav aria-label="Áreas" className="flex-1 flex flex-col gap-2">
            {AREAS.map(({ tab, label, Icon, iconColors }) => (
              <SidebarItem
                key={tab}
                label={label}
                Icon={Icon}
                iconColors={iconColors}
                isActive={activeTab === tab}
                onClick={() => onSelectTab(tab)}
              />
            ))}
            <div className="mt-auto">
              <SidebarItem
                label="Ajustes"
                Icon={Settings}
                iconColors="text-plat-ink"
                isActive={activeTab === 'ajustes'}
                onClick={() => onSelectTab('ajustes')}
              />
            </div>
          </nav>
        </aside>
      )}

      <header
        className={`plat no-print ${isToday ? '' : 'sticky top-0 z-40'} ${
          isClass ? 'bg-plat-surface' : 'bg-plat-menta xl:hidden'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 lg:pt-6 short:pt-2">
          <div className="flex items-center justify-between gap-4">
            {isToday ? (
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/assets/mascota.webp"
                  alt=""
                  className="lg:hidden w-12 h-12 rounded-full object-cover shrink-0"
                />
                <Greeting studentName={studentName} className="text-[22px] leading-7 sm:text-[26px] sm:leading-8 lg:text-4xl lg:leading-[42px]" />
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
            className={`flex overflow-x-auto ${
              isClass
                ? 'gap-5 sm:gap-7 mt-4 lg:mt-6 short:mt-2 border-b border-plat-line'
                : 'gap-1 sm:gap-2 mt-2 py-2 short:mt-1 short:py-1'
            }`}
          >
            {AREAS.map(({ tab, label, Icon, iconColors }) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onSelectTab(tab)}
                  className={`min-h-11 lg:min-h-12 text-[15px] sm:text-[17px] whitespace-nowrap -outline-offset-4! ${
                    isClass
                      ? 'border-b-[3px] border-transparent text-plat-muted hover:text-plat-ink'
                      : `flex items-center gap-2 pl-1.5 pr-2 sm:pr-4 rounded-2xl ${
                          isActive ? 'bg-plat-raised font-bold' : 'hover:bg-plat-menta-tint'
                        }`
                  }`}
                >
                  {!isClass && <AreaIcon Icon={Icon} colors={iconColors} className="flex w-8 h-8" />}
                  {label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>
    </>
  );
};

const AreaIcon: React.FC<{ Icon: LucideIcon; colors: string; className: string }> = ({ Icon, colors, className }) => (
  <span aria-hidden="true" className={`shrink-0 rounded-full items-center justify-center ${colors} ${className}`}>
    <Icon size={20} strokeWidth={2} />
  </span>
);

const SidebarItem: React.FC<{
  label: string;
  Icon: LucideIcon;
  iconColors: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, Icon, iconColors, isActive, onClick }) => (
  <button
    type="button"
    aria-current={isActive ? 'page' : undefined}
    onClick={onClick}
    className={`flex items-center gap-3 w-full min-h-[52px] px-3 rounded-2xl text-[17px] text-left ${
      isActive ? 'bg-plat-raised font-bold' : 'hover:bg-plat-menta-tint'
    }`}
  >
    <AreaIcon Icon={Icon} colors={iconColors} className="flex w-9 h-9" />
    {label}
  </button>
);
