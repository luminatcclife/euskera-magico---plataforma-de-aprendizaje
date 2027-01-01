/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PersonalGlossaryEntry, VoiceNoteEntry } from '../types';
import {
  PRESET_GLOSSARY_TAGS,
  filterPersonalGlossary,
  getGlossaryTagCounts,
} from '../utils/personalGlossary';
import { stopBasqueSpeech } from '../utils/speechSynthesis';
import {
  MAX_VOICE_NOTE_SECONDS,
  blobToDataUrl,
  buildVoiceNoteEntry,
  formatRecordingDuration,
  formatVoiceNoteTimestamp,
  isVoiceRecordingSupported,
  mapMicrophoneErrorEs,
  pickSupportedAudioMimeType,
} from '../utils/voiceNotes';
import { Mic, Play, Printer, Search, Square, Trash2 } from 'lucide-react';
import { Disclosure, SpeakButton } from './ClassroomShared';
import { LINK_BUTTON, PRIMARY_BUTTON, SPEAK_BUTTON, filterPill } from './platStyles';

/** Las etiquetas de la app se guardan en euskera; aquí se dicen en castellano. Las propias, tal cual. */
const TAG_LABELS: Record<string, string> = {
  ergatibo: 'marca -k',
  aditza: 'verbos',
  agurrak: 'saludos',
  zenbakiak: 'números',
  egunerokoa: 'día a día',
  klasea: 'de clase',
};
const tagLabel = (tag: string) => TAG_LABELS[tag] ?? tag;

interface PersonalGlossarySectionProps {
  entries: PersonalGlossaryEntry[];
  onToggleTag: (entryId: string, tag: string) => void;
  onRemoveEntry: (entryId: string) => void;
  onAddVoiceNote?: (entryId: string, voiceNote: VoiceNoteEntry) => void;
  onRemoveVoiceNote?: (entryId: string, voiceNoteId: string) => void;
  onOpenStudy: () => void;
  onExportPdf?: (
    filteredEntries: PersonalGlossaryEntry[],
    activeTag: string | null,
    searchQuery: string
  ) => void;
}

