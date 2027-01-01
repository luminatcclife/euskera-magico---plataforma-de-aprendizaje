/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Apoyos adaptativos de «Euskera mágico» para TDAH, TDAH con altas capacidades y sobrecarga cognitiva.
 * La adaptación parte del perfil que elige el alumno y de su registro de ánimo; no mide señales
 * fisiológicas, así que no es «neuroadaptativa» en sentido técnico. La evidencia de cada apoyo
 * está en revision_evidencia.md.
 * - Pistas en el momento de actuar (externalizar la información) y doble codificación
 * - Micro-sprints cortos con retroalimentación inmediata
 * - Menos carga extrínseca y explicaciones opcionales
 * - Autoinstrucciones opcionales y retroalimentación del error centrada en la tarea
 * - Retos conceptuales divididos en pasos cortos para altas capacidades
 */

import { LearningProfileMode, MoodCheckInEntry, SessionMoodId, SpeedMode } from '../types';

export interface LearningProfileConfig {
  id: LearningProfileMode;
  label: string;
  shortLabel: string;
  summary: string;
  focusDefaultsToMinimal: boolean;
}

export const LEARNING_PROFILES: Record<LearningProfileMode, LearningProfileConfig> = {
  estandar: {
    id: 'estandar',
    label: 'Sin ayudas abiertas',
    shortLabel: 'Sin ayudas abiertas',
    summary: 'Las ayudas y el reto final salen cerrados; los abres si quieres.',
    focusDefaultsToMinimal: false,
  },
  tdah_ejecutivo: {
    id: 'tdah_ejecutivo',
    label: 'Paso a paso',
    shortLabel: 'Paso a paso',
    summary: 'La ayuda «Pensarlo paso a paso» sale abierta en los ejercicios que la tienen. Orientado a TDAH.',
    focusDefaultsToMinimal: true,
  },
  tdah_altas_capacidades: {
    id: 'tdah_altas_capacidades',
    label: 'Paso a paso y con retos',
    shortLabel: 'Paso a paso y con retos',
    summary: 'Además, al terminar la práctica sale abierto un reto sobre cómo funciona el euskera. Orientado a TDAH con altas capacidades.',
    focusDefaultsToMinimal: true,
  },
};

/**
 * 1. Tarjetas de Pistas Cognitivas (Point of Performance + Doble Codificación)
 */
export type CognitiveCueCategory = 'ergativo' | 'conectores' | 'vigesimal';

export interface CognitiveCueCard {
  id: string;
  category: CognitiveCueCategory;
  shortTabLabel: string;
  titleEs: string;
  titleEu: string;
  visualFormula: {
    slotLabel: string;
    tokenEu: string;
    roleColor: 'brand' | 'mar' | 'accent';
    /** Pista breve sobre cómo usar este bloque de la frase. */
    slotHint: string;
  }[];
  audioPhrase: string;
  quickInsertEu: string;
  quickInsertLabel: string;
  pointOfPerformanceTip: string;
  whyRuleWorks: string; // Revelación progresiva opcional
}

