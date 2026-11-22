/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Panel desplegable de Tarjetas de Pistas Cognitivas (Point of Performance).
 * Diseñado como memoria externa de baja carga cognitiva dentro de la vista de clase:
 * - Estructuras ergativas (NORK -k vs NOR sin -k)
 * - Conectores esenciales (eta, baina, beraz, -lako, ere, gero)
 * - Sistema vigesimal (Base 20)
 */

import React, { useState } from 'react';
import {
  COGNITIVE_CUE_CARDS,
  CognitiveCueCategory,
  getCognitiveCueCardsByCategory,
} from '../utils/neuroAdaptive';
import { speakBasque, isSpeechSupported } from '../utils/speechSynthesis';
import {
  Layers,
  ChevronDown,
  ChevronUp,
  Volume2,
  CornerDownLeft,
  HelpCircle,
} from 'lucide-react';

interface CognitiveCueDrawerProps {
  isOpen: boolean;
  onToggle: () => void;
  onInsertSnippet: (snippet: string) => void;
}

const CATEGORY_TABS: { id: CognitiveCueCategory; label: string }[] = [
  { id: 'ergativo', label: 'Estructuras ergativas' },
  { id: 'conectores', label: 'Conectores' },
  { id: 'vigesimal', label: 'Base 20' },
];

export const CognitiveCueDrawer: React.FC<CognitiveCueDrawerProps> = ({
  isOpen,
  onToggle,
  onInsertSnippet,
}) => {
  const [activeCategory, setActiveCategory] = useState<CognitiveCueCategory>('ergativo');
  const [selectedCardId, setSelectedCardId] = useState<string>('cue-nork');
  const [showWhyRule, setShowWhyRule] = useState<boolean>(false);

  const cardsInCategory = getCognitiveCueCardsByCategory(COGNITIVE_CUE_CARDS, activeCategory);
  const activeCard =
    cardsInCategory.find((c) => c.id === selectedCardId) || cardsInCategory[0];

  const handleSelectCategory = (category: CognitiveCueCategory) => {
    setActiveCategory(category);
    setShowWhyRule(false);
    const matching = getCognitiveCueCardsByCategory(COGNITIVE_CUE_CARDS, category);
    if (matching.length > 0) {
      setSelectedCardId(matching[0].id);
    }
  };

  const getSlotStyle = (roleColor: 'brand' | 'mar' | 'accent') => {
    switch (roleColor) {
      case 'brand':
        return 'bg-[#FEF2F2] border-[#FCA5A5] text-[#C04A38]';
      case 'mar':
        return 'bg-[#EBF4FF] border-[#93C5FD] text-[#2B6CB0]';
      case 'accent':
        return 'bg-[#F0FDF4] border-[#86EFAC] text-[#2D5D46]';
    }
  };

  return (
    <section
      aria-label="Tarjetas de Pistas Cognitivas"
      className="bg-white border border-[#E4DFD5] rounded-2xl shadow-xs overflow-hidden"
    >
      {/* Barra superior compacta siempre visible (baja carga cognitiva cuando está plegada) */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls="cognitive-cue-drawer-body"
        className="w-full px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-left bg-[#FBF9F4] hover:bg-[#EFECE4]/60 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <Layers className="w-4 h-4 text-[#2B6CB0] shrink-0" aria-hidden="true" />
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
            <span className="font-display text-sm sm:text-base font-bold text-[#1C1B1A]">
              Tarjetas de Pistas Cognitivas
            </span>
            <span className="text-xs text-[#66625C]">
              · Memoria externa: estructuras ergativas y conectores
            </span>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2B6CB0] whitespace-nowrap shrink-0">
          <span>{isOpen ? 'Ocultar pistas' : 'Abrir pistas'}</span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {/* Contenido desplegable de memoria externa */}
      {isOpen && activeCard && (
        <div
          id="cognitive-cue-drawer-body"
          className="p-5 sm:p-6 border-t border-[#E4DFD5] space-y-4 bg-white"
        >
          {/* Fila 1: Selector de dominio + tarjetas del dominio */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE4] rounded-lg self-start"
              role="tablist"
              aria-label="Categorías de pistas cognitivas"
            >
              {CATEGORY_TABS.map((tab) => {
                const isSelected = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectCategory(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-white text-[#1C1B1A] shadow-2xs font-semibold'
                        : 'text-[#66625C] hover:text-[#1C1B1A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {cardsInCategory.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Tarjetas disponibles">
                {cardsInCategory.map((card) => {
                  const isCardActive = activeCard.id === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        setSelectedCardId(card.id);
                        setShowWhyRule(false);
                      }}
                      className={`px-3 py-1.5 text-xs rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                        isCardActive
                          ? 'bg-[#1C1B1A] text-white border-[#1C1B1A] font-semibold'
                          : 'bg-[#FBF9F4] text-[#1C1B1A] border-[#C4BCAD] hover:border-[#1C1B1A]'
                      }`}
                    >
                      {card.shortTabLabel}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Fila 2: Título y acciones directas en el punto de desempeño */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#1C1B1A]">
                {activeCard.titleEs}
              </h3>
              <p className="text-xs text-[#66625C]">
                {activeCard.titleEu} · Modelo auditivo: <span className="font-serif text-[#1C1B1A] font-medium">{activeCard.audioPhrase}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {isSpeechSupported() && (
                <button
                  type="button"
                  onClick={() => speakBasque(activeCard.audioPhrase)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#C4BCAD] bg-[#FBF9F4] text-[#1C1B1A] hover:bg-[#EFECE4] transition-colors whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#C04A38]" aria-hidden="true" />
                  <span>Escuchar ejemplo</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onInsertSnippet(activeCard.quickInsertEu)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#2D5D46] hover:bg-[#23503B] text-white transition-colors whitespace-nowrap shrink-0"
              >
                <CornerDownLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{activeCard.quickInsertLabel}</span>
              </button>
            </div>
          </div>

          {/* Fila 3: Doble codificación visual en 3 bloques */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {activeCard.visualFormula.map((slot, index) => (
              <div
                key={index}
                className={`p-3.5 rounded-xl border space-y-1 ${getSlotStyle(slot.roleColor)}`}
              >
                <div className="text-[11px] font-semibold uppercase tracking-wide">
                  {slot.slotLabel}
                </div>
                <div className="font-serif text-base font-bold text-[#1C1B1A]">
                  {slot.tokenEu}
                </div>
                <p className="text-xs text-[#66625C] leading-snug">
                  {slot.slotHint}
                </p>
              </div>
            ))}
          </div>

          {/* Fila 4: Regla práctica + revelación progresiva opcional */}
          <div className="pt-2 border-t border-[#E4DFD5] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <p className="text-[#1C1B1A] leading-relaxed">
              <strong className="font-semibold text-[#2D5D46]">Pista rápida:</strong>{' '}
              {activeCard.pointOfPerformanceTip}
            </p>

            <button
              type="button"
              onClick={() => setShowWhyRule(!showWhyRule)}
              aria-expanded={showWhyRule}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2B6CB0] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showWhyRule ? 'Ocultar explicación' : '¿Por qué funciona?'}</span>
            </button>
          </div>

          {showWhyRule && (
            <p className="p-3 bg-[#FBF9F4] rounded-xl text-xs text-[#1C1B1A] leading-relaxed">
              {activeCard.whyRuleWorks}
            </p>
          )}
        </div>
      )}
    </section>
  );
};
