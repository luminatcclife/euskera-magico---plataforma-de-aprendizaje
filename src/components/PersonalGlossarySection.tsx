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
import {
  isSpeechSupported,
  speakBasque,
  stopBasqueSpeech,
} from '../utils/speechSynthesis';
import {
  MAX_VOICE_NOTE_SECONDS,
  blobToDataUrl,
  buildVoiceNoteEntry,
  countTotalVoiceNotes,
  formatRecordingDuration,
  formatVoiceNoteTimestamp,
  isVoiceRecordingSupported,
  mapMicrophoneErrorEs,
  pickSupportedAudioMimeType,
} from '../utils/voiceNotes';
import {
  Bookmark,
  Mic,
  Play,
  Plus,
  Printer,
  Search,
  Square,
  Tag,
  Trash2,
  Volume2,
} from 'lucide-react';

interface PersonalGlossarySectionProps {
  entries: PersonalGlossaryEntry[];
  onToggleTag: (entryId: string, tag: string) => void;
  onRemoveEntry: (entryId: string) => void;
  onAddVoiceNote?: (entryId: string, voiceNote: VoiceNoteEntry) => void;
  onRemoveVoiceNote?: (entryId: string, voiceNoteId: string) => void;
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
  onExportPdf,
}) => {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [onlyWithVoiceNotes, setOnlyWithVoiceNotes] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [customTagInput, setCustomTagInput] = useState('');
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  // Estado de grabación de micrófono y reproducción histórica
  const [recordingEntryId, setRecordingEntryId] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [isSavingRecording, setIsSavingRecording] = useState<boolean>(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [playingVoiceNoteId, setPlayingVoiceNoteId] = useState<string | null>(null);

  const speechFallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordingStartedAtRef = useRef<number>(0);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  const speechSupported = isSpeechSupported();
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
      if (speechFallbackTimerRef.current) {
        clearTimeout(speechFallbackTimerRef.current);
      }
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

  const handlePlayWord = (key: string, textToSpeak: string) => {
    stopAudioPlayback();

    if (speechFallbackTimerRef.current) {
      clearTimeout(speechFallbackTimerRef.current);
      speechFallbackTimerRef.current = null;
    }

    if (speakingKey === key) {
      stopBasqueSpeech();
      setSpeakingKey(null);
      return;
    }

    setSpeakingKey(key);
    const started = speakBasque(textToSpeak, () => {
      if (speechFallbackTimerRef.current) {
        clearTimeout(speechFallbackTimerRef.current);
        speechFallbackTimerRef.current = null;
      }
      setSpeakingKey((prev) => (prev === key ? null : prev));
    });

    if (!started) {
      setSpeakingKey(null);
      return;
    }

    // Respaldo por si el motor de voz del navegador no dispara onend en entornos sin audio
    speechFallbackTimerRef.current = setTimeout(() => {
      setSpeakingKey((prev) => (prev === key ? null : prev));
    }, 5000);
  };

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
    setSpeakingKey(null);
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
    setSpeakingKey(null);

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
  const totalVoiceNotes = useMemo(() => countTotalVoiceNotes(entries), [entries]);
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

  return (
    <section
      aria-label="Glosario personal guardado desde clase"
      className="bg-white border border-[#E4DFD5] rounded-xl p-6 space-y-5 shadow-xs"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#2D5D46] flex items-center gap-1.5">
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Hiztegi pertsonala · Capturado en clase</span>
          </div>
          <h3 className="font-display text-xl font-bold text-[#1C1B1A] tabular-nums">
            Glosario Personal ({entries.length} palabras guardadas
            {totalVoiceNotes > 0 ? ` · ${totalVoiceNotes} notas de voz` : ''})
          </h3>
          <p className="text-xs text-[#66625C]">
            Filtra por etiqueta temática, escucha el modelo en euskera, graba tu propia pronunciación con el micrófono o exporta tu ficha A4.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#66625C] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrar palabras guardadas..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#FBF9F4] border border-[#C4BCAD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D5D46] text-[#1C1B1A]"
            />
          </div>

          {onExportPdf && (
            <button
              type="button"
              onClick={() => onExportPdf(filteredEntries, activeTag, searchQuery)}
              aria-label="Exportar glosario personal a ficha de estudio PDF A4"
              title="Abrir vista previa A4 para imprimir o guardar como PDF"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#1C1B1A] hover:bg-[#2D5D46] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                Exportar ficha PDF (A4)
                {filteredEntries.length !== entries.length ? ` (${filteredEntries.length})` : ''}
              </span>
            </button>
          )}
        </div>
      </div>

      {micError && (
        <div
          role="alert"
          className="p-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-lg flex items-center justify-between gap-3 text-xs text-[#C04A38]"
        >
          <span>{micError}</span>
          <button
            type="button"
            onClick={() => setMicError(null)}
            className="text-[11px] font-semibold underline shrink-0"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Filtros por etiqueta del Glosario Personal */}
      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#E4DFD5]">
        <span className="text-xs font-medium text-[#66625C] flex items-center gap-1 mr-1">
          <Tag className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Etiquetas:</span>
        </span>

        <button
          type="button"
          onClick={() => {
            setActiveTag(null);
            setOnlyWithVoiceNotes(false);
          }}
          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
            activeTag === null && !onlyWithVoiceNotes
              ? 'bg-[#1C1B1A] text-white font-semibold'
              : 'bg-[#EFECE4] text-[#1C1B1A] hover:bg-[#E4DFD5]'
          }`}
        >
          Todas ({entries.length})
        </button>

        {tagCounts.map(({ tag, count }) => {
          const isSelected = activeTag === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(isSelected ? null : tag)}
              aria-pressed={isSelected}
              className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors ${
                isSelected
                  ? 'bg-[#2D5D46] text-white font-semibold'
                  : 'bg-[#FBF9F4] border border-[#C4BCAD] text-[#1C1B1A] hover:border-[#2D5D46]'
              }`}
            >
              #{tag} ({count})
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setOnlyWithVoiceNotes((prev) => !prev)}
          aria-pressed={onlyWithVoiceNotes}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ml-auto sm:ml-1 tabular-nums ${
            onlyWithVoiceNotes
              ? 'bg-[#C04A38] text-white font-semibold'
              : 'bg-[#FBF9F4] border border-[#C4BCAD] text-[#1C1B1A] hover:border-[#C04A38]'
          }`}
        >
          <Mic className="w-3 h-3" aria-hidden="true" />
          <span>Con grabaciones ({entriesWithVoiceNotesCount})</span>
        </button>
      </div>

      {/* Rejilla de palabras del Glosario Personal */}
      {filteredEntries.length === 0 ? (
        <div className="p-6 bg-[#FBF9F4] border border-dashed border-[#C4BCAD] rounded-xl text-center space-y-1 text-xs text-[#66625C]">
          <p className="font-semibold text-[#1C1B1A]">
            {entries.length === 0
              ? 'Tu glosario está vacío por ahora.'
              : 'No hay palabras en tu glosario para este filtro.'}
          </p>
          <p>
            {entries.length === 0
              ? 'Guarda palabras con 1 clic desde el chat del aula y aparecerán aquí.'
              : 'Guarda palabras con 1 clic desde el chat del aula o limpia la etiqueta seleccionada.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEntries.map((entry) => {
            const wordSpeechKey = `word-${entry.id}`;
            const exampleSpeechKey = `example-${entry.id}`;
            const isSpeakingWord = speakingKey === wordSpeechKey;
            const isSpeakingExample = speakingKey === exampleSpeechKey;
            const isRecordingThis = recordingEntryId === entry.id;
            const isAnotherRecording = Boolean(recordingEntryId && recordingEntryId !== entry.id);
            const voiceNotes = entry.voiceNotes || [];

            return (
              <article
                key={entry.id}
                className="p-4 bg-[#FBF9F4] border border-[#E4DFD5] rounded-xl flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-serif text-lg font-bold text-[#1C1B1A] leading-snug">
                        {entry.wordEu}
                      </h4>
                      {entry.pronunciation && (
                        <div className="text-[11px] font-mono text-[#66625C]">
                          {entry.pronunciation}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={!speechSupported}
                        onClick={() => handlePlayWord(wordSpeechKey, entry.wordEu)}
                        aria-pressed={isSpeakingWord}
                        aria-label={`Escuchar pronunciación de ${entry.wordEu}`}
                        title={
                          speechSupported
                            ? isSpeakingWord
                              ? 'Detener reproducción'
                              : 'Escuchar pronunciación con síntesis de voz'
                            : 'Síntesis de voz no disponible en este navegador'
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${
                          isSpeakingWord
                            ? 'bg-[#C04A38] border-[#C04A38] text-white'
                            : 'bg-white border-[#C4BCAD] text-[#1C1B1A] hover:border-[#C04A38] hover:text-[#C04A38]'
                        }`}
                      >
                        {isSpeakingWord ? (
                          <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{isSpeakingWord ? 'Detener' : 'Escuchar'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveEntry(entry.id)}
                        className="p-1.5 rounded-lg text-[#66625C] hover:text-[#C04A38] hover:bg-white transition-colors"
                        title="Eliminar de mi glosario"
                        aria-label={`Eliminar ${entry.wordEu}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs font-medium text-[#C04A38]">{entry.translationEs}</p>

                  {entry.exampleEu && (
                    <div className="text-xs text-[#1C1B1A] bg-white border border-[#E4DFD5] rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2">
                      <p className="italic leading-relaxed">«{entry.exampleEu}»</p>
                      {speechSupported && (
                        <button
                          type="button"
                          onClick={() => handlePlayWord(exampleSpeechKey, entry.exampleEu!)}
                          aria-label={`Escuchar ejemplo: ${entry.exampleEu}`}
                          title={isSpeakingExample ? 'Detener ejemplo' : 'Escuchar frase de ejemplo'}
                          className={`p-1 rounded transition-colors shrink-0 ${
                            isSpeakingExample
                              ? 'text-[#C04A38] bg-[#FEF2F2]'
                              : 'text-[#66625C] hover:text-[#C04A38]'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )}

                  {/* Grabador de notas de voz e historial de pronunciación */}
                  <div className="p-2.5 bg-white border border-[#E4DFD5] rounded-lg space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#1C1B1A] flex items-center gap-1.5 tabular-nums">
                        <Mic className="w-3.5 h-3.5 text-[#2D5D46]" aria-hidden="true" />
                        <span>
                          Notas de voz {voiceNotes.length > 0 ? `(${voiceNotes.length})` : ''}
                        </span>
                      </span>

                      {isRecordingThis ? (
                        <button
                          type="button"
                          onClick={handleStopRecording}
                          aria-label={`Detener grabación de voz para ${entry.wordEu}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#C04A38] hover:bg-[#A83827] text-white text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums"
                        >
                          <span className="w-2 h-2 rounded-full bg-white animate-pulse" aria-hidden="true" />
                          <Square className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                          <span>
                            Detener ({formatRecordingDuration(recordingSeconds)} /{' '}
                            {formatRecordingDuration(MAX_VOICE_NOTE_SECONDS)})
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!micSupported || isAnotherRecording || isSavingRecording}
                          onClick={() => handleStartRecording(entry.id)}
                          aria-label={`Grabar nota de voz para ${entry.wordEu}`}
                          title={
                            !micSupported
                              ? 'Grabación de micrófono no disponible en este navegador'
                              : isAnotherRecording
                                ? 'Detén la grabación activa antes de iniciar otra'
                                : 'Grabar breve nota de voz (máx. 15 s) para practicar pronunciación'
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#C4BCAD] bg-[#FBF9F4] hover:border-[#2D5D46] hover:text-[#2D5D46] text-[11px] font-semibold text-[#1C1B1A] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Mic className="w-3 h-3" aria-hidden="true" />
                          <span>Grabar voz</span>
                        </button>
                      )}
                    </div>

                    {voiceNotes.length > 0 ? (
                      <ul
                        aria-label={`Grabaciones históricas de ${entry.wordEu}`}
                        className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5"
                      >
                        {voiceNotes.map((note, idx) => {
                          const isPlaying = playingVoiceNoteId === note.id;
                          const attemptNumber = voiceNotes.length - idx;
                          return (
                            <li
                              key={note.id}
                              className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-md bg-[#FBF9F4] border border-[#E4DFD5] text-[11px]"
                            >
                              <button
                                type="button"
                                onClick={() => handleTogglePlayVoiceNote(note)}
                                aria-pressed={isPlaying}
                                aria-label={
                                  isPlaying
                                    ? `Detener grabación ${attemptNumber} de ${entry.wordEu}`
                                    : `Reproducir grabación ${attemptNumber} de ${entry.wordEu}`
                                }
                                className="flex items-center gap-1.5 min-w-0 flex-1 text-left group"
                              >
                                <span
                                  className={`w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors ${
                                    isPlaying
                                      ? 'bg-[#C04A38] text-white'
                                      : 'bg-white border border-[#C4BCAD] text-[#1C1B1A] group-hover:border-[#2D5D46] group-hover:text-[#2D5D46]'
                                  }`}
                                >
                                  {isPlaying ? (
                                    <Square className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                                  ) : (
                                    <Play className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                                  )}
                                </span>

                                <span className="truncate text-[#1C1B1A] font-medium">
                                  Intento #{attemptNumber} ·{' '}
                                  <span className="text-[#66625C] font-normal">
                                    {formatVoiceNoteTimestamp(note.recordedAt)}
                                  </span>
                                </span>
                              </button>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="font-mono text-[10px] text-[#66625C] tabular-nums">
                                  {formatRecordingDuration(note.durationSeconds)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (playingVoiceNoteId === note.id) {
                                      stopAudioPlayback();
                                    }
                                    onRemoveVoiceNote?.(entry.id, note.id);
                                  }}
                                  aria-label={`Eliminar grabación ${attemptNumber} de ${entry.wordEu}`}
                                  title="Eliminar nota de voz"
                                  className="p-0.5 text-[#66625C] hover:text-[#C04A38] transition-colors"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-[11px] text-[#66625C]">
                        Graba tu voz para guardar un historial de práctica y compararlo con la pronunciación guía.
                      </p>
                    )}
                  </div>
                </div>

                {/* Etiquetas editables */}
                <div className="pt-2 border-t border-[#E4DFD5] space-y-2">
                  <div className="flex flex-wrap items-center gap-1">
                    {entry.tags.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setActiveTag((prev) => (prev === t ? null : t))}
                        className="px-2 py-0.5 rounded bg-[#EFECE4] hover:bg-[#E4DFD5] text-[11px] font-mono text-[#1C1B1A] transition-colors"
                        title={`Filtrar por #${t}`}
                      >
                        #{t}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() =>
                        setEditingEntryId((prev) => (prev === entry.id ? null : entry.id))
                      }
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border border-[#C4BCAD] bg-white hover:border-[#2D5D46] text-[10px] font-medium text-[#66625C] hover:text-[#2D5D46]"
                      title="Editar etiquetas"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Etiqueta</span>
                    </button>
                  </div>

                  {editingEntryId === entry.id && (
                    <div className="p-2 bg-white border border-[#C4BCAD] rounded-lg space-y-2">
                      <div className="flex flex-wrap gap-1">
                        {PRESET_GLOSSARY_TAGS.map((preset) => {
                          const has = entry.tags.includes(preset);
                          return (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => onToggleTag(entry.id, preset)}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                                has
                                  ? 'bg-[#2D5D46] text-white font-semibold'
                                  : 'bg-[#FBF9F4] border border-[#E4DFD5] text-[#66625C]'
                              }`}
                            >
                              {has ? '✓ ' : '+ '}#{preset}
                            </button>
                          );
                        })}
                      </div>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleAddCustomTag(entry.id);
                        }}
                        className="flex items-center gap-1"
                      >
                        <input
                          type="text"
                          value={customTagInput}
                          onChange={(e) => setCustomTagInput(e.target.value)}
                          placeholder="Etiqueta nueva..."
                          className="flex-1 px-2 py-1 text-[11px] bg-[#FBF9F4] border border-[#C4BCAD] rounded focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="px-2 py-1 text-[11px] font-semibold bg-[#1C1B1A] text-white rounded"
                        >
                          Añadir
                        </button>
                      </form>
                    </div>
                  )}

                  <div className="text-[10px] text-[#66625C] truncate">
                    Origen: {entry.lessonTopic}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

