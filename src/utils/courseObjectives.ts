/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Objetivos del curso en formato «Puedo…» (ver analisis_psicopedagogico.md, secciones 2 y 3.1).
 *
 * - Cada unidad persigue objetivos comunicativos verificables, en la línea de los descriptores
 *   de nivel A1 del MCER y del currículo de HABE (HEOC). La correspondencia exacta con el HEOC está
 *   pendiente de revisión por un especialista.
 * - El estado de cada objetivo sale de la evidencia de la práctica (ejercicios de la clase, repaso,
 *   juegos y tareas), no de cuántas clases se han cerrado. La tarea libre del aula y sus
 *   reformulaciones no cuentan: el analizador es heurístico y la producción libre, muy variada.
 * - Criterio de logro (decisión de diseño): acertar en al menos dos días distintos y que el último
 *   intento sea correcto. Así cuenta lo que se retiene de un día para otro, no un acierto aislado.
 * - La valoración del propio alumno se muestra junto a la evidencia, pero no decide el estado.
 */

import { PersonalGlossaryEntry } from '../types';
import type { LessonId } from './lessons/types';
import { ReviewCard, isValidDateKey, toDateKey } from './spacedReview';

export const OBJECTIVE_EVIDENCE_STORAGE_KEY = 'euskera_objective_evidence';
export const OBJECTIVE_SELF_ASSESSMENT_STORAGE_KEY = 'euskera_objective_self_assessment';

/** Días distintos con acierto necesarios para dar un objetivo por logrado. */
export const MASTERY_CORRECT_DAYS = 2;

/** Evidencias que se conservan, de las más recientes. */
const MAX_STORED_EVIDENCE = 2000;

export type PracticeTarget = 'clase' | 'repaso' | 'juegos' | 'tareas';

export interface CanDoObjective {
  id: string;
  unitId: string;
  /** Formulación «Puedo…» que ve el alumno. */
  canDoEs: string;
  exampleEu: string;
  exampleEs: string;
  /** Ámbito del MCER al que se refiere (nivel A1). */
  cefrReference: string;
  /** Actividades cuyos resultados cuentan como evidencia. */
  evidence: {
    sprintIds?: string[];
    /** Preguntas y ejercicios de escritura del aula (classSession.ts). */
    classItemIds?: string[];
    reviewCardIds?: string[];
    glossaryTags?: string[];
    taskIds?: string[];
    gameKeys?: string[];
  };
  /** Dónde practicarlo cuando no hay repasos pendientes. */
  practice: ObjectiveAction;
  /** Qué ocurre si aún no hay ninguna evidencia. */
  howToStart: string;
}

export interface CourseUnit {
  id: string;
  titleEu: string;
  titleEs: string;
  level: 'A1';
  objectives: CanDoObjective[];
}

export const OBJECTIVE_IDS = {
  agurrak: 'obj-agurrak',
  aurkezpena: 'obj-aurkezpena',
  lanbidea: 'obj-lanbidea',
  zenbat: 'obj-zenbat',
  ukatu: 'obj-ukatu',
  elkarrizketa: 'obj-elkarrizketa',
  nork: 'obj-nork',
  nor: 'obj-nor',
  zenbakiak: 'obj-zenbakiak',
} as const;

const UNIT_1_ID = 'unidad-1';

