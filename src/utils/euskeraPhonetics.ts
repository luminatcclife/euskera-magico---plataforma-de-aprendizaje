/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Fonética del euskera batua: de la grafía al sonido, y comparación de pronunciación.
 * Ver base_conocimiento/01_fonetica_y_pronunciacion.md y 19_pronunciacion_y_tecnologia_del_habla.md.
 *
 * - transcribeWord / transcribeText: transcripción fonológica amplia en AFI, por sílabas.
 *   El euskera se lee casi como se escribe, así que bastan reglas deterministas. No marca el
 *   acento: varía entre dialectos y la norma de pronunciación cuidada no fija un patrón único.
 * - toReadingGuide: guía de lectura para hispanohablantes. Conserva z, s, tz y ts tal cual
 *   (no tienen equivalente fiable en la ortografía castellana) y las explica con findTrickySounds.
 * - comparePronunciation: compara el texto esperado con lo que ha entendido un reconocedor de
 *   voz. Mide si se entiende la frase; no evalúa cada sonido (eso exige alinear el audio con
 *   los fonemas, fuera del navegador).
 */

export interface PhoneticOptions {
  /** Pronunciar ll y ñ tras i (mutila → [mutiʎa]). Las dos pronunciaciones son correctas. */
  palatalize?: boolean;
  /** Pronunciar la h aspirada (variedades del norte). */
  aspirateH?: boolean;
  /** Pronunciar la j como jota castellana (habitual en Gipuzkoa y Bizkaia). */
  velarJ?: boolean;
  /** Unir «ez» al verbo siguiente, como al hablar (ez da → [ezta]). */
  linkNegation?: boolean;
}

interface SoundUnit {
  graph: string;
  ipa: string;
  guide: string;
  isVowel: boolean;
}

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
const FALLING_DIPHTHONGS = new Set(['ai', 'ei', 'oi', 'ui', 'au', 'eu']);
const CLUSTER_FIRST = new Set(['p', 'b', 't', 'd', 'k', 'g', 'f']);

const DIGRAPHS: Record<string, { ipa: string; guide: string }> = {
  tx: { ipa: 't͡ʃ', guide: 'ch' },
  tz: { ipa: 't͡s̻', guide: 'tz' },
  ts: { ipa: 't͡s̺', guide: 'ts' },
  tt: { ipa: 'c', guide: 'ty' },
  dd: { ipa: 'ɟ', guide: 'dy' },
  ll: { ipa: 'ʎ', guide: 'll' },
  rr: { ipa: 'r', guide: 'rr' },
};

const SINGLES: Record<string, { ipa: string; guide: string }> = {
  a: { ipa: 'a', guide: 'a' },
  e: { ipa: 'e', guide: 'e' },
  i: { ipa: 'i', guide: 'i' },
  o: { ipa: 'o', guide: 'o' },
  u: { ipa: 'u', guide: 'u' },
  b: { ipa: 'b', guide: 'b' },
  c: { ipa: 'k', guide: 'k' },
  d: { ipa: 'd', guide: 'd' },
  f: { ipa: 'f', guide: 'f' },
  g: { ipa: 'g', guide: 'g' },
  h: { ipa: '', guide: '' },
  j: { ipa: 'j', guide: 'y' },
  k: { ipa: 'k', guide: 'k' },
  l: { ipa: 'l', guide: 'l' },
  m: { ipa: 'm', guide: 'm' },
  n: { ipa: 'n', guide: 'n' },
  ñ: { ipa: 'ɲ', guide: 'ñ' },
  p: { ipa: 'p', guide: 'p' },
  q: { ipa: 'k', guide: 'k' },
  r: { ipa: 'r', guide: 'r' },
  s: { ipa: 's̺', guide: 's' },
  t: { ipa: 't', guide: 't' },
  v: { ipa: 'b', guide: 'b' },
  w: { ipa: 'w', guide: 'u' },
  x: { ipa: 'ʃ', guide: 'sh' },
  y: { ipa: 'j', guide: 'y' },
  z: { ipa: 's̻', guide: 'z' },
};

