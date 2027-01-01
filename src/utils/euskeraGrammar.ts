/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Reglas lingüísticas y gramática del Euskera Batua
 * Aglutinación, Declinaciones (Casos), Ergativo, Sistema Vigesimal y Verbos auxiliares.
 */

export interface ErgativeResult {
  root: string;
  isProperNoun: boolean;
  endsInVowel: boolean;
  suffix: string;
  result: string;
  ruleExplanation: string;
}

const VOWELS = ['a', 'e', 'i', 'o', 'u'];

/**
 * Pronombres, demostrativos y determinantes: su ergativo no se forma con la regla general.
 */
const PRONOUN_ERGATIVE_FORMS = new Map<string, string>([
  ['ni', 'nik'],
  ['hi', 'hik'],
  ['hura', 'hark'],
  ['gu', 'guk'],
  ['zu', 'zuk'],
  ['zuek', 'zuek'],
  ['haiek', 'haiek'],
  ['hau', 'honek'],
  ['hori', 'horrek'],
  ['hauek', 'hauek'],
  ['horiek', 'horiek'],
  ['nor', 'nork'],
  ['zer', 'zerk'],
  ['bat', 'batek'],
  ['batzuk', 'batzuek'],
]);

/**
 * La -r final del euskera es fuerte y se escribe doble al añadir un sufijo que empieza por vocal
 * (Ander -> Anderrek, txakur -> txakurrak). Estas pocas palabras tienen -r suave y no la duplican.
 */
const SOFT_FINAL_R_NOUNS = new Set(['ur', 'zur', 'paper', 'plater']);

function matchInitialCase(source: string, target: string): string {
  const first = source.charAt(0);
  const isCapitalized = first !== first.toLowerCase() && first === first.toUpperCase();
  return isCapitalized ? target.charAt(0).toUpperCase() + target.slice(1) : target;
}

function endsInStrongR(lower: string): boolean {
  return lower.endsWith('r') && !lower.endsWith('rr');
}

/**
 * Calcula la forma ergativa (NORK kasua: sujeto de verbo transitivo)
 * En euskera:
 * - Nombres propios que acaban en vocal: +k (Ane -> Anek)
 * - Nombres propios que acaban en consonante: +ek (Miren -> Mirenek)
 * - Nombres comunes en singular:
 *   - Si acaban en -a: -a + -ak = -ak (neska -> neskak)
 *   - Si acaban en consonante: +ak (gizon -> gizonak, mutil -> mutilak)
 *   - Si acaban en otra vocal distinta de a: +ak (mendi -> mendiak)
 * - Si la palabra acaba en -r, esta se duplica ante el sufijo (Ander -> Anderrek, txakur -> txakurrak)
 * - Los pronombres tienen forma propia (ni -> nik, hura -> hark, hau -> honek)
 */
export function calculateErgative(word: string, isProperNoun: boolean = false): ErgativeResult {
  const clean = word.trim();
  if (!clean) {
    return {
      root: '',
      isProperNoun,
      endsInVowel: false,
      suffix: '',
      result: '',
      ruleExplanation: 'Palabra vacía'
    };
  }

  const lower = clean.toLowerCase();
  const lastChar = lower.slice(-1);
  const endsInVowel = VOWELS.includes(lastChar);

  const pronounForm = PRONOUN_ERGATIVE_FORMS.get(lower);
  if (pronounForm) {
    const result = matchInitialCase(clean, pronounForm);
    if (pronounForm === lower) {
      return {
        root: clean,
        isProperNoun: false,
        endsInVowel,
        suffix: '= NOR',
        result,
        ruleExplanation: `«${clean}» tiene la misma forma en NOR y en NORK (${clean} -> ${result}).`
      };
    }
    const regularSuffix = pronounForm === `${lower}k` ? '-k' : pronounForm === `${lower}ek` ? '-ek' : null;
    return {
      root: clean,
      isProperNoun: false,
      endsInVowel,
      suffix: regularSuffix ?? 'irregular',
      result,
      ruleExplanation: regularSuffix
        ? `Pronombre o determinante: añade ${regularSuffix} (${clean} -> ${result}).`
        : `Forma propia del ergativo, no se construye con la regla general (${clean} -> ${result}).`
    };
  }

  if (isProperNoun) {
    if (endsInVowel) {
      return {
        root: clean,
        isProperNoun: true,
        endsInVowel: true,
        suffix: '-k',
        result: `${clean}k`,
        ruleExplanation: `Nombre propio terminado en vocal: añade -k (${clean} -> ${clean}k).`
      };
    }
    if (endsInStrongR(lower)) {
      return {
        root: clean,
        isProperNoun: true,
        endsInVowel: false,
        suffix: '-ek',
        result: `${clean}rek`,
        ruleExplanation: `Nombre propio terminado en -r: añade -ek y la -r final se escribe doble (${clean} -> ${clean}rek).`
      };
    }
    return {
      root: clean,
      isProperNoun: true,
      endsInVowel: false,
      suffix: '-ek',
      result: `${clean}ek`,
      ruleExplanation: `Nombre propio terminado en consonante: añade -ek (${clean} -> ${clean}ek).`
    };
  }

  // Nombre común (determinado singular)
  if (lower.endsWith('a')) {
    return {
      root: clean,
      isProperNoun: false,
      endsInVowel: true,
      suffix: '-k',
      result: `${clean}k`,
      ruleExplanation: `Nombre común con artículo -a: el ergativo singular queda en -ak (${clean} -> ${clean}k).`
    };
  }
  if (endsInVowel) {
    return {
      root: clean,
      isProperNoun: false,
      endsInVowel: true,
      suffix: '-ak',
      result: `${clean}ak`,
      ruleExplanation: `Nombre común que termina en vocal distinta de -a: añade artículo y ergativo -ak (${clean} -> ${clean}ak).`
    };
  }
  if (endsInStrongR(lower) && !SOFT_FINAL_R_NOUNS.has(lower)) {
    return {
      root: clean,
      isProperNoun: false,
      endsInVowel: false,
      suffix: '-ak',
      result: `${clean}rak`,
      ruleExplanation: `Nombre común terminado en -r: añade -ak y la -r final se escribe doble (${clean} -> ${clean}rak).`
    };
  }
  return {
    root: clean,
    isProperNoun: false,
    endsInVowel: false,
    suffix: '-ak',
    result: `${clean}ak`,
    ruleExplanation: `Nombre común terminado en consonante: añade -ak (${clean} -> ${clean}ak).`
  };
}

/**
 * Sistema numérico vigesimal del Euskera (base 20)
 * Ejemplo: 35 = hogeita hamabost (20 + 15), 57 = berrogeita hamazazpi (2x20 + 17)
 */
