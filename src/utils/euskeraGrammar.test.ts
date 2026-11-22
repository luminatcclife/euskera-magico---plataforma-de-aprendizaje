import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateErgative, numberToEuskera, EUSKERA_CASES, analyzeSentence } from './euskeraGrammar';
import { getGreetingByTime, formatTimerSeconds, WEEKLY_SCHEDULE, INITIAL_HOMEWORK_LIST } from './classSchedule';
import {
  DEFAULT_STUDENT_PROFILE,
  normalizeHomeworkTasks,
  normalizeStudentProfile,
} from './profileStorage';
import { filterNotebookDocuments, NOTEBOOK_DOCUMENTS } from './notebookHierarchy';
import {
  CLASS_MICRO_SPRINTS,
  getNextActiveSprint,
  calculateSprintMomentum,
  reframeErrorNeutrally,
  COGNITIVE_CUE_CARDS,
  HIGH_CAPACITY_CHALLENGES,
  getCognitiveCueCardsByCategory,
  appendCueSnippetToDraft,
  shouldTriggerMicroBreak,
  getBreathingPhaseLabel,
  formatShortTimer,
  getPauseResumeSummary,
  getInternalSpeechProtocol,
  areAllSpeechStepsRead,
  SPEED_MODE_CONFIGS,
  getAdjustedSprintSeconds,
  getAdjustedMicroBreakSeconds,
  SPRINT_STREAK_BADGES,
  MICRO_BREAK_PROMPTS,
  LEARNING_PROFILES,
  SPRINT_INTERNAL_SPEECH_PROTOCOLS,
  calculateConsecutiveSprintStreak,
  evaluateSprintStreakBadges,
  getNewlyUnlockedBadge,
  SESSION_MOOD_OPTIONS,
  getMoodConfig,
  computeCognitiveCalibrationFromMood,
  buildMoodCheckInEntry,
  getMoodCalibrationForTutor
} from './neuroAdaptive';
import {
  LESSON_MILESTONES,
  getMilestoneStatus,
  buildMilestoneMedalSpec,
  buildMilestoneMedalSvgMarkup,
  generateMilestoneMedalDataUrl,
} from './milestoneMedals';
import {
  WEEKLY_CHART_WINDOW,
  getRecentWeeks,
  getTotalLessons,
  toWeekId,
  formatWeekDateRange,
  normalizeWeeklyHistory,
  recordLessonCompletionInWeeklyHistory,
  recordWordLearnedInWeeklyHistory,
  calculateWeeklyProgressStats,
} from './weeklyProgress';
import {
  INITIAL_PERSONAL_GLOSSARY,
  detectNewWordsInTutorMessage,
  addWordToPersonalGlossary,
  removeWordFromPersonalGlossary,
  toggleTagOnGlossaryEntry,
  getGlossaryTagCounts,
  filterPersonalGlossary,
  buildPersonalGlossaryStudySheet,
} from './personalGlossary';
import {
  STUDY_INACTIVITY_THRESHOLD_HOURS,
  evaluateStudyInactivity,
  formatElapsedInactivityEs,
  resolvePendingLessonPlan,
} from './studyReminder';
import {
  isSpeechSupported,
  speakBasque,
  stopBasqueSpeech,
} from './speechSynthesis';
import {
  MAX_VOICE_NOTES_PER_ENTRY,
  MAX_VOICE_NOTE_SECONDS,
  addVoiceNoteToGlossaryEntries,
  buildVoiceNoteEntry,
  countTotalVoiceNotes,
  formatRecordingDuration,
  removeVoiceNoteFromGlossaryEntries,
  mapMicrophoneErrorEs,
} from './voiceNotes';



test('calculateErgative: proper names vowel vs consonant', () => {
  const miren = calculateErgative('Miren', true);
  assert.equal(miren.result, 'Mirenek');
  assert.equal(miren.suffix, '-ek');

  const ane = calculateErgative('Ane', true);
  assert.equal(ane.result, 'Anek');
  assert.equal(ane.suffix, '-k');
});

test('calculateErgative: common nouns consonant and -a endings', () => {
  const gizon = calculateErgative('gizon', false);
  assert.equal(gizon.result, 'gizonak');

  const neska = calculateErgative('neska', false);
  assert.equal(neska.result, 'neskak');

  const mendi = calculateErgative('mendi', false);
  assert.equal(mendi.result, 'mendiak');
});

test('numberToEuskera: vigesimal base 20 numbers', () => {
  assert.equal(numberToEuskera(0).text, 'huts');
  assert.equal(numberToEuskera(15).text, 'hamabost');
  assert.equal(numberToEuskera(20).text, 'hogei');
  assert.equal(numberToEuskera(35).text, 'hogeita hamabost');
  assert.equal(numberToEuskera(40).text, 'berrogei');
  assert.equal(numberToEuskera(57).text, 'berrogeita hamazazpi');
  assert.equal(numberToEuskera(80).text, 'laurogei');
  assert.equal(numberToEuskera(100).text, 'ehun');
});

test('Euskera cases include NOR, NORK, NON and NOREKIN', () => {
  const codes = EUSKERA_CASES.map(c => c.code);
  assert.ok(codes.includes('NOR'));
  assert.ok(codes.includes('NORK'));
  assert.ok(codes.includes('NON'));
  assert.ok(codes.includes('NOREKIN'));
});

test('getGreetingByTime formats appropriate euskera greeting', () => {
  const morning = new Date('2026-11-11T09:00:00');
  const afternoon = new Date('2026-11-11T16:00:00');
  const night = new Date('2026-11-11T21:30:00');

  assert.ok(getGreetingByTime('Miren', morning).greetingEu.startsWith('Egun on'));
  assert.ok(getGreetingByTime('Miren', afternoon).greetingEu.startsWith('Arratsalde on'));
  assert.ok(getGreetingByTime('Miren', night).greetingEu.startsWith('Gabon'));
});

test('formatTimerSeconds formats 45 minutes correctly', () => {
  assert.equal(formatTimerSeconds(45 * 60), '45:00');
  assert.equal(formatTimerSeconds(65), '01:05');
});

test('weekly schedule contains 6 active structured pedagogical days', () => {
  assert.equal(WEEKLY_SCHEDULE[1].dayType, 'tema-nuevo');
  assert.equal(WEEKLY_SCHEDULE[2].dayType, 'practica-auditiva');
  assert.equal(WEEKLY_SCHEDULE[3].dayType, 'repaso-general');
  assert.equal(WEEKLY_SCHEDULE[4].dayType, 'creacion-produccion');
  assert.equal(WEEKLY_SCHEDULE[5].dayType, 'control-diagnostico');
  assert.equal(WEEKLY_SCHEDULE[6].dayType, 'practica-oral-juegos');
});

