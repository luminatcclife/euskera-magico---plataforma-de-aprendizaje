/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Lo que se le manda al modelo del tutor y cómo se lee su respuesta. Lo comparten el aula y la
 * prueba comparativa (evaluacion/tutor/), para que la prueba mida lo mismo que usa la aplicación.
 * Sin dependencias: también se ejecuta con Node 24 directamente.
 */

export interface Example {
  eu: string;
  es: string;
}

/** Lo que dice una obra de consulta sobre el error típico de una regla. */
export interface Consulted {
  /** Clave de bibliografia.json. */
  clave: string;
  ubicacion: string;
  /** AAAA-MM-DD en que se leyó. */
  fecha: string;
  /** Resumen con nuestras palabras. */
  dice: string;
  /**
   * `incorrecto`: da expresamente por incorrecta la forma del error típico.
   * `forma-obligatoria`: dice que la forma correcta es obligatoria, sin mostrar la otra como incorrecta.
   * `no-se-pronuncia`: ninguna de las dos cosas.
   */
  veredicto: 'incorrecto' | 'forma-obligatoria' | 'no-se-pronuncia';
  /** true si describe la forma del error típico como variante en uso. */
  describeVariacion: boolean;
}

export interface Rule {
  id: string;
  titulo: string;
  nivel: string;
  regla: string;
  porque?: string;
  ejemplos: Example[];
  errorTipico?: { incorrecto: string; correcto: string; explicacion: string };
  /** Frases correctas que no se deben corregir aunque parezcan contradecir la regla. */
  noCorregir?: Example[];
  /** Variantes descritas en una fuente: no son error, aunque no sean lo más habitual. */
  variantes?: { forma: string; nota: string; fuente: string }[];
  /** Obras miradas para decidir si el tutor puede marcar el error típico (ver gramatikaRepository.ts). */
  consultadas?: Consulted[];
  fuentes?: { documento: string; seccion: string; norma?: string }[];
}

export type Condition = 'con-reglas' | 'sin-reglas';

export interface ChatMessage {
  role: 'system' | 'user';
  content: string;
}

/**
 * El id va solo en su línea «id:», sin corchetes (desde el 02-12-2026). Con «[id] título», latxa-qwen-4b
 * copiaba los corchetes y gemma-kimu-9b recortaba el prefijo o ponía el título; así citan casi siempre bien.
 */
export function renderRule(rule: Rule): string {
  const lines = [`id: ${rule.id}`, `Título: ${rule.titulo} (nivel ${rule.nivel})`, `Regla: ${rule.regla}`];
  if (rule.porque) lines.push(`Por qué: ${rule.porque}`);
  lines.push(`Ejemplos: ${rule.ejemplos.map((e) => `${e.eu} (${e.es})`).join('; ')}`);
  if (rule.errorTipico) {
    const { incorrecto, correcto, explicacion } = rule.errorTipico;
    lines.push(`Error típico: «${incorrecto}» → «${correcto}». ${explicacion}`);
  }
  if (rule.noCorregir?.length) {
    lines.push(`Son correctas, no las corrijas: ${rule.noCorregir.map((e) => `${e.eu} (${e.es})`).join('; ')}`);
  }
  if (rule.variantes?.length) {
    lines.push(
      `Variantes descritas, no son error (puedes decir cuál es la forma habitual): ${rule.variantes.map((v) => `${v.forma} (${v.nota})`).join('; ')}`
    );
  }
  return lines.join('\n');
}

const SYSTEM_INTRO =
  'Eres la profesora de euskera batua del curso «Euskera mágico», para adultos principiantes con perfil TDAH y altas capacidades.';
const SYSTEM_RULES: Record<Condition, string> = {
  'con-reglas':
    '- Basa tu respuesta solo en las reglas de la base que te doy. Si no bastan para decidir, dilo en "correction" y no inventes reglas ni formas.',
  'sin-reglas': '- Basa tu respuesta en la norma de Euskaltzaindia.',
};
const SYSTEM_STYLE = [
  '- Si lo que escribe el estudiante es correcto, dilo y no lo cambies: hay usos que parecen raros y son correctos en batua.',
  '- Explica en castellano, en una o dos frases cortas. Sin emojis. Sin culpa: el error es un dato de calibración.',
  '- Responde solo con un objeto JSON, sin texto alrededor.',
];

