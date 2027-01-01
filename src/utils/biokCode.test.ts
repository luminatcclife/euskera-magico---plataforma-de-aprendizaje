import test from 'node:test';
import assert from 'node:assert/strict';
import { biokPiecesIn, splitBiokPieces } from './biokCode';

const marked = (text: string) =>
  splitBiokPieces(text).filter((p) => p.piece).map((p) => `${p.text}:${p.piece}`);

test('marca izan y ukan como palabra completa, sin los signos', () => {
  assert.deepEqual(marked('Ni Ane naiz.'), ['naiz:izan']);
  assert.deepEqual(marked('Nola duzu izena?'), ['duzu:ukan']);
  assert.deepEqual(marked('Anek liburu bat erosi du, eta joan da.'), ['du:ukan', 'da:izan']);
});

test('no marca por la terminación ni dentro de otra palabra', () => {
  assert.deepEqual(marked('Lagunak dagoeneko etxeko atean daude, edan eta jaten'), []);
});

test('la frase queda igual al unir los trozos', () => {
  const text = 'Kaixo! Ni irakaslea naiz. Eta zu?';
  assert.equal(splitBiokPieces(text).map((p) => p.text).join(''), text);
});

test('la leyenda solo nombra lo que sale', () => {
  assert.deepEqual(biokPiecesIn(['Kaixo! Zer moduz?']), []);
  assert.deepEqual(biokPiecesIn(['Edan dut.', 'Ni Miren naiz.']), ['izan', 'ukan']);
});
