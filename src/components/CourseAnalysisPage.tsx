/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LabelList,
  Cell,
} from 'recharts';
import {
  GraduationCap,
  MapPin,
  ArrowUpDown,
  Award,
  CalendarCheck,
  Clock,
  TrendingUp,
} from 'lucide-react';
import { Student } from '../types';
import { calculateCityAnalytics, calculateCourseAnalytics } from '../utils/dataProcessing';

interface CourseAnalysisPageProps {
  students: Student[];
}

export const CourseAnalysisPage: React.FC<CourseAnalysisPageProps> = ({ students }) => {
  const [courseSortMetric, setCourseSortMetric] = useState<
    'avgExamScore' | 'avgAttendance' | 'avgStudyHours' | 'studentCount' | 'passPercentage'
  >('avgExamScore');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [activeSubTab, setActiveSubTab] = useState<'courses' | 'cities'>('courses');

  const courseAnalytics = calculateCourseAnalytics(students);
  const cityAnalytics = calculateCityAnalytics(students);

  // Sorted courses
  const sortedCourses = [...courseAnalytics].sort((a, b) => {
    const valA = a[courseSortMetric];
    const valB = b[courseSortMetric];
    return sortAsc ? valA - valB : valB - valA;
  });

  // Sorted cities
  const sortedCities = [...cityAnalytics].sort((a, b) => b.studentCount - a.studentCount);

  return (
    <div className="space-y-6">
      {/* Sub tabs: Course Analysis vs Geographic City Analysis */}
      <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200/90 p-3 shadow-2xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab('courses')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeSubTab === 'courses'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Course-Level Benchmarks ({courseAnalytics.length})</span>
          </button>
          <button
            onClick={() => setActiveSubTab('cities')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeSubTab === 'cities'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Geographic / City Demographics ({cityAnalytics.length})</span>
          </button>
        </div>

        {activeSubTab === 'courses' && (
          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Sort by:</span>
            <select
              value={courseSortMetric}
              onChange={(e: any) => setCourseSortMetric(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-800 focus:outline-none"
            >
              <option value="avgExamScore">Highest Exam Score</option>
              <option value="passPercentage">Pass Percentage</option>
              <option value="avgAttendance">Average Attendance</option>
              <option value="avgStudyHours">Average Study Hours</option>
              <option value="studentCount">Total Enrollment</option>
            </select>
          </div>
        )}
      </div>

      {activeSubTab === 'courses' ? (
        <>
          {/* 4 Dedicated Course Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Average Exam Score by Course */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Chart 1: Average Exam Score by Course
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Mean academic performance achieved across each degree program
                  </p>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-mono font-bold">
                  Score / 100
                </span>
              </div>

              <div className="h-64 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={courseAnalytics} margin={{ top: 20, right: 10, left: -15, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis
                      dataKey="course"
                      tick={{ fontSize: 9, fill: '#475569' }}
                      angle={-15}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <Tooltip
                      formatter={(val: any) => [`${val} pts`, 'Avg Exam Score']}
                      contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                    />
                    <Bar dataKey="avgExamScore" fill="#3b82f6" radius={[6, 6, 0, 0]}>
                      <LabelList dataKey="avgExamScore" position="top" fill="#1e293b" fontSize={10} fontWeight={600} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Average Attendance by Course */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Chart 2: Average Attendance by Course
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Classroom lecture presence percentage by academic department
                  </p>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-mono font-bold">
                  Rate %
                </span>
              </div>

              <div className="h-64 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={courseAnalytics} margin={{ top: 20, right: 10, left: -15, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis
                      dataKey="course"
                      tick={{ fontSize: 9, fill: '#475569' }}
                      angle={-15}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <Tooltip
                      formatter={(val: any) => [`${val}%`, 'Avg Attendance']}
                      contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                    />
                    <Bar dataKey="avgAttendance" fill="#10b981" radius={[6, 6, 0, 0]}>
                      <LabelList dataKey="avgAttendance" position="top" fill="#1e293b" fontSize={10} fontWeight={600} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 3: Average Daily Study Hours by Course */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Chart 3: Average Study Hours by Course
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Independent daily study time reported per curriculum
                  </p>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono font-bold">
                  Hours/Day
                </span>
              </div>

              <div className="h-64 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={courseAnalytics} margin={{ top: 20, right: 10, left: -15, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis
                      dataKey="course"
                      tick={{ fontSize: 9, fill: '#475569' }}
                      angle={-15}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis domain={[0, 10]} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <Tooltip
                      formatter={(val: any) => [`${val} hrs`, 'Avg Study Hours']}
                      contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                    />
                    <Bar dataKey="avgStudyHours" fill="#6366f1" radius={[6, 6, 0, 0]}>
                      <LabelList dataKey="avgStudyHours" position="top" fill="#1e293b" fontSize={10} fontWeight={600} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 4: Total Student Enrollment by Course */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Chart 4: Student Count by Course
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Enrollment frequency distribution across course offerings
                  </p>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-mono font-bold">
                  Students (N)
                </span>
              </div>

              <div className="h-64 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={courseAnalytics} margin={{ top: 20, right: 10, left: -15, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis
                      dataKey="course"
                      tick={{ fontSize: 9, fill: '#475569' }}
                      angle={-15}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                    <Tooltip
                      formatter={(val: any) => [`${val} students`, 'Cohort Enrollment']}
                      contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                    />
                    <Bar dataKey="studentCount" fill="#a855f7" radius={[6, 6, 0, 0]}>
                      <LabelList dataKey="studentCount" position="top" fill="#1e293b" fontSize={10} fontWeight={600} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Detailed Course Statistics Table */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Comprehensive Course Academic Benchmark Table
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Full multi-metric comparison calculated dynamically from primary student records
                </p>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="p-3">Course Name</th>
                    <th className="p-3 text-right">Students</th>
                    <th className="p-3 text-right">Avg Score</th>
                    <th className="p-3 text-right">Median</th>
                    <th className="p-3 text-right">Avg Attendance</th>
                    <th className="p-3 text-right">Avg Study</th>
                    <th className="p-3 text-right">Pass Rate</th>
                    <th className="p-3 text-center">Tiers (Exc / Good / Avg / Poor)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sortedCourses.map((c) => (
                    <tr key={c.course} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-3 font-bold text-slate-900">{c.course}</td>
                      <td className="p-3 text-right font-mono text-slate-700">{c.studentCount}</td>
                      <td className="p-3 text-right font-mono font-bold text-blue-600">{c.avgExamScore}</td>
                      <td className="p-3 text-right font-mono text-slate-700">{c.medianScore}</td>
                      <td className="p-3 text-right font-mono text-emerald-600 font-medium">{c.avgAttendance}%</td>
                      <td className="p-3 text-right font-mono text-indigo-600 font-medium">{c.avgStudyHours}h</td>
                      <td className="p-3 text-right font-mono font-semibold text-slate-800">
                        <span className={c.passPercentage >= 85 ? 'text-teal-700' : 'text-amber-700'}>
                          {c.passPercentage}%
                        </span>
                      </td>
                      <td className="p-3 text-center font-mono text-[11px]">
                        <span className="text-emerald-600 font-bold">{c.excellentCount}</span> /{' '}
                        <span className="text-blue-600 font-medium">{c.goodCount}</span> /{' '}
                        <span className="text-amber-600 font-medium">{c.averageCount}</span> /{' '}
                        <span className="text-rose-600 font-bold">{c.poorCount}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* Geographic / City Analysis View */
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* City vs Avg Score */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">
                Average Exam Score by Geographic City
              </h3>
              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sortedCities} margin={{ top: 10, right: 10, left: -15, bottom: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="city" tick={{ fontSize: 9, fill: '#475569' }} angle={-35} textAnchor="end" interval={0} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <Tooltip formatter={(val: any) => [`${val} pts`, 'Avg Score']} />
                    <Bar dataKey="avgExamScore" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* City vs Student Count */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
              <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">
                Student Enrollment Distribution by City
              </h3>
              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sortedCities} margin={{ top: 10, right: 10, left: -15, bottom: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="city" tick={{ fontSize: 9, fill: '#475569' }} angle={-35} textAnchor="end" interval={0} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                    <Tooltip formatter={(val: any) => [`${val} students`, 'Count']} />
                    <Bar dataKey="studentCount" fill="#059669" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* City Table */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
            <h3 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
              City-Wise Academic Summary Table
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="p-3">City Location</th>
                    <th className="p-3 text-right">Student Count</th>
                    <th className="p-3 text-right">Avg Exam Score</th>
                    <th className="p-3 text-right">Avg Attendance</th>
                    <th className="p-3 text-right">Avg Study Hours</th>
                    <th className="p-3 text-right">Pass Percentage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sortedCities.map((ct) => (
                    <tr key={ct.city} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-3 font-semibold text-slate-800">{ct.city}</td>
                      <td className="p-3 text-right font-mono text-slate-700">{ct.studentCount}</td>
                      <td className="p-3 text-right font-mono font-bold text-blue-600">{ct.avgExamScore}</td>
                      <td className="p-3 text-right font-mono text-emerald-600">{ct.avgAttendance}%</td>
                      <td className="p-3 text-right font-mono text-indigo-600">{ct.avgStudyHours}h</td>
                      <td className="p-3 text-right font-mono font-medium text-slate-800">{ct.passPercentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
