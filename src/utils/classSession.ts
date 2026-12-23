/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Sesión del aula interactiva (ver analisis_psicopedagogico.md, sección 4).
 *
 * - Seis fases con una sola actividad central cada vez: inicio, texto modelo, regla, tarea,
 *   correcciones y cierre. Las duraciones son orientativas; no hay cuenta atrás.
 * - En la práctica controlada la corrección es inmediata y primero pide reformular: una pista,
 *   después otra más concreta y, al final, la solución.
 * - En la tarea comunicativa la corrección es ligera: un ajuste por mensaje como máximo, dentro de la
 *   respuesta de la profesora y solo con una regla que lo respalde. Todos se recogen para la fase de
 *   correcciones, donde el alumno reformula su propia frase.
 *
 * El contenido es el de la unidad 1 (quién hace la acción: NORK con -k y NOR sin -k). Todas las
 * frases en euskera se comprueban con el analizador en classSession.test.ts.
 */

import { ChatMessage, MessageAdjustment } from '../types';
import { analyzeSentence, ErgativeIssue, SentenceAnalysis } from './euskeraGrammar';
import { etiquetaRespaldo, paraAlumno, regla } from './gramatikaRepository';
import { puedeMarcarErrorPorNivel2 } from './ruleBacking';
import { reframeErrorNeutrally } from './neuroAdaptive';
import { isValidDateKey, toDateKey } from './spacedReview';

export const CLASS_SESSION_STORAGE_KEY = 'euskera_class_session';

/* ------------------------------------------------------------------ */
/* Fases                                                               */
/* ------------------------------------------------------------------ */

export type ClassPhaseId = 'inicio' | 'input' | 'forma' | 'tarea' | 'retro' | 'cierre';

export interface ClassPhase {
  id: ClassPhaseId;
  nameEs: string;
  nameEu: string;
  /** Duración orientativa; no se cronometra. */
  minutesLabel: string;
  purposeEs: string;
}

export const CLASS_PHASES: ClassPhase[] = [
  {
    id: 'inicio',
    nameEs: 'Inicio',
    nameEu: 'Hasiera',
    minutesLabel: '3 min',
    purposeEs: 'Qué vas a conseguir hoy y qué recuerdas de la clase anterior.',
  },
  {
    id: 'input',
    nameEs: 'Texto',
    nameEu: 'Testua',
    minutesLabel: '8–10 min',
    purposeEs: 'Lee y escucha un texto corto, y comprueba que lo entiendes.',
  },
  {
    id: 'forma',
    nameEs: 'La regla',
    nameEu: 'Araua',
    minutesLabel: '8–10 min',
    purposeEs: 'Descubre cuándo aparece -k y practícalo con corrección.',
  },
  {
    id: 'tarea',
    nameEs: 'Tarea',
    nameEu: 'Ataza',
    minutesLabel: '12–15 min',
    purposeEs: 'Cuéntale a la profesora qué has hecho hoy.',
  },
  {
    id: 'retro',
    nameEs: 'Correcciones',
    nameEu: 'Zuzenketak',
    minutesLabel: '5 min',
    purposeEs: 'Revisa lo esencial de la tarea y reformula tus frases.',
  },
  {
    id: 'cierre',
    nameEs: 'Cierre',
    nameEu: 'Amaiera',
    minutesLabel: '3–5 min',
    purposeEs: 'Valora tu avance, guarda vocabulario y mira qué toca después.',
  },
];

export const CLASS_PHASE_IDS: ClassPhaseId[] = CLASS_PHASES.map((p) => p.id);

export const CLASS_SESSION_INFO = {
  unitLabel: 'Unidad 1 · A1',
  titleEu: 'Gaur zer egin dut?',
  titleEs: 'Contar qué has hecho hoy',
};

export function getPhase(id: ClassPhaseId): ClassPhase {
  return CLASS_PHASES.find((p) => p.id === id) ?? CLASS_PHASES[0];
}

export function getAdjacentPhaseId(id: ClassPhaseId, step: 1 | -1): ClassPhaseId | null {
  const index = CLASS_PHASE_IDS.indexOf(id) + step;
  return index >= 0 && index < CLASS_PHASE_IDS.length ? CLASS_PHASE_IDS[index] : null;
}

/* ------------------------------------------------------------------ */
/* Preguntas de opción                                                 */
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

/** Recuperación al empezar: solo si ya ha habido una clase antes. Cuentan como evidencia. */
export const RETRIEVAL_QUESTIONS: ChoiceItem[] = [
  {
    id: 'rec-anek',
    promptEs: '¿Qué frase dice bien «Ane ha bebido agua»?',
    options: [
      { id: 'a', label: 'Ane ura edan du.', isCorrect: false },
      { id: 'b', label: 'Anek ura edan du.', isCorrect: true },
    ],
    hintEs: 'Ane actúa sobre el agua. ¿Cómo marca el euskera a quien actúa?',
    explanationEs: '«Edan du» actúa sobre «ura» (el agua): Ane lleva -k. Anek ura edan du.',
  },
  {
    id: 'rec-ander-etorri',
    promptEs: '¿Qué frase dice bien «Ander ha venido»?',
    options: [
      { id: 'a', label: 'Anderrek etorri da.', isCorrect: false },
      { id: 'b', label: 'Ander etorri da.', isCorrect: true },
    ],
    hintEs: '¿Actúa Ander sobre algo al venir?',
    explanationEs: '«Etorri da» no actúa sobre nada: Ander va sin -k. Ander etorri da.',
  },
  {
    id: 'rec-anderrek',
    promptEs: 'Ander termina en -r. ¿Cómo se escribe cuando actúa sobre algo?',
    options: [
      { id: 'a', label: 'Anderek', isCorrect: false },
      { id: 'b', label: 'Anderrek', isCorrect: true },
      { id: 'c', label: 'Anderk', isCorrect: false },
    ],
    hintEs: 'Tras consonante se añade -ek… y la -r final cambia al escribirla.',
    explanationEs: 'Tras consonante, -ek; y la -r final se escribe doble: Anderrek.',
  },
];

/* ------------------------------------------------------------------ */
/* Texto modelo (input)                                                */
/* ------------------------------------------------------------------ */

export interface GlossedWord {
  eu: string;
  es: string;
}

export interface ModelSentence {
  id: string;
  eu: string;
  es: string;
  words: GlossedWord[];
}

