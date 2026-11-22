/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ActiveTab, LearningProfileMode, StudentProfile } from '../types';
import { LEARNING_PROFILES } from '../utils/neuroAdaptive';
import { BookOpen, Sparkles, GraduationCap, FileText, CheckCircle2, Gamepad2, Brain } from 'lucide-react';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  profile: StudentProfile;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfile>>;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  profile,
  setProfile,
}) => {
  const [isEditingName, setIsEditingName] = React.useState(false);
  const [tempName, setTempName] = React.useState(profile.name);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempName.trim()) {
      setProfile(prev => ({ ...prev, name: tempName.trim() }));
    }
    setIsEditingName(false);
  };

  const navItems: { tab: ActiveTab; labelEu: string; labelEs: string; icon: React.ReactNode }[] = [
    { tab: 'dashboard', labelEu: 'Aginte-panela', labelEs: 'Mis clases', icon: <BookOpen className="w-4 h-4" /> },
    { tab: 'clase', labelEu: 'Gela interaktiboa', labelEs: 'Clase en vivo', icon: <GraduationCap className="w-4 h-4" /> },
    { tab: 'cuaderno', labelEu: 'Ikasketa koadernoa', labelEs: 'Cuaderno modular', icon: <FileText className="w-4 h-4" /> },
    { tab: 'gramatica', labelEu: 'Hiztegia & Gramatika', labelEs: 'Gramática batua', icon: <Sparkles className="w-4 h-4" /> },
    { tab: 'tareas', labelEu: 'Zereginak', labelEs: 'Tareas', icon: <CheckCircle2 className="w-4 h-4" /> },
    { tab: 'juegos', labelEu: 'Ahozko jolasak', labelEs: 'Práctica oral', icon: <Gamepad2 className="w-4 h-4" /> },
  ];

  return (
    <header className="border-b border-[#E4DFD5] bg-[#FBF9F4] sticky top-0 z-40 transition-colors no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Logo & Course Brand */}
          <div className="flex items-baseline gap-4 min-w-0">
            <button
              onClick={() => setActiveTab('dashboard')}
              className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2B6CB0] rounded p-1"
            >
              <h1 className="font-display text-2xl sm:text-3xl text-[#1C1B1A] tracking-tight">
                Euskera mágico
              </h1>
              <p className="text-xs text-[#66625C] tracking-normal font-sans truncate">
                Helduek hutsetik euskara ikasteko sistema pedagogikoa
              </p>
            </button>

            <span className="hidden md:inline-block text-[#C4BCAD]" aria-hidden="true">|</span>
            <span className="hidden md:inline-block text-xs font-medium text-[#2D5D46] tracking-wide uppercase">
              Batua oinarria · Maila A1
            </span>
          </div>

          {/* Learning Mode Selector + Student Profile Quick View */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-1 p-1 bg-[#EFECE4] rounded-lg" role="group" aria-label="Perfil cognitivo de aprendizaje">
              <Brain className="w-3.5 h-3.5 text-[#2D5D46] ml-1.5 mr-0.5" aria-hidden="true" />
              {(['estandar', 'tdah_ejecutivo', 'tdah_altas_capacidades'] as LearningProfileMode[]).map((mode) => {
                const cfg = LEARNING_PROFILES[mode];
                const isSelected = profile.learningProfile === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setProfile(prev => ({ ...prev, learningProfile: mode }))}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-white text-[#1C1B1A] shadow-2xs font-semibold'
                        : 'text-[#66625C] hover:text-[#1C1B1A]'
                    }`}
                    title={cfg.summary}
                  >
                    {cfg.shortLabel}
                  </button>
                );
              })}
            </div>

            {isEditingName ? (
              <form onSubmit={handleSaveName} className="flex items-center gap-2">
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  placeholder="Tu nombre"
                  aria-label="Tu nombre"
                  className="px-2 py-1 text-sm border border-[#C4BCAD] rounded bg-white text-[#1C1B1A] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 text-xs bg-[#2D5D46] text-white rounded hover:bg-[#23503B] transition-colors"
                >
                  Gorde
                </button>
              </form>
            ) : (
              <button
                onClick={() => setIsEditingName(true)}
                className="group flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E4DFD5] bg-white hover:border-[#C4BCAD] transition-colors text-left"
                title={profile.name ? 'Haz clic para cambiar tu nombre' : 'Haz clic para escribir tu nombre'}
              >
                <div className="w-7 h-7 rounded-full bg-[#EFECE4] text-[#1C1B1A] flex items-center justify-center font-display text-xs font-semibold">
                  {profile.name.charAt(0) || '?'}
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#1C1B1A] group-hover:text-[#C04A38] transition-colors">
                    {profile.name || 'Escribe tu nombre'}
                  </div>
                  <div className="text-[11px] text-[#66625C]">
                    Ikaslea · {profile.completedLessons} eskola burutuak
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto py-2 -mb-px border-t border-[#EFECE4] scrollbar-none" aria-label="Menu nagusia">
          {navItems.map((item) => {
            const isActive = activeTab === item.tab;
            return (
              <button
                key={item.tab}
                onClick={() => setActiveTab(item.tab)}
                title={`${item.labelEs} (${item.labelEu})`}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium transition-all whitespace-nowrap rounded-t-md border-b-2 shrink-0 ${
                  isActive
                    ? 'border-[#C04A38] text-[#C04A38] bg-white/70 font-semibold'
                    : 'border-transparent text-[#66625C] hover:text-[#1C1B1A] hover:border-[#C4BCAD]'
                }`}
              >
                {item.icon}
                <span>{item.labelEs}</span>
                <span className="hidden 2xl:inline text-[11px] opacity-70">({item.labelEu})</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
