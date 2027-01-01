import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HomeworkTask,
  INITIAL_HOMEWORK_LIST,
  archiveHomework,
  assignDueDates,
  describeStatus,
  getFields,
  homeworkForClassStart,
  markTold,
  moveDueDate,
  normalizeHomeworkTasks,
  resumeHomework,
  saveAnswer,
  sortHomework,
  splitLooseText,
  submitHomework,
  visibleHomework,
} from './homework';
import { Verdict, reviewHomework } from './homeworkReview';
import { puedeMarcarError, regla } from './gramatikaRepository';

const today = new Date(2026, 11, 26, 18);
const find = (tasks: HomeworkTask[], id: string) => tasks.find((t) => t.id === id)!;

/** Entrega con estas respuestas, en orden de apartado. */
function deliver(id: string, answers: string[], on = today): HomeworkTask {
  let tasks = INITIAL_HOMEWORK_LIST;
  getFields(find(tasks, id)).forEach((field, i) => (tasks = saveAnswer(tasks, id, field.id, answers[i] ?? '')));
  return find(submitHomework(tasks, id, on), id);
}
const verdicts = (task: HomeworkTask): Verdict[] => reviewHomework(task).fields.map((f) => f.verdict);

/* El ciclo de una tarea */

test('al terminar la clase, sus deberes aparecen con fecha; hacerlos a medias no los entrega', () => {
  let tasks = assignDueDates(INITIAL_HOMEWORK_LIST, ['c1'], today);
  assert.deepEqual(visibleHomework(tasks, ['c1']).map((t) => t.id), ['c1-deber']);
  assert.equal(find(tasks, 'c1-deber').dueOn, '2027-01-02');
  assert.equal(find(tasks, 'c2-deber').dueOn, undefined);
  assert.equal(assignDueDates(tasks, ['c1'], new Date(2026, 11, 30)), tasks);

  assert.equal(find(submitHomework(tasks, 'c1-deber', today), 'c1-deber').status, 'pendiente');
  tasks = saveAnswer(tasks, 'c1-deber', 'a', 'Egun on!');
  const restored = normalizeHomeworkTasks(JSON.parse(JSON.stringify(tasks)), INITIAL_HOMEWORK_LIST);
  assert.deepEqual(JSON.parse(JSON.stringify(restored)), JSON.parse(JSON.stringify(tasks)));
  assert.equal(find(restored, 'c1-deber').status, 'pendiente');

  tasks = submitHomework(tasks, 'c1-deber', today);
  assert.equal(find(tasks, 'c1-deber').status, 'entregada');
  // Lo entregado ya no se cambia
  assert.equal(find(saveAnswer(tasks, 'c1-deber', 'a', 'Agur!'), 'c1-deber').answers.a, 'Egun on!');
});

test('entregar después de la fecha no cambia nada, y los estados no culpan', () => {
  const late = new Date(2027, 0, 20);
  let tasks = assignDueDates(INITIAL_HOMEWORK_LIST, ['c1'], today);
  const status = (on: Date) => describeStatus(find(tasks, 'c1-deber'), on);
  assert.equal(status(today), 'Para el 2 ene');
  assert.equal(status(new Date(2027, 0, 2)), 'Se entrega hoy');
  assert.equal(status(late), 'Pendiente · era del 2 ene');
  tasks = moveDueDate(tasks, ['c1-deber'], late);
  assert.equal(status(late), 'Para el 27 ene');
  tasks = submitHomework(saveAnswer(tasks, 'c1-deber', 'a', 'Egun on!'), 'c1-deber', new Date(2027, 5, 1));
  assert.equal(status(late), 'Entregada');
});

test('dejar una tarea la archiva sin perder lo escrito, y se puede retomar', () => {
  let tasks = saveAnswer(assignDueDates(INITIAL_HOMEWORK_LIST, ['c1'], today), 'c1-deber', 'a', 'Egun on!');
  tasks = archiveHomework(tasks, ['c1-deber']);
  assert.equal(find(tasks, 'c1-deber').status, 'archivada');
  tasks = resumeHomework(tasks, 'c1-deber', today);
  assert.equal(find(tasks, 'c1-deber').status, 'pendiente');
  assert.equal(find(tasks, 'c1-deber').answers.a, 'Egun on!');
});

