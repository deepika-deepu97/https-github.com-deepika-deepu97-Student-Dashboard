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
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  ChevronRight,
  ArrowRight,
  Eye,
  AlertTriangle,
  Award,
} from 'lucide-react';
import { Student } from '../types';
import {
  calculateCorrelation,
  calculateGradeByAttendanceBins,
  calculatePerformanceDistribution,
  calculateStudyHoursHistogram,
  getAtRiskStudents,
  getTopStudents,
} from '../utils/dataProcessing';
import { useAuth } from '../context/AuthContext';
import { ILLUSTRATIONS } from '../assets/illustrations';
import { KpiCards } from './KpiCards';
import {
  Svg3DExamAnalytics,
  Svg3DStudyHours,
  Svg3DTrophyAchievement,
  Svg3DWarningShield,
} from './illustrations/Svg3DIllustrations';

interface OverviewPageProps {
  students: Student[];
  allStudents: Student[];
  onSelectStudent: (student: Student) => void;
  onNavigateToTab: (tab: any) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  students,
  allStudents,
  onSelectStudent,
  onNavigateToTab,
}) => {
  const { user } = useAuth();
  const [topMetric, setTopMetric] = useState<'exam_score' | 'attendance_percent' | 'daily_study_hours'>('exam_score');

  if (students.length === 0) {
    return (
      <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 my-6 shadow-xs">
        <div className="w-16 h-16 mx-auto mb-4 p-2 flex items-center justify-center">
          <Svg3DWarningShield />
        </div>
        <h3 className="text-base font-bold text-slate-800">No students match the selected filters</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
          Please adjust or reset your active filters to view student performance distributions, bivariate plots, and analytics.
        </p>
      </div>
    );
  }

  // Attendance vs Exam Score Correlation
  const attScoreCorr = calculateCorrelation(
    students.map((s) => s.attendance_percent),
    students.map((s) => s.exam_score),
    'attendance_percent',
    'exam_score'
  );

  // Study Hours vs Exam Score Correlation
  const studyScoreCorr = calculateCorrelation(
    students.map((s) => s.daily_study_hours),
    students.map((s) => s.exam_score),
    'daily_study_hours',
    'exam_score'
  );

  // Attendance Bins Bar Chart
  const attBinsData = calculateGradeByAttendanceBins(students);

  // Study Hours Histogram
  const studyHistData = calculateStudyHoursHistogram(students);

  // Performance Donut Chart
  const perfDistData = calculatePerformanceDistribution(students);

  // Top 5 Students
  const topStudentsList = getTopStudents(students, topMetric, 5);

  // At-Risk Students (Rule: exam_score < 40 OR attendance_percent < 60)
  const atRiskData = getAtRiskStudents(students);

  // Custom Scatter Tooltip
  const CustomScatterTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data: Student = payload[0].payload;
      return (
        <div className="bg-[#1E1B4B] text-white p-3 rounded-2xl shadow-xl border border-white/10 text-xs z-50">
          <div className="font-extrabold text-[#FAC259] mb-1 flex items-center gap-1.5">
            <span>{data.name}</span>
            <span className="text-[10px] text-slate-300 font-mono">({data.student_id})</span>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-slate-200">
            <div>Course: <span className="font-semibold text-white">{data.course}</span></div>
            <div>Score: <span className="font-bold text-[#FAC259]">{data.exam_score}</span></div>
            <div>Attendance: <span className="font-semibold text-emerald-300">{data.attendance_percent}%</span></div>
            <div>Study: <span className="font-semibold text-teal-300">{data.daily_study_hours} hrs/d</span></div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* ========================================================================= */}
      {/* 1. DRIBBBLE-STYLE WELCOME BANNER WITH 3D CARTOON GRADUATE */}
      {/* ========================================================================= */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#FF6A00] via-[#FF8500] to-[#FFA726] p-6 sm:p-9 text-white shadow-xl shadow-orange-950/15 border border-white/20">
        {/* Floating Decorative Shapes & Ambient Glows */}
        <div className="absolute -top-12 -left-12 w-64 h-64 bg-amber-300/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-orange-400/30 rounded-full blur-3xl pointer-events-none" />
        
        {/* Floating Confetti, Stars & Caps */}
        <div className="absolute top-5 left-1/3 text-yellow-200/80 animate-float-gentle text-xl select-none pointer-events-none">✨</div>
        <div className="absolute bottom-6 left-1/4 text-white/50 animate-float-slow text-lg select-none pointer-events-none">⭐</div>
        <div className="absolute top-8 right-1/3 text-amber-100/60 animate-float-bounce text-2xl select-none pointer-events-none">🎓</div>
        <div className="absolute bottom-8 right-1/2 text-yellow-100/60 animate-float-slow text-base select-none pointer-events-none">📜</div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          {/* Left Side: Welcome Copy & Working CTA */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-xs font-extrabold shadow-xs">
              <span className="w-2 h-2 rounded-full bg-yellow-300 animate-pulse" />
              <span>Welcome back, {user?.displayName || 'Faculty'}! 👋</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[38px] font-black tracking-tight text-white leading-tight drop-shadow-xs">
              Understand your students through data
            </h1>

            <p className="text-orange-50/95 text-sm sm:text-base font-medium max-w-xl leading-relaxed">
              Explore student attendance, study habits and academic performance with real-time empirical analysis.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                id="btn-banner-explore-analytics"
                onClick={() => onNavigateToTab('eda')}
                className="px-6 py-3.5 rounded-2xl bg-white text-[#FF6A00] hover:bg-orange-50 font-black text-sm shadow-lg shadow-black/10 hover:shadow-xl transition-all flex items-center gap-2.5 cursor-pointer active:scale-95 group"
              >
                <span>Explore Analytics</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                id="btn-banner-students-list"
                onClick={() => onNavigateToTab('students')}
                className="px-5 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm backdrop-blur-md border border-white/30 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <span>View Students Roster</span>
              </button>
            </div>
          </div>

          {/* Right Side: 3D Cartoon Graduate Character */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <div className="relative w-64 sm:w-80 flex items-center justify-center">
              <div className="relative z-10 w-56 h-56 sm:w-72 sm:h-72 flex items-center justify-center animate-float-gentle select-none">
                <img
                  src={ILLUSTRATIONS.graduate3DTransparent}
                  alt="3D Graduate Character"
                  className="w-full h-full object-contain filter drop-shadow-[0_20px_25px_rgba(0,0,0,0.35)] transition-transform duration-300 hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Floating Badges */}
              <div className="absolute -top-1 -right-2 bg-white text-[#1E1B4B] px-3.5 py-1.5 rounded-full shadow-lg border border-amber-100 text-xs font-black flex items-center gap-1.5 animate-float-slow z-20">
                <span className="text-sm">🎓</span>
                <span>LearnTrack 2026</span>
              </div>

              <div className="absolute -bottom-2 -left-2 bg-white text-[#1E1B4B] px-3.5 py-1.5 rounded-full shadow-lg border border-orange-100 text-xs font-black flex items-center gap-1.5 animate-float-bounce z-20">
                <span className="text-emerald-600 font-extrabold text-xs">
                  {students.length > 0
                    ? `${(((students.filter((s) => s.exam_score >= 40).length) / students.length) * 100).toFixed(1)}%`
                    : '0%'}
                </span>
                <span className="text-slate-600 font-bold text-[11px]">Pass Rate</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. 5 COMPACT KPI CARDS */}
      {/* ========================================================================= */}
      <KpiCards
        students={students}
        totalCohortCount={allStudents.length}
      />

      {/* ========================================================================= */}
      {/* 3. BIVARIATE SCATTER PLOTS (Attendance vs Score & Study Hours vs Score) */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Card 1: Attendance vs Exam Score */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-[#EEF0FD] shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-extrabold text-[#1E1B4B]">
                    Attendance vs. Exam Score
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black border border-emerald-200">
                    r = +{attScoreCorr.r.toFixed(2)} Strong
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Bivariate scatter distribution showing linear regression trajectory
                </p>
              </div>

              <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 p-1 shrink-0 animate-float-slow flex items-center justify-center">
                <Svg3DExamAnalytics className="w-full h-full" />
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 10, bottom: 20, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F3FA" />
                  <XAxis
                    type="number"
                    dataKey="attendance_percent"
                    name="Attendance"
                    unit="%"
                    domain={[40, 100]}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    label={{ value: 'Attendance (%)', position: 'bottom', offset: 0, fontSize: 11, fill: '#64748B' }}
                  />
                  <YAxis
                    type="number"
                    dataKey="exam_score"
                    name="Exam Score"
                    domain={[20, 100]}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    label={{ value: 'Score', angle: -90, position: 'insideLeft', offset: 15, fontSize: 11, fill: '#64748B' }}
                  />
                  <Tooltip content={<CustomScatterTooltip />} />
                  <Scatter
                    name="Students"
                    data={students}
                    fill="#3531AB"
                    fillOpacity={0.7}
                    onClick={(node: any) => onSelectStudent(node.payload)}
                    cursor="pointer"
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Regression: y = {attScoreCorr.slope.toFixed(2)}x {attScoreCorr.intercept >= 0 ? '+' : ''}{attScoreCorr.intercept.toFixed(1)}</span>
            <button
              onClick={() => onNavigateToTab('correlations')}
              className="text-[#3531AB] font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Explore Correlations</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Card 2: Study Hours vs Exam Score */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-[#EEF0FD] shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-extrabold text-[#1E1B4B]">
                    Study Hours vs. Exam Score
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#3531AB] text-[10px] font-black border border-indigo-200">
                    r = +{studyScoreCorr.r.toFixed(2)} Moderate
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Daily self-study investment mapped against final examination outcome
                </p>
              </div>

              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 p-1 shrink-0 animate-float-slow flex items-center justify-center">
                <Svg3DStudyHours className="w-full h-full" />
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 10, bottom: 20, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F3FA" />
                  <XAxis
                    type="number"
                    dataKey="daily_study_hours"
                    name="Study Hours"
                    unit="h"
                    domain={[0, 10]}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    label={{ value: 'Daily Study (hours)', position: 'bottom', offset: 0, fontSize: 11, fill: '#64748B' }}
                  />
                  <YAxis
                    type="number"
                    dataKey="exam_score"
                    name="Exam Score"
                    domain={[20, 100]}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    label={{ value: 'Score', angle: -90, position: 'insideLeft', offset: 15, fontSize: 11, fill: '#64748B' }}
                  />
                  <Tooltip content={<CustomScatterTooltip />} />
                  <Scatter
                    name="Students"
                    data={students}
                    fill="#FF7A00"
                    fillOpacity={0.75}
                    onClick={(node: any) => onSelectStudent(node.payload)}
                    cursor="pointer"
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Regression: y = {studyScoreCorr.slope.toFixed(2)}x + {studyScoreCorr.intercept.toFixed(1)}</span>
            <button
              onClick={() => onNavigateToTab('eda')}
              className="text-[#FF7A00] font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Explore Study EDA</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. PERFORMANCE DISTRIBUTION, ATTENDANCE BINS & STUDY HISTOGRAM */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Performance Distribution Donut Chart */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#EEF0FD] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <h3 className="text-base font-extrabold text-[#1E1B4B]">Performance Distribution</h3>
                <p className="text-xs text-slate-500">Cohort categorizations &amp; mastery tiers</p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-amber-50 p-1 border border-amber-100 shrink-0 flex items-center justify-center">
                <Svg3DTrophyAchievement className="w-full h-full" />
              </div>
            </div>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={perfDistData}
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={4}
                    dataKey="count"
                    nameKey="category"
                  >
                    {perfDistData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1E1B4B',
                      borderRadius: '16px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
              {perfDistData.map((item) => (
                <div key={item.name} className="flex items-center gap-2 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-600 font-medium truncate">{item.name}:</span>
                  <span className="font-extrabold text-[#1E1B4B] ml-auto font-mono">{item.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Middle: Score by Attendance Range Bar Chart */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#EEF0FD] shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-extrabold text-[#1E1B4B] mb-1">Score by Attendance Range</h3>
            <p className="text-xs text-slate-500 mb-4">Mean score progression per attendance bracket</p>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attBinsData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F3FA" vertical={false} />
                  <XAxis dataKey="bin" tick={{ fontSize: 10, fill: '#64748B' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1E1B4B',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="avgExamScore" name="Avg Exam Score" fill="#3531AB" radius={[8, 8, 0, 0]}>
                    {attBinsData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.avgExamScore >= 80 ? '#059669' : entry.avgExamScore >= 60 ? '#3531AB' : '#F59E0B'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
            <span>Groups: &lt;60%, 60-70%, 70-80%, 80-90%, 90-100%</span>
          </div>
        </div>

        {/* Right: Study Hours Distribution Histogram */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#EEF0FD] shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-extrabold text-[#1E1B4B] mb-1">Study Hours Distribution</h3>
            <p className="text-xs text-slate-500 mb-4">Frequency count across daily study intervals</p>

            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studyHistData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F3FA" vertical={false} />
                  <XAxis dataKey="bin" tick={{ fontSize: 10, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1E1B4B',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" name="Student Count" fill="#FF7A00" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
            <span>Groups: 0-2, 2-4, 4-6, 6-8, 8-10, 10+</span>
            <span className="font-bold text-[#FF7A00]">Bell curve pattern</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. TOP PERFORMING STUDENTS & STUDENTS NEEDING ATTENTION */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Top Performing Students (Top 5) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-[#EEF0FD] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-50 p-1 border border-amber-200 shrink-0 flex items-center justify-center">
                  <Svg3DTrophyAchievement className="w-full h-full" />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#1E1B4B]">Top Performing Students</h3>
                  <p className="text-xs text-slate-500">Top 5 students ranked by exam score</p>
                </div>
              </div>

              {/* Metric filter buttons */}
              <div className="flex items-center gap-1 bg-[#F8F9FE] p-1 rounded-xl border border-slate-200 text-[11px] font-bold">
                <button
                  onClick={() => setTopMetric('exam_score')}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    topMetric === 'exam_score' ? 'bg-[#3531AB] text-white' : 'text-slate-600 hover:text-[#3531AB]'
                  }`}
                >
                  Score
                </button>
                <button
                  onClick={() => setTopMetric('attendance_percent')}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    topMetric === 'attendance_percent' ? 'bg-[#3531AB] text-white' : 'text-slate-600 hover:text-[#3531AB]'
                  }`}
                >
                  Attendance
                </button>
                <button
                  onClick={() => setTopMetric('daily_study_hours')}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    topMetric === 'daily_study_hours' ? 'bg-[#3531AB] text-white' : 'text-slate-600 hover:text-[#3531AB]'
                  }`}
                >
                  Study
                </button>
              </div>
            </div>

            {/* Students List */}
            <div className="space-y-2.5">
              {topStudentsList.map((st, index) => {
                const rankBadge = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`;
                const rankBg =
                  index === 0
                    ? 'bg-amber-50/80 border-amber-200'
                    : index === 1
                    ? 'bg-slate-50 border-slate-200'
                    : index === 2
                    ? 'bg-orange-50/60 border-orange-200'
                    : 'bg-white border-slate-100';

                return (
                  <div
                    key={st.student_id}
                    onClick={() => onSelectStudent(st)}
                    className={`p-3 rounded-2xl border ${rankBg} flex items-center justify-between gap-3 hover:shadow-sm transition-all cursor-pointer card-hover-lift`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-base font-extrabold w-7 text-center">{rankBadge}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-xs text-[#1E1B4B]">{st.name}</span>
                          <span className="text-[10px] font-mono text-slate-400">({st.student_id})</span>
                        </div>
                        <span className="text-[11px] text-slate-500">{st.course} • {st.city}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-right">
                      <div>
                        <span className="text-xs font-black text-[#3531AB] block font-mono">{st.exam_score} pts</span>
                        <span className="text-[10px] text-emerald-600 font-bold">{st.attendance_percent}% Att</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectStudent(st);
                        }}
                        className="p-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#3531AB] cursor-pointer"
                        title="View student profile"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-right">
            <button
              id="btn-top-students-view-all"
              onClick={() => onNavigateToTab('students')}
              className="text-xs font-black text-[#3531AB] hover:underline flex items-center justify-end gap-1 ml-auto cursor-pointer"
            >
              <span>View All →</span>
            </button>
          </div>
        </div>

        {/* Right: Students Needing Academic Attention */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#FFF5F5] via-[#FFF1F2] to-[#FFE4E6] rounded-3xl p-6 border border-[#FECDD3] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white p-1 border border-rose-200 shadow-xs shrink-0 animate-float-slow flex items-center justify-center">
                  <Svg3DWarningShield className="w-full h-full" />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#9F1239]">Students Needing Academic Attention</h3>
                  <p className="text-xs text-rose-700/80">Attendance &lt;60% or Exam Score &lt;40</p>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white font-extrabold text-[11px] shadow-xs">
                {atRiskData.students.length} flagged
              </span>
            </div>

            <div className="space-y-2">
              {atRiskData.students.slice(0, 4).map((st) => (
                <div
                  key={st.student_id}
                  onClick={() => onSelectStudent(st)}
                  className="p-3 rounded-2xl bg-white/90 border border-rose-100 flex items-center justify-between gap-3 hover:bg-white transition-colors cursor-pointer shadow-2xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-800">{st.name}</span>
                      <span className="text-[10px] font-mono text-rose-600 font-bold bg-rose-50 px-1.5 py-0.5 rounded">
                        {st.exam_score} pts
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500">{st.course} • {st.attendance_percent}% Att</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectStudent(st);
                    }}
                    className="px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-bold cursor-pointer"
                  >
                    View
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-rose-200/60 space-y-2">
            <p className="text-[11px] text-rose-700 font-medium italic">
              * This is a rule-based analytical indicator, not a prediction.
            </p>
            <div className="flex items-center justify-between text-xs">
              <span className="text-rose-800 font-semibold">
                {students.length > 0 ? ((atRiskData.students.length / students.length) * 100).toFixed(1) : 0}% of cohort
              </span>
              <button
                id="btn-at-risk-view-all"
                onClick={() => onNavigateToTab('students')}
                className="font-bold text-rose-700 hover:underline cursor-pointer"
              >
                View All →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
