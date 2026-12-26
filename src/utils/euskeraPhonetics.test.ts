import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRONUNCIATION_THRESHOLDS,
  comparePronunciation,
  findSibilantConfusions,
  findTrickySounds,
  linkNegation,
  normalizeSpokenText,
  toReadingGuide,
  transcribeText,
  transcribeWord,
} from './euskeraPhonetics';
import { MODEL_TEXT } from './lessons/lesson12';

test('las sibilantes y africadas se distinguen en la transcripción', () => {
  assert.equal(transcribeWord('zu'), '/s̻u/');
  assert.equal(transcribeWord('su'), '/s̺u/');
  assert.equal(transcribeWord('hotz'), '/ot͡s̻/');
  assert.equal(transcribeWord('hots'), '/ot͡s̺/');
  assert.equal(transcribeWord('etxea'), '/e.t͡ʃe.a/');
  assert.equal(transcribeWord('kaixo'), '/kai̯.ʃo/');
  assert.notEqual(transcribeWord('atzo'), transcribeWord('atso'));
  assert.notEqual(transcribeWord('hazi'), transcribeWord('hasi'));
});

test('reglas de lectura: g, j, h, r, ñ, tt, dd', () => {
  assert.equal(transcribeWord('gizon'), '/gi.s̻on/');
  assert.equal(transcribeWord('jan'), '/jan/');
  assert.equal(transcribeWord('jan', { velarJ: true }), '/xan/');
  assert.equal(transcribeWord('hiru'), '/i.ɾu/');
  assert.equal(transcribeWord('hiru', { aspirateH: true }), '/hi.ɾu/');
  assert.equal(transcribeWord('errege'), '/e.re.ge/');
  assert.equal(transcribeWord('Ander'), '/an.der/');
  assert.equal(transcribeWord('tren'), '/tɾen/');
  assert.equal(transcribeWord('andereño'), '/an.de.ɾe.ɲo/');
  assert.equal(transcribeWord('pottoka'), '/po.co.ka/');
  assert.equal(transcribeWord('onddo'), '/on.ɟo/');
});

test('diptongos, hiatos y la h entre vocales', () => {
  assert.equal(transcribeWord('euskara'), '/eu̯s̺.ka.ɾa/');
  assert.equal(transcribeWord('gau'), '/gau̯/');
  assert.equal(transcribeWord('mendia'), '/men.di.a/');
  assert.equal(transcribeWord('liburua'), '/li.bu.ɾu.a/');
  assert.equal(transcribeWord('noa'), '/no.a/');
  assert.equal(transcribeWord('ahal'), '/a.al/');
  assert.equal(transcribeWord('nahi'), '/na.i/');
  assert.equal(transcribeWord('haiek'), '/ai̯.ek/');
});

test('asimilación de la n y palatalización opcional', () => {
  assert.equal(transcribeWord('zenbat'), '/s̻em.bat/');
  assert.equal(transcribeWord('kanpo'), '/kam.po/');
  assert.equal(transcribeWord('ingeles'), '/iŋ.ge.les̺/');
  assert.equal(transcribeWord('mutila'), '/mu.ti.la/');
  assert.equal(transcribeWord('mutila', { palatalize: true }), '/mu.ti.ʎa/');
  assert.equal(transcribeWord('baina', { palatalize: true }), '/bai̯.ɲa/');
});

test('la guía de lectura adapta lo que un hispanohablante leería mal', () => {
  assert.equal(toReadingGuide('gizon'), 'gui-zon');
  assert.equal(toReadingGuide('gela'), 'gue-la');
  assert.equal(toReadingGuide('kaixo'), 'kai-sho');
  assert.equal(toReadingGuide('etxea'), 'e-che-a');
  assert.equal(toReadingGuide('jan'), 'yan');
  assert.equal(toReadingGuide('hiru'), 'i-ru');
  assert.equal(toReadingGuide('Mirenek liburua irakurri du.'), 'mi-re-nek li-bu-ru-a i-ra-ku-rri du');
});

