import test from 'node:test';
import assert from 'node:assert/strict';
import { PersonalGlossaryEntry } from '../types';
import { analyzeSentence } from './euskeraGrammar';
import {
  CLOZE_GAP,
  IZAN_REVIEW_DECK,
  JOBS_REVIEW_DECK,
  NEGATION_REVIEW_DECK,
  QUANTITY_REVIEW_DECK,
  MAX_REVIEW_LEVEL,
  REVIEW_INTERVAL_DAYS,
  REVIEW_SESSION_SIZE,
  STRUCTURE_REVIEW_DECK,
  UNIT_REVIEW_DECK,
  ReviewState,
  addDaysToKey,
  applyReviewOutcome,
  buildAnswerHint,
  buildCloze,
  buildReviewCards,
  checkAnswer,
  createInitialReviewState,
  daysUntil,
  describeReviewFeedback,
  describeSessionDuration,
  describeSessionResult,
  fillCloze,
  getDueReviewCards,
  getReviewSummary,
  glossaryCardId,
  introduceReviewCards,
  normalizeReviewSchedule,
  removeReviewCard,
  scheduleNextReview,
  toDateKey,
} from './spacedReview';

const UNIT_CARD_IDS = UNIT_REVIEW_DECK.map((item) => item.id);

const day = (d: number, month = 11) => new Date(2026, month - 1, d, 10, 0);

const entry = (overrides: Partial<PersonalGlossaryEntry>): PersonalGlossaryEntry => ({
  id: 'pg-1',
  wordEu: 'Egun on',
  translationEs: 'Buenos días',
  tags: ['agurrak'],
  lessonTopic: 'Agurrak',
  savedAt: new Date(2026, 10, 15, 18, 0).toISOString(),
  ...overrides,
});

test('local calendar dates add days across months and years', () => {
  assert.equal(toDateKey(day(5)), '2026-11-05');
  assert.equal(addDaysToKey('2026-11-30', 1), '2026-12-01');
  assert.equal(addDaysToKey('2026-12-31', 1), '2027-01-01');
  assert.equal(addDaysToKey('2026-02-28', 1), '2026-03-01');
  assert.equal(daysUntil('2026-11-18', day(16)), 2);
  assert.equal(daysUntil('2026-11-14', day(16)), -2);
});

test('correct answers move a card up the levels with growing intervals', () => {
  assert.deepEqual([...REVIEW_INTERVAL_DAYS], [1, 2, 4, 8, 16, 32]);
  let state: ReviewState = createInitialReviewState('2026-11-15');
  assert.equal(state.dueOn, '2026-11-16');

  let today = day(16);
  const gaps: number[] = [];
  for (let i = 0; i < 7; i += 1) {
    state = scheduleNextReview(state, 'correcta', today);
    gaps.push(daysUntil(state.dueOn, today));
    today = new Date(today.getFullYear(), today.getMonth(), today.getDate() + gaps[gaps.length - 1], 10);
  }
  // Tras el último nivel, el intervalo se mantiene en 32 días
  assert.deepEqual(gaps, [2, 4, 8, 16, 32, 32, 32]);
  assert.equal(state.level, MAX_REVIEW_LEVEL);
  assert.equal(state.reviewCount, 7);
  assert.equal(state.lapses, 0);
});

test('a near miss keeps the level; forgetting goes back to the first level without other penalties', () => {
  const advanced: ReviewState = { level: 3, dueOn: '2026-11-16', reviewCount: 4, lapses: 0 };

  const nearMiss = scheduleNextReview(advanced, 'casi', day(16));
  assert.equal(nearMiss.level, 3);
  assert.equal(nearMiss.dueOn, '2026-11-17');
  assert.equal(nearMiss.lapses, 0);

  for (const outcome of ['incorrecta', 'olvidada'] as const) {
    const reset = scheduleNextReview(advanced, outcome, day(16));
    assert.equal(reset.level, 0);
    assert.equal(reset.dueOn, '2026-11-17');
    assert.equal(reset.lapses, 1);
    assert.equal(reset.reviewCount, 5);
    assert.equal(reset.lastReviewedOn, '2026-11-16');
  }
});

test('glossary words become review cards the day after being saved', () => {
  const cards = buildReviewCards([entry({})], {}, day(16));
  assert.equal(cards.length, 1);
  assert.equal(cards[0].id, glossaryCardId('pg-1'));
  assert.equal(cards[0].kind, 'palabra');
  assert.equal(cards[0].promptEs, 'Buenos días');
  assert.equal(cards[0].state.dueOn, '2026-11-16');
  assert.equal(getDueReviewCards(cards, day(15)).length, 0);
  assert.equal(getDueReviewCards(cards, day(16)).length, 1);
});

