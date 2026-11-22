/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Lógica pura del Glosario Personal:
 * - Detección rápida de palabras y expresiones nuevas durante la clase en vivo
 * - Guardado en 1 clic con inferencia automática de etiquetas en Euskera Batua
 * - Filtrado y gestión de etiquetas dentro del Cuaderno de Aprendizaje
 */

import { PersonalGlossaryEntry } from '../types';

export const PRESET_GLOSSARY_TAGS = [
  'ergatibo',
  'aditza',
  'agurrak',
  'zenbakiak',
  'egunerokoa',
  'klasea',
] as const;

/** Entradas de muestra para pruebas y demostraciones. El glosario de un estudiante nuevo empieza vacío. */
export const INITIAL_PERSONAL_GLOSSARY: PersonalGlossaryEntry[] = [
  {
    id: 'pg-init-1',
    wordEu: 'Mirenek',
    translationEs: 'Miren (sujeto agente con marca -ek)',
    pronunciation: '[mi-ré-nek]',
    exampleEu: 'Mirenek liburua irakurri du.',
    tags: ['ergatibo', 'klasea'],
    lessonTopic: 'Caso NORK · Ergativo',
    savedAt: '2026-11-10T10:15:00.000Z',
  },
  {
    id: 'pg-init-2',
    wordEu: 'Irakurri du',
    translationEs: 'Ha leído (verbo transitivo)',
    pronunciation: '[i-ra-ku-rri du]',
    exampleEu: 'Anek egunkaria irakurri du.',
    tags: ['aditza', 'ergatibo'],
    lessonTopic: 'Verbos transitivos frecuentes',
    savedAt: '2026-11-11T17:30:00.000Z',
  },
  {
    id: 'pg-init-3',
    wordEu: 'Hogeita hamabost',
    translationEs: 'Treinta y cinco (20 + 15)',
    pronunciation: '[o-gei-ta a-ma-bóst]',
    exampleEu: 'Hogeita hamabost urte ditut.',
    tags: ['zenbakiak', 'egunerokoa'],
    lessonTopic: 'Sistema numérico vigesimal',
    savedAt: '2026-11-12T18:05:00.000Z',
  },
];

export interface DetectedWordCandidate {
  wordEu: string;
  translationHint: string;
  suggestedTags: string[];
}

const KNOWN_WORD_TRANSLATIONS: Record<string, string> = {
  kaixo: '¡Hola!',
  'egun on': 'Buenos días',
  'arratsalde on': 'Buenas tardes',
  gabon: 'Buenas noches',
  landuko: 'Trabajaremos (futuro de landu)',
  elkarrekin: 'Juntos / juntas',
  mirenek: 'Miren (agente transitivo, -ek)',
  anek: 'Ane (agente transitivo, -k)',
  anderrek: 'Ander (agente transitivo, -ek con -r doble)',
  liburua: 'El libro',
  harria: 'La piedra',
  irakurri: 'Leer / leído',
  mugitu: 'Mover / movido',
  edan: 'Beber / bebido',
  jan: 'Comer / comido',
  ikusi: 'Ver / visto',
  erori: 'Caer / caído',
  ura: 'El agua',
  sagarra: 'La manzana',
  hogeita: 'Veinte y... (base 20)',
  hamabost: 'Quince',
  berrogei: 'Cuarenta (2 × 20)',
  hamazazpi: 'Diecisiete',
  agenteak: 'El agente (-ak)',
  ekintza: 'La acción',
  bikain: '¡Excelente!',
  'oso ondo': 'Muy bien',
  eskerrik: 'Gracias (en «eskerrik asko», muchas gracias)',
  galdera: 'Pregunta',
  adibide: 'Ejemplo',
};

export function inferGlossaryTags(
  wordEu: string,
  translationEs: string = '',
  lessonTopic: string = ''
): string[] {
  const combined = `${wordEu} ${translationEs} ${lessonTopic}`.toLowerCase();
  const tags = new Set<string>();

  if (
    combined.includes('nork') ||
    combined.includes('ergatib') ||
    combined.includes('agente') ||
    /\b\w+(ek|ak)\b/i.test(wordEu) ||
    /\b(anek|mirenek|anderrek)\b/i.test(wordEu)
  ) {
    tags.add('ergatibo');
  }

  if (
    combined.includes('verbo') ||
    combined.includes('aditz') ||
    /\b(irakurri|jan|edan|ikusi|mugitu|erori|joan|etorri|landuko|du|dut|da|naiz)\b/i.test(
      wordEu
    )
  ) {
    tags.add('aditza');
  }

  if (
    /\b(kaixo|egun on|arratsalde on|gabon|agur|gero arte)\b/i.test(combined) ||
    combined.includes('saludo')
  ) {
    tags.add('agurrak');
  }

  if (
    /\b(hogei|hogeita|berrogei|hamabost|hamazazpi|zenbaki|vigesimal)\b/i.test(combined)
  ) {
    tags.add('zenbakiak');
  }

  if (
    /\b(ura|sagarra|liburua|kafea|etxera|elkarrekin)\b/i.test(combined)
  ) {
    tags.add('egunerokoa');
  }

  if (tags.size === 0) {
    tags.add('klasea');
  }

  return Array.from(tags);
}

