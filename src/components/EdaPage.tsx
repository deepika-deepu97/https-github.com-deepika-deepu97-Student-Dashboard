/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LabelList,
} from 'recharts';
import {
  BarChart3,
  Calculator,
  Layers,
  Sparkles,
  FileCheck2,
  TrendingUp,
} from 'lucide-react';
import { Student } from '../types';
import {
  calculateDescriptiveStats,
  calculatePerformanceDistribution,
  calculateScoreDistribution,
  calculateStudyHoursHistogram,
} from '../utils/dataProcessing';

interface EdaPageProps {
  students: Student[];
}

export const EdaPage: React.FC<EdaPageProps> = ({ students }) => {
  // Descriptive Stats Calculations for core numeric variables
  const statsStudy = calculateDescriptiveStats(
    students.map((s) => s.daily_study_hours),
    'daily_study_hours',
    'Daily Study Hours (hrs)'
  );
  const statsAtt = calculateDescriptiveStats(
    students.map((s) => s.attendance_percent),
    'attendance_percent',
    'Attendance Rate (%)'
  );
  const statsScore = calculateDescriptiveStats(
    students.map((s) => s.exam_score),
    'exam_score',
    'Exam Score (0-100)'
  );
  const statsEfficiency = calculateDescriptiveStats(
    students.map((s) => s.study_efficiency),
    'study_efficiency',
    'Study Efficiency Index'
  );
  const statsAge = calculateDescriptiveStats(
    students.map((s) => s.age),
    'age',
    'Student Age (years)'
  );

  const statsList = [statsScore, statsAtt, statsStudy, statsEfficiency, statsAge];

  // Age Distribution
  const ageCounts: Record<number, number> = {};
  for (const s of students) {
    ageCounts[s.age] = (ageCounts[s.age] || 0) + 1;
  }
  const ageDistData = Object.entries(ageCounts)
    .map(([age, count]) => ({ age: `${age}y`, count, rawAge: Number(age) }))
    .sort((a, b) => a.rawAge - b.rawAge);

  // Score distribution in bins
  const scoreBinsData = calculateScoreDistribution(students);

  // Study hours distribution
  const studyHistData = calculateStudyHoursHistogram(students);

  // Attendance distribution in 10% bins
  const att10Bins: Record<string, number> = {
    '40–49%': 0,
    '50–59%': 0,
    '60–69%': 0,
    '70–79%': 0,
    '80–89%': 0,
    '90–100%': 0,
  };
  for (const s of students) {
    const a = s.attendance_percent;
    if (a < 50) att10Bins['40–49%']++;
    else if (a < 60) att10Bins['50–59%']++;
    else if (a < 70) att10Bins['60–69%']++;
    else if (a < 80) att10Bins['70–79%']++;
    else if (a < 90) att10Bins['80–89%']++;
    else att10Bins['90–100%']++;
  }
  const attDistData = Object.entries(att10Bins).map(([range, count]) => ({ range, count }));

  // Course Breakdown
  const courseCounts: Record<string, number> = {};
  for (const s of students) {
    courseCounts[s.course] = (courseCounts[s.course] || 0) + 1;
  }
  const courseDistData = Object.entries(courseCounts).map(([course, count]) => ({
    course,
    count,
    percentage: Number(((count / (students.length || 1)) * 100).toFixed(1)),
  }));

  // Performance breakdown
  const perfDistData = calculatePerformanceDistribution(students);

  return (
    <div className="space-y-6">
      {/* Dataset Shape & Variable Taxonomy */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Total Observations
          </span>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
            {students.length.toLocaleString()}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Row records in active cohort</span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Total Features
          </span>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">11</div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Attributes per student</span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Numeric Variables
          </span>
          <div className="text-2xl font-bold font-mono text-blue-600 mt-1">5</div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Score, Att, Study, Eff, Age</span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Categorical Variables
          </span>
          <div className="text-2xl font-bold font-mono text-indigo-600 mt-1">6</div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">ID, Name, City, Course, Level, Date</span>
        </div>
      </div>

      {/* 1. DESCRIPTIVE STATISTICS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-blue-50 text-blue-600">
                <Calculator className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-bold text-slate-900">
                Parametric & Non-Parametric Descriptive Statistics
              </h3>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Comprehensive statistical summary (Mean, Median, Std Dev, Min, Q1, Q3, Max, IQR)
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
            N = {students.length}
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
                <th className="p-3">Variable</th>
                <th className="p-3 text-right">Count</th>
                <th className="p-3 text-right">Mean (x̄)</th>
                <th className="p-3 text-right">Median (x̃)</th>
                <th className="p-3 text-right">Std Dev (σ)</th>
                <th className="p-3 text-right">Min</th>
                <th className="p-3 text-right">Q1 (25%)</th>
                <th className="p-3 text-right">Q3 (75%)</th>
                <th className="p-3 text-right">Max</th>
                <th className="p-3 text-right">IQR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {statsList.map((stat) => (
                <tr key={stat.metric} className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-3 font-semibold text-slate-800">
                    {stat.displayName}
                  </td>
                  <td className="p-3 text-right font-mono text-slate-600">{stat.count}</td>
                  <td className="p-3 text-right font-mono font-bold text-blue-600">{stat.mean}</td>
                  <td className="p-3 text-right font-mono font-medium text-slate-800">{stat.median}</td>
                  <td className="p-3 text-right font-mono text-slate-600">{stat.stdDev}</td>
                  <td className="p-3 text-right font-mono text-slate-600">{stat.min}</td>
                  <td className="p-3 text-right font-mono text-slate-600">{stat.q1}</td>
                  <td className="p-3 text-right font-mono text-slate-600">{stat.q3}</td>
                  <td className="p-3 text-right font-mono text-slate-600">{stat.max}</td>
                  <td className="p-3 text-right font-mono text-slate-600">{stat.iqr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. NUMERIC DISTRIBUTIONS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Exam Score Distribution */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Exam Score Binned Distribution</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Frequency count across 10-point grade bands
              </p>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-semibold border border-rose-200">
              Pass Mark = 40
            </span>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreBinsData} margin={{ top: 20, right: 10, left: -15, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  formatter={(val: any) => [`${val} students`, 'Frequency']}
                  contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {scoreBinsData.map((entry) => (
                    <Cell
                      key={entry.range}
                      fill={entry.status === 'Fail' ? '#ef4444' : '#3b82f6'}
                    />
                  ))}
                  <LabelList dataKey="count" position="top" fill="#1e293b" fontSize={11} fontWeight={600} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Attendance Rate Distribution */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Attendance Rate Distribution</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Cohort attendance rate groupings
              </p>
            </div>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attDistData} margin={{ top: 20, right: 10, left: -15, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  formatter={(val: any) => [`${val} students`, 'Frequency']}
                  contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]}>
                  <LabelList dataKey="count" position="top" fill="#1e293b" fontSize={11} fontWeight={600} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Age Distribution */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Age Distribution</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Student age histogram</p>
            </div>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageDistData} margin={{ top: 20, right: 10, left: -15, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="age" tick={{ fontSize: 10, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  formatter={(val: any) => [`${val} students`, 'Frequency']}
                  contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]}>
                  <LabelList dataKey="count" position="top" fill="#1e293b" fontSize={11} fontWeight={600} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Course Enrollment Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Course Enrollment Breakdown</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Students per major</p>
            </div>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={courseDistData}
                margin={{ top: 10, right: 30, left: 40, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis dataKey="course" type="category" tick={{ fontSize: 10, fill: '#475569' }} width={120} />
                <Tooltip
                  formatter={(val: any) => [`${val} students`, 'Count']}
                  contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#0284c7" radius={[0, 6, 6, 0]}>
                  <LabelList dataKey="count" position="right" fill="#1e293b" fontSize={10} fontWeight={600} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