export const MODEL_TEXT: { titleEu: string; titleEs: string; introEs: string; sentences: ModelSentence[] } = {
  titleEu: 'Gaur',
  titleEs: 'Hoy',
  introEs: 'Miren cuenta qué ha hecho hoy. Escúchalo y léelo. Toca una palabra para ver qué significa.',
  sentences: [
    {
      id: 't1',
      eu: 'Kaixo! Ni Miren naiz.',
      es: '¡Hola! Soy Miren.',
      words: [
        { eu: 'Kaixo!', es: '¡hola!' },
        { eu: 'Ni', es: 'yo' },
        { eu: 'Miren', es: 'Miren (nombre)' },
        { eu: 'naiz.', es: 'soy' },
      ],
    },
    {
      id: 't2',
      eu: 'Gaur goizean, kafea edan dut.',
      es: 'Esta mañana he bebido café.',
      words: [
        { eu: 'Gaur', es: 'hoy' },
        { eu: 'goizean,', es: 'por la mañana' },
        { eu: 'kafea', es: 'el café' },
        { eu: 'edan', es: 'beber (bebido)' },
        { eu: 'dut.', es: 'he (yo he…)' },
      ],
    },
    {
      id: 't3',
      eu: 'Anderrek ogia jan du.',
      es: 'Ander ha comido pan.',
      words: [
        { eu: 'Anderrek', es: 'Ander' },
        { eu: 'ogia', es: 'el pan' },
        { eu: 'jan', es: 'comer (comido)' },
        { eu: 'du.', es: 'ha (él o ella ha…)' },
      ],
    },
    {
      id: 't4',
      eu: 'Gero, Ane Donostiara joan da.',
      es: 'Luego, Ane ha ido a Donostia.',
      words: [
        { eu: 'Gero,', es: 'luego, después' },
        { eu: 'Ane', es: 'Ane (nombre)' },
        { eu: 'Donostiara', es: 'a Donostia' },
        { eu: 'joan', es: 'ir (ido)' },
        { eu: 'da.', es: 'ha (él o ella ha…)' },
      ],
    },
    {
      id: 't5',
      eu: 'Han, Anek liburu bat erosi du.',
      es: 'Allí, Ane ha comprado un libro.',
      words: [
        { eu: 'Han,', es: 'allí' },
        { eu: 'Anek', es: 'Ane' },
        { eu: 'liburu', es: 'libro' },
        { eu: 'bat', es: 'un, una' },
        { eu: 'erosi', es: 'comprar (comprado)' },
        { eu: 'du.', es: 'ha (él o ella ha…)' },
      ],
    },
    {
      id: 't6',
      eu: 'Gauean, nik liburua irakurri dut.',
      es: 'Por la noche, yo he leído el libro.',
      words: [
        { eu: 'Gauean,', es: 'por la noche' },
        { eu: 'nik', es: 'yo' },
        { eu: 'liburua', es: 'el libro' },
        { eu: 'irakurri', es: 'leer (leído)' },
        { eu: 'dut.', es: 'he (yo he…)' },
      ],
    },
  ],
};

export const COMPREHENSION_QUESTIONS: ChoiceItem[] = [
  {
    id: 'comp-kafea',
    promptEs: '¿Qué ha bebido Miren esta mañana?',
    options: [
      { id: 'a', label: 'Agua', isCorrect: false },
      { id: 'b', label: 'Café', isCorrect: true },
      { id: 'c', label: 'Leche', isCorrect: false },
    ],
    hintEs: 'Vuelve a la frase que empieza por «Gaur goizean».',
    explanationEs: '«Kafea edan dut»: he bebido café.',
  },
  {
    id: 'comp-donostia',
    promptEs: '¿Adónde ha ido Ane?',
    options: [
      { id: 'a', label: 'A Bilbao', isCorrect: false },
      { id: 'b', label: 'A casa', isCorrect: false },
      { id: 'c', label: 'A Donostia', isCorrect: true },
    ],
    hintEs: 'Busca la frase con «joan da» (ha ido).',
    explanationEs: '«Ane Donostiara joan da»: Ane ha ido a Donostia.',
  },
  {
    id: 'comp-erosi',
    promptEs: '¿Quién ha comprado un libro?',
    options: [
      { id: 'a', label: 'Ander', isCorrect: false },
      { id: 'b', label: 'Ane', isCorrect: true },
      { id: 'c', label: 'Miren', isCorrect: false },
    ],
    hintEs: 'Busca «erosi du» (ha comprado).',
    explanationEs: '«Anek liburu bat erosi du»: Ane ha comprado un libro.',
  },
  {
    id: 'comp-gauean',
    promptEs: '¿Qué ha hecho Miren por la noche?',
    options: [
      { id: 'a', label: 'Ha leído el libro', isCorrect: true },
      { id: 'b', label: 'Ha comprado un libro', isCorrect: false },
      { id: 'c', label: 'Ha ido a Donostia', isCorrect: false },
    ],
    hintEs: 'Busca «gauean» (por la noche). Miren cuenta su día: «nik» es ella.',
    explanationEs: '«Gauean, nik liburua irakurri dut»: por la noche, yo (Miren) he leído el libro.',
  },
];

/* ------------------------------------------------------------------ */
/* Atención a la forma                                                 */
/* ------------------------------------------------------------------ */

/** Descubrimiento guiado: parejas del texto con y sin -k. No cuenta como evidencia. */
export const DISCOVERY_ITEM: ChoiceItem & { pairs: { withoutK: string; withK: string }[]; noticeEs: string } = {
  id: 'descubrir',
  promptEs: 'Compara estas parejas del texto. ¿Cuándo aparece -k al final de quien hace la acción?',
  pairs: [
    { withoutK: 'Ni Miren naiz.', withK: 'Nik liburua irakurri dut.' },
    { withoutK: 'Ane Donostiara joan da.', withK: 'Anek liburu bat erosi du.' },
  ],
  options: [
    { id: 'a', label: 'Cuando la frase habla del pasado', isCorrect: false },
    { id: 'b', label: 'Cuando actúa sobre algo: un libro, el pan, el café', isCorrect: true },
    { id: 'c', label: 'Cuando el nombre termina en vocal', isCorrect: false },
  ],
  hintEs: 'Todas las frases hablan del pasado, y «Ane» aparece con -k y sin -k. ¿Qué cambia entre «joan da» y «erosi du»?',
  explanationEs:
    'Con -k, la persona actúa sobre algo: compra un libro, lee el libro. Sin -k, solo es, va o viene. Es la marca de quien actúa (caso NORK).',
  noticeEs: 'Fíjate también en el auxiliar: con -k aparecen «du» y «dut»; sin -k, «da» y «naiz».',
};

