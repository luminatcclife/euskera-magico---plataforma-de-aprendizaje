import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSentence } from './euskeraGrammar';
import { CLASS_MICRO_SPRINTS } from './neuroAdaptive';
import { ALL_OBJECTIVES, OBJECTIVE_IDS, objectiveIdsForClassItem } from './courseObjectives';
import {
  CLASS_EVIDENCE_ITEM_IDS,
  CLASS_PHASES,
  COMPREHENSION_QUESTIONS,
  DISCOVERY_ITEM,
  EXTENSION_CHOICE,
  FORM_PRACTICE_CHOICES,
  HELP_STEPS,
  ISSUE_PROMPTS,
  MAX_SESSION_CORRECTIONS,
  MODEL_TEXT,
  PRODUCTION_ITEMS,
  RETRIEVAL_QUESTIONS,
  TASK_GOALS,
  TASK_INFO,
  USEFUL_PHRASES,
  ChoiceItem,
  CollectedCorrection,
  answerDoubtLocally,
  buildTaskTutorTurn,
  collectCorrections,
  createClassSession,
  detectTaskGoals,
  evaluateChoice,
  evaluateProduction,
  evaluateReformulation,
  findLiveAdjustment,
  getAdjacentPhaseId,
  hasSessionProgress,
  normalizeAnswer,
  normalizeClassSession,
  splitSentences,
  summarizeSession,
} from './classSession';

const ALL_CHOICES: ChoiceItem[] = [
  ...RETRIEVAL_QUESTIONS,
  ...COMPREHENSION_QUESTIONS,
  DISCOVERY_ITEM,
  ...FORM_PRACTICE_CHOICES,
  EXTENSION_CHOICE,
];

const idFactory = () => {
  let n = 0;
  return () => `c-${++n}`;
};

/* Contenido en euskera */

test('las frases en euskera del aula son correctas para el analizador', () => {
  const sentences = [
    ...MODEL_TEXT.sentences.map((s) => s.eu),
    ...PRODUCTION_ITEMS.flatMap((p) => p.accepted),
    ...DISCOVERY_ITEM.pairs.flatMap((p) => [p.withoutK, p.withK]),
    ...FORM_PRACTICE_CHOICES.flatMap((c) => (c.phraseEu ? [c.phraseEu] : [])),
    EXTENSION_CHOICE.phraseEu ?? '',
    TASK_INFO.opening.eu,
    TASK_INFO.closing.eu,
    ...TASK_GOALS.flatMap((g) => [g.question.eu, g.exampleEu]),
    ...USEFUL_PHRASES.map((p) => p.eu.replace(/…/g, '').trim()),
    'Anek ura edan du.',
    'Ander etorri da.',
    'Anderrek ura edan du.',
  ].filter(Boolean);
  for (const sentence of sentences) {
    const analysis = analyzeSentence(sentence);
    assert.ok(analysis.isCorrect, `${sentence}: ${analysis.explanation}`);
  }
});

test('las opciones incorrectas con frase completa tienen de verdad un ajuste', () => {
  for (const sentence of ['Ane ura edan du.', 'Anderrek etorri da.', 'Ander ura edan du.', 'Anek Donostiara joan da']) {
    assert.equal(analyzeSentence(sentence).isCorrect, false, sentence);
  }
});

test('el texto modelo contrasta «ni» y «nik» y glosa cada palabra', () => {
  const words = MODEL_TEXT.sentences.flatMap((s) => s.words.map((w) => w.eu.replace(/[.,!]/g, '').toLowerCase()));
  assert.ok(words.includes('ni'));
  assert.ok(words.includes('nik'));
  for (const sentence of MODEL_TEXT.sentences) {
    const glossed = sentence.words.map((w) => w.eu).join(' ');
    assert.equal(glossed, sentence.eu, `${sentence.id}: las glosas deben cubrir la frase entera`);
  }
});

test('cada pregunta tiene una sola opción correcta e identificadores únicos', () => {
  const ids = new Set<string>();
  for (const item of ALL_CHOICES) {
    assert.ok(!ids.has(item.id), `id repetido: ${item.id}`);
    ids.add(item.id);
    assert.equal(item.options.filter((o) => o.isCorrect).length, 1, item.id);
    assert.equal(new Set(item.options.map((o) => o.id)).size, item.options.length, item.id);
    assert.ok(item.hintEs.length > 0 && item.explanationEs.length > 0, item.id);
  }
});

