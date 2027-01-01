/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Frase en euskera con las piezas de Biok marcadas, y su leyenda. No se usa en preguntas, respuestas ni avisos
 * de corrección: allí daría pistas o competiría con el aviso.
 */

import React from 'react';
import { BIOK_PIECES, biokPiecesIn, splitBiokPieces } from '../utils/biokCode';

const PIECE = 'px-1 box-decoration-clone';

export const BiokText: React.FC<{ text: string }> = ({ text }) => (
  <>
    {splitBiokPieces(text).map((part, index) =>
      part.piece ? (
        <span key={index} className={`${PIECE} ${BIOK_PIECES[part.piece].className}`}>
          {part.text}
        </span>
      ) : (
        part.text
      )
    )}
  </>
);

/** Dice con palabras qué es cada marca, porque el color no puede ser la única señal. */
export const BiokLegend: React.FC<{ texts: string[] }> = ({ texts }) => {
  const pieces = biokPiecesIn(texts);
  if (pieces.length === 0) return null;
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-plat-muted">
      {pieces.map((piece) => (
        <span key={piece}>
          <span lang="eu" className={`${PIECE} font-bold ${BIOK_PIECES[piece].className}`}>
            {BIOK_PIECES[piece].name}
          </span>{' '}
          {BIOK_PIECES[piece].meaningEs}
        </span>
      ))}
    </p>
  );
};
