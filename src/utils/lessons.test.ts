import test from 'node:test';
import assert from 'node:assert/strict';
import { getGreetingByTime } from './classSchedule';
import { INITIAL_HOMEWORK_LIST, visibleHomework } from './homework';
import { ALL_OBJECTIVES } from './courseObjectives';
import { UNIT_REVIEW_DECK } from './spacedReview';
import {
  collectCorrections,
  createClassSession,
  evaluateProduction,
  evaluateReformulation,
  findLiveAdjustment,
  getPreviousKeyStep,
  getSessionInProgress,
  getTextSteps,
  goToKeyStep,
  normalizeAnswer,
  normalizeClassSession,
  normalizeClassSessions,
  removeSession,
  saveSession,
} from './classSession';
import {
  CLASS_LESSONS,
  addCompletedLesson,
  getNextLesson,
  lessonOfTheorySheet,
  normalizeCompletedLessons,
  theorySheetId,
} from './lessons';
import { regla, respaldo } from './gramatikaRepository';
import { LESSON_1, greetingForHour } from './lessons/lesson1';
import { LESSON_2 } from './lessons/lesson2';
import { LESSON_3 } from './lessons/lesson3';
import { LESSON_4 } from './lessons/lesson4';
import { LESSON_5 } from './lessons/lesson5';
import { LESSON_6 } from './lessons/lesson6';
import { SURPRISE } from './lessons/conversation6';
import { LESSON_12 } from './lessons/lesson12';
import { isKnownProperName } from './euskeraGrammar';
import { checkPersonVerb } from './personAgreement';
import { markChangedWords, tokenize } from './lessons/text';
import { CLASS_PHASE_IDS, ClassLesson, TaskTutorTurn } from './lessons/types';

const choicesOf = (lesson: ClassLesson) => [
  ...lesson.retrieval,
  ...lesson.comprehension,
  lesson.discovery,
  ...lesson.practice,
  lesson.extension,
];

/** Conversación completa: devuelve los turnos de la profesora. */
function talk(lesson: ClassLesson, messages: string[], hour = 10): TaskTutorTurn[] {
  let coveredGoalIds: string[] = [];
  return messages.map((text, turnIndex) => {
    const turn = lesson.task.respond({ text, coveredGoalIds, turnIndex, hour, tutorName: 'Markel' });
    coveredGoalIds = turn.coveredGoalIds;
    return turn;
  });
}

/* Contenido de todas las clases */

test('las clases están en orden y no repiten identificadores', () => {
  const numbers = CLASS_LESSONS.map((l) => l.number);
  assert.deepEqual(numbers, [...numbers].sort((a, b) => a - b));
  const ids = CLASS_LESSONS.flatMap((l) => [
    ...choicesOf(l).map((i) => i.id),
    ...l.production.map((p) => p.id),
    ...l.task.goals.map((g) => g.id),
  ]);
  assert.equal(new Set(ids).size, ids.length);
});

test('«Pensarlo paso a paso» está en todos los ejercicios y no da la respuesta', () => {
  const has = (text: string, answer: string) => ` ${normalizeAnswer(text)} `.includes(` ${normalizeAnswer(answer)} `);
  // La 12, anterior a estos pasos, usa los guiones de los sprints
  for (const lesson of CLASS_LESSONS.filter((l) => l.id !== 'c12')) {
    for (const item of [...lesson.practice, ...lesson.production]) {
      const steps = item.thinkStepsEs ?? [];
      assert.ok(steps.length >= 2 && steps.length <= 3, item.id);
      // Los pasos de una en una y cortos: salen abiertos en cada ejercicio
      steps.forEach((step) => assert.ok(step.length <= 90, `${item.id}: ${step}`));
      const text = steps.join(' ');
      if ('options' in item) {
        const correct = item.options.find((o) => o.isCorrect)!.label;
        assert.ok(!has(text, correct), `${item.id}: ${correct}`);
      } else {
        // Ni la frase ni ninguna de sus palabras, salvo las que ya están en el enunciado
        tokenize(item.accepted[0])
          .filter((word) => !has(item.promptEs, word))
          .forEach((word) => assert.ok(!has(text, word), `${item.id}: «${word}»`));
      }
    }
  }
});

test('cada pregunta tiene una sola respuesta buena y su pista no la da', () => {
  for (const item of CLASS_LESSONS.flatMap(choicesOf)) {
    const correct = item.options.filter((o) => o.isCorrect);
    assert.equal(correct.length, 1, item.id);
    assert.ok(!item.hintEs.includes(correct[0].label), item.id);
    assert.ok(item.explanationEs.length > 0, item.id);
  }
  for (const item of CLASS_LESSONS.flatMap((l) => l.production)) {
    for (const hint of item.hintsEs) {
      assert.ok(!normalizeAnswer(hint).includes(normalizeAnswer(item.accepted[0])), `${item.id}: ${hint}`);
    }
  }
});

test('las clases 1 a 6 no preguntan ninguna palabra que no se haya enseñado antes', () => {
  // Lo que cada pregunta enseña ella misma en su enunciado también cuenta.
  const basque = (text: string) => [...text.matchAll(/«([^»]+)»/g)].map((m) => m[1]).join(' ');
  const taught = new Set<string>();
  const learn = (text: string) => tokenize(text).forEach((word) => taught.add(word));
  const assertTaught = (id: string, text: string) =>
    tokenize(text).forEach((word) => assert.ok(taught.has(word), `${id}: «${word}» no se ha enseñado antes`));

  for (const lesson of CLASS_LESSONS.filter((l) => l.number <= 6)) {
    assert.ok(lesson.keyExpressions.length > 0, lesson.id);
    lesson.keyExpressions.flatMap((g) => g.items).forEach((item) => {
      learn(item.eu);
      learn(basque(item.useEs ?? ''));
    });
    lesson.modelText.sentences.forEach((s) => learn(s.speaker ?? ''));
    // El texto solo usa lo que se acaba de enseñar, o lo de clases anteriores
    lesson.modelText.sentences.forEach((s) => assertTaught(s.id, s.eu));
    // Las preguntas de comprensión, con sus pistas, van justo después del texto
    lesson.comprehension.forEach((q) => assertTaught(q.id, basque(`${q.promptEs} ${q.hintEs}`)));
    // El enunciado y los nombres de persona que presentan las instrucciones se ven antes que las preguntas
    learn(basque(lesson.discovery.promptEs));
    tokenize(lesson.task.instructionsEs).filter(isKnownProperName).forEach((name) => taught.add(name));
    lesson.discovery.table.rows.flat().filter((c) => c.lang === 'eu').forEach((c) => assertTaught(lesson.discovery.id, c.text));
    lesson.production.forEach((p) => assertTaught(p.id, p.accepted.join(' ')));
    // La frase sorpresa de la clase 6 no se enseña a propósito: es la ocasión de decir «Ez dut ulertzen»
    const isSurprise = (g: { question: { eu: string } }) => g.question.eu === SURPRISE.eu;
    lesson.task.goals.forEach((g) => assertTaught(g.id, `${isSurprise(g) ? '' : g.question.eu} ${g.exampleEu}`.replace('…', '')));
    lesson.phrases.forEach((p) => assertTaught(p.eu, p.eu.replace('…', '')));
  }
});

test('el momento de cada saludo se explica antes de preguntar cuándo ocurre el diálogo', () => {
  const greetings = LESSON_1.keyExpressions[0].items;
  const moments = LESSON_1.comprehension[0].options.map((o) => o.label);
  moments.forEach((moment) => assert.ok(greetings.some((g) => g.useEs?.startsWith(moment)), moment));
});

test('cada frase del texto se explica palabra por palabra antes de la conversación y sus preguntas', () => {
  for (const lesson of CLASS_LESSONS) {
    const { titles, sentencesStep, textStep } = getTextSteps(lesson);
    assert.equal(titles[sentencesStep], 'Frase a frase', lesson.id);
    // La conversación, con las preguntas, es la última pantalla y va justo detrás
    assert.equal(textStep, sentencesStep + 1);
    assert.equal(textStep, titles.length - 1);
    for (const sentence of lesson.modelText.sentences) {
      assert.ok(sentence.explainEs.length > 0, sentence.id);
      for (const word of sentence.words) {
        assert.equal(tokenize(word.eu).length, 1, `${sentence.id}: «${word.eu}» va sin separar`);
        assert.ok(word.es.length > 0, `${sentence.id}: «${word.eu}»`);
      }
    }
  }
});

test('las glosas cubren cada frase del texto y hay tres ayudas por fase', () => {
  for (const lesson of CLASS_LESSONS) {
    for (const sentence of lesson.modelText.sentences) {
      assert.equal(sentence.words.map((w) => w.eu).join(' '), sentence.eu, sentence.id);
    }
    CLASS_PHASE_IDS.forEach((id) => assert.equal(lesson.help[id].length, 3, `${lesson.id} ${id}`));
  }
});

test('ninguna frase en euskera lleva signos de apertura', () => {
  for (const lesson of CLASS_LESSONS) {
    const eu = [
      ...lesson.modelText.sentences.map((s) => s.eu),
      ...lesson.phrases.map((p) => p.eu),
      ...lesson.production.flatMap((p) => p.accepted),
      ...lesson.task.goals.flatMap((g) => [g.question.eu, g.exampleEu]),
      lesson.task.opening(10).eu,
    ];
    eu.forEach((text) => assert.doesNotMatch(text, /[¿¡]/, text));
  }
});

test('las evidencias, los objetivos, el repaso y los deberes de cada clase existen', () => {
  const declared = ALL_OBJECTIVES.flatMap((o) => o.evidence.classItemIds ?? []);
  assert.deepEqual([...declared].sort(), CLASS_LESSONS.flatMap((l) => l.evidenceItemIds).sort());
  const objectiveIds = ALL_OBJECTIVES.map((o) => o.id);
  const cardIds = CLASS_LESSONS.flatMap((l) => l.reviewCardIds);
  assert.deepEqual([...cardIds].sort(), UNIT_REVIEW_DECK.map((c) => c.id).sort());
  for (const lesson of CLASS_LESSONS) {
    lesson.objectiveIds.forEach((id) => assert.ok(objectiveIds.includes(id), id));
    const items = [...choicesOf(lesson), ...lesson.production].map((i) => i.id);
    lesson.evidenceItemIds.forEach((id) => assert.ok(items.includes(id), id));
    assert.ok(INITIAL_HOMEWORK_LIST.some((t) => t.lessonId === lesson.id), lesson.id);
  }
});