export const COGNITIVE_CUE_CARDS: CognitiveCueCard[] = [
  {
    id: 'cue-nork',
    category: 'ergativo',
    shortTabLabel: 'NORK (-k)',
    titleEs: 'Brújula visual: quién actúa (-k)',
    titleEu: 'NORK iparrorratza',
    visualFormula: [
      {
        slotLabel: '1. Agente (NORK)',
        tokenEu: 'Miren + ek',
        roleColor: 'brand',
        slotHint: 'Marca con -k / -ek si hay acción sobre algo',
      },
      {
        slotLabel: '2. Objeto (NOR)',
        tokenEu: 'liburua',
        roleColor: 'mar',
        slotHint: 'Sin marca extra (recibe la acción)',
      },
      {
        slotLabel: '3. Verbo + Auxiliar',
        tokenEu: 'irakurri du',
        roleColor: 'accent',
        slotHint: 'Cierra la frase con du (1 objeto) o ditu (varios)',
      },
    ],
    audioPhrase: 'Mirenek liburua irakurri du.',
    quickInsertEu: 'Mirenek liburua irakurri du',
    quickInsertLabel: 'Insertar modelo NORK',
    pointOfPerformanceTip: 'Antes de escribir o hablar, toca mentalmente los 3 bloques en orden: 1 Agente (-k) → 2 Objeto → 3 Verbo.',
    whyRuleWorks: 'En euskera el verbo es el centro gravitacional y el sujeto cambia de traje según el tipo de verbo: si la acción recae sobre un objeto directo (leer un libro, beber agua), el sujeto lleva -k (ergativo) para distinguirse del objeto.',
  },
  {
    id: 'cue-nor',
    category: 'ergativo',
    shortTabLabel: 'NOR (sin -k)',
    titleEs: 'Brújula visual: estado o movimiento (sin -k)',
    titleEu: 'NOR iparrorratza',
    visualFormula: [
      {
        slotLabel: '1. Sujeto (NOR)',
        tokenEu: 'Miren',
        roleColor: 'mar',
        slotHint: 'Limpio, sin -k (nadie actúa sobre un objeto)',
      },
      {
        slotLabel: '2. Lugar (NORA / NON)',
        tokenEu: 'Donostiara',
        roleColor: 'brand',
        slotHint: 'Dirección (-ra) o ubicación (-an)',
      },
      {
        slotLabel: '3. Verbo intransitivo',
        tokenEu: 'joan da',
        roleColor: 'accent',
        slotHint: 'Usa naiz / zara / da / gara (ser, estar, ir, venir)',
      },
    ],
    audioPhrase: 'Miren Donostiara joan da.',
    quickInsertEu: 'Miren Donostiara joan da',
    quickInsertLabel: 'Insertar modelo NOR',
    pointOfPerformanceTip: 'Si puedes preguntar "¿qué cosa?" y NO hay respuesta (ir, venir, estar), deja el sujeto limpio sin -k.',
    whyRuleWorks: 'Los verbos intransitivos describen desplazamiento o estado del propio sujeto. Al no existir objeto directo que pueda confundirse con el sujeto, el euskera mantiene el caso absolutivo (NOR) sin sufijo ergativo.',
  },
  {
    id: 'cue-con-contraste',
    category: 'conectores',
    shortTabLabel: 'eta / baina',
    titleEs: 'Conectores de suma y contraste: eta / baina',
    titleEu: 'Juntagailuak: eta / baina',
    visualFormula: [
      {
        slotLabel: '1. Idea inicial',
        tokenEu: 'Kafea hartu dut',
        roleColor: 'mar',
        slotHint: 'Primera frase completa con su auxiliar al final',
      },
      {
        slotLabel: '2. Puente lógico',
        tokenEu: 'eta / baina',
        roleColor: 'brand',
        slotHint: 'eta = y (suma) · baina = pero (giro o contraste)',
      },
      {
        slotLabel: '3. Idea siguiente',
        tokenEu: 'ez dut ogirik jan',
        roleColor: 'accent',
        slotHint: 'Segunda oración independiente tras la coma',
      },
    ],
    audioPhrase: 'Kafea hartu dut, baina ura edango dut.',
    quickInsertEu: ', baina ',
    quickInsertLabel: 'Insertar ", baina "',
    pointOfPerformanceTip: 'Usa «eta» para sumar dos acciones y «baina» justo tras una coma para cambiar de dirección.',
    whyRuleWorks: 'Tanto «eta» (y) como «baina» (pero) unen dos proposiciones completas sin alterar el orden ni el caso ergativo de cada bloque; cada cláusula conserva su propia regla NOR o NORK.',
  },
  {
    id: 'cue-con-causa',
    category: 'conectores',
    shortTabLabel: 'beraz / -lako',
    titleEs: 'Conectores de consecuencia y causa: beraz / -lako',
    titleEu: 'Kausa eta ondorioa',
    visualFormula: [
      {
        slotLabel: '1. Motivo o premisa',
        tokenEu: 'Euskara maite dut',
        roleColor: 'mar',
        slotHint: 'Expresa la razón o situación de partida',
      },
      {
        slotLabel: '2. Conector lógico',
        tokenEu: 'beraz / -lako',
        roleColor: 'brand',
        slotHint: 'beraz = por lo tanto · -(e)lako = porque (pegado al verbo)',
      },
      {
        slotLabel: '3. Consecuencia',
        tokenEu: 'egunero ikasten dut',
        roleColor: 'accent',
        slotHint: 'Cierra la idea con el verbo principal',
      },
    ],
    audioPhrase: 'Gaur klasea dugu, beraz prest nago.',
    quickInsertEu: ', beraz ',
    quickInsertLabel: 'Insertar ", beraz "',
    pointOfPerformanceTip: 'Si dudas dónde colocar «porque», usa «beraz» (por lo tanto) entre dos frases cortas: reduce la carga mental al hablar.',
    whyRuleWorks: 'Mientras que «-(e)lako» se aglutina al final del verbo auxiliar (duelako, naizelako), «beraz» funciona como conector autónomo y permite hablar en bloques breves sin retener toda la subordinada.',
  },
  {
    id: 'cue-con-adicion',
    category: 'conectores',
    shortTabLabel: 'ere / gero',
    titleEs: 'Conectores de énfasis y secuencia: ere / gero',
    titleEu: 'Ordena eta gehikuntza',
    visualFormula: [
      {
        slotLabel: '1. Elemento focal',
        tokenEu: 'Nik ere',
        roleColor: 'brand',
        slotHint: '«ere» (también) va SIEMPRE detrás de la palabra que refuerza',
      },
      {
        slotLabel: '2. Secuencia temporal',
        tokenEu: 'lehenengo / gero',
        roleColor: 'mar',
        slotHint: 'lehenengo = primero · gero = después / luego',
      },
      {
        slotLabel: '3. Cierre de acción',
        tokenEu: 'etxera noa',
        roleColor: 'accent',
        slotHint: 'Mantiene la calma rítmica de la frase',
      },
    ],
    audioPhrase: 'Lehenengo irakurri dut, gero idatzi dut.',
    quickInsertEu: 'Nik ere ',
    quickInsertLabel: 'Insertar "Nik ere "',
    pointOfPerformanceTip: 'Recuerda la regla del imán: en euskera «ere» (también) se pega detrás de lo que quieres destacar (Nik ere, liburua ere).',
    whyRuleWorks: 'A diferencia del castellano donde «también» puede abrir la frase, en euskera «ere» actúa como foco pospuesto: señala exactamente qué elemento de la oración se suma a lo dicho.',
  },
  {
    id: 'cue-vigesimal',
    category: 'vigesimal',
    shortTabLabel: 'Base 20',
    titleEs: 'Mapa visual base 20',
    titleEu: 'Hogei sistema',
    visualFormula: [
      {
        slotLabel: '1. Bloque de 20',
        tokenEu: 'hogei / berrogei',
        roleColor: 'brand',
        slotHint: '1×20 = hogei · 2×20 = berrogei · 3×20 = hirurogei',
      },
      {
        slotLabel: '2. Puente "y"',
        tokenEu: '+ ta',
        roleColor: 'mar',
        slotHint: 'Une el bloque con el resto',
      },
      {
        slotLabel: '3. Resto (1–19)',
        tokenEu: 'hamabost (15)',
        roleColor: 'accent',
        slotHint: '35 = hogeita hamabost · 57 = berrogeita hamazazpi',
      },
    ],
    audioPhrase: 'Hogeita hamabost.',
    quickInsertEu: 'hogeita hamabost',
    quickInsertLabel: 'Insertar "hogeita hamabost"',
    pointOfPerformanceTip: 'Piensa en monedas de 20: ¿cuántas veintenas completas caben y cuánto sobra?',
    whyRuleWorks: 'El sistema vigesimal es un rasgo arcaico europeo compartido históricamente con lenguas celtas y el francés antiguo (quatre-vingts). Agrupa mentalmente por veintenas en lugar de decenas.',
  },
];

/**
 * 2. Micro-Sprints Atómicos (2–4 minutos, acción física concreta, recompensa inmediata)
 */
export interface MicroSprint {
  id: string;
  order: number;
  durationMinutes: number;
  titleEs: string;
  titleEu: string;
  physicalActionPrompt: string;
  interactiveTaskType: 'listen-identify' | 'self-instruction-build' | 'calibrate-error' | 'high-capacity-spark';
  targetPhraseEu: string;
  targetPronunciation: string;
  targetTranslation: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    calibrationFeedback: string;
  }[];
  /** Mensaje al completar el sprint: describe lo que el alumno ha hecho, no procesos cerebrales. */
  completionMessage: string;
  /** Explicación lingüística opcional de la regla que practica el sprint. */
  whyRuleWorks: string;
}