/** Ficha de la regla: lo esencial, con la explicación ampliada a demanda. */
export const RULE_CARD = {
  titleEs: 'Quién hace la acción: con -k o sin -k',
  points: [
    {
      labelEs: 'Actúa sobre algo → lleva -k',
      exampleEu: 'Anek liburu bat erosi du.',
      detailEs: 'Verbos como jan, edan, erosi, irakurri. Auxiliar: du (dut con «yo»).',
    },
    {
      labelEs: 'Solo es, va o viene → sin -k',
      exampleEu: 'Ane Donostiara joan da.',
      detailEs: 'Verbos como izan, joan, etorri. Auxiliar: da (naiz con «yo»).',
    },
  ],
  forms: [
    { caseEs: 'Tras vocal: -k', exampleEu: 'Ane → Anek' },
    { caseEs: 'Tras consonante: -ek', exampleEu: 'Miren → Mirenek' },
    { caseEs: '-r final: se escribe doble', exampleEu: 'Ander → Anderrek' },
    { caseEs: '«Yo»', exampleEu: 'ni → nik' },
  ],
  extendedEs: [
    'En euskera, el verbo decide la forma del sujeto. Si la acción recae sobre un objeto (leer un libro, beber agua), quien la hace lleva -k para distinguirse de ese objeto. El objeto va sin marca.',
    'Si el verbo no tiene objeto (ir, venir, ser), el sujeto va sin marca, igual que el objeto de la frase anterior. Por eso se dice que el euskera es una lengua ergativa; el castellano, en cambio, trata igual a los dos sujetos.',
    'Con nombres comunes en singular, la marca es -ak: ikaslea → ikasleak. Ojo: «ikasleak» también puede significar «los estudiantes».',
  ],
};

/** Práctica controlada de opción: los sprints de la clase, sin cuenta atrás. */
export interface PracticeChoiceItem extends ChoiceItem {
  sprintId: string;
}

export const FORM_PRACTICE_CHOICES: PracticeChoiceItem[] = [
  {
    id: 'sprint-1',
    sprintId: 'sprint-1',
    promptEs: 'Escucha la frase. ¿Quién hace la acción sobre el libro?',
    phraseEu: 'Mirenek liburua irakurri du.',
    phraseEs: 'Miren ha leído el libro.',
    options: [
      { id: 'a', label: 'Mirenek', isCorrect: true },
      { id: 'b', label: 'Liburua', isCorrect: false },
    ],
    hintEs: 'Fíjate en cómo termina cada palabra: quien actúa lleva una marca al final.',
    explanationEs:
      '«Mirenek» lleva -ek porque actúa sobre el libro. «Liburua» es lo que se lee: va sin marca.',
  },
  {
    id: 'sprint-2',
    sprintId: 'sprint-2',
    promptEs: 'Elige la frase correcta para «Ander ha bebido agua».',
    options: [
      { id: 'a', label: 'Ander ura edan du.', isCorrect: false },
      { id: 'b', label: 'Anderk ura edan du.', isCorrect: false },
      { id: 'c', label: 'Anderrek ura edan du.', isCorrect: true },
    ],
    hintEs: '«Edan du» actúa sobre el agua, así que Ander necesita una marca. Ander termina en consonante.',
    explanationEs:
      'Tras vocal basta -k (Ane → Anek); tras consonante, -ek (Miren → Mirenek); y si el nombre acaba en -r, se escribe doble: Anderrek.',
  },
  {
    id: 'sprint-3',
    sprintId: 'sprint-3',
    promptEs: '«Ane Donostiara joan da» (Ane ha ido a Donostia). ¿Lleva -k Ane?',
    phraseEu: 'Ane Donostiara joan da.',
    phraseEs: 'Ane ha ido a Donostia.',
    options: [
      { id: 'a', label: 'Sí: sería «Anek Donostiara joan da»', isCorrect: false },
      { id: 'b', label: 'No: «joan da» no actúa sobre nada', isCorrect: true },
    ],
    hintEs: 'Pregúntate: ¿sobre qué actúa Ane al ir?',
    explanationEs:
      '«Joan» (ir) no actúa sobre ningún objeto, así que Ane va sin -k. El auxiliar lo confirma: «da», como en «etorri da».',
  },
];

/** Ampliación opcional (sprint 4): no cuenta para los objetivos. */
export const EXTENSION_CHOICE: PracticeChoiceItem = {
  id: 'sprint-4',
  sprintId: 'sprint-4',
  promptEs: 'Reto opcional: ¿qué tiene de especial esta frase?',
  phraseEu: 'Harria erori da, baina Mirenek harria mugitu du.',
  phraseEs: 'La piedra ha caído, pero Miren ha movido la piedra.',
  options: [
    {
      id: 'a',
      label: '«Harria» va igual cuando cae (sujeto) y cuando la mueven (objeto)',
      isCorrect: true,
    },
    { id: 'b', label: 'Es como en castellano: solo cambia el orden', isCorrect: false },
  ],
  hintEs: 'Compara «harria» en las dos partes de la frase.',
  explanationEs:
    'El sujeto de «erori» (caer) y el objeto de «mugitu» (mover) van en el mismo caso, sin marca. Solo quien actúa sobre algo lleva -k. En castellano, en cambio, «la piedra» sería sujeto en la primera parte y objeto en la segunda.',
};

/** Práctica controlada de producción: escribir la frase. */
export interface ProductionItem {
  id: string;
  promptEs: string;
  /** Respuestas aceptadas; la primera es la que se muestra como solución. */
  accepted: string[];
  /** Dos pistas graduadas antes de la solución. */
  hintsEs: [string, string];
  explanationEs: string;
}

export const PRODUCTION_ITEMS: ProductionItem[] = [
  {
    id: 'prod-anek',
    promptEs: 'Escribe en euskera: «Ane ha bebido agua».',
    accepted: ['Anek ura edan du'],
    hintsEs: ['¿Quién actúa sobre el agua? Esa persona lleva una marca.', 'Ane termina en vocal: añade solo -k.'],
    explanationEs: '«Edan du» actúa sobre «ura» (el agua): Anek ura edan du.',
  },
  {
    id: 'prod-ander-etorri',
    promptEs: 'Escribe en euskera: «Ander ha venido».',
    accepted: ['Ander etorri da'],
    hintsEs: ['«Etorri» (venir) no actúa sobre nada.', 'Sin objeto, Ander va sin marca y el auxiliar es «da».'],
    explanationEs: '«Etorri da» no tiene objeto: Ander etorri da.',
  },
  {
    id: 'prod-nik',
    promptEs: 'Escribe en euskera: «Yo he comido pan».',
    accepted: ['Nik ogia jan dut', 'Ogia jan dut'],
    hintsEs: [
      '«Jan» (comer) actúa sobre el pan. ¿Cómo es «yo» cuando actúa?',
      '«Yo» que actúa es «nik», y con «yo» el auxiliar es «dut».',
    ],
    explanationEs: 'Nik ogia jan dut. También vale «Ogia jan dut»: «dut» ya indica que eres tú.',
  },
];

