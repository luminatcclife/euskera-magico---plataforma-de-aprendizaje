/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * La corrección señala el fallo de verdad. Los dos primeros casos son los que encontró una persona al hacer la clase 4.
 */

import assert from 'node:assert/strict';
import test from 'node:test';
import { diagnoseAnswer } from './answerDiagnosis';
import { evaluateProduction } from './classSession';
import { CLASS_LESSONS } from './lessons';
import { LESSON_2 } from './lessons/lesson2';
import { LESSON_3 } from './lessons/lesson3';
import { LESSON_4 } from './lessons/lesson4';
import { findResemblance } from './lessons/spelling';
import { tokenize } from './lessons/text';

const feedback = (id: string, answer: string) => {
  const lesson = CLASS_LESSONS.find((l) => l.production.some((p) => p.id === id))!;
  const item = lesson.production.find((p) => p.id === id)!;
  return evaluateProduction(item, undefined, answer, lesson.usesErgative)!;
};
const reply = (lesson: typeof LESSON_4, text: string, coveredGoalIds: string[]) =>
  lesson.task.respond({ text, coveredGoalIds, tutorName: 'Ane' } as Parameters<typeof lesson.task.respond>[0]);

test('«zenbat medicu?»: el fallo es la «c», no el orden', () => {
  const { outcome, next } = feedback('c4-prod-3', 'zenbat medicu?');
  assert.equal(outcome, 'pista');
  assert.match(next.feedbackEs!, /En «medicu» va una «k», no una «c»/);
  assert.doesNotMatch(next.feedbackEs!, /otro orden|forma base|primero|detrás/i);
});

test('«iriskalde bat»: el número está bien y la palabra que se parece es «irakasle»', () => {
  const turn = reply(LESSON_4, 'iriskalde bat', ['c4-g1']);
  assert.match(turn.noteEs!, /El número está bien\. No reconozco «iriskalde»\. Si querías decir «profesor o profesora», se escribe «irakasle»/);
  assert.equal(turn.noteKind, 'revisa');
  assert.ok(!turn.coveredGoalIds?.includes('c4-g2'));
});

test('en todas las clases, una letra cambiada, de más o de menos nunca se explica como orden, artículo ni palabra que falta', () => {
  for (const lesson of CLASS_LESSONS) {
    for (const item of lesson.production) {
      const words = tokenize(item.accepted[0]);
      words.forEach((word, i) => {
        if (word.length < 5) return;
        const middle = Math.floor(word.length / 2);
        const typos = [word.slice(0, middle) + word.slice(middle + 1), word.slice(0, middle) + 'x' + word.slice(middle), word.slice(0, middle) + 'x' + word.slice(middle + 1)];
        for (const typo of typos) {
          if (typo === word) continue;
          const answer = words.map((w, n) => (n === i ? typo : w)).join(' ');
          const { outcome, next } = evaluateProduction(item, undefined, answer, lesson.usesErgative)!;
          assert.equal(outcome, 'pista', `${item.id}: ${answer}`);
          assert.match(next.feedbackEs!, new RegExp(`«${typo}»`, 'i'), `${item.id}: ${answer} -> ${next.feedbackEs}`);
          assert.doesNotMatch(next.feedbackEs!, /en otro orden|lleva la -a|falta una palabra|Falta la palabra/, `${item.id}: ${answer}`);
        }
      });
    }
  }
});

test('una respuesta correcta nunca recibe diagnóstico', () => {
  for (const lesson of CLASS_LESSONS) for (const item of lesson.production) for (const good of item.accepted) {
    assert.equal(evaluateProduction(item, undefined, good, lesson.usesErgative)!.outcome, 'correcta', good);
    assert.equal(diagnoseAnswer(good, item.accepted, false), null, good);
  }
});

test('otra palabra que existe no se da por errata', () => {
  assert.notEqual(findResemblance('irakurle', 'irakasle'), 'typo');
  assert.notEqual(findResemblance('erakusle', 'irakasle'), 'typo');
  assert.notEqual(findResemblance('ikastola', 'ikasle'), 'typo');
  for (const word of ['irakurle', 'erakusle']) assert.match(reply(LESSON_4, `${word} bat`, ['c4-g1']).noteEs!, /Si querías decir/);
  assert.match(feedback('c2-prod-3', 'ura ander da').next.feedbackEs!, /«ura» es «el agua»/);
  // «Idaslea» suena a «idazlea», no a «ikaslea»
  assert.match(reply(LESSON_3, 'Ni idaslea naiz', []).noteEs!, /«idazlea»/);
});

test('en la conversación, una errata en el verbo se entiende y se dice', () => {
  const sol = reply(LESSON_2, 'Ni Miren nais', []);
  assert.ok(sol.coveredGoalIds?.includes('c2-g1'));
  assert.match(sol.noteEs!, /En «nais» va una «z», no una «s»\. Se escribe «naiz»/);
  assert.doesNotMatch(reply(LESSON_2, 'Ni Naia naiz', []).noteEs ?? '', /Se escribe/);
  assert.match(reply(LESSON_3, 'Ander medikua de', ['c3-g1']).noteEs!, /Se escribe «da»/);
  assert.match(reply(LESSON_4, 'Zenbat medikuk?', ['c4-g1', 'c4-g2']).noteEs!, /le sobra la -k/);
});