export const CLASS_MICRO_SPRINTS: MicroSprint[] = [
  {
    id: 'sprint-1',
    order: 1,
    durationMinutes: 2,
    titleEs: 'Sprint 1 · Detección auditiva',
    titleEu: '1. Entzumen azkarra',
    physicalActionPrompt: 'Pulsa el botón de audio, escucha 5 segundos y selecciona quién realiza la acción sobre el libro.',
    interactiveTaskType: 'listen-identify',
    targetPhraseEu: 'Mirenek liburua irakurri du.',
    targetPronunciation: '[mi-ré-nek li-bu-ru-a i-ra-ku-rri du]',
    targetTranslation: 'Miren ha leído el libro.',
    options: [
      {
        id: 'opt-1a',
        label: 'Mirenek (sujeto con marca -ek)',
        isCorrect: true,
        calibrationFeedback: 'Oso ondo. Tu oído ha captado la marca -ek que señala al agente de la acción.',
      },
      {
        id: 'opt-1b',
        label: 'Liburua (terminado en -a)',
        isCorrect: false,
        calibrationFeedback: 'Dato de calibración: «liburua» termina en -a (artículo singular) y recibe la acción; quien la realiza lleva -ek al final.',
      },
    ],
    completionMessage: 'Sprint 1 completado · Has reconocido al agente por su terminación -ek.',
    whyRuleWorks: '«Mirenek» lleva -ek porque es quien realiza la acción sobre algo: «irakurri du» tiene objeto directo («liburua»). Con verbos así, el agente va en caso NORK (-k / -ek) y el objeto en NOR, sin marca.',
  },
  {
    id: 'sprint-2',
    order: 2,
    durationMinutes: 3,
    titleEs: 'Sprint 2 · Autoinstrucción en 3 pasos',
    titleEu: '2. Barne-hizkera',
    physicalActionPrompt: 'Di en voz alta los 3 pasos mentales y elige la forma exacta para "Ander ha bebido agua".',
    interactiveTaskType: 'self-instruction-build',
    targetPhraseEu: 'Ander___ ura edan du.',
    targetPronunciation: '[an-dé-rrek ú-ra e-dán du]',
    targetTranslation: 'Ander ha bebido agua.',
    options: [
      {
        id: 'opt-2a',
        label: 'Anderrek ura edan du.',
        isCorrect: true,
        calibrationFeedback: 'Bikain. Has seguido la secuencia: verbo transitivo (du) → sujeto terminado en consonante → +ek. Al escribirlo, la -r final se duplica: Anderrek.',
      },
      {
        id: 'opt-2b',
        label: 'Ander ura edan du.',
        isCorrect: false,
        calibrationFeedback: 'Dato de calibración: la estructura es casi exacta; solo falta añadir la terminación -ek tras la consonante final de Ander (Anderrek).',
      },
      {
        id: 'opt-2c',
        label: 'Anderk ura edan du.',
        isCorrect: false,
        calibrationFeedback: 'Dato de calibración: -k se usa tras vocal (Anek); cuando un nombre propio acaba en consonante como Ander, intercalamos una -e- de apoyo (-ek) y la -r final se escribe doble: Anderrek.',
      },
    ],
    completionMessage: 'Sprint 2 completado · Has elegido -ek tras consonante, con la -r doble.',
    whyRuleWorks: '«Edan du» tiene objeto («ura»), así que el agente va en NORK. Tras vocal basta -k (Ane → Anek); tras consonante se añade -ek (Miren → Mirenek), y si el nombre acaba en -r, esta se escribe doble (Ander → Anderrek).',
  },
  {
    id: 'sprint-3',
    order: 3,
    durationMinutes: 3,
    titleEs: 'Sprint 3 · Contraste NOR vs NORK',
    titleEu: '3. Kalibrazio bizkorra',
    physicalActionPrompt: 'Comprueba esta frase rápida: "Ane Donostiara joan da" (Ane ha ido a Donostia). ¿Necesita -k?',
    interactiveTaskType: 'calibrate-error',
    targetPhraseEu: 'Ane Donostiara joan da.',
    targetPronunciation: '[á-ne do-nos-ti-á-ra yo-an da]',
    targetTranslation: 'Ane ha ido a Donostia.',
    options: [
      {
        id: 'opt-3a',
        label: 'No lleva -k: "joan da" es intransitivo',
        isCorrect: true,
        calibrationFeedback: 'Primeran. Al no haber objeto directo sobre el que actuar, el sujeto permanece limpio en caso NOR.',
      },
      {
        id: 'opt-3b',
        label: 'Sí, sería "Anek Donostiara joan da"',
        isCorrect: false,
        calibrationFeedback: 'Dato de calibración: aquí "joan da" expresa movimiento propio, no una acción sobre un objeto. Deja a Ane sin -k.',
      },
    ],
    completionMessage: 'Sprint 3 completado · Has visto que «joan da» no pide -k.',
    whyRuleWorks: '«Joan» (ir) no actúa sobre ningún objeto, así que el sujeto va en NOR, sin -k. El auxiliar lo confirma: «joan da» usa «da» (de izan), igual que «etorri da» o «erori da»; los verbos con objeto directo usan «du» (de ukan).',
  },
  {
    id: 'sprint-4',
    order: 4,
    durationMinutes: 4,
    titleEs: 'Sprint 4 · Reto conceptual (Baja fricción)',
    titleEu: '4. Erronka kontzeptuala',
    physicalActionPrompt: 'Elige una hipótesis lingüística y envíala con 1 clic para debatirla con la profesora IA.',
    interactiveTaskType: 'high-capacity-spark',
    targetPhraseEu: 'Hizkuntza ergatiboek agentea markatzen dute.',
    targetPronunciation: '[is-kun-tsá er-ga-ti-bo-ék a-gén-te-a mar-ká-tsen du-te]',
    targetTranslation: 'Las lenguas ergativas marcan al agente.',
    options: [
      {
        id: 'opt-4a',
        label: 'El euskera alinea sujeto intransitivo y objeto directo (NOR)',
        isCorrect: true,
        calibrationFeedback: 'Zoragarri. Esa es la clave tipológica que diferencia al euskera de las lenguas indoeuropeas nominativo-acusativas.',
      },
      {
        id: 'opt-4b',
        label: 'Es igual que el sujeto del español, solo cambia el orden',
        isCorrect: false,
        calibrationFeedback: 'Dato de calibración: en español "él vino" y "él leyó el libro" marcan igual al sujeto; en euskera cambian de caso (Hura vs Hark).',
      },
    ],
    completionMessage: 'Ciclo completado · 4 de 4 micro-sprints.',
    whyRuleWorks: 'El sujeto de verbos como «erori» (caer) y el objeto directo de un verbo transitivo van en el mismo caso, NOR, sin marca: «Harria erori da» / «Mirenek harria mugitu du». Solo el agente del verbo transitivo lleva -k. Por eso se dice que el euskera es una lengua ergativa; el castellano, en cambio, trata igual a los dos sujetos.',
  },
];

/**
 * 3. Entrenamiento Metacognitivo en Autoinstrucciones (Habla privada)
 */
