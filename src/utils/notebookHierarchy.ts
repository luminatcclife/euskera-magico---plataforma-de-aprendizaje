/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Jerarquía Modular del Cuaderno de Aprendizaje de «Euskera mágico».
 * Analiza la división anterior y proporciona una taxonomía modular con etiquetas y búsqueda.
 */

export interface NotebookArea {
  id: number;
  nameEu: string;
  nameEs: string;
  themeColor: string;
  textColor: string;
  bgTint: string;
  borderColor: string;
  description: string;
}

export const NOTEBOOK_AREAS: NotebookArea[] = [
  {
    id: 1,
    nameEu: 'Fonetika eta ahoskera',
    nameEs: 'Fonética y pronunciación',
    themeColor: '#2B6CB0', // mar
    textColor: '#FFFFFF',
    bgTint: '#EBF4FF',
    borderColor: '#93C5FD',
    description: 'Sibilantes vascas (s, z, x, ts, tz, tx), acentuación, entonación batua y guía fonética práctica.'
  },
  {
    id: 2,
    nameEu: 'Mekanika eta atzizkiak',
    nameEs: 'Mecánica y sufijos',
    themeColor: '#2D5D46', // accent
    textColor: '#FFFFFF',
    bgTint: '#F0FDF4',
    borderColor: '#86EFAC',
    description: 'Aglutinación, casos de declinación (NOR, NORK, NORI, NON, NORA...), armonía de vocales y el caso ergativo.'
  },
  {
    id: 3,
    nameEu: 'Formulak eta esapideak',
    nameEs: 'Fórmulas y expresiones',
    themeColor: '#C04A38', // brand
    textColor: '#FFFFFF',
    bgTint: '#FEF2F2',
    borderColor: '#FCA5A5',
    description: 'Saludos cotidianos, cortesía, frases hechas, conectores conversacionales y fórmulas de supervivencia.'
  },
  {
    id: 4,
    nameEu: 'Lexikoa eta erroak',
    nameEs: 'Léxico y raíces',
    themeColor: '#D9822B', // sun
    textColor: '#FFFFFF',
    bgTint: '#FFFBEB',
    borderColor: '#FDE68A',
    description: 'Vocabulario esencial por familias semánticas, raíces, sistema numérico vigesimal y falsos amigos.'
  },
  {
    id: 5,
    nameEu: 'Aditz laborategia',
    nameEs: 'Laboratorio de verbos',
    themeColor: '#1C1B1A', // ink
    textColor: '#FFFFFF',
    bgTint: '#F5F5F4',
    borderColor: '#D6D3D1',
    description: 'Verbos sintéticos (izan, ukan, egon, joan, etorri), tiempos verbales, el sistema alocutivo y oraciones compuestas.'
  }
];

export type DocumentType = 
  | 'teoria' 
  | 'ejercicios-a4' 
  | 'diario-clase' 
  | 'tabla-referencia' 
  | 'tarjeta-vocabulario';

export interface NotebookDocument {
  id: string;
  titleEu: string;
  titleEs: string;
  areaId: number;
  docType: DocumentType;
  docTypeLabel: string;
  tags: string[];
  level: 'A1.1' | 'A1.2' | 'A2';
  summary: string;
  printableSheetId: string;
  lastUpdated: string;
  wordCount?: number;
  sampleWords?: { eu: string; pron: string; es: string }[];
  fillBlankExercises?: { question: string; answer: string; hint: string }[];
}

