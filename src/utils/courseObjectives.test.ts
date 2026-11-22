import test from 'node:test';
import assert from 'node:assert/strict';
import { PersonalGlossaryEntry } from '../types';
import { analyzeSentence, numberToEuskera } from './euskeraGrammar';
import { CLASS_MICRO_SPRINTS } from './neuroAdaptive';
import { INITIAL_HOMEWORK_LIST } from './classSchedule';
import { EXPRESSION_REVIEW_DECK, UNIT_REVIEW_DECK, buildReviewCards, introduceUnitReviewCards } from './spacedReview';
import {
  ALL_OBJECTIVES,
  COURSE_UNITS,
  MASTERY_CORRECT_DAYS,
  OBJECTIVE_IDS,
  ObjectiveEvidence,
  appendEvidence,
  computeObjectiveProgress,
  computeUnitProgress,
  createEvidence,
  getClassObjectiveIds,
  getObjectiveAction,
  normalizeObjectiveEvidence,
  normalizeSelfAssessments,
  objectiveIdsForGame,
  objectiveIdsForReviewCard,
  objectiveIdsForSprint,
  objectiveIdsForTask,
} from './courseObjectives';

const byId = (id: string) => ALL_OBJECTIVES.find((o) => o.id === id)!;
const ev = (objectiveId: string, result: ObjectiveEvidence['result'], on: string): ObjectiveEvidence => ({
  objectiveId,
  result,
  source: 'repaso',
  on,
});
const GAME_KEYS = ['vigesimal', 'ergatibo:0', 'ergatibo:1', 'ergatibo:2'];

test('unit 1 objectives are can-do statements with correct Batua examples', () => {
  assert.equal(COURSE_UNITS.length, 1);
  assert.equal(COURSE_UNITS[0].level, 'A1');
  assert.equal(ALL_OBJECTIVES.length, 4);
  for (const objective of ALL_OBJECTIVES) {
    assert.match(objective.canDoEs, /^Puedo /, objective.id);
    assert.ok(objective.cefrReference.endsWith('A1'), objective.id);
    assert.doesNotMatch(`${objective.canDoEs} ${objective.howToStart}`, /neuro|dopamin|cerebr/i);
  }
  assert.equal(analyzeSentence(byId(OBJECTIVE_IDS.nork).exampleEu).isCorrect, true);
  assert.equal(analyzeSentence(byId(OBJECTIVE_IDS.nork).exampleEu).isTransitive, true);
  assert.equal(analyzeSentence(byId(OBJECTIVE_IDS.nor).exampleEu).isCorrect, true);
  assert.equal(analyzeSentence(byId(OBJECTIVE_IDS.nor).exampleEu).isTransitive, false);
});

test('every objective can be evidenced by real activities, and every unit card counts for one objective', () => {
  const sprintIds = new Set(CLASS_MICRO_SPRINTS.map((s) => s.id));
  const deckIds = new Set(UNIT_REVIEW_DECK.map((i) => i.id));
  const taskIds = new Set(INITIAL_HOMEWORK_LIST.map((t) => t.id));

  for (const objective of ALL_OBJECTIVES) {
    const { sprintIds: sprints = [], reviewCardIds = [], taskIds: tasks = [], gameKeys = [] } = objective.evidence;
    sprints.forEach((id) => assert.ok(sprintIds.has(id), `${objective.id}: ${id}`));
    reviewCardIds.forEach((id) => assert.ok(deckIds.has(id), `${objective.id}: ${id}`));
    tasks.forEach((id) => assert.ok(taskIds.has(id), `${objective.id}: ${id}`));
    gameKeys.forEach((key) => assert.ok(GAME_KEYS.includes(key), `${objective.id}: ${key}`));
    // Al menos una fuente de evidencia con acierto o ajuste (no solo «practicada»)
    assert.ok(sprints.length + reviewCardIds.length + gameKeys.length > 0, objective.id);
  }

  for (const item of UNIT_REVIEW_DECK) {
    const owners = ALL_OBJECTIVES.filter((o) => o.evidence.reviewCardIds?.includes(item.id));
    assert.equal(owners.length, 1, item.id);
  }
});