export interface SelfInstructionStep {
  stepNumber: number;
  internalQuestion: string;
  aloudPrompt: string;
  actionCheck: string;
}

export const SELF_INSTRUCTION_STEPS: SelfInstructionStep[] = [
  {
    stepNumber: 1,
    internalQuestion: '1. ¿Qué acción ocurre? (Busco el verbo)',
    aloudPrompt: 'Di: «El verbo es ___. ¿Afecta a un objeto directo?»',
    actionCheck: 'Si lleva objeto (libro, agua, manzana) -> Transitivo (du / dut).',
  },
  {
    stepNumber: 2,
    internalQuestion: '2. ¿Quién actúa? (Ajusto la marca)',
    aloudPrompt: 'Di: «Si es transitivo, marco al sujeto con -k o -ek.»',
    actionCheck: 'Vocal + k (Anek) · Consonante + ek (Mirenek) · Común + ak (gizonak).',
  },
  {
    stepNumber: 3,
    internalQuestion: '3. ¿Suena equilibrado? (Calibración neutra)',
    aloudPrompt: 'Léelo en voz baja una vez antes de enviarlo.',
    actionCheck: 'Si falta una letra, es solo un dato de ajuste; no un fallo.',
  },
];

/**
 * 5. Desafíos para Perfil de Altas Capacidades (Alta Demanda / Baja Fricción)
 */
export interface HighCapacityChallenge {
  id: string;
  domain: 'Lingüística comparada' | 'Etnomatemática' | 'Filosofía y Naturaleza' | 'Mitología Vasca';
  titleEs: string;
  titleEu: string;
  conceptualHook: string;
  microStepInstruction: string;
  starterPromptEu: string;
  starterTranslation: string;
}

export const HIGH_CAPACITY_CHALLENGES: HighCapacityChallenge[] = [
  {
    id: 'hc-1',
    domain: 'Lingüística comparada',
    titleEs: '¿Por qué el euskera agrupa al paciente y al viajero en NOR?',
    titleEu: 'Ergatibitatearen logika sakona',
    conceptualHook: 'A diferencia del español o el inglés, el euskera trata igual al sujeto que experimenta un cambio ("la piedra cayó") que al objeto que recibe una acción ("Miren movió la piedra").',
    microStepInstruction: 'Paso único (2 min): Envía la frase clave a la profesora y pregúntale por otro ejemplo filosófico con el verbo "ikusi" (ver).',
    starterPromptEu: 'Harria erori da, baina Mirenek harria mugitu du.',
    starterTranslation: 'La piedra ha caído, pero Miren ha movido la piedra.',
  },
  {
    id: 'hc-2',
    domain: 'Etnomatemática',
    titleEs: 'Cognición numérica en base 20 (Sistema Vigesimal)',
    titleEu: 'Hogeitar sistema eta pentsamendua',
    conceptualHook: 'Contar en bloques de 20 (berrogeita hamazazpi = 2×20 + 17) refleja estrategias históricas de cálculo mental corporal (dedos de manos y pies).',
    microStepInstruction: 'Paso único (2 min): Desafía a la profesora a proponerte una fecha histórica o cifra astronómica entre 40 y 99 en euskera.',
    starterPromptEu: 'Berrogeita hamazazpi urte: bi aldiz hogei eta hamazazpi.',
    starterTranslation: 'Cincuenta y siete años: dos veces veinte y diecisiete.',
  },
  {
    id: 'hc-3',
    domain: 'Mitología Vasca',
    titleEs: 'Mari, la personificación de la tierra (Ama Lurra)',
    titleEu: 'Mari eta natura bizia',
    conceptualHook: 'En la tradición precristiana vasca, Mari no es una deidad olímpica distante, sino la fuerza reguladora del equilibrio natural en las cuevas de Anboto.',
    microStepInstruction: 'Paso único (2 min): Lee la frase en voz alta y construye una pregunta corta sobre dónde vive Mari usando el caso NON (-an).',
    starterPromptEu: 'Mari Anbotoko kobazuloan bizi da.',
    starterTranslation: 'Mari vive en la cueva de Anboto.',
  },
];

/**
 * Funciones puras y deterministas para control de ruta y reencuadre neutro
 */

export function getNextActiveSprint(
  sprints: MicroSprint[],
  completedSprintIds: string[]
): MicroSprint | null {
  return sprints.find(s => !completedSprintIds.includes(s.id)) || null;
}

export function calculateSprintMomentum(
  totalSprints: number,
  completedSprintIds: string[]
): {
  completedCount: number;
  totalCount: number;
  percent: number;
  stateLabel: string;
} {
  if (totalSprints <= 0) {
    return { completedCount: 0, totalCount: 0, percent: 0, stateLabel: 'Listo para empezar' };
  }
  const completedCount = Math.min(completedSprintIds.length, totalSprints);
  const percent = Math.round((completedCount / totalSprints) * 100);

  let stateLabel = 'Primer impulso disponible';
  if (completedCount > 0 && completedCount < totalSprints) {
    stateLabel = `Ritmo activo (${completedCount}/${totalSprints} micro-sprints)`;
  } else if (completedCount === totalSprints) {
    stateLabel = 'Sesión de micro-sprints consolidada';
  }

  return { completedCount, totalCount: totalSprints, percent, stateLabel };
}

export function reframeErrorNeutrally(
  issueType: 'missing-ergative' | 'unexpected-ergative' | 'double-r-spelling' | 'wrong-vowel-harmony' | 'general',
  word?: string
): {
  headline: string;
  calibrationMessage: string;
} {
  switch (issueType) {
    case 'missing-ergative':
      return {
        headline: 'Dato de calibración: marca ergativa pendiente',
        calibrationMessage: word
          ? `La raíz «${word}» está bien elegida. Como el verbo tiene objeto directo, solo falta añadir la marca de agente (-k o -ek).`
          : 'La estructura general es clara. Como el verbo es transitivo, falta añadir la marca de agente (-k / -ek) al sujeto.',
      };
    case 'unexpected-ergative':
      return {
        headline: 'Dato de calibración: verbo intransitivo (NOR)',
        calibrationMessage: word
          ? `Has recordado el sufijo, pero este verbo indica estado o movimiento. Aquí «${word}» va sin -k.`
          : 'Este verbo no actúa sobre un objeto directo, así que el sujeto se mantiene limpio sin -k.',
      };
    case 'double-r-spelling':
      return {
        headline: 'Dato de calibración: -r doble',
        calibrationMessage: word
          ? `La marca de agente está bien puesta en «${word}». Solo falta un detalle de escritura: la -r final se duplica ante el sufijo (Ander -> Anderrek).`
          : 'La marca de agente está bien puesta. Solo falta un detalle de escritura: la -r final se duplica ante el sufijo (Ander -> Anderrek).',
      };
    case 'wrong-vowel-harmony':
      return {
        headline: 'Dato de calibración: enlace fonético',
        calibrationMessage: word
          ? `Casi exacto: como «${word}» termina en consonante, intercalamos una -e- de enlace (-ek) para facilitar la pronunciación.`
          : 'Casi exacto: recuerda usar -k tras vocal y -ek tras consonante en nombres propios.',
      };
    default:
      return {
        headline: 'Dato de calibración neutra',
        calibrationMessage: 'Buen intento de producción. Ajusta la terminación indicada y prueba de nuevo sin prisa.',
      };
  }
}