/* Orden de las clases */

test('la siguiente clase va en orden y nunca salta un hueco', () => {
  assert.equal(getNextLesson([])?.id, 'c1');
  assert.equal(getNextLesson(['c12'])?.id, 'c1');
  assert.equal(getNextLesson(['c1'])?.id, 'c2');
  assert.equal(getNextLesson(['c1', 'c2'])?.id, 'c3');
  assert.equal(getNextLesson(['c1', 'c2', 'c3'])?.id, 'c4');
  assert.equal(getNextLesson(['c1', 'c2', 'c3', 'c4'])?.id, 'c5');
  assert.equal(getNextLesson(['c1', 'c2', 'c3', 'c4', 'c5'])?.id, 'c6');
  assert.equal(getNextLesson(['c1', 'c2', 'c3', 'c4', 'c5', 'c6']), null);
});

test('quien ya había hecho clases antes de haber varias hizo la 12', () => {
  assert.deepEqual(normalizeCompletedLessons(null, 3), ['c12']);
  assert.deepEqual(normalizeCompletedLessons(null, 0), []);
  assert.deepEqual(normalizeCompletedLessons(['c2', 'otra', 'c1'], 5), ['c1', 'c2']);
  assert.deepEqual(addCompletedLesson(['c12'], 'c1'), ['c1', 'c12']);
});

test('los deberes aparecen al terminar su clase', () => {
  const ids = (completed: Parameters<typeof visibleHomework>[1]) =>
    visibleHomework(INITIAL_HOMEWORK_LIST, completed).map((t) => t.id);
  assert.deepEqual(ids([]), []);
  assert.deepEqual(ids(['c1']), ['c1-deber']);
  assert.deepEqual(ids(['c1', 'c2']), ['c1-deber', 'c2-deber']);
  // La ficha antigua solo se ve si se entregó
  const delivered = INITIAL_HOMEWORK_LIST.map((t) => (t.id === 'hw-3' ? { ...t, status: 'entregada' as const } : t));
  assert.deepEqual(visibleHomework(delivered, []).map((t) => t.id), ['hw-3']);
});

/* Clases a medias */

test('cada clase guarda su propio punto y la sesión antigua es de la clase 12', () => {
  const today = new Date(2026, 11, 26);
  const { lessonId: _unused, ...legacy } = { ...createClassSession(today, 'c12'), phaseId: 'forma' as const };
  const old = normalizeClassSessions(JSON.parse(JSON.stringify(legacy)));
  assert.equal(getSessionInProgress(old)?.lessonId, 'c12');

  const both = saveSession(old, { ...createClassSession(today, 'c1'), phaseId: 'input' });
  const stored = normalizeClassSessions(JSON.parse(JSON.stringify(both)));
  assert.equal(getSessionInProgress(stored)?.lessonId, 'c1');
  assert.equal(stored.byLesson.c12?.phaseId, 'forma');
  assert.equal(getSessionInProgress(removeSession(stored, 'c1'))?.lessonId, 'c12');
  // Abrir una clase sin hacer nada no tapa la que está a medias
  assert.equal(getSessionInProgress(saveSession(old, createClassSession(today, 'c2')))?.lessonId, 'c12');
  assert.deepEqual(normalizeClassSessions('corrupto'), { lastLessonId: null, byLesson: {} });
});

test('desde la conversación se vuelve a la pantalla de la que se salió, también al recargar', () => {
  const today = new Date(2026, 11, 26);
  for (const lesson of CLASS_LESSONS) {
    const { textStep } = getTextSteps(lesson);
    for (let from = 0; from < textStep; from++) {
      const start = { ...createClassSession(today, lesson.id), phaseId: 'input' as const, keyStep: from };
      const inText = { ...start, ...goToKeyStep(start, textStep, textStep) };
      const reloaded = normalizeClassSession(JSON.parse(JSON.stringify(inText)))!;
      assert.equal(reloaded.keyStep, textStep);
      assert.equal(getPreviousKeyStep(reloaded, textStep), from, `${lesson.id}, pantalla ${from + 1}`);
    }
    assert.equal(getPreviousKeyStep({ keyStep: 1, keyReturnStep: 0 }, textStep), 0);
    assert.equal(getPreviousKeyStep({ keyStep: 0, keyReturnStep: 0 }, textStep), null);
  }
});

test('las sesiones guardadas antes de «Frase a frase» se retoman en su sitio', () => {
  const { textStep, sentencesStep } = getTextSteps(LESSON_1);
  const { keyStep: _step, keyReturnStep: _from, sentenceStep: _sentence, ...old } = createClassSession(new Date(2026, 11, 26), 'c1');
  assert.equal(normalizeClassSession(old)?.keyStep, 0);
  assert.equal(normalizeClassSession({ ...old, visitedPhaseIds: ['inicio', 'input', 'forma'] })?.keyStep, textStep);
  // Entonces la conversación era la pantalla que ahora explica las frases
  const inText = { ...old, phaseId: 'input', keyStep: LESSON_1.keyExpressions.length };
  assert.equal(normalizeClassSession(inText)?.keyStep, sentencesStep);
  const answered = { ...inText, items: { 'c1-comp-1': { attempts: 1, solved: true, revealed: false } } };
  assert.equal(normalizeClassSession(answered)?.keyStep, textStep);
  // La frase por la que se iba se conserva, sin pasarse de la última
  const current = createClassSession(new Date(2026, 11, 26), 'c1');
  assert.equal(normalizeClassSession({ ...current, sentenceStep: 3 })?.sentenceStep, 3);
  assert.equal(normalizeClassSession({ ...current, sentenceStep: 99 })?.sentenceStep, 5);
});

/* Clase 1 */

test('clase 1: el saludo depende de la hora, igual que en el resto de la aplicación', () => {
  for (let hour = 0; hour < 24; hour++) {
    assert.equal(greetingForHour(hour).eu, getGreetingByTime('', new Date(2026, 0, 1, hour)).greetingEu, `${hour} h`);
  }
});

test('clase 1: la conversación completa', () => {
  const turns = talk(LESSON_1, ['Egun on!', 'Ondo, eta zu?', 'Agur!']);
  assert.deepEqual(turns.map((t) => t.eu), ['Zer moduz?', 'Ondo. Agur!', 'Gero arte!']);
  assert.deepEqual(turns.map((t) => t.noteEs), [undefined, undefined, undefined]);
  assert.equal(turns[2].isComplete, true);
  const inOne = talk(LESSON_1, ['Kaixo! Ondo, eta zu? Agur!']);
  assert.equal(inOne[0].isComplete, true);
});

test('clase 1: un saludo de otra hora no contesta al de la profesora, y se dice qué significa', () => {
  const [turn] = talk(LESSON_1, ['gabon'], 17);
  assert.deepEqual(turn.coveredGoalIds, []);
  assert.equal(turn.eu, 'Arratsalde on!');
  assert.equal(
    turn.noteEs,
    '«Gabon» no contesta a «Arratsalde on!»: es «buenas noches». Te ha dicho «Arratsalde on!», «buenas tardes»: devuélvele «Arratsalde on!» o «Kaixo!»'
  );
  // El corrector del móvil pone la tilde
  assert.equal(talk(LESSON_1, ['Gabón'], 17)[0].noteEs, turn.noteEs);
  for (const [text, hour] of [['Gabon!', 22], ['Gau on!', 22], ['Kaixo!', 17], ['Aupa!', 17], ['Baita zuri ere!', 17]] as const) {
    assert.deepEqual(talk(LESSON_1, [text], hour)[0].coveredGoalIds, ['c1-g1'], text);
    assert.equal(talk(LESSON_1, [text], hour)[0].noteEs, undefined, text);
  }
  // Cuenta lo que ha dicho la profesora, aunque entretanto cambie la hora
  const late = { text: 'Arratsalde on!', coveredGoalIds: [], turnIndex: 0, hour: 20, openingEu: 'Arratsalde on!', tutorName: 'Markel' };
  assert.deepEqual(LESSON_1.task.respond(late).coveredGoalIds, ['c1-g1']);
});

test('clase 1: responder sin devolver la pregunta vale, y se sugiere devolverla', () => {
  const turns = talk(LESSON_1, ['Kaixo', 'Ondo', 'Eta zu?', 'Gero arte']);
  assert.match(turns[1].noteEs!, /Eta zu\?/);
  assert.equal(turns[2].eu, 'Ondo. Agur!');
  assert.equal(turns[3].isComplete, true);
});

test('clase 1: en castellano se entiende y se enseña la expresión; lo desconocido se dice', () => {
  const [spanish] = talk(LESSON_1, ['¡Buenos días!']);
  assert.deepEqual(spanish.coveredGoalIds, []);
  assert.match(spanish.noteEs!, /Egun on!/);
  assert.match(talk(LESSON_1, ['blabla'])[0].noteEs!, /No reconozco «blabla».*Te ha dicho «Egun on!»/);
});

test('clase 1: solo se corrigen los signos de apertura', () => {
  const list = collectCorrections([], '¡Egun on! Ondo, ¿eta zu?', (i) => `c-${i}`, LESSON_1.checkSentence);
  assert.deepEqual(list.map((c) => c.suggested), ['Egun on!', 'Ondo, eta zu?']);
  assert.equal(evaluateReformulation(list[0], '¡Egun on!').outcome, 'pista');
  assert.equal(evaluateReformulation(list[0], 'Egun on!').outcome, 'correcta');
  assert.deepEqual(collectCorrections([], 'Kaixo! Ondo, eta zu?', String, LESSON_1.checkSentence), []);
});

/* Clase 2 */

test('clase 2: la conversación completa, con el nombre del tutor elegido', () => {
  const turns = talk(LESSON_2, ['Kaixo! Ni Ane naiz.', 'Eta zu?', 'Hura Ander da.']);
  assert.deepEqual(turns.map((t) => t.eu), [
    'Zu Ane zara. Kaixo!',
    'Ni Markel naiz. Nor da hura?',
    'Bai, hura Ander da. Agur! Gero arte!',
  ]);
  assert.match(turns[0].noteEs!, /Eta zu\?/);
  assert.equal(turns[2].isComplete, true);
  const together = talk(LESSON_2, ['Ni Ane naiz, eta zu?', 'Ander da']);
  assert.equal(together[0].eu, 'Zu Ane zara. Kaixo! Ni Markel naiz. Nor da hura?');
  assert.equal(together[1].isComplete, true);
});

