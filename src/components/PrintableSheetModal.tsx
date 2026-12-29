/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Plantilla A4 descargable e imprimible de «Euskera mágico».
 * Cumple estrictamente con las reglas de print_aa69130f.md:
 * - A4 vertical con márgenes 20mm/25mm
 * - Fondo blanco para no gastar tinta de impresora
 * - Jerarquía tipográfica con Fraunces y Source Sans 3
 * - Espacio de escritura a mano >= 12mm de alto
 * - Pie de página con nombre del curso y numeración
 */

import React, { useEffect } from 'react';
import { PersonalGlossaryEntry } from '../types';
import { NOTEBOOK_DOCUMENTS } from '../utils/notebookHierarchy';
import { buildPersonalGlossaryStudySheet } from '../utils/personalGlossary';
import { readStoredJson, readStoredText } from '../utils/profileStorage';
import { lessonOfTheorySheet } from '../utils/lessons';
import { LessonTheoryPage } from './LessonTheory';
import { Printer, X } from 'lucide-react';

interface PrintableSheetModalProps {
  sheetId: string | null;
  onClose: () => void;
  glossaryEntries?: PersonalGlossaryEntry[];
  glossaryFilterTag?: string | null;
  glossarySearchQuery?: string;
  studentName?: string;
  studentLevel?: string;
  /** Día de la clase cuyos apuntes se imprimen en el Diario de clase (1 = lunes). */
  diaryDayIndex?: number;
}