test('cards use the class sentence as a gap, and skip words with nothing to recall them from', () => {
  const fromTutor = entry({
    id: 'pg-2',
    wordEu: 'Mirenek',
    translationEs: 'Vocabulario detectado en clase',
    exampleEu: 'Gaur Mirenek liburua irakurri du.',
  });
  const dictation = entry({ id: 'pg-3', wordEu: 'Kaixo', translationEs: 'Expresión en Euskera Batua', pronunciation: '[kái-sho]' });
  const empty = entry({ id: 'pg-4', wordEu: 'Landuko', translationEs: 'Frase de clase' });

  const cards = buildReviewCards([fromTutor, dictation, empty], {}, day(16));
  assert.deepEqual(cards.map((c) => c.id), [glossaryCardId('pg-2'), glossaryCardId('pg-3')]);
  assert.equal(cards[0].promptEs, undefined);
  assert.equal(cards[0].clozeEu, `Gaur ${CLOZE_GAP} liburua irakurri du.`);
  assert.equal(cards[1].clozeEu, undefined);
  assert.equal(cards[1].pronunciation, '[kái-sho]');
});

test('buildCloze only replaces whole words, ignoring case', () => {
  assert.equal(buildCloze('Kaixo, Miren! Egun on.', 'egun on'), `Kaixo, Miren! ${CLOZE_GAP}.`);
  assert.equal(buildCloze('Mirenek liburua irakurri du.', 'Miren'), undefined);
  assert.equal(buildCloze('Mirenek liburua irakurri du.', 'liburua'), `Mirenek ${CLOZE_GAP} irakurri du.`);
  assert.equal(buildCloze('Egun on', 'Egun on'), undefined);
  assert.equal(buildCloze(undefined, 'Kaixo'), undefined);
  assert.equal(fillCloze(`${CLOZE_GAP} ura edan du.`, 'Anderrek'), 'Anderrek ura edan du.');
});

test('structures and unit expressions enter the review when a class ends, without resetting cards in progress', () => {
  assert.equal(buildReviewCards([], {}, day(16)).length, 0);

  const introduced = introduceReviewCards({}, UNIT_CARD_IDS, day(16));
  const cards = buildReviewCards([], introduced, day(16));
  assert.equal(cards.length, UNIT_REVIEW_DECK.length);
  assert.equal(cards.filter((c) => c.kind === 'estructura').length, STRUCTURE_REVIEW_DECK.length + IZAN_REVIEW_DECK.length + JOBS_REVIEW_DECK.length + QUANTITY_REVIEW_DECK.length + NEGATION_REVIEW_DECK.length);
  assert.equal(cards.filter((c) => c.kind === 'expresion').length, 33);
  assert.ok(cards.every((c) => c.state.dueOn === '2026-11-17'));
  assert.equal(getReviewSummary(cards, day(17)).dueExpressions, 33);

  const reviewed = applyReviewOutcome(introduced, cards[0], 'correcta', day(17));
  const again = introduceReviewCards(reviewed, UNIT_CARD_IDS, day(18));
  assert.deepEqual(again[cards[0].id], reviewed[cards[0].id]);
});

test('every structure card is correct Batua and contrasts with the form a learner might wrongly write', () => {
  const wrongForms: Record<string, string> = {
    'estructura:mirenek-liburua': 'Miren',
    'estructura:anderrek-ura': 'Ander',
    'estructura:anek-sagarra': 'Ane',
    'estructura:ane-donostiara': 'Anek',
    'estructura:ikasleak-ariketa': 'Ikaslea',
    'estructura:gizona-etorri': 'Gizonak',
    'estructura:nik-kafea': 'Ni',
  };
  assert.deepEqual(Object.keys(wrongForms).sort(), STRUCTURE_REVIEW_DECK.map((i) => i.id).sort());
  for (const item of STRUCTURE_REVIEW_DECK) {
    const cloze = item.clozeEu ?? '';
    assert.ok(cloze.includes(CLOZE_GAP), item.id);
    assert.equal(analyzeSentence(fillCloze(cloze, item.answer)).isCorrect, true, item.id);
    assert.equal(analyzeSentence(fillCloze(cloze, wrongForms[item.id])).isCorrect, false, item.id);
  }
  // Hay estructuras con y sin marca de ergativo, para decidir y no añadir -k por costumbre
  assert.ok(STRUCTURE_REVIEW_DECK.some((i) => /k$/i.test(i.answer)));
  assert.ok(STRUCTURE_REVIEW_DECK.some((i) => !/k$/i.test(i.answer)));
});