export const COURSE_UNITS: CourseUnit[] = [
  {
    id: UNIT_1_ID,
    titleEu: 'Lehen urratsak',
    titleEs: 'Primeros pasos',
    level: 'A1',
    objectives: [
      {
        id: OBJECTIVE_IDS.agurrak,
        unitId: UNIT_1_ID,
        canDoEs: 'Puedo saludar y despedirme según el momento del día.',
        exampleEu: 'Egun on! · Arratsalde on! · Gabon! · Agur!',
        exampleEs: 'Buenos días · Buenas tardes · Buenas noches · Adiós',
        cefrReference: 'Adecuación sociolingüística · A1',
        evidence: {
          classItemIds: ['c1-p1', 'c1-p2', 'c1-prod-1', 'c1-prod-2', 'c1-prod-3', 'c2-rec-1', 'c2-rec-2'],
          reviewCardIds: [
            'expresion:kaixo',
            'expresion:egun-on',
            'expresion:arratsalde-on',
            'expresion:gabon',
            'expresion:zer-moduz',
            'expresion:ondo-eta-zu',
            'expresion:agur',
            'expresion:gero-arte',
          ],
          glossaryTags: ['agurrak'],
          taskIds: ['c1-deber'],
        },
        practice: { target: 'clase', label: 'Ir a la clase 1', lessonId: 'c1' },
        howToStart: 'Se practica en la clase 1 y sigue en tu repaso.',
      },
      {
        id: OBJECTIVE_IDS.aurkezpena,
        unitId: UNIT_1_ID,
        canDoEs: 'Puedo decir quién soy, preguntar el nombre y decir quién es otra persona.',
        exampleEu: 'Ni Miren naiz. · Nor da hura?',
        exampleEs: 'Yo soy Miren · ¿Quién es?',
        cefrReference: 'Presentarse y presentar a otra persona · A1',
        evidence: {
          classItemIds: ['c2-p1', 'c2-p2', 'c2-p3', 'c2-prod-1', 'c2-prod-2', 'c2-prod-3', 'c3-rec-1', 'c3-rec-2'],
          reviewCardIds: [
            'expresion:nola-duzu-izena',
            'expresion:nor-da',
            'expresion:bai',
            'estructura:ni-naiz',
            'estructura:zu-zara',
            'estructura:hura-da',
          ],
          taskIds: ['c2-deber'],
        },
        practice: { target: 'clase', label: 'Ir a la clase 2', lessonId: 'c2' },
        howToStart: 'Se practica en la clase 2 y sigue en tu repaso.',
      },
      {
        id: OBJECTIVE_IDS.lanbidea,
        unitId: UNIT_1_ID,
        canDoEs: 'Puedo decir a qué me dedico, preguntarlo y decir a qué se dedica otra persona.',
        exampleEu: 'Ni irakaslea naiz. · Ander medikua da.',
        exampleEs: 'Yo soy profesora · Ander es médico',
        cefrReference: 'Dar información personal: la ocupación · A1',
        evidence: {
          classItemIds: ['c3-p1', 'c3-p2', 'c3-prod-1', 'c3-prod-2', 'c3-prod-3', 'c4-rec-1', 'c4-rec-2', 'c5-rec-2'],
          reviewCardIds: [
            'estructura:irakaslea-naiz',
            'estructura:ikaslea-zara',
            'estructura:medikua-da',
            'expresion:etxea',
            'expresion:ez',
          ],
          taskIds: ['c3-deber'],
        },
        practice: { target: 'clase', label: 'Ir a la clase 3', lessonId: 'c3' },
        howToStart: 'Se practica en la clase 3 y sigue en tu repaso.',
      },
      {
        id: OBJECTIVE_IDS.zenbat,
        unitId: UNIT_1_ID,
        canDoEs: 'Puedo contar del 0 al 10, decir cuántos hay y preguntarlo.',
        exampleEu: 'Zenbat ikasle? · Zortzi ikasle. · Irakasle bat.',
        exampleEs: '¿Cuántos estudiantes? · Ocho estudiantes · Una profesora',
        cefrReference: 'Números y cantidades · A1',
        evidence: {
          classItemIds: ['c4-p1', 'c4-p2', 'c4-p3', 'c4-prod-1', 'c4-prod-2', 'c4-prod-3', 'c5-rec-1'],
          reviewCardIds: [
            'estructura:etxe-bat',
            'estructura:bi-etxe',
            'estructura:hiru-mediku',
            'estructura:bost-ikasle',
            'estructura:zenbat-ikasle',
            'expresion:zenbakia-4',
            'expresion:zenbakia-6',
            'expresion:zenbakia-7',
            'expresion:zenbakia-8',
            'expresion:zenbakia-9',
            'expresion:zenbakia-10',
          ],
          taskIds: ['c4-deber'],
        },
        practice: { target: 'clase', label: 'Ir a la clase 4', lessonId: 'c4' },
        howToStart: 'Se practica en la clase 4 y sigue en tu repaso.',
      },
      {
        id: OBJECTIVE_IDS.ukatu,
        unitId: UNIT_1_ID,
        canDoEs: 'Puedo decir que no soy algo y contestar «yo también» o «yo tampoco».',
        exampleEu: 'Ez naiz irakaslea. · Ni ere bai. · Ni ere ez.',
        exampleEs: 'No soy profesora · Yo también · Yo tampoco',
        cefrReference: 'Negar y decir que se coincide con otra persona · A1',
        evidence: {
          classItemIds: ['c5-p1', 'c5-p2', 'c5-p3', 'c5-p4', 'c5-prod-1', 'c5-prod-2', 'c5-prod-3', 'c6-rec-1', 'c6-rec-2'],
          reviewCardIds: ['estructura:ez-naiz', 'estructura:ez-da', 'expresion:ni-ere-bai', 'expresion:ni-ere-ez'],
          taskIds: ['c5-deber'],
        },
        practice: { target: 'clase', label: 'Ir a la clase 5', lessonId: 'c5' },
        howToStart: 'Se practica en la clase 5 y sigue en tu repaso.',
      },
      {
        id: OBJECTIVE_IDS.elkarrizketa,
        unitId: UNIT_1_ID,
        canDoEs: 'Puedo mantener una primera conversación: presentarme, decir de dónde soy y avisar si no entiendo.',
        exampleEu: 'Bilbokoa naiz. · Barkatu, ez dut ulertzen. · Eskerrik asko!',
        exampleEs: 'Soy de Bilbao · Perdona, no entiendo · ¡Muchas gracias!',
        cefrReference: 'Conversación sencilla, con repeticiones y ayuda de la otra persona · A1',
        evidence: {
          classItemIds: ['c6-p1', 'c6-p2', 'c6-p3', 'c6-p4', 'c6-prod-1', 'c6-prod-2', 'c6-prod-3'],
          reviewCardIds: [
            'expresion:nongoa-zara',
            'expresion:bilbokoa-naiz',
            'expresion:barkatu',
            'expresion:ez-dut-ulertzen',
            'expresion:kafe-bat-mesedez',
            'expresion:eskerrik-asko',
          ],
          taskIds: ['c6-deber'],
        },
        practice: { target: 'clase', label: 'Ir a la clase 6', lessonId: 'c6' },
        howToStart: 'Se practica en la clase 6 y sigue en tu repaso.',
      },
      {
        id: OBJECTIVE_IDS.nork,
        unitId: UNIT_1_ID,
        canDoEs: 'Puedo decir quién hace algo sobre un objeto, con la marca -k o -ek.',
        exampleEu: 'Mirenek liburua irakurri du.',
        exampleEs: 'Miren ha leído el libro.',
        cefrReference: 'Corrección gramatical · A1',
        evidence: {
          sprintIds: ['sprint-1', 'sprint-2'],
          classItemIds: ['rec-anek', 'rec-anderrek', 'prod-anek', 'prod-nik'],
          reviewCardIds: [
            'estructura:mirenek-liburua',
            'estructura:anderrek-ura',
            'estructura:anek-sagarra',
            'estructura:ikasleak-ariketa',
            'estructura:nik-kafea',
          ],
          taskIds: ['hw-1'],
          gameKeys: ['ergatibo:0', 'ergatibo:2'],
        },
        practice: { target: 'clase', label: 'Ir a la clase 12', lessonId: 'c12' },
        howToStart: 'Se practica en la fase «La regla» de la clase 12.',
      },
      {
        id: OBJECTIVE_IDS.nor,
        unitId: UNIT_1_ID,
        canDoEs: 'Puedo decir que alguien va, viene o cae, sin poner -k al sujeto.',
        exampleEu: 'Ane Donostiara joan da.',
        exampleEs: 'Ane ha ido a Donostia.',
        cefrReference: 'Corrección gramatical · A1',
        evidence: {
          sprintIds: ['sprint-3'],
          classItemIds: ['rec-ander-etorri', 'prod-ander-etorri'],
          reviewCardIds: ['estructura:ane-donostiara', 'estructura:gizona-etorri'],
          gameKeys: ['ergatibo:1'],
        },
        practice: { target: 'clase', label: 'Ir a la clase 12', lessonId: 'c12' },
        howToStart: 'Se practica en la fase «La regla» de la clase 12.',
      },
      {
        id: OBJECTIVE_IDS.zenbakiak,
        unitId: UNIT_1_ID,
        canDoEs: 'Puedo entender y escribir los números del 0 al 100.',
        exampleEu: 'Hogeita hamabost (35) · Berrogeita hamazazpi (57)',
        exampleEs: 'Treinta y cinco · Cincuenta y siete',
        cefrReference: 'Números, cantidades, precios y horas · A1',
        evidence: {
          reviewCardIds: [
            'expresion:zenbakia-21',
            'expresion:zenbakia-35',
            'expresion:zenbakia-40',
            'expresion:zenbakia-57',
            'expresion:zenbakia-80',
            'expresion:zenbakia-99',
          ],
          glossaryTags: ['zenbakiak'],
          taskIds: ['hw-2'],
          gameKeys: ['vigesimal'],
        },
        practice: { target: 'juegos', label: 'Jugar al desafío vigesimal' },
        howToStart: 'Se practica en el desafío vigesimal de Práctica oral.',
      },
    ],
  },
];