test('las pistas de la primera respuesta no dan la solución', () => {
  for (const item of ALL_CHOICES) {
    const correct = item.options.find((o) => o.isCorrect)!;
    assert.ok(!item.hintEs.includes(correct.label), `${item.id}: la pista contiene la respuesta`);
  }
  for (const item of PRODUCTION_ITEMS) {
    for (const hint of item.hintsEs) {
      assert.ok(!normalizeAnswer(hint).includes(normalizeAnswer(item.accepted[0])), `${item.id}: ${hint}`);
    }
  }
});

test('los ejercicios con evidencia coinciden con los objetivos y los sprints existen', () => {
  const declared = ALL_OBJECTIVES.flatMap((o) => o.evidence.classItemIds ?? []);
  assert.deepEqual([...declared].sort(), [...CLASS_EVIDENCE_ITEM_IDS].sort());
  assert.deepEqual(objectiveIdsForClassItem('prod-anek'), [OBJECTIVE_IDS.nork]);
  assert.deepEqual(objectiveIdsForClassItem('prod-ander-etorri'), [OBJECTIVE_IDS.nor]);
  assert.deepEqual(objectiveIdsForClassItem('comp-kafea'), []);
  const sprintIds = new Set(CLASS_MICRO_SPRINTS.map((s) => s.id));
  for (const item of [...FORM_PRACTICE_CHOICES, EXTENSION_CHOICE]) {
    assert.ok(sprintIds.has(item.sprintId), item.sprintId);
  }
});

test('hay seis fases, cada una con tres niveles de ayuda', () => {
  assert.deepEqual(
    CLASS_PHASES.map((p) => p.id),
    ['inicio', 'input', 'forma', 'tarea', 'retro', 'cierre']
  );
  for (const phase of CLASS_PHASES) {
    assert.equal(HELP_STEPS[phase.id].length, 3);
  }
  assert.equal(getAdjacentPhaseId('inicio', -1), null);
  assert.equal(getAdjacentPhaseId('inicio', 1), 'input');
  assert.equal(getAdjacentPhaseId('cierre', 1), null);
});

/* Preguntas de opción */

test('opción: pista al primer fallo y solución al segundo', () => {
  const item = RETRIEVAL_QUESTIONS.find((q) => q.id === 'rec-anderrek')!;
  const first = evaluateChoice(item, undefined, 'a')!;
  assert.equal(first.outcome, 'pista');
  assert.equal(first.isFirstAttempt, true);
  assert.equal(first.next.firstCorrect, false);
  assert.equal(first.next.feedbackEs, item.hintEs);
  assert.equal(evaluateChoice(item, first.next, 'a'), null, 'no se puede repetir una opción descartada');
  const second = evaluateChoice(item, first.next, 'c')!;
  assert.equal(second.outcome, 'solucion');
  assert.equal(second.isFirstAttempt, false);
  assert.equal(second.next.revealed, true);
  assert.equal(second.next.firstCorrect, false);
  assert.equal(evaluateChoice(item, second.next, 'b'), null, 'terminada, no admite más respuestas');
});

test('opción: acierto a la primera y acierto tras la pista', () => {
  const item = RETRIEVAL_QUESTIONS[0];
  const right = evaluateChoice(item, undefined, 'b')!;
  assert.equal(right.outcome, 'correcta');
  assert.equal(right.next.firstCorrect, true);
  assert.equal(right.next.solved, true);
  const wrong = evaluateChoice(item, undefined, 'a')!;
  const recovered = evaluateChoice(item, wrong.next, 'b')!;
  assert.equal(recovered.outcome, 'correcta');
  assert.equal(recovered.next.firstCorrect, false, 'el primer intento sigue contando como ajuste');
});

/* Escritura */

test('escritura: acepta mayúsculas, puntuación y respuestas alternativas', () => {
  const nik = PRODUCTION_ITEMS.find((p) => p.id === 'prod-nik')!;
  assert.equal(evaluateProduction(nik, undefined, '  nik OGIA jan dut. ')!.outcome, 'correcta');
  assert.equal(evaluateProduction(nik, undefined, 'Ogia jan dut')!.outcome, 'correcta');
  assert.equal(evaluateProduction(nik, undefined, '   '), null);
});

