/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { WeeklyLessonRecord } from '../types';
import { calculateWeeklyProgressStats } from '../utils/weeklyProgress';
import { BarChart3 } from 'lucide-react';

type ChartMetricView = 'ambas' | 'palabras' | 'lecciones';

interface WeeklyProgressChartProps {
  weeklyLessons: WeeklyLessonRecord[];
}

export const WeeklyProgressChart: React.FC<WeeklyProgressChartProps> = ({ weeklyLessons }) => {
  const [metricView, setMetricView] = useState<ChartMetricView>('ambas');

  const stats = useMemo(
    () => calculateWeeklyProgressStats(weeklyLessons),
    [weeklyLessons]
  );

  const showLessons = metricView === 'ambas' || metricView === 'lecciones';
  const showWords = metricView === 'ambas' || metricView === 'palabras';

  return (
    <section
      aria-label="Gráfico de evolución de palabras aprendidas y lecciones completadas"
      className="bg-white border border-[#E4DFD5] rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-5"
    >
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#2D5D46] flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Asteko jarraipena · Evolución semanal</span>
          </div>
          <h3 className="font-display text-xl font-semibold text-[#1C1B1A] leading-snug">
            Palabras aprendidas y lecciones completadas
          </h3>
          <p className="text-xs text-[#66625C]">
            Cada palabra guardada en tu glosario y cada clase cerrada actualizan tu histórico semanal.
          </p>
        </div>

        {/* Selector de vista (Ambas / Palabras / Lecciones) */}
        <div
          role="group"
          aria-label="Métricas visibles en el gráfico"
          className="inline-flex items-center p-1 bg-[#EFECE4] rounded-lg text-[11px] self-start shrink-0"
        >
          {(
            [
              { id: 'ambas', label: 'Ambas' },
              { id: 'palabras', label: 'Palabras' },
              { id: 'lecciones', label: 'Lecciones' },
            ] as { id: ChartMetricView; label: string }[]
          ).map((tab) => {
            const isActive = metricView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMetricView(tab.id)}
                aria-pressed={isActive}
                className={`px-2.5 py-1 rounded font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white text-[#1C1B1A] shadow-2xs font-semibold'
                    : 'text-[#66625C] hover:text-[#1C1B1A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Leyenda discreta sin cápsulas */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-[#66625C]">
        {showLessons && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#D9822B] inline-block" aria-hidden="true" />
            <span>Lecciones completadas (barras · esta semana en verde)</span>
          </span>
        )}
        {showWords && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-0.5 bg-[#2B6CB0] inline-block" aria-hidden="true" />
            <span>Palabras aprendidas (línea azul)</span>
          </span>
        )}
      </div>

      {/* Gráfico Recharts ComposedChart con altura fija explícita */}
      <div className="w-full h-56 min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={weeklyLessons}
            margin={{
              top: 10,
              right: showWords ? -14 : 8,
              left: showLessons ? -22 : -18,
              bottom: 0,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4DFD5" />
            <XAxis
              dataKey="weekLabel"
              tick={{ fill: '#66625C', fontSize: 11 }}
              axisLine={{ stroke: '#E4DFD5' }}
              tickLine={false}
            />
            {showLessons && (
              <YAxis
                yAxisId="lessons"
                orientation="left"
                allowDecimals={false}
                tick={{ fill: '#66625C', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                domain={[0, 'dataMax + 1']}
              />
            )}
            {showWords && (
              <YAxis
                yAxisId="words"
                orientation={showLessons ? 'right' : 'left'}
                allowDecimals={false}
                tick={{ fill: '#2B6CB0', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                domain={[0, 'dataMax + 4']}
              />
            )}
            <Tooltip
              cursor={{ fill: '#FBF9F4' }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const record = payload[0].payload as WeeklyLessonRecord;
                return (
                  <div className="bg-white border border-[#1C1B1A] rounded-lg px-3 py-2 shadow-sm text-xs space-y-1">
                    <div className="font-semibold text-[#1C1B1A]">
                      {record.weekLabel} ({record.dateRange})
                    </div>
                    {showLessons && (
                      <div className="text-[#2D5D46] font-bold tabular-nums">
                        {record.lessonsCompleted}{' '}
                        {record.lessonsCompleted === 1
                          ? 'lección completada'
                          : 'lecciones completadas'}
                      </div>
                    )}
                    {showWords && (
                      <div className="text-[#2B6CB0] font-bold tabular-nums">
                        {record.wordsLearned}{' '}
                        {record.wordsLearned === 1
                          ? 'palabra aprendida'
                          : 'palabras aprendidas'}
                      </div>
                    )}
                  </div>
                );
              }}
            />
            {showLessons && (
              <Bar
                yAxisId="lessons"
                dataKey="lessonsCompleted"
                name="Lecciones completadas"
                radius={[6, 6, 0, 0]}
                maxBarSize={30}
                isAnimationActive={false}
              >
                {weeklyLessons.map((entry) => (
                  <Cell
                    key={entry.weekId}
                    fill={entry.isCurrentWeek ? '#2D5D46' : '#D9822B'}
                  />
                ))}
              </Bar>
            )}
            {showWords && (
              <Line
                yAxisId="words"
                type="monotone"
                dataKey="wordsLearned"
                name="Palabras aprendidas"
                stroke="#2B6CB0"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#2B6CB0', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                activeDot={{ r: 6, fill: '#1C1B1A', stroke: '#FFFFFF', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Resumen numérico */}
      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#E4DFD5] text-xs">
        <div className="p-2.5 bg-[#FBF9F4] rounded-lg border border-[#E4DFD5]">
          <div className="text-[10px] uppercase tracking-wide text-[#66625C]">
            Lecciones (periodo)
          </div>
          <div className="font-display text-base font-bold text-[#1C1B1A] tabular-nums">
            {stats.totalLessons} {stats.totalLessons === 1 ? 'clase' : 'clases'}
          </div>
          <div className="text-[11px] text-[#2D5D46] tabular-nums">
            Esta sem.: {stats.currentWeekCount}
          </div>
        </div>
        <div className="p-2.5 bg-[#FBF9F4] rounded-lg border border-[#E4DFD5]">
          <div className="text-[10px] uppercase tracking-wide text-[#66625C]">
            Palabras aprendidas
          </div>
          <div className="font-display text-base font-bold text-[#2B6CB0] tabular-nums">
            {stats.totalWordsLearned} {stats.totalWordsLearned === 1 ? 'palabra' : 'palabras'}
          </div>
          <div className="text-[11px] text-[#66625C] tabular-nums">
            Esta sem.: {stats.currentWeekWords} ({stats.averageWordsPerWeek}/sem)
          </div>
        </div>
        <div className="p-2.5 bg-[#FBF9F4] rounded-lg border border-[#E4DFD5]">
          <div className="text-[10px] uppercase tracking-wide text-[#66625C]">Mejor semana</div>
          <div className="font-display text-base font-bold text-[#2D5D46] tabular-nums">
            {stats.bestWeekLabel}
          </div>
          <div className="text-[11px] text-[#66625C] tabular-nums">
            {stats.bestWeekCount} {stats.bestWeekCount === 1 ? 'clase' : 'clases'} · {stats.bestWeekWords} pal.
          </div>
        </div>
      </div>
    </section>
  );
};
