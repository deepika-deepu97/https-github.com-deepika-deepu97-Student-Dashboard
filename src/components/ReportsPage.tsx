/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Download,
  Printer,
  Copy,
  Check,
  FileText,
  FileSpreadsheet,
  Calendar,
  Award,
  TrendingUp,
  AlertCircle,
  GraduationCap,
} from 'lucide-react';
import { Student } from '../types';
import {
  calculateCorrelation,
  calculateCourseAnalytics,
  calculateDescriptiveStats,
  calculateGradeByAttendanceBins,
  exportCourseSummaryToCSV,
  exportStudentsToCSV,
  getAtRiskStudents,
  getTopStudents,
} from '../utils/dataProcessing';

interface ReportsPageProps {
  students: Student[];
  allStudents: Student[];
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ students, allStudents }) => {
  const [copied, setCopied] = useState<boolean>(false);

  // Compute all metrics for report
  const count = students.length || 1;
  const statsScore = calculateDescriptiveStats(students.map((s) => s.exam_score), 'exam_score', 'Exam Score');
  const statsAtt = calculateDescriptiveStats(students.map((s) => s.attendance_percent), 'attendance_percent', 'Attendance');
  const statsStudy = calculateDescriptiveStats(students.map((s) => s.daily_study_hours), 'daily_study_hours', 'Daily Study');

  const passedCount = students.filter((s) => s.exam_score >= 40).length;
  const passPercentage = Number(((passedCount / count) * 100).toFixed(1));

  const attScoreCorr = calculateCorrelation(
    students.map((s) => s.attendance_percent),
    students.map((s) => s.exam_score),
    'attendance_percent',
    'exam_score'
  );

  const studyScoreCorr = calculateCorrelation(
    students.map((s) => s.daily_study_hours),
    students.map((s) => s.exam_score),
    'daily_study_hours',
    'exam_score'
  );

  const courseStats = calculateCourseAnalytics(students);
  const attBins = calculateGradeByAttendanceBins(students);
  const top5 = getTopStudents(students, 'exam_score', 5);
  const atRisk = getAtRiskStudents(students);

  const reportDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleCopySummary = () => {
    const text = `ACADEMIC DATA SCIENCE CAPSTONE REPORT
Date: ${reportDate}
Cohort Sample: N = ${students.length} students

KEY KPIS:
- Average Exam Score: ${statsScore.mean} / 100 (Median: ${statsScore.median}, Std Dev: ${statsScore.stdDev})
- Average Attendance: ${statsAtt.mean}% (Median: ${statsAtt.median}%)
- Average Daily Study: ${statsStudy.mean} hrs/day
- Overall Pass Rate (Score >= 40): ${passPercentage}% (${passedCount} Passed, ${students.length - passedCount} Failed)
- Support Needed (At-Risk): ${atRisk.students.length} students (${((atRisk.students.length / (students.length || 1)) * 100).toFixed(1)}%)


CORRELATIONS:
- Attendance vs Exam Score: Pearson r = ${attScoreCorr.r} (R² = ${attScoreCorr.rSquared}, ${attScoreCorr.strength})
- Study Hours vs Exam Score: Pearson r = ${studyScoreCorr.r} (R² = ${studyScoreCorr.rSquared}, ${studyScoreCorr.strength}, Slope = ${studyScoreCorr.slope} pts/hr)

TOP 3 COURSES BY AVERAGE SCORE:
${courseStats
  .slice(0, 3)
  .map((c) => `- ${c.course}: Avg ${c.avgExamScore} pts (Pass Rate: ${c.passPercentage}%, Att: ${c.avgAttendance}%)`)
  .join('\n')}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* 1. REPORT CONTROLS & EXPORT ACTIONS */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Export & Publication Suite
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Download production-ready datasets or print institutional executive summary
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => exportStudentsToCSV(students, 'student_analytics_filtered.csv')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export Filtered CSV ({students.length})</span>
          </button>

          <button
            onClick={() => exportCourseSummaryToCSV(courseStats, 'course_academic_summary.csv')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
            <span>Course Summary CSV</span>
          </button>

          <button
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
            <span>{copied ? 'Copied Summary' : 'Copy Summary'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-2xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* 2. PRINTABLE ACADEMIC REPORT DOCUMENT */}
      <div id="printable-analytics-report" className="bg-white rounded-2xl border border-slate-200/90 p-8 shadow-sm space-y-8">
        {/* Document Header */}
        <div className="border-b border-slate-200 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-mono text-[10px] font-bold">
                DATA SCIENCE CAPSTONE
              </span>
              <span className="text-xs text-slate-400">Institutional Review</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-2">
              Student Performance Analytics & Exploratory Data Report
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Investigating the empirical relationship between Attendance, Daily Study Hours, and Examination Grades
            </p>
          </div>

          <div className="text-left md:text-right text-xs text-slate-500 font-mono">
            <p><b>Report Date:</b> {reportDate}</p>
            <p><b>Sample Size:</b> N = {students.length} Students</p>
            <p><b>Pass Standard:</b> Score ≥ 40</p>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            1. Executive Summary
          </h3>
          <p className="text-xs text-slate-700 leading-relaxed">
            This study evaluated academic performance across <b>{students.length}</b> students enrolled across <b>{courseStats.length}</b> degree programs. Analysis demonstrates strong positive associations between classroom lecture attendance (r = <b>{attScoreCorr.r}</b>) and daily study hours (r = <b>{studyScoreCorr.r}</b>) with standardized examination scores. The cohort achieved an overall pass rate of <b>{passPercentage}%</b> with an average score of <b>{statsScore.mean}/100</b>.
          </p>
        </div>

        {/* Key Statistics Table */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            2. Cohort Descriptive Metrics
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse border border-slate-200">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200 font-semibold text-slate-700">
                  <th className="p-2.5">Academic Metric</th>
                  <th className="p-2.5 text-right">Mean</th>
                  <th className="p-2.5 text-right">Median</th>
                  <th className="p-2.5 text-right">Std Dev</th>
                  <th className="p-2.5 text-right">Min</th>
                  <th className="p-2.5 text-right">Max</th>
                  <th className="p-2.5 text-right">Pass Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-2.5 font-medium text-slate-800">Exam Score (0-100)</td>
                  <td className="p-2.5 text-right font-mono font-bold text-blue-600">{statsScore.mean}</td>
                  <td className="p-2.5 text-right font-mono">{statsScore.median}</td>
                  <td className="p-2.5 text-right font-mono">{statsScore.stdDev}</td>
                  <td className="p-2.5 text-right font-mono">{statsScore.min}</td>
                  <td className="p-2.5 text-right font-mono">{statsScore.max}</td>
                  <td className="p-2.5 text-right font-mono font-bold text-emerald-600">{passPercentage}%</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-medium text-slate-800">Attendance Rate (%)</td>
                  <td className="p-2.5 text-right font-mono font-bold text-emerald-600">{statsAtt.mean}%</td>
                  <td className="p-2.5 text-right font-mono">{statsAtt.median}%</td>
                  <td className="p-2.5 text-right font-mono">{statsAtt.stdDev}</td>
                  <td className="p-2.5 text-right font-mono">{statsAtt.min}%</td>
                  <td className="p-2.5 text-right font-mono">{statsAtt.max}%</td>
                  <td className="p-2.5 text-right font-mono text-slate-500">—</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-medium text-slate-800">Daily Study Hours (hrs)</td>
                  <td className="p-2.5 text-right font-mono font-bold text-indigo-600">{statsStudy.mean}h</td>
                  <td className="p-2.5 text-right font-mono">{statsStudy.median}h</td>
                  <td className="p-2.5 text-right font-mono">{statsStudy.stdDev}</td>
                  <td className="p-2.5 text-right font-mono">{statsStudy.min}h</td>
                  <td className="p-2.5 text-right font-mono">{statsStudy.max}h</td>
                  <td className="p-2.5 text-right font-mono text-slate-500">—</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Correlation & Regression Models */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            3. Statistical Correlation & Regression Summary
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse border border-slate-200">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200 font-semibold text-slate-700">
                  <th className="p-2.5">Relationship</th>
                  <th className="p-2.5 text-right">Pearson r</th>
                  <th className="p-2.5 text-right">Determination (R²)</th>
                  <th className="p-2.5 text-right">Regression Slope (m)</th>
                  <th className="p-2.5">Strength Interpretation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-2.5 font-medium text-slate-800">Attendance % → Exam Score</td>
                  <td className="p-2.5 text-right font-mono font-bold">{attScoreCorr.r}</td>
                  <td className="p-2.5 text-right font-mono">{(attScoreCorr.rSquared * 100).toFixed(1)}%</td>
                  <td className="p-2.5 text-right font-mono">+{attScoreCorr.slope} pts/%</td>
                  <td className="p-2.5 font-semibold text-blue-700">{attScoreCorr.strength}</td>
                </tr>
                <tr>
                  <td className="p-2.5 font-medium text-slate-800">Daily Study Hours → Exam Score</td>
                  <td className="p-2.5 text-right font-mono font-bold">{studyScoreCorr.r}</td>
                  <td className="p-2.5 text-right font-mono">{(studyScoreCorr.rSquared * 100).toFixed(1)}%</td>
                  <td className="p-2.5 text-right font-mono">+{studyScoreCorr.slope} pts/hr</td>
                  <td className="p-2.5 font-semibold text-indigo-700">{studyScoreCorr.strength}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Course-level Table */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            4. Program & Department Breakdown
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse border border-slate-200">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200 font-semibold text-slate-700">
                  <th className="p-2.5">Course Program</th>
                  <th className="p-2.5 text-right">Students</th>
                  <th className="p-2.5 text-right">Avg Score</th>
                  <th className="p-2.5 text-right">Avg Attendance</th>
                  <th className="p-2.5 text-right">Avg Study Hours</th>
                  <th className="p-2.5 text-right">Pass Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courseStats.map((c) => (
                  <tr key={c.course}>
                    <td className="p-2.5 font-medium text-slate-800">{c.course}</td>
                    <td className="p-2.5 text-right font-mono">{c.studentCount}</td>
                    <td className="p-2.5 text-right font-mono font-bold text-blue-600">{c.avgExamScore}</td>
                    <td className="p-2.5 text-right font-mono">{c.avgAttendance}%</td>
                    <td className="p-2.5 text-right font-mono">{c.avgStudyHours}h</td>
                    <td className="p-2.5 text-right font-mono font-bold text-slate-800">{c.passPercentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sign-off footer */}
        <div className="pt-6 border-t border-slate-200 text-xs text-slate-500 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <span>Student Performance Analytics Platform · Data Science EDA</span>
          <span>Generated dynamically from uploaded dataset</span>
        </div>
      </div>
    </div>
  );
};