test('el tutor comenta cada entrega una vez y recuerda lo pendiente una sola vez', () => {
  let tasks = assignDueDates(INITIAL_HOMEWORK_LIST, ['c1', 'c2'], today);
  tasks = submitHomework(saveAnswer(tasks, 'c1-deber', 'a', 'Egun on!'), 'c1-deber', today);
  const seen = () => visibleHomework(tasks, ['c1', 'c2']);
  const ids = (told: string[] = []) => {
    const { toDiscuss, toRemind } = homeworkForClassStart(seen(), told);
    return [toDiscuss.map((t) => t.id), toRemind.map((t) => t.id)];
  };
  assert.deepEqual(ids(), [['c1-deber'], ['c2-deber']]);
  tasks = markTold(tasks, ['c1-deber', 'c2-deber'], today);
  assert.deepEqual(ids(), [[], []]);
  // En la misma clase, la corrección sigue a la vista al volver a «Inicio»
  assert.deepEqual(ids(['c1-deber']), [['c1-deber'], []]);
  // Lo que se entrega después del recordatorio sí se comenta
  tasks = submitHomework(saveAnswer(tasks, 'c2-deber', 'd', 'Nola duzu izena?'), 'c2-deber', today);
  assert.deepEqual(ids(), [['c2-deber'], []]);
});

test('la lista va de lo pendiente a lo archivado', () => {
  let tasks = assignDueDates(INITIAL_HOMEWORK_LIST, ['c1', 'c2', 'c12'], today);
  tasks = submitHomework(saveAnswer(tasks, 'c1-deber', 'a', 'Egun on!'), 'c1-deber', today);
  tasks = archiveHomework(moveDueDate(tasks, ['c2-deber'], today), ['hw-2']);
  const sorted = sortHomework(visibleHomework(tasks, ['c1', 'c2', 'c12']));
  assert.deepEqual(sorted.map((t) => t.id), ['hw-1', 'c2-deber', 'c1-deber', 'hw-2']);
});

/* Lo guardado con el formato anterior */

test('una entrega antigua en un solo cuadro se reparte si está claro y, si no, no se corrige', () => {
  const fields = getFields(find(INITIAL_HOMEWORK_LIST, 'c1-deber'));
  const expected = { a: 'Egun on!', b: 'Arratsalde on!', c: 'Gabon!', d: 'Agur!' };
  assert.deepEqual(splitLooseText('a) Egun on! b) Arratsalde on! c) Gabon! d) Agur!', fields), expected);
  assert.deepEqual(splitLooseText('Egun on!\nArratsalde on!\n\nGabon!\nAgur!', fields), expected);
  assert.equal(splitLooseText('Egun on, arratsalde on, gabon', fields), null);

  const old = { id: 'c1-deber', status: 'entregada', submittedAt: '2026-12-26T13:00:00.000Z' };
  const [split] = normalizeHomeworkTasks([{ ...old, submittedAnswer: 'a) Egun on! b) Gabon!' }], INITIAL_HOMEWORK_LIST);
  assert.deepEqual(verdicts(split), ['bien', 'matiz', 'vacia', 'vacia']);
  const [loose] = normalizeHomeworkTasks([{ ...old, submittedAnswer: 'Egun on, gabon' }], INITIAL_HOMEWORK_LIST);
  assert.equal(loose.looseText, 'Egun on, gabon');
  assert.match(reviewHomework(loose).summaryEs, /no la he corregido/);
});

test('un estado antiguo «fuera de plazo» pasa a pendiente y lo desconocido se ignora', () => {
  const tasks = normalizeHomeworkTasks(
    [{ id: 'c1-deber', status: 'fuera_de_plazo', titleEs: 'otro' }, { id: 'hw-2', status: 'inventado' }, { id: 'x' }],
    INITIAL_HOMEWORK_LIST
  );
  assert.equal(tasks.length, INITIAL_HOMEWORK_LIST.length);
  assert.equal(find(tasks, 'c1-deber').status, 'pendiente');
  assert.equal(find(tasks, 'c1-deber').titleEs, find(INITIAL_HOMEWORK_LIST, 'c1-deber').titleEs);
  assert.deepEqual(find(tasks, 'hw-2'), find(INITIAL_HOMEWORK_LIST, 'hw-2'));
  assert.deepEqual(normalizeHomeworkTasks('corrupto', INITIAL_HOMEWORK_LIST), INITIAL_HOMEWORK_LIST);
});

/* Corrección */

test('clase 1: las soluciones de la especificación están bien', () => {
  assert.deepEqual(verdicts(deliver('c1-deber', ['Egun on!', 'arratsalde on', 'Gau on!', 'Agur, gero arte!'])), Array(4).fill('bien'));
  assert.deepEqual(verdicts(deliver('c1-deber', ['Kaixo, egun on! Zer moduz?', 'Arratsalde on!', 'Gabon!', 'Gero arte!'])), Array(4).fill('bien'));
});

