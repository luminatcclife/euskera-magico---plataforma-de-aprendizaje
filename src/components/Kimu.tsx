/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * La mascota acompaña; nunca explica reglas ni aparece en un error.
 */

import React from 'react';

export const Kimu: React.FC<{ className: string }> = ({ className }) => (
  <img
    src="/assets/mascota.webp"
    alt="Kimu, un peluche verde menta con txapela roja"
    className={`object-cover shrink-0 ${className}`}
  />
);
