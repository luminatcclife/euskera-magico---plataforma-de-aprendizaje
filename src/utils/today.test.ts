import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_HOMEWORK_LIST } from './homework';
import { createClassSession } from './classSession';
import { CLASS_LESSONS } from './lessons';
import { LESSON_1 } from './lessons/lesson1';
import { LESSON_2 } from './lessons/lesson2';
import { LESSON_12 } from './lessons/lesson12';
import { ReviewSummary } from './spacedReview';
import {
  TodayInput,
  describeReview,
  estimateMinutesFrom,
  normalizeClassDays,
  normalizeTutorId,
  normalizeVisibleRewards,
  planToday,
  recordClassDay,
} from './today';

// Jueves
const today = new Date(2026, 11, 24, 10, 0);
const NO_DAYS = normalizeClassDays(null);

const review = (dueCount: number, dueWords = dueCount): ReviewSummary => ({
  dueCount,
  dueWords,
  dueExpressions: dueCount - dueWords,
  dueStructures: 0,
  totalCount: dueCount,
  consolidatedCount: 0,
  nextDueOn: null,
  estimatedMinutes: Math.max(1, Math.round(dueCount / 2)),
});

const input = (overrides: Partial<TodayInput> = {}): TodayInput => ({
  today,
  session: null,
  classDays: NO_DAYS,
  completedLessons: ['c1'],
  lessonsToRepeat: [],
  tasks: INITIAL_HOMEWORK_LIST,
  review: review(8),
  achievedObjectives: 1,
  totalObjectives: 5,
  hasOtherActivity: true,
  ...overrides,
});

const finishedToday = recordClassDay(NO_DAYS, today, true);
const allDelivered = INITIAL_HOMEWORK_LIST.map((t) => ({ ...t, status: 'entregada' as const }));

test('la tarjeta sigue el orden definido y muestra solo la primera situación que se cumple', () => {
  const session = { ...createClassSession(today, 'c12'), phaseId: 'forma' as const };
  assert.equal(planToday(input({ session, classDays: finishedToday })).card.kind, 'a-medias');
  assert.equal(planToday(input()).card.kind, 'siguiente');
  assert.equal(planToday(input({ classDays: finishedToday })).card.kind, 'repaso');
  assert.equal(planToday(input({ classDays: finishedToday, review: review(0) })).card.kind, 'deberes');
  assert.equal(
    planToday(input({ classDays: finishedToday, review: review(0), tasks: allDelivered })).card.kind,
    'todo-hecho'
  );
});

test('una clase a medias dice en qué parte se quedó y cuánto falta', () => {
  const session = { ...createClassSession(new Date(2026, 11, 1), 'c12'), phaseId: 'forma' as const };
  const { card } = planToday(input({ session }));
  assert.equal(card.kicker, 'Clase 12 · La regla, 3 de 6');
  assert.equal(card.detail, 'Quedan unos 30 min');
  assert.equal(card.buttonLabel, 'Continuar');
});

test('una clase abierta sin haber hecho nada no cuenta como clase a medias', () => {
  assert.equal(planToday(input({ session: createClassSession(today, 'c12') })).card.kind, 'siguiente');
});

test('el primer uso solo aparece sin ningún dato', () => {
  const empty = input({ completedLessons: [], hasOtherActivity: false, review: review(0), achievedObjectives: 0 });
  const plan = planToday(empty);
  assert.equal(plan.card.kind, 'primer-uso');
  assert.deepEqual(plan.shortOptions, []);
  assert.equal(planToday({ ...empty, hasOtherActivity: true }).card.kind, 'siguiente');
  assert.equal(planToday({ ...empty, classDays: recordClassDay(NO_DAYS, today, false) }).card.kind, 'siguiente');
});