test('filterNotebookDocuments filters by query, tag and area', () => {
  const ergativeDocs = filterNotebookDocuments(NOTEBOOK_DOCUMENTS, 'ergatibo', null, null, null);
  assert.ok(ergativeDocs.length > 0);
  assert.equal(ergativeDocs[0].areaId, 2);

  const tagDocs = filterNotebookDocuments(NOTEBOOK_DOCUMENTS, '', null, null, 'agurrak');
  assert.ok(tagDocs.length > 0);
  assert.ok(tagDocs.some(d => d.tags.includes('agurrak')));
});

test('analyzeSentence detects ergative requirement for transitive verbs', () => {
  const correct = analyzeSentence('Mirenek liburua irakurri du');
  assert.equal(correct.isTransitive, true);
  assert.equal(correct.hasErgativeMark, true);
  assert.equal(correct.isCorrect, true);

  const incorrect = analyzeSentence('Miren liburua irakurri du');
  assert.equal(incorrect.isTransitive, true);
  assert.equal(incorrect.hasErgativeMark, false);
  assert.equal(incorrect.isCorrect, false);
  assert.equal(incorrect.suggestedCorrection, 'Mirenek liburua irakurri du');

  const intransitive = analyzeSentence('Miren etorri da');
  assert.equal(intransitive.isTransitive, false);
  assert.equal(intransitive.isCorrect, true);

  const compound = analyzeSentence('Harria erori da, baina Mirenek harria mugitu du.');
  assert.equal(compound.isTransitive, true);
  assert.equal(compound.isCorrect, true);
});

test('getNextActiveSprint pre-decides single next step without analysis paralysis', () => {
  const first = getNextActiveSprint(CLASS_MICRO_SPRINTS, []);
  assert.equal(first?.id, 'sprint-1');

  const second = getNextActiveSprint(CLASS_MICRO_SPRINTS, ['sprint-1']);
  assert.equal(second?.id, 'sprint-2');

  const done = getNextActiveSprint(CLASS_MICRO_SPRINTS, CLASS_MICRO_SPRINTS.map(s => s.id));
  assert.equal(done, null);
});

test('calculateSprintMomentum tracks immediate dopaminergic progress', () => {
  const start = calculateSprintMomentum(4, []);
  assert.equal(start.percent, 0);

  const half = calculateSprintMomentum(4, ['sprint-1', 'sprint-2']);
  assert.equal(half.percent, 50);
  assert.equal(half.completedCount, 2);

  const complete = calculateSprintMomentum(4, ['sprint-1', 'sprint-2', 'sprint-3', 'sprint-4']);
  assert.equal(complete.percent, 100);
});

test('reframeErrorNeutrally produces non-blaming calibration data', () => {
  const msg = reframeErrorNeutrally('missing-ergative', 'Miren');
  assert.ok(msg.headline.includes('calibración'));
  assert.ok(msg.calibrationMessage.includes('Miren'));
});

test('cognitive cue cards and high-capacity challenges are properly structured', () => {
  assert.ok(COGNITIVE_CUE_CARDS.length >= 6);
  assert.ok(COGNITIVE_CUE_CARDS.every(c => c.visualFormula.length === 3 && Boolean(c.whyRuleWorks) && Boolean(c.shortTabLabel)));
  assert.ok(HIGH_CAPACITY_CHALLENGES.length >= 3);

  const ergativeCards = getCognitiveCueCardsByCategory(COGNITIVE_CUE_CARDS, 'ergativo');
  const connectorCards = getCognitiveCueCardsByCategory(COGNITIVE_CUE_CARDS, 'conectores');
  assert.ok(ergativeCards.length >= 2);
  assert.ok(connectorCards.length >= 3);
  assert.ok(connectorCards.some(c => c.shortTabLabel.includes('eta / baina')));
});

test('appendCueSnippetToDraft inserts connectors and phrases without awkward spacing', () => {
  assert.equal(appendCueSnippetToDraft('', ', baina '), 'baina ');
  assert.equal(appendCueSnippetToDraft('Kafea hartu dut', ', baina '), 'Kafea hartu dut, baina ');
  assert.equal(appendCueSnippetToDraft('Mirenek', 'liburua irakurri du'), 'Mirenek liburua irakurri du');
});

test('shouldTriggerMicroBreak activates between sprint sections and calculates 30s phases', () => {
  assert.equal(shouldTriggerMicroBreak(0, 4), false);
  assert.equal(shouldTriggerMicroBreak(1, 4), true);
  assert.equal(shouldTriggerMicroBreak(3, 4), true);
  assert.equal(shouldTriggerMicroBreak(4, 4), false);

  assert.ok(getBreathingPhaseLabel(30, 'breathing').phaseLabel.includes('Inhala'));
  assert.ok(getBreathingPhaseLabel(25, 'breathing').phaseLabel.includes('Sostén'));
  assert.ok(getBreathingPhaseLabel(21, 'breathing').phaseLabel.includes('Exhala'));
  assert.ok(getBreathingPhaseLabel(15, 'look_away').phaseLabel.includes('parpadea'));
  assert.equal(getBreathingPhaseLabel(0, 'breathing').cycleProgressPercent, 100);
});

test('getPauseResumeSummary preserves sprint timer and progress thread during pause', () => {
  assert.equal(formatShortTimer(114), '1:54');
  assert.equal(formatShortTimer(-5), '0:00');

  const midSummary = getPauseResumeSummary(CLASS_MICRO_SPRINTS, ['sprint-1'], 142, 2675);
  assert.equal(midSummary.activeSprintTitle, 'Sprint 2 · Autoinstrucción en 3 pasos');
  assert.equal(midSummary.progressLabel, '1/4 micro-sprints');
  assert.equal(midSummary.percent, 25);
  assert.equal(midSummary.formattedSprintTimer, '2:22');
  assert.equal(midSummary.formattedClassTimer, '44:35');
  assert.ok(midSummary.resumeHint.includes('Sprint 2'));
  assert.ok(midSummary.resumeHint.includes('2:22'));

  const doneSummary = getPauseResumeSummary(
    CLASS_MICRO_SPRINTS,
    CLASS_MICRO_SPRINTS.map(s => s.id),
    0,
    1800
  );
  assert.equal(doneSummary.percent, 100);
  assert.equal(doneSummary.formattedSprintTimer, '0:00');
  assert.equal(doneSummary.formattedClassTimer, '30:00');
});