test('clase 1: un saludo de otra hora o «Kaixo» se comentan, pero no se marcan como error', () => {
  const task = deliver('c1-deber', ['Kaixo!', 'Egun on!', 'Agur!', 'Agur!']);
  assert.deepEqual(verdicts(task), Array(4).fill('matiz'));
  assert.deepEqual(reviewHomework(task).adjustments, []);
});

test('lo que no se puede comprobar se dice: ni error ni acierto', () => {
  const task = deliver('c1-deber', ['Egunon', 'Buenas tardes', 'Gabon Miren', 'Laster arte!']);
  assert.deepEqual(verdicts(task), ['sin-comprobar', 'sin-comprobar', 'en-parte', 'sin-comprobar']);
  const { fields, adjustments } = reviewHomework(task);
  assert.deepEqual(adjustments, []);
  assert.match(fields[0].noteEs, /va separado: «egun on»/);
  assert.match(fields[2].noteEs, /«miren»/);
  assert.match(fields[3].noteEs, /No digo que esté mal/);
});

test('los signos de apertura son un solo ajuste, con la norma, aunque se repitan', () => {
  const task = deliver('c1-deber', ['¡Egun on!', '¡Arratsalde on!', 'Gabon!', '']);
  const review = reviewHomework(task);
  assert.deepEqual(review.fields.map((f) => f.verdict), ['ajuste', 'ajuste', 'bien', 'vacia']);
  assert.equal(review.adjustments.length, 1);
  assert.deepEqual(review.adjustments[0].examples[0], { original: '¡Egun on!', suggested: 'Egun on!' });
  assert.match(review.adjustments[0].sourceLabel, /^Norma de Euskaltzaindia/);
  assert.equal(review.adjustments[0].lessonId, 'c1');
  assert.match(review.patternEs!, /2 de tus 3 respuestas/);

  // Si vuelve a salir en otra entrega, el tutor lo recuerda
  const next = deliver('c2-deber', ['Ni Sol naiz.', 'Ane da', '¿Zu Miren zara?', 'Nola duzu izena?'], new Date(2026, 11, 28));
  assert.match(reviewHomework(next, [task, next]).patternEs!, /ya salió en «Saludos»/);
});

test('clase 2: acepta las formas con y sin pronombre y «dut izena»', () => {
  assert.deepEqual(verdicts(deliver('c2-deber', ['Ni Sol naiz.', 'Hura Ane da.', 'Zu Miren zara?', 'Nola duzu izena?'])), Array(4).fill('bien'));
  assert.deepEqual(verdicts(deliver('c2-deber', ['Sol dut izena', 'Ane da', 'Kaixo! Miren zara?', 'Zein da zure izena?'])), Array(4).fill('bien'));
});

test('clase 2: el orden marcado, otra persona u olvidar la interrogación son matices', () => {
  const task = deliver('c2-deber', ['Ni naiz Sol', 'Zu Ane zara', 'Zu Miren zara', 'Nola duzu izena']);
  assert.deepEqual(verdicts(task), Array(4).fill('matiz'));
});

test('clase 2: no da por bueno un nombre que no reconoce ni una frase que no entiende', () => {
  const task = deliver('c2-deber', ['Ni oso pozik naiz', 'Hura nire laguna da', 'Miren al zara?', 'Ni ez naiz Ane']);
  assert.deepEqual(verdicts(task), ['en-parte', 'en-parte', 'en-parte', 'sin-comprobar']);
});

test('clase 2: persona y verbo cruzados solo son un ajuste si la base tiene la regla con respaldo', () => {
  const rule = regla('verbo-concordancia-persona');
  const isBacked = rule !== undefined && puedeMarcarError(rule);
  const review = reviewHomework(deliver('c2-deber', ['¿Ni Sol da?', 'Hura Ane zara', 'Zu Miren naiz?', '']));
  assert.match(review.fields[1].noteEs, /«[Hh]ura» va con «da»/);
  assert.equal(review.fields[1].verdict, isBacked ? 'ajuste' : 'matiz');
  assert.equal(review.adjustments.some((a) => a.ruleId === 'verbo-concordancia-persona'), isBacked);
  if (isBacked) {
    // Los dos ajustes de la misma frase llegan a la misma forma final
    const finals = review.adjustments.map((a) => a.examples[0].suggested);
    assert.deepEqual(finals, ['Ni Sol naiz.', 'Ni Sol naiz.']);
  }
});

