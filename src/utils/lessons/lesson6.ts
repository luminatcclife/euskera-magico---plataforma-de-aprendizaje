/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Clase 6 · Nire lehen elkarrizketa · La tarea que cierra el bloque 1.
 * Contenido: especificaciones/2027-01-01_clase_6.md · La conversación con el tutor: conversation6.ts
 *
 * «Ez dut ulertzen» y «Bilbokoa naiz» se dan como frases hechas: «dut» llega en el bloque 2 y -ko es de A2.
 */

import { checkEreOrder, checkEzOrder } from '../negation';
import { checkPersonVerb } from '../personAgreement';
import { checkBatOrder } from '../quantities';
import { GOALS_6, openLesson6, respondLesson6 } from './conversation6';
import { checkOpeningSigns, removeOpeningSigns } from './signs';
import type { ClassLesson } from './types';

const PRODUCTION: ClassLesson['production'] = [
  {
    id: 'c6-prod-1',
    promptEs: 'Te preguntan «Nongoa zara?». Escribe en euskera: «Soy de Bilbao».',
    thinkStepsEs: [
      '¿Cómo se llama Bilbao en euskera?',
      '¿Qué le añado al nombre para decir de dónde soy?',
      '¿Dónde va el verbo?',
    ],
    accepted: ['Bilbokoa naiz', 'Ni Bilbokoa naiz'],
    marked: [
      { forms: ['Bilbotarra naiz', 'Ni bilbotarra naiz'], commentEs: 'También se dice: es «bilbaíno, bilbaína». En la clase usamos «Bilbokoa naiz.»' },
      { forms: ['Ni naiz Bilbokoa', 'Naiz Bilbokoa'], commentEs: 'Existe, pero destaca otra cosa. El orden de la clase es «Bilbokoa naiz.»' },
      { forms: ['Bilbaokoa naiz', 'Ni Bilbaokoa naiz'], commentEs: 'Se entiende. En euskera, el nombre oficial es «Bilbo»: «Bilbokoa naiz.»' },
    ],
    hintsEs: ['El verbo va al final, como en «Ikaslea naiz».', '«Bilbao» es «Bilbo». Para «de Bilbao», añádele -koa.'],
    explanationEs: 'Bilbokoa naiz. Con «ni» delante también vale.',
  },
  {
    id: 'c6-prod-2',
    promptEs: 'Te hablan muy rápido. Escribe en euskera: «Perdona, no entiendo».',
    thinkStepsEs: [
      'Son dos partes: primero me disculpo, después digo qué me pasa.',
      '¿Dónde va el «no» respecto al verbo?',
      'La digo en voz alta antes de escribirla.',
    ],
    accepted: ['Barkatu, ez dut ulertzen'],
    marked: [
      { forms: ['Ez dut ulertzen'], commentEs: 'Bien. Con «Barkatu» delante suena más amable: «Barkatu, ez dut ulertzen.»' },
      { forms: ['Barkatu, nik ez dut ulertzen', 'Nik ez dut ulertzen'], commentEs: 'También es correcta: «nik» es «yo», y con «dut» se puede quitar.' },
      { forms: ['Barkatu, ez dizut ulertzen', 'Barkatu, ez dizut ulertu'], commentEs: 'Bien: es «no te entiendo» o «no te he entendido». En la clase usamos «Barkatu, ez dut ulertzen.»' },
    ],
    hintsEs: ['Son cuatro palabras. La primera llama la atención con amabilidad.', '«Perdona» es «barkatu». Después, «ez» y «dut» van juntos.'],
    explanationEs: 'Barkatu, ez dut ulertzen. «Ez» va pegado al verbo, como en «ez naiz».',
  },
  {
    id: 'c6-prod-3',
    promptEs: 'Entras en un bar. Escribe en euskera: «Un café, por favor».',
    thinkStepsEs: [
      '¿Qué número hay detrás de «un»?',
      '¿Ese número va delante o detrás del nombre?',
      'Falta pedirlo con amabilidad. ¿Qué palabra era?',
    ],
    accepted: ['Kafe bat, mesedez'],
    marked: [
      { forms: ['Mesedez, kafe bat'], commentEs: 'También vale. Lo de la clase es «Kafe bat, mesedez.»' },
      { forms: ['Kafea, mesedez'], commentEs: 'También se pide así. Para «un café», con «bat»: «Kafe bat, mesedez.»' },
    ],
    hintsEs: ['«Uno» va detrás del nombre, como en «etxe bat».', '«Café» es «kafe» y «por favor», «mesedez».'],
    explanationEs: 'Kafe bat, mesedez. «Bat» detrás, como en la clase 4.',
  },
];