test('unit expression cards use standard greetings and the vigesimal numbers of the grammar engine', () => {
  const answers = Object.fromEntries(EXPRESSION_REVIEW_DECK.map((i) => [i.id, i.answer]));
  assert.equal(answers['expresion:egun-on'], 'Egun on');
  assert.equal(answers['expresion:gero-arte'], 'Gero arte');
  assert.equal(answers['expresion:zenbakia-35'], 'hogeita hamabost');
  assert.equal(answers['expresion:zenbakia-99'], 'laurogeita hemeretzi');
  for (const n of [21, 35, 40, 57, 80, 99]) {
    assert.equal(answers[`expresion:zenbakia-${n}`], numberToEuskera(n).text);
  }
});

test('activities map to the objectives they evidence', () => {
  assert.deepEqual(objectiveIdsForSprint('sprint-1'), [OBJECTIVE_IDS.nork]);
  assert.deepEqual(objectiveIdsForSprint('sprint-3'), [OBJECTIVE_IDS.nor]);
  assert.deepEqual(objectiveIdsForSprint('sprint-4'), []);
  assert.deepEqual(objectiveIdsForGame('vigesimal'), [OBJECTIVE_IDS.zenbakiak]);
  assert.deepEqual(objectiveIdsForGame('ergatibo:1'), [OBJECTIVE_IDS.nor]);
  assert.deepEqual(objectiveIdsForTask('hw-3'), [OBJECTIVE_IDS.agurrak]);
  assert.deepEqual(getClassObjectiveIds(), [OBJECTIVE_IDS.nork, OBJECTIVE_IDS.nor]);

  const today = new Date(2026, 10, 16, 10);
  const cards = buildReviewCards([], introduceUnitReviewCards({}, today), today);
  const anderrek = cards.find((c) => c.id === 'estructura:anderrek-ura')!;
  assert.deepEqual(objectiveIdsForReviewCard(anderrek, []), [OBJECTIVE_IDS.nork]);

  const glossary: PersonalGlossaryEntry[] = [
    { id: 'pg-1', wordEu: 'Gabon', translationEs: 'Buenas noches', tags: ['agurrak'], lessonTopic: 'Saludos', savedAt: today.toISOString() },
    { id: 'pg-2', wordEu: 'liburua', translationEs: 'El libro', tags: ['egunerokoa'], lessonTopic: 'NORK', savedAt: today.toISOString() },
  ];
  const [gabon, liburua] = buildReviewCards(glossary, {}, today);
  assert.deepEqual(objectiveIdsForReviewCard(gabon, glossary), [OBJECTIVE_IDS.agurrak]);
  assert.deepEqual(objectiveIdsForReviewCard(liburua, glossary), []);
});

test('an objective is achieved after correct answers on two different days, ending with a correct one', () => {
  const nork = byId(OBJECTIVE_IDS.nork);
  assert.equal(MASTERY_CORRECT_DAYS, 2);

  const none = computeObjectiveProgress(nork, []);
  assert.equal(none.status, 'sin-empezar');
  assert.ok(none.reasonEs.includes(nork.howToStart));

  const oneDay = computeObjectiveProgress(nork, [ev(nork.id, 'correcta', '2026-11-16'), ev(nork.id, 'correcta', '2026-11-16')]);
  assert.equal(oneDay.status, 'en-practica');
  assert.equal(oneDay.correctDays, 1);
  assert.match(oneDay.reasonEs, /otro día distinto/);

  const twoDays = computeObjectiveProgress(nork, [ev(nork.id, 'correcta', '2026-11-16'), ev(nork.id, 'correcta', '2026-11-18')]);
  assert.equal(twoDays.status, 'logrado');
  assert.equal(twoDays.reasonEs, 'Has acertado en 2 días distintos.');

  const thenSlip = computeObjectiveProgress(nork, [
    ev(nork.id, 'correcta', '2026-11-16'),
    ev(nork.id, 'correcta', '2026-11-18'),
    ev(nork.id, 'incorrecta', '2026-11-20'),
  ]);
  assert.equal(thenSlip.status, 'en-practica');
  assert.match(thenSlip.reasonEs, /un acierto más/);

  // «Practicada» no cuenta como intento ni cambia el último resultado
  const practiced = computeObjectiveProgress(nork, [
    ev(nork.id, 'correcta', '2026-11-16'),
    ev(nork.id, 'correcta', '2026-11-18'),
    ev(nork.id, 'practicada', '2026-11-19'),
  ]);
  assert.equal(practiced.status, 'logrado');
  assert.equal(practiced.attempts, 2);

  const onlyPracticed = computeObjectiveProgress(nork, [ev(nork.id, 'practicada', '2026-11-16')]);
  assert.equal(onlyPracticed.status, 'en-practica');
  assert.match(onlyPracticed.reasonEs, /Lo has trabajado/);

  // La evidencia de otro objetivo no cuenta
  assert.equal(computeObjectiveProgress(nork, [ev(OBJECTIVE_IDS.nor, 'correcta', '2026-11-16')]).status, 'sin-empezar');

  for (const progress of [none, oneDay, twoDays, thenSlip, onlyPracticed]) {
    assert.doesNotMatch(progress.reasonEs, /mal|fallo|error/i);
  }
});