export const ALL_OBJECTIVES: CanDoObjective[] = COURSE_UNITS.flatMap((unit) => unit.objectives);

/* ------------------------------------------------------------------ */
/* Evidencias                                                          */
/* ------------------------------------------------------------------ */

/** Correcta o incorrecta cuentan para el logro; «practicada» solo indica que se ha trabajado. */
export type EvidenceResult = 'correcta' | 'incorrecta' | 'practicada';
export type EvidenceSource = 'sprint' | 'clase' | 'repaso' | 'juego' | 'tarea';

export interface ObjectiveEvidence {
  objectiveId: string;
  result: EvidenceResult;
  source: EvidenceSource;
  /** Fecha local AAAA-MM-DD. */
  on: string;
}

export function objectiveIdsForSprint(sprintId: string): string[] {
  return ALL_OBJECTIVES.filter((o) => o.evidence.sprintIds?.includes(sprintId)).map((o) => o.id);
}

export function objectiveIdsForClassItem(itemId: string): string[] {
  return ALL_OBJECTIVES.filter((o) => o.evidence.classItemIds?.includes(itemId)).map((o) => o.id);
}

export function objectiveIdsForGame(gameKey: string): string[] {
  return ALL_OBJECTIVES.filter((o) => o.evidence.gameKeys?.includes(gameKey)).map((o) => o.id);
}