export const LESSON_6: ClassLesson = {
  id: 'c6',
  number: 6,
  titleEu: 'Nire lehen elkarrizketa',
  titleEs: 'Mi primera conversación',
  minutes: { inicio: '4 min', input: '9 min', forma: '9 min', tarea: '9 min', retro: '3 min', cierre: '3 min' },
  introEs:
    'Hoy juntas todo lo anterior en una conversación de verdad. Lo nuevo son frases de rescate: decir de dónde eres, pedir, dar las gracias y avisar de que no entiendes.',
  objectiveIds: ['obj-elkarrizketa'],
  retrieval: [
    {
      id: 'c6-rec-1',
      promptEs: 'Ander dice: «Ni ez naiz irakaslea.» Tú tampoco lo eres. ¿Qué contestas?',
      options: [
        { id: 'a', label: 'Ni ere ez.', isCorrect: true },
        { id: 'b', label: 'Ni ere bai.', isCorrect: false },
        { id: 'c', label: 'Ere ni ez.', isCorrect: false },
      ],
      hintEs: 'Ander ha dicho un no: tu respuesta termina igual.',
      explanationEs: '«Ni ere ez»: yo tampoco. «Ere» va detrás de «ni».',
    },
    {
      id: 'c6-rec-2',
      promptEs: '¿Cómo se dice «no soy médica»?',
      options: [
        { id: 'a', label: 'Ez medikua naiz.', isCorrect: false },
        { id: 'b', label: 'Medikua naiz ez.', isCorrect: false },
        { id: 'c', label: 'Ez naiz medikua.', isCorrect: true },
      ],
      hintEs: '«Ez» se lleva el verbo consigo.',
      explanationEs: '«Ez» y «naiz», juntos. Hoy verás que pasa lo mismo con otro verbo.',
    },
  ],
  retrievalOnlyOnRepeat: false,
  keyExpressions: [
    {
      titleEs: 'De dónde eres',
      introEs: 'Una pregunta y su respuesta. Apréndelas enteras: la regla del final -koa llega más adelante.',
      items: [
        { eu: 'Nongoa zara?', es: '¿De dónde eres?', useEs: '«Nongoa» es «de dónde» y «zara», «eres»' },
        { eu: 'Bilbokoa naiz.', es: 'Soy de Bilbao.', useEs: '«Bilbo» es Bilbao. Con -koa, «de Bilbao»' },
        { eu: 'Donostiakoa naiz.', es: 'Soy de San Sebastián.', useEs: '«Donostia» es San Sebastián' },
      ],
      noteEs: 'Algunas ciudades terminan en -goa: «Madrilgoa naiz» (soy de Madrid).',
    },
    {
      titleEs: 'Cuando no entiendes',
      introEs: 'Te va a pasar, y es normal. Con estas tres frases sigues hablando en euskera en vez de pasarte al castellano.',
      items: [
        { eu: 'Barkatu', es: 'Perdona', useEs: 'Para disculparte o para llamar la atención' },
        { eu: 'Ez dut ulertzen.', es: 'No entiendo.', useEs: '«Ulertzen» es «entender». Cómo funciona «dut» lo verás más adelante' },
        { eu: 'Poliki, mesedez.', es: 'Despacio, por favor.', useEs: '«Poliki» es «despacio» y «mesedez», «por favor»' },
      ],
    },
    {
      titleEs: 'Pedir y dar las gracias',
      introEs: 'Lo justo para tomarte un café con alguien.',
      items: [
        { eu: 'Kafe bat nahi duzu?', es: '¿Quieres un café?', useEs: '«Nahi duzu» es «quieres». «Bat» va detrás, como en «etxe bat»' },
        { eu: 'Kafe bat, mesedez.', es: 'Un café, por favor.', useEs: 'Para pedirlo' },
        { eu: 'Eskerrik asko', es: 'Muchas gracias', useEs: 'Para aceptar, «Bai, eskerrik asko». Para rechazar, «Ez, eskerrik asko»' },
        { eu: 'Ez horregatik', es: 'De nada', useEs: 'Contesta a quien te da las gracias' },
      ],
    },
  ],
  modelText: {
    titleEu: 'Kafe bat nahi duzu?',
    titleEs: '¿Quieres un café?',
    introEs: 'Amaia y Jon no se conocen. Es la conversación que vas a tener tú después. Escúchala y léela.',
    sentences: [
      {
        id: 'c6-t1',
        speaker: 'Amaia',
        eu: 'Kaixo! Ni Amaia naiz. Eta zu?',
        es: '¡Hola! Yo soy Amaia. ¿Y tú?',
        words: [
          { eu: 'Kaixo!', es: 'hola' },
          { eu: 'Ni', es: 'yo' },
          { eu: 'Amaia', es: 'Amaia (nombre)' },
          { eu: 'naiz.', es: 'soy' },
          { eu: 'Eta', es: 'y' },
          { eu: 'zu?', es: 'tú' },
        ],
        explainEs: 'Saludo de la clase 1 y nombre de la clase 2. Esta línea ya es tuya.',
      },
      {
        id: 'c6-t2',
        speaker: 'Jon',
        eu: 'Ni Jon naiz. Nongoa zara?',
        es: 'Yo soy Jon. ¿De dónde eres?',
        words: [
          { eu: 'Ni', es: 'yo' },
          { eu: 'Jon', es: 'Jon (nombre)' },
          { eu: 'naiz.', es: 'soy' },
          { eu: 'Nongoa', es: 'de dónde' },
          { eu: 'zara?', es: 'eres' },
        ],
        explainEs: 'Jon contesta y hace una pregunta nueva. Son dos palabras: «de dónde» y «eres».',
      },
      {
        id: 'c6-t3',
        speaker: 'Amaia',
        eu: 'Bilbokoa naiz. Eta zu?',
        es: 'Soy de Bilbao. ¿Y tú?',
        words: [
          { eu: 'Bilbokoa', es: 'de Bilbao' },
          { eu: 'naiz.', es: 'soy' },
          { eu: 'Eta', es: 'y' },
          { eu: 'zu?', es: 'tú' },
        ],
        explainEs: 'Lo que en castellano son dos palabras, «de Bilbao», en euskera es una sola: Bilbo + koa.',
        whyEs: 'La -a del final es la misma de «irakaslea». Al pie de la letra, «Bilbokoa» es «la de Bilbao» o «el de Bilbao».',
      },
      {
        id: 'c6-t4',
        speaker: 'Jon',
        eu: 'Ni ere bai! Kafe bat nahi duzu?',
        es: '¡Yo también! ¿Quieres un café?',
        words: [
          { eu: 'Ni', es: 'yo' },
          { eu: 'ere', es: 'también' },
          { eu: 'bai!', es: 'sí' },
          { eu: 'Kafe', es: 'café' },
          { eu: 'bat', es: 'uno' },
          { eu: 'nahi', es: 'querer' },
          { eu: 'duzu?', es: 'tienes' },
        ],
        explainEs: 'Jon también es de Bilbao, y la invita. «Nahi duzu» va junto y quiere decir «quieres».',
        whyEs: '«Duzu» es el de «Nola duzu izena?», de la clase 2. Por eso no hace falta decir «tú».',
      },
      {
        id: 'c6-t5',
        speaker: 'Amaia',
        eu: 'Barkatu, ez dut ulertzen. Poliki, mesedez.',
        es: 'Perdona, no entiendo. Despacio, por favor.',
        words: [
          { eu: 'Barkatu,', es: 'perdona' },
          { eu: 'ez', es: 'no' },
          { eu: 'dut', es: 'verbo de «tener» y «haber» (lo verás más adelante)' },
          { eu: 'ulertzen.', es: 'entender' },
          { eu: 'Poliki,', es: 'despacio' },
          { eu: 'mesedez.', es: 'por favor' },
        ],
        explainEs: 'Amaia no lo ha pillado y lo dice sin salir del euskera. Por ahora, «ez dut ulertzen» es una frase hecha: «no entiendo».',
        whyEs: 'Fíjate en «ez dut»: «ez» va pegado al verbo, igual que en «ez naiz».',
      },
      {
        id: 'c6-t6',
        speaker: 'Jon',
        eu: 'Kafe bat nahi duzu?',
        es: '¿Quieres un café?',
        words: [
          { eu: 'Kafe', es: 'café' },
          { eu: 'bat', es: 'uno' },
          { eu: 'nahi', es: 'querer' },
          { eu: 'duzu?', es: 'tienes' },
        ],
        explainEs: 'La misma pregunta, más despacio. Ha funcionado.',
      },
      {
        id: 'c6-t7',
        speaker: 'Amaia',
        eu: 'Bai, eskerrik asko!',
        es: '¡Sí, muchas gracias!',
        words: [
          { eu: 'Bai,', es: 'sí' },
          { eu: 'eskerrik', es: 'gracias' },
          { eu: 'asko!', es: 'mucho' },
        ],
        explainEs: 'Acepta dando las gracias. Para decir que no, cambia solo la primera palabra: «Ez, eskerrik asko».',
      },
      {
        id: 'c6-t8',
        speaker: 'Jon',
        eu: 'Ez horregatik!',
        es: '¡De nada!',
        words: [
          { eu: 'Ez', es: 'no' },
          { eu: 'horregatik!', es: 'por eso' },
        ],
        explainEs: 'La respuesta a «eskerrik asko». Al pie de la letra es «no por eso», parecido a «no hay de qué».',
      },
    ],
  },
  comprehension: [
    {
      id: 'c6-comp-1',
      promptEs: '¿De dónde es Jon?',
      options: [
        { id: 'a', label: 'De San Sebastián', isCorrect: false },
        { id: 'b', label: 'De Bilbao', isCorrect: true },
        { id: 'c', label: 'No lo dice', isCorrect: false },
      ],
      hintEs: 'Amaia dice de dónde es ella. ¿Qué contesta Jon justo después?',
      explanationEs: 'Amaia es de Bilbao y Jon dice «Ni ere bai!»: él también.',
    },
    {
      id: 'c6-comp-2',
      promptEs: '¿Por qué repite Jon la pregunta?',
      options: [
        { id: 'a', label: 'Porque Amaia ha dicho que no', isCorrect: false },
        { id: 'b', label: 'Porque Amaia no le ha entendido', isCorrect: true },
        { id: 'c', label: 'Porque quiere dos cafés', isCorrect: false },
      ],
      hintEs: 'Mira lo que dice ella justo antes: «ez dut ulertzen».',
      explanationEs: 'Amaia avisa de que no entiende y le pide que hable despacio.',
    },
    {
      id: 'c6-comp-3',
      promptEs: '¿Quiere Amaia un café?',
      options: [
        { id: 'a', label: 'Sí', isCorrect: true },
        { id: 'b', label: 'No', isCorrect: false },
        { id: 'c', label: 'No contesta', isCorrect: false },
      ],
      hintEs: 'Su última respuesta empieza por «Bai».',
      explanationEs: '«Bai, eskerrik asko!»: sí, muchas gracias.',
    },
  ],
  formTitleEs: '¿Su o zu? Una letra cambia la palabra',
  discovery: {
    id: 'c6-descubrir',
    promptEs: 'Compara «su» y «zu», «hasi» y «hazi». ¿Qué pasa al cambiar la s por la z?',
    table: {
      captionEs: 'Parejas que solo se diferencian en una letra',
      headersEs: ['Con s', 'Significa', 'Con z', 'Significa'],
      rows: [
        [
          { text: 'su', lang: 'eu', strong: 's' },
          { text: 'fuego', lang: 'es' },
          { text: 'zu', lang: 'eu', strong: 'z' },
          { text: 'tú', lang: 'es' },
        ],
        [
          { text: 'hasi', lang: 'eu', strong: 's' },
          { text: 'empezar', lang: 'es' },
          { text: 'hazi', lang: 'eu', strong: 'z' },
          { text: 'crecer', lang: 'es' },
        ],
      ],
    },
    options: [
      { id: 'a', label: 'Nada: se puede escribir de las dos maneras', isCorrect: false },
      { id: 'b', label: 'Cambia la palabra entera', isCorrect: true },
      { id: 'c', label: 'La palabra pasa a ser plural', isCorrect: false },
    ],
    hintEs: 'Lee la fila de «su» y «zu»: ¿significan lo mismo?',
    explanationEs: '«Eta su?» sería «¿y fuego?». La s y la z son dos letras y dos sonidos distintos.',
    noticeEs: 'No tienes que aprender «hasi» y «hazi» hoy. Solo sirven para ver que no es un caso suelto.',
  },
  ruleCard: {
    titleEs: 'Tres salidas para no quedarte sin palabras',
    points: [
      { labelEs: 'Si no entiendes, dilo', exampleEu: 'Barkatu, ez dut ulertzen.', detailEs: '«Ez» pegado al verbo, como en «ez naiz». Después puedes pedir «Poliki, mesedez.»' },
      { labelEs: 'Si te ofrecen algo', exampleEu: 'Bai, eskerrik asko. / Ez, eskerrik asko.', detailEs: 'Un «bai» o un «ez» solos se entienden. Con «eskerrik asko» suenan amables.' },
      { labelEs: 'Si pides algo', exampleEu: 'Kafe bat, mesedez.', detailEs: '«Mesedez» acompaña a lo que pides. Te dirán «eskerrik asko» y tú, «ez horregatik».' },
    ],
    formsCaptionEs: 'Soy de…',
    forms: [
      { caseEs: 'Bilbao', exampleEu: 'Bilbokoa naiz.' },
      { caseEs: 'San Sebastián', exampleEu: 'Donostiakoa naiz.' },
      { caseEs: 'Vitoria', exampleEu: 'Gasteizkoa naiz.' },
      { caseEs: 'Pamplona', exampleEu: 'Iruñekoa naiz.' },
      { caseEs: 'Madrid', exampleEu: 'Madrilgoa naiz.' },
    ],
    extendedEs: [
      'Tras n o l, lo habitual es -goa: «Madrilgoa», «Irungoa». También se usa «Irunekoa».',
      'Oirás también «bilbotarra» o «donostiarra», como «bilbaíno» y «donostiarra» en castellano.',
      'En buena parte de Bizkaia, la s y la z ya suenan igual al hablar. Al escribir se distinguen siempre, y en la pronunciación cuidada se recomienda distinguirlas.',
      '«Mila esker» también es «muchas gracias»: al pie de la letra, «mil gracias».',
    ],
  },
  sounds: [
    { letter: 's', howEs: 'Con la punta de la lengua hacia arriba, como la s del norte de España.', words: ['su', 'sei'] },
    { letter: 'z', howEs: 'Con la lengua plana detrás de los dientes. Nunca como la z de «zapato».', words: ['zu', 'zara'] },
  ],
  practice: [
    {
      id: 'c6-p1',
      promptEs: 'Alguien te dice «Eskerrik asko!». ¿Qué contestas?',
      thinkStepsEs: [
        '¿Qué me acaban de decir? Lo paso al castellano.',
        '¿Qué contesto yo en castellano cuando me dicen eso?',
      ],
      options: [
        { id: 'a', label: 'Mesedez', isCorrect: false },
        { id: 'b', label: 'Barkatu', isCorrect: false },
        { id: 'c', label: 'Ez horregatik', isCorrect: true },
      ],
      hintEs: 'Buscas «de nada». Una de las tres empieza por «no».',
      explanationEs: '«Ez horregatik» es «de nada».',
    },
    {
      id: 'c6-p2',
      promptEs: 'Te preguntan «Nongoa zara?». ¿Qué respuesta contesta a eso?',
      thinkStepsEs: [
        '¿Qué quiere saber quien pregunta «nongoa»?',
        'Paso cada opción al castellano. ¿Cuál contesta a eso?',
      ],
      options: [
        { id: 'a', label: 'Ikaslea naiz.', isCorrect: false },
        { id: 'b', label: 'Donostiakoa naiz.', isCorrect: true },
        { id: 'c', label: 'Ni Ane naiz.', isCorrect: false },
      ],
      hintEs: '«Nongoa» pregunta por un sitio, no por el nombre ni por la ocupación.',
      explanationEs: '«Donostiakoa naiz»: soy de San Sebastián. Las otras dos son correctas, pero contestan a otra cosa.',
    },
    {
      id: 'c6-p3',
      promptEs: 'Completa: «Barkatu, ez ___ ulertzen».',
      thinkStepsEs: [
        '¿Qué quiero decir con la frase entera? La paso al castellano.',
        'Recuerdo cómo era en la conversación y la digo en voz alta.',
      ],
      options: [
        { id: 'a', label: 'dut', isCorrect: true },
        { id: 'b', label: 'naiz', isCorrect: false },
        { id: 'c', label: 'da', isCorrect: false },
      ],
      hintEs: '«Naiz» es «soy» y «da», «es». Aquí no va ninguno de los dos.',
      explanationEs: '«Ez dut ulertzen»: no entiendo.',
    },
    {
      id: 'c6-p4',
      promptEs: 'Quieres devolver la pregunta: «¿y tú?». ¿Cómo lo escribes?',
      thinkStepsEs: [
        'Leo las tres despacio, letra a letra. ¿En qué se diferencian?',
        '¿Qué significa cada una? Recuerdo las parejas de la tabla.',
      ],
      options: [
        { id: 'a', label: 'Eta su?', isCorrect: false },
        { id: 'b', label: 'Eta zu?', isCorrect: true },
        { id: 'c', label: 'Eta sei?', isCorrect: false },
      ],
      hintEs: 'Una es «¿y fuego?» y otra, «¿y seis?».',
      explanationEs: '«Zu», con z, es «tú».',
    },
  ],
  production: PRODUCTION,
  extension: {
    id: 'c6-reto',
    promptEs: 'Junta tres clases. ¿Cómo se dice «Ane tampoco es de Bilbao»?',
    options: [
      { id: 'a', label: 'Ane ere ez da Bilbokoa.', isCorrect: true },
      { id: 'b', label: 'Ane ere Bilbokoa ez.', isCorrect: false },
      { id: 'c', label: 'Ere Ane ez da Bilbokoa.', isCorrect: false },
    ],
    hintEs: '«Ere» va detrás de Ane, y «ez» necesita su verbo al lado.',
    explanationEs: '«Ane ere» es «también Ane» y «ez da Bilbokoa», «no es de Bilbao».',
  },
  evidenceItemIds: ['c6-rec-1', 'c6-rec-2', 'c6-p1', 'c6-p2', 'c6-p3', 'c6-p4', ...PRODUCTION.map((p) => p.id)],
  task: {
    titleEs: 'Mi primera conversación',
    instructionsEs:
      'Hoy eres tú: contesta con tus datos. Hacia la mitad te dirán algo que no has visto nunca. Está puesto a propósito: no lo busques, avisa de que no entiendes.',
    goalsTitleEs: 'En esta conversación:',
    goals: GOALS_6,
    doneEs: 'Has mantenido una conversación entera en euskera: te has presentado, has salido del apuro y has hablado de un café. Ahora revisa lo esencial de lo que has escrito.',
    placeholder: 'Ej.: Ondo, …',
    opening: openLesson6,
    respond: respondLesson6,
  },
  phrases: [
    { eu: 'Ondo, eta zu?', es: 'Bien, ¿y tú?', insert: 'Ondo, eta zu?' },
    { eu: 'Ni … naiz.', es: 'Yo soy…', insert: 'Ni … naiz.' },
    { eu: 'Bilbokoa naiz.', es: 'Soy de Bilbao.', insert: 'Bilbokoa naiz.' },
    { eu: 'Barkatu', es: 'perdona', insert: 'Barkatu' },
    { eu: 'Ez dut ulertzen.', es: 'No entiendo.', insert: 'Ez dut ulertzen.' },
    { eu: 'Poliki, mesedez.', es: 'Despacio, por favor.', insert: 'Poliki, mesedez.' },
    { eu: 'Kafe bat', es: 'un café', insert: 'Kafe bat' },
    { eu: 'eskerrik asko', es: 'muchas gracias', insert: 'eskerrik asko' },
    { eu: 'Agur!', es: '¡Adiós!', insert: 'Agur!' },
  ],
  usesErgative: false,
  checkSentence: (sentence) => {
    const text = removeOpeningSigns(sentence);
    return checkPersonVerb(text) ?? checkEreOrder(text) ?? checkEzOrder(text) ?? checkBatOrder(text) ?? checkOpeningSigns(sentence);
  },
  noCorrectionsEs:
    'No hay nada que ajustar. Hoy se revisa lo del bloque entero: que la persona y el verbo casen (ni – naiz), el sitio de «ez», «ere» y «bat», y los signos ? y !. Si tienes otras dudas, apúntalas en «Duda para luego».',
  help: {
    inicio: [
      'Primero, dos preguntas para recordar la clase 5. Fallar aquí también ayuda.',
      'Ejemplo de lo que dirás hoy: «Barkatu, ez dut ulertzen» (perdona, no entiendo).',
      'En castellano: hoy juntas saludo, nombre, ciudad y ocupación en una sola conversación, y aprendes a pedir y a dar las gracias.',
    ],
    input: [
      'Son frases cortas y hechas: apréndelas enteras, sin buscarles la regla.',
      'En «Frase a frase» tienes qué significa cada palabra. En la conversación, toca una palabra para ver qué significa o pulsa «Traducir» debajo de una frase para verla en castellano.',
      'En castellano: Amaia y Jon se presentan, los dos son de Bilbao y Jon la invita a un café. Ella no lo entiende a la primera y lo dice.',
    ],
    forma: [
      'Fíjate solo en una letra: s o z.',
      'Ejemplo: «zu» es «tú» y «su» es «fuego».',
      'En castellano: cambiar la s por la z da otra palabra, como «casa» y «caza» en buena parte de España.',
    ],
    tarea: [
      'Responde solo a lo último que te han dicho. No hace falta que pienses en lo que viene después.',
      'Si te atascas, usa lo de hoy: «Barkatu, ez dut ulertzen» o «Poliki, mesedez». Vale en cualquier momento, y te lo repetirán explicado.',
      'En castellano: di qué tal, tu nombre, tu ciudad y tu ocupación. Después avisa de que no entiendes, contesta al café y despídete.',
    ],
    retro: [
      'Mira el verbo: con «ni» va «naiz».',
      'Ejemplo: «Kafe bat», con «bat» detrás.',
      'En castellano: se revisa el orden y el verbo de lo que has escrito. Al segundo intento verás la forma correcta.',
    ],
    cierre: [
      'Elige cómo te ves con el objetivo. No cambia tu progreso.',
      'Ejemplo: si has necesitado ayuda a mitad de la conversación, puedes elegir «Casi».',
      'En castellano: pulsa «Terminar la clase». Has cerrado el primer bloque del curso.',
    ],
  },
  vocabulary: [
    { eu: 'nongoa', es: 'de dónde' },
    { eu: 'Bilbokoa', es: 'de Bilbao' },
    { eu: 'barkatu', es: 'perdona' },
    { eu: 'ez dut ulertzen', es: 'no entiendo' },
    { eu: 'poliki', es: 'despacio' },
    { eu: 'mesedez', es: 'por favor' },
    { eu: 'kafe bat', es: 'un café' },
    { eu: 'nahi duzu?', es: '¿quieres?' },
    { eu: 'eskerrik asko', es: 'muchas gracias' },
    { eu: 'ez horregatik', es: 'de nada' },
    { eu: 'su', es: 'fuego' },
  ],
  theory: [
    {
      area: 'Uso',
      points: [
        {
          ruleId: 'estilo-formulas',
          titleEs: 'Fórmulas para pedir, agradecer y disculparse',
          textEs: '«mesedez» es «por favor»; «eskerrik asko», «muchas gracias»; «ez horregatik», «de nada»; «barkatu», «perdona».',
          example: { eu: 'Kafe bat, mesedez.', es: 'Un café, por favor.' },
        },
      ],
    },
    {
      area: 'Gramática',
      points: [
        {
          ruleId: 'pronom-sujeto-omitido',
          titleEs: 'Sin «ni» se entiende igual',
          textEs: '«naiz» ya dice que hablas de ti. Por eso basta con la ciudad y el verbo.',
          example: { eu: 'Bilbokoa naiz.', es: 'Soy de Bilbao.' },
        },
      ],
    },
    {
      area: 'Sintaxis',
      points: [
        {
          ruleId: 'orac-negacion',
          titleEs: '«ez», pegado también a «dut»',
          textEs: 'Es lo mismo que en «ez naiz»: primero «ez», justo detrás el verbo y después lo demás.',
          example: { eu: 'Ez dut ulertzen.', es: 'No entiendo.' },
        },
      ],
    },
    {
      area: 'Escritura y pronunciación',
      points: [
        {
          ruleId: 'pron-s',
          titleEs: 'La s, con la punta de la lengua hacia arriba',
          textEs: 'La z va con la lengua plana detrás de los dientes. Si las cambias, cambia la palabra: «su» es «fuego» y «zu», «tú».',
          example: { eu: 'Eta zu?', es: '¿Y tú?' },
        },
      ],
    },
  ],
  reviewCardIds: [
    'expresion:nongoa-zara',
    'expresion:bilbokoa-naiz',
    'expresion:barkatu',
    'expresion:ez-dut-ulertzen',
    'expresion:kafe-bat-mesedez',
    'expresion:eskerrik-asko',
  ],
};