const UNITS_0_19: Record<number, string> = {
  0: 'huts',
  1: 'bat',
  2: 'bi',
  3: 'hiru',
  4: 'lau',
  5: 'bost',
  6: 'sei',
  7: 'zazpi',
  8: 'zortzi',
  9: 'bederatzi',
  10: 'hamar',
  11: 'hamaika',
  12: 'hamabi',
  13: 'hamahiru',
  14: 'hamalau',
  15: 'hamabost',
  16: 'hamasei',
  17: 'hamazazpi',
  18: 'hemezortzi',
  19: 'hemeretzi',
};

const VIGESIMAL_TWENTIES: Record<number, string> = {
  20: 'hogei',       // 1 x 20
  40: 'berrogei',    // 2 x 20
  60: 'hirurogei',   // 3 x 20
  80: 'laurogei',    // 4 x 20
};

export function numberToEuskera(num: number): { text: string; breakdown: string } {
  if (num < 0 || num > 100 || !Number.isInteger(num)) {
    return { text: 'Zenbaki baliogabea', breakdown: 'Número fuera del rango pedagógico (0-100)' };
  }

  if (num <= 19) {
    return {
      text: UNITS_0_19[num],
      breakdown: num <= 10 ? 'Unidad básica' : `Bloque inicial (10 + ${num - 10})`
    };
  }

  if (num === 100) {
    return {
      text: 'ehun',
      breakdown: 'Centena básica (100)'
    };
  }

  const baseTwenty = Math.floor(num / 20) * 20;
  const remainder = num % 20;
  const baseName = VIGESIMAL_TWENTIES[baseTwenty];

  if (remainder === 0) {
    return {
      text: baseName,
      breakdown: `${baseTwenty / 20} × 20`
    };
  }

  const remainderName = UNITS_0_19[remainder];
  const combinedText = `${baseName}ta ${remainderName}`;

  return {
    text: combinedText,
    breakdown: `${baseName} (${baseTwenty}) + ${remainderName} (${remainder})`
  };
}

/**
 * Tabla de casos gramaticales (Declinaciones - Deklinabideak)
 */
export interface DeclensionCase {
  id: string;
  code: string;
  nameEuskera: string;
  nameSpanish: string;
  question: string;
  suffixMuga: string; // singular determinado
  suffixPlural: string;
  exampleEu: string;
  exampleEs: string;
  pronunciation: string;
  areaId: number; // 2 = Mecánica y sufijos
}

export const EUSKERA_CASES: DeclensionCase[] = [
  {
    id: 'nor',
    code: 'NOR',
    nameEuskera: 'Absolutiboa',
    nameSpanish: 'Absolutivo (Sujeto intransitivo u Objeto directo)',
    question: 'Nor? / Zer? (¿Quién? / ¿Qué?)',
    suffixMuga: '-a',
    suffixPlural: '-ak',
    exampleEu: 'Gizona etorri da.',
    exampleEs: 'El hombre ha venido.',
    pronunciation: '[gi-só-na e-to-rri da]',
    areaId: 2,
  },
  {
    id: 'nork',
    code: 'NORK',
    nameEuskera: 'Ergatiboa',
    nameSpanish: 'Ergativo (Sujeto de verbo transitivo con objeto)',
    question: 'Nork? (¿Quién realiza la acción?)',
    suffixMuga: '-ak',
    suffixPlural: '-ek',
    exampleEu: 'Mirenek liburua irakurri du.',
    exampleEs: 'Miren ha leído el libro.',
    pronunciation: '[mi-ré-nek li-bu-ru-a i-ra-ku-rri du]',
    areaId: 2,
  },
  {
    id: 'nori',
    code: 'NORI',
    nameEuskera: 'Datiboa',
    nameSpanish: 'Dativo (Objeto indirecto)',
    question: 'Nori? (¿A quién / Para quién?)',
    suffixMuga: '-ari',
    suffixPlural: '-ei',
    exampleEu: 'Anderri opari bat eman diot.',
    exampleEs: 'Le he dado un regalo a Ander.',
    pronunciation: '[an-dé-rri o-pá-ri bat e-man di-ot]',
    areaId: 2,
  },
  {
    id: 'noren',
    code: 'NOREN',
    nameEuskera: 'Genitibo posesiboa',
    nameSpanish: 'Posesivo (De quién)',
    question: 'Noren? (¿De quién?)',
    suffixMuga: '-aren',
    suffixPlural: '-en',
    exampleEu: 'Irakaslearen etxea zuria da.',
    exampleEs: 'La casa del profesor es blanca.',
    pronunciation: '[i-ra-kas-le-á-ren e-txe-a su-rí-a da]',
    areaId: 2,
  },
  {
    id: 'non',
    code: 'NON',
    nameEuskera: 'Inesiboa',
    nameSpanish: 'Inesivo (Lugar en donde se está)',
    question: 'Non? (¿Dónde?)',
    suffixMuga: '-an / -ean',
    suffixPlural: '-etan',
    exampleEu: 'Donostian bizi naiz.',
    exampleEs: 'Vivo en Donostia.',
    pronunciation: '[do-nos-ti-an bi-si nais]',
    areaId: 2,
  },
  {
    id: 'nora',
    code: 'NORA',
    nameEuskera: 'Adlatiboa',
    nameSpanish: 'Adlativo (Dirección hacia dónde)',
    question: 'Nora? (¿A dónde?)',
    suffixMuga: '-ra / -era',
    suffixPlural: '-etara',
    exampleEu: 'Bilbora noa trenez.',
    exampleEs: 'Voy a Bilbao en tren.',
    pronunciation: '[bil-bó-ra no-a tre-nes]',
    areaId: 2,
  },
  {
    id: 'nondik',
    code: 'NONDIK',
    nameEuskera: 'Ablatiboa',
    nameSpanish: 'Ablativo (Procedencia, desde dónde)',
    question: 'Nondik? (¿De dónde / Por dónde?)',
    suffixMuga: '-tik / -etik',
    suffixPlural: '-etatik',
    exampleEu: 'Gasteiztik nator.',
    exampleEs: 'Vengo de Vitoria-Gasteiz.',
    pronunciation: '[gas-téis-tik na-tor]',
    areaId: 2,
  },
  {
    id: 'norekin',
    code: 'NOREKIN',
    nameEuskera: 'Soziatiboa',
    nameSpanish: 'Sociativo (Compañía, con quién)',
    question: 'Norekin? (¿Con quién?)',
    suffixMuga: '-arekin',
    suffixPlural: '-ekin',
    exampleEu: 'Lagunarekin nago kafe bat hartzen.',
    exampleEs: 'Estoy con el amigo tomando un café.',
    pronunciation: '[la-gu-na-ré-kin na-go ka-fe bat har-tsen]',
    areaId: 2,
  },
];

/**
 * Paradigma de verbos sintéticos y auxiliares esenciales (Izan / Ukan)
 */
export interface VerbConjugation {
  person: string;
  pronoun: string;
  izanPresent: string; // NOR (ser/estar)
  ukanPresentSingular: string; // NOR-NORK objeto singular (dut, duzu, du...)
  ukanPresentPlural: string; // NOR-NORK objeto plural (ditut, dituzu, ditu...)
}

