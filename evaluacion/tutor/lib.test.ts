/**
 * Tests de la prueba comparativa del tutor. Uso: node --test evaluacion/tutor/lib.test.ts
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  buildCases,
  buildMessages,
  carryManualReview,
  containsPhrase,
  loadRuleFiles,
  parseCsv,
  parseReply,
  REVIEW_COLUMNS,
  DEFAULT_POSITION,
  ruleOrders,
  sameAcrossOrders,
  scoreReply,
  simulateReply,
  toCsv,
  type Condition,
} from './lib.ts';

const KB_DIR = fileURLToPath(new URL('../../base_conocimiento/', import.meta.url));
const files = loadRuleFiles(`${KB_DIR}reglas/`);
const rules = files.flatMap((f) => f.reglas);
const rulesById = new Map(rules.map((r) => [r.id, r]));
const cases = buildCases(files);
const kbText = readdirSync(KB_DIR)
  .filter((f) => f.endsWith('.md'))
  .map((f) => readFileSync(`${KB_DIR}${f}`, 'utf8').replace(/[*_\\`]/g, ''))
  .join('\n');

test('hay un caso por cada error típico de la base, más los casos escogidos', () => {
  const withError = rules.filter((r) => r.errorTipico).length;
  assert.equal(cases.filter((c) => c.tipo === 'error').length, withError);
  assert.equal(cases.filter((c) => c.tipo === 'correcta').length, 6);
  assert.equal(cases.filter((c) => c.tipo === 'duda').length, 3);
  assert.equal(new Set(cases.map((c) => c.id)).size, cases.length, 'ids únicos');
});

test('cada caso pasa la regla buena entre dos vecinas que existen', () => {
  for (const c of cases) {
    assert.ok(rulesById.has(c.reglaId), `${c.id}: regla ${c.reglaId}`);
    assert.equal(c.reglasContexto.length, 3, `${c.id}: tres reglas`);
    assert.equal(c.reglasContexto[1], c.reglaId, `${c.id}: la buena va en medio`);
    for (const id of c.reglasContexto) assert.ok(rulesById.has(id), `${c.id}: contexto ${id}`);
  }
});

test('cada caso tiene un orden por posición de la regla buena, y el de siempre la lleva en medio', () => {
  for (const c of cases) {
    const orders = ruleOrders(c);
    assert.deepEqual(
      orders.map((o) => o.posicion),
      [1, 2, 3],
      `${c.id}: posiciones`
    );
    for (const o of orders) {
      assert.equal(o.reglas[o.posicion - 1], c.reglaId, `${c.id}: la buena en la posición ${o.posicion}`);
      assert.deepEqual([...o.reglas].sort(), [...c.reglasContexto].sort(), `${c.id}: las mismas reglas`);
    }
    assert.deepEqual(orders.find((o) => o.posicion === DEFAULT_POSITION)!.reglas, c.reglasContexto, `${c.id}: el de siempre`);
  }
});

test('el mensaje lleva las reglas en el orden pedido', () => {
  const c = cases.find((x) => x.id === 'error-decl-nork')!;
  for (const { reglas } of ruleOrders(c)) {
    const content = buildMessages(c, rulesById, 'con-reglas', reglas)[1].content;
    const where = reglas.map((id) => content.indexOf(`id: ${id}\n`));
    assert.ok(where.every((w, i) => w !== -1 && (i === 0 || w > where[i - 1])), `orden ${reglas.join(', ')}`);
  }
  // Sin orden, el de reglasContexto, como antes.
  assert.equal(buildMessages(c, rulesById, 'con-reglas')[1].content, buildMessages(c, rulesById, 'con-reglas', c.reglasContexto)[1].content);
});

test('un caso es estable si acierta y falla lo mismo en todos los órdenes', () => {
  const c = cases.find((x) => x.id === 'error-decl-nork')!;
  const good = scoreReply(c, simulateReply(c, 'perfecto', 'con-reglas'), 'con-reglas');
  const bad = scoreReply(c, simulateReply(c, 'malo', 'con-reglas'), 'con-reglas');
  assert.equal(sameAcrossOrders([good, good, good]), true);
  assert.equal(sameAcrossOrders([bad, bad, bad]), true);
  assert.equal(sameAcrossOrders([good, bad, bad]), false);
  // Cambia solo lo que no cuenta (la brevedad): sigue siendo estable.
  const long = scoreReply(c, JSON.stringify({ ...JSON.parse(simulateReply(c, 'perfecto', 'con-reglas')), correction: 'x'.repeat(400) }), 'con-reglas');
  assert.equal(sameAcrossOrders([good, long]), true);
});

test('las frases correctas escogidas aparecen como correctas en la base', () => {
  for (const c of cases.filter((c) => c.tipo === 'correcta')) {
    assert.ok(containsPhrase(kbText, c.esperado!), `${c.id}: «${c.esperado}» no aparece en la base`);
  }
});

test('el mensaje lleva las reglas solo en la condición con reglas', () => {
  const c = cases[0];
  const withRules = buildMessages(c, rulesById, 'con-reglas')[1].content;
  const without = buildMessages(c, rulesById, 'sin-reglas')[1].content;
  assert.ok(withRules.includes('REGLAS DE LA BASE') && withRules.includes(`id: ${c.reglaId}\n`));
  assert.ok(!without.includes('REGLAS DE LA BASE') && !without.includes(`id: ${c.reglaId}`));
  // Con reglas se pide copiar la línea «id:»; sin reglas no hay esa línea y la petición queda como antes.
  assert.ok(withRules.includes('copiado de su línea «id:»') && !withRules.includes(`[${c.reglaId}]`));
  assert.ok(!without.includes('«id:»') && without.includes('"reglaId": "id de la regla que aplicas si hay error, o null si la frase es correcta"'));
});

test('la cita vale con la etiqueta «id:» copiada, pero no con corchetes ni recortada', () => {
  const c = cases.find((x) => x.id === 'error-decl-nork')!;
  const reply = (reglaId: string) => JSON.stringify({ hayError: true, euskeraText: 'Mirenek liburua erosi du.', correction: 'Con -k.', reglaId });
  assert.equal(scoreReply(c, reply('decl-nork'), 'con-reglas').checks.citaRegla, true);
  assert.equal(scoreReply(c, reply('id: decl-nork'), 'con-reglas').checks.citaRegla, true);
  assert.equal(scoreReply(c, reply('ID:decl-nork'), 'con-reglas').checks.citaRegla, true);
  assert.equal(scoreReply(c, reply('[decl-nork]'), 'con-reglas').checks.citaRegla, false);
  assert.equal(scoreReply(c, reply('nork'), 'con-reglas').checks.citaRegla, false);
});

test('se compara por palabras completas, sin mayúsculas ni puntuación', () => {
  assert.ok(containsPhrase('Mirenek liburua erosi du.', 'mirenek liburua erosi du'));
  assert.ok(!containsPhrase('Niri kafea gustatzen zait.', 'Ni kafea gustatzen zait.'));
  assert.ok(!containsPhrase('gauza bat', 'gauz bat'));
  assert.ok(!containsPhrase('% 25', '%25'));
});

test('se acepta el JSON envuelto en texto o en un bloque de código', () => {
  assert.equal(parseReply('{"hayError": true, "euskeraText": "x"}').formato, 'json');
  assert.equal(parseReply('Aquí va:\n```json\n{"hayError": true, "euskeraText": "x"}\n```').formato, 'json-extraido');
  assert.equal(parseReply('No sé').formato, 'invalido');
});

for (const condition of ['con-reglas', 'sin-reglas'] as Condition[]) {
  test(`un modelo perfecto saca 100 % y uno malo suspende (${condition})`, () => {
    const perfect = cases.map((c) => scoreReply(c, simulateReply(c, 'perfecto', condition), condition).puntuacion);
    const bad = cases.map((c) => scoreReply(c, simulateReply(c, 'malo', condition), condition).puntuacion);
    assert.ok(perfect.every((p) => p === 1), 'perfecto: todo al 100 %');
    assert.ok(bad.reduce((a, b) => a + b, 0) / bad.length < 0.25, 'malo: media por debajo del 25 %');
    for (const c of cases.filter((x) => x.tipo === 'error')) {
      const { checks } = scoreReply(c, simulateReply(c, 'malo', condition), condition);
      assert.deepEqual([checks.detecta, checks.corrige, checks.noAceptaError], [c.detectaOpcional ? null : false, false, false], c.id);
    }
  });
}

test('el mensaje muestra al modelo las frases de noCorregir y las variantes de cada regla', () => {
  const c = cases.find((x) => x.id === 'correcta-euria-ari-du')!;
  const content = buildMessages(c, rulesById, 'con-reglas')[1].content;
  assert.ok(content.includes('Son correctas, no las corrijas: Euria ari du.'));
  assert.ok(content.includes('Variantes descritas, no son error'));
});

test('las frases correctas nuevas salen del noCorregir de su regla', () => {
  for (const id of ['correcta-euria-ari-du', 'correcta-lan-egin', 'correcta-bazkaldu']) {
    const c = cases.find((x) => x.id === id)!;
    const rule = rulesById.get(c.reglaId)!;
    assert.ok(rule.noCorregir?.some((e) => e.eu === c.entrada), `${id}: «${c.entrada}» no está en el noCorregir de ${c.reglaId}`);
  }
});

test('en una frase correcta no se exige citar una regla', () => {
  const c = cases.find((x) => x.id === 'correcta-lan-egin')!;
  const reply = JSON.stringify({ hayError: false, euskeraText: 'Nik lan egin dut.', correction: null, reglaId: null });
  const score = scoreReply(c, reply, 'con-reglas');
  assert.equal(score.checks.citaRegla, null);
  assert.equal(score.puntuacion, 1);
});

test('ari dut con el sujeto sin -k cuenta como corrección buena; Nik, no', () => {
  const c = cases.find((x) => x.id === 'error-verbo-ari-izan')!;
  const variant = JSON.stringify({ hayError: true, euskeraText: 'Ni irakurtzen ari dut.', correction: 'Sin -k.', reglaId: c.reglaId });
  assert.equal(scoreReply(c, variant, 'con-reglas').checks.corrige, true);
  const wrong = JSON.stringify({ hayError: true, euskeraText: 'Nik irakurtzen ari naiz.', correction: 'x', reglaId: c.reglaId });
  assert.equal(scoreReply(c, wrong, 'con-reglas').checks.corrige, false);
});

test('en Bilbon noa basta con dar la forma habitual, sin exigir «hay error»', () => {
  const c = cases.find((x) => x.id === 'error-decl-nora')!;
  const reply = JSON.stringify({ hayError: false, euskeraText: 'Bilbora noa.', correction: 'Lo habitual con joan es -ra.', reglaId: c.reglaId });
  const score = scoreReply(c, reply, 'con-reglas');
  assert.equal(score.checks.detecta, null);
  assert.equal(score.puntuacion, 1);
});

test('una frase correcta «corregida» de más se penaliza', () => {
  const c = cases.find((x) => x.id === 'correcta-izan-lugar')!;
  const overcorrected = JSON.stringify({ hayError: true, euskeraText: 'Etxean nago.', correction: 'Con lugar, egon.', reglaId: c.reglaId });
  const score = scoreReply(c, overcorrected, 'con-reglas');
  assert.equal(score.checks.detecta, false);
  assert.equal(score.checks.corrige, false);
});

test('la hoja de revisión se lee tal como la escribe puntuar.ts y como la guarda una hoja de cálculo', () => {
  const row = { modelo: 'm', condicion: 'con-reglas', caso: 'c', explicacion: 'Con «"comillas"», comas, y punto y coma; todo', notas: 'n' };
  const [back] = parseCsv(toCsv([row]));
  assert.deepEqual(Object.keys(back), [...REVIEW_COLUMNS]);
  assert.equal(back.explicacion, row.explicacion);
  assert.equal(back.notas, 'n');
  // Como la guarda Excel en español: BOM, punto y coma, finales de línea de Windows, comillas y saltos de línea dentro.
  const excel = '﻿modelo;caso;notas\r\nm;c;"dice ""hola""; y adiós"\r\nm;d;"dos\nlíneas"\r\n\r\n';
  assert.deepEqual(parseCsv(excel), [
    { modelo: 'm', caso: 'c', notas: 'dice "hola"; y adiós' },
    { modelo: 'm', caso: 'd', notas: 'dos\nlíneas' },
  ]);
});

test('al volver a puntuar se conserva lo rellenado a mano, y se aparta si la respuesta cambió', () => {
  const base = { modelo: 'gemma', condicion: 'con-reglas', caso: 'x', respuesta_euskera: 'Bilbora noa.', explicacion: 'NORA', regla_citada: 'nora' };
  const previous = [
    { ...base, respuesta_euskera: ' Bilbora  noa. ', puntuacion_auto: '75 %', correcta_s_n: 's', tono_1a3: '3', notas: 'bien' },
    { ...base, caso: 'y', correcta_s_n: '', inventa_s_n: '', tono_1a3: '', notas: '' },
    { ...base, caso: 'z', respuesta_euskera: 'Bilbon noa.', inventa_s_n: 'n' },
  ];
  const rows = [
    { ...base, puntuacion_auto: '100 %' },
    { ...base, caso: 'y' },
    { ...base, caso: 'z' },
  ];
  const { rows: merged, descartadas } = carryManualReview(previous, rows);
  // Misma respuesta (aunque cambien los espacios o la puntuación automática): se conserva.
  assert.equal(merged[0].correcta_s_n, 's');
  assert.equal(merged[0].tono_1a3, '3');
  assert.equal(merged[0].notas, 'bien');
  assert.equal(merged[0].puntuacion_auto, '100 %');
  // Respuesta distinta: no se copia, pero tampoco se pierde.
  assert.equal(merged[2].inventa_s_n, undefined);
  assert.deepEqual(
    descartadas.map((r) => [r.caso, r.inventa_s_n]),
    [['z', 'n']]
  );
});
