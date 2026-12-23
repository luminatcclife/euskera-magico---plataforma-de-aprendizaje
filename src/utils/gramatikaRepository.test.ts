/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { etiquetaRespaldo, paraAlumno, puedeMarcarError, regla, reglasCandidatas, respaldo } from './gramatikaRepository';
import type { Consulted, Rule } from './tutorMessages';

const consulted = (clave: string, extra: Partial<Consulted> = {}): Consulted => ({
  clave,
  ubicacion: '§1',
  fecha: '2026-12-23',
  dice: 'x',
  veredicto: 'forma-obligatoria',
  describeVariacion: false,
  ...extra,
});
const withConsulted = (consultadas?: Consulted[]): Rule => ({ ...regla('decl-nork')!, consultadas });

test('decl-nork puede marcar error; decl-nora y decl-nor, sin obras anotadas, no', () => {
  assert.equal(puedeMarcarError(regla('decl-nork')!), true);
  assert.equal(puedeMarcarError(regla('decl-nora')!), false);
  assert.equal(puedeMarcarError(regla('decl-nor')!), false);
});

test('marcar error pide dos obras de Euskaltzaindia sin variación, o una araua que lo dé por incorrecto', () => {
  assert.equal(puedeMarcarError(withConsulted()), false, 'sin el campo');
  assert.equal(puedeMarcarError(withConsulted([consulted('EGLB')])), false, 'una sola obra');
  assert.equal(puedeMarcarError(withConsulted([consulted('EGLB'), consulted('HO2003')])), false, 'la segunda no es de consulta');
  assert.equal(puedeMarcarError(withConsulted([consulted('EGLB'), consulted('EG2021')])), true);
  assert.equal(
    puedeMarcarError(withConsulted([consulted('EGLB'), consulted('EG2021', { describeVariacion: true })])),
    false,
    'una describe variación'
  );
  const silent = { veredicto: 'no-se-pronuncia' } as const;
  assert.equal(puedeMarcarError(withConsulted([consulted('EGLB', silent), consulted('EG2021', silent)])), false);
  assert.equal(puedeMarcarError(withConsulted([consulted('Arauak', { veredicto: 'incorrecto' })])), true);
});

test('la etiqueta no presenta una descripción como norma', () => {
  assert.equal(etiquetaRespaldo(regla('decl-nork')!), 'Descrito en EGLB §1.2.2, pág. 8 · no es norma');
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