test('frases: transcripción y unión de «ez» con el verbo', () => {
  assert.equal(transcribeText('Mirenek liburua irakurri du.'), '/mi.ɾe.nek li.bu.ɾu.a i.ɾa.ku.ri du/');
  assert.equal(transcribeText(''), '');
  // Mismos casos que la tabla del capítulo 01 de la base de conocimientos
  assert.deepEqual(
    ['ez da', 'ez naiz', 'ez gara', 'ez dut', 'ez zen', 'ez luke'].map(linkNegation),
    ['ezta', 'enaiz', 'ezkara', 'eztut', 'etzen', 'eluke']
  );
  assert.equal(linkNegation('Ez Bilbon ez Donostian'), 'Ez Bilbon ez Donostian', 'solo ante verbo conjugado');
  assert.equal(transcribeText('Ez da etorri', { linkNegation: true }), '/es̻.ta e.to.ri/');
});

test('todas las frases del texto modelo del aula se transcriben sin símbolos vacíos', () => {
  for (const sentence of MODEL_TEXT.sentences) {
    const ipa = transcribeText(sentence.eu);
    assert.match(ipa, /^\/[^/]+\/$/, sentence.eu);
    assert.ok(!ipa.includes('..') && !ipa.includes('  '), `${sentence.eu}: ${ipa}`);
    assert.equal(ipa.split(' ').length, sentence.words.length, `${sentence.eu}: una transcripción por palabra`);
  }
});

test('avisos de sonidos difíciles, sin repetir', () => {
  assert.deepEqual(
    findTrickySounds('zazpi etxe').map((s) => s.graph),
    ['z', 'tx']
  );
  assert.deepEqual(
    findTrickySounds('gizon').map((s) => s.graph),
    ['ge, gi', 'z']
  );
  assert.deepEqual(findTrickySounds('mendi'), []);
  assert.match(findTrickySounds('zu')[0].tipEs, /No es la z castellana/);
});

test('comparación: la misma frase puntúa 100 aunque cambien mayúsculas y signos', () => {
  const result = comparePronunciation('Kaixo! Ni Miren naiz.', 'kaixo ni miren naiz');
  assert.equal(result.score, 100);
  assert.equal(result.verdict, 'se-entiende');
  assert.ok(result.words.every((w) => w.status === 'igual'));
  assert.equal(normalizeSpokenText('  Kaixo,   MIREN!  '), 'kaixo miren');
});

test('comparación: detecta la confusión de sibilantes', () => {
  const result = comparePronunciation('Zu etorri zara', 'su etorri zara');
  assert.equal(result.words[0].status, 'distinta');
  assert.deepEqual(result.sibilantConfusions, [{ expected: 'z', heard: 's', word: 'zu' }]);
  assert.match(result.messageEs, /sibilantes/);
  assert.deepEqual(findSibilantConfusions('hotz', 'hots'), [{ expected: 'tz', heard: 'ts', word: 'hotz' }]);
  assert.deepEqual(findSibilantConfusions('etxe', 'etze'), [{ expected: 'tx', heard: 'tz', word: 'etxe' }]);
  assert.deepEqual(findSibilantConfusions('zu', 'gu'), [], 'otra consonante no es confusión de sibilantes');
});

test('comparación: palabras omitidas, sobrantes y frase no entendida', () => {
  const missing = comparePronunciation('Gaur goizean kafea edan dut', 'gaur kafea edan dut');
  assert.deepEqual(
    missing.words.map((w) => w.status),
    ['igual', 'omitida', 'igual', 'igual', 'igual']
  );
  assert.equal(missing.verdict, 'casi');
  const extra = comparePronunciation('Kafea edan dut', 'kafea edan dut bai');
  assert.equal(extra.words[3].status, 'sobrante');
  const wrong = comparePronunciation('Mirenek liburua irakurri du', 'hola buenos días');
  assert.equal(wrong.verdict, 'no-se-entiende');
  assert.ok(wrong.score < PRONUNCIATION_THRESHOLDS.almost);
  assert.equal(comparePronunciation('Kaixo', '').score, 0);
});
