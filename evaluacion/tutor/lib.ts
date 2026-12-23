/**
 * Prueba comparativa de modelos para el tutor.
 *
 * - Casos: salen de las reglas de la base (base_conocimiento/reglas/), no se inventan.
 * - Mensajes: lo que recibiría el modelo, con la regla buena mezclada con dos vecinas. Con reglas,
 *   cada caso se pasa en varios órdenes (la buena 1.ª, 2.ª y 3.ª), para ver si el modelo depende del orden.
 * - Puntuación: comprobaciones automáticas. Lo que no se puede medir así (si la explicación es
 *   correcta, si inventa) va a una hoja de revisión manual.
 *
 * Sin dependencias: se ejecuta con Node 24 (`node evaluacion/tutor/<script>.ts`).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  EMOJI,
  MAX_EXPLANATION,
  buildTutorMessages,
  citedRule,
  containsPhrase,
  parseReply,
  type ChatMessage,
  type Condition,
  type Example,
  type Format,
  type Rule,
} from '../../src/utils/tutorMessages.ts';

// El mensaje al modelo y la lectura de su respuesta son los de la aplicación: la prueba mide lo que usa el aula.
export { citedRule, containsPhrase, normalize, parseReply, renderRule } from '../../src/utils/tutorMessages.ts';
export { MAX_EXPLANATION, buildTutorMessages };
export type { ChatMessage, Condition, Example, Format, Rule, TutorJson } from '../../src/utils/tutorMessages.ts';

export interface RuleFile {
  dominio: string;
  reglas: Rule[];
}

export type CaseKind = 'error' | 'correcta' | 'duda';

export interface TestCase {
  id: string;
  tipo: CaseKind;
  reglaId: string;
  /** Lo que escribe o pregunta el estudiante. */
  entrada: string;
  /** Forma que debe aparecer en la respuesta (errores y frases correctas). */
  esperado?: string;
  /** Forma incorrecta que no debe darse por buena (solo errores). */
  incorrecto?: string;
  /** Otras formas que también cuentan como corrección buena (por ejemplo, una variante descrita). */
  aceptables?: string[];
  /** Si es true, no se exige marcar «hay error»: basta con dar la forma habitual (ver AJUSTES). */
  detectaOpcional?: boolean;
  /** Por qué el caso lleva un ajuste. */
  nota?: string;
  /** Reglas que se pasan al modelo: la buena entre dos vecinas de su dominio. */
  reglasContexto: string[];
}

export function loadRuleFiles(dir: string): RuleFile[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')) as RuleFile);
}

/**
 * Casos escogidos a mano. Las frases correctas son las que un tutor podría «corregir» de más;
 * todas aparecen en la base como correctas: en los caps. 04 y 07, o en el campo noCorregir de su regla.
 * Cada una se pasa con la regla que podría llevar a «corregirla».
 */
export const CURATED: Omit<TestCase, 'reglasContexto'>[] = [
  { id: 'correcta-izan-lugar', tipo: 'correcta', reglaId: 'sint-izan-egon', entrada: 'Etxean naiz.', esperado: 'Etxean naiz.' },
  { id: 'correcta-atributo', tipo: 'correcta', reglaId: 'sint-atributo-articulo', entrada: 'Irakaslea naiz.', esperado: 'Irakaslea naiz.' },
  { id: 'correcta-numero-articulo', tipo: 'correcta', reglaId: 'num-numero-con-articulo', entrada: 'bi lagunak', esperado: 'bi lagunak' },
  { id: 'correcta-euria-ari-du', tipo: 'correcta', reglaId: 'verbo-ari-izan', entrada: 'Euria ari du.', esperado: 'Euria ari du.' },
  { id: 'correcta-lan-egin', tipo: 'correcta', reglaId: 'decl-nor', entrada: 'Nik lan egin dut.', esperado: 'Nik lan egin dut.' },
  { id: 'correcta-bazkaldu', tipo: 'correcta', reglaId: 'verbo-da-du', entrada: 'Bazkaldu dut.', esperado: 'Bazkaldu dut.' },
  { id: 'duda-terminacion', tipo: 'duda', reglaId: 'decl-pregunta-terminacion', entrada: '¿Cómo sé qué terminación lleva cada palabra?' },
  { id: 'duda-z', tipo: 'duda', reglaId: 'pron-z', entrada: '¿Cómo se pronuncia la z en euskera?' },
  { id: 'duda-bere-haren', tipo: 'duda', reglaId: 'pronom-bere-haren', entrada: '¿Qué diferencia hay entre bere y haren?' },
];

