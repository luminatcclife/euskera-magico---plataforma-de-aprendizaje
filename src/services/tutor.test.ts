/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Los límites del modelo, con respuestas simuladas: lo que no vale no llega al alumno.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { answerDoubt } from './tutor';

/** Un modelo que da estas respuestas, en orden, y cuenta cuántas veces se le pregunta. */
const fakeModel = (...replies: (string | Error)[]) => {
  const model = async () => {
    const reply = replies[Math.min(model.calls++, replies.length - 1)];
    if (reply instanceof Error) throw reply;
    return reply;
  };
  model.calls = 0;
  return model;
};

const Z = '¿Cómo se pronuncia la z en euskera?';
const doubt = (reglaId: string | null) =>
  JSON.stringify({ hayError: null, euskeraText: 'zu', translation: 'tú', correction: 'Lengua plana.', reglaId });

test('una duda se responde con una regla de la base y se enseña su texto', async () => {
  const answer = await answerDoubt(Z, fakeModel(doubt('pron-z')));
  assert.equal(answer.es, 'Lengua plana.');
  assert.equal(answer.rule?.sourceLabel, 'Norma de Euskaltzaindia (EBAZ)');
});

test('si el modelo cita una regla que no se le dio, sale la regla de la base tal cual', async () => {
  for (const id of ['decl-nora', 'inventada', null]) {
    const answer = await answerDoubt(Z, fakeModel(doubt(id)));
    assert.notEqual(answer.es, 'Lengua plana.');
    assert.ok(answer.rule?.textEs);
  }
});

test('sin regla comprobada, lo dice y no pregunta al modelo', async () => {
  const model = fakeModel(doubt('pron-z'));
  const answer = await answerDoubt('¿Qué diferencia hay entre bere y haren?', model);
  assert.match(answer.es, /no lo tengo cubierto/);
  assert.equal(model.calls, 0);
});

test('una respuesta que no vale se reintenta una vez; si el servidor no está, no se insiste', async () => {
  const retried = fakeModel('no es JSON', doubt('pron-z'));
  assert.equal((await answerDoubt(Z, retried)).es, 'Lengua plana.');
  assert.equal(retried.calls, 2);

  const down = fakeModel(new Error('ECONNREFUSED'));
  assert.ok((await answerDoubt(Z, down)).rule?.textEs, 'sale la regla de la base');
  assert.equal(down.calls, 1);
});