test('getInternalSpeechProtocol provides private speech steps for every sprint and checks completion', () => {
  for (const sprint of CLASS_MICRO_SPRINTS) {
    const protocol = getInternalSpeechProtocol(sprint.id);
    assert.equal(protocol.sprintId, sprint.id);
    assert.equal(protocol.steps.length, 3);
    assert.equal(areAllSpeechStepsRead(protocol, []), false);
    assert.equal(areAllSpeechStepsRead(protocol, [protocol.steps[0].id]), false);
    assert.equal(
      areAllSpeechStepsRead(
        protocol,
        protocol.steps.map((s) => s.id)
      ),
      true
    );
  }
});

test('speed modes dynamically adjust sprint duration and break frequency', () => {
  const sprint1 = CLASS_MICRO_SPRINTS[0]; // 2 min = 120s base

  assert.equal(getAdjustedSprintSeconds(sprint1, 'relajado'), 180); // 1.5x -> 3:00
  assert.equal(getAdjustedSprintSeconds(sprint1, 'enfocado'), 120); // 1.0x -> 2:00
  assert.equal(getAdjustedSprintSeconds(sprint1, 'intensivo'), 90); // 0.75x -> 1:30

  assert.equal(getAdjustedMicroBreakSeconds('relajado'), 45);
  assert.equal(getAdjustedMicroBreakSeconds('enfocado'), 30);
  assert.equal(getAdjustedMicroBreakSeconds('intensivo'), 20);

  // Relajado: pause after every sprint (1, 2, 3)
  assert.equal(shouldTriggerMicroBreak(1, 4, 'relajado'), true);
  assert.equal(shouldTriggerMicroBreak(2, 4, 'relajado'), true);
  assert.equal(shouldTriggerMicroBreak(3, 4, 'relajado'), true);

  // Enfocado: pause every 2 sprints (2 only)
  assert.equal(shouldTriggerMicroBreak(1, 4, 'enfocado'), false);
  assert.equal(shouldTriggerMicroBreak(2, 4, 'enfocado'), true);
  assert.equal(shouldTriggerMicroBreak(3, 4, 'enfocado'), false);

  // Intensivo: pause every 3 sprints (3 only)
  assert.equal(shouldTriggerMicroBreak(1, 4, 'intensivo'), false);
  assert.equal(shouldTriggerMicroBreak(2, 4, 'intensivo'), false);
  assert.equal(shouldTriggerMicroBreak(3, 4, 'intensivo'), true);

  assert.ok(SPEED_MODE_CONFIGS.relajado.label === 'Relajado');
});

test('consecutive sprint streak medals unlock progressively without penalization', () => {
  assert.equal(SPRINT_STREAK_BADGES.length, 4);
  assert.equal(calculateConsecutiveSprintStreak(CLASS_MICRO_SPRINTS, []), 0);
  assert.equal(calculateConsecutiveSprintStreak(CLASS_MICRO_SPRINTS, ['sprint-1', 'sprint-2']), 2);
  assert.equal(calculateConsecutiveSprintStreak(CLASS_MICRO_SPRINTS, ['sprint-1', 'sprint-3']), 1);

  const eval0 = evaluateSprintStreakBadges(CLASS_MICRO_SPRINTS, []);
  assert.equal(eval0.unlockedCount, 0);
  assert.equal(eval0.nextTarget?.titleEu, 'Txinparta');

  const eval2 = evaluateSprintStreakBadges(CLASS_MICRO_SPRINTS, ['sprint-1', 'sprint-2']);
  assert.equal(eval2.consecutiveStreak, 2);
  assert.equal(eval2.unlockedCount, 2);
  assert.equal(eval2.latestUnlocked?.titleEu, 'Erritmoa');
  assert.equal(eval2.nextTarget?.titleEu, 'Iparrorratza');

  const newlyEarned1 = getNewlyUnlockedBadge([], ['sprint-1'], CLASS_MICRO_SPRINTS);
  assert.equal(newlyEarned1?.titleEu, 'Txinparta');

  const newlyEarned2 = getNewlyUnlockedBadge(['sprint-1'], ['sprint-1', 'sprint-2'], CLASS_MICRO_SPRINTS);
  assert.equal(newlyEarned2?.titleEu, 'Erritmoa');

  const noDuplicate = getNewlyUnlockedBadge(['sprint-1'], ['sprint-1'], CLASS_MICRO_SPRINTS);
  assert.equal(noDuplicate, null);
});

test('mood check-in calibrates future cognitive load and speed mode accurately', () => {
  assert.equal(SESSION_MOOD_OPTIONS.length, 5);

  const saturated = computeCognitiveCalibrationFromMood('saturado', 4);
  assert.equal(saturated.recommendedSpeedMode, 'relajado');
  assert.ok(saturated.aiTutorDirective.includes('saturación'));

  const tired = computeCognitiveCalibrationFromMood('cansado', 2);
  assert.equal(tired.recommendedSpeedMode, 'relajado');

  const curious = computeCognitiveCalibrationFromMood('curioso', 1);
  assert.equal(curious.recommendedSpeedMode, 'intensivo');

  const clearFull = computeCognitiveCalibrationFromMood('despejado', 4);
  assert.equal(clearFull.recommendedSpeedMode, 'intensivo');

  const clearPartial = computeCognitiveCalibrationFromMood('despejado', 1);
  assert.equal(clearPartial.recommendedSpeedMode, 'enfocado');

  const entry = buildMoodCheckInEntry({
    moodId: 'saturado',
    lessonTopic: 'NORK kasua',
    completedSprintsCount: 2,
    note: '  Me costaron los audios rápidos  ',
    recordedAt: '2026-11-13T14:20:00.000Z',
  });
  assert.equal(entry.moodId, 'saturado');
  assert.equal(entry.recommendedSpeedMode, 'relajado');
  assert.equal(entry.note, 'Me costaron los audios rápidos');
  assert.equal(getMoodConfig('saturado').labelEs, 'Saturado');
  assert.ok(getMoodCalibrationForTutor(entry)?.includes('saturación'));
  assert.equal(getMoodCalibrationForTutor(null), null);
});

test('milestone medals compute unlocked tiers and generate personalized image data URLs', () => {
  assert.equal(LESSON_MILESTONES.length, 5);
  const status12 = getMilestoneStatus(12);
  assert.equal(status12.unlockedMilestones.length, 2);
  assert.equal(status12.latestUnlocked?.thresholdLessons, 10);
  assert.equal(status12.nextMilestone?.thresholdLessons, 20);
  assert.equal(status12.lessonsToNext, 8);

  const spec = buildMilestoneMedalSpec(
    {
      name: 'Miren',
      level: 'A1.1',
      completedLessons: 12,
      totalLessons: 40,
      streakDays: 5,
      learningProfile: 'tdah_ejecutivo',
    },
    status12.latestUnlocked!,
    1
  );
  assert.equal(spec.serialCode, 'EM-10-MIR-V2');
  const svg = buildMilestoneMedalSvgMarkup(spec, 1);
  assert.ok(svg.includes('Haritz Hazia'));
  assert.ok(svg.includes('Miren'));
  const dataUrl = generateMilestoneMedalDataUrl(spec, 1);
  assert.ok(dataUrl.startsWith('data:image/'));
});

