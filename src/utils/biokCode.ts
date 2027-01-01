/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * El patrón de Biok con los colores de la casa: qué piezas de la frase se marcan. Único sitio donde se decide;
 * los tonos están en index.css (`--color-biok-*`).
 * Tabla y motivos: especificaciones/proyecto/codigo-de-colores-prototipo.md
 *
 * Se marca por lista cerrada de formas completas, nunca por la terminación, que puede engañar. Las marcas -ko y
 * -tzen tienen tono reservado, pero aún no salen en ninguna clase: cuando salgan, las dirá la propia clase.
 */

export type BiokPiece = 'izan' | 'ukan';

export const BIOK_PIECES: Record<BiokPiece, { name: string; meaningEs: string; className: string }> = {
  // Verde y rojo se confunden con daltonismo: la forma también es distinta (redondeada y lisa, o casi recta y con borde).
  izan: {
    name: 'izan',
    meaningEs: 'ser, estar',
    className: 'rounded-full border border-biok-izan-tint bg-biok-izan-tint text-biok-izan',
  },
  ukan: {
    name: 'ukan',
    meaningEs: 'haber, tener',
    className: 'rounded-[4px] border border-biok-ukan bg-biok-ukan-tint text-biok-ukan',
  },
};

const FORMS: Record<BiokPiece, string[]> = {
  izan: ['naiz', 'zara', 'da', 'gara', 'zarete', 'dira'],
  ukan: ['dut', 'duzu', 'du', 'dugu', 'duzue', 'dute', 'ditut', 'dituzu', 'ditu', 'ditugu', 'dituzue', 'dituzte'],
};

const PIECE_OF = new Map(
  (Object.keys(FORMS) as BiokPiece[]).flatMap((piece) => FORMS[piece].map((form) => [form, piece] as const))
);

export interface BiokPart {
  text: string;
  piece: BiokPiece | null;
}

/** La frase en trozos, con los signos fuera de la pieza marcada. Al unirlos sale la frase tal cual. */
export function splitBiokPieces(text: string): BiokPart[] {
  return text
    .split(/(\p{L}+(?:-\p{L}+)*)/u)
    .filter((part) => part !== '')
    .map((part) => ({ text: part, piece: PIECE_OF.get(part.toLowerCase()) ?? null }));
}

/** Piezas que salen en unos textos, en orden fijo, para la leyenda. */
export function biokPiecesIn(texts: string[]): BiokPiece[] {
  const found = new Set(texts.flatMap(splitBiokPieces).map(({ piece }) => piece));
  return (Object.keys(BIOK_PIECES) as BiokPiece[]).filter((piece) => found.has(piece));
}
