/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Vocabulario: las palabras que el estudiante ha guardado. Las de cada clase están en Estudiar.
 */

import React from 'react';
import { PersonalGlossaryEntry, VoiceNoteEntry } from '../types';
import { PersonalGlossarySection } from './PersonalGlossarySection';

interface VocabularyViewProps {
  personalGlossary: PersonalGlossaryEntry[];
  onToggleGlossaryTag: (entryId: string, tag: string) => void;
  onRemoveGlossaryEntry: (entryId: string) => void;
  onAddVoiceNote: (entryId: string, voiceNote: VoiceNoteEntry) => void;
  onRemoveVoiceNote: (entryId: string, voiceNoteId: string) => void;
  onOpenStudy: () => void;
  onExportGlossaryPdf: (entries: PersonalGlossaryEntry[], activeTag: string | null, searchQuery: string) => void;
}

export const VocabularyView: React.FC<VocabularyViewProps> = ({
  personalGlossary,
  onToggleGlossaryTag,
  onRemoveGlossaryEntry,
  onAddVoiceNote,
  onRemoveVoiceNote,
  onOpenStudy,
  onExportGlossaryPdf,
}) => (
  <div className="plat w-full max-w-6xl mx-auto space-y-4 lg:space-y-6 pb-16">
    <div>
      <h1 className="font-rounded font-semibold text-4xl">Vocabulario</h1>
      <p className="text-[17px] leading-[26px] lg:text-[19px] lg:leading-[30px]">
        Las palabras que has guardado, para escucharlas y repasarlas.
      </p>
    </div>
    <PersonalGlossarySection
      entries={personalGlossary}
      onToggleTag={onToggleGlossaryTag}
      onRemoveEntry={onRemoveGlossaryEntry}
      onAddVoiceNote={onAddVoiceNote}
      onRemoveVoiceNote={onRemoveVoiceNote}
      onOpenStudy={onOpenStudy}
      onExportPdf={onExportGlossaryPdf}
    />
  </div>
);