test('escritura: primera pista según el ajuste, segunda pista y solución al tercer fallo', () => {
  const item = PRODUCTION_ITEMS.find((p) => p.id === 'prod-anek')!;
  const first = evaluateProduction(item, undefined, 'Ane ura edan du')!;
  assert.equal(first.outcome, 'pista');
  assert.equal(first.next.feedbackEs, ISSUE_PROMPTS['missing-ergative']);
  const second = evaluateProduction(item, first.next, 'Ane ura edan du')!;
  assert.equal(second.outcome, 'pista');
  assert.equal(second.next.feedbackEs, item.hintsEs[1]);
  const third = evaluateProduction(item, second.next, 'Anek ura edan da')!;
  assert.equal(third.outcome, 'solucion');
  assert.equal(third.next.revealed, true);
  assert.equal(third.next.firstCorrect, false);
});

test('escritura: una frase correcta que no dice lo pedido recibe una pista, no un acierto', () => {
  const item = PRODUCTION_ITEMS.find((p) => p.id === 'prod-anek')!;
  const result = evaluateProduction(item, undefined, 'Anek kafea edan du')!;
  assert.equal(result.outcome, 'pista');
  assert.match(result.next.feedbackEs ?? '', /no dice lo que se pide/);
});

/* Tarea y correcciones */

test('la tarea detecta los puntos cubiertos por los verbos', () => {
  assert.deepEqual(detectTaskGoals('Gaur goizean kafea edan dut.'), ['g-jan-edan']);
  assert.deepEqual(detectTaskGoals('Bilbora joan naiz eta liburu bat erosi dut'), ['g-joan', 'g-irakurri-erosi']);
  assert.deepEqual(detectTaskGoals('Kaixo!'), []);
});

test('el tutor de la tarea no corrige y pregunta por lo que falta', () => {
  const first = buildTaskTutorTurn('Ni kafea edan dut', [], 0);
  assert.deepEqual(first.coveredGoalIds, ['g-jan-edan']);
  assert.ok(first.eu.endsWith(TASK_GOALS[1].question.eu));
  assert.ok(!first.eu.includes('Nik kafea'), 'no reformula la frase del alumno');
  const done = buildTaskTutorTurn('Liburu bat irakurri dut', ['g-jan-edan', 'g-joan'], 2);
  assert.equal(done.isComplete, true);
  assert.equal(done.eu, TASK_INFO.closing.eu);
});

test('el tutor de la tarea entiende peticiones de ayuda', () => {
  const repeat = buildTaskTutorTurn('Errepikatu, mesedez', ['g-jan-edan'], 1);
  assert.equal(repeat.eu, TASK_GOALS[1].question.eu);
  assert.equal(repeat.speakSlowly, false);
  const slow = buildTaskTutorTurn('Poliki, mesedez', [], 1);
  assert.equal(slow.speakSlowly, true);
  assert.equal(slow.eu, TASK_GOALS[0].question.eu);
  const stuck = buildTaskTutorTurn('Ez dakit nola esan', [], 1);
  assert.ok(stuck.eu.includes(TASK_GOALS[0].exampleEu));
  const back = buildTaskTutorTurn('Eta zuk?', [], 1);
  assert.ok(back.eu.startsWith('Nik kafesnea edan dut'));
  assert.ok(analyzeSentence('Nik kafesnea edan dut gaur goizean.').isCorrect);
});

test('las correcciones se recogen por frase, sin duplicados y con límite', () => {
  const next = idFactory();
  let list = collectCorrections([], 'Ni kafea edan dut. Gero Bilbora joan naiz. Anek etxera joan da.', next);
  assert.deepEqual(
    list.map((c) => [c.original, c.suggested, c.issue]),
    [
      ['Ni kafea edan dut.', 'Nik kafea edan dut.', 'missing-ergative'],
      ['Anek etxera joan da.', 'Ane etxera joan da.', 'unexpected-ergative'],
    ]
  );
  assert.equal(collectCorrections(list, 'ni kafea edan dut', next), list, 'la misma frase no se repite');
  assert.equal(collectCorrections(list, 'Nik ogia jan dut.', next), list, 'las frases correctas no se recogen');
  for (let i = 0; i < 10; i++) {
    list = collectCorrections(list, `Miren${'x'.repeat(i)} liburua irakurri du.`, next);
  }
  assert.equal(list.length, MAX_SESSION_CORRECTIONS);
});