test('propone las clases en orden y no salta de la 6 a la 12', () => {
  const first = planToday(input({ completedLessons: [] })).card;
  assert.equal(first.kicker, 'Clase 1 · unos 25 min');
  assert.equal(first.title, LESSON_1.titleEs);
  const second = planToday(input()).card;
  assert.equal(second.kicker, 'Clase 2 · unos 35 min');
  assert.equal(second.title, LESSON_2.titleEs);
  assert.deepEqual(second.action, { type: 'clase', lessonId: 'c2' });

  assert.deepEqual(planToday(input({ completedLessons: ['c1', 'c2'] })).card.action, { type: 'clase', lessonId: 'c3' });

  assert.deepEqual(planToday(input({ completedLessons: ['c1', 'c2', 'c3'] })).card.action, { type: 'clase', lessonId: 'c4' });
  assert.deepEqual(planToday(input({ completedLessons: ['c1', 'c2', 'c3', 'c4'] })).card.action, { type: 'clase', lessonId: 'c5' });
  assert.deepEqual(planToday(input({ completedLessons: ['c1', 'c2', 'c3', 'c4', 'c5'] })).card.action, { type: 'clase', lessonId: 'c6' });

  const upToDate = input({ completedLessons: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'], review: review(0), tasks: allDelivered });
  assert.equal(planToday(upToDate).card.kind, 'clases-al-dia');
  // Quien hizo la clase antigua, la 12, empieza ahora por la 1
  assert.deepEqual(planToday(input({ completedLessons: ['c12'] })).card.action, { type: 'clase', lessonId: 'c1' });
});

test('sin clase nueva, primero el repaso y los deberes, y después repetir lo que falta por confirmar', () => {
  const all = input({ completedLessons: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'], lessonsToRepeat: ['c2'] });
  assert.equal(planToday(all).card.kind, 'repaso');
  assert.equal(planToday({ ...all, review: review(0) }).card.kind, 'deberes');
  const repeated = planToday({ ...all, review: review(0), tasks: allDelivered });
  assert.equal(repeated.card.kicker, 'Repetir la clase 2 · unos 35 min');
  // Todavía no conoce los números ni la marca -k: no se le ofrece esa práctica
  assert.deepEqual(repeated.shortOptions.map((o) => o.action.type), ['clase']);
});

test('con la clase de hoy hecha se puede seguir con la siguiente', () => {
  const { card } = planToday(input({ classDays: finishedToday, review: review(0), tasks: allDelivered }));
  assert.equal(card.kind, 'todo-hecho');
  assert.deepEqual(card.action, { type: 'clase', lessonId: 'c2' });
});

test('la entrada del aula propone siempre una clase, aunque hoy toque repaso o deberes', () => {
  const session = { ...createClassSession(today, 'c12'), phaseId: 'forma' as const };
  assert.equal(planToday(input({ session })).classroom?.buttonLabel, 'Continuar');

  const afterClass = planToday(input({ classDays: finishedToday }));
  assert.equal(afterClass.card.kind, 'repaso');
  assert.deepEqual(afterClass.classroom?.action, { type: 'clase', lessonId: 'c2' });

  const all = input({ completedLessons: CLASS_LESSONS.map((l) => l.id) });
  assert.equal(planToday(all).classroom, null);
  assert.deepEqual(planToday({ ...all, lessonsToRepeat: ['c2'] }).classroom?.action, { type: 'clase', lessonId: 'c2' });
});

test('con la unidad terminada no se vuelve a proponer la clase', () => {
  const finished: Partial<TodayInput> = { achievedObjectives: 5, completedLessons: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c12'] };
  assert.equal(planToday(input(finished)).card.kind, 'repaso');
  assert.equal(
    planToday(input({ ...finished, review: review(0), tasks: allDelivered })).card.kind,
    'unidad-terminada'
  );
});

test('«Tengo poco tiempo» ofrece 3, 5 y 10 min, y tiene alternativa si no hay repaso ni deberes', () => {
  const full = planToday(input()).shortOptions;
  assert.deepEqual(full.map((o) => o.minutes), [3, 5, 10]);
  assert.deepEqual(full.map((o) => o.action.type), ['repaso', 'tarea', 'clase']);

  // No promete en 3 minutos un repaso que lleva más
  assert.equal(full[0].label, 'Una parte del repaso de hoy');
  assert.equal(planToday(input({ review: review(6) })).shortOptions[0].label, 'Repaso de hoy, 6 palabras');

  const empty = planToday(
    input({ completedLessons: ['c12'], review: review(0), tasks: allDelivered })
  ).shortOptions;
  assert.deepEqual(empty.map((o) => o.action.type), ['practica', 'practica', 'clase']);
  assert.equal(new Set(empty.map((o) => o.label)).size, 3);

  // Fuera de las tarjetas de clase no hay nada que acortar
  assert.deepEqual(planToday(input({ classDays: finishedToday })).shortOptions, []);
});

test('ningún texto de Hoy culpa ni mete prisa', () => {
  const session = { ...createClassSession(new Date(2026, 9, 1), 'c12'), phaseId: 'tarea' as const };
  const late = INITIAL_HOMEWORK_LIST.map((t) => ({ ...t, dueOn: '2026-10-01' }));
  const plans = [
    planToday(input({ session, tasks: late })),
    planToday(input({ tasks: late })),
    planToday(input({ tasks: late, classDays: finishedToday, review: review(0) })),
  ];
  for (const { card, shortOptions } of plans) {
    const text = JSON.stringify([card, shortOptions]).toLowerCase();
    assert.doesNotMatch(text, /fuera de plazo|racha|perdid|atrasad|retras/);
  }
  assert.equal(plans[2].card.kind, 'deberes');
});

test('el repaso solo habla de palabras cuando todo son palabras', () => {
  assert.equal(describeReview(review(1)), '1 palabra');
  assert.equal(describeReview(review(8)), '8 palabras');
  assert.equal(describeReview(review(8, 5)), '8 tarjetas');
});

test('los minutos salen de las partes de la clase', () => {
  assert.equal(estimateMinutesFrom(LESSON_12, 'inicio'), 45);
  assert.equal(estimateMinutesFrom(LESSON_12, 'forma'), 30);
  assert.equal(estimateMinutesFrom(LESSON_12, 'cierre'), 5);
});

test('los días con clase se guardan en orden y sin repetir', () => {
  let days = NO_DAYS;
  days = recordClassDay(days, new Date(2026, 11, 20, 23, 30), true); // domingo anterior
  days = recordClassDay(days, new Date(2026, 11, 21, 9), false); // lunes
  days = recordClassDay(days, today, false);
  const same = recordClassDay(days, today, false);
  assert.equal(same, days);
  days = recordClassDay(days, today, true);
  days = recordClassDay(days, new Date(2026, 10, 30), true); // mes anterior

  assert.deepEqual(days.studied, ['2026-11-30', '2026-12-20', '2026-12-21', '2026-12-24']);
  assert.deepEqual(days.finished, ['2026-11-30', '2026-12-20', '2026-12-24']);
});

test('lo guardado se recupera aunque esté dañado', () => {
  assert.deepEqual(normalizeClassDays('corrupto'), { studied: [], finished: [] });
  assert.deepEqual(normalizeClassDays({ studied: [3, 'ayer'], finished: ['2026-12-24', '2026-12-24'] }), {
    studied: ['2026-12-24'],
    finished: ['2026-12-24'],
  });
  assert.equal(normalizeTutorId('markel'), 'markel');
  assert.equal(normalizeTutorId(null), 'basajaun');
  assert.deepEqual(normalizeVisibleRewards(null), { weeklyChart: false, medals: false });
  assert.deepEqual(normalizeVisibleRewards({ medals: true, weeklyChart: 'sí' }), { weeklyChart: false, medals: true });
});