export function getCognitiveCueCardsByCategory(
  cards: CognitiveCueCard[],
  category: 'all' | CognitiveCueCategory
): CognitiveCueCard[] {
  if (category === 'all') return cards;
  return cards.filter(c => c.category === category);
}

export function appendCueSnippetToDraft(currentDraft: string, snippet: string): string {
  const trimmedDraft = currentDraft.trimEnd();
  if (!trimmedDraft) {
    return snippet.replace(/^,\s*/, '');
  }
  if (snippet.startsWith(',')) {
    return `${trimmedDraft}${snippet}`;
  }
  return `${trimmedDraft} ${snippet.trimStart()}`;
}

/**
 * 6. Micro-descansos Pomodoro (30 segundos) entre micro-sprints intensivos
 */
export type MicroBreakMode = 'breathing' | 'look_away';

export interface MicroBreakPrompt {
  id: MicroBreakMode;
  tabLabel: string;
  titleEs: string;
  titleEu: string;
  guidance: string;
  durationSeconds: number;
}

export const MICRO_BREAK_DURATION_SECONDS = 30;

export const MICRO_BREAK_PROMPTS: Record<MicroBreakMode, MicroBreakPrompt> = {
  breathing: {
    id: 'breathing',
    tabLabel: 'Respiración guiada',
    titleEs: 'Micro-descanso · Respiración 4-4-4 (30 s)',
    titleEu: 'Arnasketa lasaia',
    guidance: 'Suelta los hombros y sigue el ritmo suave antes del siguiente sprint.',
    durationSeconds: MICRO_BREAK_DURATION_SECONDS,
  },
  look_away: {
    id: 'look_away',
    tabLabel: 'Apartar la mirada',
    titleEs: 'Micro-descanso · Descansa la vista (30 s)',
    titleEu: 'Begirada urrundu',
    guidance: 'Aparta la mirada de la pantalla y enfoca un objeto lejano (una ventana o pared a ~6 metros) mientras parpadeas despacio.',
    durationSeconds: MICRO_BREAK_DURATION_SECONDS,
  },
};

export interface SpeedModeConfig {
  id: SpeedMode;
  label: string;
  cognitiveLoadHint: string;
  durationMultiplier: number;
  breakEveryNSprints: number;
  microBreakSeconds: number;
  summaryLabel: string;
}

export const SPEED_MODE_CONFIGS: Record<SpeedMode, SpeedModeConfig> = {
  relajado: {
    id: 'relajado',
    label: 'Relajado',
    cognitiveLoadHint: 'Ideal si notas saturación mental: sprints más amplios y pausa tras cada sprint.',
    durationMultiplier: 1.5,
    breakEveryNSprints: 1,
    microBreakSeconds: 45,
    summaryLabel: 'Sprints ampliados (1.5×) · Pausa de 45 s tras cada sprint',
  },
  enfocado: {
    id: 'enfocado',
    label: 'Enfocado',
    cognitiveLoadHint: 'Ritmo equilibrado, con una pausa breve cada dos sprints.',
    durationMultiplier: 1.0,
    breakEveryNSprints: 2,
    microBreakSeconds: 30,
    summaryLabel: 'Sprints estándar (1×) · Pausa de 30 s cada 2 sprints',
  },
  intensivo: {
    id: 'intensivo',
    label: 'Intensivo',
    cognitiveLoadHint: 'Para días de alta energía: sprints más cortos y pausas breves cada 3 sprints.',
    durationMultiplier: 0.75,
    breakEveryNSprints: 3,
    microBreakSeconds: 20,
    summaryLabel: 'Sprints ágiles (0.75×) · Pausa de 20 s cada 3 sprints',
  },
};

export function getAdjustedSprintSeconds(sprint: MicroSprint, speedMode: SpeedMode): number {
  const multiplier = SPEED_MODE_CONFIGS[speedMode].durationMultiplier;
  return Math.max(30, Math.round(sprint.durationMinutes * 60 * multiplier));
}

export function getAdjustedMicroBreakSeconds(speedMode: SpeedMode): number {
  return SPEED_MODE_CONFIGS[speedMode].microBreakSeconds;
}

export function shouldTriggerMicroBreak(
  completedCount: number,
  totalCount: number,
  speedMode?: SpeedMode
): boolean {
  if (completedCount <= 0 || completedCount >= totalCount) return false;
  const breakEvery = speedMode ? SPEED_MODE_CONFIGS[speedMode].breakEveryNSprints : 1;
  return breakEvery > 0 && completedCount % breakEvery === 0;
}

export function getBreathingPhaseLabel(
  remainingSeconds: number,
  mode: MicroBreakMode,
  totalDurationSeconds: number = MICRO_BREAK_DURATION_SECONDS
): {
  phaseLabel: string;
  cycleProgressPercent: number;
} {
  const safeTotal = Math.max(1, totalDurationSeconds);
  const clamped = Math.max(0, Math.min(safeTotal, remainingSeconds));
  const elapsed = safeTotal - clamped;
  const cycleProgressPercent = Math.round((elapsed / safeTotal) * 100);

  if (clamped === 0) {
    return {
      phaseLabel: 'Micro-descanso completado · Mente despejada',
      cycleProgressPercent: 100,
    };
  }

  if (mode === 'look_away') {
    if (elapsed < 10) {
      return { phaseLabel: 'Mira un punto lejano sin pantallas', cycleProgressPercent };
    }
    if (elapsed < 20) {
      return { phaseLabel: 'Relaja la mandíbula y parpadea lento', cycleProgressPercent };
    }
    return { phaseLabel: 'Últimos segundos · Vuelve sin prisa', cycleProgressPercent };
  }

  // Ciclo de respiración 4s inhalar · 4s sostener · 4s exhalar (12s por ciclo)
  const stepInCycle = elapsed % 12;
  if (stepInCycle < 4) {
    return { phaseLabel: 'Inhala lento por la nariz (4 s)', cycleProgressPercent };
  }
  if (stepInCycle < 8) {
    return { phaseLabel: 'Sostén suave el aire (4 s)', cycleProgressPercent };
  }
  return { phaseLabel: 'Exhala despacio por la boca (4 s)', cycleProgressPercent };
}