test('splitSentences separa por punto, exclamación e interrogación', () => {
  assert.deepEqual(splitSentences('Kaixo! Ni Miren naiz. Eta zuk?'), ['Kaixo!', 'Ni Miren naiz.', 'Eta zuk?']);
});

test('reformular: primero una pista sin la solución, después la solución', () => {
  const [correction] = collectCorrections([], 'Ane ura edan du', idFactory()) as CollectedCorrection[];
  const first = evaluateReformulation(correction, 'Ane ura edan du');
  assert.equal(first.outcome, 'pista');
  assert.ok(!first.feedbackEs.includes(correction.suggested));
  const second = evaluateReformulation(first.next, 'Anek ura edan da');
  assert.equal(second.outcome, 'solucion');
  assert.equal(second.next.status, 'vista');
});

test('reformular: vale la forma sugerida u otra frase correcta', () => {
  const [correction] = collectCorrections([], 'Ane ura edan du', idFactory()) as CollectedCorrection[];
  const exact = evaluateReformulation(correction, 'anek ura edan du.');
  assert.equal(exact.outcome, 'correcta');
  assert.equal(exact.next.status, 'reformulada');
  const other = evaluateReformulation(correction, 'Ura edan dut');
  assert.equal(other.outcome, 'correcta');
  assert.match(other.feedbackEs, /Otra forma de decirlo/);
});

/* Estado guardado */

test('una sesión nueva se guarda y se lee igual', () => {
  const session = createClassSession(new Date(2026, 10, 16));
  assert.deepEqual(normalizeClassSession(JSON.parse(JSON.stringify(session))), session);
  assert.equal(hasSessionProgress(session), false);
  assert.equal(hasSessionProgress({ ...session, phaseId: 'input' }), true);
});

test('la lectura de la sesión descarta datos dañados', () => {
  assert.equal(normalizeClassSession(null), null);
  assert.equal(normalizeClassSession({ version: 2 }), null);
  assert.equal(normalizeClassSession({ version: 1, startedOn: 'ayer' }), null);
  const restored = normalizeClassSession({
    version: 1,
    startedOn: '2026-11-16',
    phaseId: 'nada',
    visitedPhaseIds: ['input', 'otra'],
    items: { 'rec-anek': { attempts: 1, solved: true, firstCorrect: true }, roto: 'x' },
    taskMessages: [{ id: 'm1', sender: 'tutor', text: 'Kaixo!' }, { id: 'm2', sender: 'otro', text: 'x' }],
    taskGoalIds: ['g-joan', 'inventado'],
    corrections: [{ id: 'c1', original: 'a', suggested: 'b', issue: 'otra', status: 'pendiente' }],
    doubts: [{ id: 'd1', text: '  ' }, { id: 'd2', text: '¿Por qué -k?' }],
    elapsedSeconds: -5,
  })!;
  assert.equal(restored.phaseId, 'inicio');
  assert.deepEqual(restored.visitedPhaseIds, ['input', 'inicio']);
  assert.deepEqual(Object.keys(restored.items), ['rec-anek']);
  assert.deepEqual(restored.items['rec-anek'].wrongOptionIds, []);
  assert.deepEqual(restored.taskMessages.map((m) => m.id), ['m1']);
  assert.deepEqual(restored.taskGoalIds, ['g-joan']);
  assert.deepEqual(restored.corrections, []);
  assert.deepEqual(restored.doubts.map((d) => d.id), ['d2']);
  assert.equal(restored.elapsedSeconds, 0);
  assert.equal(restored.showClock, false);
});

