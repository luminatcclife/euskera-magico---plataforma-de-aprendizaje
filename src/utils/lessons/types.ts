/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Forma de una clase del curso. El contenido de cada una está en su archivo de esta carpeta.
 */

import type { NoteKind } from '../../types';
import type { ErgativeIssue } from '../euskeraGrammar';

/* ------------------------------------------------------------------ */
/* Fases                                                               */
/* ------------------------------------------------------------------ */

export type ClassPhaseId = 'inicio' | 'input' | 'forma' | 'tarea' | 'retro' | 'cierre';

export const CLASS_PHASE_IDS: ClassPhaseId[] = ['inicio', 'input', 'forma', 'tarea', 'retro', 'cierre'];

export const PHASE_NAMES_ES: Record<ClassPhaseId, string> = {
  inicio: 'Inicio',
  input: 'Texto',
  forma: 'La regla',
  tarea: 'Tarea',
  retro: 'Correcciones',
  cierre: 'Cierre',
};

/* ------------------------------------------------------------------ */
/* Piezas de contenido                                                 */
/* ------------------------------------------------------------------ */

export interface ChoiceOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface ChoiceItem {
  id: string;
  promptEs: string;
  /** Frase en euskera que acompaña a la pregunta, si la hay (con audio). */
  phraseEu?: string;
  phraseEs?: string;
  options: ChoiceOption[];
  /** Pista tras el primer fallo: orienta sin dar la respuesta. */
  hintEs: string;
  /** Explicación al acertar o al ver la solución. */
  explanationEs: string;
}

/** Expresión que se enseña antes de leer el texto: qué significa y, si hace falta, cuándo se usa. */
export interface KeyExpression {
  eu: string;
  es: string;
  useEs?: string;
}

/** Un paso de «Antes de leer». Cada grupo se ve solo en la pantalla. */
export interface KeyExpressionGroup {
  titleEs: string;
  introEs: string;
  items: KeyExpression[];
  noteEs?: string;
}

export interface GlossedWord {
  eu: string;
  es: string;
}

export interface ModelSentence {
  id: string;
  /** Quién habla, si el texto es una conversación. */
  speaker?: string;
  eu: string;
  es: string;
  /** Una glosa por palabra: ninguna frase «se aprende entera» sin saber qué es cada pieza. */
  words: GlossedWord[];
  /** Lo que hace falta para entenderla sin adivinar; se ve en «Frase a frase», antes de las preguntas. */
  explainEs: string;
  /** El porqué, plegado, para quien quiera saber más. */
  whyEs?: string;
}

/** Práctica controlada de opción, sin cuenta atrás. */
export interface PracticeChoiceItem extends ChoiceItem {
  /** Sprint con guion «Pensarlo paso a paso», si lo tiene. */
  sprintId?: string;
  /** «Pensarlo paso a paso»: preguntas para razonar antes de contestar, sin dar la respuesta. */
  thinkStepsEs?: string[];
}

/** Práctica controlada de producción: escribir la frase. */
export interface ProductionItem {
  id: string;
  promptEs: string;
  /** «Pensarlo paso a paso»: preguntas para razonar antes de contestar, sin dar la respuesta. */
  thinkStepsEs?: string[];
  /** Respuestas aceptadas; la primera es la que se muestra como solución. */
  accepted: string[];
  /** Dos pistas graduadas antes de la solución. */
  hintsEs: [string, string];
  explanationEs: string;
  /** Formas que existen pero destacan otra cosa: se dan por buenas y se comenta el matiz. */
  marked?: { forms: string[]; commentEs: string }[];
}

export interface TaskGoal {
  id: string;
  labelEs: string;
  question: { eu: string; es: string };
  exampleEu: string;
}

export interface TaskTutorTurn {
  eu: string;
  es: string;
  coveredGoalIds: string[];
  isComplete: boolean;
  /** El alumno ha pedido que se hable más despacio. */
  speakSlowly: boolean;
  /** Comentario en castellano junto a la respuesta. */
  noteEs?: string;
  /** Si el comentario es un aviso, de qué clase. Sin él, es un matiz o una idea para seguir. */
  noteKind?: NoteKind;
}

export interface TaskTurnInput {
  text: string;
  coveredGoalIds: string[];
  /** Cuántas veces ha escrito antes el alumno. */
  turnIndex: number;
  /** Con qué ha abierto el tutor la conversación: puede ser de hace rato. */
  openingEu?: string;
  /** Hora local, de 0 a 23: los saludos dependen de ella. */
  hour: number;
  tutorName: string;
}