/**
 * 7. Resumen de pausa consciente (congela cronómetros conservando el hilo de progreso)
 */
export function formatShortTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export interface PauseResumeSummary {
  activeSprintTitle: string;
  progressLabel: string;
  percent: number;
  formattedSprintTimer: string;
  formattedClassTimer: string;
  resumeHint: string;
}

export function getPauseResumeSummary(
  sprints: MicroSprint[],
  completedSprintIds: string[],
  remainingSprintSeconds: number,
  remainingClassSeconds: number
): PauseResumeSummary {
  const activeSprint = getNextActiveSprint(sprints, completedSprintIds);
  const momentum = calculateSprintMomentum(sprints.length, completedSprintIds);

  const safeClass = Math.max(0, Math.floor(remainingClassSeconds));
  const classMins = Math.floor(safeClass / 60);
  const classSecs = safeClass % 60;
  const formattedClassTimer = `${classMins.toString().padStart(2, '0')}:${classSecs.toString().padStart(2, '0')}`;

  return {
    activeSprintTitle: activeSprint
      ? activeSprint.titleEs
      : 'Ciclo de micro-sprints completado',
    progressLabel: `${momentum.completedCount}/${momentum.totalCount} micro-sprints`,
    percent: momentum.percent,
    formattedSprintTimer: activeSprint ? formatShortTimer(remainingSprintSeconds) : '0:00',
    formattedClassTimer,
    resumeHint: activeSprint
      ? `Al volver continuarás justo en «${activeSprint.titleEs}» con ${formatShortTimer(remainingSprintSeconds)} restantes.`
      : 'Al volver podrás seguir conversando con la profesora IA o repasar tus apuntes.',
  };
}

/**
 * 8. Panel de Discurso Interno (Habla privada en voz alta al inicio de cada sprint)
 */
export interface InternalSpeechStep {
  id: string;
  stepOrder: number;
  mentalCueLabel: string;
  privateSpeechPhrase: string;
  executivePurpose: string;
}

export interface SprintInternalSpeechProtocol {
  sprintId: string;
  introPrompt: string;
  steps: InternalSpeechStep[];
}

export const SPRINT_INTERNAL_SPEECH_PROTOCOLS: Record<string, SprintInternalSpeechProtocol> = {
  'sprint-1': {
    sprintId: 'sprint-1',
    introPrompt: 'Antes de escuchar o responder, lee en voz alta estas 3 frases para enfocar tu oído:',
    steps: [
      {
        id: 's1-step-1',
        stepOrder: 1,
        mentalCueLabel: 'Paso 1 · Frenar el impulso',
        privateSpeechPhrase: '«Primero escucho la frase completa sin tocar ninguna respuesta.»',
        executivePurpose: 'Evita responder por intuición rápida antes de procesar el audio.',
      },
      {
        id: 's1-step-2',
        stepOrder: 2,
        mentalCueLabel: 'Paso 2 · Cazar la marca sonora',
        privateSpeechPhrase: '«Busco el sonido -k o -ek al final del nombre.»',
        executivePurpose: 'Ancla la atención auditiva en una única señal concreta.',
      },
      {
        id: 's1-step-3',
        stepOrder: 3,
        mentalCueLabel: 'Paso 3 · Conectar con la acción',
        privateSpeechPhrase: '«Quien lleva -ek es quien realiza la acción sobre el libro.»',
        executivePurpose: 'Asocia la marca morfológica con el agente físico.',
      },
    ],
  },
  'sprint-2': {
    sprintId: 'sprint-2',
    introPrompt: 'Secuencia en voz alta tu diálogo interno antes de construir la frase:',
    steps: [
      {
        id: 's2-step-1',
        stepOrder: 1,
        mentalCueLabel: 'Paso 1 · Revisar el verbo',
        privateSpeechPhrase: '«Miro el final: "edan du" indica que alguien bebe algo.»',
        executivePurpose: 'Identifica primero si la oración es transitiva.',
      },
      {
        id: 's2-step-2',
        stepOrder: 2,
        mentalCueLabel: 'Paso 2 · Observar cómo acaba el nombre',
        privateSpeechPhrase: '«Ander realiza la acción y su nombre termina en consonante.»',
        executivePurpose: 'Comprueba la letra final antes de elegir el sufijo.',
      },
      {
        id: 's2-step-3',
        stepOrder: 3,
        mentalCueLabel: 'Paso 3 · Aplicar el enlace -ek',
        privateSpeechPhrase: '«Tras consonante añado -ek, y la -r final se escribe doble: Anderrek.»',
        executivePurpose: 'Aplica la regla de la terminación en un solo paso.',
      },
    ],
  },
  'sprint-3': {
    sprintId: 'sprint-3',
    introPrompt: 'Usa estas 3 frases en voz alta para no aplicar el ergativo donde no toca:',
    steps: [
      {
        id: 's3-step-1',
        stepOrder: 1,
        mentalCueLabel: 'Paso 1 · Preguntar por el objeto',
        privateSpeechPhrase: '«Me pregunto: en "joan da", ¿hay algún objeto que reciba la acción?»',
        executivePurpose: 'Evita poner -k por costumbre donde no hace falta.',
      },
      {
        id: 's3-step-2',
        stepOrder: 2,
        mentalCueLabel: 'Paso 2 · Clasificar el desplazamiento',
        privateSpeechPhrase: '«Ir a Donostia expresa movimiento propio, no actúa sobre nada.»',
        executivePurpose: 'Distingue verbos intransitivos (NOR) de transitivos (NORK).',
      },
      {
        id: 's3-step-3',
        stepOrder: 3,
        mentalCueLabel: 'Paso 3 · Dejar el sujeto limpio',
        privateSpeechPhrase: '«Entonces dejo a Ane limpia en NOR, sin añadir -k.»',
        executivePurpose: 'Confirma la decisión antes de marcar la opción.',
      },
    ],
  },
  'sprint-4': {
    sprintId: 'sprint-4',
    introPrompt: 'Ordena en voz alta tu hipótesis lingüística antes de pasar al debate:',
    steps: [
      {
        id: 's4-step-1',
        stepOrder: 1,
        mentalCueLabel: 'Paso 1 · Comparar papeles',
        privateSpeechPhrase: '«Comparo cómo trata el euskera al que camina y al que recibe la acción.»',
        executivePurpose: 'Sitúa el foco en la arquitectura tipológica de la lengua.',
      },
      {
        id: 's4-step-2',
        stepOrder: 2,
        mentalCueLabel: 'Paso 2 · Aislar al agente',
        privateSpeechPhrase: '«Solo marco al agente con -k cuando transforma o actúa sobre un objeto.»',
        executivePurpose: 'Sintetiza la lógica ergativa en una regla breve.',
      },
      {
        id: 's4-step-3',
        stepOrder: 3,
        mentalCueLabel: 'Paso 3 · Validar antes de debatir',
        privateSpeechPhrase: '«Elijo la explicación exacta y luego la comento en un clic.»',
        executivePurpose: 'Divide el reto conceptual en una secuencia manejable.',
      },
    ],
  },
};

