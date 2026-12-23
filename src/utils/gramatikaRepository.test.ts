/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { etiquetaRespaldo, paraAlumno, regla, reglasCandidatas, respaldo } from './gramatikaRepository';

test('la etiqueta no presenta una descripción como norma', () => {
  assert.equal(etiquetaRespaldo(regla('decl-nork')!), 'Descrito en EG2021 §18.3.1a, §23.2.2.1c, §23.2.1.3.1i · no es norma');
  assert.equal(respaldo(regla('pron-z')!), 'norma');
  assert.equal(respaldo(regla('pronom-bere-haren')!), 'sin-verificar');
});

test('las candidatas a una duda van por pertinencia y nunca están sin verificar', () => {
  assert.equal(reglasCandidatas('¿Cómo se pronuncia la z en euskera?')[0].id, 'pron-z');
  assert.deepEqual(reglasCandidatas('¿Qué diferencia hay entre bere y haren?'), []);
  assert.deepEqual(reglasCandidatas('¿Cuánto cuesta un coche?'), []);
  for (const rule of reglasCandidatas('¿Cómo digo la hora?')) assert.notEqual(respaldo(rule), 'sin-verificar');
});

test('el texto para el alumno no lleva ids de reglas', () => {
  assert.equal(paraAlumno('Hay excepciones (ver verbo-nork-sin-objeto).'), 'Hay excepciones.');
});