export const PersonalGlossarySection: React.FC<PersonalGlossarySectionProps> = ({
  entries,
  onToggleTag,
  onRemoveEntry,
  onAddVoiceNote,
  onRemoveVoiceNote,
  onOpenStudy,
  onExportPdf,
}) => {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [onlyWithVoiceNotes, setOnlyWithVoiceNotes] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [customTagInput, setCustomTagInput] = useState('');

  // Estado de grabación de micrófono y reproducción histórica
  const [recordingEntryId, setRecordingEntryId] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [isSavingRecording, setIsSavingRecording] = useState<boolean>(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [playingVoiceNoteId, setPlayingVoiceNoteId] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordingStartedAtRef = useRef<number>(0);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  const micSupported = isVoiceRecordingSupported();

  const stopAudioPlayback = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
      audioPlayerRef.current = null;
    }
    setPlayingVoiceNoteId(null);
  };

  const cleanupRecorderResources = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
  };

  useEffect(() => {
    return () => {
      stopBasqueSpeech();
      stopAudioPlayback();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.onstop = null;
          mediaRecorderRef.current.stop();
        } catch {
          // Ignorar errores al desmontar
        }
      }
      cleanupRecorderResources();
    };
  }, []);

  const handleStopRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
  };

  const handleStartRecording = async (entryId: string) => {
    if (!micSupported) {
      setMicError('Tu navegador no permite grabar audio con el micrófono.');
      return;
    }
    if (recordingEntryId || isSavingRecording) {
      return;
    }

    setMicError(null);
    stopBasqueSpeech();
    stopAudioPlayback();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = pickSupportedAudioMimeType();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      mediaStreamRef.current = stream;
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      recordingStartedAtRef.current = Date.now();

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const elapsedSec = Math.max(
          1,
          Math.round((Date.now() - recordingStartedAtRef.current) / 1000)
        );
        const mimeType = recorder.mimeType || preferredMime || 'audio/webm';
        const blob = new Blob(audioChunksRef.current, { type: mimeType });

        cleanupRecorderResources();
        setRecordingEntryId(null);
        setRecordingSeconds(0);

        if (blob.size === 0) {
          setMicError('No se capturó audio en la grabación. Inténtalo de nuevo.');
          return;
        }

        setIsSavingRecording(true);
        try {
          const dataUrl = await blobToDataUrl(blob);
          const note = buildVoiceNoteEntry({
            entryId,
            audioDataUrl: dataUrl,
            mimeType,
            durationSeconds: elapsedSec,
          });
          onAddVoiceNote?.(entryId, note);
        } catch (err) {
          setMicError(mapMicrophoneErrorEs(err));
        } finally {
          setIsSavingRecording(false);
        }
      };

      recorder.onerror = () => {
        cleanupRecorderResources();
        setRecordingEntryId(null);
        setRecordingSeconds(0);
        setMicError('Ocurrió un problema técnico durante la grabación de voz.');
      };

      setRecordingEntryId(entryId);
      setRecordingSeconds(0);
      recorder.start();

      recordingTimerRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - recordingStartedAtRef.current) / 1000);
        setRecordingSeconds(elapsed);
        if (elapsed >= MAX_VOICE_NOTE_SECONDS && recorder.state !== 'inactive') {
          recorder.stop();
        }
      }, 250);
    } catch (error) {
      cleanupRecorderResources();
      setRecordingEntryId(null);
      setRecordingSeconds(0);
      setMicError(mapMicrophoneErrorEs(error));
    }
  };

  const handleTogglePlayVoiceNote = (note: VoiceNoteEntry) => {
    stopBasqueSpeech();

    if (playingVoiceNoteId === note.id) {
      stopAudioPlayback();
      return;
    }

    stopAudioPlayback();
    try {
      const audio = new Audio(note.audioDataUrl);
      audioPlayerRef.current = audio;
      setPlayingVoiceNoteId(note.id);

      audio.onended = () => {
        if (audioPlayerRef.current === audio) {
          audioPlayerRef.current = null;
        }
        setPlayingVoiceNoteId((prev) => (prev === note.id ? null : prev));
      };
      audio.onerror = () => {
        if (audioPlayerRef.current === audio) {
          audioPlayerRef.current = null;
        }
        setPlayingVoiceNoteId((prev) => (prev === note.id ? null : prev));
        setMicError('No se pudo reproducir esta nota de voz guardada.');
      };

      const playResult = audio.play();
      if (playResult && typeof playResult.catch === 'function') {
        playResult.catch(() => {
          setPlayingVoiceNoteId((prev) => (prev === note.id ? null : prev));
        });
      }
    } catch {
      setPlayingVoiceNoteId(null);
      setMicError('No se pudo reproducir esta nota de voz guardada.');
    }
  };

  const tagCounts = useMemo(() => getGlossaryTagCounts(entries), [entries]);
  const entriesWithVoiceNotesCount = useMemo(
    () => entries.filter((e) => (e.voiceNotes?.length || 0) > 0).length,
    [entries]
  );

  const filteredEntries = useMemo(() => {
    const base = filterPersonalGlossary(entries, activeTag, searchQuery);
    return onlyWithVoiceNotes
      ? base.filter((entry) => (entry.voiceNotes?.length || 0) > 0)
      : base;
  }, [entries, activeTag, searchQuery, onlyWithVoiceNotes]);

  const handleAddCustomTag = (entryId: string) => {
    const clean = customTagInput.trim().toLowerCase().replace(/^#/, '');
    if (!clean) return;
    onToggleTag(entryId, clean);
    setCustomTagInput('');
    setEditingEntryId(null);
  };

  if (entries.length === 0) {
    return (
      <section className="bg-plat-raised rounded-[28px] shadow-plat-card p-6 space-y-4 max-w-xl">
        <p className="text-[17px] leading-[26px]">
          Todavía no has guardado ninguna palabra. En la clase, pulsa «Guardar» junto a la que quieras tener a mano y la
          encontrarás aquí.
        </p>
        <p className="text-[17px] leading-[26px]">Las palabras de cada clase terminada están también en Estudiar.</p>
        <button type="button" onClick={onOpenStudy} className={PRIMARY_BUTTON}>
          Ir a Estudiar
        </button>
      </section>
    );
  }

  return (
    <section aria-label="Palabras guardadas" className="space-y-4 lg:space-y-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <label className="relative w-full sm:w-80">
          <span className="sr-only">Buscar en tus palabras</span>
          <Search className="w-5 h-5 text-plat-muted absolute left-4 top-3.5" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar una palabra"
            className="w-full min-h-12 pl-12 pr-4 text-[17px] bg-plat-raised border-2 border-plat-line-strong rounded-2xl focus:outline-none focus:border-plat-menta-strong"
          />
        </label>
        {onExportPdf && (
          <button
            type="button"
            onClick={() => onExportPdf(filteredEntries, activeTag, searchQuery)}
            className={`${LINK_BUTTON} inline-flex items-center gap-2`}
          >
            <Printer className="w-5 h-5" aria-hidden="true" />
            {filteredEntries.length === entries.length
              ? 'Hoja para imprimir'
              : `Imprimir las ${filteredEntries.length} que ves`}
          </button>
        )}
      </div>

      <div role="group" aria-label="Qué palabras ver" className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={activeTag === null && !onlyWithVoiceNotes}
          onClick={() => {
            setActiveTag(null);
            setOnlyWithVoiceNotes(false);
          }}
          className={filterPill(activeTag === null && !onlyWithVoiceNotes)}
        >
          Todas ({entries.length})
        </button>
        {tagCounts.map(({ tag, count }) => (
          <button
            key={tag}
            type="button"
            aria-pressed={activeTag === tag}
            onClick={() => setActiveTag(activeTag === tag ? null : tag)}
            className={filterPill(activeTag === tag)}
          >
            {tagLabel(tag)} ({count})
          </button>
        ))}
        {entriesWithVoiceNotesCount > 0 && (
          <button
            type="button"
            aria-pressed={onlyWithVoiceNotes}
            onClick={() => setOnlyWithVoiceNotes((prev) => !prev)}
            className={filterPill(onlyWithVoiceNotes)}
          >
            Con tu voz ({entriesWithVoiceNotesCount})
          </button>
        )}
      </div>

      {micError && (
        <div
          role="alert"
          className="p-4 bg-plat-sun-tint border-2 border-dashed border-plat-warning rounded-[20px] flex items-center justify-between gap-3 text-[17px]"
        >
          <span>{micError}</span>
          <button type="button" onClick={() => setMicError(null)} className={LINK_BUTTON}>
            Cerrar
          </button>
        </div>
      )}

      {filteredEntries.length === 0 ? (
        <p className="text-[17px] leading-[26px]">Ninguna de tus palabras coincide con lo que buscas.</p>
      ) : (
        <ul className="grid gap-3 lg:gap-5 md:grid-cols-2 xl:grid-cols-3 items-start">
          {filteredEntries.map((entry) => {
            const isRecordingThis = recordingEntryId === entry.id;
            const voiceNotes = entry.voiceNotes || [];
            return (
              <li
                key={entry.id}
                className="bg-plat-raised rounded-[20px] lg:rounded-[28px] shadow-plat-card p-4 lg:p-5 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <SpeakButton text={entry.wordEu} className={SPEAK_BUTTON} />
                  <div className="min-w-0 flex-1">
                    <h2 lang="eu" className="font-rounded font-medium text-[22px] leading-7 break-words">
                      {entry.wordEu}
                    </h2>
                    <p className="text-[17px] leading-6">{entry.translationEs}</p>
                    {entry.pronunciation && (
                      <p className="text-[15px] leading-[22px] text-plat-muted">Se lee {entry.pronunciation}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveEntry(entry.id)}
                    className="w-11 h-11 -mr-2 -mt-1 shrink-0 flex items-center justify-center rounded-full text-plat-muted hover:bg-plat-sunken hover:text-plat-ink"
                    aria-label={`Quitar «${entry.wordEu}» de tus palabras`}
                  >
                    <Trash2 className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>

                {entry.exampleEu && (
                  <div className="flex items-center gap-1 text-[17px] leading-6">
                    <p lang="eu" className="min-w-0 flex-1 italic">
                      {entry.exampleEu}
                    </p>
                    <SpeakButton text={entry.exampleEu} className="w-11 h-11" />
                  </div>
                )}

                {micSupported && (
                  <Disclosure summary={voiceNotes.length > 0 ? `Tu voz (${voiceNotes.length})` : 'Grabar tu voz'}>
                    <p className="text-[15px] leading-[22px]">
                      Grábate diciéndola y compárate con el audio. Se guarda solo en este navegador.
                    </p>
                    {isRecordingThis ? (
                      <button
                        type="button"
                        onClick={handleStopRecording}
                        className="inline-flex items-center gap-2 min-h-11 px-4 rounded-2xl bg-plat-menta text-plat-ink text-[15px] font-bold tabular-nums"
                      >
                        <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                        Parar · {formatRecordingDuration(recordingSeconds)}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={recordingEntryId !== null || isSavingRecording}
                        onClick={() => handleStartRecording(entry.id)}
                        className="inline-flex items-center gap-2 min-h-11 px-4 rounded-2xl border-2 border-plat-line-strong bg-plat-raised text-[15px] font-bold disabled:opacity-50"
                      >
                        <Mic className="w-4 h-4" aria-hidden="true" />
                        Grabarme
                      </button>
                    )}
                    {voiceNotes.length > 0 && (
                      <ul aria-label={`Tus grabaciones de «${entry.wordEu}»`} className="divide-y divide-plat-line">
                        {voiceNotes.map((note, index) => {
                          const isPlaying = playingVoiceNoteId === note.id;
                          const attempt = voiceNotes.length - index;
                          return (
                            <li key={note.id} className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => handleTogglePlayVoiceNote(note)}
                                aria-label={`${isPlaying ? 'Parar' : 'Escuchar'} la grabación ${attempt}`}
                                className="min-h-11 flex-1 flex items-center gap-2 text-left text-[15px]"
                              >
                                {isPlaying ? (
                                  <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                                ) : (
                                  <Play className="w-4 h-4" aria-hidden="true" />
                                )}
                                {formatVoiceNoteTimestamp(note.recordedAt)}
                                <span className="text-plat-muted">{formatRecordingDuration(note.durationSeconds)}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (isPlaying) stopAudioPlayback();
                                  onRemoveVoiceNote?.(entry.id, note.id);
                                }}
                                aria-label={`Borrar la grabación ${attempt}`}
                                className="w-11 h-11 flex items-center justify-center text-plat-muted hover:text-plat-ink"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </Disclosure>
                )}

                <div>
                  <p className="text-[15px] leading-[22px] text-plat-muted">
                    {entry.tags.map(tagLabel).join(', ') || 'Sin etiquetas'}{' '}
                    <button
                      type="button"
                      aria-expanded={editingEntryId === entry.id}
                      onClick={() => {
                        setCustomTagInput('');
                        setEditingEntryId((prev) => (prev === entry.id ? null : entry.id));
                      }}
                      className={LINK_BUTTON}
                    >
                      {editingEntryId === entry.id ? 'Listo' : 'Cambiar'}
                    </button>
                  </p>
                  {editingEntryId === entry.id && (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        {[...new Set([...PRESET_GLOSSARY_TAGS, ...entry.tags])].map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            aria-pressed={entry.tags.includes(tag)}
                            onClick={() => onToggleTag(entry.id, tag)}
                            className={filterPill(entry.tags.includes(tag))}
                          >
                            {tagLabel(tag)}
                          </button>
                        ))}
                      </div>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleAddCustomTag(entry.id);
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          aria-label="Etiqueta nueva"
                          value={customTagInput}
                          onChange={(e) => setCustomTagInput(e.target.value)}
                          placeholder="Etiqueta nueva"
                          className="min-w-0 flex-1 min-h-11 px-3 text-base bg-plat-raised border-2 border-plat-line-strong rounded-xl focus:outline-none focus:border-plat-menta-strong"
                        />
                        <button
                          type="submit"
                          className="min-h-11 px-4 rounded-xl border-2 border-plat-line-strong text-[15px] font-bold"
                        >
                          Añadir
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