export function getInternalSpeechProtocol(sprintId: string): SprintInternalSpeechProtocol {
  return (
    SPRINT_INTERNAL_SPEECH_PROTOCOLS[sprintId] || {
      sprintId,
      introPrompt: 'Lee en voz alta cada paso mental antes de iniciar este sprint:',
      steps: SELF_INSTRUCTION_STEPS.map((s) => ({
        id: `${sprintId}-step-${s.stepNumber}`,
        stepOrder: s.stepNumber,
        mentalCueLabel: s.internalQuestion,
        privateSpeechPhrase: s.aloudPrompt,
        executivePurpose: s.actionCheck,
      })),
    }
  );
}

export function areAllSpeechStepsRead(
  protocol: SprintInternalSpeechProtocol,
  readStepIds: string[]
): boolean {
  if (protocol.steps.length === 0) return true;
  return protocol.steps.every((step) => readStepIds.includes(step.id));
}

/**
 * 9. Insignias por micro-sprints consecutivos: retroalimentación inmediata y sin penalización.
 * La preferencia por recompensas inmediatas en el TDAH apoya darlas al momento, pero su efecto
 * en el aprendizaje es pequeño (ver revision_evidencia.md).
 */
export type BadgeIconKey = 'spark' | 'flame' | 'compass' | 'award';
export type BadgeAccentColor = 'ochre' | 'mar' | 'brand' | 'accent';

export interface SprintStreakBadge {
  id: string;
  requiredStreak: number;
  titleEu: string;
  titleEs: string;
  rewardCue: string;
  iconKey: BadgeIconKey;
  accentColor: BadgeAccentColor;
}

export interface EvaluatedStreakBadge extends SprintStreakBadge {
  unlocked: boolean;
}

export const SPRINT_STREAK_BADGES: SprintStreakBadge[] = [
  {
    id: 'badge-1-txinparta',
    requiredStreak: 1,
    titleEu: 'Txinparta',
    titleEs: '1 sprint seguido',
    rewardCue: 'Primer impulso activado sin fricción.',
    iconKey: 'spark',
    accentColor: 'ochre',
  },
  {
    id: 'badge-2-erritmo',
    requiredStreak: 2,
    titleEu: 'Erritmoa',
    titleEs: '2 sprints seguidos',
    rewardCue: 'Has encadenado dos sprints sin parar.',
    iconKey: 'flame',
    accentColor: 'mar',
  },
  {
    id: 'badge-3-iparrorratz',
    requiredStreak: 3,
    titleEu: 'Iparrorratza',
    titleEs: '3 sprints seguidos',
    rewardCue: 'Brújula NOR / NORK calibrada.',
    iconKey: 'compass',
    accentColor: 'brand',
  },
  {
    id: 'badge-4-haritz',
    requiredStreak: 4,
    titleEu: 'Haritz Koroa',
    titleEs: '4 sprints seguidos',
    rewardCue: 'Has completado los cuatro sprints de la sesión.',
    iconKey: 'award',
    accentColor: 'accent',
  },
];

export function calculateConsecutiveSprintStreak(
  sprints: MicroSprint[],
  completedSprintIds: string[]
): number {
  let maxConsecutive = 0;
  let currentRun = 0;
  for (const sprint of sprints) {
    if (completedSprintIds.includes(sprint.id)) {
      currentRun += 1;
      if (currentRun > maxConsecutive) {
        maxConsecutive = currentRun;
      }
    } else {
      currentRun = 0;
    }
  }
  return maxConsecutive;
}

export function evaluateSprintStreakBadges(
  sprints: MicroSprint[],
  completedSprintIds: string[]
): {
  consecutiveStreak: number;
  badges: EvaluatedStreakBadge[];
  unlockedCount: number;
  latestUnlocked: EvaluatedStreakBadge | null;
  nextTarget: EvaluatedStreakBadge | null;
} {
  const consecutiveStreak = calculateConsecutiveSprintStreak(sprints, completedSprintIds);
  const badges: EvaluatedStreakBadge[] = SPRINT_STREAK_BADGES.map((badge) => ({
    ...badge,
    unlocked: consecutiveStreak >= badge.requiredStreak,
  }));

  const unlockedBadges = badges.filter((b) => b.unlocked);
  const lockedBadges = badges.filter((b) => !b.unlocked);

  return {
    consecutiveStreak,
    badges,
    unlockedCount: unlockedBadges.length,
    latestUnlocked: unlockedBadges.length > 0 ? unlockedBadges[unlockedBadges.length - 1] : null,
    nextTarget: lockedBadges.length > 0 ? lockedBadges[0] : null,
  };
}

export function getNewlyUnlockedBadge(
  prevCompletedIds: string[],
  nextCompletedIds: string[],
  sprints: MicroSprint[]
): SprintStreakBadge | null {
  const prevStreak = calculateConsecutiveSprintStreak(sprints, prevCompletedIds);
  const nextStreak = calculateConsecutiveSprintStreak(sprints, nextCompletedIds);
  if (nextStreak <= prevStreak) return null;

  const newlyEarned = SPRINT_STREAK_BADGES.filter(
    (badge) => badge.requiredStreak > prevStreak && badge.requiredStreak <= nextStreak
  );
  return newlyEarned.length > 0 ? newlyEarned[newlyEarned.length - 1] : null;
}

/**
 * 10. Registro de Ánimo al finalizar la clase y Calibración Cognitiva Futura
 */
export type MoodIconKey = 'sun' | 'compass' | 'flame' | 'battery-low' | 'cloud-rain';

export interface SessionMoodConfig {
  id: SessionMoodId;
  labelEs: string;
  labelEu: string;
  description: string;
  iconKey: MoodIconKey;
  accentTone: 'accent' | 'mar' | 'brand' | 'ochre' | 'muted';
  recommendedSpeedMode: SpeedMode;
  cognitiveLoadLabel: string;
  futureAdjustmentSummary: string;
  aiTutorDirective: string;
}