test('self-assessment is shown next to the evidence but does not change the status', () => {
  const agurrak = byId(OBJECTIVE_IDS.agurrak);
  const progress = computeObjectiveProgress(agurrak, [], { [agurrak.id]: { rating: 'lo-consigo', on: '2026-11-16' } });
  assert.equal(progress.status, 'sin-empezar');
  assert.equal(progress.selfAssessment, 'lo-consigo');

  const unit = computeUnitProgress(COURSE_UNITS[0], [
    ev(OBJECTIVE_IDS.zenbakiak, 'correcta', '2026-11-15'),
    ev(OBJECTIVE_IDS.zenbakiak, 'correcta', '2026-11-16'),
  ]);
  assert.equal(unit.achievedCount, 1);
  assert.equal(unit.objectives.length, 4);
});

test('the next action is a review when cards are due, otherwise the usual practice', () => {
  const zenbakiak = byId(OBJECTIVE_IDS.zenbakiak);
  assert.deepEqual(getObjectiveAction(zenbakiak, 3), { target: 'repaso', label: 'Repasar 3 tarjetas' });
  assert.deepEqual(getObjectiveAction(zenbakiak, 1), { target: 'repaso', label: 'Repasar 1 tarjeta' });
  assert.deepEqual(getObjectiveAction(zenbakiak, 0), { target: 'juegos', label: 'Jugar al desafío vigesimal' });
  assert.equal(getObjectiveAction(byId(OBJECTIVE_IDS.nork), 0).target, 'clase');
});

test('evidence is stored by local date, capped, and validated when read back', () => {
  const created = createEvidence([OBJECTIVE_IDS.nork, OBJECTIVE_IDS.nor], 'correcta', 'sprint', new Date(2026, 10, 16, 23, 30));
  assert.deepEqual(created.map((e) => e.on), ['2026-11-16', '2026-11-16']);

  const big = Array.from({ length: 1999 }, () => ev(OBJECTIVE_IDS.nork, 'correcta', '2026-11-01'));
  const appended = appendEvidence(big, created);
  assert.equal(appended.length, 2000);
  assert.equal(appended[appended.length - 1].objectiveId, OBJECTIVE_IDS.nor);
  assert.equal(appendEvidence(big, []), big);

  const stored = normalizeObjectiveEvidence([
    ev(OBJECTIVE_IDS.nork, 'correcta', '2026-11-16'),
    { objectiveId: 'obj-desconocido', result: 'correcta', source: 'repaso', on: '2026-11-16' },
    { objectiveId: OBJECTIVE_IDS.nork, result: 'regular', source: 'repaso', on: '2026-11-16' },
    { objectiveId: OBJECTIVE_IDS.nork, result: 'correcta', source: 'repaso', on: '2026-13-01' },
    'texto',
  ]);
  assert.equal(stored.length, 1);
  assert.deepEqual(normalizeObjectiveEvidence(null), []);

  assert.deepEqual(
    normalizeSelfAssessments({
      [OBJECTIVE_IDS.nor]: { rating: 'casi', on: '2026-11-16' },
      [OBJECTIVE_IDS.nork]: { rating: 'quizá', on: '2026-11-16' },
      'obj-desconocido': { rating: 'casi', on: '2026-11-16' },
    }),
    { [OBJECTIVE_IDS.nor]: { rating: 'casi', on: '2026-11-16' } }
  );
});
