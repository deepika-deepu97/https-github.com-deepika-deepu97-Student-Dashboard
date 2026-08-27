/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  X,
  User,
  GraduationCap,
  Calendar,
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Award,
  Zap,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { Student } from '../types';
import { ILLUSTRATIONS } from '../assets/illustrations';
import { Svg3DStudentScholar } from './illustrations/Svg3DIllustrations';

interface StudentProfileModalProps {
  student: Student | null;
  onClose: () => void;
  allStudents: Student[];
  onSelectStudent: (student: Student) => void;
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  student,
  onClose,
  allStudents,
  onSelectStudent,
}) => {
  if (!student) return null;

  // Cohort & Course averages for benchmark comparison
  const cohortCount = allStudents.length || 1;
  const cohortAvgScore = Number((allStudents.reduce((acc, s) => acc + s.exam_score, 0) / cohortCount).toFixed(1));
  const cohortAvgAtt = Number((allStudents.reduce((acc, s) => acc + s.attendance_percent, 0) / cohortCount).toFixed(1));
  const cohortAvgStudy = Number((allStudents.reduce((acc, s) => acc + s.daily_study_hours, 0) / cohortCount).toFixed(1));

  const courseStudents = allStudents.filter((s) => s.course === student.course);
  const courseCount = courseStudents.length || 1;
  const courseAvgScore = Number((courseStudents.reduce((acc, s) => acc + s.exam_score, 0) / courseCount).toFixed(1));
  const courseAvgAtt = Number((courseStudents.reduce((acc, s) => acc + s.attendance_percent, 0) / courseCount).toFixed(1));
  const courseAvgStudy = Number((courseStudents.reduce((acc, s) => acc + s.daily_study_hours, 0) / courseCount).toFixed(1));

  // Current index for prev/next
  const currentIndex = allStudents.findIndex((s) => s.student_id === student.student_id);
  const prevStudent = currentIndex > 0 ? allStudents[currentIndex - 1] : null;
  const nextStudent = currentIndex < allStudents.length - 1 ? allStudents[currentIndex + 1] : null;

  // Performance badge style
  const getBadgeStyle = (level: string) => {
    switch (level) {
      case 'Excellent':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Good':
        return 'bg-indigo-50 text-[#3531AB] border-indigo-200';
      case 'Average':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Poor':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const isAtRisk = student.exam_score < 40 || student.attendance_percent < 60;

  return (
    <div
      id="student-profile-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="student-profile-card"
        className="bg-white rounded-3xl max-w-2xl w-full border border-slate-100 shadow-2xl overflow-hidden animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar with pastel gradient */}
        <div className="bg-gradient-to-r from-[#3531AB] via-[#4338CA] to-[#6366F1] text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/20 border border-white/40 overflow-hidden shadow-sm shrink-0 flex items-center justify-center p-0.5">
              <img
                src={ILLUSTRATIONS.cuteStudentGrad}
                alt={student.name}
                className="w-full h-full object-cover rounded-xl"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-white">{student.name}</h3>
                <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-white/20 text-yellow-200 border border-white/20 font-bold">
                  {student.student_id}
                </span>
              </div>
              <p className="text-xs text-indigo-100 font-medium mt-0.5">
                {student.course} · Enrolled {student.enrollment_date}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => prevStudent && onSelectStudent(prevStudent)}
              disabled={!prevStudent}
              className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              title="Previous student"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => nextStudent && onSelectStudent(nextStudent)}
              disabled={!nextStudent}
              className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              title="Next student"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              id="close-profile-modal-btn"
              onClick={onClose}
              className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 ml-2 cursor-pointer"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Status banner if at risk or honors */}
          {isAtRisk ? (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Academic Support Indicator Triggered:</span>
                <span className="ml-1 font-medium">
                  {student.exam_score < 40 && student.attendance_percent < 60
                    ? 'Both exam score (<40) and attendance (<60%) are below passing benchmark.'
                    : student.exam_score < 40
                    ? 'Exam score is below the 40-point passing threshold.'
                    : 'Attendance rate is below the 60% institutional guideline.'}
                </span>
              </div>
            </div>
          ) : student.exam_score >= 85 ? (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5">
              <Award className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-bold">
                High Academic Standing: Student scored in top tier ({student.exam_score}/100) with strong attendance ({student.attendance_percent}%).
              </span>
            </div>
          ) : null}

          {/* Core Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100">
              <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">Exam Score</span>
              <div className="text-xl font-black text-[#1E1B4B] mt-1">{student.exam_score} / 100</div>
              <span className={`inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full border font-bold ${getBadgeStyle(student.performance_level)}`}>
                {student.performance_level}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-teal-50/60 border border-teal-100">
              <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">Attendance</span>
              <div className="text-xl font-black text-teal-900 mt-1">{student.attendance_percent}%</div>
              <span className="text-[10px] text-slate-500 mt-1 block font-medium">
                {student.attendance_percent >= 75 ? 'Regular' : 'Irregular'}
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-100">
              <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">Daily Study</span>
              <div className="text-xl font-black text-amber-900 mt-1">{student.daily_study_hours} hrs</div>
              <span className="text-[10px] text-slate-500 mt-1 block font-medium">Per 24h schedule</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-100">
              <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block">Efficiency</span>
              <div className="text-xl font-black text-purple-900 mt-1">{student.study_efficiency}</div>
              <span className="text-[10px] text-slate-500 mt-1 block font-medium">Score/hour ratio</span>
            </div>
          </div>

          {/* Academic Benchmark Comparison Table & Bars */}
          <div className="bg-[#F8F9FE] border border-[#EEF0FD] rounded-2xl p-4 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#1E1B4B] flex items-center gap-2">
              <TrendingUp className="w-3.5 h-3.5 text-[#3531AB]" />
              Comparative Academic Benchmarks
            </h4>

            <div className="space-y-3 pt-1 text-xs">
              {/* Exam Score comparison */}
              <div>
                <div className="flex justify-between font-medium text-slate-700 mb-1">
                  <span className="font-bold">Exam Score</span>
                  <span className="font-mono text-[11px]">
                    Student: <b className="text-[#3531AB]">{student.exam_score}</b> | Course: {courseAvgScore} | Cohort: {cohortAvgScore}
                  </span>
                </div>
                <div className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden flex">
                  <div
                    className={`h-full ${student.exam_score >= 40 ? 'bg-[#3531AB]' : 'bg-rose-500'}`}
                    style={{ width: `${Math.min(100, student.exam_score)}%` }}
                  />
                </div>
              </div>

              {/* Attendance comparison */}
              <div>
                <div className="flex justify-between font-medium text-slate-700 mb-1">
                  <span className="font-bold">Attendance Rate</span>
                  <span className="font-mono text-[11px]">
                    Student: <b className="text-teal-600">{student.attendance_percent}%</b> | Course: {courseAvgAtt}% | Cohort: {cohortAvgAtt}%
                  </span>
                </div>
                <div className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-teal-500"
                    style={{ width: `${Math.min(100, student.attendance_percent)}%` }}
                  />
                </div>
              </div>

              {/* Study Hours comparison */}
              <div>
                <div className="flex justify-between font-medium text-slate-700 mb-1">
                  <span className="font-bold">Daily Study Commitment</span>
                  <span className="font-mono text-[11px]">
                    Student: <b className="text-amber-600">{student.daily_study_hours} hrs</b> | Course: {courseAvgStudy}h | Cohort: {cohortAvgStudy}h
                  </span>
                </div>
                <div className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-amber-500"
                    style={{ width: `${Math.min(100, (student.daily_study_hours / 10) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Demographic & Administrative Metadata */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-2xl border border-slate-100 bg-[#F8F9FE]">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Age</span>
              <span className="font-bold text-slate-800 mt-0.5 block">{student.age} years old</span>
            </div>
            <div className="p-3 rounded-2xl border border-slate-100 bg-[#F8F9FE]">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">City Location</span>
              <span className="font-bold text-slate-800 mt-0.5 block">{student.city}</span>
            </div>
            <div className="p-3 rounded-2xl border border-slate-100 bg-[#F8F9FE]">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Course Major</span>
              <span className="font-bold text-slate-800 mt-0.5 block truncate">{student.course}</span>
            </div>
            <div className="p-3 rounded-2xl border border-slate-100 bg-[#F8F9FE]">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Enrollment Date</span>
              <span className="font-bold text-slate-800 mt-0.5 block">{student.enrollment_date}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#F8F9FE] border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Student {currentIndex + 1} of {allStudents.length}</span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#3531AB] text-white font-bold hover:bg-[#2B2793] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
