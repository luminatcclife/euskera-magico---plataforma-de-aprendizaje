/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { phrasesWithAudio } from '../../scripts/frases_con_audio';
import AUDIO_CLIPS from './audioClips.json';
import { audioKey, splitForAudio } from './audioKey';
import { canSpeakBasque, findClips, speakBasque } from './speechSynthesis';

test('un texto se parte en oraciones, y la clave solo conserva la interrogación', () => {
  assert.deepEqual(splitForAudio('Kaixo, Ane! Ni Markel naiz. Eta zu?'), ['Kaixo, Ane!', 'Ni Markel naiz.', 'Eta zu?']);
  assert.deepEqual(splitForAudio('etxe → etxea'), ['etxe', 'etxea']);
  assert.deepEqual(splitForAudio('Hogeita hamabost (35) · Agur…'), ['Hogeita hamabost', 'Agur']);
  assert.deepEqual(splitForAudio(' … '), []);
  assert.equal(audioKey('Kaixo, Ane!'), 'kaixo ane');
  assert.equal(audioKey('Eta zu?'), 'eta zu?');
});

test('cada archivo de audio del índice existe', () => {
  const missing = Object.values(AUDIO_CLIPS).filter((file) => !existsSync(`public/audio/frases/${file}`));
  assert.deepEqual(missing, []);
});

test('todo lo que se lee en voz alta tiene audio grabado', () => {
  // Si falla: se ha añadido euskera nuevo. El audio se genera como dice scripts/generar_audio_frases.py.
  const missing = [...phrasesWithAudio({ tutorReplies: false }).values()].filter((text) => findClips(text) === null);
  assert.deepEqual(missing, []);
});

test('sin grabación ni voz vasca no se lee nada: nunca con una voz castellana', () => {
  const globals = globalThis as Record<string, unknown>;
  const { window: previousWindow, SpeechSynthesisUtterance: previousUtterance } = globals;
  const spoken: unknown[] = [];
  globals.SpeechSynthesisUtterance = class {};
  globals.window = {
    speechSynthesis: {
      cancel: () => {},
      getVoices: () => [{ lang: 'es-ES', name: 'Monica' }],
      speak: (utterance: unknown) => spoken.push(utterance),
    },
  };
  try {
    assert.equal(canSpeakBasque('Zu Teodomiro zara.'), false);
    assert.equal(speakBasque('Zu Teodomiro zara.'), false);
    assert.equal(spoken.length, 0);
  } finally {
    globals.window = previousWindow;
    globals.SpeechSynthesisUtterance = previousUtterance;
  }
});
