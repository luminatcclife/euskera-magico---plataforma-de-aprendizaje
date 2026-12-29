/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * La teoría de una clase: tarjetas en el Cierre, junto al vocabulario, y la misma hoja en A4. Las dos salen
 * de `lesson.theory`, así que dicen siempre lo mismo.
 */

import React from 'react';
import { Printer } from 'lucide-react';
import { etiquetaRespaldo, regla } from '../utils/gramatikaRepository';
import { ClassLesson, TheoryGroup } from '../utils/lessons/types';
import { Disclosure, SpeakButton } from './ClassroomShared';

/** Dónde se apoya cada punto, sin repetir una regla usada dos veces. */
function getTheorySources(theory: TheoryGroup[]): { id: string; titleEs: string; source: string }[] {
  const seen = new Set<string>();
  return theory
    .flatMap((group) => group.points)
    .flatMap(({ ruleId, titleEs }) => {
      const rule = regla(ruleId);
      if (!rule || seen.has(ruleId)) return [];
      seen.add(ruleId);
      return [{ id: ruleId, titleEs, source: etiquetaRespaldo(rule) }];
    });
}

const SourceList: React.FC<{ theory: TheoryGroup[]; className: string }> = ({ theory, className }) => (
  <ul className={className}>
    {getTheorySources(theory).map(({ id, titleEs, source }) => (
      <li key={id}>
        {titleEs}: {source}
      </li>
    ))}
  </ul>
);

export const LessonTheorySection: React.FC<{ theory: TheoryGroup[]; onOpenSheet: () => void }> = ({
  theory,
  onOpenSheet,
}) => (
  <section aria-label="La teoría de esta clase" className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h4 className="text-base font-semibold text-[#1C1B1A]">La teoría de esta clase</h4>
      <button
        type="button"
        onClick={onOpenSheet}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2B6CB0] hover:underline"
      >
        <Printer className="w-4 h-4" aria-hidden="true" />
        Ver la hoja para imprimir
      </button>
    </div>
    <p className="text-sm text-[#66625C]">
      Solo lo que ha salido hoy. No hay que memorizarla: al terminar la clase la tendrás siempre en Hoy, dentro de «Unidad 1».
    </p>
    {theory.map((group) => (
      <div key={group.area} className="space-y-2">
        <h5 className="text-sm font-semibold text-[#2D5D46]">{group.area}</h5>
        <ul className="grid gap-2 sm:grid-cols-2">
          {group.points.map((point) => (
            <li key={point.titleEs} className="p-3.5 bg-white border border-[#E4DFD5] rounded-xl space-y-1.5">
              <p className="text-base font-semibold text-[#1C1B1A]">{point.titleEs}</p>
              <p className="text-sm text-[#1C1B1A] leading-relaxed">{point.textEs}</p>
              <div className="flex items-center gap-2 pt-1">
                <SpeakButton text={point.example.eu} />
                <p>
                  <span className="font-serif text-lg text-[#1C1B1A]" lang="eu">
                    {point.example.eu}
                  </span>{' '}
                  <span className="text-sm text-[#66625C]">{point.example.es}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    ))}
    <Disclosure summary="De dónde sale">
      <SourceList theory={theory} className="text-sm text-[#66625C] space-y-1 list-disc pl-5" />
    </Disclosure>
  </section>
);

/** La hoja: en pantalla se adapta al ancho del móvil; impresa, es un A4 (`print-page`). */
export const LessonTheoryPage: React.FC<{ lesson: ClassLesson }> = ({ lesson }) => (
  <div className="print-page theory-sheet bg-white text-[#1C1B1A] w-full max-w-[210mm] mt-14 sm:mt-0 print:mt-0 p-5 sm:p-[20mm] rounded shadow-2xl border border-[#E4DFD5]">
    <header className="border-b-2 border-[#1C1B1A] pb-3 mb-5 print:mb-3">
      <p className="text-[11pt] font-semibold text-[#2D5D46]">Clase {lesson.number} · Hoja de teoría</p>
      <h1 className="font-serif text-[22pt] font-bold leading-tight mt-1" lang="eu">
        {lesson.titleEu}
      </h1>
      <p className="text-[12pt] text-[#66625C]">{lesson.titleEs}</p>
    </header>

    <div className="space-y-5 print:space-y-3">
      {lesson.theory.map((group) => (
        <section key={group.area}>
          <h2 className="text-[12pt] font-bold text-[#2D5D46] border-b border-[#C4BCAD] pb-1 mb-2 break-after-avoid">
            {group.area}
          </h2>
          <ul className="divide-y divide-[#E4DFD5]">
            {group.points.map((point) => (
              <li key={point.titleEs} className="py-2.5 print:py-1.5 break-inside-avoid grid gap-1 sm:grid-cols-[3fr_2fr] sm:gap-6 print:grid-cols-[3fr_2fr] print:gap-6">
                <div>
                  <p className="text-[12pt] font-semibold">{point.titleEs}</p>
                  <p className="text-[11pt] leading-relaxed">{point.textEs}</p>
                </div>
                <div>
                  <p className="font-serif text-[14pt]" lang="eu">
                    {point.example.eu}
                  </p>
                  <p className="text-[10.5pt] text-[#66625C]">{point.example.es}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>

    <footer className="border-t border-[#E4DFD5] pt-3 mt-6 print:pt-2 print:mt-1 text-[9pt] print:text-[8pt] text-[#66625C] space-y-1 break-inside-avoid">
      <p className="font-semibold">De dónde sale</p>
      <SourceList theory={lesson.theory} className="space-y-0.5 print:grid print:grid-cols-2 print:gap-x-6" />
    </footer>
  </div>
);