/** Deja solo letras, en minúscula. */
function cleanWord(word: string): string {
  return word.toLowerCase().replace(/[^a-zñü]/g, '').replace(/ü/g, 'u');
}

/** Divide una palabra en unidades de sonido y aplica las reglas de contexto. */
function toUnits(word: string, options: PhoneticOptions): SoundUnit[] {
  const clean = cleanWord(word);
  const raw: SoundUnit[] = [];
  for (let i = 0; i < clean.length; i++) {
    const pair = clean.slice(i, i + 2);
    if (DIGRAPHS[pair]) {
      raw.push({ graph: pair, ...DIGRAPHS[pair], isVowel: false });
      i++;
      continue;
    }
    const letter = clean[i];
    const sound = SINGLES[letter];
    if (sound) raw.push({ graph: letter, ...sound, isVowel: VOWELS.has(letter) });
  }

  // Diptongos decrecientes: la segunda vocal se une a la primera (la h los impide)
  const merged: SoundUnit[] = [];
  for (let i = 0; i < raw.length; i++) {
    const current = raw[i];
    const next = raw[i + 1];
    if (current.isVowel && next?.isVowel && FALLING_DIPHTHONGS.has(current.graph + next.graph)) {
      merged.push({
        graph: current.graph + next.graph,
        ipa: `${current.ipa}${next.ipa}̯`,
        guide: current.guide + next.guide,
        isVowel: true,
      });
      i++;
    } else {
      merged.push({ ...current });
    }
  }

  return merged.map((unit, i) => {
    const prev = merged[i - 1];
    const next = merged[i + 1];
    switch (unit.graph) {
      case 'r': {
        // Vibrante simple entre vocales y en grupo (tr, br…); múltiple en los demás casos
        const afterVowel = prev?.isVowel === true;
        const inCluster = prev !== undefined && CLUSTER_FIRST.has(prev.graph);
        return next?.isVowel && (afterVowel || inCluster) ? { ...unit, ipa: 'ɾ' } : unit;
      }
      case 'n':
        if (next && (next.graph === 'p' || next.graph === 'b')) return { ...unit, ipa: 'm', guide: 'm' };
        if (next && (next.graph === 'k' || next.graph === 'g')) return { ...unit, ipa: 'ŋ' };
        if (options.palatalize && prev?.isVowel && prev.graph.endsWith('i') && next?.isVowel) {
          return { ...unit, ipa: 'ɲ', guide: 'ñ' };
        }
        return unit;
      case 'l':
        if (options.palatalize && prev?.isVowel && prev.graph.endsWith('i') && next?.isVowel) {
          return { ...unit, ipa: 'ʎ', guide: 'll' };
        }
        return unit;
      case 'g':
        return next?.isVowel && (next.graph.startsWith('e') || next.graph.startsWith('i'))
          ? { ...unit, guide: 'gu' }
          : unit;
      case 'h':
        return options.aspirateH ? { ...unit, ipa: 'h', guide: 'h' } : unit;
      case 'j':
        return options.velarJ ? { ...unit, ipa: 'x', guide: 'j' } : unit;
      default:
        return unit;
    }
  });
}

/** Agrupa las unidades en sílabas: V, CV, CVC; grupos de inicio solo oclusiva o f + l, r. */
function toSyllables(units: SoundUnit[]): SoundUnit[][] {
  const nuclei = units.map((u, i) => (u.isVowel ? i : -1)).filter((i) => i >= 0);
  if (nuclei.length === 0) return units.length > 0 ? [units] : [];
  const starts: number[] = [0];
  for (let k = 0; k < nuclei.length - 1; k++) {
    const from = nuclei[k] + 1;
    const to = nuclei[k + 1];
    const between = to - from;
    if (between <= 1) {
      starts.push(from);
    } else {
      const last = units[to - 1];
      const beforeLast = units[to - 2];
      const isOnsetCluster = CLUSTER_FIRST.has(beforeLast.graph) && (last.graph === 'l' || last.graph === 'r');
      starts.push(isOnsetCluster ? to - 2 : to - 1);
    }
  }
  return starts.map((start, i) => units.slice(start, starts[i + 1] ?? units.length));
}