/** Identificadores de la clase cuyo primer intento cuenta como evidencia (ver courseObjectives.ts). */
export const CLASS_EVIDENCE_ITEM_IDS: string[] = [
  ...RETRIEVAL_QUESTIONS.map((q) => q.id),
  ...PRODUCTION_ITEMS.map((p) => p.id),
];

/* ------------------------------------------------------------------ */
/* Tarea comunicativa                                                  */
/* ------------------------------------------------------------------ */

export interface TaskGoal {
  id: string;
  labelEs: string;
  /** Verbos que indican que el alumno ha cubierto este punto. */
  verbs: string[];
  question: { eu: string; es: string };
  exampleEu: string;
}

export const TASK_INFO = {
  titleEs: 'Cuéntale a la profesora qué has hecho hoy',
  instructionsEs:
    'Escribe frases cortas en euskera. La profesora te irá preguntando. Si hay algún ajuste, te enseñará la forma habitual y seguiréis; lo repasas después, en «Correcciones».',
  opening: { eu: 'Kaixo! Zer egin duzu gaur?', es: '¡Hola! ¿Qué has hecho hoy?' },
  closing: { eu: 'Eskerrik asko! Zure eguna kontatu duzu.', es: '¡Muchas gracias! Has contado tu día.' },
};

export const TASK_GOALS: TaskGoal[] = [
  {
    id: 'g-jan-edan',
    labelEs: 'Algo que has comido o bebido',
    verbs: ['jan', 'edan'],
    question: { eu: 'Zer jan edo edan duzu gaur goizean?', es: '¿Qué has comido o bebido esta mañana?' },
    exampleEu: 'Gaur goizean kafea edan dut.',
  },
  {
    id: 'g-joan',
    labelEs: 'Un sitio adonde has ido',
    verbs: ['joan', 'etorri'],
    question: { eu: 'Eta gero, nora joan zara?', es: 'Y luego, ¿adónde has ido?' },
    exampleEu: 'Gero, Donostiara joan naiz.',
  },
  {
    id: 'g-irakurri-erosi',
    labelEs: 'Algo que has leído o comprado',
    verbs: ['irakurri', 'erosi', 'ikusi'],
    question: { eu: 'Zer irakurri edo erosi duzu gaur?', es: '¿Qué has leído o comprado hoy?' },
    exampleEu: 'Gauean, liburu bat irakurri dut.',
  },
];

const TASK_ACKNOWLEDGEMENTS = [
  { eu: 'Ados.', es: 'De acuerdo.' },
  { eu: 'Ederki.', es: 'Estupendo.' },
  { eu: 'Ulertu dut.', es: 'Entendido.' },
];

/** Frases útiles para la tarea: `insert` es lo que se añade al borrador. */
export const USEFUL_PHRASES: { eu: string; es: string; insert: string }[] = [
  { eu: 'Gaur goizean…', es: 'Esta mañana…', insert: 'Gaur goizean' },
  { eu: '… jan dut.', es: '… he comido.', insert: 'jan dut.' },
  { eu: '… edan dut.', es: '… he bebido.', insert: 'edan dut.' },
  { eu: 'Gero…', es: 'Luego…', insert: 'Gero,' },
  { eu: '… joan naiz.', es: '… he ido.', insert: 'joan naiz.' },
  { eu: '… irakurri dut.', es: '… he leído.', insert: 'irakurri dut.' },
  { eu: '… erosi dut.', es: '… he comprado.', insert: 'erosi dut.' },
  { eu: 'Eta zuk?', es: '¿Y tú?', insert: 'Eta zuk?' },
  { eu: 'Ez dakit nola esan.', es: 'No sé cómo decirlo.', insert: 'Ez dakit nola esan.' },
  { eu: 'Errepikatu, mesedez.', es: 'Repite, por favor.', insert: 'Errepikatu, mesedez.' },
  { eu: 'Poliki, mesedez.', es: 'Despacio, por favor.', insert: 'Poliki, mesedez.' },
];