function buildEightWeekHistory(now: Date) {
  const weekIds = ['2026-09-21', '2026-09-28', '2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26', '2026-11-02', '2026-11-09'];
  const lessons = [1, 1, 2, 1, 2, 2, 2, 1];
  const words = [6, 8, 12, 9, 14, 15, 16, 11];
  return normalizeWeeklyHistory(
    weekIds.map((weekId, i) => ({ weekId, lessonsCompleted: lessons[i], wordsLearned: words[i] })),
    now
  );
}

test('weekly progress history tracks lesson completions and words learned accurately', () => {
  const now = new Date(2026, 10, 15, 12); // domingo 15 de noviembre de 2026
  const sample = buildEightWeekHistory(now);
  assert.equal(getTotalLessons(sample), 12);
  const initialStats = calculateWeeklyProgressStats(getRecentWeeks(sample, now));
  assert.equal(initialStats.currentWeekCount, 1);
  assert.equal(initialStats.totalLessons, 12);
  assert.equal(initialStats.currentWeekWords, 11);
  assert.equal(initialStats.totalWordsLearned, 91);

  const afterLesson = recordLessonCompletionInWeeklyHistory(sample, now);
  const afterWord = recordWordLearnedInWeeklyHistory(afterLesson, 2, now);
  const nextStats = calculateWeeklyProgressStats(getRecentWeeks(afterWord, now));
  assert.equal(nextStats.currentWeekCount, 2);
  assert.equal(nextStats.totalLessons, 13);
  assert.equal(nextStats.currentWeekWords, 13);
  assert.equal(nextStats.totalWordsLearned, 93);
});

test('weekly history follows real calendar weeks, Monday to Sunday', () => {
  const sunday = new Date(2026, 10, 15, 23, 30);
  const monday = new Date(2026, 10, 16, 0, 5);
  assert.equal(toWeekId(sunday), '2026-11-09');
  assert.equal(toWeekId(new Date(2026, 10, 9, 0, 0)), '2026-11-09');
  assert.equal(toWeekId(monday), '2026-11-16');
  assert.equal(formatWeekDateRange(new Date(2026, 10, 9)), '9-15 Nov');
  assert.equal(formatWeekDateRange(new Date(2026, 8, 28)), '28 Sep-4 Oct');
  assert.equal(formatWeekDateRange(new Date(2026, 11, 28)), '28 Dic-3 Ene');

  const sample = buildEightWeekHistory(sunday);
  const window = getRecentWeeks(sample, sunday);
  assert.equal(window.length, WEEKLY_CHART_WINDOW);
  assert.equal(window[0].weekId, '2026-09-21');
  assert.equal(window[0].weekLabel, '21 Sep');
  assert.equal(window[7].weekId, '2026-11-09');
  assert.equal(window[7].weekLabel, 'Esta sem.');
  assert.equal(window[7].dateRange, '9-15 Nov');
  assert.equal(window.filter((w) => w.isCurrentWeek).length, 1);

  // Al empezar una semana nueva, la clase se apunta en ella y la ventana avanza
  const nextWeek = recordLessonCompletionInWeeklyHistory(sample, monday);
  const nextWindow = getRecentWeeks(nextWeek, monday);
  assert.equal(nextWindow[7].weekId, '2026-11-16');
  assert.equal(nextWindow[7].lessonsCompleted, 1);
  assert.equal(nextWindow[7].isCurrentWeek, true);
  assert.equal(nextWindow[6].weekId, '2026-11-09');
  assert.equal(nextWindow[6].lessonsCompleted, 1);
  assert.equal(nextWindow[6].weekLabel, '9 Nov');
  assert.equal(nextWindow[6].isCurrentWeek, false);
  assert.equal(nextWindow[0].weekId, '2026-09-28');
  // El histórico completo conserva la semana que ya no cabe en el gráfico
  assert.ok(nextWeek.some((w) => w.weekId === '2026-09-21'));

  // Las semanas sin estudiar aparecen a cero en lugar de desaparecer
  const afterBreak = new Date(2026, 11, 2, 10); // miércoles, tres semanas después
  const returned = recordWordLearnedInWeeklyHistory(sample, 4, afterBreak);
  const breakWindow = getRecentWeeks(returned, afterBreak);
  assert.deepEqual(
    breakWindow.slice(-4).map((w) => [w.weekId, w.lessonsCompleted, w.wordsLearned]),
    [
      ['2026-11-09', 1, 11],
      ['2026-11-16', 0, 0],
      ['2026-11-23', 0, 0],
      ['2026-11-30', 0, 4],
    ]
  );

  // Un estudiante nuevo ve ocho semanas reales a cero, y su primera clase cae en la semana en curso
  const emptyWindow = getRecentWeeks([], sunday);
  assert.equal(emptyWindow.length, WEEKLY_CHART_WINDOW);
  assert.equal(emptyWindow[7].weekLabel, 'Esta sem.');
  const empty = calculateWeeklyProgressStats(emptyWindow);
  assert.equal(empty.totalLessons, 0);
  assert.equal(empty.currentWeekCount, 0);
  assert.equal(empty.bestWeekLabel, '-');
  assert.equal(getTotalLessons([]), 0);

  const firstLesson = recordLessonCompletionInWeeklyHistory([], sunday);
  assert.deepEqual(
    firstLesson.map((w) => [w.weekId, w.lessonsCompleted, w.wordsLearned, w.isCurrentWeek]),
    [['2026-11-09', 1, 0, true]]
  );
});