test('clase 2: reconoce las demás maneras de decir el nombre', () => {
  for (const text of ['Ane naiz', 'Ane dut izena', 'Nire izena Ane da', 'Ane', 'Ni naiz Ane', 'Kaixo, ni Ane naiz!']) {
    const [turn] = talk(LESSON_2, [text]);
    assert.deepEqual(turn.coveredGoalIds, ['c2-g1'], text);
    assert.ok(turn.eu.startsWith('Zu Ane zara.'), `${text}: ${turn.eu}`);
  }
  assert.match(talk(LESSON_2, ['Ni naiz Ane'])[0].noteEs!, /destaca otra cosa/);
  // La plantilla sin rellenar o un saludo no son un nombre
  for (const text of ['Ni … naiz.', 'Kaixo!', 'Hola', 'Bai', 'Ondo, eta zu?']) {
    assert.ok(!talk(LESSON_2, [text])[0].coveredGoalIds.includes('c2-g1'), text);
  }
  assert.match(talk(LESSON_2, ['Me llamo Ane'])[0].noteEs!, /Ni Ane naiz/);
});

test('clase 2: se puede preguntar primero, y quien se llama Ander no contesta sin querer a la última', () => {
  const asked = talk(LESSON_2, ['Nola duzu izena?', 'Ni Ander naiz', 'Ander']);
  assert.equal(asked[0].eu, 'Ni Markel naiz. Nola duzu izena?');
  assert.deepEqual(asked[1].coveredGoalIds, ['c2-g1', 'c2-g2']);
  assert.equal(asked[2].isComplete, true);
});

test('clase 2: mezclar persona y verbo no corta la conversación y se guarda para después', () => {
  const [turn] = talk(LESSON_2, ['Ni Ane da']);
  assert.ok(turn.eu.startsWith('Zu Ane zara.'));
  assert.deepEqual(checkPersonVerb('Ni Ane da.')?.suggested, 'Ni Ane naiz.');
  assert.equal(checkPersonVerb('Zu Miren naiz?')?.suggested, 'Zu Miren zara?');
  for (const ok of ['Ni Ane naiz', 'Ane naiz', 'Ni naiz Ane', 'Hura Ander da.', 'Nor da hura?', 'Ni … da']) {
    assert.equal(checkPersonVerb(ok), null, ok);
  }
  const [correction] = collectCorrections([], 'Ni Ane da', String, LESSON_2.checkSentence);
  assert.equal(evaluateReformulation(correction, 'Ni Ane zara').outcome, 'pista');
  assert.equal(evaluateReformulation(correction, 'Ane naiz').outcome, 'correcta');
});

test('clase 2: el orden marcado se acepta con un comentario, y una mezcla no se da por bien construida', () => {
  const [ane] = LESSON_2.production;
  const marked = evaluateProduction(ane, undefined, 'Ni naiz Ane', false)!;
  assert.equal(marked.outcome, 'correcta');
  assert.match(marked.next.feedbackEs!, /orden neutro/);
  const mixed = evaluateProduction(ane, undefined, 'Ni Ane da', false)!;
  assert.equal(mixed.outcome, 'pista');
  assert.equal(mixed.next.feedbackEs, '«da» es «es». Aquí va «soy».');
});

test('en la conversación: persona y verbo cruzados se ajustan al momento, con su regla y su fuente', () => {
  const live = findLiveAdjustment('Kaixo! Ni Ane da.', [], LESSON_2.checkSentence);
  assert.equal(live?.ruleId, 'verbo-concordancia-persona');
  assert.equal(live?.original, 'Ni Ane da.');
  assert.equal(live?.suggested, 'Ni Ane naiz.');
  assert.equal(live?.explanationEs, 'Con «ni», el verbo es «naiz». «Da» es para «hura».');
  assert.match(live!.whyEs, /n-/);
  assert.match(live!.sourceLabel, /EGLU/);
  // También en la clase 12, sin perder la -k. En la 1 aún no se ha enseñado
  assert.equal(findLiveAdjustment('Ni Ane da', [], LESSON_12.checkSentence)?.suggested, 'Ni Ane naiz.');
  assert.equal(findLiveAdjustment('Ane ura edan du', [], LESSON_12.checkSentence)?.ruleId, 'decl-nork');
  assert.equal(findLiveAdjustment('Ni Ane da', [], LESSON_1.checkSentence), null);
  // Los signos se siguen dejando para «Correcciones»
  assert.equal(findLiveAdjustment('¡Kaixo!', [], LESSON_2.checkSentence), null);
  // A la tercera ya no se repite en vivo: queda para «Correcciones»
  const shown = { id: 't', sender: 'tutor' as const, text: '', timestamp: '', adjustment: live! };
  assert.equal(findLiveAdjustment('Zu Miren da', [shown, shown], LESSON_2.checkSentence), null);
});

test('persona y verbo: todas las parejas cruzadas, en varios órdenes', () => {
  const cases: [string, string][] = [
    ['Ni Ane da', 'Ni Ane naiz.'],
    ['Ni Ane zara', 'Ni Ane naiz.'],
    ['Zu Ane naiz', 'Zu Ane zara.'],
    ['Zu Ane da?', 'Zu Ane zara?'],
    ['Hura Ane naiz', 'Hura Ane da.'],
    ['Hura Ane zara', 'Hura Ane da.'],
    ['ni ane da', 'Ni ane naiz.'],
    ['Ni Zorione Etxebarria da', 'Ni Zorione Etxebarria naiz.'],
    ['Ni Bilbokoa da', 'Ni Bilbokoa naiz.'],
    ['Ni da Ane', 'Ni naiz Ane.'],
    ['Ni ez da Ane', 'Ni ez naiz Ane.'],
    ['Kaixo, ni Ane da, eta zu?', 'Ni Ane naiz.'],
    ['Ni Ane da eta zu?', 'Ni Ane naiz.'],
    ['Ni Ane naiz eta hura Ander naiz', 'Hura Ander da.'],
  ];
  for (const [said, suggested] of cases) assert.equal(checkPersonVerb(said)?.suggested, suggested, said);
});

test('persona y verbo: lo correcto y lo dudoso no se toca', () => {
  const untouched = [
    // «ni», «zu» o «hura» no son el sujeto de naiz, zara o da
    'Nire izena Ane da', 'Hau Ane da', 'Ane da', 'Ni eta Ane lagunak gara', 'Ni ez naiz Ane', 'Hura ni naiz', 'Ane ni naiz',
    'Ni baino altuagoa da', 'Zu bezalakoa da', 'Ni gabe joan da', 'Zu ikustera etorri da', 'Zu ikusten ari da',
    'Hura irakurtzen ari naiz', 'Ni etortzea ona da', 'Ni Ane izatea zaila da', 'Ni maite nauena Ane da', 'Gizon hura naiz',
    // Dos oraciones
    'Ni Ane naiz eta hura Ander da', 'Kaixo, Ane naiz, eta zu Miren zara?', 'Ni ez, Ane da', 'Ni Ane naiz, hau Ander da',
    'Ane naiz baina hura Ander da', 'Zu Miren zara? Ez, ni Ane naiz.',
    // Dudoso: falta una coma, no se reconoce el nombre o se cita la frase
    'Ni ez Ane da', 'Ni, Ane da', 'Ni eta Ane da', 'Hura naiz Ane', 'Ni laguna da', 'Zu maite naiz', 'Ni Bilbon da', 'Ni Anek da',
    'NI BAINO ALTUAGOA DA', 'Zer da «Ni Ane da»?', 'Ni … da',
  ];
  for (const text of untouched) assert.equal(checkPersonVerb(text), null, text);
});

test('persona y verbo: al reformular vale cambiar el verbo o la persona', () => {
  const [correction] = collectCorrections([], 'Kaixo, zu Ane naiz, eta zu?', String, LESSON_2.checkSentence);
  for (const ok of ['Zu Ane zara', 'Ane zara', 'Ni Ane naiz', 'Ane naiz', 'Kaixo, ni Ane naiz, eta zu?']) {
    assert.equal(evaluateReformulation(correction, ok).outcome, 'correcta', ok);
  }
  for (const no of ['Zu Ane naiz', 'Ni Ane zara', 'Zu Ane da', 'Ni Miren naiz']) {
    assert.equal(evaluateReformulation(correction, no).outcome, 'pista', no);
  }
});

/** Lo que pasa al contestar a «Nola duzu izena?» y a «Nor da hura?». */
const answerName = (text: string) => talk(LESSON_2, [text])[0];
const answerWho = (text: string) => talk(LESSON_2, ['Ni Ane naiz. Eta zu?', text])[1];

test('clase 2: a «Nor da hura?» no vale hablar de otra persona, y se dice por qué', () => {
  const wrong = answerWho('Ander naiz');
  assert.equal(wrong.eu, 'Nor da hura?');
  assert.equal(wrong.isComplete, false);
  assert.equal(
    wrong.noteEs,
    'La frase está bien hecha, pero dice «soy Ander». Te pregunta por la persona que te señala: con «hura» va «da».'
  );
  // No es un error de gramática: ni se ajusta ni va a «Correcciones»
  assert.equal(findLiveAdjustment('Ander naiz', [], LESSON_2.checkSentence), null);
  assert.deepEqual(collectCorrections([], 'Ander naiz', String, LESSON_2.checkSentence), []);

  for (const text of ['Ni Ander naiz', 'Ander zara', 'Zu Ander zara?', 'Ni Ander da', 'Nire izena Ander da', 'Ander dut izena', 'Ni Ane naiz']) {
    const turn = answerWho(text);
    assert.equal(turn.isComplete, false, text);
    assert.match(turn.noteEs!, /con «hura» va «da»/, text);
  }
  assert.match(answerWho('Zu Ander zara').noteEs!, /«tú eres Ander»/);
  assert.match(answerWho('Miren da').noteEs!, /no es Miren: es Ander/);
  for (const text of ['Ez da Ander', 'Hura ez da Ander', 'Nor da Ander?', 'Kaixo, Ander!', 'Agur Ander', 'Ez dakit', 'Nor da hura?']) {
    assert.equal(answerWho(text).isComplete, false, text);
  }
});