export const VERB_TABLE_PRESENT: VerbConjugation[] = [
  { person: '1.ª sing.', pronoun: 'Ni (Yo)', izanPresent: 'naiz', ukanPresentSingular: 'dut', ukanPresentPlural: 'ditut' },
  { person: '2.ª sing. (inf.)', pronoun: 'Hi (Tú informal)', izanPresent: 'haiz', ukanPresentSingular: 'duk / dun', ukanPresentPlural: 'dituk / ditun' },
  { person: '3.ª sing.', pronoun: 'Hura (Él / Ella)', izanPresent: 'da', ukanPresentSingular: 'du', ukanPresentPlural: 'ditu' },
  { person: '1.ª pl.', pronoun: 'Gu (Nosotros/as)', izanPresent: 'gara', ukanPresentSingular: 'dugu', ukanPresentPlural: 'ditugu' },
  { person: '2.ª sing.', pronoun: 'Zu (Tú / Usted)', izanPresent: 'zara', ukanPresentSingular: 'duzu', ukanPresentPlural: 'dituzu' },
  { person: '2.ª pl.', pronoun: 'Zuek (Vosotros/as)', izanPresent: 'zarete', ukanPresentSingular: 'duzue', ukanPresentPlural: 'dituzue' },
  { person: '3.ª pl.', pronoun: 'Haiek (Ellos/as)', izanPresent: 'dira', ukanPresentSingular: 'dute', ukanPresentPlural: 'dituzte' },
];

/**
 * Inspector de ergativo para oraciones sencillas (nivel A1).
 *
 * Es una heurística, no un analizador sintáctico completo. Criterio de diseño: ante la duda no
 * marca error, porque una corrección equivocada enseña peor que un silencio. Por eso:
 * - el sujeto puede ir omitido («Liburua irakurri dut» es correcta);
 * - el sujeto no tiene por qué ser la primera palabra («Gaur Mirenek liburua irakurri du»);
 * - un -ak puede ser plural en NOR («Mutilak etorri dira», «Liburuak irakurri ditu»).
 */
export type ErgativeIssue = 'missing-ergative' | 'unexpected-ergative' | 'double-r-spelling';

export interface SentenceAnalysis {
  sentence: string;
  isTransitive: boolean;
  /** Auxiliar o verbo sintético reconocido. Ausente si la frase no contiene ninguno conocido. */
  auxiliary?: string;
  detectedSubject?: string;
  hasErgativeMark: boolean;
  isCorrect: boolean;
  /** Tipo de ajuste pendiente cuando `isCorrect` es false. */
  issue?: ErgativeIssue;
  explanation: string;
  suggestedCorrection?: string;
}

type GrammaticalPerson = 'ni' | 'hi' | 'hura' | 'gu' | 'zu' | 'zuek' | 'haiek';

const TRANSITIVE_AUXILIARIES = new Map<string, { subject: GrammaticalPerson; pluralObject: boolean }>([
  ['dut', { subject: 'ni', pluralObject: false }],
  ['duk', { subject: 'hi', pluralObject: false }],
  ['dun', { subject: 'hi', pluralObject: false }],
  ['du', { subject: 'hura', pluralObject: false }],
  ['dugu', { subject: 'gu', pluralObject: false }],
  ['duzu', { subject: 'zu', pluralObject: false }],
  ['duzue', { subject: 'zuek', pluralObject: false }],
  ['dute', { subject: 'haiek', pluralObject: false }],
  ['ditut', { subject: 'ni', pluralObject: true }],
  ['dituk', { subject: 'hi', pluralObject: true }],
  ['ditun', { subject: 'hi', pluralObject: true }],
  ['ditu', { subject: 'hura', pluralObject: true }],
  ['ditugu', { subject: 'gu', pluralObject: true }],
  ['dituzu', { subject: 'zu', pluralObject: true }],
  ['dituzue', { subject: 'zuek', pluralObject: true }],
  ['dituzte', { subject: 'haiek', pluralObject: true }],
]);

const INTRANSITIVE_AUXILIARIES = new Map<string, GrammaticalPerson>([
  // izan
  ['naiz', 'ni'], ['haiz', 'hi'], ['da', 'hura'], ['gara', 'gu'], ['zara', 'zu'], ['zarete', 'zuek'], ['dira', 'haiek'],
  // egon
  ['nago', 'ni'], ['hago', 'hi'], ['dago', 'hura'], ['gaude', 'gu'], ['zaude', 'zu'], ['zaudete', 'zuek'], ['daude', 'haiek'],
  // joan
  ['noa', 'ni'], ['hoa', 'hi'], ['doa', 'hura'], ['goaz', 'gu'], ['zoaz', 'zu'], ['zoazte', 'zuek'], ['doaz', 'haiek'],
  // etorri
  ['nator', 'ni'], ['hator', 'hi'], ['dator', 'hura'], ['gatoz', 'gu'], ['zatoz', 'zu'], ['zatozte', 'zuek'], ['datoz', 'haiek'],
]);

const words = (list: string): Set<string> => new Set(list.trim().split(/\s+/));

const ERGATIVE_TO_ABSOLUTIVE = new Map<string, string>([
  ['nik', 'ni'], ['hik', 'hi'], ['guk', 'gu'], ['zuk', 'zu'], ['hark', 'hura'], ['honek', 'hau'],
  ['horrek', 'hori'], ['nork', 'nor'], ['zerk', 'zer'], ['batek', 'bat'], ['batzuek', 'batzuk'],
]);

/** Formas idénticas en NOR y en NORK. */
const SAME_FORM_PRONOUNS = words('zuek haiek hauek horiek');

/** Cuantificadores siempre plurales: con un verbo en singular lo que se ajusta es el verbo, no la palabra. */
const PLURAL_QUANTIFIERS = words('denak guztiak biak hirurak laurak gehienak');

/** Determinantes que cierran un sintagma y llevan su marca de caso (gizon bat, liburu hau). */
const DETERMINERS = words('bat batek batzuk batzuek hau honek hori horrek hura hark hauek horiek haiek');

const STANDALONE_PRONOUNS = words('ni nik hi hik gu guk zu zuk zuek nor nork zer zerk');

/** Pronombres que funcionan como objeto, no como agente por defecto. */
const OBJECT_LIKE_PRONOUNS = words('zer bat batzuk');

/** Palabras que nunca son núcleo de un sujeto u objeto: conectores, adverbios, numerales, saludos. */
const FUNCTION_WORDS = words(`
  ez bai eta edo ala ere baina ordea beraz bada ba baita ezta omen ote al
  gero orain gaur bihar atzo etzi beti inoiz sekula askotan batzuetan egunero goizero gauero astero urtero
  oraindik dagoeneko jada berriz berriro lehen orduan goiz berandu
  oso nahiko samar asko gutxi gehiago gutxiago pixka apur ia soilik behintzat gainera bestela
  bi hiru lau bost sei zazpi zortzi bederatzi hamar hamaika hamabi hogei berrogei ehun mila zenbat zenbait hainbat
  hemen hor han hona horra hara nola noiz non nora nondik zergatik hala horrela honela
  kaixo agur aupa hepa epa mesedez barkatu bikain primeran ederki ondo ongi gaizki txarto hobeto azkar poliki lasai
  agian beharbada noski jakina benetan bezala baino arte gabe bidez buruz batera bakarrik pozik
  nire zure bere gure zuen haien haren hire neure geure beren
`);

