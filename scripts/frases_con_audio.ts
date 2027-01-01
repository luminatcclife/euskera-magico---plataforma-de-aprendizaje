/**
 * Todo lo que la app lee en voz alta y se conoce de antemano, oración a oración: las clases, lo que contesta
 * el tutor, los números, las reglas, el diccionario y el repaso. Lo usan el generador del audio y su test.
 *
 *   npx tsx scripts/frases_con_audio.ts > /tmp/frases.json
 */
import { pathToFileURL } from 'node:url';
import { audioKey, splitForAudio } from '../src/utils/audioKey';
import { MARK_QUESTIONS } from '../src/components/OralGamesView';
import { ALL_OBJECTIVES } from '../src/utils/courseObjectives';
import { OFFICIAL_BATUA_DICTIONARY } from '../src/utils/dictionaryData';
import { EUSKERA_CASES, calculateErgative, numberToEuskera } from '../src/utils/euskeraGrammar';
import { CLASS_LESSONS } from '../src/utils/lessons';
import { PLACES } from '../src/utils/lessons/places';
import type { ClassLesson } from '../src/utils/lessons/types';
import { PROFESSIONS, withArticle } from '../src/utils/professions';
import { UNIT_REVIEW_DECK, fillCloze } from '../src/utils/spacedReview';
import { TUTORS } from '../src/utils/today';

/** Nombres que el tutor repite en la conversación. Con otro, esa oración no tiene audio grabado. */
const NAMES = ['Ane', 'Ander', 'Miren', 'Jon', 'Amaia', 'Mikel', 'Itziar', 'Iker', 'Unai', 'Nerea', 'Maite', 'Laura', 'Carlos', 'Sol', 'Aitor', 'Asier', 'Gorka', 'Xabier', 'Eneko', 'Koldo', 'Andoni', 'Ainhoa', 'Leire', 'Garazi', 'Begoña', 'Ana', 'Marta', 'Paula', 'Sara', 'Elena', 'Pablo', 'Daniel', 'David', 'Antonio', 'Manuel', 'Carmen'];

/** Campos de las clases que están en euskera y tienen botón de escuchar. */
const BASQUE_FIELDS = new Set(['eu', 'exampleEu', 'phraseEu', 'accepted', 'words']);

function collect(value: unknown, add: (text: string) => void, field = ''): void {
  if (typeof value === 'string') {
    if (BASQUE_FIELDS.has(field)) add(value);
  } else if (Array.isArray(value)) {
    value.forEach((item) => collect(item, add, field));
  } else if (value && typeof value === 'object') {
    Object.entries(value).forEach(([key, item]) => collect(item, add, key));
  }
}

/** Lo que contesta el tutor: se recorre la tarea desde cada paso con respuestas habituales. */
function collectTutorReplies(lesson: ClassLesson, add: (text: string) => void): void {
  const { task } = lesson;
  const ids = task.goals.map((g) => g.id);
  const fixed = [
    'Kaixo!', 'Egun on!', 'Ondo, eta zu?', 'Ondo', 'Zer moduz?', 'Eta zu?', 'Nola duzu izena?', 'Nongoa zara?', 'Zer zara zu?',
    'Ez dut ulertzen', 'Errepikatu, mesedez', 'Poliki, mesedez', 'Ez dakit', 'Bai', 'Bai, eskerrik asko', 'Ez, eskerrik asko',
    'Eskerrik asko', 'Agur!', 'Ni ere bai', 'Ni ere ez', 'Kafe bat, mesedez', 'Bi kafe, mesedez',
    ...task.goals.flatMap((g) => [g.exampleEu, g.question.eu]),
    ...lesson.phrases.map((p) => p.eu),
    ...lesson.production.flatMap((p) => p.accepted),
    ...lesson.modelText.sentences.map((s) => s.eu),
  ];
  // Cada cosa, desde la clase en que se enseña
  const names = lesson.number >= 2 ? NAMES : [];
  const places = lesson.number >= 3 ? PLACES : [];
  const professions = lesson.number >= 4 ? PROFESSIONS : [];
  const about = [
    ...names.flatMap((n) => [`Ni ${n} naiz`, `Ni ${n} naiz. Eta zu?`, `Hura ${n} da`]),
    ...places.flatMap((p) => [`Ni ${p.origin} naiz`, `${p.origin} naiz. Eta zu?`]),
    ...professions.flatMap((p) => [`Ni ${withArticle(p)} naiz`, `Ni ${withArticle(p)} naiz. Eta zu?`, `Ez naiz ${withArticle(p)}`]),
  ];
  for (const { name: tutorName } of TUTORS) {
    for (const hour of [9, 16, 22]) {
      const openingEu = task.opening(hour).eu;
      add(openingEu);
      for (let step = 0; step <= ids.length; step++) {
        for (const text of hour === 9 ? [...fixed, ...about] : fixed) {
          add(task.respond({ text, coveredGoalIds: ids.slice(0, step), turnIndex: step, openingEu, hour, tutorName }).eu);
        }
      }
    }
  }
}

/** Cómo se le da la oración a la voz: sin paréntesis ni comas sueltas, y las palabras solas, sin punto. */
const toSpeak = (sentence: string) => {
  const clean = sentence.replace(/[()]/g, '').replace(/\s+([.!?])/g, '$1').replace(/[,;:]+$/, '').trim();
  return clean.includes(' ') ? clean : clean.replace(/\.$/, '');
};

/** Clave del audio → oración que se lee. Recorrer las respuestas del tutor tarda unos segundos. */
export function phrasesWithAudio({ tutorReplies = true } = {}): Map<string, string> {
  const phrases = new Map<string, string>();
  const add = (text: string) =>
    splitForAudio(text).forEach((sentence) => {
      const key = audioKey(sentence);
      const known = phrases.get(key);
      // Se prefiere la versión con punto o exclamación: se lee con mejor entonación
      if (!known || (!/[.!?]$/.test(known) && /[.!?]$/.test(sentence))) phrases.set(key, sentence);
    });

  CLASS_LESSONS.forEach((lesson) => {
    collect(lesson, add);
    if (tutorReplies) collectTutorReplies(lesson, add);
  });
  ALL_OBJECTIVES.forEach((objective) => add(objective.exampleEu));
  MARK_QUESTIONS.forEach((question) => add(question.solutionEu));
  for (let n = 0; n <= 100; n++) add(numberToEuskera(n).text);
  EUSKERA_CASES.forEach((item) => add(item.exampleEu));
  OFFICIAL_BATUA_DICTIONARY.forEach((item) => [item.wordEu, item.exampleEu].forEach(add));
  UNIT_REVIEW_DECK.forEach((item) => add(item.clozeEu ? fillCloze(item.clozeEu, item.answer) : item.answer));
  ['Miren', 'Ane', 'Ander'].forEach((name) => add(calculateErgative(name, true).result));
  ['gizon', 'neska', 'mutil'].forEach((noun) => add(calculateErgative(noun, false).result));
  return new Map([...phrases].map(([key, sentence]) => [key, toSpeak(sentence)]));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(Object.fromEntries(phrasesWithAudio()), null, 1));
}
