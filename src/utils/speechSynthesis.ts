/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Audio en euskera. Primero, las frases grabadas con una voz vasca (public/audio/frases, ver ATRIBUCION.txt);
 * si falta alguna, la voz vasca del navegador. Nunca una voz castellana: pronuncia mal la z, la tx o la r, y
 * es justo lo que se está aprendiendo. Si no hay ninguna de las dos, no se ofrece el botón.
 */
import { useSyncExternalStore } from 'react';
import AUDIO_CLIPS from './audioClips.json';
import { audioKey, splitForAudio } from './audioKey';

const CLIPS = AUDIO_CLIPS as Record<string, string>;
const CLIPS_PATH = `${import.meta.env?.BASE_URL ?? '/'}audio/frases/`;
/** «Más despacio» sobre la grabación: el navegador conserva el tono. */
const SLOW_CLIP_RATE = 0.75;

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

/** Las grabaciones de un texto, en orden, o null si falta alguna. */
export function findClips(text: string): string[] | null {
  const clips = splitForAudio(text).map((sentence) => {
    const key = audioKey(sentence);
    // La misma oración sin la interrogación, o con ella, es mejor que ninguna
    return CLIPS[key] ?? CLIPS[key.endsWith('?') ? key.slice(0, -1) : `${key}?`];
  });
  return clips.length > 0 && clips.every(Boolean) ? clips : null;
}

function findBasqueVoice(): SpeechSynthesisVoice | undefined {
  if (!isSpeechSupported() || typeof window.speechSynthesis.getVoices !== 'function') return undefined;
  return window.speechSynthesis.getVoices().find((v) => /^eu\b/i.test(v.lang) || v.lang.includes('Basque'));
}

/** ¿Tiene el navegador una voz en euskera? */
export const hasBasqueVoice = (): boolean => Boolean(findBasqueVoice());

/** ¿Se puede escuchar este texto en euskera en este equipo? */
export const canSpeakBasque = (text: string): boolean =>
  (typeof Audio !== 'undefined' && findClips(text) !== null) || (Boolean(text.trim()) && hasBasqueVoice());

/** Los navegadores cargan la lista de voces después de la página: avisan con «voiceschanged». */
const onVoicesChanged = (notify: () => void) => {
  if (!isSpeechSupported() || !window.speechSynthesis.addEventListener) return () => {};
  window.speechSynthesis.addEventListener('voiceschanged', notify);
  return () => window.speechSynthesis.removeEventListener('voiceschanged', notify);
};

export const useCanSpeakBasque = (text: string): boolean =>
  useSyncExternalStore(onVoicesChanged, () => canSpeakBasque(text), () => false);

/** Un solo reproductor para toda la app: en el iPhone, el que ya sonó con un toque puede encadenar frases. */
let player: HTMLAudioElement | null = null;
let finishCurrent: (() => void) | null = null;

export function stopBasqueSpeech(): void {
  const finish = finishCurrent;
  finishCurrent = null;
  if (player) {
    player.onended = null;
    player.onerror = null;
    player.pause();
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  finish?.();
}

function playClips(clips: string[], slow: boolean, onFail: () => void): void {
  player ??= new Audio();
  const audio = player;
  const playNext = (index: number) => {
    if (index >= clips.length) {
      const finish = finishCurrent;
      finishCurrent = null;
      finish?.();
      return;
    }
    audio.src = CLIPS_PATH + clips[index];
    audio.defaultPlaybackRate = slow ? SLOW_CLIP_RATE : 1;
    audio.playbackRate = audio.defaultPlaybackRate;
    audio.onended = () => playNext(index + 1);
    audio.onerror = onFail;
    // Si otra frase la interrumpe, play() se rechaza y no hay nada que hacer
    audio.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'NotAllowedError') stopBasqueSpeech();
    });
  };
  playNext(0);
}

function speakWithBrowserVoice(text: string, slow: boolean): boolean {
  const voice = findBasqueVoice();
  if (!voice) return false;
  const utterance = new SpeechSynthesisUtterance(text);
  // Ligeramente pausado para principiantes; «más despacio» lo reduce bastante más
  utterance.rate = slow ? 0.65 : 0.88;
  utterance.pitch = 1.0;
  utterance.voice = voice;
  utterance.lang = 'eu-ES';
  const finish = finishCurrent;
  utterance.onend = () => {
    if (finishCurrent === finish) finishCurrent = null;
    finish?.();
  };
  utterance.onerror = utterance.onend;
  window.speechSynthesis.speak(utterance);
  return true;
}

/** Lee el texto en euskera. Devuelve false si en este equipo no se puede. */
export function speakBasque(
  text: string,
  onEnd?: () => void,
  { slow = false }: { slow?: boolean } = {}
): boolean {
  // Cancelar lo que esté sonando para evitar solapamientos
  stopBasqueSpeech();
  if (!canSpeakBasque(text)) return false;

  let ended = false;
  finishCurrent = () => {
    if (!ended) onEnd?.();
    ended = true;
  };
  const clips = typeof Audio !== 'undefined' ? findClips(text) : null;
  if (!clips) return speakWithBrowserVoice(text, slow);
  playClips(clips, slow, () => {
    if (!speakWithBrowserVoice(text, slow)) stopBasqueSpeech();
  });
  return true;
}