test('clase 2: a «Nor da hura?» valen todas las respuestas que contestan', () => {
  const valid = [
    'Ander', 'ander da', 'Ander da', 'Hura Ander da.', 'Bai, Ander da', 'Hura da Ander', 'Ander da hura', 'Hura, Ander da', 'Hura Ander naiz',
    'Haren izena Ander da', 'Hura nire laguna Ander da', 'Ni Ane naiz eta hura Ander da', 'Kaixo! Hura Ander da. Agur!', 'Ez, hura Ander da',
  ];
  for (const text of valid) assert.equal(answerWho(text).isComplete, true, text);
});

test('clase 2: a «Nola duzu izena?» solo vale decir el nombre propio', () => {
  for (const text of ['Ane da', 'Hura Ane da', 'Zu Ane zara', 'Zu Ane naiz', 'Zure izena Ane da']) {
    const turn = answerName(text);
    assert.deepEqual(turn.coveredGoalIds, [], text);
    assert.match(turn.noteEs!, /con «ni» va «naiz»/, text);
  }
  assert.match(answerName('Ane da').noteEs!, /dice «es Ane»/);
  for (const text of ['Ez naiz Ane', 'Ni ez naiz Ane', 'Etorri naiz', 'Ni irakaslea naiz', 'Bilbokoa naiz', 'Pozik']) {
    assert.deepEqual(answerName(text).coveredGoalIds, [], text);
  }
  for (const text of ['Ni Ane da', 'Ez, Ane naiz', 'Kaixo, Ane', 'Ni Lore naiz', 'Ni Argi naiz', 'Lore naiz', 'ane', 'Ane, eta zu?', 'Ane eta zu?']) {
    assert.ok(answerName(text).coveredGoalIds.includes('c2-g1'), text);
  }
  // Contesta mal y pregunta a la vez: se le responde, y se comenta
  const both = answerName('Ane da, eta zu?');
  assert.equal(both.eu, 'Ni Markel naiz. Nola duzu izena?');
  assert.match(both.noteEs!, /dice «es Ane»/);
});

test('clase 1: una expresión que no contesta no da por hecho el objetivo', () => {
  for (const text of ['Kaixo!', 'Zer moduz?', 'Agur!', 'Egun on!']) {
    assert.deepEqual(talk(LESSON_1, ['Kaixo!', text])[1].coveredGoalIds, ['c1-g1'], text);
  }
  for (const text of ['Ondo', 'Kaixo!', 'Eta zu?']) {
    assert.equal(talk(LESSON_1, ['Kaixo!', 'Ondo, eta zu?', text])[2].isComplete, false, text);
  }
});

const answerHowAreYou = (text: string) => talk(LESSON_1, ['Kaixo!', text])[1];

test('clase 1: lo mal escrito se dice, con la forma buena', () => {
  const cases: [string, RegExp][] = [
    ['on egun', /otro orden: «Egun on!»/],
    ['egun hon', /no está bien escrito.*«Egun on!»/],
    ['egunon', /va separado: «Egun on!»/],
    ['Egun', /le falta una palabra: «Egun on!»/],
    ['kaiso', /no está bien escrito.*«Kaixo!»/],
  ];
  for (const [text, note] of cases) {
    const [turn] = talk(LESSON_1, [text]);
    assert.deepEqual(turn.coveredGoalIds, [], text);
    assert.match(turn.noteEs!, note, text);
  }
  assert.match(answerHowAreYou('onda').noteEs!, /«onda» no está bien escrito. Casi: «Ondo»$/);
  // Bien contestado, con una errata al lado
  const partly = answerHowAreYou('Ondo, eta su?');
  assert.ok(partly.coveredGoalIds.includes('c1-g2'));
  assert.match(partly.noteEs!, /«Eta zu\?»/);
});

test('clase 1: lo que está bien pero no contesta se reconoce y se dice qué significa', () => {
  const cases: [string, RegExp][] = [
    ['Ni sol naiz', /está bien hecha, pero no contesta a «Zer moduz\?»: dice «soy Sol»/],
    ['Gaur', /«gaur» significa «hoy», pero no contesta a «Zer moduz\?»/i],
    ['Agur!', /sirve para despedirse/],
    ['Egun on', /es «buenos días»/],
    ['Eskerrik asko', /significa «muchas gracias»/],
    ['Nola duzu izena?', /significa «¿[Cc]ómo te llamas\?»/],
    ['Nik kafea edan dut', /Son palabras en euskera/],
    ['egun bat', /Son palabras en euskera/],
    ['Miren', /es un nombre/],
  ];
  for (const [text, note] of cases) {
    const turn = answerHowAreYou(text);
    assert.deepEqual(turn.coveredGoalIds, ['c1-g1'], text);
    assert.match(turn.noteEs!, note, text);
    assert.match(turn.noteEs!, /Te pregunta qué tal estás/, text);
    assert.doesNotMatch(turn.noteEs!, /[Nn]o reconozco|no está bien escrito/, text);
  }
  assert.match(answerHowAreYou('gaur blabla').noteEs!, /No reconozco «blabla»/);
  // Otras respuestas válidas que la clase no enseña
  for (const text of ['Ongi', 'Oso ondo', 'Gaizki', 'Nekatuta nago']) {
    assert.ok(answerHowAreYou(text).coveredGoalIds.includes('c1-g2'), text);
  }
});

const respondAtGoodbye = (text: string, hour: number, openingEu: string) =>
  LESSON_1.task.respond({ text, coveredGoalIds: ['c1-g1', 'c1-g2'], turnIndex: 2, hour, tutorName: 'Miren', openingEu });

test('clase 1: «Gabon!» y «Gau on!» también despiden desde las cinco de la tarde, pero no de día', () => {
  for (const goodbye of ['Gabon!', 'gabon', 'Gabón', 'Gau on!', 'Agur, gabon!', 'Gabon pasa!']) {
    for (const [hour, openingEu] of [[17, 'Arratsalde on!'], [19, 'Arratsalde on!'], [20, 'Arratsalde on!'], [22, 'Gabon!'], [1, 'Gabon!'], [6, 'Gabon!']] as const) {
      const turn = respondAtGoodbye(goodbye, hour, openingEu);
      assert.equal(turn.isComplete, true, `${goodbye} a las ${hour}`);
      assert.equal(turn.noteEs, undefined, `${goodbye} a las ${hour}`);
    }
  }
  // De día no toca: se dice qué significa y qué decir, sin tratarlo como un error
  for (const [text, hour, openingEu] of [['Gabon!', 10, 'Egun on!'], ['Gau on!', 16, 'Arratsalde on!']] as const) {
    const early = respondAtGoodbye(text, hour, openingEu);
    assert.equal(early.isComplete, false, `${text} a las ${hour}`);
    assert.equal(early.noteKind, 'no-contesta');
    assert.match(early.noteEs ?? '', /es «buenas noches», y a esta hora no toca\. Se está despidiendo: puedes decir «Agur!»/);
  }
  assert.equal(respondAtGoodbye('Agur, gabon!', 10, 'Egun on!').isComplete, true);
  assert.match(respondAtGoodbye('buenas noches', 10, 'Egun on!').noteEs ?? '', /«Gabon!»\. Se está despidiendo/);
});

test('clase 1: «Ondo. Gabon!» contesta y se despide', () => {
  assert.equal(talk(LESSON_1, ['Kaixo!', 'Ondo. Gabon!'], 19)[1].isComplete, true);
  assert.equal(talk(LESSON_1, ['Kaixo!', 'Ondo. Gabon!'], 16)[1].isComplete, false);
  // Pero saludar con «Gabon!» no es despedirse
  assert.equal(talk(LESSON_1, ['Gabon! Ondo, eta zu?'], 22)[0].isComplete, false);
});

test('clase 1: «Egun on!» y «Arratsalde on!» valen al despedirse si son de esa hora', () => {
  for (const [text, hour, openingEu] of [['Egun on!', 10, 'Egun on!'], ['Arratsalde on!', 18, 'Arratsalde on!'], ['Arratsalde on!', 20, 'Arratsalde on!']] as const) {
    const turn = respondAtGoodbye(text, hour, openingEu);
    assert.equal(turn.isComplete, true, `${text} a las ${hour}`);
    assert.match(turn.noteEs ?? '', /sobre todo para saludar/);
  }
  const turn = respondAtGoodbye('Egun on!', 19, 'Arratsalde on!');
  assert.equal(turn.isComplete, false);
  assert.match(turn.noteEs ?? '', /^«Egun on» es «buenos días», y a esta hora no toca\. Se está despidiendo/);
});

/* Clase 3 */

const G1 = ['c3-g1'];
const G2 = ['c3-g1', 'c3-g2'];
const at = (text: string, coveredGoalIds: string[] = []) =>
  LESSON_3.task.respond({ text, coveredGoalIds, turnIndex: 0, hour: 10, tutorName: 'Markel' });

test('clase 3: la conversación completa, y Jon es escritor se acierte o no', () => {
  const turns = talk(LESSON_3, ['Ni ikaslea naiz.', 'Ander medikua da.', 'Jon irakaslea da?']);
  assert.deepEqual(turns.map((t) => t.eu), [
    'Zu ikaslea zara. Eta Ander?',
    'Bai, Ander medikua da. Hura Jon da.',
    'Ez, Jon idazlea da. Agur! Gero arte!',
  ]);
  assert.equal(turns[2].isComplete, true);
  assert.equal(turns[0].noteEs, undefined);
  assert.match(at('Jon idazlea da?', G2).eu, /^Bai, Jon idazlea da/);
  const together = talk(LESSON_3, ['Ni erizaina naiz eta Ander medikua da', 'Zer da Jon?']);
  assert.deepEqual(together[0].coveredGoalIds, G2);
  assert.match(together[1].eu, /^Jon idazlea da/);
});