test('el resumen del cierre cuenta lo hecho en la sesión', () => {
  const session = createClassSession(new Date(2026, 10, 16));
  const comp = evaluateChoice(COMPREHENSION_QUESTIONS[0], undefined, 'b')!.next;
  const sprint = evaluateChoice(FORM_PRACTICE_CHOICES[0], undefined, 'b')!.next;
  const prod = evaluateProduction(PRODUCTION_ITEMS[0], undefined, 'Anek ura edan du')!.next;
  const corrections = collectCorrections([], 'Ane ura edan du. Anek etxera joan da.', idFactory());
  const summary = summarizeSession({
    ...session,
    items: { [COMPREHENSION_QUESTIONS[0].id]: comp, 'sprint-1': sprint, 'prod-anek': prod },
    taskGoalIds: ['g-jan-edan'],
    corrections: [evaluateReformulation(corrections[0], 'Anek ura edan du').next, corrections[1]],
  });
  assert.deepEqual(summary.comprehension, { solved: 1, total: COMPREHENSION_QUESTIONS.length });
  assert.deepEqual(summary.practiceFirstTry, {
    correct: 1,
    answered: 2,
    total: FORM_PRACTICE_CHOICES.length + PRODUCTION_ITEMS.length,
  });
  assert.deepEqual(summary.taskGoals, { covered: 1, total: TASK_GOALS.length });
  assert.deepEqual(summary.corrections, { reformulated: 1, total: 2 });
});

/* Dudas */

test('las dudas frecuentes tienen respuesta y las demás se reconocen como no resueltas', () => {
  assert.match(answerDoubtLocally('¿Por qué Anderrek lleva dos r?').es, /doble/);
  assert.doesNotMatch(answerDoubtLocally('¿Qué significa irakurri?').es, /doble/);
  assert.match(answerDoubtLocally('¿Cuándo se dice nik y cuándo ni?').es, /«Nik» es «yo»/);
  assert.match(answerDoubtLocally('¿Qué diferencia hay entre da y du?').es, /auxiliar/);
  assert.match(answerDoubtLocally('¿Cuándo va la -k?').es, /lleva -k/);
  const unknown = answerDoubtLocally('¿Cómo se dice bicicleta?');
  assert.equal(unknown.isKnown, false);
  assert.match(unknown.es, /docente/);
});

/* ------------------------------------------------------------------ */
/* Ajuste en la conversación (hito de la v1, alcance v2 §3.4)          */
/* ------------------------------------------------------------------ */

test('hito: «Ane ura edan du» se ajusta con decl-nork, su porqué y su fuente, y queda guardado', () => {
  const adjustment = findLiveAdjustment('Ane ura edan du', []);
  assert.equal(adjustment?.ruleId, 'decl-nork');
  assert.equal(adjustment?.suggested, 'Anek ura edan du');
  assert.equal(adjustment?.explanationEs, 'Si el verbo tiene objeto, el sujeto va en NORK.');
  assert.match(adjustment!.whyEs, /-k/);
  assert.match(adjustment!.sourceLabel, /EG2021.*no es norma/);

  const session = {
    ...createClassSession(new Date(2026, 11, 23)),
    taskMessages: [
      { id: 't1', sender: 'tutor' as const, text: 'Ados.', timestamp: '', adjustment: adjustment! },
    ],
  };
  const restored = normalizeClassSession(JSON.parse(JSON.stringify(session)))!;
  assert.deepEqual(restored.taskMessages[0].adjustment, adjustment);
});

test('en la conversación: un ajuste por mensaje, dos veces como mucho y nada sin respaldo', () => {
  const two = findLiveAdjustment('Ane ura edan du. Miren liburua erosi du.', []);
  assert.equal(two?.original, 'Ane ura edan du.');
  const shown = { id: 't', sender: 'tutor' as const, text: '', timestamp: '', adjustment: two! };
  assert.ok(findLiveAdjustment('Ni ogia jan dut', [shown]));
  assert.equal(findLiveAdjustment('Ni ogia jan dut', [shown, shown]), null);
  // decl-nor no puede marcar error (ruleBacking.ts): no se ajusta en vivo, solo se recoge para el final.
  assert.equal(findLiveAdjustment('Anek etxera joan da', []), null);
});

test('las frases correctas y las variantes descritas no se ajustan', () => {
  for (const ok of ['Etxean naiz.', 'Euria ari du.', 'Nik lan egin dut.', 'Bazkaldu dut.', 'Urak irakin du.', 'Euria egin du.', 'Umeak ura edan dute.', 'Mikel irten du.', 'Miren afaldu da.', 'Bilbon noa.', 'Ni liburua irakurtzen ari naiz.', 'Miren liburua irakurtzen ari da.', 'Ni liburua irakurtzen ari dut.', 'Ane ura edaten ari du.']) {
    assert.equal(findLiveAdjustment(ok, []), null, ok);
  }
});