test('normalizeWeeklyHistory migrates legacy weeks without the sample student and ignores invalid data', () => {
  const now = new Date(2026, 10, 30, 9); // lunes 30 de noviembre: tres semanas después de la última guardada
  // Formato antiguo: historial de ejemplo fijo + lo que el estudiante añadió en la semana «actual»
  const legacy = [
    { weekId: 'w-1', weekLabel: 'Sem 1', dateRange: '21-27 Sep', lessonsCompleted: 1 },
    { weekId: 'w-7', weekLabel: 'Sem 7', dateRange: '2-8 Nov', lessonsCompleted: 2, wordsLearned: 16 },
    { weekId: 'w-8', weekLabel: 'Esta sem.', dateRange: '9-15 Nov', lessonsCompleted: 3, wordsLearned: 12, isCurrentWeek: true },
  ];
  const migrated = normalizeWeeklyHistory(legacy, now);
  // Solo queda la actividad real: 3 - 1 lecciones y 12 - 11 palabras, en su semana del calendario
  assert.deepEqual(
    migrated.map((w) => [w.weekId, w.dateRange, w.lessonsCompleted, w.wordsLearned, w.isCurrentWeek]),
    [['2026-11-09', '9-15 Nov', 2, 1, false]]
  );
  assert.equal(getTotalLessons(migrated), 2);
  assert.equal(getRecentWeeks(migrated, now)[7].lessonsCompleted, 0);

  // El historial de ejemplo intacto (sin actividad propia) equivale a empezar de cero
  const untouchedSample = [1, 1, 2, 1, 2, 2, 2, 1].map((lessonsCompleted, i) => ({
    weekId: `w-${i + 1}`,
    lessonsCompleted,
    wordsLearned: [6, 8, 12, 9, 14, 15, 16, 11][i],
  }));
  assert.deepEqual(normalizeWeeklyHistory(untouchedSample, now), []);

  const mixed = normalizeWeeklyHistory(
    [
      { weekId: '2026-11-25', lessonsCompleted: 1, wordsLearned: 2 }, // miércoles: se asigna a su lunes
      { weekId: '2026-11-23', lessonsCompleted: 1, wordsLearned: 3 },
      { weekId: '2026-11-30', lessonsCompleted: 1 },
      { weekId: '2026-02-31', lessonsCompleted: 9 },
      { weekId: 'semana-rara', lessonsCompleted: 9 },
      { weekId: '2026-11-16', lessonsCompleted: -4, wordsLearned: 'muchas' },
      'texto',
      null,
    ],
    now
  );
  assert.deepEqual(
    mixed.map((w) => [w.weekId, w.lessonsCompleted, w.wordsLearned, w.isCurrentWeek]),
    [
      ['2026-11-23', 2, 5, false],
      ['2026-11-30', 1, 0, true],
    ]
  );
  assert.deepEqual(normalizeWeeklyHistory('corrupto', now), []);
  assert.deepEqual(normalizeWeeklyHistory(null, now), []);
});

test('personal glossary detects words in class, saves with 1 click, and filters by tags', () => {
  const detected = detectNewWordsInTutorMessage(
    'Kaixo, Miren! Egun on. Gaur Mirenek liburua irakurri du.',
    '¡Hola, Miren! Buenos días. Hoy Miren ha leído el libro.',
    'Caso NORK · Ergativo'
  );
  assert.ok(detected.length >= 2);
  assert.ok(detected.some((d) => d.wordEu.toLowerCase() === 'egun on'));

  const added = addWordToPersonalGlossary(INITIAL_PERSONAL_GLOSSARY, {
    wordEu: 'Egun on',
    translationEs: 'Buenos días',
    lessonTopic: 'Saludos',
    savedAt: '2026-11-14T10:00:00.000Z',
  });
  assert.equal(added.added, true);
  assert.equal(added.entry.wordEu, 'Egun on');
  assert.ok(added.entry.tags.includes('agurrak'));

  const filteredByTag = filterPersonalGlossary(added.entries, 'agurrak', '');
  assert.ok(filteredByTag.some((e) => e.wordEu === 'Egun on'));

  const toggled = toggleTagOnGlossaryEntry(added.entries, added.entry.id, 'klasea');
  const updatedEntry = toggled.find((e) => e.id === added.entry.id);
  assert.ok(updatedEntry?.tags.includes('klasea'));

  const tagCounts = getGlossaryTagCounts(toggled);
  assert.ok(tagCounts.some((tc) => tc.tag === 'agurrak' && tc.count >= 1));

  const removed = removeWordFromPersonalGlossary(toggled, added.entry.id);
  assert.equal(removed.some((e) => e.id === added.entry.id), false);
});

test('study reminder triggers strictly after 48 hours of inactivity and resolves pending lesson', () => {
  assert.equal(STUDY_INACTIVITY_THRESHOLD_HOURS, 48);
  assert.equal(formatElapsedInactivityEs(48), '2 días');
  assert.equal(formatElapsedInactivityEs(52), '2 días y 4 horas');

  const now = new Date('2026-11-14T12:00:00.000Z');
  const exact48h = new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString();
  const over48h = new Date(now.getTime() - 52 * 60 * 60 * 1000).toISOString();

  const atBoundary = evaluateStudyInactivity({
    lastSessionAtIso: exact48h,
    completedLessons: 12,
    now,
  });
  assert.equal(atBoundary.shouldShow, false);

  const triggered = evaluateStudyInactivity({
    lastSessionAtIso: over48h,
    completedLessons: 12,
    now,
  });
  assert.equal(triggered.shouldShow, true);
  assert.equal(triggered.elapsedHours, 52);
  assert.equal(triggered.elapsedLabelEs, '2 días y 4 horas');

  const pendingPlan = resolvePendingLessonPlan(12, now);
  assert.equal(triggered.pendingDayIndex, pendingPlan.dayIndex);
  assert.equal(triggered.pendingTopic, pendingPlan.todayTopic);

  const dismissed = evaluateStudyInactivity({
    lastSessionAtIso: over48h,
    completedLessons: 12,
    now,
    isDismissed: true,
  });
  assert.equal(dismissed.shouldShow, false);

  // Sin ninguna sesión registrada (primera visita) no hay inactividad que avisar
  const firstVisit = evaluateStudyInactivity({ lastSessionAtIso: null, completedLessons: 12, now });
  assert.equal(firstVisit.shouldShow, false);
});

test('speechSynthesis selects Basque/Spanish voice, cancels previous speech, and plays text', () => {
  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevUtterance = (globalThis as Record<string, unknown>).SpeechSynthesisUtterance;

  let cancelCount = 0;
  const spokenList: { text: string; lang: string; rate: number; onend?: () => void }[] = [];

  class MockUtterance {
    text: string;
    lang = '';
    rate = 1;
    pitch = 1;
    voice: unknown = null;
    onend?: () => void;
    onerror?: () => void;
    constructor(text: string) {
      this.text = text;
    }
  }

  (globalThis as Record<string, unknown>).SpeechSynthesisUtterance = MockUtterance;
  (globalThis as Record<string, unknown>).window = {
    speechSynthesis: {
      cancel: () => {
        cancelCount += 1;
      },
      getVoices: () => [{ lang: 'eu-ES', name: 'Basque' }],
      speak: (u: { text: string; lang: string; rate: number; onend?: () => void }) => {
        spokenList.push(u);
      },
    },
  };

  try {
    assert.equal(isSpeechSupported(), true);
    let ended = false;
    const started = speakBasque('Mirenek', () => {
      ended = true;
    });
    assert.equal(started, true);
    assert.equal(cancelCount, 1);
    assert.equal(spokenList.length, 1);
    assert.equal(spokenList[0].text, 'Mirenek');
    assert.equal(spokenList[0].lang, 'eu-ES');
    spokenList[0].onend?.();
    assert.equal(ended, true);

    stopBasqueSpeech();
    assert.equal(cancelCount, 2);
  } finally {
    (globalThis as Record<string, unknown>).window = prevWindow;
    (globalThis as Record<string, unknown>).SpeechSynthesisUtterance = prevUtterance;
  }
});

