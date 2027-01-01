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
import { filterPill } from './platStyles';

type ChartMetricView = 'ambas' | 'palabras' | 'lecciones';

const METRIC_VIEWS: { id: ChartMetricView; label: string }[] = [
  { id: 'ambas', label: 'Las dos cosas' },
  { id: 'lecciones', label: 'Clases' },
  { id: 'palabras', label: 'Palabras' },
];

/** Colores del sistema «Plataforma»: Recharts los necesita como texto. */
const LINE = '#dcd3c5';
const MUTED = '#55625c';
const UR = '#2a6788';
const MENTA = '#92bc9f';
const MENTA_STRONG = '#2e6a4b';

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
      aria-label="Clases y palabras por semana"
      className="bg-plat-raised rounded-[20px] lg:rounded-[28px] shadow-plat-card p-4 lg:p-6 space-y-5"
    >
      <div className="space-y-3">
        <h2 className="font-rounded font-semibold text-[28px] leading-[34px]">Semana a semana</h2>
        <div role="group" aria-label="Qué ver en el gráfico" className="flex flex-wrap gap-2">
          {METRIC_VIEWS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setMetricView(id)}
              aria-pressed={metricView === id}
              className={filterPill(metricView === id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] leading-[22px]">
        {showLessons && (
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-plat-menta" aria-hidden="true" />
            Clases (esta semana, más oscura)
          </span>
        )}
        {showWords && (
          <span className="inline-flex items-center gap-2">
            <span className="w-4 h-1 rounded-full bg-plat-ur" aria-hidden="true" />
            Palabras guardadas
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
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={LINE} />
            <XAxis
              dataKey="weekLabel"
              tick={{ fill: MUTED, fontSize: 14 }}
              axisLine={{ stroke: LINE }}
              tickLine={false}
            />
            {showLessons && (
              <YAxis
                yAxisId="lessons"
                orientation="left"
                allowDecimals={false}
                tick={{ fill: MUTED, fontSize: 14 }}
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
                tick={{ fill: UR, fontSize: 14 }}
                axisLine={false}
                tickLine={false}
                domain={[0, 'dataMax + 4']}
              />
            )}
            <Tooltip
              cursor={{ fill: '#f7f3ec' }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const record = payload[0].payload as WeeklyLessonRecord;
                return (
                  <div className="bg-plat-raised border border-plat-line-strong rounded-xl px-3 py-2 shadow-plat-float text-[15px] leading-[22px]">
                    <div className="font-bold">
                      {record.weekLabel} ({record.dateRange})
                    </div>
                    {showLessons && (
                      <div className="tabular-nums">
                        {record.lessonsCompleted}{' '}
                        {record.lessonsCompleted === 1
                          ? 'clase'
                          : 'clases'}
                      </div>
                    )}
                    {showWords && (
                      <div className="text-plat-ur tabular-nums">
                        {record.wordsLearned}{' '}
                        {record.wordsLearned === 1
                          ? 'palabra guardada'
                          : 'palabras guardadas'}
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
                name="Clases"
                radius={[6, 6, 0, 0]}
                maxBarSize={30}
                isAnimationActive={false}
              >
                {weeklyLessons.map((entry) => (
                  <Cell
                    key={entry.weekId}
                    fill={entry.isCurrentWeek ? MENTA_STRONG : MENTA}
                  />
                ))}
              </Bar>
            )}
            {showWords && (
              <Line
                yAxisId="words"
                type="monotone"
                dataKey="wordsLearned"
                name="Palabras guardadas"
                stroke={UR}
                strokeWidth={2.5}
                dot={{ r: 4, fill: UR, stroke: '#fffdf9', strokeWidth: 1.5 }}
                activeDot={{ r: 6, fill: '#22302b', stroke: '#fffdf9', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <dl className="grid gap-3 sm:grid-cols-3 pt-4 border-t border-plat-line text-[17px] leading-6">
        {[
          ['Clases', `${stats.totalLessons}`, `Esta semana: ${stats.currentWeekCount}`],
          ['Palabras guardadas', `${stats.totalWordsLearned}`, `Esta semana: ${stats.currentWeekWords}`],
          [
            'Tu mejor semana',
            stats.bestWeekLabel,
            `${stats.bestWeekCount} ${stats.bestWeekCount === 1 ? 'clase' : 'clases'} y ${stats.bestWeekWords} ${
              stats.bestWeekWords === 1 ? 'palabra' : 'palabras'
            }`,
          ],
        ].map(([label, value, detail]) => (
          <div key={label}>
            <dt className="text-[15px] text-plat-muted">{label}</dt>
            <dd className="font-rounded font-semibold text-[22px] leading-7 tabular-nums">{value}</dd>
            <dd className="text-[15px] text-plat-muted tabular-nums">{detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
