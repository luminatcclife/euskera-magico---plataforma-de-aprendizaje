/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Síntesis de voz en Euskera (Web Speech API)
 */

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopBasqueSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  window.speechSynthesis.cancel();
}

function findBasqueVoice(): SpeechSynthesisVoice | undefined {
  const voices =
    typeof window.speechSynthesis.getVoices === 'function'
      ? window.speechSynthesis.getVoices()
      : [];
  return voices.find((v) => v.lang.startsWith('eu') || v.lang.includes('Basque'));
}

/** ¿Tiene el navegador una voz en euskera? Sin ella, el audio usa una voz castellana y es solo orientativo. */
export function hasBasqueVoice(): boolean {
  return isSpeechSupported() && Boolean(findBasqueVoice());
}

export function speakBasque(
  text: string,
  onEnd?: () => void,
  options: { slow?: boolean } = {}
): boolean {
  if (!isSpeechSupported() || !text.trim()) {
    return false;
  }

  // Cancelar locuciones previas para evitar solapamientos
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  // Ligeramente pausado para principiantes; «más despacio» lo reduce bastante más
  utterance.rate = options.slow ? 0.65 : 0.88;
  utterance.pitch = 1.0;

  // Intentar encontrar voz en euskera (eu / eu-ES)
  const voices =
    typeof window.speechSynthesis.getVoices === 'function'
      ? window.speechSynthesis.getVoices()
      : [];
  const basqueVoice = findBasqueVoice();

  if (basqueVoice) {
    utterance.voice = basqueVoice;
    utterance.lang = 'eu-ES';
  } else {
    // Si el navegador no tiene voz 'eu-ES' nativa, usar español estándar con acentuación clara
    const spanishVoice = voices.find((v) => v.lang.startsWith('es'));
    if (spanishVoice) {
      utterance.voice = spanishVoice;
    }
    utterance.lang = 'es-ES';
  }

  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }

  window.speechSynthesis.speak(utterance);
  return true;
}