/** Predicados que van justo delante del auxiliar y no son sustantivos (maite du, nahi du...). */
const PRE_AUX_PREDICATES = words('nahi behar maite uste ahal ezin gorroto bizi balio merezi atsegin gogoko');

const KNOWN_PARTICIPLES = words(`
  irakurri jan edan ikusi erosi hartu egin mugitu idatzi ikasi esan eman ekarri eraman entzun saldu galdu aurkitu
  bota atera bete jo garbitu prestatu erabili ezagutu jakin ulertu bukatu amaitu hasi landu lortu apurtu puskatu
  ireki itxi piztu itzali gorde erre moztu margotu kantatu dantzatu jolastu lagundu deitu bidali jaso eskatu
  galdetu erantzun pentsatu sentitu etorri joan erori heldu iritsi sartu irten igo jaitsi gelditu geratu jaiki
  esnatu egon izan ibili hil jaio hazi bihurtu pasatu pasa gertatu agertu ordaindu kendu jarri utzi hautsi sukaldatu
`);

const KNOWN_PROPER_NAMES = words(`
  miren ane ander jon amaia mikel itziar iker unai nerea aitor eneko leire gorka ainhoa xabier xabi koldo peru
  markel irati nahia june uxue maialen naroa garazi oihana olatz izaro oier asier aimar julen beñat andoni iñaki
  iñigo joseba josu patxi txomin peio pello kepa karmele begoña arantxa edurne idoia maider saioa ziortza zuriñe
  luken martin danel aritz urko ibon iban mari maite sara laura maria ana lucia paula marta elena carmen karmen
  kristina belen ruben juan jose luis carlos pablo david daniel javier diego hugo beatriz sol
`);

const ANIMATE_NOUNS = words(`
  gizon emakume neska mutil ikasle irakasle lagun txakur zakur katu ama aita haur ume anaia arreba ahizpa neba
  seme alaba andereño maisu mediku sendagile jende jaun andre amona aitona osaba izeba lehengusu bizilagun zaldi
  behi ardi txori arrain sagu gazte nagusi langile idazle saltzaile gidari zerbitzari sukaldari polizia senar
  emazte guraso familia talde ikaskide lankide bezero turista abeslari jokalari erizain okin harakin artzain
`);

const INANIMATE_NOUNS = words(`
  liburu etxe kafe kafesne ogi ur ardo esne sagar gazta auto kotxe mahai aulki ate leiho kale herri hiri mendi
  itsaso hondartza eskola ikastola denda taberna zinema ohe lan egunkari aldizkari gutun mezu telefono
  ordenagailu film pelikula abesti kantu ipuin ariketa galdera erantzun hitz esaldi hizkuntza euskara gaztelania
  ikasgai klase azterketa harri lore zuhaitz baso ibai eguzki euri elur haize bazkari afari gosari janari edari
  arraultza haragi barazki fruta tomate patata zopa entsalada pintxo garagardo sagardo zuku te azukre gatz olio
  diru poltsa giltza erloju arropa alkandora praka zapata txapel jertse bizikleta autobus tren hegazkin bidaia
  opari jostailu pilota joko musika irrati telebista argazki koaderno boligrafo arkatz paper plater edalontzi
  koilara sardexka labana sukalde gela komun egongela logela bulego lantegi baserri eliza plaza parke zubi
  errepide bide mapa txartel sarrera aste hilabete urte ordu minutu egun gau arratsalde asteburu jai festa gauza
  arazo ideia izen abizen helbide zenbaki lur zur
`);

const ADJECTIVES = words(`
  berri zahar handi txiki on txar eder polit itsusi gorri zuri beltz urdin berde laranja arrosa gris marroi luze
  labur altu baxu bero hotz epel goxo gozo garesti merke motel erraz zail garbi zikin huts interesgarri
  aspergarri dibertigarri garrantzitsu jator argi ilun isil alai triste gaixo osasuntsu aberats pobre lodi argal
  sendo ahul gogor bigun lehor busti fresko gazi mingots samur zabal estu sakon berdin desberdin euskaldun
  gazte nagusi
`);

/** Palabras del castellano sin homógrafo en euskera: delatan una pregunta escrita en castellano. */
const SPANISH_MARKERS = words(`
  que qué por para porque se el la los las de del es está un una y como cómo con no sí bien mal cuando cuándo
  usa dice significa esto eso así muy pero más hay tiene puedo quiero sería cuál dónde quién hola gracias
`);

/** Lugares de destino frecuentes (caso NORA), para no confundirlos con un sintagma con artículo. */
const KNOWN_ALLATIVES = words('gora behera aurrera atzera kanpora barrura');

/** Ergativo de cada nombre conocido (anek -> ane); incluye la grafía sin duplicar la -r (anderek). */
const KNOWN_NAME_ERGATIVES = new Map<string, string>();
for (const name of KNOWN_PROPER_NAMES) {
  KNOWN_NAME_ERGATIVES.set(calculateErgative(name, true).result, name);
  if (endsInStrongR(name)) {
    KNOWN_NAME_ERGATIVES.set(`${name}ek`, name);
  }
}

interface WordToken {
  text: string;
  lower: string;
  start: number;
  end: number;
  isSentenceInitial: boolean;
}

interface Replacement {
  token: WordToken;
  text: string;
}

