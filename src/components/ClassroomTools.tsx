/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Herramientas de acceso rápido del aula (analisis_psicopedagogico.md, 4.4). Están plegadas y
 * solo se abre una a la vez, para que la actividad central siga siendo lo principal.
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCheck,
  ClipboardList,
  FileEdit,
  HelpCircle,
  Mic,
  MessageSquareText,
  Printer,
  Search,
  SpellCheck,
  Square,
  Table2,
  Check,
  BookmarkPlus,
  LucideIcon,
} from 'lucide-react';
import {
  ClassDoubt,
  CollectedCorrection,
  ISSUE_PROMPTS,
  getCorrectionSecondHint,
} from '../utils/classSession';
import { ClassLesson, ClassPhaseId, RuleCard } from '../utils/lessons/types';
import { analyzeSentence, numberToEuskera, SentenceAnalysis } from '../utils/euskeraGrammar';
import { OFFICIAL_BATUA_DICTIONARY } from '../utils/dictionaryData';
import {
  MAX_VOICE_NOTE_SECONDS,
  formatRecordingDuration,
  isVoiceRecordingSupported,
  mapMicrophoneErrorEs,
  pickSupportedAudioMimeType,
} from '../utils/voiceNotes';
import { comparePronunciation, findTrickySounds, toReadingGuide, transcribeText } from '../utils/euskeraPhonetics';
import { Disclosure, Notice, NoticeChip, SpeakButton, useBasqueDictation } from './ClassroomShared';

export type ClassToolId =
  | 'vocabulario'
  | 'regla'
  | 'tablas'
  | 'comprobar'
  | 'frases'
  | 'grabadora'
  | 'apuntes'
  | 'duda'
  | 'correcciones';

export const CLASS_TOOLS: { id: ClassToolId; label: string; icon: LucideIcon }[] = [
  { id: 'vocabulario', label: 'Vocabulario', icon: BookOpen },
  { id: 'regla', label: 'Ficha de la regla', icon: ClipboardList },
  { id: 'tablas', label: 'Tablas', icon: Table2 },
  { id: 'comprobar', label: 'Comprobar mi frase', icon: SpellCheck },
  { id: 'frases', label: 'Frases útiles', icon: MessageSquareText },
  { id: 'grabadora', label: 'Grabadora', icon: Mic },
  { id: 'apuntes', label: 'Apuntes', icon: FileEdit },
  { id: 'duda', label: 'Duda para luego', icon: HelpCircle },
  { id: 'correcciones', label: 'Mis correcciones de hoy', icon: CheckCheck },
];

/** Solo miran la marca -k y los números: fuera de las clases que los trabajan, distraen o confunden. */
const ERGATIVE_TOOLS: ClassToolId[] = ['tablas', 'comprobar'];

export interface SaveWordInput {
  wordEu: string;
  translationEs: string;
  exampleEu?: string;
  pronunciation?: string;
  category?: string;
}

interface ClassroomToolsProps {
  lesson: ClassLesson;
  openToolId: ClassToolId | null;
  onToggleTool: (id: ClassToolId) => void;
  phaseId: ClassPhaseId;
  isWordSaved: (wordEu: string) => boolean;
  onSaveWord: (input: SaveWordInput) => void;
  notes: string;
  onChangeNotes: (value: string) => void;
  onPrintDiary: () => void;
  onInsertPhrase: (text: string) => void;
  draft: string;
  doubts: ClassDoubt[];
  onAddDoubt: (text: string) => void;
  corrections: CollectedCorrection[];
  practiceReview: { id: string; promptEs: string; solution: string }[];
}