test('clase 3: ninguna respuesta válida se rechaza, aunque no se haya enseñado', () => {
  const own = [
    'Ikaslea naiz', 'ni irakaslea naiz', 'Ikaslea', 'Irakasle naiz', 'Ni ikasle bat naiz', 'Ni naiz irakaslea', 'Iturgina naiz', 'Ni artista naiz',
    'Ni euskara irakaslea naiz', 'Irakaslea eta idazlea naiz', 'Kaixo! Ni ikaslea naiz', 'Ni Sol naiz, eta ikaslea naiz', 'Ni Sol naiz. Ikaslea naiz.',
    'Ni ere bai', 'Ni ere irakaslea naiz', 'Bankuan lan egiten dut', 'Ez dut lan egiten', 'Erretiratuta nago', 'Langabezian nago',
    'Langabea naiz', 'Euskara ikasten ari naiz', 'Ni kamioilaria naiz', 'Ni ile apaintzailea naiz', 'Ez, ikaslea naiz', 'Ni irakaslea da',
    'Ez naiz irakaslea, ikaslea naiz',
  ];
  for (const text of own) assert.ok(at(text).coveredGoalIds.includes('c3-g1'), text);
  for (const text of ['Medikua', 'Medikua da', 'Hura medikua da', 'Ander sendagilea da', 'Ander mediku da', 'Ander da medikua', 'Bai, Ander medikua da', 'Hura medikua naiz']) {
    assert.deepEqual(at(text, G1).coveredGoalIds, G2, text);
  }
  for (const text of ['Medikua da?', 'Jon medikua al da?', 'Hura ikaslea da?', 'medikua?', 'Eta Jon?', 'Eta hura?', 'Zer da hura?', 'Jon irakasle da?', 'Jonek zertan egiten du lan?', 'Zein da Jonen lanbidea?', 'Jon sukaldaria da']) {
    assert.equal(at(text, G2).isComplete, true, text);
  }
  assert.match(at('Jon medikua da', G2).noteEs!, /afirmando/);
  assert.match(at('Ni kamioilaria naiz').noteEs!, /«kamioilaria» no está entre las profesiones que puedo comprobar/);
});

test('clase 3: sin la -a no es un error: se comenta y no va a «Correcciones»', () => {
  assert.match(at('Irakasle naiz').noteEs!, /también existe.*«irakaslea»/);
  for (const text of ['Irakasle naiz', 'Miren irakasle da', 'Ander medikua naiz', 'Ni ikaslea naiz', 'Hura Jon da']) {
    assert.deepEqual(collectCorrections([], text, String, LESSON_3.checkSentence), [], text);
  }
  const without = evaluateProduction(LESSON_3.production[0], undefined, 'Ni ikasle naiz', false)!;
  assert.equal(without.outcome, 'correcta');
  assert.match(without.next.feedbackEs!, /norte y el este/);
  assert.match(evaluateProduction(LESSON_3.production[0], undefined, 'Ni naiz ikaslea', false)!.next.feedbackEs!, /orden neutro/);
});

test('clase 3: persona y verbo cruzados con una profesión se ajustan con su regla', () => {
  const live = findLiveAdjustment('Ni irakaslea da', [], LESSON_3.checkSentence);
  assert.equal(live?.ruleId, 'verbo-concordancia-persona');
  assert.equal(live?.suggested, 'Ni irakaslea naiz.');
  assert.equal(checkPersonVerb('Zu medikua da?')?.suggested, 'Zu medikua zara?');
  assert.equal(checkPersonVerb('Zu, irakaslea da'), null);
});

test('clase 3: lo que no contesta no cumple el objetivo, y se dice por qué', () => {
  const cases: [string, string[], RegExp][] = [
    ['Ni Sol naiz', [], /dice «soy Sol».*a qué te dedicas/],
    ['Irakaslea da', [], /dice «es profesor o profesora».*con «ni» va «naiz»/],
    ['Zu irakaslea zara?', [], /dice «tú eres profesor/],
    ['Ander medikua da', [], /dice «Ander es médico o médica»/],
    ['Ez naiz irakaslea', [], /lo que no es/],
    ['Ondo', [], /«[Oo]ndo» significa «bien», pero no contesta a «Eta zu\?»/],
    ['Kaixo!', [], /no contesta/],
    ['Pozik nago', [], /no contesta|euskera/i],
    ['Ni blabla naiz', [], /No reconozco «blabla».*castellano/],
    ['xyz', [], /No reconozco «xyz»/],
    ['Ni … naiz.', [], /a qué te dedicas/],
    ['ni irakaslia naiz', [], /En «irakaslia» va una «e», no una «i»\. Se escribe «irakaslea»/],
    ['Ni irakasleak naiz', [], /lleva -ak.*«irakaslea»/],
    ['Soy marinero', [], /no la tengo/],
    ['Jon etxea da?', G2, /«[Ee]txea» significa «la casa»/],
    ['Soy fontanera', [], /«Ni iturgina naiz.»/],
    ['Ni fontanera naiz', [], /«Ni iturgina naiz.»/],
    ['Ander es médico', [], /«médico o médica» es «medikua»\. Te pregunta a qué te dedicas/],
    ['Ni enfermera naiz', G1, /De ti dirías «Ni erizaina naiz\.» Te pregunta a qué se dedica Ander/],
    ['Ander es profesor', G1, /es «irakaslea»\. Pero Ander es médico/],
    ['Soy escritora', G2, /De ti dirías «Ni idazlea naiz\.».*Jon/],
    ['Medikua naiz', G1, /dice «soy médico o médica».*con él va «da»/],
    ['Ander medikua naiz', G1, /con él va «da»/],
    ['Ander medikua zara', G1, /con él va «da»/],
    ['Ander ikaslea da', G1, /dice «estudiante», y Ander es médico/],
    ['Miren medikua da', G1, /«Miren es médico o médica»/],
    ['Ander ez da medikua', G1, /lo que no es/],
    ['Hura Ander da', G1, /dice «es Ander»/],
    ['Ondo', G1, /no contesta a «Eta Ander\?»/],
    ['Ander es médico', G1, /«Ander medikua da.»/],
    ['Zu medikua zara?', G2, /con él va «da»/],
    ['Ander medikua da?', G2, /«Ander es médico o médica».*Jon/],
    ['Nor da Jon?', G2, /pregunta quién es/],
    ['Kaixo, Jon!', G2, /Jon/],
    ['Bai', G2, /Jon/],
    ['Ez dakit', G2, /«Jon medikua da\?»/],
  ];
  for (const [text, covered, note] of cases) {
    const turn = at(text, covered);
    assert.deepEqual(turn.coveredGoalIds, covered, text);
    assert.match(turn.noteEs ?? '', note, text);
  }
  // Lo que está en el curso nunca es «no reconozco»
  for (const text of ['Ni Sol naiz', 'Gaur', 'Eskerrik asko', 'Nola duzu izena?', 'Etorri naiz', 'Ane', 'Altua naiz', 'Ni Bilbokoa naiz']) {
    assert.deepEqual(at(text).coveredGoalIds, [], text);
    assert.doesNotMatch(at(text).noteEs!, /No reconozco/, text);
  }
});

/* Avisos de la conversación */

test('cada respuesta que no vale lleva su clase de aviso, y un comentario suelto no lleva ninguna', () => {
  const kindOf = (lesson: typeof LESSON_1, answers: string[], hour?: number) => talk(lesson, answers, hour).at(-1)!.noteKind;
  const cases: [typeof LESSON_1, string[], string | undefined][] = [
    [LESSON_1, ['Kaixo', 'onda'], 'revisa'],
    [LESSON_1, ['Kaixo', 'gaur'], 'no-contesta'],
    [LESSON_1, ['Kaixo', 'Ni Sol naiz'], 'no-contesta'],
    [LESSON_1, ['buenos días'], 'en-castellano'],
    [LESSON_1, ['blabla'], 'no-reconocido'],
    [LESSON_1, ['Kaixo', 'gaur blabla'], 'no-reconocido'],
    [LESSON_1, ['Kaixo', 'Ondo'], undefined],
    [LESSON_2, ['Ni Ane naiz, eta zu?', 'Ander naiz'], 'no-contesta'],
    [LESSON_2, ['Ni Ane naiz, eta zu?', 'Miren da'], 'no-contesta'],
    [LESSON_2, ['Kaixo!'], 'no-contesta'],
    [LESSON_2, ['hola'], 'en-castellano'],
    [LESSON_2, ['blabla blabla blabla'], 'no-reconocido'],
    [LESSON_2, ['Ni naiz Ane'], undefined],
    [LESSON_2, ['ez dakit'], undefined],
  ];
  for (const [lesson, answers, expected] of cases) assert.equal(kindOf(lesson, answers), expected, answers.join(' / '));
});

test('la clase de aviso se guarda con la conversación, y una desconocida se descarta', () => {
  const message = { id: 'm', sender: 'tutor', text: 'Kaixo!', noteEs: 'x', timestamp: '' };
  const today = new Date(2026, 11, 26);
  const load = (noteKind: unknown) =>
    normalizeClassSession({ ...createClassSession(today, 'c1'), taskMessages: [{ ...message, noteKind }] })?.taskMessages[0].noteKind;
  assert.equal(load('no-contesta'), 'no-contesta');
  assert.equal(load('otra'), undefined);
});

test('se señala la palabra que cambia, no el punto ni las mayúsculas', () => {
  const changed = (text: string, other: string) => markChangedWords(text, other).filter((w) => w.isChanged).map((w) => w.word);
  assert.deepEqual(changed('Ni Ane naiz.', 'ni Ane da'), ['naiz.']);
  assert.deepEqual(changed('Ni Ane da', 'Ni Ane naiz.'), ['da']);
  assert.deepEqual(changed('Anek ura edan du.', 'Ane ura edan du'), ['Anek']);
  assert.deepEqual(changed('¿Zu Miren zara?', 'Zu Miren zara?'), ['¿Zu']);
  assert.deepEqual(changed('Ander da', 'Hura Ander da.'), []);
});

test('clase 3: cada respuesta que no vale lleva su clase de aviso', () => {
  const cases: [string, string[], string | undefined][] = [
    ['Ni irakaslia naiz', [], 'revisa'],
    ['Ni Sol naiz', [], 'no-contesta'],
    ['Ander ikaslea da', G1, 'no-contesta'],
    ['Nor da Jon?', G2, 'no-contesta'],
    ['Soy médica', [], 'en-castellano'],
    ['Ni blabla naiz', [], 'no-reconocido'],
    ['xyz', G1, 'no-reconocido'],
    ['Irakasle naiz', [], undefined],
    ['Ez dakit', [], undefined],
  ];
  for (const [text, covered, kind] of cases) assert.equal(at(text, covered).noteKind, kind, text);
});

