/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import {
  Award,
  Clock,
  CheckCircle2,
  TrendingUp,
  Activity,
  User,
  Calendar,
  MapPin,
  BookOpen,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Zap,
  Target,
  FileText,
  AlertTriangle,
  Star,
  Trophy,
  Medal,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import { Student, CourseAnalytics } from '../types';
import { useAuth } from '../context/AuthContext';
import { ILLUSTRATIONS } from '../assets/illustrations';
import {
  Svg3DStudentScholar,
  Svg3DAttendanceCalendar,
  Svg3DStudyHours,
  Svg3DExamAnalytics,
  Svg3DTrophyAchievement,
  Svg3DGraduationCap,
} from './illustrations/Svg3DIllustrations';

interface StudentDashboardProps {
  allStudents: Student[];
  courseAnalytics: CourseAnalytics[];
  onOpenReport?: () => void;
  onNavigateTab?: (tab: any) => void;
  activeSubTab?: 'overview' | 'my-profile' | 'my-performance' | 'my-analytics' | 'my-insights' | 'reports';
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  allStudents,
  courseAnalytics,
  onOpenReport,
  onNavigateTab,
  activeSubTab = 'overview',
}) => {
  const { user } = useAuth();

  // Find matching student record from dataset or default to representative student
  const studentData: Student = useMemo(() => {
    if (user?.studentId) {
      const match = allStudents.find((s) => s.student_id === user.studentId);
      if (match) return match;
    }
    const matchByName = allStudents.find(
      (s) => s.name.toLowerCase() === (user?.displayName || '').toLowerCase()
    );
    if (matchByName) return matchByName;

    return (
      allStudents.find((s) => s.performance_level === 'Good' || s.performance_level === 'Excellent') ||
      allStudents[0] || {
        student_id: 'STU-1002',
        name: user?.displayName || 'Alex Morgan',
        age: 21,
        city: 'New York',
        course: 'Computer Science',
        daily_study_hours: 5.4,
        attendance_percent: 88,
        exam_score: 84,
        enrollment_date: '2025-08-15',
        performance_level: 'Good',
        study_efficiency: 15.56,
      }
    );
  }, [allStudents, user]);

  // Compute anonymous class/course averages
  const classAvg = useMemo(() => {
    const courseStudents = allStudents.filter((s) => s.course === studentData.course);
    const pool = courseStudents.length > 0 ? courseStudents : allStudents;

    if (pool.length === 0) {
      return { attendance: 81, studyHours: 4.6, examScore: 77, count: 40 };
    }

    const totalAtt = pool.reduce((sum, s) => sum + s.attendance_percent, 0);
    const totalHours = pool.reduce((sum, s) => sum + s.daily_study_hours, 0);
    const totalScore = pool.reduce((sum, s) => sum + s.exam_score, 0);

    return {
      attendance: Number((totalAtt / pool.length).toFixed(1)),
      studyHours: Number((totalHours / pool.length).toFixed(1)),
      examScore: Number((totalScore / pool.length).toFixed(1)),
      count: pool.length,
    };
  }, [allStudents, studentData.course]);

  // Radar comparison dataset
  const radarData = useMemo(() => {
    return [
      {
        subject: 'Attendance',
        You: studentData.attendance_percent,
        ClassAvg: classAvg.attendance,
        fullMark: 100,
      },
      {
        subject: 'Study Volume',
        You: Math.min(100, (studentData.daily_study_hours / 8) * 100),
        ClassAvg: Math.min(100, (classAvg.studyHours / 8) * 100),
        fullMark: 100,
      },
      {
        subject: 'Exam Score',
        You: studentData.exam_score,
        ClassAvg: classAvg.examScore,
        fullMark: 100,
      },
      {
        subject: 'Efficiency',
        You: Math.min(100, (studentData.study_efficiency / 20) * 100),
        ClassAvg: 68,
        fullMark: 100,
      },
      {
        subject: 'Consistency',
        You: Math.min(100, studentData.attendance_percent > 80 ? 92 : 70),
        ClassAvg: 78,
        fullMark: 100,
      },
    ];
  }, [studentData, classAvg]);

  // Weekly study trend mock projection
  const weeklyStudyTrend = useMemo(() => {
    const base = studentData.daily_study_hours;
    return [
      { day: 'Mon', hours: Number((base * 0.9).toFixed(1)), classAvg: 4.2 },
      { day: 'Tue', hours: Number((base * 1.1).toFixed(1)), classAvg: 4.5 },
      { day: 'Wed', hours: Number((base * 1.0).toFixed(1)), classAvg: 4.6 },
      { day: 'Thu', hours: Number((base * 1.2).toFixed(1)), classAvg: 4.8 },
      { day: 'Fri', hours: Number((base * 0.85).toFixed(1)), classAvg: 4.1 },
      { day: 'Sat', hours: Number((base * 1.15).toFixed(1)), classAvg: 3.8 },
      { day: 'Sun', hours: Number((base * 0.95).toFixed(1)), classAvg: 3.5 },
    ];
  }, [studentData.daily_study_hours]);

  const performanceBadgeColor = {
    Excellent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Good: 'bg-indigo-50 text-[#3531AB] border-indigo-200',
    Average: 'bg-amber-50 text-amber-700 border-amber-200',
    Poor: 'bg-red-50 text-red-700 border-red-200',
  }[studentData.performance_level] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* ========================================================================= */}
      {/* 1. STUDENT WELCOME BANNER WITH 3D CARTOON CHARACTER & FLOATING STARS */}
      {/* ========================================================================= */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#7C3AED] via-[#6366F1] to-[#3B82F6] p-6 sm:p-8 text-white shadow-xl shadow-indigo-950/10 border border-white/20">
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-60 h-60 bg-amber-400/20 rounded-full blur-2xl pointer-events-none" />

        {/* Floating Confetti & Badges */}
        <div className="absolute top-6 left-1/3 text-yellow-200/60 animate-float-gentle text-xl select-none pointer-events-none">✨</div>
        <div className="absolute bottom-4 right-1/3 text-white/40 animate-float-slow text-lg select-none pointer-events-none">⭐</div>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-center gap-6">
          <div className="md:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-xs font-black">
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              <span>Student Academic Hub</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight">
              Welcome back, {user?.displayName || studentData.name}! 👋
            </h1>

            <p className="text-indigo-100 text-xs sm:text-sm max-w-xl font-medium leading-relaxed">
              Enrolled in <span className="text-white font-bold">{studentData.course}</span> (ID: {studentData.student_id}). 
              You are currently performing in the <span className="text-yellow-300 font-extrabold">{studentData.performance_level} tier</span> with an exam score of <span className="text-white font-bold">{studentData.exam_score} pts</span>.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <div className="px-4 py-2 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 text-xs font-bold flex items-center gap-2">
                <Trophy className="w-4 h-4 text-yellow-300" />
                <span>Class Standing: {studentData.exam_score >= classAvg.examScore ? 'Top 25% of Cohort' : 'On Track'}</span>
              </div>
            </div>
          </div>

          {/* Cute 3D Cartoon Student Character (Transparent PNG) */}
          <div className="md:col-span-4 flex justify-center md:justify-end">
            <div className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center">
              <div className="w-full h-full flex items-center justify-center animate-float-gentle select-none">
                <img
                  src={ILLUSTRATIONS.graduate3DTransparent}
                  alt="Student Character (Transparent PNG)"
                  className="w-full h-full object-contain filter drop-shadow-[0_15px_20px_rgba(0,0,0,0.3)] transition-transform duration-300 hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-1 -left-1 bg-white text-[#1E1B4B] px-3 py-1.5 rounded-full shadow-md border border-indigo-100 text-[10px] font-black flex items-center gap-1.5 animate-float-bounce">
                <span className="text-emerald-500 font-extrabold">{studentData.attendance_percent}%</span>
                <span className="text-slate-500 font-bold">Attendance</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. 4 COLORFUL STUDENT ACADEMIC KPI CARDS */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Attendance */}
        <div className="bg-gradient-to-br from-[#ECFDF5] via-[#D1FAE5]/60 to-[#F0FDF4] border border-[#A7F3D0] rounded-3xl p-5 shadow-xs card-hover-lift flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">My Attendance</span>
            <div className="w-11 h-11 rounded-2xl bg-white/90 p-1 shadow-2xs border border-white flex items-center justify-center">
              <Svg3DAttendanceCalendar className="w-full h-full" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-black text-[#1E1B4B]">{studentData.attendance_percent}%</span>
              <span className="text-xs font-bold text-emerald-700">
                {studentData.attendance_percent >= classAvg.attendance ? '+' : ''}
                {(studentData.attendance_percent - classAvg.attendance).toFixed(1)}% vs avg
              </span>
            </div>
            <div className="w-full bg-emerald-200/60 h-2.5 rounded-full overflow-hidden mt-3">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, studentData.attendance_percent)}%` }}
              />
            </div>
            <p className="text-[11px] text-emerald-800/80 font-medium mt-2">Class requirement: &gt;75% minimum</p>
          </div>
        </div>

        {/* Card 2: Daily Study Hours */}
        <div className="bg-gradient-to-br from-[#FFFBEB] via-[#FEF3C7]/60 to-[#FFF7ED] border border-[#FDE68A] rounded-3xl p-5 shadow-xs card-hover-lift flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800">My Study Hours</span>
            <div className="w-11 h-11 rounded-2xl bg-white/90 p-1 shadow-2xs border border-white flex items-center justify-center">
              <Svg3DStudyHours className="w-full h-full" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-black text-[#1E1B4B]">{studentData.daily_study_hours}h</span>
              <span className="text-xs font-bold text-amber-700">
                {(studentData.daily_study_hours - classAvg.studyHours).toFixed(1)}h vs avg
              </span>
            </div>
            <div className="w-full bg-amber-200/60 h-2.5 rounded-full overflow-hidden mt-3">
              <div
                className="bg-amber-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (studentData.daily_study_hours / 8) * 100)}%` }}
              />
            </div>
            <p className="text-[11px] text-amber-800/80 font-medium mt-2">Target pace: 4.5+ hrs/day</p>
          </div>
        </div>

        {/* Card 3: Exam Score */}
        <div className="bg-gradient-to-br from-[#EEF2FF] via-[#E0E7FF]/70 to-[#F5F3FF] border border-[#C7D2FE] rounded-3xl p-5 shadow-xs card-hover-lift flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-800">My Exam Score</span>
            <div className="w-11 h-11 rounded-2xl bg-white/90 p-1 shadow-2xs border border-white flex items-center justify-center">
              <Svg3DExamAnalytics className="w-full h-full" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-black text-[#1E1B4B]">{studentData.exam_score}</span>
              <span className="text-xs font-bold text-indigo-700">
                {studentData.exam_score >= classAvg.examScore ? '+' : ''}
                {(studentData.exam_score - classAvg.examScore).toFixed(1)} pts
              </span>
            </div>
            <div className="w-full bg-indigo-200/60 h-2.5 rounded-full overflow-hidden mt-3">
              <div
                className="bg-[#3531AB] h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, studentData.exam_score)}%` }}
              />
            </div>
            <p className="text-[11px] text-indigo-800/80 font-medium mt-2">Passing mark: 40 | Distinction: 80+</p>
          </div>
        </div>

        {/* Card 4: Performance Tier & Achievements */}
        <div className="bg-gradient-to-br from-[#FDF2F8] via-[#FCE7F3]/60 to-[#FFF1F2] border border-[#FBCFE8] rounded-3xl p-5 shadow-xs card-hover-lift flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-pink-800">My Performance</span>
            <div className="w-11 h-11 rounded-2xl bg-white/90 p-1 shadow-2xs border border-white flex items-center justify-center">
              <Svg3DTrophyAchievement className="w-full h-full" />
            </div>
          </div>
          <div>
            <div className="mb-2">
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold border ${performanceBadgeColor}`}>
                {studentData.performance_level} Tier
              </span>
            </div>
            <p className="text-xs text-slate-700 font-bold">
              Efficiency: <span className="text-[#DB2777] font-black">{studentData.study_efficiency} pts/hr</span>
            </p>
            <p className="text-[11px] text-pink-800/80 font-medium mt-2">Score to study time ratio</p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. YOUR ACHIEVEMENTS & BADGES ROW */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-3xl p-6 border border-[#EEF0FD] shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 p-1 border border-amber-200 shrink-0 flex items-center justify-center">
              <Svg3DTrophyAchievement className="w-full h-full" />
            </div>
            <div>
              <h2 className="text-base font-black text-[#1E1B4B]">Your Achievements &amp; Badges</h2>
              <p className="text-xs text-slate-500">Milestones unlocked throughout your academic journey</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-black border border-amber-200">
            4 of 5 Unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-center gap-3">
            <span className="text-2xl">🏆</span>
            <div>
              <span className="text-xs font-black text-amber-900 block">High Achiever</span>
              <span className="text-[10px] text-amber-700 font-medium">Exam score &gt;80</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-3">
            <span className="text-2xl">🎯</span>
            <div>
              <span className="text-xs font-black text-emerald-900 block">Attendance Master</span>
              <span className="text-[10px] text-emerald-700 font-medium">Attendance &gt;85%</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200 flex items-center gap-3">
            <span className="text-2xl">⚡</span>
            <div>
              <span className="text-xs font-black text-indigo-900 block">Study Champion</span>
              <span className="text-[10px] text-indigo-700 font-medium">5+ daily study hrs</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-200 flex items-center gap-3">
            <span className="text-2xl">🎓</span>
            <div>
              <span className="text-xs font-black text-purple-900 block">Dean&apos;s List Contender</span>
              <span className="text-[10px] text-purple-700 font-medium">Top 10% benchmark</span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. STUDENT PROGRESS & RADAR COMPARISON */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Benchmark Comparison Table */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-[#EEF0FD] shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-black text-[#1E1B4B] mb-1">Your Progress vs. Class Benchmark</h2>
            <p className="text-xs text-slate-500 mb-4">
              Comparing your metrics against the average of {classAvg.count} students in {studentData.course}.
            </p>

            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8F9FE] text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Metric</th>
                    <th className="py-3 px-4 text-center text-[#3531AB] font-extrabold bg-indigo-50/50">YOU</th>
                    <th className="py-3 px-4 text-center">CLASS AVG</th>
                    <th className="py-3 px-4 text-right">DIFFERENCE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4 font-bold text-slate-800 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Attendance Rate
                    </td>
                    <td className="py-3.5 px-4 text-center font-black text-[#3531AB] bg-indigo-50/30 text-sm">
                      {studentData.attendance_percent}%
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-slate-600">
                      {classAvg.attendance}%
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-600">
                      {studentData.attendance_percent >= classAvg.attendance ? '+' : ''}
                      {(studentData.attendance_percent - classAvg.attendance).toFixed(1)}%
                    </td>
                  </tr>

                  <tr className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4 font-bold text-slate-800 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-600" />
                      Daily Study Hours
                    </td>
                    <td className="py-3.5 px-4 text-center font-black text-[#3531AB] bg-indigo-50/30 text-sm">
                      {studentData.daily_study_hours}h
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-slate-600">
                      {classAvg.studyHours}h
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-600">
                      {studentData.daily_study_hours >= classAvg.studyHours ? '+' : ''}
                      {(studentData.daily_study_hours - classAvg.studyHours).toFixed(1)}h
                    </td>
                  </tr>

                  <tr className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-4 font-bold text-slate-800 flex items-center gap-2">
                      <Award className="w-4 h-4 text-[#3531AB]" />
                      Final Exam Score
                    </td>
                    <td className="py-3.5 px-4 text-center font-black text-[#3531AB] bg-indigo-50/30 text-sm">
                      {studentData.exam_score}
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-slate-600">
                      {classAvg.examScore}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-600">
                      {studentData.exam_score >= classAvg.examScore ? '+' : ''}
                      {(studentData.exam_score - classAvg.examScore).toFixed(1)} pts
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-2xl bg-indigo-50 border border-indigo-100 text-xs text-indigo-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#3531AB] shrink-0" />
            <span>Consistent attendance &gt;85% is your highest statistical driver for exam success.</span>
          </div>
        </div>

        {/* Right: Radar Chart */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-[#EEF0FD] shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-black text-[#1E1B4B] mb-1">Multi-Dimensional Competency</h2>
            <p className="text-xs text-slate-500 mb-2">Visual comparison across academic mastery vectors</p>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="75%">
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 11, fontWeight: 700 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} stroke="#CBD5E1" />
                  <Radar name="You" dataKey="You" stroke="#3531AB" fill="#3531AB" fillOpacity={0.4} />
                  <Radar name="Class Average" dataKey="ClassAvg" stroke="#FAC259" fill="#FAC259" fillOpacity={0.3} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1E1B4B',
                      borderRadius: '12px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#3531AB]" /> You</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-[#FAC259]" /> Class Average</span>
          </div>
        </div>
      </div>
    </div>
  );
};