test('due cards come oldest and lowest level first, in sessions of up to ten', () => {
  const schedule = {
    a: { level: 2, dueOn: '2026-11-14', reviewCount: 2, lapses: 0 },
    b: { level: 0, dueOn: '2026-11-14', reviewCount: 1, lapses: 1 },
    c: { level: 0, dueOn: '2026-11-16', reviewCount: 0, lapses: 0 },
    d: { level: 1, dueOn: '2026-11-20', reviewCount: 1, lapses: 0 },
  };
  const cards = Object.entries(schedule).map(([id, state]) => ({ id, kind: 'estructura' as const, answer: 'x', topic: 't', state }));
  assert.deepEqual(getDueReviewCards(cards, day(16)).map((c) => c.id), ['b', 'a', 'c']);
  assert.deepEqual(getDueReviewCards(cards, day(16), 2).map((c) => c.id), ['b', 'a']);

  const summary = getReviewSummary(cards, day(16));
  assert.equal(summary.dueCount, 3);
  assert.equal(summary.dueStructures, 3);
  assert.equal(summary.nextDueOn, null);
  assert.equal(getReviewSummary(cards, day(13)).nextDueOn, '2026-11-14');

  const many = Array.from({ length: 25 }, (_, i) => ({ ...cards[2], id: `card-${i}` }));
  assert.equal(getDueReviewCards(many, day(16), REVIEW_SESSION_SIZE).length, 10);
  assert.equal(getReviewSummary(many, day(16)).estimatedMinutes, 5);
});

test('checkAnswer tolerates case, punctuation and one-letter slips, but not the ergative mark', () => {
  assert.equal(checkAnswer('  mirenek! ', 'Mirenek').outcome, 'correcta');
  assert.equal(checkAnswer('egun  on', 'Egun on').outcome, 'correcta');
  assert.equal(checkAnswer('Egun onn', 'Egun on').outcome, 'casi');

  assert.deepEqual(checkAnswer('Anderek', 'Anderrek'), { outcome: 'casi', hint: 'r-doble' });

  assert.deepEqual(checkAnswer('Ane', 'Anek'), { outcome: 'incorrecta', hint: 'marca-ergativo', expectedHasErgative: true });
  assert.deepEqual(checkAnswer('Miren', 'Mirenek'), { outcome: 'incorrecta', hint: 'marca-ergativo', expectedHasErgative: true });
  assert.deepEqual(checkAnswer('Anek', 'Ane'), { outcome: 'incorrecta', hint: 'marca-ergativo', expectedHasErgative: false });
  assert.deepEqual(checkAnswer('Gizonak', 'Gizona'), { outcome: 'incorrecta', hint: 'marca-ergativo', expectedHasErgative: false });
  assert.deepEqual(checkAnswer('Ni', 'Nik'), { outcome: 'incorrecta', hint: 'marca-ergativo', expectedHasErgative: true });

  assert.equal(checkAnswer('Liburu', 'Kafea').outcome, 'incorrecta');
  // En palabras muy cortas una letra ya cambia la palabra
  assert.equal(checkAnswer('ira', 'ura').outcome, 'incorrecta');
});