test('clase 3: profesión, persona y -a final', () => {
  const good = deliver('c3-deber', ['Ni ikaslea naiz.', 'Ane erizaina da.', 'Zu irakaslea zara?', 'Etxea']);
  assert.deepEqual(verdicts(good), Array(4).fill('bien'));
  assert.deepEqual(verdicts(deliver('c3-deber', ['Artista naiz', 'Hura idazlea da', 'Kaixo, Miren! Irakaslea al zara?', 'etxea'])), Array(4).fill('bien'));
  // Sin la -a, para otra persona o sin la interrogación: matices
  const nuance = deliver('c3-deber', ['Irakasle naiz', 'Medikua zara', 'Miren irakaslea da?', 'etxe']);
  assert.deepEqual(verdicts(nuance), Array(4).fill('matiz'));
  assert.deepEqual(reviewHomework(nuance).adjustments, []);
  assert.deepEqual(verdicts(deliver('c3-deber', ['Ni kamioilaria naiz', 'Nire laguna medikua da', 'Zu irakaslea zara', 'etxia'])), ['en-parte', 'en-parte', 'matiz', 'sin-comprobar']);
  const crossed = reviewHomework(deliver('c3-deber', ['Ni irakaslea da', 'Soy fontanera', 'Zu medikua zara?', '']));
  assert.deepEqual(crossed.fields.map((f) => f.verdict), ['ajuste', 'sin-comprobar', 'matiz', 'vacia']);
  assert.equal(crossed.adjustments[0].examples[0].suggested, 'Ni irakaslea naiz.');
  assert.match(crossed.fields[1].noteEs, /iturgina/);
});

test('clase 4: números en letras, el sitio de «bat» y preguntar cuántos', () => {
  const good = deliver('c4-deber', ['hiru, zazpi, hamar', 'Etxe bat.', 'Bi mediku', 'Zenbat ikasle?']);
  assert.deepEqual(verdicts(good), Array(4).fill('bien'));
  assert.deepEqual(verdicts(deliver('c4-deber', ['Hiru zazpi eta hamar', 'etxe bat', 'Bi sendagile', 'Zenbat ikasle dira?'])), Array(4).fill('bien'));
  // «Mediku bi» es una variante; lo demás no es lo que se pedía: matices, no errores
  const nuance = deliver('c4-deber', ['iru, zazpi, hamar', 'Etxea bat', 'Mediku bi', 'Zenbat ikaslea?']);
  assert.deepEqual(verdicts(nuance), ['en-parte', 'matiz', 'matiz', 'matiz']);
  assert.deepEqual(reviewHomework(nuance).adjustments, []);
  assert.match(reviewHomework(deliver('c4-deber', ['3, 7, 10', '', '', ''])).fields[0].noteEs, /con letras/);
  const wrongPlace = reviewHomework(deliver('c4-deber', ['hiru, zazpi, hamar', 'Bat etxe', 'Bi mediku', 'Zenbat ikasle?']));
  assert.deepEqual(wrongPlace.fields.map((f) => f.verdict), ['bien', 'ajuste', 'bien', 'bien']);
  assert.equal(wrongPlace.adjustments[0].ruleId, 'num-bat-detras');
  assert.equal(wrongPlace.adjustments[0].examples[0].suggested, 'Etxe bat.');
});

test('clase 5: decir que no, «yo también» y «yo tampoco»', () => {
  for (const answers of [
    ['Ez naiz medikua.', 'Ander ez da irakaslea.', 'Ni ere bai.', 'Ni ere ez.'],
    ['Ez, ni ez naiz medikua', 'Ander ez da irakaslea', 'Bai, ni ere bai', 'Ezta ni ere'],
  ]) assert.deepEqual(verdicts(deliver('c5-deber', answers)), Array(4).fill('bien'));
  const nuance = deliver('c5-deber', ['Ez medikua naiz', 'Ander irakaslea ez da', 'Ni ere ez', 'Ni ere']);
  assert.deepEqual(verdicts(nuance), Array(4).fill('matiz'));
  assert.deepEqual(reviewHomework(nuance).adjustments, []);
  const wrong = reviewHomework(deliver('c5-deber', ['Ni ez medikua naiz', 'Ander ez irakaslea da', 'Ere ni bai', 'Nire etxea']));
  assert.deepEqual(wrong.fields.map((f) => f.verdict), ['ajuste', 'ajuste', 'ajuste', 'sin-comprobar']);
  assert.deepEqual(wrong.adjustments.map((a) => a.ruleId), ['orac-negacion', 'orac-ere-detras']);
  const typos = reviewHomework(deliver('c5-deber', ['Ez nais medikua', 'Ander ez da irakazlea', 'Ni here bai', 'Ni ere es']));
  [/«naiz»/, /«irakaslea»/, /«ere»/, /«ez»/].forEach((m, i) => assert.match(typos.fields[i].noteEs, m, typos.fields[i].noteEs));
});