export function objectiveIdsForTask(taskId: string): string[] {
  return ALL_OBJECTIVES.filter((o) => o.evidence.taskIds?.includes(taskId)).map((o) => o.id);
}

/** Objetivos de una tarjeta de repaso: por su identificador o, si es del glosario, por sus etiquetas. */
export function objectiveIdsForReviewCard(card: ReviewCard, glossary: PersonalGlossaryEntry[]): string[] {
  const byId = ALL_OBJECTIVES.filter((o) => o.evidence.reviewCardIds?.includes(card.id)).map((o) => o.id);
  if (byId.length > 0 || card.kind !== 'palabra') return byId;
  const entry = glossary.find((e) => `glosario:${e.id}` === card.id);
  if (!entry) return [];
  return ALL_OBJECTIVES.filter((o) => o.evidence.glossaryTags?.some((tag) => entry.tags.includes(tag))).map((o) => o.id);
}

export function createEvidence(
  objectiveIds: string[],
  result: EvidenceResult,
  source: EvidenceSource,
  today: Date
): ObjectiveEvidence[] {
  const on = toDateKey(today);
  return objectiveIds.map((objectiveId) => ({ objectiveId, result, source, on }));
}

export function appendEvidence(log: ObjectiveEvidence[], added: ObjectiveEvidence[]): ObjectiveEvidence[] {
  if (added.length === 0) return log;
  return [...log, ...added].slice(-MAX_STORED_EVIDENCE);
}

const RESULTS: EvidenceResult[] = ['correcta', 'incorrecta', 'practicada'];
const SOURCES: EvidenceSource[] = ['sprint', 'clase', 'repaso', 'juego', 'tarea'];

export function normalizeObjectiveEvidence(raw: unknown): ObjectiveEvidence[] {
  if (!Array.isArray(raw)) return [];
  const known = new Set(ALL_OBJECTIVES.map((o) => o.id));
  return raw
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .filter(
      (item) =>
        typeof item.objectiveId === 'string' &&
        known.has(item.objectiveId) &&
        RESULTS.includes(item.result as EvidenceResult) &&
        SOURCES.includes(item.source as EvidenceSource) &&
        isValidDateKey(item.on)
    )
    .map((item) => ({
      objectiveId: item.objectiveId as string,
      result: item.result as EvidenceResult,
      source: item.source as EvidenceSource,
      on: item.on as string,
    }))
    .slice(-MAX_STORED_EVIDENCE);
}

/* ------------------------------------------------------------------ */
/* Autoevaluación                                                      */
/* ------------------------------------------------------------------ */

export type SelfAssessmentRating = 'lo-consigo' | 'casi' | 'todavia-no';

export const SELF_ASSESSMENT_OPTIONS: { rating: SelfAssessmentRating; label: string }[] = [
  { rating: 'lo-consigo', label: 'Lo consigo' },
  { rating: 'casi', label: 'Casi' },
  { rating: 'todavia-no', label: 'Todavía no' },
];

export type SelfAssessments = Record<string, { rating: SelfAssessmentRating; on: string }>;