/* Clase 4 */

const H1 = ['c4-g1'];
const H2 = ['c4-g1', 'c4-g2'];
const at4 = (text: string, coveredGoalIds: string[] = []) =>
  LESSON_4.task.respond({ text, coveredGoalIds, turnIndex: 0, hour: 10, tutorName: 'Markel' });

test('clase 4: la conversación completa', () => {
  const turns = talk(LESSON_4, ['Zortzi ikasle.', 'Irakasle bat.', 'Zenbat mediku?']);
  assert.deepEqual(turns.map((t) => t.eu), [
    'Bai, zortzi ikasle. Eta zenbat irakasle?',
    'Bai, irakasle bat. Ander medikua da.',
    'Bi mediku. Agur! Gero arte!',
  ]);
  assert.equal(turns[2].isComplete, true);
  assert.ok(turns.every((t) => t.noteKind === undefined));
  const together = talk(LESSON_4, ['Zortzi ikasle eta irakasle bat', 'Zenbat idazle?']);
  assert.deepEqual(together[0].coveredGoalIds, H2);
  assert.match(together[0].eu, /^Bai, zortzi ikasle eta irakasle bat\. Ander/);
  assert.match(together[1].eu, /^Idazle bat: Jon\./);
  for (const text of ['Zortzi ikasle. Eta zenbat mediku?', 'Zortzi ikasle, eta zenbat mediku?']) {
    const turn = at4(text);
    assert.deepEqual(turn.coveredGoalIds, ['c4-g1', 'c4-g3'], text);
    assert.equal(turn.eu, 'Bai, zortzi ikasle. Bi mediku. Eta zenbat irakasle?');
  }
});

test('clase 4: ninguna respuesta válida se rechaza, aunque no se haya enseñado', () => {
  for (const text of [
    'Zortzi', 'Zortzi dira', 'Zortzi ikasle daude', 'Ikasleak zortzi dira', 'Zortzi lagun', 'Zortzi pertsona', 'Bai, zortzi ikasle', 'Kaixo! Zortzi ikasle.',
    'Zortzi ikasle ditugu', 'Hemen zortzi ikasle daude', 'Guztira zortzi', 'Zortzi guztira', 'Ez zazpi, zortzi', 'ZORTZI IKASLE!',
    'Bat, bi, hiru, lau, bost, sei, zazpi, zortzi', 'Bat bi hiru lau bost sei zazpi zortzi', 'Zazpi ikasle, zortzi ikasle',
  ]) assert.deepEqual(at4(text).coveredGoalIds, H1, text);
  for (const text of [
    'Bat', 'Bat da', 'Irakasle bat dago', 'Irakasle bat: Miren', 'Irakasle bakar bat', 'Irakasle bat bakarrik', 'Bakarra', 'Irakaslea bat da', 'Bat irakaslea da', 'Irakasle bat eta bi mediku',
  ]) assert.deepEqual(at4(text, H1).coveredGoalIds, H2, text);
  for (const text of [
    'Zenbat mediku', 'Zenbat mediku dira?', 'Zenbat mediku daude?', 'Zenbat mediku dago?', 'Medikuak zenbat dira?', 'Zenbat dira medikuak?', 'Eta zenbat mediku?',
    'Zenbat sendagile?', 'Eta medikuak?', 'Bi mediku?', 'Mediku bi?', 'Mediku bat?', 'Zenbat sukaldari?', '¿Zenbat mediku?',
  ]) assert.equal(at4(text, H2).isComplete, true, text);
  assert.match(at4('Mediku bat?', H2).eu, /^Ez, bi mediku/);
  assert.match(at4('Zenbat mediku', H2).noteEs!, /añade «\?»/);
});

test('clase 4: lo que no vale no cumple el objetivo, se dice por qué y lleva su clase de aviso', () => {
  const cases: [string, string[], RegExp, string | undefined][] = [
    ['Zazpi ikasle', [], /«siete estudiantes».*Son ocho/, 'no-contesta'],
    ['Zazpi ikasle eta Ane', [], /Siete y Ane: eso es/, 'no-contesta'],
    ['Zortzi irakasle', [], /«ocho profesores»/, 'no-contesta'],
    ['Zortzi ikaslea', [], /sin la -a: «Zortzi ikasle\.»/, 'revisa'],
    ['Zortzi ikasleak', [], /«los ocho estudiantes»/, 'no-contesta'],
    ['Ikasle zortzi', [], /va delante del nombre/, 'revisa'],
    ['Zortzi ikasle bat', [], /aquí sobra/, 'revisa'],
    ['zortsi ikasle', [], /En «zortsi» va una «z», no una «s»\. Se escribe «zortzi»/, 'revisa'],
    ['Zortzi ikazle', [], /En «ikazle» va una «s», no una «z»\. Se escribe «ikasle»/, 'revisa'],
    ['Zortzi blabla', [], /No reconozco «blabla»/, 'no-reconocido'],
    ['Zortziak', [], /«los ocho».*«las ocho»/, 'no-contesta'],
    ['8', [], /con letras: 8 es «zortzi»/, 'revisa'],
    ['Zortzi ikasle?', [], /sin «\?»/, 'no-contesta'],
    ['Ez dira zortzi', [], /cuántos no son/, 'no-contesta'],
    ['Ez dago ikaslerik', [], /no hay ninguno/, 'no-contesta'],
    ['Ikasle', [], /Falta decir cuántos/, 'no-contesta'],
    ['ocho estudiantes', [], /«Zortzi ikasle\.»/, 'en-castellano'],
    ['siete estudiantes', [], /«Zazpi ikasle\.».*Son ocho/, 'en-castellano'],
    ['Zenbat ikasle?', [], /te toca contestar/, 'no-contesta'],
    ['Ni Sol naiz', [], /Te pregunta cuántos/, 'no-contesta'],
    ['blabla', [], /No reconozco «blabla»/, 'no-reconocido'],
    ['Ez dakit', [], /Son ocho/, undefined],
    ['Irakaslea', H1, /Falta decir cuántos/, 'no-contesta'],
    ['Irakaslea bat', H1, /sin la -a: «Irakasle bat\.»/, 'revisa'],
    ['Bat irakaslea', H1, /«Bat» va detrás/, 'revisa'],
    ['Irakasle bad', H1, /En «bad» va una «t», no una «d»\. Se escribe «bat»/, 'revisa'],
    ['1 irakasle', H1, /«bat», y va detrás/, 'revisa'],
    ['Ikasle bat', H1, /un o una estudiante/, 'no-contesta'],
    ['Miren irakaslea da', H1, /cuántos profesores/, 'no-contesta'],
    ['una profesora', H1, /«Irakasle bat\.»/, 'en-castellano'],
    ['Zenbat?', H2, /Falta decir qué cuentas/, 'no-contesta'],
    ['Zenbat medikua?', H2, /sin la -a/, 'revisa'],
    ['Zenbat medikuak dira?', H2, /sin -ak/, 'revisa'],
    ['Mediku zenbat?', H2, /«Zenbat» va delante/, 'revisa'],
    ['senbat mediku?', H2, /Se escribe «zenbat»/, 'revisa'],
    ['Zenbat mediko?', H2, /Se escribe «mediku»/, 'revisa'],
    ['Zenbat blabla?', H2, /No reconozco «blabla»/, 'no-reconocido'],
    ['Zenbat ikasle?', H2, /eso ya lo sabemos/, 'no-contesta'],
    ['Zenbat lagun?', H2, /no hemos hablado/, 'no-contesta'],
    ['cuantos medicos hay', H2, /«Zenbat mediku\?»/, 'en-castellano'],
    ['Zenbat medico?', H2, /«Zenbat mediku\?»/, 'en-castellano'],
    ['Bi mediku', H2, /dice cuántos hay/, 'no-contesta'],
    ['Ba al dago medikurik?', H2, /no cuántos/, 'no-contesta'],
    ['Nor da Ander?', H2, /preguntas tú/, 'no-contesta'],
  ];
  for (const [text, covered, note, kind] of cases) {
    const turn = at4(text, covered);
    assert.deepEqual(turn.coveredGoalIds, covered, text);
    assert.match(turn.noteEs ?? '', note, text);
    assert.equal(turn.noteKind, kind, text);
  }
});

test('clase 4: «bat» delante se ajusta con su regla, y lo correcto o dudoso no se toca', () => {
  const live = findLiveAdjustment('Bat irakasle', [], LESSON_4.checkSentence);
  assert.equal(live?.ruleId, 'num-bat-detras');
  assert.equal(live?.suggested, 'Irakasle bat.');
  assert.deepEqual(at4('Bat irakasle', H1).coveredGoalIds, H2);
  assert.equal(findLiveAdjustment('Kaixo, bat etxe', [], LESSON_4.checkSentence)?.suggested, 'Etxe bat.');
  for (const text of [
    'Irakasle bat', 'Bat irakaslea da', 'Bat, irakasle', 'Beste bat ikasle da', 'Hamaika ikasle', 'Etxe bi', 'Mediku bi', 'Bi etxe', 'Ikasle zortzi', 'Zortzi ikaslea',
    'Bat, bi, hiru', 'Hogeita bat ikasle', '«Bat etxe»', 'Bakar bat ikasle da', 'Hamar bat ikasle',
  ]) assert.deepEqual(collectCorrections([], text, String, LESSON_4.checkSentence), [], text);
  assert.equal(evaluateProduction(LESSON_4.production[1], undefined, 'Irakasle bat', false)?.outcome, 'correcta');
});

/* Clase 5 */

const N1 = ['c5-g1'];
const N2 = ['c5-g1', 'c5-g2'];
const at5 = (text: string, coveredGoalIds: string[] = []) =>
  LESSON_5.task.respond({ text, coveredGoalIds, turnIndex: 0, hour: 10, tutorName: 'Markel' });

test('clase 5: la conversación completa', () => {
  const turns = talk(LESSON_5, ['Ez naiz irakaslea.', 'Ni ere bai.', 'Ni ere ez.']);
  assert.deepEqual(turns.map((t) => t.eu), [
    'Ondo, ez zara irakaslea. Ane ikaslea da. Eta zu?',
    'Ondo, zu ere bai! Ni ez naiz medikua. Eta zu?',
    'Zu ere ez! Agur! Gero arte!',
  ]);
  assert.ok(turns.every((t) => t.noteEs === undefined && t.noteKind === undefined));
  assert.equal(turns[2].isComplete, true);
  assert.match(at5('Ez naiz irakaslea. Eta zu?').eu, /Ni irakaslea naiz\./);
});