/** Transcripción fonológica de una palabra, por sílabas, sin barras: «e.t͡ʃe.a». */
function transcribeBare(word: string, options: PhoneticOptions): string {
  return toSyllables(toUnits(word, options))
    .map((syllable) => syllable.map((u) => u.ipa).join(''))
    .filter(Boolean)
    .join('.');
}

/** Formas conjugadas frecuentes: la unión de «ez» solo se aplica ante un verbo conjugado. */
const FINITE_VERB =
  /^(?:da|dira|naiz|gara|zara|zarete|zen|ziren|nintzen|ginen|zinen|zineten|dut|du|dugu|duzu|duzue|dute|ditut|ditu|ditugu|dituzu|dituzue|dituzte|nuen|zuen|genuen|zenuen|zenuten|zuten|nituen|zituen|dago|daude|nago|gaude|zaude|zaudete|zegoen|zeuden|nengoen|dakit|daki|dakigu|dakizu|dakizue|dakite|zekien|nekien|dator|datoz|nator|gatoz|zatoz|doa|doaz|noa|goaz|zoaz|dauka\w*|zait\w*|zaio\w*|zaigu\w*|zaizu\w*|zaie\w*|zaizki\w+|dio|diot|diogu|diozu|diozue|diote|dit|digu|dizu|dizue|die|diet|didazu|didate|dizut|dizki\w+|zion|nion|zidan|zigun|luke|nuke|genuke|zenuke|lukete|litzateke|nintzateke|bada|badu|badira|banaiz|bagara|balitz|banu|daiteke|dezake\w*|nau\w*|gaitu\w*|zaitu\w*|naiteke|liteke)$/i;

/** Une «ez» al verbo siguiente como en el habla: ez da → ezta, ez naiz → enaiz, ez zen → etzen. */
export function linkNegation(text: string): string {
  return text.replace(/\bez\s+([a-zñ]+)/gi, (match, next: string) => {
    if (!FINITE_VERB.test(next)) return match;
    const first = next[0].toLowerCase();
    const rest = next.slice(1);
    if (first === 'd') return `ezt${rest}`;
    if (first === 'g') return `ezk${rest}`;
    if (first === 'b') return `ezp${rest}`;
    if (first === 'n' || first === 'l') return `e${first}${rest}`;
    if (first === 'z') return `etz${rest}`;
    return match;
  });
}

/** Transcripción fonológica amplia de una palabra, entre barras: /e.t͡ʃe.a/. */
export function transcribeWord(word: string, options: PhoneticOptions = {}): string {
  const bare = transcribeBare(word, options);
  return bare ? `/${bare}/` : '';
}

/** Transcripción de una frase: palabras separadas por espacios, entre barras. */
export function transcribeText(text: string, options: PhoneticOptions = {}): string {
  const source = options.linkNegation ? linkNegation(text) : text;
  const words = source
    .split(/\s+/)
    .map((w) => transcribeBare(w, options))
    .filter(Boolean);
  return words.length > 0 ? `/${words.join(' ')}/` : '';
}

/** Guía de lectura por sílabas para hispanohablantes: «gizon» → «gui-zon». */
export function toReadingGuide(text: string, options: PhoneticOptions = {}): string {
  const source = options.linkNegation ? linkNegation(text) : text;
  return source
    .split(/\s+/)
    .map((word) =>
      toSyllables(toUnits(word, options))
        .map((syllable) => syllable.map((u) => u.guide).join(''))
        .filter(Boolean)
        .join('-')
    )
    .filter(Boolean)
    .join(' ');
}