export function normalizeSelfAssessments(raw: unknown): SelfAssessments {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return {};
  const known = new Set(ALL_OBJECTIVES.map((o) => o.id));
  const ratings = new Set(SELF_ASSESSMENT_OPTIONS.map((o) => o.rating));
  const result: SelfAssessments = {};
  for (const [id, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!known.has(id) || typeof value !== 'object' || value === null) continue;
    const item = value as Record<string, unknown>;
    if (ratings.has(item.rating as SelfAssessmentRating) && isValidDateKey(item.on)) {
      result[id] = { rating: item.rating as SelfAssessmentRating, on: item.on as string };
    }
  }
  return result;
}

/* ------------------------------------------------------------------ */
/* Estado de cada objetivo                                             */
/* ------------------------------------------------------------------ */

export type ObjectiveStatus = 'sin-empezar' | 'en-practica' | 'logrado';

export const OBJECTIVE_STATUS_LABELS: Record<ObjectiveStatus, string> = {
  'sin-empezar': 'Sin empezar',
  'en-practica': 'En práctica',
  logrado: 'Logrado',
};

export interface ObjectiveProgress {
  objective: CanDoObjective;
  status: ObjectiveStatus;
  /** Días distintos con al menos un acierto. */
  correctDays: number;
  /** Intentos que cuentan para el logro (aciertos y ajustes). */
  attempts: number;
  lastResult: 'correcta' | 'incorrecta' | null;
  /** Explicación del estado, sin culpa. */
  reasonEs: string;
  selfAssessment: SelfAssessmentRating | null;
}

const daysLabel = (n: number) => (n === 1 ? '1 día' : `${n} días`);

export function computeObjectiveProgress(
  objective: CanDoObjective,
  evidence: ObjectiveEvidence[],
  selfAssessments: SelfAssessments = {}
): ObjectiveProgress {
  const own = evidence.filter((e) => e.objectiveId === objective.id);
  const performance = own.filter((e) => e.result !== 'practicada');
  const correctDays = new Set(performance.filter((e) => e.result === 'correcta').map((e) => e.on)).size;
  const last = performance[performance.length - 1];
  const lastResult = last ? (last.result as 'correcta' | 'incorrecta') : null;

  let status: ObjectiveStatus = 'sin-empezar';
  let reasonEs = `Aún no lo has practicado. ${objective.howToStart}`;
  if (correctDays >= MASTERY_CORRECT_DAYS && lastResult === 'correcta') {
    status = 'logrado';
    reasonEs = `Has acertado en ${daysLabel(correctDays)} distintos.`;
  } else if (own.length > 0) {
    status = 'en-practica';
    if (correctDays >= MASTERY_CORRECT_DAYS) {
      reasonEs = 'El último intento necesitó un ajuste: con un acierto más vuelve a contar como logrado.';
    } else if (correctDays === 1) {
      reasonEs = 'Has acertado 1 día. Falta acertar otro día distinto para confirmarlo.';
    } else if (performance.length > 0) {
      reasonEs = 'Ya lo estás practicando. Cuenta como logrado cuando aciertes en 2 días distintos.';
    } else {
      reasonEs = 'Lo has trabajado. Cuenta como logrado cuando aciertes en 2 días distintos.';
    }
  }

  return {
    objective,
    status,
    correctDays,
    attempts: performance.length,
    lastResult,
    reasonEs,
    selfAssessment: selfAssessments[objective.id]?.rating ?? null,
  };
}

export interface UnitProgress {
  unit: CourseUnit;
  objectives: ObjectiveProgress[];
  achievedCount: number;
}

export function computeUnitProgress(
  unit: CourseUnit,
  evidence: ObjectiveEvidence[],
  selfAssessments: SelfAssessments = {}
): UnitProgress {
  const objectives = unit.objectives.map((o) => computeObjectiveProgress(o, evidence, selfAssessments));
  return { unit, objectives, achievedCount: objectives.filter((o) => o.status === 'logrado').length };
}

export interface ObjectiveAction {
  target: PracticeTarget;
  label: string;
  /** Clase que se abre cuando el destino es el Aula. */
  lessonId?: LessonId;
}

/** Acción siguiente: repasar si hay tarjetas pendientes del objetivo; si no, su práctica habitual. */
export function getObjectiveAction(objective: CanDoObjective, dueReviewCount: number): ObjectiveAction {
  if (dueReviewCount > 0) {
    return { target: 'repaso', label: dueReviewCount === 1 ? 'Repasar 1 tarjeta' : `Repasar ${dueReviewCount} tarjetas` };
  }
  return objective.practice;
}
