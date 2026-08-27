/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Sparkles,
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  Brain,
  ShieldCheck,
  Award,
  BookOpen,
} from 'lucide-react';
import { Student } from '../types';
import {
  calculateCorrelation,
  calculateCourseAnalytics,
  calculateDescriptiveStats,
  generateAutomatedInsights,
  getAtRiskStudents,
} from '../utils/dataProcessing';

interface InsightsPageProps {
  students: Student[];
}

export const InsightsPage: React.FC<InsightsPageProps> = ({ students }) => {
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Computed statistical basis
  const automatedInsights = generateAutomatedInsights(students);
  const courseStats = calculateCourseAnalytics(students);
  const atRisk = getAtRiskStudents(students);

  const statsScore = calculateDescriptiveStats(students.map((s) => s.exam_score), 'exam_score', 'Score');
  const statsAtt = calculateDescriptiveStats(students.map((s) => s.attendance_percent), 'attendance_percent', 'Attendance');
  const statsStudy = calculateDescriptiveStats(students.map((s) => s.daily_study_hours), 'daily_study_hours', 'Study');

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
  const attStudyCorr = calculateCorrelation(
    students.map((s) => s.attendance_percent),
    students.map((s) => s.daily_study_hours),
    'attendance_percent',
    'daily_study_hours'
  );

  const passedCount = students.filter((s) => s.exam_score >= 40).length;
  const passPercentage = Number(((passedCount / (students.length || 1)) * 100).toFixed(1));

  const handleGenerateAiSynthesis = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const payload = {
        statsSummary: {
          totalStudents: students.length,
          avgAttendance: statsAtt.mean,
          medianAttendance: statsAtt.median,
          stdDevAttendance: statsAtt.stdDev,
          avgStudyHours: statsStudy.mean,
          medianStudyHours: statsStudy.median,
          avgScore: statsScore.mean,
          medianScore: statsScore.median,
          stdDevScore: statsScore.stdDev,
          passPercentage,
          passedCount,
          failedCount: students.length - passedCount,
          avgEfficiency: (
            students.reduce((a, b) => a + b.study_efficiency, 0) / (students.length || 1)
          ).toFixed(2),
        },
        correlations: {
          attVsScore: attScoreCorr,
          studyVsScore: studyScoreCorr,
          attVsStudy: attStudyCorr,
        },
        courseSummary: courseStats.map((c) => ({
          course: c.course,
          students: c.studentCount,
          avgScore: c.avgExamScore,
          avgAttendance: c.avgAttendance,
          avgStudyHours: c.avgStudyHours,
          passPercentage: c.passPercentage,
        })),
        atRiskStats: {
          count: atRisk.students.length,
          percentage: Number(((atRisk.students.length / (students.length || 1)) * 100).toFixed(1)),
        },
      };


      const res = await fetch('/api/gemini/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }

      const data = await res.json();
      setAiResult(data);
    } catch (err: any) {
      console.error(err);
      setAiError(err?.message || 'Unable to connect to AI server');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. GEMINI AI SYNTHESIS PANEL */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-2xl p-6 border border-slate-800 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">
                  Gemini AI Analytical Synthesis
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-mono border border-blue-400/30">
                  Grounded in Computed Data
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Generates a formal Data Science narrative from dynamic statistics & correlation coefficients
              </p>
            </div>
          </div>

          <button
            id="generate-ai-insights-btn"
            onClick={handleGenerateAiSynthesis}
            disabled={aiLoading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-600/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {aiLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Synthesizing Data Science Findings...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{aiResult ? 'Re-Generate AI Synthesis' : 'Generate AI Data Synthesis'}</span>
              </>
            )}
          </button>
        </div>

        {/* AI Result or Prompt to Generate */}
        <div className="pt-4">
          {aiLoading ? (
            <div className="py-8 text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-blue-400 animate-spin mx-auto" />
              <p className="text-xs text-slate-300">
                Feeding computed descriptive statistics, linear regressions, and course aggregates into Gemini 3.7 Flash...
              </p>
            </div>
          ) : aiResult ? (
            <div className="space-y-4 animate-in fade-in duration-300">
              {/* Executive Summary */}
              <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  Executive Analytical Summary
                </div>
                <p className="text-xs leading-relaxed text-slate-200">
                  {aiResult.summary}
                </p>
              </div>

              {/* Key findings & recommendations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Findings */}
                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Key Empirical Findings
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {aiResult.keyFindings?.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-400 shrink-0">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Recommendations */}
                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4" />
                    Institutional Recommendations
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {aiResult.academicRecommendations?.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-indigo-400 shrink-0">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Limitations note */}
              {aiResult.limitationsNote && (
                <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-800/40 text-amber-200/90 text-[11px] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <b>Methodological Note:</b> {aiResult.limitationsNote}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-slate-800/40 border border-dashed border-slate-700 text-center space-y-2">
              <Sparkles className="w-6 h-6 text-blue-400 mx-auto" />
              <h4 className="text-xs font-bold text-slate-200">
                Ready for AI Synthesis
              </h4>
              <p className="text-[11px] text-slate-400 max-w-lg mx-auto">
                Click the button above to request a grounded Data Science explanation from Gemini AI based exclusively on the computed cohort statistics.
              </p>
            </div>
          )}

          {aiError && (
            <div className="mt-3 p-3 rounded-lg bg-rose-950/40 border border-rose-800 text-rose-300 text-xs">
              Error connecting to AI service: {aiError}. (Showing rule-based findings below).
            </div>
          )}
        </div>
      </div>

      {/* 2. RULE-BASED AUTOMATED DATA SCIENCE FINDINGS */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Rule-Based Statistical Findings & Patterns
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Empirically calculated inferences from the active student dataset ({students.length} records)
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
            {automatedInsights.length} Verified Findings
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {automatedInsights.map((insight) => (
            <div
              key={insight.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-blue-300 transition-all shadow-2xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      insight.importance === 'high'
                        ? 'bg-rose-500'
                        : insight.importance === 'medium'
                        ? 'bg-amber-500'
                        : 'bg-blue-500'
                    }`}
                  />

                  <h4 className="text-xs font-bold text-slate-900">{insight.title}</h4>
                </div>
                {insight.metricValue && (
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                    {insight.metricValue}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {insight.description}
              </p>

              <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                <span>Category: {insight.category}</span>
                <span>Basis: {insight.statisticalBasis}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