const WORD_PATTERN = /[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu;
const CLAUSE_PUNCTUATION = /[,;:.!?]/;
const CLAUSE_CONNECTORS = words('baina ordea beraz');

function tokenizeSentence(sentence: string): WordToken[] {
  const tokens: WordToken[] = [];
  let previousEnd = 0;
  for (const match of sentence.matchAll(WORD_PATTERN)) {
    const start = match.index ?? 0;
    const gap = sentence.slice(previousEnd, start);
    tokens.push({
      text: match[0],
      lower: match[0].toLowerCase(),
      start,
      end: start + match[0].length,
      isSentenceInitial: tokens.length === 0 || /[.!?]/.test(gap),
    });
    previousEnd = start + match[0].length;
  }
  return tokens;
}

export function isAuxiliary(lower: string): boolean {
  return TRANSITIVE_AUXILIARIES.has(lower) || INTRANSITIVE_AUXILIARIES.has(lower);
}

/**
 * Divide en cláusulas por puntuación y conectores. «eta» solo separa cláusulas cuando hay verbo
 * a ambos lados; en otro caso coordina sintagmas («Miren eta Jon», «ogia eta gazta»).
 */
function splitIntoClauses(tokens: WordToken[], sentence: string): WordToken[][] {
  const segments: WordToken[][] = [];
  let current: WordToken[] = [];
  tokens.forEach((token, i) => {
    const gap = i === 0 ? '' : sentence.slice(tokens[i - 1].end, token.start);
    const startsNewSegment = CLAUSE_PUNCTUATION.test(gap) || CLAUSE_CONNECTORS.has(token.lower);
    if (startsNewSegment && current.length > 0) {
      segments.push(current);
      current = [];
    }
    if (!CLAUSE_CONNECTORS.has(token.lower)) {
      current.push(token);
    }
  });
  if (current.length > 0) segments.push(current);

  const clauses: WordToken[][] = [];
  for (const segment of segments) {
    let clause: WordToken[] = [];
    segment.forEach((token, i) => {
      const separatesClauses =
        token.lower === 'eta' &&
        clause.some((t) => isAuxiliary(t.lower)) &&
        segment.slice(i + 1).some((t) => isAuxiliary(t.lower));
      if (separatesClauses) {
        clauses.push(clause);
        clause = [];
      } else {
        clause.push(token);
      }
    });
    if (clause.length > 0) clauses.push(clause);
  }
  return clauses;
}

function isCapitalized(text: string): boolean {
  const first = text.charAt(0);
  return first !== first.toLowerCase();
}

/** Posibles raíces de una palabra declinada: quita artículo/marca y deshace la -rr-. */
function possibleStems(lower: string): string[] {
  const stems = [lower];
  for (const ending of ['ak', 'ek', 'a', 'k']) {
    if (lower.length > ending.length + 1 && lower.endsWith(ending)) {
      stems.push(lower.slice(0, -ending.length));
    }
  }
  return stems.flatMap((stem) => (stem.endsWith('rr') ? [stem, stem.slice(0, -1)] : [stem]));
}

const isAnimateNoun = (lower: string): boolean => possibleStems(lower).some((s) => ANIMATE_NOUNS.has(s));
const isKnownCommonNoun = (lower: string): boolean =>
  possibleStems(lower).some((s) => ANIMATE_NOUNS.has(s) || INANIMATE_NOUNS.has(s));
const isKnownAdjectiveForm = (lower: string): boolean => possibleStems(lower).some((s) => ADJECTIVES.has(s));
const isKnownName = (lower: string): boolean => KNOWN_PROPER_NAMES.has(lower) || KNOWN_NAME_ERGATIVES.has(lower);

/** Comienzo de los lugares más frecuentes: «Bilbon» no es un nombre de persona, y «Bilbokoa» dice de dónde se es. */
const PLACE = /^(?:bilbo|donosti|gasteiz|iruñ|irune[nr]|baiona|hendaia|eibar|getxo|gernika|madril|bartzelona)/;

/** Nombre de persona de la lista, sin importar la mayúscula. «Maite» en minúscula es también «querer». */
export const isKnownProperName = (word: string): boolean =>
  KNOWN_PROPER_NAMES.has(word.toLowerCase()) && !PRE_AUX_PREDICATES.has(word);

/** ¿Puede ser un nombre propio sin marca de caso? Lo dice la mayúscula, salvo en palabras que no lo son. */
export function couldBeProperName(word: string): boolean {
  const lower = word.toLowerCase();
  return (
    isCapitalized(word) &&
    ![FUNCTION_WORDS, STANDALONE_PRONOUNS, DETERMINERS, SPANISH_MARKERS].some((set) => set.has(lower)) &&
    !/(?:[ae]k|ekin|entzat|gatik)$/.test(lower) &&
    (!PLACE.test(lower) || /(?:koa?|tarra?)$/.test(lower))
  );
}

/**
 * Palabra corriente que no puede ser el nombre de alguien: «etorri», «pozik», «irakaslea», «Bilbokoa».
 * Los sustantivos de cosa no cuentan: Lore, Ibai o Haizea son también nombres.
 */
export function isCommonWord(word: string): boolean {
  const lower = word.toLowerCase();
  if (isKnownProperName(word)) return false;
  return (
    [FUNCTION_WORDS, KNOWN_PARTICIPLES, PRE_AUX_PREDICATES, STANDALONE_PRONOUNS, DETERMINERS].some((set) => set.has(lower)) ||
    isAnimateNoun(lower) ||
    isKnownAdjectiveForm(lower) ||
    PLACE.test(lower)
  );
}

function isVerbForm(lower: string): boolean {
  return (
    KNOWN_PARTICIPLES.has(lower) ||
    /(?:tzen|ten|tuko|duko)$/.test(lower) ||
    (lower.length > 4 && /(?:tu|du)$/.test(lower))
  );
}

/** Formas con caso local, instrumental, partitivo, etc.: no pueden ser sujeto ni objeto directo. */
function isObliqueForm(token: WordToken): boolean {
  const lower = token.lower;
  if (/ik$/.test(lower)) return true; // -rik, -tik, -dik, -gatik
  if (/(?:[aeiou]n|rantz|raino|tzat|ko|go|[aeiou]z)$/.test(lower)) return true;
  if (/rra$/.test(lower)) return false; // raíz en -r + artículo: txakurra, sagarra
  if (/ra$/.test(lower)) {
    if (KNOWN_ALLATIVES.has(lower) || isCapitalized(token.text)) return true; // Bilbora, Donostiara
    return isKnownCommonNoun(lower.slice(0, -2)) || isKnownCommonNoun(lower.slice(0, -3)); // etxera, lanera
  }
  return false;
}

/**
 * La -r fuerte se duplica ante el sufijo. Devuelve la grafía correcta si la palabra es una raíz
 * conocida escrita con una sola -r (anderek -> anderrek, txakurak -> txakurrak).
 */
function strongRSpellingFix(lower: string): string | null {
  const match = /^(.*[^r]r)(ak|ek)$/.exec(lower);
  if (!match) return null;
  const stem = match[1];
  if (SOFT_FINAL_R_NOUNS.has(stem)) return null;
  const isKnownStem = KNOWN_PROPER_NAMES.has(stem) || ANIMATE_NOUNS.has(stem) || INANIMATE_NOUNS.has(stem);
  return isKnownStem ? `${stem}r${match[2]}` : null;
}

type TokenRole = 'aux' | 'function' | 'verb' | 'oblique' | 'nominal';

function classifyTokens(tokens: WordToken[], auxIndex: number): TokenRole[] {
  const isNegative = auxIndex > 0 && tokens[auxIndex - 1].lower === 'ez';
  const lastIndex = tokens.length - 1;

  return tokens.map((token, i) => {
    const lower = token.lower;
    if (i === auxIndex) return 'aux';
    if (FUNCTION_WORDS.has(lower)) return 'function';

    const precedesAux = i === auxIndex - 1;
    const precedesModal = i + 1 === auxIndex - 1 && PRE_AUX_PREDICATES.has(tokens[i + 1].lower);
    if (precedesAux && PRE_AUX_PREDICATES.has(lower)) return 'verb';
    if (DETERMINERS.has(lower) || STANDALONE_PRONOUNS.has(lower) || isKnownName(lower)) return 'nominal';
    if (isVerbForm(lower)) return 'verb';

    // El participio va delante del auxiliar («irakurri du») o al final en las negativas («ez du ... irakurri»).
    const looksDeclined = lower.endsWith('a') || lower.endsWith('k');
    if ((precedesAux || precedesModal) && !looksDeclined) return 'verb';
    if (isNegative && i === lastIndex && i > auxIndex && !looksDeclined) return 'verb';

    return isObliqueForm(token) ? 'oblique' : 'nominal';
  });
}

interface NounPhrase {
  indices: number[];
  /** Palabra que lleva, o debería llevar, la marca de caso: el determinante o la última del sintagma. */
  markIndex: number;
  kind: 'name' | 'pronoun' | 'common';
  isMarked: boolean;
  /** Un -ak puede ser ergativo singular o plural en NOR. */
  isAmbiguousMark: boolean;
  isAnimate: boolean;
  /** Sustantivo de cosa conocido (liburu, sagar...): improbable como agente. */
  isKnownInanimate: boolean;
  /** Palabra inicial desconocida seguida de otro sustantivo: probablemente un nombre propio. */
  isProbableName: boolean;
}

function describeMark(lower: string, kind: NounPhrase['kind']): { isMarked: boolean; isAmbiguousMark: boolean } {
  if (ERGATIVE_TO_ABSOLUTIVE.has(lower)) return { isMarked: true, isAmbiguousMark: false };
  if (SAME_FORM_PRONOUNS.has(lower)) return { isMarked: true, isAmbiguousMark: true };
  if (kind === 'pronoun' || lower === 'batzuk') return { isMarked: false, isAmbiguousMark: false };
  if (KNOWN_NAME_ERGATIVES.has(lower)) return { isMarked: true, isAmbiguousMark: false };
  if (lower.endsWith('k')) return { isMarked: true, isAmbiguousMark: lower.endsWith('ak') };
  return { isMarked: false, isAmbiguousMark: false };
}

/**
 * Agrupa las palabras nominales en sintagmas. En euskera el artículo y el caso van en la última
 * palabra del sintagma («liburu berria», «etxe handi bat»), así que varias palabras seguidas sin
 * declinar pertenecen al mismo sintagma.
 */
function buildNounPhrases(tokens: WordToken[], roles: TokenRole[]): NounPhrase[] {
  const phrases: NounPhrase[] = [];
  let run: number[] = [];

  const pushPhrase = (
    indices: number[],
    markIndex: number,
    kind: NounPhrase['kind'],
    isProbableName = false
  ) => {
    const isAnimate = kind === 'common' && indices.some((idx) => isAnimateNoun(tokens[idx].lower));
    phrases.push({
      indices,
      markIndex,
      kind,
      ...describeMark(tokens[markIndex].lower, kind),
      isAnimate,
      isKnownInanimate:
        kind === 'common' && !isAnimate && indices.some((idx) => isKnownCommonNoun(tokens[idx].lower)),
      isProbableName,
    });
  };

  const closeRun = (isProbableName = false) => {
    if (run.length === 0) return;
    // Un adjetivo suelto sin artículo es un predicativo («zuri margotu du»), no un sujeto ni un objeto.
    const isBareAdjective = run.length === 1 && ADJECTIVES.has(tokens[run[0]].lower);
    if (!isBareAdjective) {
      pushPhrase(run, run[run.length - 1], 'common', isProbableName);
    }
    run = [];
  };

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    const lower = token.lower;

    if (roles[i] === 'oblique') {
      run = []; // las palabras sin declinar anteriores forman parte del sintagma con caso («etxe handian»)
      continue;
    }
    if (roles[i] !== 'nominal') {
      closeRun();
      continue;
    }

    if (DETERMINERS.has(lower)) {
      if (run.length > 0) {
        pushPhrase([...run, i], i, 'common');
        run = [];
      } else {
        pushPhrase([i], i, 'pronoun');
      }
      continue;
    }
    if (STANDALONE_PRONOUNS.has(lower)) {
      closeRun();
      pushPhrase([i], i, 'pronoun');
      continue;
    }
    if (isKnownName(lower) || (isCapitalized(token.text) && !token.isSentenceInitial)) {
      closeRun();
      pushPhrase([i], i, 'name');
      continue;
    }

    run.push(i);
    const next = tokens[i + 1];
    const nextIsNominal = roles[i + 1] === 'nominal';
    const nextContinuesPhrase =
      nextIsNominal && (DETERMINERS.has(next.lower) || isKnownAdjectiveForm(next.lower));
    const nextIsUnknownWord =
      nextIsNominal &&
      !isKnownCommonNoun(next.lower) &&
      !isKnownName(next.lower) &&
      !STANDALONE_PRONOUNS.has(next.lower) &&
      !(isCapitalized(next.text) && !next.isSentenceInitial);
    const hasOrganicA = ANIMATE_NOUNS.has(lower) || INANIMATE_NOUNS.has(lower);

    if (lower.endsWith('k')) {
      closeRun();
    } else if (lower.endsWith('a')) {
      // «neska gaztea» sigue abierto; «gizona liburua» y «neska liburua» se cierran
      if (!nextContinuesPhrase && !(hasOrganicA && nextIsUnknownWord)) closeRun();
    } else if (nextIsNominal && !nextContinuesPhrase) {
      // Palabra sin declinar seguida de otro sustantivo: se separa solo si es un agente plausible.
      const isUnknownInitialWord = run.length === 1 && token.isSentenceInitial && !isKnownCommonNoun(lower);
      if (isAnimateNoun(lower) || isUnknownInitialWord) {
        closeRun(isUnknownInitialWord);
      }
    }
  }
  closeRun();
  return phrases;
}