const SaveWordButton: React.FC<{ saved: boolean; onSave: () => void; word: string }> = ({ saved, onSave, word }) => (
  <button
    type="button"
    onClick={onSave}
    disabled={saved}
    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-sm transition-colors shrink-0 ${
      saved ? 'text-[#2D5D46] font-semibold' : 'text-[#66625C] hover:text-[#2D5D46] hover:bg-[#F0FDF4]'
    }`}
    aria-label={saved ? `${word}: guardada en el glosario` : `Guardar ${word} en el glosario`}
  >
    {saved ? <Check className="w-4 h-4" aria-hidden="true" /> : <BookmarkPlus className="w-4 h-4" aria-hidden="true" />}
    <span>{saved ? 'Guardada' : 'Guardar'}</span>
  </button>
);

/* ---------------- Vocabulario ---------------- */

const VocabularyTool: React.FC<Pick<ClassroomToolsProps, 'lesson' | 'isWordSaved' | 'onSaveWord'>> = ({
  lesson: { vocabulary },
  isWordSaved,
  onSaveWord,
}) => {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const lesson = vocabulary.filter((w) => !q || w.eu.includes(q) || w.es.toLowerCase().includes(q));
  const dictionary = q
    ? OFFICIAL_BATUA_DICTIONARY.filter(
        (d) => d.wordEu.toLowerCase().includes(q) || d.wordEs.toLowerCase().includes(q)
      ).slice(0, 8)
    : [];
  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="w-4 h-4 text-[#66625C] absolute left-3 top-2.5" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar en la lección y el diccionario"
          aria-label="Buscar palabra"
          className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#C4BCAD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]"
        />
      </div>
      <ul className="divide-y divide-[#E4DFD5]">
        {lesson.map((w) => (
          <li key={w.eu} className="py-1.5 flex items-center justify-between gap-2">
            <span className="min-w-0">
              <span className="font-serif font-semibold text-[#1C1B1A]" lang="eu">
                {w.eu}
              </span>{' '}
              <span className="text-sm text-[#66625C]">· {w.es}</span>
            </span>
            <span className="flex items-center">
              <SpeakButton text={w.eu} />
              <SaveWordButton
                word={w.eu}
                saved={isWordSaved(w.eu)}
                onSave={() => onSaveWord({ wordEu: w.eu, translationEs: w.es })}
              />
            </span>
          </li>
        ))}
        {dictionary.map((d) => (
          <li key={d.id} className="py-1.5 flex items-center justify-between gap-2">
            <span className="min-w-0">
              <span className="font-serif font-semibold text-[#1C1B1A]" lang="eu">
                {d.wordEu}
              </span>{' '}
              <span className="text-sm text-[#66625C]">· {d.wordEs}</span>
              <span className="block text-sm text-[#66625C] italic" lang="eu">
                {d.exampleEu}
              </span>
            </span>
            <span className="flex items-center">
              <SpeakButton text={d.wordEu} />
              <SaveWordButton
                word={d.wordEu}
                saved={isWordSaved(d.wordEu)}
                onSave={() =>
                  onSaveWord({
                    wordEu: d.wordEu,
                    translationEs: d.wordEs,
                    exampleEu: d.exampleEu,
                    pronunciation: d.pron,
                    category: d.category,
                  })
                }
              />
            </span>
          </li>
        ))}
      </ul>
      {q && lesson.length === 0 && dictionary.length === 0 && (
        <p className="text-sm text-[#66625C]">No hay resultados para «{query}».</p>
      )}
    </div>
  );
};

/* ---------------- Ficha de la regla ---------------- */

export const RuleTool: React.FC<{ card: RuleCard }> = ({ card }) => (
  <div className="space-y-3">
    <p className="text-sm font-semibold text-[#1C1B1A]">{card.titleEs}</p>
    <ul className="space-y-2">
      {card.points.map((point) => (
        <li key={point.labelEs} className="p-3 bg-white border border-[#E4DFD5] rounded-xl space-y-1">
          <p className="text-sm font-semibold text-[#1C1B1A]">{point.labelEs}</p>
          <p className="font-serif text-base text-[#1C1B1A] flex items-center justify-between gap-2" lang="eu">
            {point.exampleEu}
            <SpeakButton text={point.exampleEu} />
          </p>
          <p className="text-sm text-[#66625C]">{point.detailEs}</p>
        </li>
      ))}
    </ul>
    <table className="w-full text-sm">
      <caption className="sr-only">{card.formsCaptionEs}</caption>
      <tbody className="divide-y divide-[#E4DFD5]">
        {card.forms.map((form) => (
          <tr key={form.caseEs}>
            <th scope="row" className="py-1.5 pr-2 text-left font-normal text-[#66625C]">
              {form.caseEs}
            </th>
            <td className="py-1.5 font-serif text-[#1C1B1A]" lang="eu">
              {form.exampleEu}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    <Disclosure summary="Explicación ampliada">
      {card.extendedEs.map((paragraph) => (
        <p key={paragraph} className="leading-relaxed">
          {paragraph}
        </p>
      ))}
    </Disclosure>
  </div>
);

/* ---------------- Tablas ---------------- */

const PERSONS = [
  { es: 'yo', nor: 'ni naiz', nork: 'nik dut' },
  { es: 'tú', nor: 'zu zara', nork: 'zuk duzu' },
  { es: 'él, ella', nor: 'hura da', nork: 'hark du' },
  { es: 'nosotros/as', nor: 'gu gara', nork: 'guk dugu' },
  { es: 'vosotros/as', nor: 'zuek zarete', nork: 'zuek duzue' },
  { es: 'ellos, ellas', nor: 'haiek dira', nork: 'haiek dute' },
];

const ERGATIVE_FORMS = [
  { es: 'Nombre tras vocal', eu: 'Ane → Anek' },
  { es: 'Nombre tras consonante', eu: 'Miren → Mirenek' },
  { es: 'Nombre con -r final', eu: 'Ander → Anderrek' },
  { es: 'Nombre común, singular', eu: 'ikaslea → ikasleak' },
  { es: 'Pronombres', eu: 'ni → nik · zu → zuk · hura → hark · gu → guk' },
];

type TableTab = 'marca' | 'auxiliares' | 'numeros';

const TablesTool: React.FC = () => {
  const [tab, setTab] = useState<TableTab>('marca');
  const [num, setNum] = useState(35);
  const result = numberToEuskera(num);
  const tabs: { id: TableTab; label: string }[] = [
    { id: 'marca', label: 'Marca -k' },
    { id: 'auxiliares', label: 'Auxiliares' },
    { id: 'numeros', label: 'Números' },
  ];
  return (
    <div className="space-y-3">
      <div role="tablist" aria-label="Tablas de consulta" className="flex gap-1 p-1 bg-[#EFECE4] rounded-lg">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 px-2 py-1.5 text-sm rounded-md transition-colors ${
              tab === t.id ? 'bg-white font-semibold text-[#1C1B1A] shadow-xs' : 'text-[#66625C] hover:text-[#1C1B1A]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'marca' && (
        <table className="w-full text-sm">
          <caption className="sr-only">Cómo se forma la marca de quien actúa</caption>
          <tbody className="divide-y divide-[#E4DFD5]">
            {ERGATIVE_FORMS.map((row) => (
              <tr key={row.es}>
                <th scope="row" className="py-1.5 pr-2 text-left font-normal text-[#66625C] align-top">
                  {row.es}
                </th>
                <td className="py-1.5 font-serif text-[#1C1B1A]" lang="eu">
                  {row.eu}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === 'auxiliares' && (
        <table className="w-full text-sm">
          <caption className="text-left text-[#66625C] pb-2">
            Presente de los auxiliares: sin objeto (izan) y con un objeto (ukan).
          </caption>
          <thead>
            <tr className="text-left text-[#66625C]">
              <th scope="col" className="py-1 font-normal">
                Persona
              </th>
              <th scope="col" className="py-1 font-semibold text-[#1C1B1A]">
                Sin objeto
              </th>
              <th scope="col" className="py-1 font-semibold text-[#1C1B1A]">
                Con objeto
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4DFD5]">
            {PERSONS.map((p) => (
              <tr key={p.es}>
                <th scope="row" className="py-1.5 pr-2 text-left font-normal text-[#66625C]">
                  {p.es}
                </th>
                <td className="py-1.5 font-serif" lang="eu">
                  {p.nor}
                </td>
                <td className="py-1.5 font-serif" lang="eu">
                  {p.nork}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === 'numeros' && (
        <div className="space-y-2">
          <label htmlFor="tool-number" className="text-sm text-[#66625C]">
            Elige un número (0–100). Del 20 al 99 se cuenta por veintenas.
          </label>
          <div className="flex items-center gap-3">
            <input
              id="tool-number"
              type="range"
              min={0}
              max={100}
              value={num}
              onChange={(e) => setNum(parseInt(e.target.value, 10) || 0)}
              className="flex-1 accent-[#D9822B]"
            />
            <span className="font-mono text-base font-semibold w-10 text-center tabular-nums">{num}</span>
          </div>
          <div className="p-3 bg-white border border-[#E4DFD5] rounded-xl">
            <p className="font-serif text-lg font-semibold flex items-center justify-between gap-2" lang="eu">
              {result.text}
              <SpeakButton text={result.text} />
            </p>
            <p className="text-sm text-[#66625C]">{result.breakdown}</p>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- Comprobar mi frase ---------------- */

const CheckSentenceTool: React.FC<{ draft: string }> = ({ draft }) => {
  const [sentence, setSentence] = useState('');
  const [result, setResult] = useState<SentenceAnalysis | null>(null);
  const [level, setLevel] = useState(0);

  const check = (text: string) => {
    setSentence(text);
    setResult(text.trim() ? analyzeSentence(text) : null);
    setLevel(0);
  };

  return (
    <div className="space-y-3">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          check(sentence);
        }}
        className="space-y-2"
      >
        <label htmlFor="tool-check" className="text-sm text-[#66625C]">
          Escribe una frase antes de usarla. Se revisa la marca -k y la r doble.
        </label>
        <input
          id="tool-check"
          type="text"
          lang="eu"
          value={sentence}
          onChange={(e) => setSentence(e.target.value)}
          placeholder="Ej.: Mirenek liburua irakurri du"
          autoComplete="off"
          spellCheck={false}
          className="w-full px-3 py-2 text-base font-serif bg-white border border-[#C4BCAD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={!sentence.trim()}
            className="px-3 py-1.5 text-sm font-semibold bg-[#2D5D46] disabled:bg-[#C4BCAD] text-white rounded-lg hover:bg-[#23503B]"
          >
            Comprobar
          </button>
          {draft.trim() && (
            <button
              type="button"
              onClick={() => check(draft)}
              className="px-3 py-1.5 text-sm border border-[#C4BCAD] rounded-lg hover:border-[#2D5D46]"
            >
              Comprobar mi respuesta de la tarea
            </button>
          )}
        </div>
      </form>

      {result && (
        <div role="status" className="p-3 bg-white border border-[#E4DFD5] rounded-xl text-sm space-y-2">
          {!result.auxiliary ? (
            <p>No encuentro un verbo auxiliar (du, dut, da, naiz…). Prueba con una frase completa.</p>
          ) : result.isCorrect || !result.issue ? (
            <p>
              <strong className="text-[#2D5D46]">No veo nada que ajustar.</strong> {result.explanation}
            </p>
          ) : (
            <Notice kind="revisa">
              <p>{ISSUE_PROMPTS[result.issue]}</p>
              {level >= 1 && (
                <p>
                  {getCorrectionSecondHint({
                    id: 'check',
                    original: result.sentence,
                    suggested: result.suggestedCorrection ?? '',
                    issue: result.issue,
                    explanation: result.explanation,
                    status: 'pendiente',
                    attempts: 0,
                  })}
                </p>
              )}
              {level >= 2 && result.suggestedCorrection && (
                <p>
                  Forma correcta: <strong className="font-serif">{result.suggestedCorrection}</strong>
                </p>
              )}
              {level < 2 && (
                <button
                  type="button"
                  onClick={() => setLevel((l) => l + 1)}
                  className="text-sm font-semibold text-[#2B6CB0] hover:underline"
                >
                  {level === 0 ? 'Otra pista' : 'Ver la forma correcta'}
                </button>
              )}
            </Notice>
          )}
          <p className="text-[#66625C]">Es una comprobación automática y parcial: no sustituye la revisión de un docente.</p>
        </div>
      )}
    </div>
  );
};

/* ---------------- Frases útiles ---------------- */

const PhrasesTool: React.FC<{ phrases: ClassLesson['phrases']; canInsert: boolean; onInsert: (text: string) => void }> = ({
  phrases,
  canInsert,
  onInsert,
}) => (
  <div className="space-y-2">
    <p className="text-sm text-[#66625C]">
      {canInsert
        ? 'Pulsa «Añadir» para llevar la frase a tu respuesta.'
        : 'Podrás añadirlas a tu respuesta en la fase «Tarea».'}
    </p>
    <ul className="divide-y divide-[#E4DFD5]">
      {phrases.map((phrase) => (
        <li key={phrase.eu} className="py-1.5 flex items-center justify-between gap-2">
          <span className="min-w-0">
            <span className="font-serif font-semibold" lang="eu">
              {phrase.eu}
            </span>{' '}
            <span className="text-sm text-[#66625C]">· {phrase.es}</span>
          </span>
          <span className="flex items-center gap-1">
            <SpeakButton text={phrase.eu.replace(/…/g, '')} />
            {canInsert && phrase.insert !== '' && (
              <button
                type="button"
                onClick={() => onInsert(phrase.insert)}
                className="px-2 py-1 text-sm border border-[#C4BCAD] rounded-lg hover:border-[#2D5D46] hover:text-[#2D5D46]"
              >
                Añadir
              </button>
            )}
          </span>
        </li>
      ))}
    </ul>
  </div>
);

/* ---------------- Grabadora ---------------- */

const RecorderTool: React.FC<{ lesson: ClassLesson }> = ({ lesson }) => {
  const models = [
    ...new Set([
      ...lesson.modelText.sentences.map((s) => s.eu),
      ...lesson.task.goals.map((g) => g.exampleEu).filter((eu) => !eu.includes('…')),
    ]),
  ];
  const [model, setModel] = useState(models[1]);
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [heard, setHeard] = useState<string | null>(null);
  const recognition = useBasqueDictation((text) => setHeard(text));
  const comparison = heard !== null ? comparePronunciation(model, heard) : null;
  const trickySounds = findTrickySounds(model);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const urlRef = useRef<string | null>(null);

  const releaseStream = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  useEffect(
    () => () => {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop();
      releaseStream();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    []
  );

  const stop = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop();
    setIsRecording(false);
  };

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickSupportedAudioMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onstop = () => {
        releaseStream();
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        const url = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
        urlRef.current = url;
        setAudioUrl(url);
      };
      recorderRef.current = recorder;
      recorder.start();
      let elapsed = 0;
      setSeconds(0);
      setIsRecording(true);
      timerRef.current = setInterval(() => {
        elapsed += 1;
        setSeconds(elapsed);
        if (elapsed >= MAX_VOICE_NOTE_SECONDS) stop();
      }, 1000);
    } catch (err) {
      releaseStream();
      setError(mapMicrophoneErrorEs(err));
    }
  };

  const canRecord = isVoiceRecordingSupported();

  return (
    <div className="space-y-3">
      <label htmlFor="tool-recorder-model" className="text-sm text-[#66625C]">
        Escucha el modelo, mira cómo se lee, grábate (hasta {MAX_VOICE_NOTE_SECONDS} s) y compara.
      </label>
      <select
        id="tool-recorder-model"
        value={model}
        onChange={(e) => {
          setModel(e.target.value);
          setHeard(null);
        }}
        className="w-full px-2 py-2 text-sm font-serif bg-white border border-[#C4BCAD] rounded-lg"
      >
        {models.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>

      <div className="p-3 bg-white border border-[#E4DFD5] rounded-xl space-y-1 text-sm">
        <p>
          Se lee: <span className="font-semibold">{toReadingGuide(model)}</span>
        </p>
        <p className="font-mono text-[#66625C]" aria-label="Transcripción fonética">
          {transcribeText(model)}
        </p>
        {trickySounds.length > 0 && (
          <ul className="pt-1 space-y-0.5 text-[#1C1B1A]">
            {trickySounds.map((sound) => (
              <li key={sound.graph}>
                <strong className="font-serif">{sound.graph}</strong>: {sound.tipEs}.
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-sm">
          Modelo <SpeakButton text={model} /> <SpeakButton text={model} slow label="Más despacio" />
        </span>
        {!canRecord ? (
          <span className="text-sm text-[#66625C]">Este navegador no permite grabar audio.</span>
        ) : isRecording ? (
          <button
            type="button"
            onClick={stop}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold bg-[#C04A38] text-white rounded-lg"
          >
            <Square className="w-3.5 h-3.5" aria-hidden="true" />
            Parar · {formatRecordingDuration(seconds)}
          </button>
        ) : (
          <button
            type="button"
            onClick={start}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold border border-[#C4BCAD] rounded-lg hover:border-[#C04A38] hover:text-[#C04A38]"
          >
            <Mic className="w-4 h-4" aria-hidden="true" />
            Grabarme
          </button>
        )}
      </div>
      {audioUrl && !isRecording && <audio controls src={audioUrl} className="w-full" aria-label="Tu grabación" />}
      {error && (
        <p role="alert" className="text-sm text-[#C04A38]">
          {error}
        </p>
      )}
      <p className="text-sm text-[#66625C]">La grabación no se guarda: solo sirve para escucharte ahora.</p>

      <div className="pt-3 border-t border-[#E4DFD5] space-y-2">
        <p className="text-sm font-semibold text-[#1C1B1A]">¿Se me entiende?</p>
        {recognition.isSupported ? (
          <>
            <button
              type="button"
              onClick={() => {
                if (!recognition.isListening) setHeard(null);
                recognition.toggle();
              }}
              aria-pressed={recognition.isListening}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold rounded-lg border ${
                recognition.isListening
                  ? 'bg-[#FEF2F2] border-[#C04A38] text-[#C04A38]'
                  : 'border-[#C4BCAD] hover:border-[#2B6CB0] hover:text-[#2B6CB0]'
              }`}
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
              {recognition.isListening ? 'Escuchando… pulsa para parar' : 'Decir la frase al reconocedor'}
            </button>
            {comparison && (
              <div role="status" className="p-3 bg-white border border-[#E4DFD5] rounded-xl text-sm space-y-1.5">
                <p className="font-semibold text-[#1C1B1A]">{comparison.messageEs}</p>
                <p className="font-serif text-base" lang="eu">
                  {comparison.words.map((word, index) => (
                    <React.Fragment key={index}>
                      <span
                        className={
                          word.status === 'igual'
                            ? 'text-[#2D5D46]'
                            : word.status === 'distinta'
                              ? 'text-[#B45309] underline decoration-dotted'
                              : word.status === 'omitida'
                                ? 'text-[#8A857C] line-through'
                                : 'text-[#8A857C] italic'
                        }
                        title={
                          word.status === 'distinta'
                            ? `Ha entendido «${word.heard}»`
                            : word.status === 'omitida'
                              ? 'No la ha oído'
                              : word.status === 'sobrante'
                                ? 'Palabra de más'
                                : undefined
                        }
                      >
                        {word.target ?? word.heard}
                      </span>{' '}
                    </React.Fragment>
                  ))}
                </p>
                <p className="text-[#66625C]">Ha entendido: «{heard}»</p>
              </div>
            )}
            <p className="text-sm text-[#66625C]">
              Mide si se entiende la frase, no cada sonido, y el reconocedor también se equivoca. El navegador puede
              enviar el audio a un servicio externo para reconocerlo.
            </p>
          </>
        ) : (
          <p className="text-sm text-[#66625C]">
            Este navegador no ofrece reconocimiento de voz. Grábate y compara de oído con el modelo.
          </p>
        )}
      </div>
    </div>
  );
};