test('clase 6: de dónde eres, no entender, pedir y dar las gracias', () => {
  for (const answers of [
    ['Bilbokoa naiz.', 'Barkatu, ez dut ulertzen.', 'Kafe bat, mesedez.', 'Eskerrik asko!'],
    ['Ni Bilbokoa naiz', 'Ez dut ulertzen', 'Mesedez, kafe bat', 'Mila esker'],
  ]) assert.deepEqual(verdicts(deliver('c6-deber', answers)), Array(4).fill('bien'));
  const nuance = deliver('c6-deber', ['Bilbotarra naiz', 'Poliki, mesedez', 'Bat kafe, mesedez', 'Ez horregatik']);
  assert.deepEqual(verdicts(nuance), Array(4).fill('matiz'));
  const typos = reviewHomework(deliver('c6-deber', ['Bilbokoa nais', 'Ez dut ulertsen', 'Kafe bat, mesedes', 'Eskerrik azko']));
  [/«naiz»/, /«ulertzen»/, /«mesedez»/, /«asko»/].forEach((m, i) => assert.match(typos.fields[i].noteEs, m, typos.fields[i].noteEs));
  assert.deepEqual(verdicts(deliver('c6-deber', ['Ni Bilbokoa da', 'Nire etxea', 'Etxea', 'Kaixo'])).filter((v) => v === 'bien' || v === 'matiz'), []);
});

test('clase 12: la falta de -k se corrige con su regla, y lo demás no se da por comprobado', () => {
  const task = deliver('hw-1', ['Ane ura edan du', 'Mirenek liburua irakurri du', 'Hola qué tal', 'Ane etorri da', '']);
  const review = reviewHomework(task);
  assert.deepEqual(review.fields.map((f) => f.verdict), ['ajuste', 'en-parte', 'sin-comprobar', 'sin-comprobar', 'vacia']);
  assert.deepEqual(review.adjustments[0].examples, [{ original: 'Ane ura edan du', suggested: 'Anek ura edan du' }]);
  assert.equal(review.adjustments[0].ruleId, 'decl-nork');
});

test('leer en voz alta se anota como hecho, sin valorar la pronunciación', () => {
  const review = reviewHomework(deliver('hw-2', ['sí']));
  assert.equal(review.fields[0].verdict, 'hecho');
  assert.match(review.fields[0].noteEs, /no puedo decirte/);
});

test('ningún paso pasa de 5 minutos', () => {
  INITIAL_HOMEWORK_LIST.flatMap((t) => t.steps).forEach((s) => assert.ok(s.minutes <= 5, s.titleEs));
});

test('una letra cambiada se señala, también en los deberes', () => {
  const notes = (id: string, answers: string[]) => reviewHomework(deliver(id, answers)).fields.map((f) => f.noteEs);
  const c1 = notes('c1-deber', ['Egun un', 'Arratsalde hon', 'Gavon', 'Gero harte']);
  [/«un» va una «o», no una «u»/, /«hon» sobra una «h»/, /«gavon» va una «b», no una «v»/, /«harte» sobra una «h»/].forEach((m, i) => assert.match(c1[i], m));
  const c2 = notes('c2-deber', ['Ni Sol nais', 'Ura Ane da', 'Zu Miren sara?', 'Nola dusu izena?']);
  [/Se escribe «naiz»/, /«Ura» es «el agua»/, /Se escribe «zara»/, /Se escribe «duzu»/].forEach((m, i) => assert.match(c2[i], m));
  const c3 = notes('c3-deber', ['Ni irakazlea naiz', 'Jon medicua da']);
  [/Se escribe «irakaslea»/, /Se escribe «medikua»/].forEach((m, i) => assert.match(c3[i], m));
  const c4 = notes('c4-deber', ['iru, zaspi, hamar', 'Eche bat', 'Bi medicu', 'Senbat ikazle?']);
  [/«zazpi»/, /«etxe»/i, /«mediku»/, /«zenbat»/].forEach((m, i) => assert.match(c4[i], m, c4[i]));
  // Otra manera de despedirse no se corrige
  assert.match(notes('c1-deber', ['', '', '', 'Laster arte!'])[3], /No digo que esté mal/);
});
