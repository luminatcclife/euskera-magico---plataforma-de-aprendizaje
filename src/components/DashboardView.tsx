/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  ActiveTab,
  LearningProfileMode,
  MoodCheckInEntry,
  StudentProfile,
  StudyReminderStatus,
  WeeklyLessonRecord,
} from '../types';
import { 
  WEEKLY_SCHEDULE, 
  getGreetingByTime, 
  formatTimerSeconds, 
  HomeworkTask,
  DayLessonPlan 
} from '../utils/classSchedule';
import {
  CLASS_MICRO_SPRINTS,
  LEARNING_PROFILES,
  SPEED_MODE_CONFIGS,
  calculateSprintMomentum,
  getNextActiveSprint,
  evaluateSprintStreakBadges,
  getMoodConfig
} from '../utils/neuroAdaptive';
import { getRecentWeeks } from '../utils/weeklyProgress';
import { renderMoodIcon } from './MoodCheckInModal';
import { WeeklyProgressChart } from './WeeklyProgressChart';
import { MilestoneMedalCard } from './MilestoneMedalCard';
import { StudyNotificationCard } from './StudyNotificationCard';
import { ReviewDueCard } from './ReviewDueCard';
import { ReviewSummary } from '../utils/spacedReview';
import { ObjectivesPanel } from './ObjectivesPanel';
import { ObjectiveAction, SelfAssessmentRating, UnitProgress } from '../utils/courseObjectives';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ArrowRight, 
  Clock, 
  BookMarked, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  ChevronRight,
  Printer,
  Zap,
  Brain,
  Award
} from 'lucide-react';

