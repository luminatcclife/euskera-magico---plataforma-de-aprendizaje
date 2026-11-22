/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Utilidades puras y helpers de grabación de notas de voz para el Cuaderno Modular:
 * - Detección de soporte de micrófono (getUserMedia + MediaRecorder)
 * - Conversión de Blob de audio a Data URL persistible
 * - Gestión inmutable del historial de grabaciones por palabra aprendida
 */

import { PersonalGlossaryEntry, VoiceNoteEntry } from '../types';

export const MAX_VOICE_NOTE_SECONDS = 15;
export const MAX_VOICE_NOTES_PER_ENTRY = 8;

const PREFERRED_AUDIO_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
  'audio/ogg;codecs=opus',
] as const;

export function isVoiceRecordingSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  );
}

export function pickSupportedAudioMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return undefined;
  }
  return PREFERRED_AUDIO_MIME_TYPES.find((mime) => MediaRecorder.isTypeSupported(mime));
}

export function formatRecordingDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatVoiceNoteTimestamp(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return 'Grabación reciente';
  }
  return parsed.toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:')) {
        resolve(reader.result);
      } else {
        reject(new Error('No se pudo serializar la nota de voz.'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('Error al leer el audio grabado.'));
    reader.readAsDataURL(blob);
  });
}

export function buildVoiceNoteEntry(input: {
  entryId: string;
  audioDataUrl: string;
  mimeType?: string;
  durationSeconds: number;
  recordedAt?: string;
}): VoiceNoteEntry {
  const recordedAt = input.recordedAt || new Date().toISOString();
  const safeDuration = Math.max(1, Math.min(MAX_VOICE_NOTE_SECONDS, Math.round(input.durationSeconds)));
  const randomSuffix = Math.random().toString(36).slice(2, 7);

  return {
    id: `vn-${Date.now()}-${randomSuffix}`,
    entryId: input.entryId,
    audioDataUrl: input.audioDataUrl,
    mimeType: input.mimeType || 'audio/webm',
    durationSeconds: safeDuration,
    recordedAt,
  };
}

export function addVoiceNoteToGlossaryEntries(
  entries: PersonalGlossaryEntry[],
  entryId: string,
  voiceNote: VoiceNoteEntry
): PersonalGlossaryEntry[] {
  return entries.map((entry) => {
    if (entry.id !== entryId) return entry;
    const existing = entry.voiceNotes || [];
    const updatedNotes = [voiceNote, ...existing].slice(0, MAX_VOICE_NOTES_PER_ENTRY);
    return {
      ...entry,
      voiceNotes: updatedNotes,
    };
  });
}

export function removeVoiceNoteFromGlossaryEntries(
  entries: PersonalGlossaryEntry[],
  entryId: string,
  voiceNoteId: string
): PersonalGlossaryEntry[] {
  return entries.map((entry) => {
    if (entry.id !== entryId) return entry;
    const existing = entry.voiceNotes || [];
    return {
      ...entry,
      voiceNotes: existing.filter((note) => note.id !== voiceNoteId),
    };
  });
}

export function countTotalVoiceNotes(entries: PersonalGlossaryEntry[]): number {
  return entries.reduce((sum, entry) => sum + (entry.voiceNotes?.length || 0), 0);
}

export function mapMicrophoneErrorEs(error: unknown): string {
  const errName =
    typeof error === 'object' && error !== null && 'name' in error
      ? String((error as { name?: unknown }).name)
      : '';

  if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
    return 'Permiso de micrófono denegado. Habilita el micrófono en tu navegador para grabar tu pronunciación.';
  }
  if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
    return 'No se detectó ningún micrófono disponible en este dispositivo.';
  }
  if (errName === 'NotReadableError' || errName === 'TrackStartError') {
    return 'El micrófono está ocupado por otra aplicación. Ciérrala e inténtalo de nuevo.';
  }
  return 'No se pudo iniciar la grabación de audio en este navegador.';
}
