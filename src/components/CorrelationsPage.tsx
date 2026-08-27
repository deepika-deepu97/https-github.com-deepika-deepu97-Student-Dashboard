/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Line,
  ComposedChart,
} from 'recharts';
import {
  GitCompare,
  TrendingUp,
  Info,
  Sliders,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import { NumericField, Student } from '../types';
import { calculateCorrelation, calculateCorrelationMatrix } from '../utils/dataProcessing';

interface CorrelationsPageProps {
  students: Student[];
  onSelectStudent: (student: Student) => void;
}

export const CorrelationsPage: React.FC<CorrelationsPageProps> = ({
  students,
  onSelectStudent,
}) => {
  const [varX, setVarX] = useState<NumericField>('daily_study_hours');
  const [varY, setVarY] = useState<NumericField>('exam_score');

  const corrMatrix = calculateCorrelationMatrix(students);

  const activeCorr = calculateCorrelation(
    students.map((s) => s[varX]),
    students.map((s) => s[varY]),
    varX,
    varY
  );

  const getHeatmapColor = (r: number) => {
    if (r === 1) return 'bg-blue-600 text-white font-bold';
    if (r >= 0.6) return 'bg-blue-500 text-white font-semibold';
    if (r >= 0.3) return 'bg-blue-200 text-blue-900 font-medium';
    if (r >= 0.1) return 'bg-blue-50 text-blue-800';
    if (r > -0.1) return 'bg-slate-100 text-slate-700';
    if (r > -0.3) return 'bg-rose-50 text-rose-800';
    if (r > -0.6) return 'bg-rose-200 text-rose-900 font-medium';
    return 'bg-rose-500 text-white font-semibold';
  };

  const variableOptions: { id: NumericField; label: string }[] = [
    { id: 'daily_study_hours', label: 'Daily Study Hours (hrs)' },
    { id: 'attendance_percent', label: 'Attendance Rate (%)' },
    { id: 'exam_score', label: 'Exam Score (0-100)' },
    { id: 'study_efficiency', label: 'Study Efficiency Index' },
    { id: 'age', label: 'Student Age (years)' },
  ];

  // Min and max for domain
  const minX = Math.min(...students.map((s) => s[varX]));
  const maxX = Math.max(...students.map((s) => s[varX]));

  return (
    <div className="space-y-6">
      {/* 1. INTERACTIVE PAIRWISE REGRESSION EXPLORER */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-blue-50 text-blue-600">
                <TrendingUp className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-bold text-slate-900">
                Bivariate Scatter Plot & Linear Regression Model
              </h3>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Select any two continuous variables to compute Pearson r, regression equation, and R²
            </p>
          </div>

          {/* Variable selectors */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-xs">
              <span className="text-slate-500 font-medium">X (Indep):</span>
              <select
                value={varX}
                onChange={(e) => setVarX(e.target.value as NumericField)}
                className="bg-transparent text-slate-800 font-semibold focus:outline-none cursor-pointer"
              >
                {variableOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <span className="text-slate-400 font-mono text-xs">vs</span>

            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-xs">
              <span className="text-slate-500 font-medium">Y (Dep):</span>
              <select
                value={varY}
                onChange={(e) => setVarY(e.target.value as NumericField)}
                className="bg-transparent text-slate-800 font-semibold focus:outline-none cursor-pointer"
              >
                {variableOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Statistical Summary Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Pearson r</span>
            <div className="text-xl font-bold font-mono text-blue-600 mt-0.5">
              {activeCorr.r.toFixed(3)}
            </div>
            <span className="text-[10px] text-slate-500 block">{activeCorr.strength}</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Coefficient R²</span>
            <div className="text-xl font-bold font-mono text-indigo-600 mt-0.5">
              {activeCorr.rSquared.toFixed(3)}
            </div>
            <span className="text-[10px] text-slate-500 block">
              {(activeCorr.rSquared * 100).toFixed(1)}% variance explained
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Fitted Slope (m)</span>
            <div className="text-xl font-bold font-mono text-slate-800 mt-0.5">
              {activeCorr.slope.toFixed(3)}
            </div>
            <span className="text-[10px] text-slate-500 block">ΔY per 1-unit ΔX</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Intercept (c)</span>
            <div className="text-xl font-bold font-mono text-slate-800 mt-0.5">
              {activeCorr.intercept.toFixed(2)}
            </div>
            <span className="text-[10px] text-slate-500 block">Expected Y at X=0</span>
          </div>
        </div>

        {/* Scatter Chart */}
        <div className="h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                type="number"
                dataKey={varX}
                name={corrMatrix.displayNames[varX]}
                tick={{ fontSize: 10, fill: '#64748b' }}
                label={{
                  value: corrMatrix.displayNames[varX],
                  position: 'bottom',
                  offset: 5,
                  fontSize: 11,
                  fill: '#475569',
                }}
              />
              <YAxis
                type="number"
                dataKey={varY}
                name={corrMatrix.displayNames[varY]}
                tick={{ fontSize: 10, fill: '#64748b' }}
                label={{
                  value: corrMatrix.displayNames[varY],
                  angle: -90,
                  position: 'insideLeft',
                  offset: 0,
                  fontSize: 11,
                  fill: '#475569',
                }}
              />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data: Student = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white p-2.5 rounded-xl text-xs shadow-lg space-y-1 border border-slate-700">
                        <p className="font-bold text-blue-400">{data.name} ({data.student_id})</p>
                        <p className="text-slate-300">Course: {data.course}</p>
                        <div className="flex gap-3 pt-1 border-t border-slate-800 text-[11px]">
                          <span>{corrMatrix.displayNames[varX]}: <b>{data[varX]}</b></span>
                          <span>{corrMatrix.displayNames[varY]}: <b>{data[varY]}</b></span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Scatter
                name="Students"
                data={students}
                fill="#3b82f6"
                opacity={0.65}
                onClick={(entry) => onSelectStudent(entry)}
                className="cursor-pointer"
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        {/* Narrative interpretation */}
        <div className="mt-3 p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-slate-700 space-y-1">
          <div className="font-bold text-blue-900 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            Empirical Model Interpretation:
          </div>
          <p className="leading-relaxed">
            The estimated linear relationship is{' '}
            <code className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-blue-200 text-blue-800">
              {corrMatrix.displayNames[varY]} = {activeCorr.slope.toFixed(2)} × ({corrMatrix.displayNames[varX]}) + {activeCorr.intercept.toFixed(2)}
            </code>
            . This represents a <b>{activeCorr.strength.toLowerCase()}</b>. Approximately{' '}
            <b>{(activeCorr.rSquared * 100).toFixed(1)}%</b> of the variation in{' '}
            {corrMatrix.displayNames[varY]} can be mathematically accounted for by {corrMatrix.displayNames[varX]}.
          </p>
        </div>
      </div>

      {/* 2. COMPLETE CORRELATION MATRIX & INTERPRETATION GUIDE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Full matrix */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Pairwise Pearson Correlation Heatmap
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Full 5×5 symmetric correlation matrix across student dimensions
              </p>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-xs text-center border-collapse">
              <thead>
                <tr>
                  <th className="p-3 text-left font-semibold text-slate-500 bg-slate-50 rounded-tl-lg">
                    Dimension
                  </th>
                  {corrMatrix.variables.map((v) => (
                    <th key={v} className="p-3 font-semibold text-slate-700 bg-slate-50">
                      {corrMatrix.displayNames[v]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {corrMatrix.variables.map((v1) => (
                  <tr key={v1}>
                    <td className="p-3 text-left font-semibold text-slate-800 bg-slate-50/70 whitespace-nowrap">
                      {corrMatrix.displayNames[v1]}
                    </td>
                    {corrMatrix.variables.map((v2) => {
                      const cell = corrMatrix.matrix[v1][v2];
                      return (
                        <td key={v2} className="p-2">
                          <button
                            onClick={() => {
                              setVarX(v1);
                              setVarY(v2);
                            }}
                            className={`w-full py-2 px-3 rounded-lg font-mono text-xs transition-transform hover:scale-105 cursor-pointer shadow-2xs ${getHeatmapColor(
                              cell.r
                            )}`}
                            title={`Click to plot: ${corrMatrix.displayNames[v1]} vs ${corrMatrix.displayNames[v2]}`}
                          >
                            {cell.r.toFixed(2)}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-slate-400 mt-3 italic">
            Tip: Click any correlation value in the table to instantly graph that pairwise combination above.
          </p>
        </div>

        {/* Statistical Reference Guide */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Info className="w-4 h-4 text-blue-600" />
            <h4 className="text-sm font-bold text-slate-900">Statistical Reference</h4>
          </div>

          <div className="space-y-2.5 text-xs text-slate-600">
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="font-bold text-slate-800 block">Pearson r Scale:</span>
              <ul className="mt-1 space-y-1 text-[11px]">
                <li>• <b>+0.7 to +1.0:</b> Strong positive correlation</li>
                <li>• <b>+0.4 to +0.7:</b> Moderate positive correlation</li>
                <li>• <b>+0.1 to +0.4:</b> Weak positive correlation</li>
                <li>• <b>-0.1 to +0.1:</b> Negligible / No linear relation</li>
                <li>• <b>&lt; -0.1:</b> Inverse / Negative correlation</li>
              </ul>
            </div>

            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
              <span className="font-bold block flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" />
                Data Science Best Practice:
              </span>
              <p className="text-[11px] mt-1 leading-relaxed">
                <b>Correlation ≠ Causation.</b> While daily study hours and attendance exhibit strong positive correlations with exam performance, observational datasets alone cannot establish unconfounded causality without controlled experimental intervention.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