export interface TrickySound {
  graph: string;
  ipa: string;
  tipEs: string;
}

const TRICKY_TIPS: Record<string, { ipa: string; tipEs: string }> = {
  z: { ipa: 's̻', tipEs: 's suave, con la lengua plana tras los dientes. No es la z castellana' },
  s: { ipa: 's̺', tipEs: 's con la punta de la lengua hacia arriba' },
  x: { ipa: 'ʃ', tipEs: 'como «sh»' },
  tz: { ipa: 't͡s̻', tipEs: 't + z en un solo golpe' },
  ts: { ipa: 't͡s̺', tipEs: 't + s en un solo golpe' },
  tx: { ipa: 't͡ʃ', tipEs: 'como la «ch» castellana' },
  j: { ipa: 'j', tipEs: 'como la «y» de «yo» en la pronunciación cuidada' },
  h: { ipa: '', tipEs: 'no se pronuncia (al norte de los Pirineos, aspirada)' },
  ge: { ipa: 'g', tipEs: 'g suave, como en «gato»: ge = «gue», gi = «gui»' },
  tt: { ipa: 'c', tipEs: 't con la lengua contra el paladar' },
  dd: { ipa: 'ɟ', tipEs: 'd con la lengua contra el paladar' },
};

/** Sonidos del texto que no existen en castellano o se leen distinto, sin repetir. */
export function findTrickySounds(text: string): TrickySound[] {
  const found: TrickySound[] = [];
  const add = (key: string, graph: string) => {
    if (!found.some((f) => f.graph === graph)) found.push({ graph, ...TRICKY_TIPS[key] });
  };
  for (const word of text.split(/\s+/)) {
    const units = toUnits(word, {});
    units.forEach((unit, i) => {
      if (unit.graph === 'g') {
        const next = units[i + 1];
        if (next?.isVowel && (next.graph.startsWith('e') || next.graph.startsWith('i'))) add('ge', 'ge, gi');
      } else if (TRICKY_TIPS[unit.graph]) {
        add(unit.graph, unit.graph);
      }
    });
  }
  return found;
}

/* ------------------------------------------------------------------ */
/* Comparación de pronunciación a partir del reconocimiento de voz     */
/* ------------------------------------------------------------------ */

/** Minúsculas, sin puntuación y con un solo espacio entre palabras. */
export function normalizeSpokenText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-zñü\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .join(' ');
}

type AlignOp<T> = { type: 'igual' | 'cambio' | 'falta' | 'sobra'; target?: T; heard?: T };

/** Alineación de dos secuencias por distancia de edición. */
function align<T>(target: T[], heard: T[]): { distance: number; ops: AlignOp<T>[] } {
  const rows = target.length + 1;
  const cols = heard.length + 1;
  const d: number[][] = Array.from({ length: rows }, (_, i) =>
    Array.from({ length: cols }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = target[i - 1] === heard[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
    }
  }
  const ops: AlignOp<T>[] = [];
  let i = target.length;
  let j = heard.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (target[i - 1] === heard[j - 1] ? 0 : 1)) {
      ops.unshift({
        type: target[i - 1] === heard[j - 1] ? 'igual' : 'cambio',
        target: target[i - 1],
        heard: heard[j - 1],
      });
      i--;
      j--;
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
      ops.unshift({ type: 'falta', target: target[i - 1] });
      i--;
    } else {
      ops.unshift({ type: 'sobra', heard: heard[j - 1] });
      j--;
    }
  }
  return { distance: d[target.length][heard.length], ops };
}

const SIBILANT_CLASS: Record<string, string> = { z: 'S', s: 'S', x: 'S', tz: 'T', ts: 'T', tx: 'T' };

function sibilantTokens(word: string): string[] {
  const tokens: string[] = [];
  for (let i = 0; i < word.length; i++) {
    const pair = word.slice(i, i + 2);
    if (pair === 'tz' || pair === 'ts' || pair === 'tx') {
      tokens.push(pair);
      i++;
    } else {
      tokens.push(word[i]);
    }
  }
  return tokens;
}