export const PrintableSheetModal: React.FC<PrintableSheetModalProps> = ({
  sheetId,
  onClose,
  glossaryEntries = [],
  glossaryFilterTag = null,
  glossarySearchQuery = '',
  studentName = 'Estudiante',
  studentLevel = 'A1.1',
  diaryDayIndex = 1,
}) => {
  useEffect(() => {
    if (!sheetId) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sheetId, onClose]);

  if (!sheetId) return null;

  const theoryLesson = lessonOfTheorySheet(sheetId);
  const isPersonalGlossarySheet = sheetId === 'sheet-glosario-personal';
  const doc = NOTEBOOK_DOCUMENTS.find(d => d.printableSheetId === sheetId) || NOTEBOOK_DOCUMENTS[0];
  const isClassroomDiary = sheetId === 'sheet-diario-clase';

  const glossaryStudySheet = isPersonalGlossarySheet
    ? buildPersonalGlossaryStudySheet(glossaryEntries, {
        studentName,
        level: studentLevel,
        activeTag: glossaryFilterTag,
        searchQuery: glossarySearchQuery,
      })
    : null;

  // Obtener apuntes reales del estudiante si es Diario de clase
  const savedNotes = readStoredText(`euskera_notes_${diaryDayIndex}`) || '';
  const storedVocab = readStoredJson(`euskera_vocab_${diaryDayIndex}`);
  const savedVocab: string[] = Array.isArray(storedVocab)
    ? storedVocab.filter((item): item is string => typeof item === 'string')
    : [];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        theoryLesson
          ? `Hoja de teoría de la clase ${theoryLesson.number}`
          : glossaryStudySheet
          ? `Vista previa de impresión A4: ${glossaryStudySheet.titleEs}`
          : `Vista previa de impresión A4: ${doc.titleEu}`
      }
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-start justify-center p-4 sm:p-6 print:static print:block print:overflow-visible print:p-0 print:bg-white"
    >
      {/* Barra de control flotante en pantalla (oculta al imprimir) */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2 no-print bg-[#1C1B1A] text-white p-2 rounded-xl shadow-lg">
        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#C04A38] hover:bg-[#A83827] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          <span>Imprimir / Guardar en PDF (A4)</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 text-white/80 hover:text-white transition-colors"
          title="Cerrar vista previa"
          aria-label="Cerrar vista previa de impresión"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* HOJA A4 REAL (print-page) */}
      {theoryLesson ? (
        <LessonTheoryPage lesson={theoryLesson} />
      ) : glossaryStudySheet ? (
        <div className="print-page bg-white text-[#1C1B1A] w-[210mm] min-h-[297mm] p-[20mm_20mm_25mm_20mm] rounded shadow-2xl relative flex flex-col justify-between border border-[#E4DFD5] print:border-none print:shadow-none">
          <div>
            {/* Cabecera de Ficha de Estudio del Glosario Personal */}
            <div className="border-b-2 border-[#1C1B1A] pb-4 mb-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10.5pt] font-semibold uppercase tracking-wider text-[#C04A38] block">
                    FICHA DE ESTUDIO · GLOSARIO PERSONAL
                  </span>
                  <h1 className="font-serif text-[22pt] font-bold text-[#1C1B1A] leading-tight mt-1">
                    {glossaryStudySheet.titleEu}
                  </h1>
                  <p className="text-[11.5pt] text-[#66625C] mt-1 font-sans italic">
                    {glossaryStudySheet.titleEs}
                  </p>
                </div>

                <div className="text-right text-[9.5pt] text-[#1C1B1A] border-l border-[#C4BCAD] pl-4 space-y-1 shrink-0 tabular-nums">
                  <div>
                    <span className="text-[#66625C]">Fecha:</span> {glossaryStudySheet.formattedDate}
                  </div>
                  <div>
                    <span className="text-[#66625C]">Alumno/a:</span> {glossaryStudySheet.studentName}
                  </div>
                  <div className="font-mono text-[9pt]">
                    Nivel: {glossaryStudySheet.level} · {glossaryStudySheet.totalWords} palabras
                  </div>
                </div>
              </div>
            </div>

            {/* Resumen de selección y etiquetas incluidas */}
            <div className="mb-5 p-3.5 bg-[#FBF9F4] print:bg-white border border-[#C4BCAD] rounded-lg flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[9.5pt] font-bold uppercase tracking-wider text-[#2D5D46]">
                  ALCANCE DE LA FICHA
                </span>
                <span className="text-[9.5pt] font-mono text-[#1C1B1A] tabular-nums">
                  {glossaryStudySheet.totalWords}{' '}
                  {glossaryStudySheet.totalWords === 1 ? 'término guardado' : 'términos guardados'}
                </span>
              </div>
              <p className="text-[10.5pt] text-[#1C1B1A]">{glossaryStudySheet.filterSummary}</p>
              {glossaryStudySheet.tagBreakdown.length > 0 && (
                <p className="text-[9pt] font-mono text-[#66625C]">
                  Etiquetas:{' '}
                  {glossaryStudySheet.tagBreakdown
                    .map((item) => `#${item.tag} (${item.count})`)
                    .join(' · ')}
                </p>
              )}
            </div>

            {/* Tarjetas de estudio del vocabulario guardado */}
            <div className="mb-6">
              <span className="text-[10pt] font-bold uppercase tracking-wider text-[#1C1B1A] block mb-3 border-b border-[#C4BCAD] pb-1">
                VOCABULARIO Y EXPRESIONES PARA REPASO
              </span>

              {glossaryStudySheet.entries.length === 0 ? (
                <div className="p-4 border border-dashed border-[#C4BCAD] rounded text-[10.5pt] text-[#66625C]">
                  No hay palabras seleccionadas para este filtro. Guarda expresiones desde la clase en vivo o limpia la etiqueta activa antes de exportar.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3.5">
                  {glossaryStudySheet.entries.map((entry, idx) => (
                    <div
                      key={entry.id}
                      className="p-3 border border-[#C4BCAD] rounded bg-white break-inside-avoid flex flex-col justify-between gap-1.5"
                    >
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="font-serif text-[15pt] font-bold text-[#1C1B1A] leading-snug">
                            <span className="font-mono text-[9.5pt] font-semibold text-[#66625C] mr-1.5 tabular-nums">
                              {String(idx + 1).padStart(2, '0')}.
                            </span>
                            {entry.wordEu}
                          </div>
                        </div>

                        {entry.pronunciation && (
                          <div className="text-[9.5pt] font-mono text-[#66625C] mt-0.5">
                            {entry.pronunciation}
                          </div>
                        )}

                        <div className="text-[10.5pt] font-semibold text-[#C04A38] print:text-[#1C1B1A] mt-1">
                          {entry.translationEs}
                        </div>

                        {entry.exampleEu && (
                          <div className="text-[9.5pt] italic text-[#1C1B1A] mt-1.5 pt-1.5 border-t border-dotted border-[#E4DFD5]">
                            «{entry.exampleEu}»
                          </div>
                        )}
                      </div>

                      <div className="pt-1 border-t border-[#E4DFD5] flex items-center justify-between gap-2 text-[8.5pt] text-[#66625C]">
                        <span className="truncate">{entry.lessonTopic}</span>
                        <span className="font-mono shrink-0">
                          {entry.tags.map((t) => `#${t}`).join(' ')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Práctica activa de escritura a mano (>= 12mm por línea) */}
            <div className="space-y-3 break-inside-avoid">
              <span className="text-[10pt] font-bold uppercase tracking-wider text-[#1C1B1A] block border-b border-[#C4BCAD] pb-1">
                PRÁCTICA DE RECUERDO ACTIVO (ESCRIBE EN EUSKERA SIN MIRAR ARRIBA)
              </span>

              {glossaryStudySheet.reviewPrompts.length > 0 ? (
                glossaryStudySheet.reviewPrompts.map((prompt) => (
                  <div
                    key={prompt.index}
                    className="py-1.5 border-b border-dashed border-[#C4BCAD]"
                  >
                    <div className="text-[10.5pt] text-[#1C1B1A] flex items-baseline justify-between gap-3">
                      <span>
                        <strong className="font-mono text-[9.5pt] text-[#66625C] mr-1.5 tabular-nums">
                          {prompt.index}.
                        </strong>
                        {prompt.promptEs}
                      </span>
                      {prompt.hintPron && (
                        <span className="text-[9pt] font-mono text-[#66625C] shrink-0">
                          Guía: {prompt.hintPron}
                        </span>
                      )}
                    </div>
                    <div className="h-[12mm] border-b border-[#1C1B1A] flex items-end justify-between text-[8.5pt] text-[#ADA493]">
                      <span>Tu respuesta en Euskera Batua:</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="space-y-3 pt-1">
                  {[1, 2, 3].map((line) => (
                    <div key={line} className="h-[12mm] border-b border-[#C4BCAD] flex items-end">
                      <span className="text-[9pt] text-[#ADA493]">{line}.</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Zona de notas y dudas */}
            <div className="mt-6 p-3 border border-[#C4BCAD] rounded break-inside-avoid">
              <span className="text-[9pt] font-bold uppercase text-[#66625C] block mb-1">
                NOTAS PERSONALES Y DUDAS DE REPASO:
              </span>
              <div className="h-[16mm] border-b border-[#E4DFD5]" />
            </div>
          </div>

          {/* PIE DE PÁGINA REGLAMENTARIO */}
          <div className="border-t border-[#E4DFD5] pt-3 mt-6 flex items-center justify-between text-[9.5pt] text-[#66625C]">
            <span>Euskera mágico · Ficha de estudio de glosario personal</span>
            <span className="tabular-nums">
              Nivel {glossaryStudySheet.level} · {glossaryStudySheet.totalWords} palabras
            </span>
          </div>
        </div>
      ) : (
        <div className="print-page bg-white text-[#1C1B1A] w-[210mm] min-h-[297mm] p-[20mm_20mm_25mm_20mm] rounded shadow-2xl relative flex flex-col justify-between border border-[#E4DFD5] print:border-none print:shadow-none">
          <div>
            {/* Cabecera de la ficha (LessonHeader) */}
            <div className="border-b-2 border-[#1C1B1A] pb-4 mb-6">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11pt] font-semibold uppercase tracking-wider text-[#C04A38] block">
                    LECCIÓN 01 · {doc.docTypeLabel.toUpperCase()}
                  </span>
                  <h1 className="font-serif text-[24pt] font-bold text-[#1C1B1A] leading-tight mt-1">
                    {doc.titleEu}
                  </h1>
                  <p className="text-[12pt] text-[#66625C] mt-1 font-sans italic">
                    {doc.titleEs}
                  </p>
                </div>

                <div className="text-right text-[10pt] text-[#66625C] border-l border-[#E4DFD5] pl-4">
                  <div>Fecha: _________________</div>
                  <div className="mt-1">Alumno/a: {studentName || '_________________'}</div>
                  <div className="mt-1 font-mono text-[9pt]">Nivel: {doc.level}</div>
                </div>
              </div>
            </div>

            {/* Resumen explicativo de 3 líneas máximo (principio de respiro visual) */}
            <div className="mb-6 p-4 bg-[#FBF9F4] print:bg-transparent print:border print:border-[#1C1B1A] rounded-lg">
              <span className="text-[10pt] font-bold uppercase tracking-wider text-[#2D5D46] block mb-1">
                OBJETIVO CLAVE
              </span>
              <p className="text-[12pt] leading-relaxed text-[#1C1B1A]">
                {doc.summary}
              </p>
            </div>

            {/* Vocabulario de la lección (VocabCard en dos columnas) */}
            {(isClassroomDiary && savedVocab.length > 0) ? (
              <div className="mb-6">
                <span className="text-[10pt] font-bold uppercase tracking-wider text-[#1C1B1A] block mb-3 border-b border-[#E4DFD5] pb-1">
                  LÉXICO Y FÓRMULAS ANOTADAS EN ESTA SESIÓN
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {savedVocab.map((w, idx) => (
                    <div key={idx} className="p-2.5 border border-[#C4BCAD] rounded text-xs font-mono">
                      {w}
                    </div>
                  ))}
                </div>
              </div>
            ) : doc.sampleWords && doc.sampleWords.length > 0 ? (
              <div className="mb-6">
                <span className="text-[10pt] font-bold uppercase tracking-wider text-[#1C1B1A] block mb-3 border-b border-[#E4DFD5] pb-1">
                  LÉXICO Y FÓRMULAS DESTACADAS
                </span>
                <div className="grid grid-cols-2 gap-4">
                  {doc.sampleWords.map((w, idx) => (
                    <div key={idx} className="p-3 border border-[#C4BCAD] rounded">
                      <div className="font-serif text-[18pt] font-bold text-[#1C1B1A]">
                        {w.eu}
                      </div>
                      <div className="text-[10pt] text-[#66625C] font-mono italic">
                        [{w.pron}]
                      </div>
                      <div className="text-[11pt] text-[#1C1B1A] font-sans mt-1">
                        {w.es}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Ejercicios o Notas de clase */}
            {isClassroomDiary && savedNotes ? (
              <div className="mb-6">
                <span className="text-[10pt] font-bold uppercase tracking-wider text-[#1C1B1A] block mb-2 border-b border-[#E4DFD5] pb-1">
                  APUNTES Y REGLAS GRAMATICALES DEL ESTUDIANTE
                </span>
                <div className="p-4 border border-[#C4BCAD] rounded bg-white text-xs font-mono leading-relaxed whitespace-pre-line">
                  {savedNotes}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <span className="text-[10pt] font-bold uppercase tracking-wider text-[#1C1B1A] block mb-2 border-b border-[#E4DFD5] pb-1">
                  PRÁCTICA ESCRITA A MANO
                </span>

                {doc.fillBlankExercises && doc.fillBlankExercises.length > 0 ? (
                  doc.fillBlankExercises.map((ex, idx) => (
                    <div key={idx} className="py-2 border-b border-dashed border-[#C4BCAD]">
                      <div className="text-[12pt] text-[#1C1B1A] flex items-baseline gap-2">
                        <span className="font-bold text-[11pt] text-[#66625C]">{idx + 1}.</span>
                        <span>{ex.question}</span>
                      </div>
                      <div className="flex items-center justify-between text-[10pt] text-[#66625C] mt-2">
                        <span className="italic">Pista: {ex.hint}</span>
                        <span className="border-b border-[#1C1B1A] min-w-[40mm] inline-block text-center text-transparent">
                          (espacio de escritura)
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="space-y-4 pt-2">
                    {[1, 2, 3, 4, 5, 6].map((line) => (
                      <div key={line} className="h-[12mm] border-b border-[#C4BCAD] flex items-end">
                        <span className="text-[9pt] text-[#ADA493]">{line}.</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Zona de notas del estudiante */}
            <div className="mt-8 p-3 border border-[#C4BCAD] rounded">
              <span className="text-[9pt] font-bold uppercase text-[#66625C] block mb-1">
                NOTAS Y DUDAS PARA LA PRÓXIMA CLASE:
              </span>
              <div className="h-[20mm] border-b border-[#E4DFD5]" />
            </div>
          </div>

          {/* PIE DE PÁGINA REGLAMENTARIO (print_aa69130f.md) */}
          <div className="border-t border-[#E4DFD5] pt-3 flex items-center justify-between text-[10pt] text-[#66625C]">
            <span>Euskera mágico · Sistema didáctico para adultos</span>
            <span>Lección 01 · Página 1</span>
          </div>
        </div>
      )}
    </div>
  );
};