/** Une los sintagmas coordinados con «eta» para tratarlos como un solo constituyente. */
function groupCoordinatedPhrases(phrases: NounPhrase[], tokens: WordToken[]): NounPhrase[][] {
  const groups: NounPhrase[][] = [];
  for (const phrase of phrases) {
    const previousGroup = groups[groups.length - 1];
    const previousPhrase = previousGroup?.[previousGroup.length - 1];
    const first = phrase.indices[0];
    const isCoordinated =
      previousPhrase !== undefined &&
      tokens[first - 1]?.lower === 'eta' &&
      previousPhrase.indices[previousPhrase.indices.length - 1] === first - 2;
    if (isCoordinated) {
      previousGroup.push(phrase);
    } else {
      groups.push([phrase]);
    }
  }
  return groups;
}

interface ClauseResult {
  isTransitive: boolean;
  auxiliary: string;
  isCorrect: boolean;
  issue?: ErgativeIssue;
  hasErgativeMark: boolean;
  detectedSubject?: string;
  explanation: string;
  replacements: Replacement[];
}

const phraseText = (phrase: NounPhrase, tokens: WordToken[]): string =>
  phrase.indices.map((idx) => tokens[idx].text).join(' ');
const groupText = (group: NounPhrase[], tokens: WordToken[]): string =>
  group.map((phrase) => phraseText(phrase, tokens)).join(' eta ');