test('buildPersonalGlossaryStudySheet formats full, filtered, and empty glossary study sheets for PDF print', () => {
  const fullSheet = buildPersonalGlossaryStudySheet(INITIAL_PERSONAL_GLOSSARY, {
    studentName: 'Miren',
    level: 'A1.1',
    generatedAt: new Date('2026-11-14T10:00:00.000Z'),
  });
  assert.equal(fullSheet.studentName, 'Miren');
  assert.equal(fullSheet.level, 'A1.1');
  assert.equal(fullSheet.totalWords, INITIAL_PERSONAL_GLOSSARY.length);
  assert.equal(fullSheet.titleEs, 'Ficha de estudio del glosario personal');
  assert.equal(fullSheet.filterSummary, 'Colección completa del glosario personal');
  assert.equal(fullSheet.reviewPrompts.length, INITIAL_PERSONAL_GLOSSARY.length);
  assert.equal(fullSheet.reviewPrompts[0].targetWordEu, 'Mirenek');
  assert.ok(fullSheet.tagBreakdown.some((t) => t.tag === 'ergatibo' && t.count === 2));

  const ergativeEntries = filterPersonalGlossary(INITIAL_PERSONAL_GLOSSARY, 'ergatibo', '');
  const filteredSheet = buildPersonalGlossaryStudySheet(ergativeEntries, {
    studentName: 'Miren',
    level: 'A1.1',
    activeTag: '#ergatibo',
    searchQuery: 'Miren',
    generatedAt: new Date('2026-11-14T10:00:00.000Z'),
  });
  assert.equal(filteredSheet.totalWords, 2);
  assert.equal(filteredSheet.titleEs, 'Ficha de estudio del glosario personal (#ergatibo)');
  assert.ok(filteredSheet.filterSummary.includes('Etiqueta #ergatibo'));
  assert.ok(filteredSheet.filterSummary.includes('Búsqueda «Miren»'));

  const emptySheet = buildPersonalGlossaryStudySheet([], {
    studentName: 'Miren',
    level: 'A1.1',
    activeTag: 'klasea',
  });
  assert.equal(emptySheet.totalWords, 0);
  assert.equal(emptySheet.reviewPrompts.length, 0);
  assert.equal(emptySheet.tagBreakdown.length, 0);
});

test('voiceNotes manages recording history, caps per word, formats duration, and maps mic errors', () => {
  assert.equal(formatRecordingDuration(0), '0:00');
  assert.equal(formatRecordingDuration(5), '0:05');
  assert.equal(formatRecordingDuration(15), '0:15');

  const note1 = buildVoiceNoteEntry({
    entryId: 'pg-init-1',
    audioDataUrl: 'data:audio/webm;base64,AAA',
    durationSeconds: 3,
    recordedAt: '2026-11-14T10:00:00.000Z',
  });
  const note2 = buildVoiceNoteEntry({
    entryId: 'pg-init-1',
    audioDataUrl: 'data:audio/webm;base64,BBB',
    durationSeconds: 99,
    recordedAt: '2026-11-14T10:05:00.000Z',
  });

  assert.equal(note1.durationSeconds, 3);
  assert.equal(note2.durationSeconds, MAX_VOICE_NOTE_SECONDS);

  let updated = addVoiceNoteToGlossaryEntries(INITIAL_PERSONAL_GLOSSARY, 'pg-init-1', note1);
  updated = addVoiceNoteToGlossaryEntries(updated, 'pg-init-1', note2);

  const target = updated.find((e) => e.id === 'pg-init-1');
  assert.equal(target?.voiceNotes?.length, 2);
  // Most recent recording first
  assert.equal(target?.voiceNotes?.[0].id, note2.id);
  assert.equal(countTotalVoiceNotes(updated), 2);

  // Enforce MAX_VOICE_NOTES_PER_ENTRY cap
  for (let i = 0; i < MAX_VOICE_NOTES_PER_ENTRY + 2; i += 1) {
    updated = addVoiceNoteToGlossaryEntries(
      updated,
      'pg-init-1',
      buildVoiceNoteEntry({
        entryId: 'pg-init-1',
        audioDataUrl: `data:audio/webm;base64,EXTRA_${i}`,
        durationSeconds: 2,
      })
    );
  }
  assert.equal(updated.find((e) => e.id === 'pg-init-1')?.voiceNotes?.length, MAX_VOICE_NOTES_PER_ENTRY);

  // Remove a recording
  const firstId = updated.find((e) => e.id === 'pg-init-1')!.voiceNotes![0].id;
  const afterRemove = removeVoiceNoteFromGlossaryEntries(updated, 'pg-init-1', firstId);
  assert.equal(
    afterRemove.find((e) => e.id === 'pg-init-1')?.voiceNotes?.length,
    MAX_VOICE_NOTES_PER_ENTRY - 1
  );

  assert.ok(mapMicrophoneErrorEs({ name: 'NotAllowedError' }).includes('denegado'));
  assert.ok(mapMicrophoneErrorEs({ name: 'NotFoundError' }).includes('micrófono'));
});

test('calculateErgative: final -r doubles before the suffix, except soft-r words', () => {
  assert.equal(calculateErgative('Ander', true).result, 'Anderrek');
  assert.equal(calculateErgative('Ander', true).suffix, '-ek');
  assert.equal(calculateErgative('Eibar', true).result, 'Eibarrek');
  assert.equal(calculateErgative('txakur', false).result, 'txakurrak');
  assert.equal(calculateErgative('ur', false).result, 'urak');
  assert.equal(calculateErgative('paper', false).result, 'paperak');
});

test('calculateErgative: pronouns and determiners use their own ergative forms', () => {
  assert.equal(calculateErgative('ni').result, 'nik');
  assert.equal(calculateErgative('Zu').result, 'Zuk');
  assert.equal(calculateErgative('hura').result, 'hark');
  assert.equal(calculateErgative('hau').result, 'honek');
  assert.equal(calculateErgative('hori').result, 'horrek');
  assert.equal(calculateErgative('bat').result, 'batek');
  assert.equal(calculateErgative('zuek').result, 'zuek');
  // Palabras que coinciden con propiedades heredadas de Object no deben romper el cálculo
  assert.equal(calculateErgative('constructor').result, 'constructorrak');
});

