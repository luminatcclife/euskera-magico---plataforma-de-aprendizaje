/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Erratas: a qué palabra se parece lo escrito y qué letra cambia.
 *
 * Solo compara letras; no sabe si lo escrito es otra palabra del euskera. Quien llama descarta antes las palabras
 * conocidas. Cuando el parecido es menor («iriskalde» – «irakasle»), no se afirma que sea una errata: se pregunta.
 */

/** Cambios para pasar de una palabra a otra: poner, quitar o cambiar una letra, o darle la vuelta a dos seguidas. */
export function typoDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/** Letras que comparten, sin contar el orden, sobre la más larga. */
function sharedLetters(a: string, b: string): number {
  const left = [...b];
  const shared = [...a].filter((letter) => {
    const at = left.indexOf(letter);
    if (at !== -1) left.splice(at, 1);
    return at !== -1;
  }).length;
  return shared / Math.max(a.length, b.length);
}

/** Empiezan parecido al oído de quien habla castellano: «senbat» y «zenbat», «amar» y «hamar». */
const startSound = (word: string) => word.replace(/^h/, '').charAt(0).replace(/[sc]/, 'z').replace('v', 'b').replace('q', 'k');

/** Cómo lo escribiría quien se guía por el castellano: «eche» y «etxe», «sorci» y «zortzi», «iru» y «hiru». */
export const bySound = (word: string) =>
  word.replace(/^h/, '').replace(/ch/g, 'tx').replace(/c(?=[ei])/g, 'z').replace(/qu?|c/g, 'k').replace(/v/g, 'b').replace(/t?s|tz/g, 'z');

/**
 * `typo`: cambia una letra, sin contar las que suenan igual a quien habla castellano.
 * `loose`: se parece bastante, pero puede ser otra palabra: «irakurle» (lector) está a dos letras de «irakasle».
 */
export type Resemblance = 'typo' | 'loose';

export function findResemblance(written: string, good: string): Resemblance | null {
  const a = written.toLowerCase();
  const b = good.toLowerCase();
  if (a === b) return null;
  if (bySound(a) === bySound(b)) return 'typo';
  const distance = typoDistance(a, b);
  const sameStart = startSound(a) === startSound(b);
  // Con dos letras, solo si cambia una: «ny» por «ni»; «nia» puede ser un nombre
  if (distance === 1 && a.length >= 2 && (b.length > 2 || a.length === b.length)) return 'typo';
  if (b.length >= 7 && typoDistance(bySound(a), bySound(b)) === 1) return 'typo';
  if (b.length >= 5 && (sameStart || distance <= 2) && sharedLetters(a, b) >= 0.6 && distance <= Math.ceil(b.length * 0.6)) return 'loose';
  return null;
}

/** Entre varias palabras posibles, la que más se parece. */
export function findClosest(written: string, candidates: string[]): { good: string; resemblance: Resemblance } | null {
  const [best] = [...new Set(candidates)]
    .map((good) => ({ good, resemblance: findResemblance(written, good), distance: bySound(written.toLowerCase()) === bySound(good.toLowerCase()) ? 0 : typoDistance(written.toLowerCase(), good.toLowerCase()) }))
    .filter((c): c is typeof c & { resemblance: Resemblance } => c.resemblance !== null)
    .sort((a, b) => (a.resemblance === b.resemblance ? a.distance - b.distance : a.resemblance === 'typo' ? -1 : 1));
  return best ? { good: best.good, resemblance: best.resemblance } : null;
}

/** Qué letra falla: «En «medicu» va una «k», no una «c».» Null si cambia más de una cosa. */
export function describeLetter(written: string, good: string): string | null {
  const a = written.toLowerCase();
  const b = good.toLowerCase();
  if (typoDistance(a, b) !== 1) return null;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length > b.length) return `En «${written}» sobra una «${a[i]}».`;
  if (a.length < b.length) return `A «${written}» le falta una «${b[i]}».`;
  if (a[i] === b[i + 1] && a[i + 1] === b[i]) return `En «${written}», «${a[i]}» y «${a[i + 1]}» van al revés.`;
  // Cap. 01 de la base, «Cómo se adaptan los préstamos»
  const why = a[i] === 'c' && b[i] === 'k' ? ' Es el mismo sonido, pero en euskera se escribe con «k».' : '';
  return `En «${written}» va una «${b[i]}», no una «${a[i]}».${why}`;
}

/** La nota entera de una errata: qué letra falla y cómo se escribe. */
export const describeTypo = (written: string, good: string): string =>
  `${describeLetter(written, good) ?? `«${written}» no está bien escrito.`} Se escribe «${good}».`;