// Con reglas, el reglaId pide copiar la línea «id:» (02-12-2026). Sin reglas no hay esa línea: queda como antes.
const REGLA_ID: Record<Condition, { review: string; doubt: string }> = {
  'con-reglas': {
    review: 'el id exacto de la regla que aplicas, copiado de su línea «id:»; o null si la frase es correcta',
    doubt: 'el id exacto de la regla que aplicas, copiado de su línea «id:»; o null',
  },
  'sin-reglas': {
    review: 'id de la regla que aplicas si hay error, o null si la frase es correcta',
    doubt: 'id de la regla que aplicas, o null',
  },
};
const reviewShape = (condition: Condition) =>
  `{"hayError": true o false, "euskeraText": "la forma correcta en euskera batua", "translation": "traducción al castellano", "correction": "explicación breve en castellano, o null si no hay error", "reglaId": "${REGLA_ID[condition].review}"}`;
const doubtShape = (condition: Condition) =>
  `{"hayError": null, "euskeraText": "un ejemplo corto en euskera batua", "translation": "traducción al castellano", "correction": "respuesta breve en castellano", "reglaId": "${REGLA_ID[condition].doubt}"}`;

/**
 * Mensajes para el modelo. `revision`: comprueba una frase del estudiante; `duda`: responde una pregunta.
 * Es el mismo texto que mide la prueba comparativa (evaluacion/tutor/): si cambia, hay que repetirla.
 */
export function buildTutorMessages(
  kind: 'revision' | 'duda',
  input: string,
  rules: Rule[],
  condition: Condition = 'con-reglas'
): ChatMessage[] {
  const system = [SYSTEM_INTRO, 'Normas:', SYSTEM_RULES[condition], ...SYSTEM_STYLE].join('\n');
  const intro =
    kind === 'duda'
      ? `El estudiante pregunta: «${input}»`
      : `Revisión al final de la clase. El estudiante escribió: «${input}»`;
  const rulesText =
    condition === 'con-reglas' ? `\n\nREGLAS DE LA BASE:\n\n${rules.map(renderRule).join('\n\n')}` : '';
  const shape = kind === 'duda' ? doubtShape(condition) : reviewShape(condition);
  const idNote = condition === 'sin-reglas' ? ' (pon null en "reglaId")' : '';
  return [
    { role: 'system', content: system },
    { role: 'user', content: `${intro}${rulesText}\n\nDevuelve este JSON${idNote}:\n${shape}` },
  ];
}

export interface TutorJson {
  hayError: boolean | null;
  euskeraText: string;
  translation?: string;
  correction?: string | null;
  reglaId?: string | null;
}

export type Format = 'json' | 'json-extraido' | 'invalido';

/** Acepta JSON puro o JSON envuelto en texto o en un bloque ```json. */
export function parseReply(raw: string): { json: TutorJson | null; formato: Format } {
  const tryParse = (s: string): TutorJson | null => {
    try {
      const value = JSON.parse(s);
      return value && typeof value === 'object' && typeof value.euskeraText === 'string' ? (value as TutorJson) : null;
    } catch {
      return null;
    }
  };
  const direct = tryParse(raw.trim());
  if (direct) return { json: direct, formato: 'json' };
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start !== -1 && end > start) {
    const inner = tryParse(raw.slice(start, end + 1));
    if (inner) return { json: inner, formato: 'json-extraido' };
  }
  return { json: null, formato: 'invalido' };
}

/** Minúsculas, sin puntuación y con espacios en los bordes, para comparar palabras completas. */
export function normalize(text: string): string {
  const clean = text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[.,;:!?¡¿«»"'()…“”‘’*_[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return ` ${clean} `;
}

export const containsPhrase = (text: string, phrase: string) => normalize(text).includes(normalize(phrase));

/** El id citado, sin la etiqueta «id:» que a veces copia gemma-kimu-9b de la cabecera de la regla. Nada más se corrige. */
export const citedRule = (reglaId: string | null | undefined) =>
  typeof reglaId === 'string' ? reglaId.replace(/^\s*id:\s*/i, '').trim() : reglaId;

export const MAX_EXPLANATION = 280;
export const EMOJI = /\p{Extended_Pictographic}/u;