test('analyzeSentence accepts correct sentences without inventing corrections', () => {
  const correctSentences = [
    'Liburua irakurri dut', // sujeto «nik» omitido
    'Ez dut liburua irakurri', // negativa
    'Zuk liburua irakurri duzu',
    'Gaur Mirenek liburua irakurri du', // el sujeto no es la primera palabra
    'Liburua Mirenek irakurri du', // orden libre
    'Liburua irakurri du', // sujeto de 3.ª persona omitido
    'Liburu berria erosi du', // sustantivo + adjetivo forman un solo sintagma
    'Etxean liburua irakurri du',
    'Etxera liburua eraman du',
    'Ez du libururik irakurri',
    'Liburua irakurri nahi du',
    'Liburuak irakurri ditu', // -ak es el objeto plural
    'Ogia eta gazta jan ditu',
    'Neska gaztea ikusi du',
    'Mirenek Ane maite du',
    'Neskak Miren ikusi du',
    'Mutil batek liburua irakurri du',
    'Mirenek eta Jonek liburua irakurri dute',
    'Goizean jaikitzen naiz eta kafesnea edaten dut',
    'Mutilak etorri dira', // -ak es plural en NOR
    'Miren eta Jon etorri dira',
    'Miren pozik dago',
    'Gasteiztik nator',
    'Anderrek kafesnea edan du',
    'Kaixo, Miren! Zer moduz zaude?',
    '¿Por qué se usa du?', // pregunta en castellano: no se analiza
  ];
  for (const sentence of correctSentences) {
    const analysis = analyzeSentence(sentence);
    assert.equal(analysis.isCorrect, true, `debería aceptarse: ${sentence}`);
    assert.equal(analysis.suggestedCorrection, undefined, `no debería corregirse: ${sentence}`);
  }

  const omitted = analyzeSentence('Liburua irakurri dut');
  assert.equal(omitted.isTransitive, true);
  assert.equal(omitted.hasErgativeMark, false);
  assert.equal(omitted.auxiliary, 'dut');
  assert.equal(analyzeSentence('Eskerrik asko').auxiliary, undefined);
});

test('analyzeSentence locates the unmarked subject wherever it stands', () => {
  const missingErgative: [string, string][] = [
    ['Miren liburua irakurri du', 'Mirenek liburua irakurri du'],
    ['Gaur Miren liburua irakurri du', 'Gaur Mirenek liburua irakurri du'],
    ['Liburua Miren irakurri du', 'Liburua Mirenek irakurri du'],
    ['Miren ez du liburua irakurri', 'Mirenek ez du liburua irakurri'],
    ['Ander ura edan du', 'Anderrek ura edan du'],
    ['Txakur ura edan du', 'Txakurrak ura edan du'],
    ['Gizona liburua irakurri du', 'Gizonak liburua irakurri du'],
    ['Ikasle berria ariketa egin du', 'Ikasle berriak ariketa egin du'],
    ['Mutil bat liburua irakurri du', 'Mutil batek liburua irakurri du'],
    ['Nire ama liburu bat erosi du', 'Nire amak liburu bat erosi du'],
    ['Zu liburua irakurri duzu', 'Zuk liburua irakurri duzu'],
    ['Ni kafea edan dut', 'Nik kafea edan dut'],
    ['Hura liburua irakurri du', 'Hark liburua irakurri du'],
    ['Miren eta Jon liburua irakurri dute', 'Mirenek eta Jonek liburua irakurri dute'],
    ['Miren liburuak irakurri ditu', 'Mirenek liburuak irakurri ditu'],
    ['Zer irakurri du Miren?', 'Zer irakurri du Mirenek?'],
    ['Miren ura edan du eta Jon ogia jan du', 'Mirenek ura edan du eta Jonek ogia jan du'],
    ['Kaixo! Miren liburua irakurri du.', 'Kaixo! Mirenek liburua irakurri du.'],
  ];
  for (const [sentence, expected] of missingErgative) {
    const analysis = analyzeSentence(sentence);
    assert.equal(analysis.isCorrect, false, `debería revisarse: ${sentence}`);
    assert.equal(analysis.issue, 'missing-ergative', sentence);
    assert.equal(analysis.suggestedCorrection, expected);
  }
});

test('analyzeSentence flags ergative marks on intransitive verbs and single-r spellings', () => {
  const unexpectedErgative: [string, string][] = [
    ['Nik etorri naiz', 'Ni etorri naiz'],
    ['Mirenek etorri da', 'Miren etorri da'],
    ['Anek Donostiara joan da', 'Ane Donostiara joan da'],
    ['Mutilak etorri da', 'Mutila etorri da'],
    ['Mutilek etorri dira', 'Mutilak etorri dira'],
    ['Guk etxean gaude', 'Gu etxean gaude'],
    ['Mirenek eta Anek mendira joan dira', 'Miren eta Ane mendira joan dira'],
  ];
  for (const [sentence, expected] of unexpectedErgative) {
    const analysis = analyzeSentence(sentence);
    assert.equal(analysis.isCorrect, false, `debería revisarse: ${sentence}`);
    assert.equal(analysis.issue, 'unexpected-ergative', sentence);
    assert.equal(analysis.isTransitive, false);
    assert.equal(analysis.suggestedCorrection, expected);
  }

  const spelling = analyzeSentence('Anderek ura edan du');
  assert.equal(spelling.isCorrect, false);
  assert.equal(spelling.issue, 'double-r-spelling');
  assert.equal(spelling.hasErgativeMark, true);
  assert.equal(spelling.suggestedCorrection, 'Anderrek ura edan du');
  assert.equal(analyzeSentence('Txakurak ura edan du').suggestedCorrection, 'Txakurrak ura edan du');

  const reframed = reframeErrorNeutrally('double-r-spelling', 'Anderek');
  assert.ok(reframed.headline.includes('calibración'));
  assert.ok(reframed.calibrationMessage.includes('Anderrek'));
});

test('lesson content teaches the doubled -r form of Ander', () => {
  const sprint2 = CLASS_MICRO_SPRINTS.find((s) => s.id === 'sprint-2')!;
  const correctOption = sprint2.options.find((o) => o.isCorrect)!;
  assert.equal(correctOption.label, 'Anderrek ura edan du.');
  assert.equal(analyzeSentence(correctOption.label).isCorrect, true);
  assert.ok(sprint2.options.every((o) => !o.label.includes('Anderek')));

  const speechPhrases = getInternalSpeechProtocol('sprint-2').steps.map((s) => s.privateSpeechPhrase).join(' ');
  assert.ok(speechPhrases.includes('Anderrek'));
  assert.ok(!speechPhrases.includes('Anderek'));

  // Las frases modelo de las tarjetas de pista deben pasar el propio inspector
  for (const card of COGNITIVE_CUE_CARDS) {
    assert.equal(analyzeSentence(card.audioPhrase).isCorrect, true, card.audioPhrase);
  }
});