export const SESSION_MOOD_OPTIONS: SessionMoodConfig[] = [
  {
    id: 'despejado',
    labelEs: 'Con la cabeza despejada',
    labelEu: 'Argi eta lasai',
    description: 'La sesión fluyó con claridad y ligereza.',
    iconKey: 'sun',
    accentTone: 'accent',
    recommendedSpeedMode: 'enfocado',
    cognitiveLoadLabel: 'Carga óptima · Flujo fluido',
    futureAdjustmentSummary:
      'Mantiene el ritmo Enfocado (1×) con pausas cada 2 sprints y ejemplos breves en Batua.',
    aiTutorDirective:
      'El estudiante cerró la sesión anterior despejado; mantén micro-pasos ágiles de 2 a 3 minutos y consolida con ejemplos prácticos breves.',
  },
  {
    id: 'enfocado',
    labelEs: 'Bien, con calma',
    labelEu: 'Orekatua',
    description: 'Atención sostenida y esfuerzo asumible.',
    iconKey: 'compass',
    accentTone: 'mar',
    recommendedSpeedMode: 'enfocado',
    cognitiveLoadLabel: 'Carga equilibrada · Atención estable',
    futureAdjustmentSummary:
      'Conserva el modo Enfocado (1×) y pausas de 30 s cada 2 micro-sprints.',
    aiTutorDirective:
      'El estudiante mantuvo una atención estable; conserva la secuencia paso a paso y el refuerzo positivo tras cada respuesta.',
  },
  {
    id: 'curioso',
    labelEs: 'Con ganas de más',
    labelEu: 'Jakin-minez',
    description: 'Con energía mental para retos más profundos.',
    iconKey: 'flame',
    accentTone: 'brand',
    recommendedSpeedMode: 'intensivo',
    cognitiveLoadLabel: 'Alta motivación · Baja fricción',
    futureAdjustmentSummary:
      'Activa modo Intensivo (0.75×) y propone conexiones tipológicas o culturales breves.',
    aiTutorDirective:
      'El estudiante terminó muy estimulado; ofrece conexiones conceptuales ricas (tipología ergativa o base 20) fragmentadas en un único micro-paso.',
  },
  {
    id: 'cansado',
    labelEs: 'Con cansancio',
    labelEu: 'Nekatuta',
    description: 'Costó sostener el hilo en el tramo final.',
    iconKey: 'battery-low',
    accentTone: 'ochre',
    recommendedSpeedMode: 'relajado',
    cognitiveLoadLabel: 'Carga elevada · Ritmo suave',
    futureAdjustmentSummary:
      'Ajusta la próxima clase a modo Relajado (1.5× de margen) con pausa de 45 s tras cada sprint.',
    aiTutorDirective:
      'El estudiante terminó fatigado la sesión anterior; reduce las explicaciones a una sola línea, refuerza lo conocido y evita reglas nuevas densas.',
  },
  {
    id: 'saturado',
    labelEs: 'Con la cabeza llena',
    labelEu: 'Gainezka',
    description: 'Demasiada carga mental o mucha dificultad para mantener la atención.',
    iconKey: 'cloud-rain',
    accentTone: 'muted',
    recommendedSpeedMode: 'relajado',
    cognitiveLoadLabel: 'Modo recuperación · Carga mínima',
    futureAdjustmentSummary:
      'Activa modo Relajado de recuperación (1.5× · 45 s tras cada sprint) y simplifica la IA a 1 micro-paso.',
    aiTutorDirective:
      'El estudiante reportó saturación en la clase anterior; usa tono muy calmado, da una única micro-instrucción atómica por turno y cero presión.',
  },
];

export function getMoodConfig(moodId: SessionMoodId): SessionMoodConfig {
  return (
    SESSION_MOOD_OPTIONS.find((m) => m.id === moodId) ||
    SESSION_MOOD_OPTIONS[1]
  );
}

export interface CognitiveCalibrationResult {
  moodConfig: SessionMoodConfig;
  recommendedSpeedMode: SpeedMode;
  cognitiveLoadLabel: string;
  adjustmentSummary: string;
  aiTutorDirective: string;
}

export function computeCognitiveCalibrationFromMood(
  moodId: SessionMoodId,
  completedSprintsCount: number
): CognitiveCalibrationResult {
  const moodConfig = getMoodConfig(moodId);

  // Si hubo fatiga o saturación, priorizamos siempre proteger la función ejecutiva con modo Relajado
  if (moodId === 'saturado' || moodId === 'cansado') {
    return {
      moodConfig,
      recommendedSpeedMode: 'relajado',
      cognitiveLoadLabel: moodConfig.cognitiveLoadLabel,
      adjustmentSummary: moodConfig.futureAdjustmentSummary,
      aiTutorDirective: moodConfig.aiTutorDirective,
    };
  }

  // Si se sintió despejado y completó todo el ciclo, puede acelerar suavemente a Intensivo;
  // si no, respeta el modo recomendado de su estado emocional.
  const recommendedSpeedMode: SpeedMode =
    moodId === 'despejado' && completedSprintsCount >= CLASS_MICRO_SPRINTS.length
      ? 'intensivo'
      : moodConfig.recommendedSpeedMode;

  const adjustmentSummary =
    moodId === 'despejado' && recommendedSpeedMode === 'intensivo'
      ? 'Al completar todos los sprints despejado, la IA propone modo Intensivo (0.75×) para mantener el reto sin aburrimiento.'
      : moodConfig.futureAdjustmentSummary;

  return {
    moodConfig,
    recommendedSpeedMode,
    cognitiveLoadLabel: moodConfig.cognitiveLoadLabel,
    adjustmentSummary,
    aiTutorDirective: moodConfig.aiTutorDirective,
  };
}

export function buildMoodCheckInEntry(params: {
  moodId: SessionMoodId;
  lessonTopic: string;
  completedSprintsCount: number;
  note?: string;
  recordedAt?: string;
}): MoodCheckInEntry {
  const calibration = computeCognitiveCalibrationFromMood(
    params.moodId,
    params.completedSprintsCount
  );
  const trimmedNote = params.note?.trim();
  const timestamp = params.recordedAt || new Date().toISOString();

  return {
    id: `mood-${timestamp}-${params.moodId}`,
    moodId: params.moodId,
    lessonTopic: params.lessonTopic,
    completedSprintsCount: params.completedSprintsCount,
    recordedAt: timestamp,
    note: trimmedNote ? trimmedNote : undefined,
    recommendedSpeedMode: calibration.recommendedSpeedMode,
  };
}

export function getMoodCalibrationForTutor(
  latestMood?: MoodCheckInEntry | null
): string | null {
  if (!latestMood) return null;
  const calibration = computeCognitiveCalibrationFromMood(
    latestMood.moodId,
    latestMood.completedSprintsCount
  );
  return calibration.aiTutorDirective;
}