interface DashboardViewProps {
  profile: StudentProfile;
  setProfile: React.Dispatch<React.SetStateAction<StudentProfile>>;
  setActiveTab: (tab: ActiveTab) => void;
  tasks: HomeworkTask[];
  completedSprintIds: string[];
  latestMood?: MoodCheckInEntry | null;
  weeklyLessons?: WeeklyLessonRecord[];
  studyReminderStatus?: StudyReminderStatus | null;
  onDismissStudyReminder?: () => void;
  reviewSummary?: ReviewSummary | null;
  onStartReview?: () => void;
  unitProgress?: UnitProgress | null;
  objectiveActions?: Record<string, ObjectiveAction>;
  onPracticeObjective?: (objectiveId: string) => void;
  onSelfAssessObjective?: (objectiveId: string, rating: SelfAssessmentRating) => void;
  onOpenClass: (plan: DayLessonPlan) => void;
  onOpenTaskModal: (task: HomeworkTask) => void;
  onOpenPrintModal: (sheetId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  setProfile,
  setActiveTab,
  tasks,
  completedSprintIds,
  latestMood = null,
  weeklyLessons = getRecentWeeks([]),
  studyReminderStatus = null,
  onDismissStudyReminder = () => {},
  reviewSummary = null,
  onStartReview = () => {},
  unitProgress = null,
  objectiveActions = {},
  onPracticeObjective = () => {},
  onSelfAssessObjective = () => {},
  onOpenClass,
  onOpenTaskModal,
  onOpenPrintModal
}) => {
  const nextSprint = getNextActiveSprint(CLASS_MICRO_SPRINTS, completedSprintIds);
  const momentum = calculateSprintMomentum(CLASS_MICRO_SPRINTS.length, completedSprintIds);
  const badgeEvaluation = evaluateSprintStreakBadges(CLASS_MICRO_SPRINTS, completedSprintIds);
  const activeModeConfig = LEARNING_PROFILES[profile.learningProfile];
  // Obtenemos día actual (1 = Lunes, etc.) o permitimos seleccionar otro día para exploración
  const currentDayOfWeek = new Date().getDay() || 1;
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(currentDayOfWeek);
  const activePlan = WEEKLY_SCHEDULE[selectedDayIndex] || WEEKLY_SCHEDULE[1];

  // Saludo dinámico según la hora del día
  const [greeting, setGreeting] = useState(() => getGreetingByTime(profile.name));
  useEffect(() => {
    setGreeting(getGreetingByTime(profile.name));
  }, [profile.name]);

  // Temporizador de 45 minutos (2700 segundos)
  const [timerSeconds, setTimerSeconds] = useState<number>(45 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [hasCompletedToday, setHasCompletedToday] = useState<boolean>(false);

  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            setHasCompletedToday(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  const handleToggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const handleResetTimer = () => {
    setIsTimerRunning(false);
    setTimerSeconds(45 * 60);
  };

  const getStatusBadge = (status: HomeworkTask['status']) => {
    switch (status) {
      case 'pendiente':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C04A38]">
            <span className="w-2 h-2 rounded-full bg-[#C04A38]" />
            Pendiente de entrega
          </span>
        );
      case 'entregada':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2B6CB0]">
            <span className="w-2 h-2 rounded-full bg-[#2B6CB0]" />
            Entregada · pendiente de corregir
          </span>
        );
      case 'fuera_de_plazo':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#66625C] line-through decoration-[#C04A38]">
            <AlertCircle className="w-3.5 h-3.5 text-[#C04A38]" />
            Fuera de plazo
          </span>
        );
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Saludo y Cabecera del Panel Principal */}
      <section className="bg-white border border-[#E4DFD5] rounded-xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-wider font-semibold text-[#C04A38] mb-1">
              {greeting.greetingEs}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl text-[#1C1B1A] font-semibold tracking-tight">
              {greeting.greetingEu}
            </h2>
            <p className="text-sm sm:text-base text-[#66625C] mt-2 max-w-2xl leading-relaxed">
              Mis clases de euskera · Hoy es <strong className="text-[#1C1B1A]">{activePlan.dayNameEs} ({activePlan.dayNameEu})</strong>, día dedicado a <strong className="text-[#2D5D46]">{activePlan.typeTitle}</strong>.
            </p>
          </div>

          {/* Selector de día para pedagogía activa */}
          <div className="flex flex-col items-start md:items-end gap-2">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFECE4] rounded-lg text-xs">
              {[1, 2, 3, 4, 5, 6].map(d => {
                const day = WEEKLY_SCHEDULE[d];
                const isSelected = selectedDayIndex === d;
                return (
                  <button
                    key={d}
                    onClick={() => {
                      setSelectedDayIndex(d);
                      setHasCompletedToday(false);
                    }}
                    className={`px-2.5 py-1.5 rounded font-medium transition-all ${
                      isSelected
                        ? 'bg-white text-[#1C1B1A] shadow-xs font-semibold'
                        : 'text-[#66625C] hover:text-[#1C1B1A]'
                    }`}
                    title={`${day.dayNameEs}: ${day.typeTitle}`}
                  >
                    {day.dayNameEs.slice(0, 3)}
                  </button>
                );
              })}
            </div>

            {/* Selector rápido visible en móvil */}
            <div className="flex sm:hidden items-center gap-1 p-1 bg-[#EFECE4] rounded-lg text-xs">
              {(['estandar', 'tdah_ejecutivo', 'tdah_altas_capacidades'] as LearningProfileMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setProfile(prev => ({ ...prev, learningProfile: mode }))}
                  className={`px-2 py-1 rounded font-medium ${
                    profile.learningProfile === mode
                      ? 'bg-white text-[#1C1B1A] shadow-2xs font-semibold'
                      : 'text-[#66625C]'
                  }`}
                >
                  {LEARNING_PROFILES[mode].shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* NOTIFICACIÓN DE ESTUDIO (Tras > 48 horas sin iniciar sesión) */}
      {studyReminderStatus && (
        <StudyNotificationCard
          status={studyReminderStatus}
          onResumePendingLesson={onOpenClass}
          onDismiss={onDismissStudyReminder}
        />
      )}

      {/* REPASO ESPACIADO: lo que toca recuperar hoy, con un único botón */}
      {reviewSummary && <ReviewDueCard summary={reviewSummary} onStartReview={onStartReview} />}

      {/* RUTA PRE-DECIDIDA: un único paso siguiente para reducir decisiones y carga extrínseca */}
      {profile.learningProfile !== 'estandar' && (
        <section className="bg-[#F0FDF4] border border-[#86EFAC] rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#2D5D46]">
              <Brain className="w-4 h-4" />
              <span>{activeModeConfig.label}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#1C1B1A]">{momentum.stateLabel}</span>
            </div>
            <h3 className="font-display text-lg sm:text-xl text-[#1C1B1A] font-semibold">
              {nextSprint
                ? `Paso único sugerido (${nextSprint.durationMinutes} min): ${nextSprint.titleEs}`
                : 'Todos los micro-sprints de hoy completados · Puedes iniciar la clase completa o repasar'}
            </h3>
            <p className="text-xs sm:text-sm text-[#66625C] max-w-3xl">
              {nextSprint
                ? nextSprint.physicalActionPrompt
                : activeModeConfig.summary}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block text-right pr-3 border-r border-[#86EFAC]">
              <div className="text-[11px] text-[#66625C] flex items-center justify-end gap-1">
                <Award className="w-3 h-3 text-[#D9822B]" aria-hidden="true" />
                <span>Insignias</span>
              </div>
              <div className="font-display text-sm font-bold text-[#1C1B1A] tabular-nums">
                {badgeEvaluation.latestUnlocked
                  ? `${badgeEvaluation.unlockedCount}/${badgeEvaluation.badges.length} · ${badgeEvaluation.latestUnlocked.titleEu}`
                  : `0/${badgeEvaluation.badges.length}`}
              </div>
            </div>
            <div className="hidden sm:block text-right pr-2 border-r border-[#86EFAC]">
              <div className="text-[11px] text-[#66625C]">Impulso</div>
              <div className="font-display text-lg font-bold text-[#2D5D46] tabular-nums">
                {momentum.completedCount}/{momentum.totalCount}
              </div>
            </div>
            <button
              onClick={() => onOpenClass(activePlan)}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#2D5D46] hover:bg-[#23503B] text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors shadow-xs"
            >
              <Zap className="w-4 h-4" />
              <span>{nextSprint ? `Empezar sprint (${nextSprint.durationMinutes} min)` : 'Entrar al aula'}</span>
            </button>
          </div>
        </section>
      )}

      {/* CALIBRACIÓN COGNITIVA TRAS EL ÚLTIMO REGISTRO DE ÁNIMO */}
      {latestMood && (() => {
        const moodCfg = getMoodConfig(latestMood.moodId);
        const speedCfg = SPEED_MODE_CONFIGS[latestMood.recommendedSpeedMode];
        return (
          <section
            aria-label="Calibración cognitiva según último ánimo"
            className="bg-white border border-[#E4DFD5] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FBF9F4] border border-[#C4BCAD] flex items-center justify-center shrink-0 text-[#2D5D46]">
                {renderMoodIcon(moodCfg.iconKey, 'w-5 h-5')}
              </div>
              <div className="space-y-0.5 text-xs">
                <div className="flex flex-wrap items-center gap-1.5 font-semibold text-[#1C1B1A]">
                  <span>Último registro de ánimo: {moodCfg.labelEs}</span>
                  <span aria-hidden="true" className="text-[#66625C]">·</span>
                  <span className="text-[#2D5D46]">Próxima clase ajustada a modo {speedCfg.label}</span>
                </div>
                <p className="text-[#66625C] leading-relaxed">
                  {moodCfg.futureAdjustmentSummary}
                  {latestMood.note ? ` · Nota: «${latestMood.note}»` : ''}
                </p>
              </div>
            </div>

            <div className="text-[11px] font-mono text-[#66625C] shrink-0 sm:text-right">
              {speedCfg.summaryLabel}
            </div>
          </section>
        );
      })()}

      {/* CUADRO PRINCIPAL: La clase de hoy, seguimiento de progreso y temporizador */}
      <section className="bg-[#FFFFFF] border-2 border-[#1C1B1A] rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          {/* Lado izquierdo: Datos académicos de la clase */}
          <div className="flex-1 space-y-6">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 bg-[#2D5D46] text-white text-xs font-semibold uppercase tracking-wider rounded">
                Gaurko Eskola · Clase de hoy
              </span>
              <span className="text-xs text-[#66625C] flex items-center gap-1 font-medium">
                <Clock className="w-3.5 h-3.5 text-[#2B6CB0]" />
                {hasCompletedToday ? 'Completada con éxito' : isTimerRunning ? 'En curso' : 'Listo para iniciar'}
              </span>
            </div>

            <div>
              <h3 className="font-display text-2xl sm:text-3xl text-[#1C1B1A] font-semibold leading-tight">
                {activePlan.todayTopic}
              </h3>
              <p className="text-sm text-[#66625C] mt-2 italic font-gloss">
                Objetivo psicopedagógico: {activePlan.objective}
              </p>
            </div>

            {/* Comparativa: Tema anterior vs Tema de hoy */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#E4DFD5]">
              <div className="p-3.5 bg-[#FBF9F4] rounded-lg border border-[#E4DFD5]">
                <div className="text-[11px] font-semibold text-[#66625C] uppercase tracking-wide">
                  Última clase (Aurreko gaia)
                </div>
                <div className="text-xs font-medium text-[#1C1B1A] mt-1 line-clamp-2">
                  {activePlan.previousTopic}
                </div>
              </div>

              <div className="p-3.5 bg-[#F0FDF4] rounded-lg border border-[#86EFAC]">
                <div className="text-[11px] font-semibold text-[#2D5D46] uppercase tracking-wide">
                  Tema de hoy (Gaurko ikasgaia)
                </div>
                <div className="text-xs font-semibold text-[#1C1B1A] mt-1 line-clamp-2">
                  {activePlan.todayTopic}
                </div>
              </div>
            </div>

            {/* Metodología psicopedagógica del día */}
            <div className="flex items-start gap-2.5 text-xs text-[#66625C]">
              <Sparkles className="w-4 h-4 text-[#D9822B] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#1C1B1A]">Enfoque de retención:</strong> {activePlan.pedagogicalFocus}
              </span>
            </div>
          </div>

          {/* Lado derecho: Temporizador de 45 min y Botón Empezar Clase */}
          <div className="lg:w-80 flex flex-col items-center justify-center p-6 bg-[#FBF9F4] border border-[#E4DFD5] rounded-xl text-center space-y-4">
            <div className="text-xs uppercase tracking-wider text-[#66625C] font-medium">
              Eskolaren iraupena · 45 min
            </div>

            {/* Reloj Digital con Fuente Serif Clara */}
            <div className="font-display text-5xl font-bold tracking-tight text-[#1C1B1A]">
              {formatTimerSeconds(timerSeconds)}
            </div>

            {/* Controles de Temporizador */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleTimer}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#C4BCAD] bg-white text-xs font-medium text-[#1C1B1A] hover:bg-[#EFECE4] transition-colors"
              >
                {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isTimerRunning ? 'Pausar' : 'Temporizar'}
              </button>
              <button
                onClick={handleResetTimer}
                className="p-1.5 rounded-md border border-[#C4BCAD] bg-white text-[#66625C] hover:text-[#1C1B1A] hover:bg-[#EFECE4] transition-colors"
                title="Reiniciar 45 min"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* BOTÓN PRINCIPAL: Empezar Clase */}
            <button
              onClick={() => onOpenClass(activePlan)}
              className="w-full flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#C04A38] hover:bg-[#A83827] text-white font-medium text-sm sm:text-base rounded-xl transition-all shadow-sm hover:shadow active:scale-[0.99] font-sans"
            >
              <span>Comenzar clase interactiva</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onOpenPrintModal('sheet-diario-clase')}
              className="text-xs text-[#2B6CB0] hover:underline flex items-center gap-1 font-medium"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir plantilla de Diario de clase (A4)
            </button>
          </div>
        </div>
      </section>

      {/* OBJETIVOS DE LA UNIDAD: qué puede hacer ya el alumno, según la práctica */}
      {unitProgress && (
        <ObjectivesPanel
          unitProgress={unitProgress}
          actions={objectiveActions}
          onPractice={onPracticeObjective}
          onSelfAssess={onSelfAssessObjective}
        />
      )}

      {/* EVOLUCIÓN SEMANAL (RECHARTS) Y MEDALLA DIGITAL POR HITOS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <WeeklyProgressChart weeklyLessons={weeklyLessons} />
        <MilestoneMedalCard profile={profile} />
      </div>

      {/* DEBAJO DEL CUADRO: Recordatorio de tareas a presentar hoy */}
      <section className="bg-white border border-[#E4DFD5] rounded-xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-xl text-[#1C1B1A] font-semibold">
              Gaurko zereginak eta ariketak
            </h3>
            <p className="text-xs sm:text-sm text-[#66625C]">
              Recordatorio de tareas para presentar hoy · Seguimiento continuo sin estrés
            </p>
          </div>

          <button
            onClick={() => setActiveTab('tareas')}
            className="text-xs font-semibold text-[#2B6CB0] hover:underline flex items-center gap-1"
          >
            <span>Ver todas las entregas</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Lista de tareas con estados */}
        <div className="divide-y divide-[#E4DFD5]">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-serif text-sm font-semibold text-[#1C1B1A] group-hover:text-[#C04A38] transition-colors">
                    {task.titleEu}
                  </span>
                  <span className="text-xs text-[#66625C]">· {task.titleEs}</span>
                </div>
                <div className="text-xs text-[#66625C]">
                  Entrega: <strong className="text-[#1C1B1A]">{task.dueDate}</strong> — {task.instructions}
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                {getStatusBadge(task.status)}
                
                <button
                  onClick={() => onOpenTaskModal(task)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#C4BCAD] bg-white text-[#1C1B1A] hover:bg-[#EFECE4] transition-colors"
                >
                  {task.status === 'pendiente' ? 'Entregar tarea' : 'Ver entrega'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Accesos rápidos a las áreas clave del curso */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <button
          type="button"
          onClick={() => setActiveTab('cuaderno')}
          className="text-left p-6 bg-white border border-[#E4DFD5] hover:border-[#2D5D46] rounded-xl transition-all cursor-pointer group space-y-2"
        >
          <div className="w-10 h-10 rounded-lg bg-[#F0FDF4] text-[#2D5D46] flex items-center justify-center">
            <BookMarked className="w-5 h-5" />
          </div>
          <h4 className="font-display text-lg text-[#1C1B1A] font-semibold group-hover:text-[#2D5D46] transition-colors">
            Ikasketa koadernoa
          </h4>
          <p className="text-xs text-[#66625C] leading-relaxed">
            Jerarquía modular con etiquetas y fichas imprimibles en blanco y negro (A4) diseñadas para no gastar tinta.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('gramatica')}
          className="text-left p-6 bg-white border border-[#E4DFD5] hover:border-[#C04A38] rounded-xl transition-all cursor-pointer group space-y-2"
        >
          <div className="w-10 h-10 rounded-lg bg-[#FEF2F2] text-[#C04A38] flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <h4 className="font-display text-lg text-[#1C1B1A] font-semibold group-hover:text-[#C04A38] transition-colors">
            Gramatika & Hiztegia
          </h4>
          <p className="text-xs text-[#66625C] leading-relaxed">
            Calculadora de ergativo (-k), conversor del sistema numérico vigesimal (35 = hogeita hamabost) y tabla de casos.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('juegos')}
          className="text-left p-6 bg-white border border-[#E4DFD5] hover:border-[#2B6CB0] rounded-xl transition-all cursor-pointer group space-y-2"
        >
          <div className="w-10 h-10 rounded-lg bg-[#EBF4FF] text-[#2B6CB0] flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h4 className="font-display text-lg text-[#1C1B1A] font-semibold group-hover:text-[#2B6CB0] transition-colors">
            Ahozko jolasak
          </h4>
          <p className="text-xs text-[#66625C] leading-relaxed">
            Juegos didácticos para perder el miedo a hablar: reto de números vigesimales y rompecabezas de sufijos.
          </p>
        </button>
      </section>
    </div>
  );
};