export const NOTEBOOK_DOCUMENTS: NotebookDocument[] = [
  {
    id: 'doc-01',
    titleEu: 'NORK kasua: Ergatiboaren oinarriak',
    titleEs: 'El caso NORK: Fundamentos del ergativo y marca -k',
    areaId: 2,
    docType: 'teoria',
    docTypeLabel: 'Ficha de teoría',
    tags: ['ergatiboa', 'nork', 'declinaciones', 'sufijos', 'gramatika-batua'],
    level: 'A1.1',
    summary: 'Explicación clara de por qué el sujeto de un verbo transitivo lleva la marca -k en euskera y cómo cambia según termine en vocal o consonante.',
    printableSheetId: 'sheet-ergatiboa-teoria',
    lastUpdated: '11/11/2026',
    sampleWords: [
      { eu: 'Mirenek', pron: 'mi-ré-nek', es: 'Miren (como sujeto transitivo)' },
      { eu: 'Gizonak', pron: 'gi-só-nak', es: 'El hombre (como sujeto transitivo)' },
      { eu: 'Neskak', pron: 'nes-kak', es: 'La chica (como sujeto transitivo)' }
    ],
    fillBlankExercises: [
      { question: 'Ander___ liburua erosi du. (Ander)', answer: 'rek', hint: 'Termina en -r: añade -ek y la -r se escribe doble (Anderrek)' },
      { question: 'Miren___ kafesnea edaten du. (Miren)', answer: 'ek', hint: 'Nombre propio terminado en consonante' },
      { question: 'Amaia___ sagarra jaten du. (Amaia)', answer: 'k', hint: 'Nombre propio terminado en vocal: añade -k' }
    ]
  },
  {
    id: 'doc-02',
    titleEu: 'Agurrak eta adeitasunezko esapideak',
    titleEs: 'Fórmulas de saludo y expresiones de cortesía',
    areaId: 3,
    docType: 'ejercicios-a4',
    docTypeLabel: 'Hoja de ejercicios A4',
    tags: ['agurrak', 'kaixo', 'adeitasuna', 'oinarrizkoa', 'ahoskera'],
    level: 'A1.1',
    summary: 'Guía de los saludos diarios (Egun on, Arratsalde on, Gabon, Gero arte) con plantilla de ejercicios para rellenar a mano.',
    printableSheetId: 'sheet-agurrak-ejercicios',
    lastUpdated: '10/11/2026',
    sampleWords: [
      { eu: 'Kaixo!', pron: 'kái-sho', es: '¡Hola!' },
      { eu: 'Egun on', pron: 'e-gún on', es: 'Buenos días' },
      { eu: 'Arratsalde on', pron: 'a-rra-tsál-de on', es: 'Buenas tardes' },
      { eu: 'Gabon', pron: 'ga-bón', es: 'Buenas noches' },
      { eu: 'Eskerrik asko', pron: 'es-ké-rrik ás-ko', es: 'Muchas gracias' }
    ],
    fillBlankExercises: [
      { question: 'Por la mañana al entrar saludamos: "_____ on"', answer: 'Egun', hint: 'Palabra que significa día' },
      { question: 'Para decir gracias de corazón: "Eskerrik ____"', answer: 'asko', hint: 'Significa mucho/muchas' },
      { question: 'Para despedirnos hasta luego: "Gero ____"', answer: 'arte', hint: 'Significa hasta' }
    ]
  },
  {
    id: 'doc-03',
    titleEu: 'Zenbaki vigesimalak: 1etik 100era',
    titleEs: 'Sistema vigesimal vasco: De 1 a 100 por bloques de 20',
    areaId: 4,
    docType: 'tabla-referencia',
    docTypeLabel: 'Tabla de referencia rápida',
    tags: ['zenbakiak', 'vigesimal', 'hogei', 'berrogei', 'lexikoa'],
    level: 'A1.1',
    summary: 'El fascinante sistema de conteo por veintenas: 35 (hogeita hamabost), 57 (berrogeita hamazazpi), 80 (laurogei).',
    printableSheetId: 'sheet-zenbakiak-tabla',
    lastUpdated: '09/11/2026',
    sampleWords: [
      { eu: 'Hogei', pron: 'o-gé-i', es: 'Veinte (1x20)' },
      { eu: 'Hogeita hamabost', pron: 'o-gei-ta a-ma-bóst', es: 'Treinta y cinco (20 + 15)' },
      { eu: 'Berrogei', pron: 'be-rro-gé-i', es: 'Cuarenta (2x20)' },
      { eu: 'Berrogeita hamazazpi', pron: 'be-rro-gei-ta a-ma-sás-pi', es: 'Cincuenta y siete (40 + 17)' }
    ]
  },
  {
    id: 'doc-04',
    titleEu: 'Sibilanteen ahoskera mapa: S vs Z vs X',
    titleEs: 'Mapa de sibilantes vascas: S, Z, X y sus africadas TS, TZ, TX',
    areaId: 1,
    docType: 'teoria',
    docTypeLabel: 'Guía fonética con audio',
    tags: ['sibilanteak', 'fonetika', 'ahoskera', 'txori', 'zuri'],
    level: 'A1.1',
    summary: 'Distinción fonética entre la s apical (s), la z dorsal (z), la x palatal (sh) y las tres africadas correlativas.',
    printableSheetId: 'sheet-sibilanteak-fonetika',
    lastUpdated: '08/11/2026',
    sampleWords: [
      { eu: 'Zuri', pron: 'su-ri (dorsal suave)', es: 'Blanco' },
      { eu: 'Xuri', pron: 'shu-ri (palatal suave)', es: 'Blanquito / cariñoso' },
      { eu: 'Txori', pron: 'cho-ri (africada como ch)', es: 'Pájaro' },
      { eu: 'Itsaso', pron: 'i-tsa-so', es: 'Mar' }
    ]
  },
  {
    id: 'doc-05',
    titleEu: 'Aditz laguntzaileak: NOR vs NOR-NORK orainaldian',
    titleEs: 'Verbos auxiliares: NOR (izan) frente a NOR-NORK (ukan)',
    areaId: 5,
    docType: 'tabla-referencia',
    docTypeLabel: 'Tabla de conjugación sintética',
    tags: ['aditzak', 'izan', 'ukan', 'orainaldia', 'nor-nork'],
    level: 'A1.2',
    summary: 'Tabla comparativa esencial: cuándo usar "naiz, da, gara" (intransitivo) y cuándo usar "dut, du, dugu" (transitivo con objeto directo).',
    printableSheetId: 'sheet-aditzak-taula',
    lastUpdated: '07/11/2026',
    sampleWords: [
      { eu: 'Ni ikaslea naiz', pron: 'ni i-kas-le-a nais', es: 'Yo soy estudiante' },
      { eu: 'Nik euskera ikasten dut', pron: 'nik eus-ke-ra i-kas-ten dut', es: 'Yo estudio euskera' },
      { eu: 'Guk liburua dugu', pron: 'guk li-bu-ru-a du-gu', es: 'Nosotros tenemos el libro' }
    ]
  },
  {
    id: 'doc-06',
    titleEu: 'Diario de clase imprimible: Txantiloi orokorra',
    titleEs: 'Plantilla de Diario de clase para toma de apuntes y seguimiento',
    areaId: 2,
    docType: 'diario-clase',
    docTypeLabel: 'Plantilla de seguimiento A4',
    tags: ['diario-clase', 'inprimagarria', 'apunteak', 'jarraipena'],
    level: 'A1.1',
    summary: 'Plantilla oficial de Diario de clase en formato A4: fecha, tema del día, puntos clave, vocabulario nuevo y espacio de anotaciones a mano.',
    printableSheetId: 'sheet-diario-clase',
    lastUpdated: '11/11/2026'
  }
];

