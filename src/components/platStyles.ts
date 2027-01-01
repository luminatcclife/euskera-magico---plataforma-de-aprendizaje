/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Botones y enlaces del sistema «Plataforma» que comparten el dashboard, Estudiar y la entrada del aula.
 */

export const LINK_BUTTON = 'min-h-11 px-1 text-[15px] underline underline-offset-2';
export const PRIMARY_BUTTON =
  'flex items-center justify-center gap-2.5 min-h-14 short:min-h-12 px-6 rounded-2xl bg-plat-menta text-plat-ink text-[19px] font-bold hover:brightness-95 transition-[filter]';
export const OUTLINE_BUTTON =
  'flex items-center justify-center gap-2.5 min-h-14 short:min-h-12 px-6 rounded-2xl border-2 border-plat-line-strong bg-plat-raised text-[17px] font-bold';
/** «Escuchar», con el tamaño de un dedo. Para `SpeakButton`. */
export const SPEAK_BUTTON = 'w-11 h-11 rounded-full! bg-plat-menta-tint text-plat-menta-strong!';
/** Botón para elegir qué se ve. */
export const filterPill = (isSelected: boolean) =>
  `min-h-11 px-4 rounded-full border-2 text-base ${
    isSelected ? 'border-plat-ink bg-plat-sun-tint font-bold' : 'border-plat-line-strong bg-plat-raised hover:bg-plat-menta-tint'
  }`;