test('clase 5: ninguna respuesta válida se rechaza, aunque no sea la de la clase', () => {
  for (const text of [
    'Ez', 'Ni ez', 'Ez naiz', 'Ez, ez naiz irakaslea', 'Ni ez naiz irakaslea', 'Ez naiz irakasle', 'Irakaslea ez naiz', 'Ez, ikaslea naiz',
    'Ez naiz irakaslea, ikaslea naiz', 'Ez naiz maisua', 'Ez, medikua naiz', 'EZ NAIZ IRAKASLEA!',
  ]) assert.deepEqual(at5(text).coveredGoalIds, N1, text);
  for (const text of [
    'Bai, ni ere bai', 'Ni ere', 'Bai, ni ere', 'Baita ni ere', 'Ni ere ikaslea naiz', 'Ikaslea naiz', 'Bai, ikaslea naiz', 'Neu ere bai', 'Ikaslea naiz ni ere', 'Kaixo, ni ere bai',
  ]) assert.deepEqual(at5(text, N1).coveredGoalIds, N2, text);
  for (const text of ['Ez, ni ere ez', 'Ezta ni ere', 'Ni ere ez naiz medikua', 'Ni ez naiz medikua', 'Ez naiz sendagilea', 'Ni ere ez, ikaslea naiz'])
    assert.equal(at5(text, N2).isComplete, true, text);
});

test('clase 5: lo que no vale no cumple el objetivo, se dice por qué y lleva su clase de aviso', () => {
  const cases: [string, string[], RegExp, string | undefined][] = [
    ['Ikaslea naiz', [], /falta el «no»/, 'no-contesta'],
    ['Bai', [], /di que no/, 'no-contesta'],
    ['Irakaslea naiz', [], /sí lo eres/, 'no-contesta'],
    // La coma cambia el sentido; sin ella no se sabe cuál de los dos es
    ['Ez, irakaslea naiz', [], /Con la coma dices «no, soy/, 'no-contesta'],
    ['Ez irakaslea naiz', [], /dos cosas/, 'revisa'],
    ['Irakaslea naiz ez', [], /delante del verbo, no detrás/, 'revisa'],
    ['Ni ez irakaslea', [], /Falta el verbo/, 'revisa'],
    ['Ez nago irakaslea', [], /ese verbo no es «ser»/, 'revisa'],
    ['Ez naiz medikua', [], /otra profesión: «médico/, 'no-contesta'],
    ['Ez da irakaslea', [], /te pregunta por ti/, 'no-contesta'],
    ['Ni ere ez', [], /aún no hay con quién coincidir/, 'no-contesta'],
    ['Zortzi ikasle', [], /te pregunta por ti/, 'no-contesta'],
    ['Gabon', [], /buenas noches/, 'no-contesta'],
    ['no soy profesora', [], /«Ez naiz irakaslea\.»/, 'en-castellano'],
    ['blabla', [], /No reconozco «blabla»/, 'no-reconocido'],
    ['Ez dakit', [], /hoy no lo eres/, undefined],
    ['Ez naiz irakaslea?', [], /sin «\?»/, 'no-contesta'],
    ['Ni ere ez', N1, /«yo tampoco»/, 'no-contesta'],
    ['Bai', N1, /falta decir «yo también»/, 'no-contesta'],
    ['Ni bai', N1, /«yo sí»/, 'no-contesta'],
    ['Ni bai ere', N1, /Cambia el orden/, 'revisa'],
    ['Nik ere bai', N1, /sin la -k/, 'revisa'],
    ['Zu ere bai', N1, /«tú también»/, 'no-contesta'],
    ['Ni ere irakaslea naiz', N1, /otra profesión/, 'no-contesta'],
    ['Ni ikaslea ere naiz', N1, /amplía la profesión/, 'revisa'],
    ['Ni ere ikaslea da', N1, /el verbo es «naiz»/, 'revisa'],
    ['ni ere bay', N1, /una «i», no una «y»/, 'revisa'],
    ['Zortzi ikasle', N1, /te pregunta por ti/, 'no-contesta'],
    ['yo también', N1, /«Ni ere bai\.»/, 'en-castellano'],
    ['Ni ere bai', N2, /«yo también»/, 'no-contesta'],
    ['Ni ere', N2, /Falta el «no»/, 'revisa'],
    ['Ez, ni ere', N2, /Falta el «no»/, 'revisa'],
    ['Ni ez', N2, /«yo no»/, 'no-contesta'],
    ['Ere ez', N2, /Falta decir quién/, 'revisa'],
    ['Ni ikaslea naiz', N2, /no dice si eres médico/, 'no-contesta'],
    ['yo tampoco', N2, /«Ni ere ez\.»/, 'en-castellano'],
  ];
  for (const [text, covered, note, kind] of cases) {
    const turn = at5(text, covered);
    assert.deepEqual(turn.coveredGoalIds, covered, text);
    assert.match(turn.noteEs ?? '', note, text);
    assert.equal(turn.noteKind, kind, text);
  }
});

test('clase 5: una errata se entiende y se dice qué letra falla', () => {
  const cases: [string, string[], RegExp][] = [
    ['es naiz irakaslea', [], /En «es» va una «z»/],
    ['Es, es naiz irakaslea', [], /En «es» va una «z»/],
    ['ez nais irakaslea', [], /Se escribe «naiz»/],
    ['eznaiz irakaslea', [], /se escribe separado: «ez naiz»/],
    ['Ez naiz irakazlea', [], /Se escribe «irakaslea»/],
    ['niere bai', N1, /dos palabras: «ni ere»/],
    ['ni here bai', N1, /sobra una «h»/],
    ['ni ere es', N2, /Se escribe «ez»/],
  ];
  for (const [text, covered, note] of cases) {
    const turn = at5(text, covered);
    assert.equal(turn.coveredGoalIds.length, covered.length + 1, text);
    assert.match(turn.noteEs!, note, text);
    assert.equal(turn.noteKind, 'revisa', text);
  }
});

test('clase 5: «ere» delante y «ez» lejos del verbo se ajustan con su regla; lo dudoso no se toca', () => {
  const live = (text: string) => findLiveAdjustment(text, [], LESSON_5.checkSentence);
  const cases: [string, string, string][] = [
    ['Ere ni bai', 'orac-ere-detras', 'Ni ere bai.'],
    ['Ere bai ni', 'orac-ere-detras', 'Ni ere bai.'],
    ['Bai, ere ni', 'orac-ere-detras', 'Ni ere.'],
    ['Ere Ane ez da medikua', 'orac-ere-detras', 'Ane ere ez da medikua.'],
    ['Ni ez irakaslea naiz', 'orac-negacion', 'Ni ez naiz irakaslea.'],
    ['Ane ez medikua da', 'orac-negacion', 'Ane ez da medikua.'],
    ['Ni ere ez medikua naiz', 'orac-negacion', 'Ni ere ez naiz medikua.'],
    ['Ni ez da irakaslea', 'verbo-concordancia-persona', 'Ni ez naiz irakaslea.'],
  ];
  for (const [text, ruleId, suggested] of cases) {
    assert.equal(live(text)?.ruleId, ruleId, text);
    assert.equal(live(text)?.suggested, suggested, text);
  }
  for (const text of [
    'Ni ere bai', 'Ni ere ez', 'Ni ere', 'Baita ni ere', 'Baita ere ni', 'Bai ere ni', 'Eta ere ni', 'Ezta Ane ere', 'Ez ni ere', 'Ere bai', 'Ez irakaslea naiz',
    'Ez, irakaslea naiz', 'Ni irakaslea ez naiz', 'Ni ez naiz irakaslea', 'Ni ez, irakaslea naiz', 'Ni ikaslea ere naiz', '«Ere ni bai»', 'Ni ez irakaslea',
  ]) assert.deepEqual(collectCorrections([], text, String, LESSON_5.checkSentence), [], text);
});

test('clase 5: al reformular vale también la frase sin «ni»', () => {
  const [correction] = collectCorrections([], 'Ni ez irakaslea naiz', String, LESSON_5.checkSentence);
  assert.equal(evaluateReformulation(correction, 'Ni ez irakaslea naiz').outcome, 'pista');
  assert.equal(evaluateReformulation(correction, 'Ez naiz irakaslea').outcome, 'correcta');
});

/* Clase 6 */

const IDS6 = LESSON_6.task.goals.map((g) => g.id);
/** Contesta al paso `step`, con los anteriores hechos. */
const at6 = (text: string, step: number, hour = 10) =>
  LESSON_6.task.respond({ text, coveredGoalIds: IDS6.slice(0, step - 1), turnIndex: 0, hour, openingEu: LESSON_6.task.opening(hour).eu, tutorName: 'Markel' });
const gained = (text: string, step: number, hour?: number) => at6(text, step, hour).coveredGoalIds.length - (step - 1);

test('clase 6: la conversación completa, de principio a fin', () => {
  assert.equal(LESSON_6.task.opening(10).eu, 'Egun on! Zer moduz?');
  const turns = talk(LESSON_6, ['Ondo, eta zu?', 'Ni Ane naiz.', 'Bilbokoa naiz. Eta zu?', 'Ni ikaslea naiz.', 'Barkatu, ez dut ulertzen.', 'Bai, eskerrik asko!', 'Agur!']);
  assert.deepEqual(turns.map((t) => t.eu), [
    'Ni ere ondo. Ni Markel naiz. Nola duzu izena?',
    'Kaixo, Ane! Nongoa zara?',
    'Zu Bilbokoa zara. Ni Donostiakoa naiz. Ni irakaslea naiz. Eta zu?',
    'Zu ikaslea zara. Zerbait hartuko dugu?',
    'Barkatu! Poliki: kafe bat nahi duzu?',
    'Ez horregatik! Bi kafe, mesedez! Agur!',
    'Gero arte!',
  ]);
  assert.ok(turns.every((t) => t.noteKind === undefined));
  assert.equal(turns[4].speakSlowly, true);
  assert.equal(turns[6].isComplete, true);
  const no = talk(LESSON_6, ['Ondo', 'Ane naiz', 'Donostiakoa naiz, eta zu?', 'Ni ere bai', 'Poliki, mesedez', 'Ez, eskerrik asko', 'Gero arte!']);
  assert.match(no[2].eu, /^Ni ere bai! Ni irakaslea/);
  assert.match(no[3].eu, /^Zu ere bai!/);
  assert.equal(no[5].eu, 'Ez horregatik! Ondo. Agur!');
  assert.equal(no[6].isComplete, true);
});

