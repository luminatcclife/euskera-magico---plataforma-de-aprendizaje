/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Clase 12 · Gaur zer egin dut? · Quién hace la acción: NORK con -k y NOR sin -k.
 * Es la clase del hito de la v1 (*Ane ura edan du* → *Anek*). Todas las frases en euskera se
 * comprueban con el analizador en classSession.test.ts.
 */

import { analyzeSentence } from '../euskeraGrammar';
import { checkPersonVerb } from '../personAgreement';
import { tokenize } from './text';
import type {
  ChoiceItem,
  ClassLesson,
  DiscoveryItem,
  PracticeChoiceItem,
  ProductionItem,
  RuleCard,
  SentenceCheck,
  TaskGoal,
  TaskTutorTurn,
} from './types';

/** Preguntan por esta misma clase: solo se muestran al repetirla. Cuentan como evidencia. */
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

export const MODEL_TEXT: ClassLesson['modelText'] = {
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
      explainEs: 'Miren saluda y dice quién es: «ni … naiz» es «yo soy».',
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
      explainEs: '«Gaur goizean» es «hoy por la mañana». La acción va en dos piezas: «edan», «bebido», y «dut», «yo he».',
      whyEs: '«Dut» ya dice que es «yo». Por eso no hace falta añadirlo.',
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
      explainEs: '«Jan» es «comido» y «du», «él o ella ha». «Anderrek» es Ander: qué hace ese final lo descubrirás en «La regla».',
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
      explainEs: '«Joan» es «ido». «Donostiara» es «a Donostia»: el final -ra dice adónde. Aquí «ha» es «da», y no «du»: también lo verás en «La regla».',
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
      explainEs: '«Han» es «allí», en Donostia. «Liburu bat» es «un libro», y «erosi du» es «ha comprado».',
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
      explainEs: '«Gauean» es «por la noche». «Nik» es «yo», e «irakurri dut», «he leído». «Liburua» es «el libro».',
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

/** Descubrimiento guiado: parejas del texto con y sin -k. No cuenta como evidencia. */
export const DISCOVERY_ITEM: DiscoveryItem = {
  id: 'descubrir',
  promptEs: 'Compara estas parejas del texto. ¿Cuándo aparece -k al final de quien hace la acción?',
  table: {
    captionEs: 'Frases del texto sin -k y con -k',
    headersEs: ['Sin -k', 'Con -k'],
    rows: [
      [
        { text: 'Ni Miren naiz.', lang: 'eu', strong: 'Ni' },
        { text: 'Nik liburua irakurri dut.', lang: 'eu', strong: 'Nik' },
      ],
      [
        { text: 'Ane Donostiara joan da.', lang: 'eu', strong: 'Ane' },
        { text: 'Anek liburu bat erosi du.', lang: 'eu', strong: 'Anek' },
      ],
    ],
  },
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
export const RULE_CARD: RuleCard = {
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
  formsCaptionEs: 'Formas de la marca -k',
  forms: [
    { caseEs: 'Tras vocal: -k', exampleEu: 'Ane → Anek' },
    { caseEs: 'Tras consonante: -ek', exampleEu: 'Miren → Mirenek' },
    { caseEs: '-r final: se escribe doble', exampleEu: 'Ander → Anderrek' },
    { caseEs: '«Yo»', exampleEu: 'ni → nik' },
  ],
  extendedEs: [
    'En euskera, el verbo decide la forma del sujeto. Si la acción recae sobre un objeto (leer un libro, beber agua), quien la hace lleva -k para distinguirse de ese objeto. El objeto va sin marca.',
    'Si el verbo no tiene objeto (ir, venir, ser), el sujeto va sin marca, igual que el objeto de la frase anterior. Por eso se dice que el euskera es una lengua ergativa; el castellano, en cambio, trata igual a los dos sujetos.',
    'Unos pocos verbos se saltan la regla: llevan -k y «du» o «dut» aunque no digan el objeto. El más útil es «bazkaldu» (comer al mediodía): «Nik bazkaldu dut» es «yo he comido».',
    'Con nombres comunes en singular, la marca es -ak: ikaslea → ikasleak. Ojo: «ikasleak» también puede significar «los estudiantes». El verbo lo aclara: en «Ikasleak liburua erosi du», uno compra; en «Ikasleak joan dira», se van varios.',
  ],
};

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

export const TASK_INFO = {
  titleEs: 'Cuéntale a la profesora qué has hecho hoy',
  instructionsEs:
    'Escribe frases cortas en euskera. La profesora te irá preguntando. Si hay algún ajuste, te enseñará la forma habitual y seguiréis; lo repasas después, en «Correcciones».',
  opening: { eu: 'Kaixo! Zer egin duzu gaur?', es: '¡Hola! ¿Qué has hecho hoy?' },
  closing: { eu: 'Eskerrik asko! Zure eguna kontatu didazu.', es: '¡Muchas gracias! Me has contado tu día.' },
};

/** `verbs`: verbos que indican que el alumno ha cubierto el punto. */
export const TASK_GOALS: (TaskGoal & { verbs: string[] })[] = [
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
export const USEFUL_PHRASES: ClassLesson['phrases'] = [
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

/** Puntos de la tarea que cubre un mensaje (por los verbos que usa). */
export function detectTaskGoals(text: string): string[] {
  const tokens = new Set(tokenize(text));
  return TASK_GOALS.filter((goal) => goal.verbs.some((verb) => tokens.has(verb))).map((goal) => goal.id);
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

/** Tres niveles por fase: reformular más sencillo, otro ejemplo, explicación en castellano. */
export const HELP_STEPS: ClassLesson['help'] = {
  inicio: [
    'Hoy practicas cómo se marca a quien hace la acción. Las preguntas solo sirven para recordar: equivocarse aquí también ayuda.',
    'Ejemplo: «Anek ura edan du» (Ane ha bebido agua). Ane actúa sobre el agua y lleva -k.',
    'En castellano: en euskera, la persona que hace algo sobre un objeto lleva la marca -k. Si solo va, viene o es, no la lleva.',
  ],
  input: [
    'En «Frase a frase» tienes qué significa cada palabra. En el texto, toca una palabra para verlo otra vez.',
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

export const LESSON_VOCABULARY: ClassLesson['vocabulary'] = [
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

/** Ajuste de la marca -k o de la r doble que detecta el analizador. */
export function checkErgative(sentence: string): SentenceCheck | null {
  const { isCorrect, issue, suggestedCorrection, explanation } = analyzeSentence(sentence);
  return isCorrect || !issue || !suggestedCorrection ? null : { issue, suggested: suggestedCorrection, explanation };
}

export const LESSON_12: ClassLesson = {
  id: 'c12',
  number: 12,
  titleEu: 'Gaur zer egin dut?',
  titleEs: 'Contar qué has hecho hoy',
  minutes: {
    inicio: '3 min',
    input: '8–10 min',
    forma: '8–10 min',
    tarea: '12–15 min',
    retro: '5 min',
    cierre: '3–5 min',
  },
  introEs: 'Hoy vas a contar qué has hecho durante el día. Para eso necesitas saber quién hace cada acción.',
  objectiveIds: ['obj-nork', 'obj-nor'],
  retrieval: RETRIEVAL_QUESTIONS,
  retrievalOnlyOnRepeat: true,
  modelText: MODEL_TEXT,
  keyExpressions: [],
  comprehension: COMPREHENSION_QUESTIONS,
  formTitleEs: '¿Cuándo lleva -k quien hace la acción?',
  discovery: DISCOVERY_ITEM,
  ruleCard: RULE_CARD,
  sounds: [],
  practice: FORM_PRACTICE_CHOICES,
  production: PRODUCTION_ITEMS,
  extension: EXTENSION_CHOICE,
  evidenceItemIds: [...RETRIEVAL_QUESTIONS.map((q) => q.id), ...PRODUCTION_ITEMS.map((p) => p.id)],
  task: {
    titleEs: TASK_INFO.titleEs,
    instructionsEs: TASK_INFO.instructionsEs,
    goalsTitleEs: 'Cuenta al menos:',
    goals: TASK_GOALS,
    doneEs: 'Has contado las tres cosas. Ahora revisa lo esencial de lo que has escrito.',
    placeholder: 'Ej.: Gaur goizean kafea edan dut.',
    opening: () => TASK_INFO.opening,
    respond: ({ text, coveredGoalIds, turnIndex }) => buildTaskTutorTurn(text, coveredGoalIds, turnIndex),
  },
  phrases: USEFUL_PHRASES,
  usesErgative: true,
  checkSentence: (sentence) => checkErgative(sentence) ?? checkPersonVerb(sentence),
  noCorrectionsEs:
    'En tus frases no hemos encontrado ajustes de la marca -k ni de la persona y el verbo (ni – naiz). La revisión automática solo mira eso: si tienes otras dudas, apúntalas en «Duda para luego».',
  help: HELP_STEPS,
  vocabulary: LESSON_VOCABULARY,
  theory: [
    {
      area: 'Gramática',
      points: [
        {
          ruleId: 'verbo-da-du',
          titleEs: '¿Hay objeto? «du». ¿No hay? «da»',
          textEs: 'Es la regla general para «él» y «ella». Unos pocos verbos se la saltan: «Bazkaldu dut» es «he comido», y no dice qué.',
          example: { eu: 'Anderrek ogia jan du.', es: 'Ander ha comido el pan.' },
        },
        {
          ruleId: 'decl-nork',
          titleEs: 'NORK: la «-k» de quien actúa',
          textEs: 'Quien hace algo sobre algo lleva «-k». Ane compra un libro, así que «Anek».',
          example: { eu: 'Anek liburu bat erosi du.', es: 'Ane ha comprado un libro.' },
        },
        {
          ruleId: 'decl-nor',
          titleEs: 'NOR: sin marca',
          textEs: 'Sin objeto, el sujeto normalmente no lleva «-k».',
          example: { eu: 'Ane Donostiara joan da.', es: 'Ane ha ido a Donostia.' },
        },
        {
          ruleId: 'decl-nora',
          titleEs: 'NORA: «-ra» es adónde',
          textEs: 'El lugar al que vas lleva «-ra».',
          example: { eu: 'Donostiara', es: 'a Donostia' },
        },
      ],
    },
    {
      area: 'Sintaxis',
      points: [
        {
          ruleId: 'orac-verbo-al-final',
          titleEs: 'El verbo, al final',
          textEs: 'El orden neutro es: quién, qué y, al final, el verbo.',
          example: { eu: 'Nik liburua irakurri dut.', es: 'Yo he leído el libro.' },
        },
        {
          ruleId: 'num-bat-detras',
          titleEs: '«bat» va detrás',
          textEs: '«un» y «una» se dicen «bat», y van después del nombre.',
          example: { eu: 'liburu bat', es: 'un libro' },
        },
      ],
    },
    {
      area: 'Escritura y pronunciación',
      points: [
        {
          ruleId: 'decl-e-epentetica',
          titleEs: 'Tras consonante, «-ek»',
          textEs: 'Una «e» hace de puente con la «-k»: Miren + k.',
          example: { eu: 'Mirenek', es: 'Miren (quien actúa)' },
        },
        {
          ruleId: 'orto-r-final',
          titleEs: '«Ander» con «-ek» lleva dos erres',
          textEs: 'La r fuerte del final se escribe una vez, pero se duplica al añadir una terminación que empieza por vocal.',
          example: { eu: 'Anderrek', es: 'Ander (quien actúa)' },
        },
      ],
    },
  ],
  reviewCardIds: [
    'estructura:mirenek-liburua',
    'estructura:anderrek-ura',
    'estructura:anek-sagarra',
    'estructura:ane-donostiara',
    'estructura:ikasleak-ariketa',
    'estructura:gizona-etorri',
    'estructura:nik-kafea',
    ...[21, 35, 40, 57, 80, 99].map((n) => `expresion:zenbakia-${n}`),
  ],
};
