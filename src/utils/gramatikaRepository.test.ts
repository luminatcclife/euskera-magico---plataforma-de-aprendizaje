/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { etiquetaRespaldo, paraAlumno, puedeMarcarError, regla, reglasCandidatas, respaldo } from './gramatikaRepository';
import type { ObraConsultada } from './ruleBacking';
import type { Rule } from './tutorMessages';

const withConsulted = (id: string, consultadas: ObraConsultada[]): Rule => ({ ...regla(id)!, consultadas });

test('puedeMarcarError aplica el criterio de ruleBacking.ts a las reglas de la base', () => {
  assert.equal(puedeMarcarError(regla('decl-nork')!), true);
  assert.equal(puedeMarcarError(regla('decl-nora')!), false, 'decisión 4: Bilbon noa no se marca');
  assert.equal(puedeMarcarError(regla('decl-nor')!), false, 'sus obras no la dan sin excepciones');
  assert.equal(puedeMarcarError(regla('decl-nori')!), false, 'sin obras consultadas');
});

test('la etiqueta no presenta una descripción como norma', () => {
  assert.equal(etiquetaRespaldo(regla('decl-nork')!), 'Descrito en EG2021 §18.3.1a, §23.2.2.1c, §23.2.1.3.1i · no es norma');
  const describe: ObraConsultada = { clave: 'EBE', ubicacion: '«x»', dice: 'x', postura: 'describe' };
  assert.equal(etiquetaRespaldo(withConsulted('decl-nork', [describe])), 'Descrito en EBE «x» · no es norma');
  // Cita también la norma 200, que solo trata las siglas: no se presenta como norma.
  assert.match(etiquetaRespaldo(regla('orto-r-final')!), /^Descrito en EBE .* · no es norma$/);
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