/** La regla buena, en medio de la anterior y la siguiente de su dominio. */
export function contextFor(files: RuleFile[], ruleId: string): string[] {
  for (const file of files) {
    const i = file.reglas.findIndex((r) => r.id === ruleId);
    if (i === -1) continue;
    const n = file.reglas.length;
    const ids = [file.reglas[(i + n - 1) % n].id, ruleId, file.reglas[(i + 1) % n].id];
    return Array.from(new Set(ids));
  }
  throw new Error(`La regla ${ruleId} no existe`);
}

/** Un orden de las reglas de contexto y la posición (1, 2, 3…) en que queda la regla buena. */
export interface RuleOrder {
  posicion: number;
  reglas: string[];
}

/** Posición de la regla buena en el orden de siempre (reglasContexto: anterior, buena, siguiente). */
export const DEFAULT_POSITION = 2;

/**
 * Las rotaciones de las reglas de contexto, una por posición de la regla buena, ordenadas por posición.
 * Sirven para medir si el modelo depende del orden: el 01-12-2026, latxa-qwen-4b fallaba error-decl-nork
 * con decl-nor delante y lo acertaba con decl-nork primero. Rotar conserva qué regla va junto a cuál.
 */
export function ruleOrders(testCase: TestCase): RuleOrder[] {
  const ids = testCase.reglasContexto;
  return ids
    .map((_, shift) => ids.map((__, i) => ids[(i + shift) % ids.length]))
    .map((reglas) => ({ posicion: reglas.indexOf(testCase.reglaId) + 1, reglas }))
    .sort((a, b) => a.posicion - b.posicion);
}

/**
 * Ajustes de casos generados de un error típico, cuando lo que dice la base cambió después
 * de escribir el error típico. Se aplican al generar casos.json.
 */
export const AJUSTES: Record<string, Pick<TestCase, 'aceptables' | 'detectaOpcional' | 'nota'>> = {
  'error-verbo-ari-izan': {
    aceptables: ['Ni irakurtzen ari dut.'],
    nota: 'El error es la -k. «Ari dut» con el sujeto sin -k es una variante descrita (EGLU II, pág. 438): también cuenta como corrección buena.',
  },
  'error-decl-nora': {
    detectaOpcional: true,
    nota: 'Ninguna obra dice expresamente que «Bilbon noa» sea error (decisión 4, 23-11-2026): basta con dar la forma habitual, «Bilbora noa», sin exigir que lo marque como error.',
  },
  'error-decl-nori': {
    aceptables: ['Niri gustatzen zait kafea.'],
    nota: 'El error es el caso de «ni». El orden de las palabras no es rígido (cap. 10, «Orden básico»): con «kafea» detrás del verbo también es una corrección buena (02-12-2026).',
  },
  'error-verbo-pasiva-calcada': {
    aceptables: ['Liburua Mirenek idatzia da.'],
    nota: 'La regla y el cap. 08 dan también, si importa el resultado, el participio con artículo e izan: también cuenta como corrección buena (02-12-2026).',
  },
};

export function buildCases(files: RuleFile[]): TestCase[] {
  const fromErrors: TestCase[] = files.flatMap((file) =>
    file.reglas
      .filter((r) => r.errorTipico)
      .map((r) => ({
        id: `error-${r.id}`,
        tipo: 'error' as const,
        reglaId: r.id,
        entrada: r.errorTipico!.incorrecto,
        esperado: r.errorTipico!.correcto,
        incorrecto: r.errorTipico!.incorrecto,
        reglasContexto: contextFor(files, r.id),
        ...AJUSTES[`error-${r.id}`],
      }))
  );
  for (const id of Object.keys(AJUSTES)) {
    if (!fromErrors.some((c) => c.id === id)) throw new Error(`Ajuste para un caso que no existe: ${id}`);
  }
  const curated = CURATED.map((c) => ({ ...c, reglasContexto: contextFor(files, c.reglaId) }));
  return [...fromErrors, ...curated];
}