test('feedback says which form is right and when the card returns, without blame', () => {
  const card = buildReviewCards([], introduceReviewCards({}, UNIT_CARD_IDS, day(16)), day(17)).find((c) => c.answer === 'Anderrek')!;
  const after = (outcome: Parameters<typeof scheduleNextReview>[1]) => scheduleNextReview(card.state, outcome, day(17));

  const right = describeReviewFeedback(card, 'correcta', checkAnswer('Anderrek', 'Anderrek'), after('correcta'), day(17));
  assert.equal(right.title, 'Bien: «Anderrek»');
  assert.equal(right.detail, 'Próximo repaso en 2 días.');
  assert.equal(right.tone, 'acierto');

  const doubleR = describeReviewFeedback(card, 'casi', checkAnswer('Anderek', 'Anderrek'), after('casi'), day(17));
  assert.equal(doubleR.detail, 'La -r final se escribe doble ante el sufijo. Volverá mañana.');

  const withHint = describeReviewFeedback(card, 'casi', checkAnswer('Anderrek', 'Anderrek'), after('casi'), day(17), true);
  assert.equal(withHint.title, 'Bien, con la pista: «Anderrek»');
  assert.equal(withHint.detail, 'Volverá mañana para recordarla sin ayuda.');

  // Con pista y un ajuste de -r doble, el mensaje explica la -r, no la pista
  const hintAndDoubleR = describeReviewFeedback(card, 'casi', checkAnswer('Anderek', 'Anderrek'), after('casi'), day(17), true);
  assert.equal(hintAndDoubleR.detail, 'La -r final se escribe doble ante el sufijo. Volverá mañana.');

  const ergative = describeReviewFeedback(card, 'incorrecta', checkAnswer('Ander', 'Anderrek'), after('incorrecta'), day(17));
  assert.equal(ergative.title, 'Dato de calibración: «Anderrek»');
  assert.equal(ergative.detail, 'Volverá mañana para afianzarla.');

  const forgot = describeReviewFeedback(card, 'olvidada', null, after('olvidada'), day(17));
  assert.equal(forgot.title, 'La forma es «Anderrek»');

  const noMark = buildReviewCards([], introduceReviewCards({}, UNIT_CARD_IDS, day(16)), day(17)).find((c) => c.answer === 'Ane')!;
  const extraMark = describeReviewFeedback(noMark, 'incorrecta', checkAnswer('Anek', 'Ane'), scheduleNextReview(noMark.state, 'incorrecta', day(17)), day(17));
  assert.equal(extraMark.detail, 'Aquí la forma va sin la marca de ergativo -k. Volverá mañana.');

  for (const feedback of [right, doubleR, withHint, ergative, forgot, extraMark]) {
    assert.doesNotMatch(`${feedback.title} ${feedback.detail}`, /mal|error|fallo/i);
  }
});

test('session texts read naturally for one card, none right or all right', () => {
  assert.equal(describeSessionDuration(1), 'un minuto');
  assert.equal(describeSessionDuration(5), 'unos 5 min');
  assert.equal(describeSessionResult(1, 1), 'Has repasado 1 tarjeta y salió bien a la primera.');
  assert.equal(describeSessionResult(4, 4), 'Has repasado 4 tarjetas y todas salieron bien a la primera.');
  assert.equal(describeSessionResult(10, 0), 'Has repasado 10 tarjetas. Volverán mañana para afianzarlas.');
  assert.equal(describeSessionResult(1, 0), 'Has repasado 1 tarjeta. Volverá mañana para afianzarla.');
  assert.equal(describeSessionResult(4, 1), 'Has repasado 4 tarjetas: 1 bien a la primera y 3 volverán mañana para afianzarlas.');
  assert.equal(describeSessionResult(4, 3), 'Has repasado 4 tarjetas: 3 bien a la primera y 1 volverá mañana para afianzarla.');
});

test('hints reveal only the first letter and the length', () => {
  assert.equal(buildAnswerHint('Mirenek'), 'Empieza por «M» · 7 letras');
  assert.equal(buildAnswerHint('egun on'), 'Empieza por «E» · 2 palabras');
});

test('stored schedules are validated and removed words drop out of the review', () => {
  const schedule = normalizeReviewSchedule({
    ok: { level: 9, dueOn: '2026-11-20', reviewCount: 3, lapses: -1, lastReviewedOn: '2026-11-12' },
    badDate: { level: 1, dueOn: '2026-02-31' },
    notObject: 'texto',
    missing: { level: 1 },
  });
  assert.deepEqual(schedule, { ok: { level: MAX_REVIEW_LEVEL, dueOn: '2026-11-20', reviewCount: 3, lapses: 0, lastReviewedOn: '2026-11-12' } });
  assert.deepEqual(normalizeReviewSchedule(null), {});
  assert.deepEqual(normalizeReviewSchedule([1, 2]), {});

  const withWord = { [glossaryCardId('pg-1')]: createInitialReviewState('2026-11-15') };
  assert.deepEqual(removeReviewCard(withWord, glossaryCardId('pg-1')), {});
  assert.equal(removeReviewCard(withWord, 'otra'), withWord);
});

test('una tarjeta con dos formas buenas acepta las dos', () => {
  const gabon = UNIT_REVIEW_DECK.find((item) => item.id === 'expresion:gabon')!;
  assert.equal(checkAnswer('Gau on!', gabon.answer, gabon.alsoAccepted).outcome, 'correcta');
  assert.equal(checkAnswer('Egun on!', gabon.answer, gabon.alsoAccepted).outcome, 'incorrecta');
});