/**
 * Buscador inteligente y filtrado por área, tipo de documento y etiquetas
 */
export function filterNotebookDocuments(
  docs: NotebookDocument[],
  query: string,
  selectedAreaId: number | null,
  selectedDocType: DocumentType | null,
  selectedTag: string | null
): NotebookDocument[] {
  const q = query.trim().toLowerCase();

  return docs.filter(doc => {
    // Filtro por área
    if (selectedAreaId !== null && doc.areaId !== selectedAreaId) {
      return false;
    }

    // Filtro por tipo de documento
    if (selectedDocType !== null && doc.docType !== selectedDocType) {
      return false;
    }

    // Filtro por etiqueta
    if (selectedTag && !doc.tags.includes(selectedTag)) {
      return false;
    }

    // Búsqueda en texto libre (título eu, título es, resumen, etiquetas, palabras de ejemplo)
    if (q) {
      const matchTitleEu = doc.titleEu.toLowerCase().includes(q);
      const matchTitleEs = doc.titleEs.toLowerCase().includes(q);
      const matchSummary = doc.summary.toLowerCase().includes(q);
      const matchTags = doc.tags.some(t => t.toLowerCase().includes(q));
      const matchWords = doc.sampleWords?.some(w => 
        w.eu.toLowerCase().includes(q) || 
        w.es.toLowerCase().includes(q) || 
        w.pron.toLowerCase().includes(q)
      ) || false;

      return matchTitleEu || matchTitleEs || matchSummary || matchTags || matchWords;
    }

    return true;
  });
}
