/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Code2,
  FileSpreadsheet,
  GraduationCap,
  ShieldCheck,
  Cpu,
  TrendingUp,
} from 'lucide-react';

export const MethodologyDocumentation: React.FC = () => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-8 shadow-sm space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-mono text-[10px] font-bold">
            DATA SCIENCE SPECIFICATION
          </span>
          <span className="text-xs text-slate-400">Capstone Project Documentation</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">
          Student Performance Analytics — Technical Methodology & EDA Architecture
        </h1>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
          Comprehensive documentation of data provenance, exploratory statistical methods, correlation formulation, and analytical boundaries.
        </p>
      </div>

      {/* Section 1: Objective & Scope */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <GraduationCap className="w-4 h-4 text-blue-600" />
          1. Academic Problem Statement & Research Objectives
        </h2>
        <p className="text-xs text-slate-700 leading-relaxed">
          The core objective of this project is to perform Exploratory Data Analysis (EDA) on student records to evaluate how continuous academic habits—specifically <b>lecture attendance percentage</b> and <b>daily self-study duration</b>—correlate with terminal <b>examination scores</b> across various university degree programs.
        </p>
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
          <span className="font-bold text-slate-800">Primary Hypotheses Tested:</span>
          <ul className="list-disc pl-5 space-y-1 text-slate-600">
            <li><b>H₁:</b> Higher lecture attendance correlates positively with higher examination performance.</li>
            <li><b>H₂:</b> Dedicated daily study hours correlate positively with higher examination scores.</li>
            <li><b>H₃:</b> Diminishing returns in score gains occur beyond 7–8 daily study hours.</li>
          </ul>
        </div>
      </div>

      {/* Section 2: Mathematical Formulations */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Code2 className="w-4 h-4 text-indigo-600" />
          2. Mathematical & Statistical Formulations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="font-bold text-slate-800 block">Pearson Correlation Coefficient (r)</span>
            <div className="p-2.5 rounded bg-white border border-slate-300 font-mono text-[11px] text-center text-blue-700 font-semibold">
              r = Σ(X - x̄)(Y - ȳ) / √[ Σ(X - x̄)² · Σ(Y - ȳ)² ]
            </div>
            <p className="text-[11px] text-slate-600">
              Measures linear association between continuous variables, bounded strictly within [-1.0, +1.0].
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="font-bold text-slate-800 block">Ordinary Least Squares Regression</span>
            <div className="p-2.5 rounded bg-white border border-slate-300 font-mono text-[11px] text-center text-indigo-700 font-semibold">
              Slope (m) = Cov(X,Y) / Var(X) | Intercept (c) = ȳ - m·x̄
            </div>
            <p className="text-[11px] text-slate-600">
              Fits the optimal univariate trendline minimizing the sum of squared vertical residuals.
            </p>
          </div>
        </div>
      </div>

      {/* Section 3: Data Cleaning & Ingestion Pipeline */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
          3. Ingestion, Cleaning & Imputation Pipeline
        </h2>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2 text-slate-700">
          <p>
            The ingestion pipeline normalizes heterogeneous CSV headers (e.g. mapping aliases such as <code className="font-mono bg-white px-1 py-0.5 rounded">att</code> to <code className="font-mono bg-white px-1 py-0.5 rounded">attendance_percent</code>), trims extraneous whitespace, validates numerical bounds (Score: 0-100, Attendance: 0-100, Study: 0-24), removes duplicate IDs, and performs mean/median imputation for missing entries.
          </p>
        </div>
      </div>

      {/* Section 4: Ethical Safeguards & Non-Causality */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-600" />
          4. Ethical Safeguards & Non-Causality Principle
        </h2>
        <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-900 space-y-2">
          <p className="font-semibold">
            Fundamental Data Science Rule: Correlation does not imply direct causality.
          </p>
          <p className="text-[11px] leading-relaxed text-amber-800">
            Observed associations between attendance or study hours and examination scores may be influenced by confounding variables such as prior subject mastery, access to learning resources, or socioeconomic factors. All outputs should guide academic advising rather than automated punitive decisions.
          </p>
        </div>
      </div>

      {/* Section 5: Future Roadmap */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-purple-600" />
          5. Future Scope & Machine Learning Extensions
        </h2>
        <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1">
          <li><b>Predictive Regression:</b> Multi-variable Random Forest & XGBoost regression models to predict mid-semester exam scores.</li>
          <li><b>Early Warning Classification:</b> Logistic regression / SVM classifier to identify students needing intervention before week 6.</li>
          <li><b>Clustering:</b> K-Means segmentation to group learning styles and study patterns across cohorts.</li>
        </ul>
      </div>
    </div>
  );
};