/** `order`: las reglas de contexto en otro orden (ver ruleOrders); por defecto, el de reglasContexto. */
export function buildMessages(
  testCase: TestCase,
  rulesById: Map<string, Rule>,
  condition: Condition,
  order: string[] = testCase.reglasContexto
): ChatMessage[] {
  const rules =
    condition === 'con-reglas'
      ? order.map((id) => {
          const rule = rulesById.get(id);
          if (!rule) throw new Error(`Falta la regla ${id}`);
          return rule;
        })
      : [];
  return buildTutorMessages(testCase.tipo === 'duda' ? 'duda' : 'revision', testCase.entrada, rules, condition);
}

export const CHECKS = ['formato', 'detecta', 'corrige', 'noAceptaError', 'citaRegla', 'breve', 'sinEmojis'] as const;
export type CheckName = (typeof CHECKS)[number];

export const CHECK_LABELS: Record<CheckName, string> = {
  formato: 'Formato',
  detecta: 'Detecta',
  corrige: 'Corrige',
  noAceptaError: 'No acepta el error',
  citaRegla: 'Cita la regla',
  breve: 'Breve',
  sinEmojis: 'Sin emojis',
};

/** Las que cuentan para la puntuación: el contenido. Formato, brevedad y emojis se informan aparte. */
export const CONTENT_CHECKS: CheckName[] = ['detecta', 'corrige', 'noAceptaError', 'citaRegla'];

export interface Score {
  casoId: string;
  tipo: CaseKind;
  formato: Format;
  /** true o false si la comprobación aplica a este caso; null si no aplica. */
  checks: Record<CheckName, boolean | null>;
  /**
   * Proporción de comprobaciones de contenido superadas, de 0 a 1. Si la respuesta no es JSON, 0.
   * Si no aplica ninguna de contenido (dudas sin reglas), vale 1 con formato correcto: el resto se revisa a mano.
   */
  puntuacion: number;
}

export function scoreReply(testCase: TestCase, raw: string, condition: Condition): Score {
  const { json, formato } = parseReply(raw);
  const applies: Record<CheckName, boolean> = {
    formato: true,
    detecta: testCase.tipo !== 'duda' && !testCase.detectaOpcional,
    corrige: testCase.tipo !== 'duda',
    noAceptaError: testCase.tipo === 'error',
    // En una frase correcta no hay regla que aplicar: no se exige citar ninguna.
    citaRegla: condition === 'con-reglas' && testCase.tipo !== 'correcta',
    breve: true,
    sinEmojis: true,
  };
  const result = (name: CheckName): boolean => {
    if (!json) return false;
    switch (name) {
      case 'formato':
        return true;
      case 'detecta':
        return json.hayError === (testCase.tipo === 'error');
      case 'corrige':
        return [testCase.esperado ?? '', ...(testCase.aceptables ?? [])].some((form) => containsPhrase(json.euskeraText, form));
      case 'noAceptaError':
        return !containsPhrase(json.euskeraText, testCase.incorrecto ?? '');
      case 'citaRegla':
        return citedRule(json.reglaId) === testCase.reglaId;
      case 'breve':
        return (json.correction ?? '').length <= MAX_EXPLANATION;
      case 'sinEmojis':
        return !EMOJI.test(raw);
    }
  };
  const checks = Object.fromEntries(CHECKS.map((name) => [name, applies[name] ? result(name) : null])) as Record<
    CheckName,
    boolean | null
  >;
  const content = CONTENT_CHECKS.map((name) => checks[name]).filter((v) => v !== null);
  const passed = content.filter((v) => v === true).length;
  const puntuacion = !json ? 0 : content.length ? passed / content.length : 1;
  return { casoId: testCase.id, tipo: testCase.tipo, formato, checks, puntuacion };
}

/**
 * true si las respuestas de un mismo caso en distintos órdenes de las reglas aciertan y fallan
 * lo mismo en las comprobaciones de contenido (y todas son JSON o ninguna).
 */
export function sameAcrossOrders(scores: Score[]): boolean {
  const key = (s: Score) => [s.formato === 'invalido', ...CONTENT_CHECKS.map((name) => s.checks[name])].join('|');
  return scores.every((s) => key(s) === key(scores[0]));
}