export function detectNewWordsInTutorMessage(
  euskeraText: string,
  translation: string = '',
  lessonTopic: string = ''
): DetectedWordCandidate[] {
  const candidates: DetectedWordCandidate[] = [];
  const seen = new Set<string>();

  const multiWordMatches = ['egun on', 'arratsalde on', 'oso ondo', 'hogeita hamabost', 'berrogeita hamazazpi'];
  const lowerText = euskeraText.toLowerCase();

  for (const phrase of multiWordMatches) {
    if (lowerText.includes(phrase) && !seen.has(phrase)) {
      seen.add(phrase);
      candidates.push({
        wordEu: phrase.charAt(0).toUpperCase() + phrase.slice(1),
        translationHint: KNOWN_WORD_TRANSLATIONS[phrase] || translation || 'Expresión de clase',
        suggestedTags: inferGlossaryTags(phrase, translation, lessonTopic),
      });
    }
  }

  const tokens = euskeraText
    .replace(/[«»"()[\].,!?:;]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3);

  const stopWords = new Set(['eta', 'baina', 'gaur', 'hau', 'hori', 'dugu', 'gara', 'da', 'du', 'dut', 'miren', 'asteko', 'ariketa']);

  for (const rawWord of tokens) {
    const lower = rawWord.toLowerCase();
    if (seen.has(lower) || stopWords.has(lower)) continue;

    const isKnownOrSalient =
      Boolean(KNOWN_WORD_TRANSLATIONS[lower]) ||
      lower.endsWith('ek') ||
      lower.endsWith('ak') ||
      lower.endsWith('ko');

    if (isKnownOrSalient) {
      seen.add(lower);
      candidates.push({
        wordEu: rawWord,
        translationHint: KNOWN_WORD_TRANSLATIONS[lower] || translation || 'Vocabulario detectado en clase',
        suggestedTags: inferGlossaryTags(rawWord, translation, lessonTopic),
      });
    }

    if (candidates.length >= 3) break;
  }

  if (candidates.length === 0 && euskeraText.trim()) {
    const cleanPhrase = euskeraText.trim().slice(0, 64);
    candidates.push({
      wordEu: cleanPhrase,
      translationHint: translation || 'Frase de clase',
      suggestedTags: inferGlossaryTags(cleanPhrase, translation, lessonTopic),
    });
  }

  return candidates.slice(0, 3);
}

export function addWordToPersonalGlossary(
  entries: PersonalGlossaryEntry[],
  input: {
    wordEu: string;
    translationEs: string;
    pronunciation?: string;
    exampleEu?: string;
    tags?: string[];
    lessonTopic?: string;
    savedAt?: string;
  }
): { entries: PersonalGlossaryEntry[]; added: boolean; entry: PersonalGlossaryEntry } {
  const normalizedWord = input.wordEu.trim();
  const cleanTags = Array.from(
    new Set(
      (input.tags && input.tags.length > 0
        ? input.tags
        : inferGlossaryTags(normalizedWord, input.translationEs, input.lessonTopic)
      ).map((t) => t.trim().toLowerCase().replace(/^#/, '')).filter(Boolean)
    )
  );

  const existingIdx = entries.findIndex(
    (e) => e.wordEu.toLowerCase() === normalizedWord.toLowerCase()
  );

  if (existingIdx >= 0) {
    const existing = entries[existingIdx];
    const mergedTags = Array.from(new Set([...existing.tags, ...cleanTags]));
    const updatedEntry: PersonalGlossaryEntry = {
      ...existing,
      tags: mergedTags,
      pronunciation: existing.pronunciation || input.pronunciation,
      exampleEu: existing.exampleEu || input.exampleEu,
    };
    const updated = entries.map((e, i) => (i === existingIdx ? updatedEntry : e));
    return { entries: updated, added: false, entry: updatedEntry };
  }

  const timestamp = input.savedAt || new Date().toISOString();
  const newEntry: PersonalGlossaryEntry = {
    id: `pg-${Date.now()}-${normalizedWord.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10)}`,
    wordEu: normalizedWord,
    translationEs: input.translationEs.trim() || 'Expresión en Euskera Batua',
    pronunciation: input.pronunciation?.trim() || undefined,
    exampleEu: input.exampleEu?.trim() || undefined,
    tags: cleanTags.length > 0 ? cleanTags : ['klasea'],
    lessonTopic: input.lessonTopic?.trim() || 'Clase en vivo',
    savedAt: timestamp,
  };

  return {
    entries: [newEntry, ...entries],
    added: true,
    entry: newEntry,
  };
}

export function removeWordFromPersonalGlossary(
  entries: PersonalGlossaryEntry[],
  entryId: string
): PersonalGlossaryEntry[] {
  return entries.filter((e) => e.id !== entryId);
}

export function toggleTagOnGlossaryEntry(
  entries: PersonalGlossaryEntry[],
  entryId: string,
  tag: string
): PersonalGlossaryEntry[] {
  const cleanTag = tag.trim().toLowerCase().replace(/^#/, '');
  if (!cleanTag) return entries;

  return entries.map((entry) => {
    if (entry.id !== entryId) return entry;
    const hasTag = entry.tags.includes(cleanTag);
    if (hasTag && entry.tags.length === 1) {
      return entry; // Mantener al menos 1 etiqueta para trazabilidad en el cuaderno
    }
    return {
      ...entry,
      tags: hasTag
        ? entry.tags.filter((t) => t !== cleanTag)
        : [...entry.tags, cleanTag],
    };
  });
}

export function getGlossaryTagCounts(
  entries: PersonalGlossaryEntry[]
): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    for (const tag of entry.tags) {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function filterPersonalGlossary(
  entries: PersonalGlossaryEntry[],
  activeTag: string | null,
  searchQuery: string
): PersonalGlossaryEntry[] {
  const q = searchQuery.toLowerCase().trim();
  return entries.filter((entry) => {
    if (activeTag && !entry.tags.includes(activeTag)) {
      return false;
    }
    if (!q) return true;
    return (
      entry.wordEu.toLowerCase().includes(q) ||
      entry.translationEs.toLowerCase().includes(q) ||
      (entry.exampleEu || '').toLowerCase().includes(q) ||
      entry.tags.some((t) => t.toLowerCase().includes(q))
    );
  });
}

export interface PersonalGlossaryReviewPrompt {
  index: number;
  promptEs: string;
  hintPron?: string;
  targetWordEu: string;
}

export interface PersonalGlossaryStudySheetData {
  titleEu: string;
  titleEs: string;
  studentName: string;
  level: string;
  formattedDate: string;
  filterSummary: string;
  totalWords: number;
  tagBreakdown: { tag: string; count: number }[];
  entries: PersonalGlossaryEntry[];
  reviewPrompts: PersonalGlossaryReviewPrompt[];
}

export function buildPersonalGlossaryStudySheet(
  entries: PersonalGlossaryEntry[],
  options?: {
    studentName?: string;
    level?: string;
    activeTag?: string | null;
    searchQuery?: string;
    generatedAt?: Date;
  }
): PersonalGlossaryStudySheetData {
  const studentName = options?.studentName?.trim() || 'Estudiante';
  const level = options?.level?.trim() || 'A1.1';
  const activeTag = options?.activeTag ? options.activeTag.trim().toLowerCase().replace(/^#/, '') : null;
  const searchQuery = options?.searchQuery?.trim() || '';
  const dateObj = options?.generatedAt || new Date();

  const formattedDate = dateObj.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const filterParts: string[] = [];
  if (activeTag) {
    filterParts.push(`Etiqueta #${activeTag}`);
  }
  if (searchQuery) {
    filterParts.push(`Búsqueda «${searchQuery}»`);
  }

  const filterSummary =
    filterParts.length > 0
      ? `Selección filtrada: ${filterParts.join(' · ')}`
      : 'Colección completa del glosario personal';

  const titleEs = activeTag
    ? `Ficha de estudio del glosario personal (#${activeTag})`
    : 'Ficha de estudio del glosario personal';

  const reviewPrompts: PersonalGlossaryReviewPrompt[] = entries.slice(0, 4).map((entry, idx) => ({
    index: idx + 1,
    promptEs: entry.translationEs,
    hintPron: entry.pronunciation,
    targetWordEu: entry.wordEu,
  }));

  return {
    titleEu: 'Hiztegi Pertsonala · Ikasketa Fitxa',
    titleEs,
    studentName,
    level,
    formattedDate,
    filterSummary,
    totalWords: entries.length,
    tagBreakdown: getGlossaryTagCounts(entries),
    entries,
    reviewPrompts,
  };
}