function ergativeFormOf(phrase: NounPhrase, tokens: WordToken[]): string {
  const markToken = tokens[phrase.markIndex];
  return calculateErgative(markToken.text, phrase.kind === 'name' || phrase.isProbableName).result;
}

function correctedGroupText(group: NounPhrase[], tokens: WordToken[]): string {
  return group
    .map((phrase) =>
      phrase.indices
        .map((idx) => (idx === phrase.markIndex && !phrase.isMarked ? ergativeFormOf(phrase, tokens) : tokens[idx].text))
        .join(' ')
    )
    .join(' eta ');
}

const isObjectLikePronoun = (phrase: NounPhrase, tokens: WordToken[]): boolean =>
  phrase.kind === 'pronoun' && OBJECT_LIKE_PRONOUNS.has(tokens[phrase.markIndex].lower);

function chooseUnmarkedSubject(bareGroups: NounPhrase[][], tokens: WordToken[]): NounPhrase[] {
  const eligible = bareGroups.filter((group) => !group.every((p) => isObjectLikePronoun(p, tokens)));
  return (
    eligible.find((group) => group.some((p) => p.kind !== 'common' && !isObjectLikePronoun(p, tokens))) ??
    eligible.find((group) => group.some((p) => p.isAnimate || p.isProbableName)) ??
    eligible[0] ??
    bareGroups[0]
  );
}

function isPlausibleAgent(group: NounPhrase[], tokens: WordToken[]): boolean {
  return group.some(
    (p) => (p.kind !== 'common' && !isObjectLikePronoun(p, tokens)) || p.isAnimate || p.isProbableName
  );
}

function analyzeTransitiveClause(tokens: WordToken[], auxIndex: number): ClauseResult {
  const auxiliary = tokens[auxIndex].lower;
  const info = TRANSITIVE_AUXILIARIES.get(auxiliary)!;
  const base = { isTransitive: true, auxiliary };

  // 1.ª y 2.ª persona: el sujeto es un pronombre y el propio auxiliar lo identifica.
  if (info.subject !== 'hura' && info.subject !== 'haiek') {
    const ergativePronoun = PRONOUN_ERGATIVE_FORMS.get(info.subject)!;
    const explicit = tokens.find((t) => t.lower === ergativePronoun);
    if (explicit) {
      return {
        ...base,
        isCorrect: true,
        hasErgativeMark: true,
        detectedSubject: explicit.text,
        explanation: `Oración transitiva correcta: el sujeto «${explicit.text}» está en caso NORK, como pide el verbo transitivo.`,
        replacements: [],
      };
    }
    const bare = tokens.find((t) => t.lower === info.subject);
    if (bare) {
      const corrected = matchInitialCase(bare.text, ergativePronoun);
      return {
        ...base,
        isCorrect: false,
        issue: 'missing-ergative',
        hasErgativeMark: false,
        detectedSubject: bare.text,
        explanation: `Falta la marca de ergativo: «${auxiliary}» es transitivo, así que el sujeto va en caso NORK. «${bare.text}» pasa a «${corrected}».`,
        replacements: [{ token: bare, text: corrected }],
      };
    }
    return {
      ...base,
      isCorrect: true,
      hasErgativeMark: false,
      explanation: `Oración transitiva correcta: «${auxiliary}» ya indica que el sujeto es «${ergativePronoun}», así que puede omitirse; el objeto va en NOR, sin -k.`,
      replacements: [],
    };
  }

  // 3.ª persona: hay que localizar el sintagma que hace de sujeto.
  const roles = classifyTokens(tokens, auxIndex);
  const groups = groupCoordinatedPhrases(buildNounPhrases(tokens, roles), tokens);
  const markedGroups = groups.filter((group) => group.some((p) => p.isMarked));
  const bareGroups = groups.filter((group) => group.every((p) => !p.isMarked));

  let subjectGroup: NounPhrase[] | undefined;
  let unmarkedSubject: NounPhrase[] | undefined;

  const bareNamedAgent = bareGroups.find((group) =>
    group.some((p) => p.kind !== 'common' && !isObjectLikePronoun(p, tokens))
  );
  // «Miren liburuak irakurri ditu»: el único -ak es una cosa (objeto plural) y el agente va sin marca.
  const onlyMarkIsPluralThing =
    markedGroups.length === 1 &&
    markedGroups[0].every((p) => !p.isMarked || (p.isAmbiguousMark && p.isKnownInanimate));

  if (onlyMarkIsPluralThing && bareNamedAgent) {
    unmarkedSubject = bareNamedAgent;
  } else if (!info.pluralObject) {
    // Con «du / dute» el objeto es singular: el -k es la marca del sujeto.
    subjectGroup = markedGroups[0];
  } else {
    // Con «ditu / dituzte» un -ak puede ser el objeto plural («Liburuak irakurri ditu»).
    subjectGroup = markedGroups.find((group) => group.some((p) => p.isMarked && !p.isAmbiguousMark));
    if (!subjectGroup && markedGroups.length >= 2) {
      subjectGroup = markedGroups.find((group) => isPlausibleAgent(group, tokens)) ?? markedGroups[0];
    }
    if (!subjectGroup && markedGroups.length === 1 && markedGroups[0].some((p) => p.isAnimate)) {
      subjectGroup = markedGroups[0];
    }
  }
  if (!subjectGroup && !unmarkedSubject && markedGroups.length === 0 && bareGroups.length >= 2) {
    unmarkedSubject = chooseUnmarkedSubject(bareGroups, tokens);
  }

  if (unmarkedSubject) {
    const subject = groupText(unmarkedSubject, tokens);
    const corrected = correctedGroupText(unmarkedSubject, tokens);
    const replacements = unmarkedSubject
      .filter((phrase) => !phrase.isMarked)
      .map((phrase) => ({ token: tokens[phrase.markIndex], text: ergativeFormOf(phrase, tokens) }));
    return {
      ...base,
      isCorrect: false,
      issue: 'missing-ergative',
      hasErgativeMark: false,
      detectedSubject: subject,
      explanation: isPlausibleAgent(unmarkedSubject, tokens)
        ? `Falta la marca de ergativo: «${auxiliary}» es transitivo, así que quien realiza la acción va en caso NORK. «${subject}» pasa a «${corrected}».`
        : `Parece faltar la marca de ergativo: «${auxiliary}» es transitivo y ningún elemento lleva -k. Si «${subject}» es quien realiza la acción, pasa a «${corrected}».`,
      replacements,
    };
  }

  if (subjectGroup) {
    const subject = groupText(subjectGroup, tokens);
    const spellingFixes = subjectGroup.flatMap((phrase) => {
      const token = tokens[phrase.markIndex];
      const fixed = strongRSpellingFix(token.lower);
      return fixed ? [{ token, text: matchInitialCase(token.text, fixed) }] : [];
    });
    if (spellingFixes.length > 0) {
      const { token, text } = spellingFixes[0];
      return {
        ...base,
        isCorrect: false,
        issue: 'double-r-spelling',
        hasErgativeMark: true,
        detectedSubject: subject,
        explanation: `La marca de ergativo está en su sitio; solo falta un detalle de escritura: la -r final se duplica ante el sufijo («${token.text}» pasa a «${text}»).`,
        replacements: spellingFixes,
      };
    }
    return {
      ...base,
      isCorrect: true,
      hasErgativeMark: true,
      detectedSubject: subject,
      explanation: `Oración transitiva correcta: el sujeto «${subject}» lleva la marca de ergativo (-k) que pide el verbo transitivo.`,
      replacements: [],
    };
  }

  // Sin sujeto visible: es lo habitual en euskera, no un error.
  const possibleAgent = bareGroups.length === 1 && isPlausibleAgent(bareGroups[0], tokens) ? bareGroups[0] : undefined;
  const hint = possibleAgent
    ? ` Si «${groupText(possibleAgent, tokens)}» fuera quien realiza la acción, llevaría la marca: «${correctedGroupText(possibleAgent, tokens)}».`
    : '';
  return {
    ...base,
    isCorrect: true,
    hasErgativeMark: false,
    explanation: `No falta ninguna marca: el sujeto no aparece (en euskera puede omitirse) y el objeto va en NOR, sin -k.${hint}`,
    replacements: [],
  };
}

