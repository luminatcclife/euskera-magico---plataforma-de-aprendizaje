/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { PersonalGlossaryEntry, VoiceNoteEntry } from '../types';
import { PersonalGlossarySection } from './PersonalGlossarySection';
import { 
  NOTEBOOK_AREAS, 
  NOTEBOOK_DOCUMENTS, 
  NotebookDocument, 
  DocumentType,
  filterNotebookDocuments 
} from '../utils/notebookHierarchy';
import { 
  Search, 
  Printer, 
  Tag, 
  Filter, 
  BookOpen, 
  Layers, 
  CheckCircle2, 
  Lightbulb, 
  Sparkles,
  ChevronRight,
  Download
} from 'lucide-react';

interface NotebookViewProps {
  personalGlossary?: PersonalGlossaryEntry[];
  onToggleGlossaryTag?: (entryId: string, tag: string) => void;
  onRemoveGlossaryEntry?: (entryId: string) => void;
  onAddVoiceNote?: (entryId: string, voiceNote: VoiceNoteEntry) => void;
  onRemoveVoiceNote?: (entryId: string, voiceNoteId: string) => void;
  onOpenPrintModal: (sheetId: string) => void;
  onExportGlossaryPdf?: (
    filteredEntries: PersonalGlossaryEntry[],
    activeTag: string | null,
    searchQuery: string
  ) => void;
}