export interface SibilantConfusion {
  expected: string;
  heard: string;
  word: string;
}

/** Si dos palabras solo se distinguen por sus sibilantes (zu / su, hotz / hots), dice cuáles. */
export function findSibilantConfusions(targetWord: string, heardWord: string): SibilantConfusion[] {
  const target = sibilantTokens(targetWord);
  const heard = sibilantTokens(heardWord);
  if (target.length !== heard.length) return [];
  const confusions: SibilantConfusion[] = [];
  for (let i = 0; i < target.length; i++) {
    if (target[i] === heard[i]) continue;
    const sameClass = SIBILANT_CLASS[target[i]] !== undefined && SIBILANT_CLASS[target[i]] === SIBILANT_CLASS[heard[i]];
    if (!sameClass) return [];
    confusions.push({ expected: target[i], heard: heard[i], word: targetWord });
  }
  return confusions;
}

export type PronunciationVerdict = 'se-entiende' | 'casi' | 'no-se-entiende';

export interface ComparedWord {
  target?: string;
  heard?: string;
  status: 'igual' | 'distinta' | 'omitida' | 'sobrante';
}

export interface PronunciationComparison {
  /** 0–100: cien menos la tasa de error de caracteres. */
  score: number;
  verdict: PronunciationVerdict;
  words: ComparedWord[];
  sibilantConfusions: SibilantConfusion[];
  messageEs: string;
}

/** Límite inferior de «se entiende» y de «casi», en puntos. */
export const PRONUNCIATION_THRESHOLDS = { understood: 90, almost: 70 };

/**
 * Compara el texto que se pedía con lo que ha entendido un reconocedor de voz.
 * Una puntuación alta indica que la frase se entiende, no que la pronunciación sea perfecta:
 * los reconocedores tienden a «arreglar» lo que oyen hacia palabras existentes.
 */
export function comparePronunciation(targetText: string, heardText: string): PronunciationComparison {
  const target = normalizeSpokenText(targetText);
  const heard = normalizeSpokenText(heardText);
  const characterDistance = align(target.split(''), heard.split('')).distance;
  const errorRate = target.length === 0 ? 1 : characterDistance / target.length;
  const score = Math.max(0, Math.round((1 - errorRate) * 100));

  const statusByOp = { igual: 'igual', cambio: 'distinta', falta: 'omitida', sobra: 'sobrante' } as const;
  const { ops } = align(target ? target.split(' ') : [], heard ? heard.split(' ') : []);
  const words: ComparedWord[] = ops.map((op) => ({ target: op.target, heard: op.heard, status: statusByOp[op.type] }));
  const sibilantConfusions = ops.flatMap((op) =>
    op.type === 'cambio' && op.target && op.heard ? findSibilantConfusions(op.target, op.heard) : []
  );

  const verdict: PronunciationVerdict =
    score >= PRONUNCIATION_THRESHOLDS.understood
      ? 'se-entiende'
      : score >= PRONUNCIATION_THRESHOLDS.almost
        ? 'casi'
        : 'no-se-entiende';

  let messageEs =
    verdict === 'se-entiende'
      ? 'El reconocedor ha entendido la frase.'
      : verdict === 'casi'
        ? 'El reconocedor ha entendido casi todo. Repite las palabras marcadas.'
        : 'El reconocedor no ha entendido la frase. Escucha el modelo y repite más despacio.';
  if (score === 100) messageEs = 'El reconocedor ha entendido la frase palabra por palabra.';
  if (sibilantConfusions.length > 0) {
    const first = sibilantConfusions[0];
    messageEs += ` Posible confusión de sibilantes en «${first.word}»: se esperaba «${first.expected}» y ha entendido «${first.heard}».`;
  }

  return { score, verdict, words, sibilantConfusions, messageEs };
}
