/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ActiveTab =
  | 'dashboard'
  | 'aula'
  | 'estudiar'
  | 'clase'
  | 'cuaderno'
  | 'gramatica'
  | 'tareas'
  | 'juegos'
  | 'fonetica'
  | 'trucos'
  | 'progreso'
  | 'ajustes';

export type LearningProfileMode = 'estandar' | 'tdah_ejecutivo' | 'tdah_altas_capacidades';

export type SpeedMode = 'relajado' | 'enfocado' | 'intensivo';

export type SessionMoodId = 'despejado' | 'enfocado' | 'curioso' | 'cansado' | 'saturado';

export interface MoodCheckInEntry {
  id: string;
  moodId: SessionMoodId;
  lessonTopic: string;
  completedSprintsCount: number;
  recordedAt: string;
  note?: string;
  recommendedSpeedMode: SpeedMode;
}

export interface StudentProfile {
  name: string;
  level: string;
  completedLessons: number;
  totalLessons: number;
  streakDays: number;
  learningProfile: LearningProfileMode;
}

export interface ClassNote {
  id: string;
  date: string;
  lessonTitle: string;
  content: string;
}

/** Ajuste que la profesora enseña dentro de su respuesta, con la regla de la base que lo respalda. */
export interface MessageAdjustment {
  ruleId: string;
  original: string;
  suggested: string;
  explanationEs: string;
  whyEs: string;
  sourceLabel: string;
}

/**
 * Qué clase de aviso es el comentario del tutor cuando la respuesta no vale tal cual: hay algo que corregir,
 * no contesta a lo que se ha dicho, está en castellano o no se reconoce. Cada uno se ve distinto (ver Notice).
 */
export const NOTE_KINDS = ['revisa', 'no-contesta', 'en-castellano', 'no-reconocido'] as const;
export type NoteKind = (typeof NOTE_KINDS)[number];

export interface ChatMessage {
  id: string;
  sender: 'tutor' | 'student';
  text: string;
  translation?: string;
  pronunciation?: string;
  correction?: string;
  calibrationNote?: string; // Reencuadre neutro del error (cero culpa)
  selfInstructionTip?: string; // Pista de lenguaje interno / autoinstrucción
  suggestedPhrases?: string[];
  adjustment?: MessageAdjustment;
  /** Comentario en castellano junto a la respuesta. */
  noteEs?: string;
  /** Si el comentario es un aviso, de qué clase. Sin él, es un matiz o una idea para seguir. */
  noteKind?: NoteKind;
  timestamp: string;
}

export interface DictionaryEntry {
  id: string;
  wordEu: string;
  pron: string;
  wordEs: string;
  category: string;
  exampleEu: string;
  exampleEs: string;
  notes: string;
  areaId: number;
}

export interface VoiceNoteEntry {
  id: string;
  entryId: string;
  audioDataUrl: string;
  mimeType: string;
  durationSeconds: number;
  recordedAt: string;
}

export interface PersonalGlossaryEntry {
  id: string;
  wordEu: string;
  translationEs: string;
  pronunciation?: string;
  exampleEu?: string;
  tags: string[];
  lessonTopic: string;
  savedAt: string;
  voiceNotes?: VoiceNoteEntry[];
}

export interface WeeklyLessonRecord {
  /** Lunes de la semana en formato AAAA-MM-DD (hora local). */
  weekId: string;
  /** Etiqueta y rango derivados de `weekId` y de la fecha de consulta. */
  weekLabel: string;
  dateRange: string;
  lessonsCompleted: number;
  wordsLearned: number;
  isCurrentWeek?: boolean;
}

export interface LessonMilestone {
  id: string;
  thresholdLessons: number;
  titleEu: string;
  titleEs: string;
  description: string;
  palette: {
    primaryHex: string;
    secondaryHex: string;
    bgHex: string;
    accentHex: string;
  };
}