export interface LessonTask {
  titleEs: string;
  instructionsEs: string;
  goalsTitleEs: string;
  goals: TaskGoal[];
  /** Aviso al cubrir todos los puntos. */
  doneEs: string;
  placeholder: string;
  opening: (hour: number) => { eu: string; es: string };
  respond: (input: TaskTurnInput) => TaskTutorTurn;
}

/** Celda de la tabla de «Descubre la regla». `strong` es el trozo que se destaca. */
export interface DiscoveryCell {
  text: string;
  lang: 'eu' | 'es';
  strong?: string;
}

export type DiscoveryItem = ChoiceItem & {
  table: { captionEs: string; headersEs: string[]; rows: DiscoveryCell[][] };
  noticeEs?: string;
};

export interface RuleCard {
  titleEs: string;
  points: { labelEs: string; exampleEu: string; detailEs: string }[];
  formsCaptionEs: string;
  forms: { caseEs: string; exampleEu: string }[];
  extendedEs: string[];
}

export interface LessonSound {
  letter: string;
  howEs: string;
  words: string[];
}

export type CorrectionIssue = ErgativeIssue | 'opening-sign' | 'person-verb' | 'bat-order' | 'ere-order' | 'ez-order';

export interface SentenceCheck {
  issue: CorrectionIssue;
  suggested: string;
  explanation: string;
}

/* ------------------------------------------------------------------ */
/* La clase                                                            */
/* ------------------------------------------------------------------ */

export type LessonId = 'c1' | 'c2' | 'c3' | 'c4' | 'c5' | 'c6' | 'c12';

export type TheoryArea = 'Gramática' | 'Sintaxis' | 'Escritura y pronunciación' | 'Uso';

export interface TheoryPoint {
  /** Regla de la base que respalda el punto; sin respaldo no puede estar en la hoja. */
  ruleId: string;
  titleEs: string;
  /** Una o dos frases, recortadas a lo que se ha visto en la clase. Las palabras en euskera van entre «». */
  textEs: string;
  example: { eu: string; es: string };
}

export interface TheoryGroup {
  area: TheoryArea;
  points: TheoryPoint[];
}

export interface ClassLesson {
  id: LessonId;
  /** Lugar en el plan de A1 (especificaciones/2026-12-26_plan_a1_clase_a_clase.md). */
  number: number;
  titleEu: string;
  titleEs: string;
  /** Duración orientativa de cada fase; no se cronometra. */
  minutes: Record<ClassPhaseId, string>;
  introEs: string;
  /** Objetivos «Puedo…» que trabaja (courseObjectives.ts). */
  objectiveIds: string[];
  /** Preguntas para recordar al empezar. */
  retrieval: ChoiceItem[];
  /** Si preguntan por la propia clase, solo tienen sentido al repetirla. */
  retrievalOnlyOnRepeat: boolean;
  /**
   * Lo que hay que saber para entender el texto. Va antes de la conversación, para que ninguna pregunta
   * pida algo que no se haya enseñado. Vacío si la clase da por conocidas las expresiones.
   */
  keyExpressions: KeyExpressionGroup[];
  modelText: { titleEu: string; titleEs: string; introEs: string; sentences: ModelSentence[] };
  comprehension: ChoiceItem[];
  formTitleEs: string;
  discovery: DiscoveryItem;
  ruleCard: RuleCard;
  sounds: LessonSound[];
  practice: PracticeChoiceItem[];
  production: ProductionItem[];
  extension: PracticeChoiceItem;
  /** Preguntas y ejercicios cuyo primer intento cuenta para los objetivos (sin contar los sprints). */
  evidenceItemIds: string[];
  task: LessonTask;
  phrases: { eu: string; es: string; insert: string }[];
  /** Practica la marca -k: activa su analizador en los ejercicios y sus tablas. */
  usesErgative: boolean;
  /**
   * Ajuste de una frase de la tarea, o null. Se recoge para «Correcciones» y, si su regla tiene respaldo,
   * se enseña también durante la conversación (findLiveAdjustment).
   */
  checkSentence: (sentence: string) => SentenceCheck | null;
  noCorrectionsEs: string;
  help: Record<ClassPhaseId, [string, string, string]>;
  vocabulary: { eu: string; es: string }[];
  /** Hoja de teoría del final: solo lo que ha salido en la clase, cada punto con su regla de la base. */
  theory: TheoryGroup[];
  /** Tarjetas que entran en el repaso al terminarla (spacedReview.ts). */
  reviewCardIds: string[];
}