test('student profile and homework are restored safely from storage', () => {
  assert.deepEqual(normalizeStudentProfile(null), DEFAULT_STUDENT_PROFILE);
  assert.deepEqual(normalizeStudentProfile('corrupto'), DEFAULT_STUDENT_PROFILE);
  assert.deepEqual(normalizeStudentProfile([1, 2]), DEFAULT_STUDENT_PROFILE);

  const restored = normalizeStudentProfile({
    name: '  Sol  ',
    level: 'A1.2',
    completedLessons: 21,
    totalLessons: 40,
    streakDays: 9,
    learningProfile: 'tdah_altas_capacidades',
  });
  assert.equal(restored.name, 'Sol');
  assert.equal(restored.level, 'A1.2');
  assert.equal(restored.completedLessons, 21);
  assert.equal(restored.streakDays, 9);
  assert.equal(restored.learningProfile, 'tdah_altas_capacidades');
  assert.equal(getMilestoneStatus(restored.completedLessons).latestUnlocked?.thresholdLessons, 20);

  const partial = normalizeStudentProfile({
    name: '',
    completedLessons: -3,
    totalLessons: 'cuarenta',
    learningProfile: 'desconocido',
  });
  assert.equal(partial.name, DEFAULT_STUDENT_PROFILE.name);
  assert.equal(partial.completedLessons, 0);
  assert.equal(partial.totalLessons, DEFAULT_STUDENT_PROFILE.totalLessons);
  assert.equal(partial.learningProfile, DEFAULT_STUDENT_PROFILE.learningProfile);

  assert.deepEqual(normalizeHomeworkTasks(null, INITIAL_HOMEWORK_LIST), INITIAL_HOMEWORK_LIST);
  const tasks = normalizeHomeworkTasks(
    [
      {
        id: 'hw-1',
        status: 'entregada',
        statusLabelEs: 'entregada pendiente de corregir',
        submittedAnswer: 'Mirenek liburua irakurri du.',
        submittedAt: '2026-11-15T10:00:00.000Z',
        titleEs: 'título manipulado',
      },
      { id: 'hw-2', status: 'inventado' },
      { id: 'hw-desconocida', status: 'entregada' },
    ],
    INITIAL_HOMEWORK_LIST
  );
  assert.equal(tasks.length, INITIAL_HOMEWORK_LIST.length);
  assert.equal(tasks[0].status, 'entregada');
  assert.equal(tasks[0].submittedAnswer, 'Mirenek liburua irakurri du.');
  assert.equal(tasks[0].titleEs, INITIAL_HOMEWORK_LIST[0].titleEs);
  assert.deepEqual(tasks[1], INITIAL_HOMEWORK_LIST[1]);
});

test('a new student starts from zero, with no sample data', () => {
  assert.equal(DEFAULT_STUDENT_PROFILE.name, '');
  assert.equal(DEFAULT_STUDENT_PROFILE.completedLessons, 0);
  assert.equal(DEFAULT_STUDENT_PROFILE.streakDays, 0);
  assert.equal(getMilestoneStatus(DEFAULT_STUDENT_PROFILE.completedLessons).unlockedMilestones.length, 0);
  assert.equal(getMilestoneStatus(0).lessonsToNext, 5);

  // Todas las tareas empiezan pendientes y sin plazos relativos inventados
  assert.ok(INITIAL_HOMEWORK_LIST.every((task) => task.status === 'pendiente'));
  assert.ok(INITIAL_HOMEWORK_LIST.every((task) => !/hoy|ayer/i.test(task.dueDate)));
  assert.ok(INITIAL_HOMEWORK_LIST.every((task) => task.submittedAnswer === undefined));

  // Sin nombre todavía, el saludo no deja huecos
  const morning = new Date('2026-11-11T09:00:00');
  const greeting = getGreetingByTime('', morning);
  assert.equal(greeting.greetingEu, 'Egun on!');
  assert.equal(greeting.greetingEs, 'Buenos días');
  assert.equal(getGreetingByTime('  Sol ', morning).greetingEu, 'Egun on, Sol!');

  // La medalla se genera aunque no haya nombre
  const spec = buildMilestoneMedalSpec({ ...DEFAULT_STUDENT_PROFILE, completedLessons: 5 }, LESSON_MILESTONES[0], 0);
  assert.equal(spec.studentName, 'Ikaslea');
});

test('student-facing texts describe behaviour, not unmeasured brain processes', () => {
  // Lenguaje que la plataforma no puede medir (ver revision_evidencia.md, sección 1)
  const unsupportedClaims = /neuro|dopamin|sin[aá]p|prefrontal|plasticidad|cerebr|corteza|circuito|mesol[ií]mbic|control inhibitorio|atenci[oó]n ejecutiva/i;

  const studentTexts: string[] = [
    ...CLASS_MICRO_SPRINTS.flatMap((s) => [
      s.titleEs,
      s.physicalActionPrompt,
      s.completionMessage,
      s.whyRuleWorks,
      ...s.options.map((o) => o.calibrationFeedback),
    ]),
    ...COGNITIVE_CUE_CARDS.flatMap((c) => [c.pointOfPerformanceTip, c.whyRuleWorks, ...c.visualFormula.map((f) => f.slotHint)]),
    ...Object.values(SPRINT_INTERNAL_SPEECH_PROTOCOLS).flatMap((p) => [
      p.introPrompt,
      ...p.steps.flatMap((st) => [st.privateSpeechPhrase, st.executivePurpose]),
    ]),
    ...SPRINT_STREAK_BADGES.map((b) => b.rewardCue),
    ...Object.values(MICRO_BREAK_PROMPTS).map((p) => p.guidance),
    ...Object.values(SPEED_MODE_CONFIGS).map((c) => c.cognitiveLoadHint),
    ...Object.values(LEARNING_PROFILES).map((p) => p.summary),
    ...SESSION_MOOD_OPTIONS.flatMap((m) => [m.description, m.futureAdjustmentSummary]),
  ];

  assert.ok(studentTexts.length > 50);
  for (const text of studentTexts) {
    assert.doesNotMatch(text, unsupportedClaims, text);
  }

  // Las frases de ejemplo de las explicaciones de los sprints son correctas para el propio inspector
  for (const example of ['Harria erori da', 'Mirenek harria mugitu du', 'Anderrek ura edan du', 'Ane Donostiara joan da']) {
    assert.equal(analyzeSentence(example).isCorrect, true, example);
  }
});