test('clase 6: lo que ya se ha dicho no se vuelve a preguntar, y «Ez dut ulertzen» vale en cualquier momento', () => {
  const turns = talk(LESSON_6, ['Ez dut ulertzen', 'Ondo. Ni Ane naiz, Bilbokoa naiz eta medikua naiz', 'Kafe bat, mesedez', 'Agur']);
  assert.equal(turns[0].eu, 'Zer moduz?');
  assert.equal(turns[0].speakSlowly, true);
  assert.match(turns[0].noteEs!, /«¿Qué tal\?»/);
  assert.match(turns[1].eu, /Kafe bat nahi duzu\?$/);
  assert.equal(turns[3].isComplete, true);
});

test('clase 6: ninguna respuesta válida se rechaza, aunque no se haya enseñado', () => {
  const valid: [number, string[]][] = [
    [1, ['Ondo', 'Egun on! Ondo, eta zu?', 'Oso ondo', 'Primeran', 'Gaizki', 'Nekatuta nago']],
    [2, ['Ni Ane naiz', 'Ane naiz', 'Sol', 'Ane dut izena', 'Nire izena Ane da', 'Ni Irune naiz']],
    [3, ['Bilbokoa naiz', 'Ni Bilbokoa naiz', 'Bilbokoa', 'Bilboko naiz', 'Bilbotarra naiz', 'Donostiarra naiz', 'Madrilgoa naiz', 'Madrilekoa naiz', 'Irungoa naiz', 'Irunekoa naiz', 'Iruñekoa naiz', 'Buenos Aireskoa naiz', 'Teruelgoa naiz', 'Hemengoa naiz', 'Ni naiz Bilbokoa']],
    [4, ['Ikaslea naiz', 'Ni irakaslea naiz', 'Ni ere bai', 'Ni ere irakaslea naiz', 'Ez naiz irakaslea', 'Ni ez', 'Erretiratuta nago']],
    [5, ['Ez dut ulertzen', 'Nik ez dut ulertzen', 'Ez dizut ulertu', 'Barka, ez dut ulertzen', 'Errepikatu, mesedez', 'Zer?', 'Bai', 'Ez, eskerrik asko', 'Bai, kafe bat']],
    [6, ['Bai', 'Ez', 'Bai, mesedez', 'Kafe bat', 'Kafea, mesedez', 'Nahi dut', 'Ez dut nahi', 'Nik ez dut nahi', 'Ez, mila esker', 'Ura, mesedez', 'Kafesne bat, mesedez']],
    [7, ['Agur', 'Gero arte', 'Bihar arte', 'Eskerrik asko, agur']],
  ];
  for (const [step, texts] of valid) for (const text of texts) {
    assert.ok(gained(text, step) >= 1, `paso ${step}: ${text}`);
    assert.equal(at6(text, step).noteKind, undefined, `paso ${step}: ${text}`);
  }
  assert.equal(gained('Gabon!', 7, 21), 1);
});

test('clase 6: lo que no vale no cumple el objetivo, se dice por qué y lleva su clase de aviso', () => {
  const cases: [number, string, RegExp, string | undefined][] = [
    [1, 'Kaixo', /Falta contestar qué tal/, undefined],
    [1, 'Ni Ane naiz', /«soy Ane»/, 'no-contesta'],
    [1, 'Gabon', /buenas noches/, 'no-contesta'],
    [2, 'Bilbokoa naiz', /de dónde eres/, 'no-contesta'],
    [2, 'Ikaslea naiz', /a qué te dedicas/, 'no-contesta'],
    [2, 'me llamo Ane', /«Ni Ane naiz\.»/, 'en-castellano'],
    [2, 'Mesedez', /por favor/, 'no-contesta'],
    [3, 'Ni Ane naiz', /«soy Ane»/, 'no-contesta'],
    [3, 'Bilbo', /solo el nombre/, 'revisa'],
    [3, 'Bilbotik', /«desde»/, 'revisa'],
    [3, 'Bilbon bizi naiz', /«en Bilbao»/, 'no-contesta'],
    [3, 'Ez naiz Bilbokoa', /de dónde no eres/, 'no-contesta'],
    [3, 'Zu Bilbokoa zara', /de dónde soy yo/, 'no-contesta'],
    [3, 'Nongoa naiz', /sirve para preguntar/, 'no-contesta'],
    [3, 'Bilbokoa naiz?', /sin «\?»/, 'no-contesta'],
    [3, 'soy de Bilbao', /«Bilbokoa naiz\.»/, 'en-castellano'],
    [3, 'soy de Cuenca', /no lo tengo en la lista/, 'en-castellano'],
    [3, 'blabla', /No reconozco/, 'no-reconocido'],
    [4, 'Ni ere ez', /«yo tampoco»/, 'no-contesta'],
    [4, 'Bilbokoa naiz', /de dónde eres/, 'no-contesta'],
    [5, 'Barkatu', /falta decir qué pasa/, 'no-contesta'],
    [5, 'Ez ulertzen dut', /pegado al verbo/, 'revisa'],
    [5, 'Ez ulertzen', /Falta «dut»/, 'revisa'],
    [5, 'Ulertzen dut', /sí lo entiendes/, 'no-contesta'],
    [5, 'Ez naiz ulertzen', /«naiz» es «soy»/, 'revisa'],
    [5, 'Ez dakit', /«no lo sé»/, 'no-contesta'],
    [5, 'no entiendo', /«Ez dut ulertzen\.»/, 'en-castellano'],
    [5, 'Agur', /«adiós»/, 'no-contesta'],
    [6, 'Eskerrik asko', /no se sabe si es que sí o que no/, 'no-contesta'],
    [6, 'Bai, ez dut nahi', /sí y que no/, 'no-contesta'],
    [6, 'Ez nahi dut', /pegado al verbo/, 'revisa'],
    [6, 'Kafe bat nahi duzu?', /es la pregunta/, 'no-contesta'],
    [6, 'no, gracias', /«Ez, eskerrik asko\.»/, 'en-castellano'],
    [6, 'Ni Ane naiz', /«soy Ane»/, 'no-contesta'],
    [6, 'Ez dut ulertzen', /«¿Quieres un café\?»/, undefined],
    [7, 'Kaixo', /es un saludo/, 'no-contesta'],
  ];
  for (const [step, text, note, kind] of cases) {
    const turn = at6(text, step);
    assert.equal(turn.coveredGoalIds.length, step - 1, text);
    assert.match(turn.noteEs ?? '', note, text);
    assert.equal(turn.noteKind, kind, text);
  }
});

test('clase 6: una errata se entiende y se dice qué letra falla', () => {
  const cases: [number, string, RegExp][] = [
    [2, 'Ni Sol nais', /Se escribe «naiz»/],
    [3, 'Bilvokoa naiz', /una «b», no una «v»/],
    [3, 'Bilbokua naiz', /se escribe «Bilbokoa»/],
    [5, 'es dut ulertzen', /Se escribe «ez»/],
    [5, 'Ezdut ulertzen', /dos palabras: «ez dut»/],
    [5, 'Ez dut ulertsen', /Se escribe «ulertzen»/],
    [6, 'Cafe bat, mesedes', /«kafe».*«mesedez»/],
    [6, 'Bai, eskerrikasko', /«eskerrik asko»/],
  ];
  for (const [step, text, note] of cases) {
    const turn = at6(text, step);
    assert.equal(turn.coveredGoalIds.length, step, text);
    assert.match(turn.noteEs!, note, text);
    assert.equal(turn.noteKind, 'revisa', text);
  }
  assert.match(at6('Ni Sol nais', 2).eu, /^Kaixo, Sol!/);
});

test('clase 6: si se le devuelve la pregunta, contesta y vuelve a preguntar', () => {
  assert.equal(at6('Eta zu?', 1).eu, 'Ni ondo. Eta zu?');
  assert.equal(at6('Nola duzu izena?', 2).eu, 'Ni Markel naiz. Eta zu?');
  assert.equal(at6('Nongoa zara?', 3).eu, 'Ni Donostiakoa naiz. Eta zu?');
});

test('la hoja de teoría solo usa reglas con respaldo y lo que ha salido en la clase', () => {
  const words = (text: string) => text.toLowerCase().match(/[\p{L}]+/gu) ?? [];
  for (const lesson of CLASS_LESSONS) {
    const { theory, ...rest } = lesson;
    // Las funciones no pasan a JSON: aquí solo quedan los textos que ve quien estudia.
    const seen = new Set(words(JSON.stringify(rest)));
    assert.ok(theory.length > 0, `la clase ${lesson.number} no tiene hoja de teoría`);
    assert.equal(new Set(theory.map((g) => g.area)).size, theory.length);
    const titles = theory.flatMap((g) => g.points.map((p) => p.titleEs));
    assert.equal(new Set(titles).size, titles.length);
    for (const point of theory.flatMap((g) => g.points)) {
      const rule = regla(point.ruleId);
      assert.ok(rule, `no existe la regla ${point.ruleId}`);
      assert.notEqual(respaldo(rule), 'sin-verificar', point.ruleId);
      assert.ok(point.textEs.length <= 160, `«${point.titleEs}» es demasiado largo`);
      const quoted = [...`${point.titleEs} ${point.textEs}`.matchAll(/«([^»]+)»/g)].map((m) => m[1]).join(' ');
      for (const word of [...words(point.example.eu), ...words(quoted)]) {
        assert.ok(seen.has(word), `clase ${lesson.number}: «${word}» no sale en la clase`);
      }
    }
  }
});

test('cada clase abre su propia hoja de teoría', () => {
  for (const lesson of CLASS_LESSONS) assert.equal(lessonOfTheorySheet(theorySheetId(lesson.id)), lesson);
  assert.equal(lessonOfTheorySheet('sheet-glosario-personal'), null);
  assert.equal(lessonOfTheorySheet(null), null);
});
