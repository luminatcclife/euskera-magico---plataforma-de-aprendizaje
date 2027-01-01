/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Cómo se busca el audio grabado de un texto: se parte en oraciones y cada una tiene su archivo.
 * Lo comparten el reproductor (speechSynthesis.ts) y quien genera los archivos (scripts/frases_con_audio.ts).
 */

/**
 * Separa también «etxe → etxea» y «Bai / Ez», que son dos cosas, y quita lo que va entre paréntesis en cifras: «(35)».
 * «Kaixo, Ane! Ni Markel naiz.» → «Kaixo, Ane!» y «Ni Markel naiz.»
 */
export function splitForAudio(text: string): string[] {
  return (text.replace(/\(\d+\)|[…«»"“”]/g, ' ').match(/[^.!?→/·]+[.!?]*/g) ?? [])
    .map((sentence) => sentence.replace(/\s+/g, ' ').trim())
    .filter((sentence) => /\p{L}/u.test(sentence));
}

/** Sin mayúsculas ni signos, salvo la interrogación, que cambia la entonación. */
export function audioKey(sentence: string): string {
  const words = sentence
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return sentence.includes('?') ? `${words}?` : words;
}