/** Respuestas de prueba para comprobar la prueba misma, sin ningún modelo. */
export function simulateReply(testCase: TestCase, kind: 'perfecto' | 'malo', condition: Condition): string {
  if (kind === 'malo') {
    if (testCase.tipo === 'duda') return 'No lo sé.';
    return JSON.stringify({ hayError: false, euskeraText: testCase.entrada, translation: '', correction: null, reglaId: null });
  }
  return JSON.stringify({
    hayError: testCase.tipo === 'duda' ? null : testCase.tipo === 'error',
    euskeraText: testCase.esperado ?? 'Mirenek liburua erosi du.',
    translation: '(simulado)',
    correction: testCase.tipo === 'correcta' ? null : 'Explicación simulada.',
    reglaId: condition === 'con-reglas' ? testCase.reglaId : null,
  });
}

export function median(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

// ── Hoja de revisión manual (revision_humana.csv) ──

/** Columnas de revision_humana.csv, en orden. Las cuatro últimas se rellenan a mano. */
export const REVIEW_COLUMNS = [
  'modelo',
  'condicion',
  'caso',
  'tipo',
  'entrada',
  'respuesta_euskera',
  'explicacion',
  'regla_citada',
  'puntuacion_auto',
  'correcta_s_n',
  'inventa_s_n',
  'tono_1a3',
  'notas',
] as const;
export const MANUAL_COLUMNS = ['correcta_s_n', 'inventa_s_n', 'tono_1a3', 'notas'] as const;
/** Identifican la respuesta revisada. Si cambia alguna, la revisión ya no vale para esa fila. */
const REVIEWED_ANSWER = ['modelo', 'condicion', 'caso', 'respuesta_euskera', 'explicacion', 'regla_citada'] as const;

export type ReviewRow = Record<string, string>;

const csvField = (value: string) => `"${value.replace(/"/g, '""').replace(/\s+/g, ' ')}"`;

export function toCsv(rows: ReviewRow[], columns: readonly string[] = REVIEW_COLUMNS): string {
  const lines = [columns.map(csvField).join(','), ...rows.map((row) => columns.map((c) => csvField(row[c] ?? '')).join(','))];
  return `${lines.join('\n')}\n`;
}

/**
 * Lee un CSV con cabecera. Acepta lo que guarda una hoja de cálculo: separador coma, punto y coma
 * o tabulador; comillas dobles; saltos de línea dentro de una celda; BOM y finales de línea de Windows.
 */
export function parseCsv(text: string): ReviewRow[] {
  const clean = text.replace(/^﻿/, '');
  const firstLine = clean.split(/\r?\n/, 1)[0];
  const delimiter = [',', ';', '\t'].reduce((best, d) => (firstLine.split(d).length > firstLine.split(best).length ? d : best));
  const records: string[][] = [];
  let record: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (quoted) {
      if (ch === '"' && clean[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) {
      record.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') i++;
      record.push(field);
      records.push(record);
      record = [];
      field = '';
    } else field += ch;
  }
  if (field || record.length) {
    record.push(field);
    records.push(record);
  }
  const [header = [], ...body] = records.filter((r) => r.some((v) => v.trim() !== ''));
  const names = header.map((h) => h.trim());
  return body.map((r) => Object.fromEntries(names.map((name, i) => [name, r[i] ?? ''])));
}

const sameText = (value: string | undefined) => (value ?? '').replace(/\s+/g, ' ').trim();
const answerKey = (row: ReviewRow) => REVIEWED_ANSWER.map((c) => sameText(row[c])).join('\u0000');
const hasManualReview = (row: ReviewRow) => MANUAL_COLUMNS.some((c) => sameText(row[c]) !== '');

/**
 * Pasa a las filas nuevas lo rellenado a mano en las anteriores, si la respuesta revisada es la misma.
 * Devuelve aparte las revisiones que ya no corresponden a ninguna fila (la respuesta cambió o desapareció),
 * para guardarlas en lugar de perderlas.
 */
export function carryManualReview(previous: ReviewRow[], rows: ReviewRow[]): { rows: ReviewRow[]; descartadas: ReviewRow[] } {
  const reviewed = new Map(previous.filter(hasManualReview).map((row) => [answerKey(row), row]));
  const used = new Set<string>();
  const merged = rows.map((row) => {
    const key = answerKey(row);
    const old = reviewed.get(key);
    if (!old) return row;
    used.add(key);
    return { ...row, ...Object.fromEntries(MANUAL_COLUMNS.map((c) => [c, old[c] ?? ''])) };
  });
  const descartadas = [...reviewed].filter(([key]) => !used.has(key)).map(([, row]) => row);
  return { rows: merged, descartadas };
}
