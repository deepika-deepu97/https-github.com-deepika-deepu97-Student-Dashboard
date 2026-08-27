/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Users,
  CheckCircle2,
  Clock,
  Award,
  TrendingUp,
  BookOpen,
  Search,
  Filter,
  Eye,
  FileText,
  Sparkles,
  AlertTriangle,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react';
import { Student, CourseAnalytics, PageTab } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface FacultyDashboardProps {
  allStudents: Student[];
  courseAnalytics: CourseAnalytics[];
  onSelectStudent: (student: Student) => void;
  onNavigateTab: (tab: PageTab) => void;
}

export const FacultyDashboard: React.FC<FacultyDashboardProps> = ({
  allStudents,
  courseAnalytics,
  onSelectStudent,
  onNavigateTab,
}) => {
  const { user } = useAuth();
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Faculty's assigned courses
  const assignedCourses = useMemo(() => {
    return user?.assignedCourses && user.assignedCourses.length > 0
      ? user.assignedCourses
      : ['Computer Science', 'Data Science', 'Artificial Intelligence'];
  }, [user]);

  // Filter students to faculty's assigned courses
  const facultyStudents = useMemo(() => {
    let list = allStudents.filter((s) => assignedCourses.includes(s.course));
    if (list.length === 0) list = allStudents; // fallback

    if (selectedCourseFilter !== 'all') {
      list = list.filter((s) => s.course === selectedCourseFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.student_id.toLowerCase().includes(q) ||
          s.course.toLowerCase().includes(q)
      );
    }

    return list;
  }, [allStudents, assignedCourses, selectedCourseFilter, searchQuery]);

  // Faculty summary metrics
  const facultyMetrics = useMemo(() => {
    if (facultyStudents.length === 0) {
      return {
        totalStudents: 0,
        avgAttendance: 0,
        avgStudyHours: 0,
        avgExamScore: 0,
        passPercentage: 0,
        atRiskCount: 0,
      };
    }

    const totalAtt = facultyStudents.reduce((sum, s) => sum + s.attendance_percent, 0);
    const totalHours = facultyStudents.reduce((sum, s) => sum + s.daily_study_hours, 0);
    const totalScore = facultyStudents.reduce((sum, s) => sum + s.exam_score, 0);
    const passedCount = facultyStudents.filter((s) => s.exam_score >= 50).length;
    const atRisk = facultyStudents.filter((s) => s.attendance_percent < 75 || s.exam_score < 50).length;

    return {
      totalStudents: facultyStudents.length,
      avgAttendance: Number((totalAtt / facultyStudents.length).toFixed(1)),
      avgStudyHours: Number((totalHours / facultyStudents.length).toFixed(1)),
      avgExamScore: Number((totalScore / facultyStudents.length).toFixed(1)),
      passPercentage: Number(((passedCount / facultyStudents.length) * 100).toFixed(1)),
      atRiskCount: atRisk,
    };
  }, [facultyStudents]);

  // Performance distribution pie data
  const performanceDistribution = useMemo(() => {
    const counts: Record<string, number> = { Excellent: 0, Good: 0, Average: 0, Poor: 0 };
    facultyStudents.forEach((s) => {
      const p = s.performance_level || 'Average';
      counts[p] = (counts[p] || 0) + 1;
    });

    return [
      { name: 'Excellent', value: counts.Excellent, color: '#0D9488' },
      { name: 'Good', value: counts.Good, color: '#3531AB' },
      { name: 'Average', value: counts.Average, color: '#FAC259' },
      { name: 'Poor', value: counts.Poor, color: '#EF4444' },
    ];
  }, [facultyStudents]);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Faculty Welcome Banner */}
      <div className="bg-gradient-to-r from-[#3531AB] via-[#2E2A96] to-[#1E1B73] rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-indigo-950/10 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-[#FAC259] backdrop-blur-md border border-white/15">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Faculty Academic Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {user?.displayName || 'Professor'}
          </h1>
          <p className="text-indigo-200 text-xs sm:text-sm max-w-xl">
            {user?.department || 'Department of Computer Science'} • Supervising {facultyMetrics.totalStudents} enrolled students across {assignedCourses.join(', ')}.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <button
            onClick={() => onNavigateTab('reports')}
            className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <FileText className="w-4 h-4" />
            <span>Export Class Report</span>
          </button>
          <button
            onClick={() => onNavigateTab('eda')}
            className="px-4 py-2.5 rounded-2xl bg-[#FAC259] hover:bg-[#F2B644] text-[#1E1B4B] font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Explore Class EDA</span>
          </button>
        </div>
      </div>

      {/* Faculty KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Students */}
        <div className="bg-white rounded-3xl p-5 border border-[#EEF0FD] shadow-xs flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">My Students</span>
            <div className="w-9 h-9 rounded-2xl bg-indigo-50 text-[#3531AB] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black text-[#1E1B4B]">{facultyMetrics.totalStudents}</span>
            <p className="text-[11px] text-slate-400 mt-1">Across {assignedCourses.length} assigned courses</p>
          </div>
        </div>

        {/* Avg Attendance */}
        <div className="bg-white rounded-3xl p-5 border border-[#EEF0FD] shadow-xs flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Avg Attendance</span>
            <div className="w-9 h-9 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black text-[#1E1B4B]">{facultyMetrics.avgAttendance}%</span>
            <p className="text-[11px] text-teal-600 font-semibold mt-1">Cohort average attendance</p>
          </div>
        </div>

        {/* Avg Study Hours */}
        <div className="bg-white rounded-3xl p-5 border border-[#EEF0FD] shadow-xs flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Avg Study Hours</span>
            <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black text-[#1E1B4B]">{facultyMetrics.avgStudyHours}h</span>
            <p className="text-[11px] text-slate-400 mt-1">Hours / day self-study</p>
          </div>
        </div>

        {/* Avg Exam Score */}
        <div className="bg-white rounded-3xl p-5 border border-[#EEF0FD] shadow-xs flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Avg Exam Score</span>
            <div className="w-9 h-9 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black text-[#1E1B4B]">{facultyMetrics.avgExamScore}</span>
            <p className="text-[11px] text-slate-400 mt-1">Out of 100 max score</p>
          </div>
        </div>

        {/* Pass Percentage */}
        <div className="bg-white rounded-3xl p-5 border border-[#EEF0FD] shadow-xs flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pass Percentage</span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-black text-emerald-600">{facultyMetrics.passPercentage}%</span>
            <p className="text-[11px] text-slate-400 mt-1">{facultyMetrics.atRiskCount} students needing support</p>
          </div>
        </div>
      </div>

      {/* Cohort Breakdown & At-Risk Support Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Performance Distribution */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#EEF0FD] shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-[#1E1B4B] mb-1">Cohort Performance Distribution</h3>
            <p className="text-xs text-slate-500 mb-4">Categorization across faculty students</p>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={performanceDistribution}
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {performanceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E1B4B',
                    borderRadius: '12px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100">
            {performanceDistribution.map((item) => (
              <div key={item.name} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-600">{item.name}:</span>
                <span className="font-bold text-[#1E1B4B] ml-auto">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Assigned Students Roster Table */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-[#EEF0FD] shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-base font-bold text-[#1E1B4B]">Supervised Student Roster</h3>
              <p className="text-xs text-slate-500">
                Direct view into student attendance, study habits and individual performance
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search student..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
                />
              </div>

              <select
                value={selectedCourseFilter}
                onChange={(e) => setSelectedCourseFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
              >
                <option value="all">All Assigned Courses</option>
                {assignedCourses.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F9FE] text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4 text-center">Attendance</th>
                  <th className="py-3 px-4 text-center">Study Hrs</th>
                  <th className="py-3 px-4 text-center">Score</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {facultyStudents.slice(0, 8).map((st) => (
                  <tr key={st.student_id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4">
                      <div>
                        <span className="font-bold text-[#1E1B4B] block">{st.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{st.student_id}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{st.course}</td>
                    <td className="py-3 px-4 text-center font-bold">
                      <span className={st.attendance_percent < 75 ? 'text-red-600' : 'text-slate-700'}>
                        {st.attendance_percent}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-semibold text-slate-700">
                      {st.daily_study_hours}h
                    </td>
                    <td className="py-3 px-4 text-center font-extrabold text-[#3531AB]">
                      {st.exam_score}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          st.performance_level === 'Excellent'
                            ? 'bg-emerald-50 text-emerald-700'
                            : st.performance_level === 'Good'
                            ? 'bg-indigo-50 text-[#3531AB]'
                            : st.performance_level === 'Average'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {st.performance_level}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onSelectStudent(st)}
                        className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-[#3531AB] font-bold text-[11px] transition-colors flex items-center gap-1 ml-auto cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Profile</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 text-right">
            <button
              onClick={() => onNavigateTab('students')}
              className="text-xs font-bold text-[#3531AB] hover:underline cursor-pointer"
            >
              View all {facultyStudents.length} students &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