/** Divide un texto en palabras en minúscula, sin puntuación. */
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[.,;:!?¡¿«»"'()]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/** Puntos de la tarea que cubre un mensaje (por los verbos que usa). */
export function detectTaskGoals(text: string): string[] {
  const tokens = new Set(tokenize(text));
  return TASK_GOALS.filter((goal) => goal.verbs.some((verb) => tokens.has(verb))).map((goal) => goal.id);
}

export interface TaskTutorTurn {
  eu: string;
  es: string;
  coveredGoalIds: string[];
  isComplete: boolean;
  /** El alumno ha pedido que se hable más despacio. */
  speakSlowly: boolean;
}

/** Siguiente pregunta: la del primer punto aún sin cubrir, o el cierre. */
export function getNextTaskQuestion(coveredGoalIds: string[]): { eu: string; es: string } | null {
  const next = TASK_GOALS.find((goal) => !coveredGoalIds.includes(goal.id));
  return next ? next.question : null;
}

/**
 * Respuesta preparada durante la tarea: responde al contenido, no corrige y lleva la
 * conversación hacia los puntos que faltan. Entiende «Eta zuk?», «Errepikatu», «Poliki» y
 * «Ez dakit nola esan».
 */
export function buildTaskTutorTurn(studentText: string, coveredBefore: string[], turnIndex: number): TaskTutorTurn {
  const lower = studentText.toLowerCase();
  const covered = Array.from(new Set([...coveredBefore, ...detectTaskGoals(studentText)]));
  const nextQuestion = getNextTaskQuestion(covered);
  const pendingQuestion = nextQuestion ?? TASK_INFO.closing;
  const lastQuestion = getNextTaskQuestion(coveredBefore) ?? TASK_INFO.closing;
  const isComplete = nextQuestion === null;

  const asksRepeat = lower.includes('errepikatu');
  const asksSlowly = lower.includes('poliki') || lower.includes('mantso');
  if (asksRepeat || asksSlowly) {
    return { ...lastQuestion, coveredGoalIds: coveredBefore, isComplete: false, speakSlowly: asksSlowly };
  }

  if (lower.includes('ez dakit')) {
    const goal = TASK_GOALS.find((g) => !coveredBefore.includes(g.id));
    const example = goal?.exampleEu ?? TASK_GOALS[0].exampleEu;
    return {
      eu: `Lasai. Adibidez: «${example}» ${lastQuestion.eu}`,
      es: `Tranquilidad. Por ejemplo: «${example}» ${lastQuestion.es}`,
      coveredGoalIds: coveredBefore,
      isComplete: false,
      speakSlowly: false,
    };
  }

  if (lower.includes('eta zuk')) {
    return {
      eu: `Nik kafesnea edan dut gaur goizean. ${pendingQuestion.eu}`,
      es: `Yo he bebido café con leche esta mañana. ${pendingQuestion.es}`,
      coveredGoalIds: covered,
      isComplete,
      speakSlowly: false,
    };
  }

  const ack = TASK_ACKNOWLEDGEMENTS[Math.abs(turnIndex) % TASK_ACKNOWLEDGEMENTS.length];
  return {
    eu: isComplete ? TASK_INFO.closing.eu : `${ack.eu} ${pendingQuestion.eu}`,
    es: isComplete ? TASK_INFO.closing.es : `${ack.es} ${pendingQuestion.es}`,
    coveredGoalIds: covered,
    isComplete,
    speakSlowly: false,
  };
}

/* ------------------------------------------------------------------ */
/* Correcciones recogidas y reformulación                              */
/* ------------------------------------------------------------------ */

export type CorrectionStatus = 'pendiente' | 'reformulada' | 'vista';

export interface CollectedCorrection {
  id: string;
  original: string;
  suggested: string;
  issue: ErgativeIssue;
  explanation: string;
  status: CorrectionStatus;
  attempts: number;
  lastAttempt?: string;
}

/** Correcciones que se guardan como mucho en una sesión (las más recientes). */
export const MAX_SESSION_CORRECTIONS = 8;

/** Primera invitación a reformular, según el tipo de ajuste. No da la respuesta. */
export const ISSUE_PROMPTS: Record<ErgativeIssue, string> = {
  'missing-ergative': 'Aquí alguien actúa sobre algo. ¿Lleva su marca quien actúa?',
  'unexpected-ergative': 'Aquí nadie actúa sobre un objeto. ¿Hace falta la marca -k?',
  'double-r-spelling': 'La marca está bien. Revisa cómo se escribe el nombre al añadir -ek.',
};

/** Normaliza para comparar respuestas: minúsculas, sin puntuación ni espacios de más. */
export function normalizeAnswer(text: string): string {
  return tokenize(text).join(' ');
}

/** Divide un mensaje en frases para analizarlas por separado. */
export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/** Añade las correcciones de un mensaje de la tarea, sin duplicar frases ya recogidas. */
export function collectCorrections(
  list: CollectedCorrection[],
  message: string,
  createId: (index: number) => string
): CollectedCorrection[] {
  const known = new Set(list.map((c) => normalizeAnswer(c.original)));
  const added: CollectedCorrection[] = [];
  splitSentences(message).forEach((sentence, index) => {
    const analysis = analyzeSentence(sentence);
    const key = normalizeAnswer(sentence);
    if (analysis.isCorrect || !analysis.issue || !analysis.suggestedCorrection || known.has(key)) return;
    known.add(key);
    added.push({
      id: createId(index),
      original: sentence,
      suggested: analysis.suggestedCorrection,
      issue: analysis.issue,
      explanation: analysis.explanation,
      status: 'pendiente',
      attempts: 0,
    });
  });
  if (added.length === 0) return list;
  return [...list, ...added].slice(-MAX_SESSION_CORRECTIONS);
}

/** Regla de la base que cubre cada ajuste que detecta el analizador. */
const ISSUE_RULES: Record<ErgativeIssue, string> = {
  'missing-ergative': 'decl-nork',
  'unexpected-ergative': 'decl-nor',
  'double-r-spelling': 'orto-r-final',
};

/** Veces que se muestra el mismo ajuste en la conversación; el resto queda para «Correcciones». */
export const MAX_LIVE_ADJUSTMENTS_PER_RULE = 2;

/**
 * El ajuste que se enseña dentro de la respuesta de la profesora: uno por mensaje como máximo, y solo
 * si su regla tiene respaldo para marcar error (ruleBacking.ts). La explicación es la de la base.
 */
export function findLiveAdjustment(message: string, previous: ChatMessage[]): MessageAdjustment | null {
  for (const sentence of splitSentences(message)) {
    const { isCorrect, issue, suggestedCorrection } = analyzeSentence(sentence);
    if (isCorrect || !issue || !suggestedCorrection) continue;
    const rule = regla(ISSUE_RULES[issue]);
    if (!rule?.errorTipico || !puedeMarcarErrorPorNivel2(rule)) continue;
    const shown = previous.filter((m) => m.adjustment?.ruleId === rule.id).length;
    if (shown >= MAX_LIVE_ADJUSTMENTS_PER_RULE) continue;
    return {
      ruleId: rule.id,
      original: sentence,
      suggested: suggestedCorrection,
      explanationEs: rule.errorTipico.explicacion,
      whyEs: paraAlumno(rule.porque ?? rule.regla),
      sourceLabel: etiquetaRespaldo(rule),
    };
  }
  return null;
}

export type AttemptOutcome = 'correcta' | 'pista' | 'solucion';

/** Segunda pista de una corrección: el dato concreto, sin escribir la frase corregida. */
export function getCorrectionSecondHint(correction: CollectedCorrection): string {
  const analysis = analyzeSentence(correction.original);
  return reframeErrorNeutrally(correction.issue, analysis.detectedSubject).calibrationMessage;
}

/**
 * Comprueba la reformulación de una frase propia. Vale la forma sugerida o cualquier otra frase
 * correcta con verbo auxiliar distinta de la original. Tras dos intentos se muestra la solución.
 */
export function evaluateReformulation(
  correction: CollectedCorrection,
  attempt: string
): { next: CollectedCorrection; outcome: AttemptOutcome; feedbackEs: string } {
  if (correction.status !== 'pendiente') {
    return { next: correction, outcome: correction.status === 'reformulada' ? 'correcta' : 'solucion', feedbackEs: '' };
  }
  const normalized = normalizeAnswer(attempt);
  const analysis = analyzeSentence(attempt);
  const matchesSuggestion = normalized === normalizeAnswer(correction.suggested);
  const isOtherCorrectSentence =
    analysis.isCorrect && Boolean(analysis.auxiliary) && normalized !== normalizeAnswer(correction.original);
  const attempts = correction.attempts + 1;

  if (matchesSuggestion || isOtherCorrectSentence) {
    return {
      next: { ...correction, attempts, status: 'reformulada', lastAttempt: attempt },
      outcome: 'correcta',
      feedbackEs: matchesSuggestion
        ? 'Bien reformulada.'
        : `Bien: tu frase es correcta. Otra forma de decirlo: «${correction.suggested}».`,
    };
  }
  if (attempts >= 2) {
    return {
      next: { ...correction, attempts, status: 'vista', lastAttempt: attempt },
      outcome: 'solucion',
      feedbackEs: correction.explanation,
    };
  }
  return {
    next: { ...correction, attempts, lastAttempt: attempt },
    outcome: 'pista',
    feedbackEs: getCorrectionSecondHint(correction),
  };
}

/* ------------------------------------------------------------------ */
/* Intentos de los ejercicios                                          */
/* ------------------------------------------------------------------ */

export interface ItemAttemptState {
  attempts: number;
  solved: boolean;
  /** Se ha mostrado la solución sin acertar. */
  revealed: boolean;
  /** Resultado del primer intento (el que cuenta como evidencia). */
  firstCorrect: boolean | null;
  wrongOptionIds: string[];
  lastAnswer?: string;
  feedbackEs?: string;
}

export const EMPTY_ATTEMPT: ItemAttemptState = {
  attempts: 0,
  solved: false,
  revealed: false,
  firstCorrect: null,
  wrongOptionIds: [],
};

export function isItemFinished(state: ItemAttemptState | undefined): boolean {
  return Boolean(state && (state.solved || state.revealed));
}

/**
 * Respuesta a una pregunta de opción: al primer fallo, pista; al segundo, solución.
 * Con dos opciones, tras la pista solo queda la correcta.
 */
export function evaluateChoice(
  item: ChoiceItem,
  state: ItemAttemptState | undefined,
  optionId: string
): { next: ItemAttemptState; outcome: AttemptOutcome; isFirstAttempt: boolean } | null {
  const current = state ?? EMPTY_ATTEMPT;
  const option = item.options.find((o) => o.id === optionId);
  if (!option || isItemFinished(current) || current.wrongOptionIds.includes(optionId)) return null;
  const attempts = current.attempts + 1;
  const isFirstAttempt = current.attempts === 0;
  const firstCorrect = isFirstAttempt ? option.isCorrect : current.firstCorrect;

  if (option.isCorrect) {
    return {
      next: { ...current, attempts, solved: true, firstCorrect, feedbackEs: item.explanationEs },
      outcome: 'correcta',
      isFirstAttempt,
    };
  }
  const wrongOptionIds = [...current.wrongOptionIds, optionId];
  if (attempts >= 2) {
    return {
      next: { ...current, attempts, revealed: true, firstCorrect, wrongOptionIds, feedbackEs: item.explanationEs },
      outcome: 'solucion',
      isFirstAttempt,
    };
  }
  return {
    next: { ...current, attempts, firstCorrect, wrongOptionIds, feedbackEs: item.hintEs },
    outcome: 'pista',
    isFirstAttempt,
  };
}

/**
 * Respuesta escrita: dos pistas graduadas y, al tercer fallo, la solución. La primera pista
 * aprovecha el tipo de ajuste que detecta el analizador.
 */
export function evaluateProduction(
  item: ProductionItem,
  state: ItemAttemptState | undefined,
  answer: string
): { next: ItemAttemptState; outcome: AttemptOutcome; isFirstAttempt: boolean; analysis: SentenceAnalysis } | null {
  const current = state ?? EMPTY_ATTEMPT;
  if (isItemFinished(current) || !answer.trim()) return null;
  const analysis = analyzeSentence(answer);
  const attempts = current.attempts + 1;
  const isFirstAttempt = current.attempts === 0;
  const isCorrect = item.accepted.some((a) => normalizeAnswer(a) === normalizeAnswer(answer));
  const firstCorrect = isFirstAttempt ? isCorrect : current.firstCorrect;
  const base = { ...current, attempts, firstCorrect, lastAnswer: answer };

  if (isCorrect) {
    return { next: { ...base, solved: true, feedbackEs: item.explanationEs }, outcome: 'correcta', isFirstAttempt, analysis };
  }
  if (attempts >= 3) {
    return { next: { ...base, revealed: true, feedbackEs: item.explanationEs }, outcome: 'solucion', isFirstAttempt, analysis };
  }
  let feedbackEs: string;
  if (attempts === 1 && analysis.issue) {
    feedbackEs = ISSUE_PROMPTS[analysis.issue];
  } else if (analysis.isCorrect && analysis.auxiliary) {
    feedbackEs = `La frase está bien construida, pero no dice lo que se pide. ${item.hintsEs[attempts - 1]}`;
  } else {
    feedbackEs = item.hintsEs[attempts - 1];
  }
  return { next: { ...base, feedbackEs }, outcome: 'pista', isFirstAttempt, analysis };
}

/* ------------------------------------------------------------------ */
/* Ayuda «No lo entiendo»                                               */
/* ------------------------------------------------------------------ */

/** Tres niveles por fase: reformular más sencillo, otro ejemplo, explicación en castellano. */
export const HELP_STEPS: Record<ClassPhaseId, [string, string, string]> = {
  inicio: [
    'Hoy practicas cómo se marca a quien hace la acción. Las preguntas solo sirven para recordar: equivocarse aquí también ayuda.',
    'Ejemplo: «Anek ura edan du» (Ane ha bebido agua). Ane actúa sobre el agua y lleva -k.',
    'En castellano: en euskera, la persona que hace algo sobre un objeto lleva la marca -k. Si solo va, viene o es, no la lleva.',
  ],
  input: [
    'Toca cualquier palabra del texto para ver qué significa.',
    'Pulsa «Traducir» debajo de una frase para verla en castellano.',
    'En castellano: el texto cuenta el día de Miren: qué ha bebido, quién ha comido pan, adónde ha ido Ane, qué ha comprado y qué ha leído Miren.',
  ],
  forma: [
    'Abre «Ficha de la regla» en las herramientas: tiene lo esencial en dos líneas.',
    'Ejemplo: «Ane Donostiara joan da» (sin -k: solo va). «Anek liburu bat erosi du» (con -k: compra algo).',
    'En castellano: pregúntate «¿actúa sobre algo?». Si sí, quien actúa lleva -k y el auxiliar es du o dut. Si no, va sin -k y el auxiliar es da o naiz.',
  ],
  tarea: [
    'Responde solo a la pregunta de la profesora, con una frase corta.',
    'Copia este modelo y cambia una palabra: «Gaur goizean kafea edan dut».',
    'En castellano: cuenta tres cosas de tu día: algo que has comido o bebido, un sitio adonde has ido y algo que has leído o comprado. Abre «Frases útiles» si te faltan palabras.',
  ],
  retro: [
    'Lee la pista que acompaña a tu frase y cambia una sola palabra.',
    'Ejemplo: «Ane ura edan du» → «Anek ura edan du».',
    'En castellano: cada frase tiene un ajuste. Si no lo encuentras, comprueba lo que tengas y verás otra pista; al segundo intento verás la forma correcta.',
  ],
  cierre: [
    'Elige cómo te ves con cada objetivo. No cambia tu progreso: sirve para compararlo con lo que muestra la práctica.',
    'Ejemplo: si hoy has necesitado pistas para poner -k, puedes elegir «Casi».',
    'En castellano: guarda las palabras que quieras repasar y pulsa «Terminar la clase». Las estructuras de hoy entrarán en tu repaso.',
  ],
};

/* ------------------------------------------------------------------ */
/* Vocabulario de la lección                                            */
/* ------------------------------------------------------------------ */

export const LESSON_VOCABULARY: { eu: string; es: string }[] = [
  { eu: 'gaur', es: 'hoy' },
  { eu: 'goizean', es: 'por la mañana' },
  { eu: 'gauean', es: 'por la noche' },
  { eu: 'gero', es: 'luego, después' },
  { eu: 'han', es: 'allí' },
  { eu: 'kafea', es: 'el café' },
  { eu: 'ogia', es: 'el pan' },
  { eu: 'ura', es: 'el agua' },
  { eu: 'liburua', es: 'el libro' },
  { eu: 'jan', es: 'comer' },
  { eu: 'edan', es: 'beber' },
  { eu: 'irakurri', es: 'leer' },
  { eu: 'erosi', es: 'comprar' },
  { eu: 'joan', es: 'ir' },
  { eu: 'etorri', es: 'venir' },
];

/* ------------------------------------------------------------------ */
/* Estado guardado de la sesión                                         */
/* ------------------------------------------------------------------ */

export interface ClassDoubt {
  id: string;
  text: string;
  answerEu?: string;
  answerEs?: string;
  /** Regla de la base en que se apoya la respuesta, con su texto exacto. */
  rule?: { textEs: string; sourceLabel: string };
}

export interface ClassSessionState {
  version: 1;
  /** Fecha local AAAA-MM-DD en que empezó. */
  startedOn: string;
  phaseId: ClassPhaseId;
  visitedPhaseIds: ClassPhaseId[];
  items: Record<string, ItemAttemptState>;
  taskMessages: ChatMessage[];
  taskGoalIds: string[];
  corrections: CollectedCorrection[];
  doubts: ClassDoubt[];
  elapsedSeconds: number;
  showClock: boolean;
}

export function createClassSession(today: Date): ClassSessionState {
  return {
    version: 1,
    startedOn: toDateKey(today),
    phaseId: 'inicio',
    visitedPhaseIds: ['inicio'],
    items: {},
    taskMessages: [],
    taskGoalIds: [],
    corrections: [],
    doubts: [],
    elapsedSeconds: 0,
    showClock: false,
  };
}

/** ¿Merece la pena ofrecer retomar esta sesión? (ya se hizo algo en ella) */
export function hasSessionProgress(state: ClassSessionState): boolean {
  return (
    state.phaseId !== 'inicio' ||
    Object.keys(state.items).length > 0 ||
    state.taskMessages.length > 0 ||
    state.doubts.length > 0
  );
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const isString = (value: unknown): value is string => typeof value === 'string';
const ISSUES: ErgativeIssue[] = ['missing-ergative', 'unexpected-ergative', 'double-r-spelling'];
const STATUSES: CorrectionStatus[] = ['pendiente', 'reformulada', 'vista'];

function normalizeAttempt(raw: unknown): ItemAttemptState | null {
  if (!isRecord(raw) || typeof raw.attempts !== 'number' || raw.attempts < 0) return null;
  return {
    attempts: Math.floor(raw.attempts),
    solved: raw.solved === true,
    revealed: raw.revealed === true,
    firstCorrect: typeof raw.firstCorrect === 'boolean' ? raw.firstCorrect : null,
    wrongOptionIds: Array.isArray(raw.wrongOptionIds) ? raw.wrongOptionIds.filter(isString) : [],
    lastAnswer: isString(raw.lastAnswer) ? raw.lastAnswer : undefined,
    feedbackEs: isString(raw.feedbackEs) ? raw.feedbackEs : undefined,
  };
}

const ADJUSTMENT_FIELDS = ['ruleId', 'original', 'suggested', 'explanationEs', 'whyEs', 'sourceLabel'] as const;

function normalizeAdjustment(raw: unknown): MessageAdjustment | undefined {
  if (!isRecord(raw) || !ADJUSTMENT_FIELDS.every((field) => isString(raw[field]))) return undefined;
  return Object.fromEntries(ADJUSTMENT_FIELDS.map((field) => [field, raw[field]])) as unknown as MessageAdjustment;
}

function normalizeMessage(raw: unknown): ChatMessage | null {
  if (!isRecord(raw) || !isString(raw.id) || !isString(raw.text)) return null;
  if (raw.sender !== 'tutor' && raw.sender !== 'student') return null;
  return {
    id: raw.id,
    sender: raw.sender,
    text: raw.text,
    translation: isString(raw.translation) ? raw.translation : undefined,
    pronunciation: isString(raw.pronunciation) ? raw.pronunciation : undefined,
    adjustment: normalizeAdjustment(raw.adjustment),
    timestamp: isString(raw.timestamp) ? raw.timestamp : '',
  };
}

function normalizeCorrection(raw: unknown): CollectedCorrection | null {
  if (!isRecord(raw) || !isString(raw.id) || !isString(raw.original) || !isString(raw.suggested)) return null;
  if (!ISSUES.includes(raw.issue as ErgativeIssue) || !STATUSES.includes(raw.status as CorrectionStatus)) return null;
  return {
    id: raw.id,
    original: raw.original,
    suggested: raw.suggested,
    issue: raw.issue as ErgativeIssue,
    explanation: isString(raw.explanation) ? raw.explanation : '',
    status: raw.status as CorrectionStatus,
    attempts: typeof raw.attempts === 'number' && raw.attempts >= 0 ? Math.floor(raw.attempts) : 0,
    lastAttempt: isString(raw.lastAttempt) ? raw.lastAttempt : undefined,
  };
}

function normalizeDoubt(raw: unknown): ClassDoubt | null {
  if (!isRecord(raw) || !isString(raw.id) || !isString(raw.text) || !raw.text.trim()) return null;
  return {
    id: raw.id,
    text: raw.text,
    answerEu: isString(raw.answerEu) ? raw.answerEu : undefined,
    answerEs: isString(raw.answerEs) ? raw.answerEs : undefined,
    rule:
      isRecord(raw.rule) && isString(raw.rule.textEs) && isString(raw.rule.sourceLabel)
        ? { textEs: raw.rule.textEs, sourceLabel: raw.rule.sourceLabel }
        : undefined,
  };
}

const compact = <T,>(values: (T | null)[]): T[] => values.filter((v): v is T => v !== null);

/** Lee una sesión guardada; devuelve null si no hay o no se reconoce. */
export function normalizeClassSession(raw: unknown): ClassSessionState | null {
  if (!isRecord(raw) || raw.version !== 1 || !isValidDateKey(raw.startedOn)) return null;
  const phaseId = CLASS_PHASE_IDS.includes(raw.phaseId as ClassPhaseId) ? (raw.phaseId as ClassPhaseId) : 'inicio';
  const visited = Array.isArray(raw.visitedPhaseIds)
    ? raw.visitedPhaseIds.filter((id): id is ClassPhaseId => CLASS_PHASE_IDS.includes(id as ClassPhaseId))
    : [];
  const items: Record<string, ItemAttemptState> = {};
  if (isRecord(raw.items)) {
    Object.entries(raw.items).forEach(([id, value]) => {
      const attempt = normalizeAttempt(value);
      if (attempt) items[id] = attempt;
    });
  }
  return {
    version: 1,
    startedOn: raw.startedOn as string,
    phaseId,
    visitedPhaseIds: Array.from(new Set<ClassPhaseId>([...visited, phaseId])),
    items,
    taskMessages: Array.isArray(raw.taskMessages) ? compact(raw.taskMessages.map(normalizeMessage)) : [],
    taskGoalIds: Array.isArray(raw.taskGoalIds)
      ? raw.taskGoalIds.filter((id): id is string => TASK_GOALS.some((g) => g.id === id))
      : [],
    corrections: Array.isArray(raw.corrections)
      ? compact(raw.corrections.map(normalizeCorrection)).slice(-MAX_SESSION_CORRECTIONS)
      : [],
    doubts: Array.isArray(raw.doubts) ? compact(raw.doubts.map(normalizeDoubt)) : [],
    elapsedSeconds:
      typeof raw.elapsedSeconds === 'number' && raw.elapsedSeconds >= 0 ? Math.floor(raw.elapsedSeconds) : 0,
    showClock: raw.showClock === true,
  };
}

/* ------------------------------------------------------------------ */
/* Resumen para el cierre                                               */
/* ------------------------------------------------------------------ */

export interface SessionSummary {
  comprehension: { solved: number; total: number };
  practiceFirstTry: { correct: number; answered: number; total: number };
  taskGoals: { covered: number; total: number };
  corrections: { reformulated: number; total: number };
}

export function summarizeSession(state: ClassSessionState): SessionSummary {
  const practiceIds = [...FORM_PRACTICE_CHOICES.map((c) => c.id), ...PRODUCTION_ITEMS.map((p) => p.id)];
  const practice = practiceIds.map((id) => state.items[id]).filter((s): s is ItemAttemptState => Boolean(s && s.attempts > 0));
  return {
    comprehension: {
      solved: COMPREHENSION_QUESTIONS.filter((q) => isItemFinished(state.items[q.id])).length,
      total: COMPREHENSION_QUESTIONS.length,
    },
    practiceFirstTry: {
      correct: practice.filter((s) => s.firstCorrect === true).length,
      answered: practice.length,
      total: practiceIds.length,
    },
    taskGoals: { covered: state.taskGoalIds.length, total: TASK_GOALS.length },
    corrections: {
      reformulated: state.corrections.filter((c) => c.status === 'reformulada').length,
      total: state.corrections.length,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Dudas                                                                */
/* ------------------------------------------------------------------ */

/**
 * Respuesta local a una duda frecuente de la unidad. Si no reconoce la duda, lo dice: no inventa.
 */
export function answerDoubtLocally(question: string): { eu: string; es: string; isKnown: boolean } {
  const lower = question.toLowerCase();
  const tokens = new Set(tokenize(question));
  const hasAny = (...words: string[]) => words.some((w) => tokens.has(w));
  const asksDoubleR =
    lower.includes('doble') ||
    lower.includes('dos r') ||
    hasAny('rr', 'erre') ||
    Array.from(tokens).some((t) => /rrek$/.test(t));
  if (asksDoubleR) {
    return {
      eu: 'Ander → Anderrek.',
      es: 'Cuando un nombre propio termina en -r y le añades -ek, la r se escribe doble: Ander → Anderrek. Algunas palabras comunes no la duplican: ur (agua) → ura.',
      isKnown: true,
    };
  }
  if (hasAny('nik', 'ni')) {
    return {
      eu: 'Ni Miren naiz. / Nik liburua irakurri dut.',
      es: '«Ni» es «yo» cuando solo eres, vas o vienes. «Nik» es «yo» cuando actúas sobre algo. Igual que con -k en los nombres.',
      isKnown: true,
    };
  }
  if (lower.includes('auxiliar') || hasAny('da', 'du', 'dut', 'naiz')) {
    return {
      eu: 'Kafea edan dut. / Donostiara joan naiz.',
      es: 'Con verbos que actúan sobre algo (jan, edan, erosi, irakurri), el auxiliar es «du» («dut» con «yo»). Con ir, venir o ser (joan, etorri, izan), es «da» («naiz» con «yo»).',
      isKnown: true,
    };
  }
  if (hasAny('-ak', 'ikasleak') || lower.includes('común') || lower.includes('comun')) {
    return {
      eu: 'Ikasleak liburua erosi du.',
      es: 'Con nombres comunes en singular, la marca es -ak: ikaslea → ikasleak. Ojo: «ikasleak» también puede significar «los estudiantes».',
      isKnown: true,
    };
  }
  if (hasAny('-k', 'k', '-ek', 'nork') || lower.includes('ergativ') || lower.includes('ergatib') || lower.includes('marca')) {
    return {
      eu: 'Anek liburu bat erosi du. / Ane Donostiara joan da.',
      es: 'Quien actúa sobre algo lleva -k (Anek liburu bat erosi du). Quien solo es, va o viene, no (Ane Donostiara joan da). Tras consonante es -ek: Mirenek.',
      isKnown: true,
    };
  }
  if (lower.includes('número') || lower.includes('numero') || lower.includes('zenbaki') || lower.includes('hogei')) {
    return {
      eu: 'Hogeita hamabost = 20 + 15.',
      es: 'Los números del 20 al 99 se cuentan por veintenas: 35 es «hogeita hamabost» (veinte y quince); 57 es «berrogeita hamazazpi» (dos veintes y diecisiete).',
      isKnown: true,
    };
  }
  return {
    eu: '',
    es: 'No tengo una respuesta preparada para esta duda. Está guardada en tus apuntes para que la consultes con tu docente.',
    isKnown: false,
  };
}