function analyzeIntransitiveClause(tokens: WordToken[], auxIndex: number): ClauseResult {
  const auxiliary = tokens[auxIndex].lower;
  const person = INTRANSITIVE_AUXILIARIES.get(auxiliary)!;
  const replacements: Replacement[] = [];
  const flaggedWithoutFix: WordToken[] = [];
  let suggestsPluralVerb = false;

  tokens.forEach((token, i) => {
    if (i === auxIndex) return;
    const lower = token.lower;

    const absolutive = ERGATIVE_TO_ABSOLUTIVE.get(lower);
    if (absolutive) {
      replacements.push({ token, text: matchInitialCase(token.text, absolutive) });
      return;
    }
    if (person !== 'hura' && person !== 'haiek') return;

    const baseName = KNOWN_NAME_ERGATIVES.get(lower);
    if (baseName) {
      replacements.push({ token, text: matchInitialCase(token.text, baseName) });
      return;
    }
    if (
      lower.length < 4 ||
      FUNCTION_WORDS.has(lower) ||
      SAME_FORM_PRONOUNS.has(lower) ||
      PLURAL_QUANTIFIERS.has(lower) ||
      /ik$/.test(lower)
    ) {
      return;
    }
    if (person === 'hura' && lower.endsWith('ak')) {
      replacements.push({ token, text: token.text.slice(0, -1) });
      suggestsPluralVerb = true;
    } else if (person === 'hura' && lower.endsWith('ek')) {
      flaggedWithoutFix.push(token);
    } else if (person === 'haiek' && lower.endsWith('ek')) {
      replacements.push({ token, text: `${token.text.slice(0, -2)}ak` });
    }
  });

  const flagged = [...replacements.map((r) => r.token), ...flaggedWithoutFix];
  if (flagged.length === 0) {
    return {
      isTransitive: false,
      auxiliary,
      isCorrect: true,
      hasErgativeMark: false,
      explanation: 'Oración intransitiva correcta (caso NOR): ningún elemento lleva marca de ergativo.',
      replacements: [],
    };
  }

  const detail =
    replacements.length > 0
      ? replacements.map((r) => `«${r.token.text}» pasa a «${r.text}»`).join('; ')
      : `«${flagged[0].text}» va sin esa marca`;
  const pluralNote = suggestsPluralVerb ? ' Si hablas de varios, el verbo va en plural.' : '';
  return {
    isTransitive: false,
    auxiliary,
    isCorrect: false,
    issue: 'unexpected-ergative',
    hasErgativeMark: true,
    detectedSubject: flagged[0].text,
    explanation: `«${auxiliary}» es intransitivo (caso NOR): con estos verbos el sujeto no lleva -k. ${detail}.${pluralNote}`,
    replacements,
  };
}

function analyzeClause(tokens: WordToken[]): ClauseResult | null {
  if (tokens.some((t) => SPANISH_MARKERS.has(t.lower))) return null;
  const transitiveIndex = tokens.findIndex((t) => TRANSITIVE_AUXILIARIES.has(t.lower));
  // Con ari izan el sujeto va sin -k aunque haya objeto, y ari du es una variante descrita (verbo-ari-izan):
  // du no pide aquí la -k.
  if (transitiveIndex >= 0 && tokens.some((t) => t.lower === 'ari')) return null;
  if (transitiveIndex >= 0) return analyzeTransitiveClause(tokens, transitiveIndex);
  const intransitiveIndex = tokens.findIndex((t) => INTRANSITIVE_AUXILIARIES.has(t.lower));
  if (intransitiveIndex >= 0) return analyzeIntransitiveClause(tokens, intransitiveIndex);
  return null;
}

function applyReplacements(sentence: string, replacements: Replacement[]): string {
  return [...replacements]
    .sort((a, b) => b.token.start - a.token.start)
    .reduce((text, r) => text.slice(0, r.token.start) + r.text + text.slice(r.token.end), sentence);
}

export function analyzeSentence(sentence: string): SentenceAnalysis {
  const clean = sentence.trim();
  if (!clean) {
    return {
      sentence: '',
      isTransitive: false,
      hasErgativeMark: false,
      isCorrect: false,
      explanation: 'Oración vacía'
    };
  }

  const tokens = tokenizeSentence(clean);
  const results = splitIntoClauses(tokens, clean)
    .map(analyzeClause)
    .filter((result): result is ClauseResult => result !== null);

  if (results.length === 0) {
    return {
      sentence: clean,
      isTransitive: false,
      hasErgativeMark: false,
      isCorrect: true,
      explanation: 'Oración registrada. Continúa practicando con verbos como «izan» (da/dira) o «ukan» (du/dute).'
    };
  }

  const pending = results.filter((result) => !result.isCorrect);
  const main = pending[0] ?? results.find((result) => result.isTransitive) ?? results[0];
  const replacements = pending.flatMap((result) => result.replacements);

  return {
    sentence: clean,
    isTransitive: main.isTransitive,
    auxiliary: main.auxiliary,
    detectedSubject: main.detectedSubject,
    hasErgativeMark: main.hasErgativeMark,
    isCorrect: main.isCorrect,
    issue: main.issue,
    explanation: main.explanation,
    suggestedCorrection: replacements.length > 0 ? applyReplacements(clean, replacements) : undefined,
  };
}