export const NotebookView: React.FC<NotebookViewProps> = ({
  personalGlossary = [],
  onToggleGlossaryTag = () => {},
  onRemoveGlossaryEntry = () => {},
  onAddVoiceNote = () => {},
  onRemoveVoiceNote = () => {},
  onOpenPrintModal,
  onExportGlossaryPdf,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAreaId, setSelectedAreaId] = useState<number | null>(null);
  const [selectedDocType, setSelectedDocType] = useState<DocumentType | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showCritique, setShowCritique] = useState(true);

  // Lista de todas las etiquetas únicas
  const allTags = useMemo(() => {
    const set = new Set<string>();
    NOTEBOOK_DOCUMENTS.forEach(d => d.tags.forEach(t => set.add(t)));
    return Array.from(set);
  }, []);

  // Filtrado reactivo de documentos
  const filteredDocs = useMemo(() => {
    return filterNotebookDocuments(
      NOTEBOOK_DOCUMENTS,
      searchQuery,
      selectedAreaId,
      selectedDocType,
      selectedTag
    );
  }, [searchQuery, selectedAreaId, selectedDocType, selectedTag]);

  const docTypeLabels: Record<DocumentType, string> = {
    'teoria': 'Teoría e input',
    'ejercicios-a4': 'Ejercicios A4',
    'diario-clase': 'Diarios de clase',
    'tabla-referencia': 'Tablas de consulta',
    'tarjeta-vocabulario': 'Tarjetas de vocabulario'
  };

  return (
    <div className="space-y-8 pb-16">
      {/* OPINIÓN Y ANÁLISIS DE MEJORA PEDAGÓGICA (Requerimiento explícito) */}
      {showCritique && (
        <section className="bg-[#FFFFFF] border-2 border-[#2D5D46] rounded-xl p-6 relative shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-[#F0FDF4] text-[#2D5D46] rounded-md">
                  <Lightbulb className="w-4 h-4" />
                </span>
                <h3 className="font-display text-lg font-bold text-[#1C1B1A]">
                  Propuesta de Jerarquía Modular: Superando la dispersión del cuaderno clásico
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#66625C] leading-relaxed max-w-4xl">
                <strong>Diagnóstico pedagógico:</strong> La división en 5 cuadernos aislados resulta mareante para un adulto principiante porque el aprendizaje del euskera es holístico: al saludar en una cafetería confluyen a la vez <em className="text-[#1C1B1A]">Fonética</em> (sibilantes), <em className="text-[#1C1B1A]">Fórmulas</em> («Kaixo»), <em className="text-[#1C1B1A]">Mecánica</em> (el ergativo -k) y <em className="text-[#1C1B1A]">Verbos</em> («nahi dut»). 
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 text-xs">
                <div className="p-3 bg-[#FBF9F4] rounded-lg border border-[#E4DFD5]">
                  <strong className="text-[#2D5D46] block mb-1">1. Organización por Módulos y Ejes</strong>
                  <span>El material se agrupa por misiones comunicativas en vez de silos abstractos.</span>
                </div>
                <div className="p-3 bg-[#FBF9F4] rounded-lg border border-[#E4DFD5]">
                  <strong className="text-[#C04A38] block mb-1">2. Etiquetado Cruzado (Cross-Tags)</strong>
                  <span>Busca por concepto: <code className="text-[#1C1B1A]">#ergatiboa</code>, <code className="text-[#1C1B1A]">#agurrak</code> o <code className="text-[#1C1B1A]">#vigesimal</code>.</span>
                </div>
                <div className="p-3 bg-[#FBF9F4] rounded-lg border border-[#E4DFD5]">
                  <strong className="text-[#2B6CB0] block mb-1">3. Imprimible A4 de tinta limpia</strong>
                  <span>Toda ficha se adapta automáticamente al formato A4 blanco y negro según la norma.</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowCritique(false)}
              className="text-xs text-[#66625C] hover:text-[#1C1B1A] underline shrink-0"
            >
              Entendido
            </button>
          </div>
        </section>
      )}

      {/* GLOSARIO PERSONAL GUARDADO EN CLASE CON FILTROS POR ETIQUETA */}
      <PersonalGlossarySection
        entries={personalGlossary}
        onToggleTag={onToggleGlossaryTag}
        onRemoveEntry={onRemoveGlossaryEntry}
        onAddVoiceNote={onAddVoiceNote}
        onRemoveVoiceNote={onRemoveVoiceNote}
        onExportPdf={
          onExportGlossaryPdf ||
          (() => {
            onOpenPrintModal('sheet-glosario-personal');
          })
        }
      />

      {/* BARRA DE BÚSQUEDA INTELIGENTE Y FILTROS */}
      <section className="bg-white border border-[#E4DFD5] rounded-xl p-6 space-y-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1C1B1A]">
              Ikasketa Koaderno Moduarra
            </h2>
            <p className="text-xs sm:text-sm text-[#66625C]">
              Explora todas las fichas, resúmenes teóricos y plantillas descargables de «Euskera mágico»
            </p>
          </div>

          {/* Campo de búsqueda inteligente */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#66625C] absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por palabra, sufijo o regla..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-[#FBF9F4] border border-[#C4BCAD] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2B6CB0] text-[#1C1B1A]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-xs text-[#66625C] hover:text-[#1C1B1A]"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>

        {/* 5 ÁREAS CANÓNICAS CON COLORES OFICIALES DEL SISTEMA DE DISEÑO */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#66625C] uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#2D5D46]" />
            5 Áreas canónicas del cuaderno:
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            <button
              onClick={() => setSelectedAreaId(null)}
              className={`p-2.5 rounded-lg border text-left transition-all text-xs font-medium ${
                selectedAreaId === null
                  ? 'bg-[#1C1B1A] text-white border-[#1C1B1A] shadow-xs'
                  : 'bg-white text-[#1C1B1A] border-[#E4DFD5] hover:border-[#C4BCAD]'
              }`}
            >
              <div className="font-semibold">Guztiak</div>
              <div className="text-[11px] opacity-75">Todas las áreas</div>
            </button>

            {NOTEBOOK_AREAS.map((area) => {
              const isSelected = selectedAreaId === area.id;
              return (
                <button
                  key={area.id}
                  onClick={() => setSelectedAreaId(isSelected ? null : area.id)}
                  style={{
                    borderColor: isSelected ? area.themeColor : '#E4DFD5',
                    backgroundColor: isSelected ? area.themeColor : '#FFFFFF',
                    color: isSelected ? '#FFFFFF' : '#1C1B1A'
                  }}
                  className="p-2.5 rounded-lg border text-left transition-all text-xs font-medium shadow-2xs hover:shadow-xs"
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>{area.id}. {area.nameEu.split(' ')[0]}</span>
                  </div>
                  <div className="text-[10px] opacity-80 truncate">{area.nameEs}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* FILTROS POR TIPO DE DOCUMENTO Y ETIQUETAS */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E4DFD5]">
          <span className="text-xs font-medium text-[#66625C] flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            Tipo:
          </span>
          {(['teoria', 'ejercicios-a4', 'diario-clase', 'tabla-referencia'] as DocumentType[]).map((type) => {
            const isSelected = selectedDocType === type;
            return (
              <button
                key={type}
                onClick={() => setSelectedDocType(isSelected ? null : type)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  isSelected
                    ? 'bg-[#2D5D46] text-white font-semibold'
                    : 'bg-[#EFECE4] text-[#1C1B1A] hover:bg-[#E4DFD5]'
                }`}
              >
                {docTypeLabels[type]}
              </button>
            );
          })}

          <div className="w-px h-4 bg-[#E4DFD5] mx-1 hidden sm:block" />

          <span className="text-xs font-medium text-[#66625C] flex items-center gap-1 ml-auto sm:ml-0">
            <Tag className="w-3.5 h-3.5" />
            Etiqueta:
          </span>
          {allTags.map((tag) => {
            const isSelected = selectedTag === tag;
            return (
              <button
                key={tag}
                onClick={() => setSelectedTag(isSelected ? null : tag)}
                className={`px-2.5 py-0.5 rounded text-[11px] font-mono transition-colors ${
                  isSelected
                    ? 'bg-[#C04A38] text-white font-semibold'
                    : 'bg-white border border-[#C4BCAD] text-[#66625C] hover:text-[#1C1B1A]'
                }`}
              >
                #{tag}
              </button>
            );
          })}
        </div>
      </section>

      {/* LISTADO DE DOCUMENTOS EN CUADRÍCULA MODULAR */}
      <section className="space-y-4">
        <div className="flex items-center justify-between text-xs text-[#66625C]">
          <span>{filteredDocs.length} documentos disponibles</span>
          {(selectedAreaId !== null || selectedDocType !== null || selectedTag !== null || searchQuery) && (
            <button
              onClick={() => {
                setSelectedAreaId(null);
                setSelectedDocType(null);
                setSelectedTag(null);
                setSearchQuery('');
              }}
              className="text-[#C04A38] hover:underline font-medium"
            >
              Restablecer todos los filtros
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocs.map((doc) => {
            const area = NOTEBOOK_AREAS.find(a => a.id === doc.areaId) || NOTEBOOK_AREAS[0];
            return (
              <div
                key={doc.id}
                className="bg-white border border-[#E4DFD5] hover:border-[#ADA493] rounded-xl p-5 flex flex-col justify-between transition-all shadow-xs hover:shadow-sm space-y-4"
              >
                <div className="space-y-3">
                  {/* Encabezado con color de área y tipo */}
                  <div className="flex items-center justify-between text-xs">
                    <span 
                      style={{ color: area.themeColor }}
                      className="font-bold flex items-center gap-1.5"
                    >
                      <span 
                        className="w-2.5 h-2.5 rounded-full" 
                        style={{ backgroundColor: area.themeColor }}
                      />
                      Área {area.id}: {area.nameEu.split(' ')[0]}
                    </span>
                    <span className="text-[#66625C] text-[11px] font-sans">
                      {doc.docTypeLabel} · {doc.level}
                    </span>
                  </div>

                  {/* Título en Euskera (Fraunces) y Español */}
                  <div>
                    <h4 className="font-display text-lg font-semibold text-[#1C1B1A] leading-snug">
                      {doc.titleEu}
                    </h4>
                    <p className="text-xs text-[#66625C] mt-1 font-sans">
                      {doc.titleEs}
                    </p>
                  </div>

                  {/* Resumen */}
                  <p className="text-xs text-[#66625C] leading-relaxed line-clamp-3">
                    {doc.summary}
                  </p>

                  {/* Palabras de muestra */}
                  {doc.sampleWords && doc.sampleWords.length > 0 && (
                    <div className="p-2.5 bg-[#FBF9F4] rounded-lg border border-[#E4DFD5] space-y-1 text-xs">
                      <div className="text-[10px] font-semibold text-[#66625C] uppercase tracking-wide">
                        Adibideak (Ejemplos):
                      </div>
                      {doc.sampleWords.slice(0, 2).map((w, idx) => (
                        <div key={idx} className="flex items-baseline justify-between">
                          <span className="font-serif font-semibold text-[#1C1B1A]">{w.eu}</span>
                          <span className="text-[11px] text-[#66625C] italic">{w.es}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {doc.tags.map(t => (
                      <span key={t} className="text-[10px] text-[#66625C] bg-[#EFECE4] px-1.5 py-0.5 rounded">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Acciones: Vista previa e impresión A4 */}
                <div className="pt-3 border-t border-[#E4DFD5] flex items-center justify-between">
                  <span className="text-[11px] text-[#66625C]">
                    A4 Imprimible
                  </span>

                  <button
                    onClick={() => onOpenPrintModal(doc.printableSheetId)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#C4BCAD] hover:border-[#1C1B1A] hover:bg-[#FBF9F4] text-xs font-semibold text-[#1C1B1A] rounded-lg transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#2B6CB0]" />
                    <span>Ver e Imprimir</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
