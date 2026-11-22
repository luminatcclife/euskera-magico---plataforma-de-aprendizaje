/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Diccionario en red (base_conocimiento/diccionario_en_red.json): tipos, transcripción de cada
 * entrada, nombre de su archivo de audio y escritura del archivo con un formato estable.
 *
 * La transcripción se guarda en el JSON para que el tutor, el evaluador y quien revise la base
 * la lean sin ejecutar código. Sale siempre de las reglas de src/utils/euskeraPhonetics.ts
 * (cap. 19, «Reglas aplicadas»): el test comprueba que lo guardado coincide con lo que dan.
 * Para regenerarla: `node src/utils/transcribeNetworkDictionary.ts`.
 */
import { toReadingGuide, transcribeText, type PhoneticOptions } from './euskeraPhonetics.ts';

export interface DictionarySource {
  documento: string;
  seccion: string;
}

export interface PronunciationVariant {
  afi: string;
  nota: string;
}

export interface Transcription {
  /** AFI amplio, por sílabas y entre barras, en la pronunciación cuidada general: /i.kas̺.le/. */
  afi: string;
  /** Guía de lectura para hispanohablantes: «i-kas-le». Conserva z, s, tz y ts. */
  lectura: string;
  /** Pronunciaciones que la base da por correctas y cambian la transcripción. */
  variantes?: PronunciationVariant[];
}

export interface WordAudio {
  /** Nombre del archivo, dentro de la carpeta que indica `audio.carpeta` del diccionario. */
  archivo: string;
  voz: string;
  /** Escuchado por una persona y aceptado. Sin esto, la aplicación no debe ofrecerlo. */
  revisado: boolean;
}

/** Qué se ha comprobado en una obra externa. */
export type ContrastCheck = 'forma' | 'traduccion' | 'pieza' | 'transcripcion';

/** Comprobación en una obra externa ([EH], [Elhuyar], [OEH], [EBE]): se enlaza, no se copia. */
export interface Contrast {
  obra: string;
  entrada: string;
  comprueba: ContrastCheck[];
  fecha: string;
  /** Solo si la obra no tiene plantilla de enlace en `contraste.obras`. */
  url?: string;
  nota?: string;
}

export interface NetworkWord {
  eu: string;
  es: string;
  pieza: string;
  valor: string;
  transcripcion: Transcription;
  fuentes?: DictionarySource[];
  contrastado?: Contrast[];
  comprobar?: string;
  audio?: WordAudio;
}

export interface WordFamily {
  raiz: string;
  significado: string;
  campo: string;
  fuentes?: DictionarySource[];
  comprobar?: string;
  palabras: NetworkWord[];
}

export interface NetworkDictionary {
  version: number;
  descripcion: string;
  estado: string;
  transcripcion: { generador: string; formato: string; fuentes: DictionarySource[] };
  /** Plantillas de enlace por obra; `{entrada}` se sustituye por la entrada consultada. */
  contraste: { descripcion: string; obras: Record<string, string> };
  audio: {
    estado: string;
    carpeta: string;
    formato: string;
    fuente: { nombre: string; url: string; version?: string; licencia: string; voces: string; atribucion: string };
    /** Cómo se generó: guion, entorno, ajustes e informe. */
    generacion?: { guion: string; entorno: string; ajustes: string; informe: string };
    /** Medida de las sibilantes en los pares mínimos, con cada voz. */
    sibilantes?: string;
    comprobar: string[];
    plan: string[];
  };
  familias: WordFamily[];
}

/** Variantes válidas según el cap. 01: se activan una a una sobre la pronunciación cuidada. */
export const PRONUNCIATION_VARIANTS: { option: keyof PhoneticOptions; nota: string }[] = [
  { option: 'palatalize', nota: 'l y n tras i, como ll y ñ' },
  { option: 'velarJ', nota: 'j como la jota castellana' },
  { option: 'aspirateH', nota: 'h aspirada, como al norte de los Pirineos' },
];

/** Transcripción de una entrada (palabra o expresión de varias palabras). */
export function transcriptionFor(eu: string): Transcription {
  const afi = transcribeText(eu);
  const variantes = PRONUNCIATION_VARIANTS.map((v) => ({
    afi: transcribeText(eu, { [v.option]: true }),
    nota: v.nota,
  })).filter((v) => v.afi !== afi);
  return variantes.length > 0 ? { afi, lectura: toReadingGuide(eu), variantes } : { afi, lectura: toReadingGuide(eu) };
}

/** Nombre del archivo de audio de una entrada: «Euskal Herria» → «euskal-herria.wav». */
export function audioFileName(eu: string): string {
  const slug = eu
    .toLowerCase()
    .replace(/ñ/g, 'n')
    .replace(/ü/g, 'u')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug}.wav`;
}

/** Enlace a la entrada consultada en una obra externa. */
export function contrastUrl(data: Pick<NetworkDictionary, 'contraste'>, contrast: Contrast): string {
  if (contrast.url) return contrast.url;
  const template = data.contraste.obras[contrast.obra];
  if (!template) throw new Error(`Sin plantilla de enlace para ${contrast.obra}`);
  return template.replace('{entrada}', encodeURIComponent(contrast.entrada));
}

/* ------------------------------------------------------------------ */
/* Escritura del JSON: una palabra por línea y claves en orden fijo     */
/* ------------------------------------------------------------------ */

const WORD_KEYS = ['eu', 'es', 'pieza', 'valor', 'transcripcion', 'fuentes', 'contrastado', 'comprobar', 'audio'];
const FAMILY_KEYS = ['raiz', 'significado', 'campo', 'fuentes', 'comprobar', 'palabras'];

function ordered(object: Record<string, unknown>, keys: string[]): [string, unknown][] {
  const known = keys.filter((k) => object[k] !== undefined).map((k) => [k, object[k]] as [string, unknown]);
  const rest = Object.entries(object).filter(([k, v]) => !keys.includes(k) && v !== undefined);
  return [...known, ...rest];
}

/** Un valor JSON en una sola línea, con espacios como en el resto de la base: { "a": 1 }. */
function inline(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(inline).join(', ')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined);
    return `{ ${entries.map(([k, v]) => `${JSON.stringify(k)}: ${inline(v)}`).join(', ')} }`;
  }
  return JSON.stringify(value);
}

function indentBlock(text: string, spaces: number): string {
  return text.replace(/\n/g, `\n${' '.repeat(spaces)}`);
}

/** Texto del archivo: cabecera legible, familias con una palabra por línea. */
export function serializeDictionary(data: NetworkDictionary): string {
  const top = Object.entries(data)
    .filter(([key]) => key !== 'familias')
    .map(([key, value]) => `  ${JSON.stringify(key)}: ${indentBlock(JSON.stringify(value, null, 2), 2)}`);
  const families = data.familias.map((family) => {
    const lines = ordered(family as unknown as Record<string, unknown>, FAMILY_KEYS)
      .filter(([key]) => key !== 'palabras')
      .map(([key, value]) => `      ${JSON.stringify(key)}: ${inline(value)}`);
    const words = family.palabras.map(
      (word) =>
        `        { ${ordered(word as unknown as Record<string, unknown>, WORD_KEYS)
          .map(([k, v]) => `${JSON.stringify(k)}: ${inline(v)}`)
          .join(', ')} }`
    );
    return `    {\n${[...lines, `      "palabras": [\n${words.join(',\n')}\n      ]`].join(',\n')}\n    }`;
  });
  return `{\n${[...top, `  "familias": [\n${families.join(',\n')}\n  ]`].join(',\n')}\n}\n`;
}