/* ---------------- Apuntes ---------------- */

const NotesTool: React.FC<{ notes: string; onChange: (v: string) => void; onPrint: () => void }> = ({
  notes,
  onChange,
  onPrint,
}) => (
  <div className="space-y-2">
    <label htmlFor="tool-notes" className="text-sm text-[#66625C]">
      Tus apuntes de esta clase. Se guardan solos.
    </label>
    <textarea
      id="tool-notes"
      value={notes}
      onChange={(e) => onChange(e.target.value)}
      rows={7}
      placeholder="Reglas, ejemplos propios, palabras que te cuestan…"
      className="w-full p-3 text-sm leading-relaxed border border-[#C4BCAD] rounded-xl bg-white resize-y focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]"
    />
    <button
      type="button"
      onClick={onPrint}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm border border-[#C4BCAD] rounded-lg hover:border-[#1C1B1A]"
    >
      <Printer className="w-4 h-4" aria-hidden="true" />
      Imprimir el diario de clase (A4)
    </button>
  </div>
);

/* ---------------- Duda para luego ---------------- */

const DoubtTool: React.FC<{ doubts: ClassDoubt[]; onAdd: (text: string) => void }> = ({ doubts, onAdd }) => {
  const [text, setText] = useState('');
  return (
    <div className="space-y-2">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          onAdd(text.trim());
          setText('');
        }}
        className="space-y-2"
      >
        <label htmlFor="tool-doubt" className="text-sm text-[#66625C]">
          Apúntala y sigue con la clase. La verás al final, en «Correcciones», y queda en tus apuntes.
        </label>
        <div className="flex gap-2">
          <input
            id="tool-doubt"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="¿Por qué…?"
            className="flex-1 px-3 py-2 text-sm bg-white border border-[#C4BCAD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="px-3 py-2 text-sm font-semibold bg-[#1C1B1A] disabled:bg-[#C4BCAD] text-white rounded-lg"
          >
            Guardar
          </button>
        </div>
      </form>
      {doubts.length > 0 && (
        <ul className="space-y-1 text-sm">
          {doubts.map((d) => (
            <li key={d.id} className="flex items-start gap-2">
              <span className="text-[#66625C]">{d.answerEs ? '✓' : '·'}</span>
              <span>{d.text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/* ---------------- Mis correcciones de hoy ---------------- */

const CORRECTION_STATUS_LABEL: Record<CollectedCorrection['status'], string> = {
  pendiente: 'Por reformular en «Correcciones»',
  reformulada: 'Reformulada',
  vista: 'Forma correcta',
};

const CorrectionsTool: React.FC<{
  corrections: CollectedCorrection[];
  practiceReview: ClassroomToolsProps['practiceReview'];
}> = ({ corrections, practiceReview }) => {
  if (corrections.length === 0 && practiceReview.length === 0) {
    return (
      <p className="text-sm text-[#66625C]">
        Todavía no hay correcciones. Los ajustes de la tarea se recogen aquí sin interrumpirte.
      </p>
    );
  }
  return (
    <div className="space-y-3 text-sm">
      {corrections.length > 0 && (
        <ul className="space-y-2">
          {corrections.map((c) => (
            <li key={c.id} className="p-2.5 bg-white border border-[#E4DFD5] rounded-lg space-y-0.5">
              <p className="font-serif" lang="eu">
                {c.original}
              </p>
              {c.status === 'pendiente' && <NoticeChip kind="revisa" />}
              <p className="text-[#66625C]">
                {CORRECTION_STATUS_LABEL[c.status]}
                {c.status === 'reformulada' && c.lastAttempt && (
                  <>
                    : <span className="font-serif text-[#2D5D46]">{c.lastAttempt}</span>
                  </>
                )}
                {c.status === 'vista' && (
                  <>
                    : <span className="font-serif text-[#1C1B1A]">{c.suggested}</span>
                  </>
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
      {practiceReview.length > 0 && (
        <div className="space-y-1">
          <p className="font-semibold text-[#1C1B1A]">En la práctica necesitaste ayuda con:</p>
          <ul className="space-y-1">
            {practiceReview.map((p) => (
              <li key={p.id}>
                {p.promptEs} → <span className="font-serif">{p.solution}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

/* ---------------- Panel ---------------- */

export const ClassroomTools: React.FC<ClassroomToolsProps> = (props) => {
  const { openToolId, onToggleTool } = props;

  const renderTool = (id: ClassToolId) => {
    switch (id) {
      case 'vocabulario':
        return <VocabularyTool lesson={props.lesson} isWordSaved={props.isWordSaved} onSaveWord={props.onSaveWord} />;
      case 'regla':
        return <RuleTool card={props.lesson.ruleCard} />;
      case 'tablas':
        return <TablesTool />;
      case 'comprobar':
        return <CheckSentenceTool draft={props.draft} />;
      case 'frases':
        return <PhrasesTool phrases={props.lesson.phrases} canInsert={props.phaseId === 'tarea'} onInsert={props.onInsertPhrase} />;
      case 'grabadora':
        return <RecorderTool lesson={props.lesson} />;
      case 'apuntes':
        return <NotesTool notes={props.notes} onChange={props.onChangeNotes} onPrint={props.onPrintDiary} />;
      case 'duda':
        return <DoubtTool doubts={props.doubts} onAdd={props.onAddDoubt} />;
      case 'correcciones':
        return <CorrectionsTool corrections={props.corrections} practiceReview={props.practiceReview} />;
    }
  };

  const tools = CLASS_TOOLS.filter((tool) => props.lesson.usesErgative || !ERGATIVE_TOOLS.includes(tool.id));
  const pendingCorrections = props.corrections.filter((c) => c.status === 'pendiente').length;

  return (
    <nav aria-label="Herramientas de la clase" className="bg-white border border-[#E4DFD5] rounded-2xl overflow-hidden">
      <h2 className="px-4 py-3 text-sm font-semibold uppercase tracking-wide text-[#66625C] border-b border-[#E4DFD5] bg-[#FBF9F4]">
        Herramientas
      </h2>
      <ul className="divide-y divide-[#E4DFD5]">
        {tools.map((tool) => {
          const isOpen = openToolId === tool.id;
          const Icon = tool.icon;
          const badge =
            tool.id === 'duda' && props.doubts.length > 0
              ? props.doubts.length
              : tool.id === 'correcciones' && pendingCorrections > 0
                ? pendingCorrections
                : null;
          return (
            <li key={tool.id}>
              <button
                type="button"
                onClick={() => onToggleTool(tool.id)}
                aria-expanded={isOpen}
                aria-controls={`tool-panel-${tool.id}`}
                className={`w-full px-4 py-2.5 flex items-center gap-2.5 text-left text-sm transition-colors ${
                  isOpen ? 'bg-[#F0FDF4] text-[#2D5D46] font-semibold' : 'text-[#1C1B1A] hover:bg-[#FBF9F4]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="flex-1">{tool.label}</span>
                {badge !== null && (
                  <span
                    className={`min-w-6 px-1.5 py-0.5 text-sm font-semibold text-center rounded-full tabular-nums ${
                      tool.id === 'correcciones' ? 'bg-plat-sun text-plat-ink' : 'bg-[#EFECE4] text-[#1C1B1A]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
                <span className="text-[#66625C]" aria-hidden="true">
                  {isOpen ? '−' : '+'}
                </span>
              </button>
              {isOpen && (
                <div id={`tool-panel-${tool.id}`} className="px-4 pb-4 pt-1 bg-[#FBF9F4]">
                  {renderTool(tool.id)}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
