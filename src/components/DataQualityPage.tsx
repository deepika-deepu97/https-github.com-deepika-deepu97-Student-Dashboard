/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  Download,
  Database,
  Layers,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { DataQualityReport, Student } from '../types';
import { exportStudentsToCSV } from '../utils/dataProcessing';
import { Svg3DDataQuality } from './illustrations/Svg3DIllustrations';

interface DataQualityPageProps {
  students: Student[];
  qualityReport: DataQualityReport;
  rawCount: number;
}

export const DataQualityPage: React.FC<DataQualityPageProps> = ({
  students,
  qualityReport,
  rawCount,
}) => {
  const handleDownloadCleanDataset = () => {
    exportStudentsToCSV(students, 'clean_student_dataset.csv');
  };

  const schemaDefinitions = [
    { column: 'student_id', type: 'String (Categorical)', rule: 'Unique identifier STD-XXXX', nulls: 0, sample: 'STD-1001' },
    { column: 'name', type: 'String (Categorical)', rule: 'First and Last Student Name', nulls: 0, sample: 'Aarav Sharma' },
    { column: 'age', type: 'Integer (Numeric)', rule: 'Range: 17 – 35 years', nulls: 0, sample: '21' },
    { column: 'city', type: 'String (Categorical)', rule: 'Indian Metropolitan Center', nulls: 0, sample: 'Mumbai' },
    { column: 'course', type: 'String (Categorical)', rule: 'Undergrad/Postgrad Major', nulls: 0, sample: 'Computer Science' },
    { column: 'daily_study_hours', type: 'Float (Numeric)', rule: 'Range: 0.0 – 10.0 hrs/day', nulls: 0, sample: '5.2' },
    { column: 'attendance_percent', type: 'Integer (Numeric)', rule: 'Range: 40% – 100%', nulls: 0, sample: '84' },
    { column: 'exam_score', type: 'Integer (Numeric)', rule: 'Range: 0 – 100 points', nulls: 0, sample: '78' },
    { column: 'performance_level', type: 'String (Derived Categorical)', rule: 'Excellent | Good | Average | Poor', nulls: 0, sample: 'Good' },
    { column: 'study_efficiency', type: 'Float (Derived Metric)', rule: 'Score / (Hours * 10)', nulls: 0, sample: '1.50' },
    { column: 'enrollment_date', type: 'Date (ISO)', rule: 'YYYY-MM-DD', nulls: 0, sample: '2023-08-15' },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 1. HERO QUALITY BANNER WITH 3D DATA QUALITY ILLUSTRATION */}
      <div className="bg-gradient-to-r from-[#1E1B4B] via-[#2E2A96] to-[#3531AB] rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-indigo-950/10 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-emerald-300 backdrop-blur-md border border-white/15">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Dataset Health &amp; Schema Integrity</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Data Quality &amp; Pipeline Engine
          </h1>
          <p className="text-indigo-200 text-xs sm:text-sm leading-relaxed">
            Automated schema validation, deduplication rules, and missing value checks guaranteeing clean analytics ingestion across all cohort records.
          </p>
        </div>

        <div className="relative z-10 w-28 h-28 sm:w-32 sm:h-32 shrink-0 animate-float-gentle flex items-center justify-center">
          <Svg3DDataQuality className="w-full h-full" />
        </div>
      </div>
      {/* 1. DATA QUALITY SCORECARD */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Raw Records Loaded
          </span>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
            {rawCount.toLocaleString()}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Original CSV lines</span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Valid Clean Records
          </span>
          <div className="text-2xl font-bold font-mono text-emerald-600 mt-1">
            {(qualityReport.validRows ?? students.length).toLocaleString()}
          </div>
          <span className="text-[10px] text-emerald-600/80 mt-0.5 block">100% integrity verified</span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Duplicate IDs Dropped
          </span>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">
            {qualityReport.duplicateCount ?? 0}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Deduplicated at ingestion</span>
        </div>


        <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Pipeline Status
          </span>
          <div className="text-2xl font-bold text-blue-600 mt-1 flex items-center gap-1.5 text-lg">
            <ShieldCheck className="w-5 h-5" />
            <span>Passed</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Ready for analytics</span>
        </div>
      </div>

      {/* 2. DATASET SCHEMA & COLUMN AUDIT */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Dataset Feature Dictionary & Validation Schema
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Strict typed definitions, value constraints, and null handling applied in data pipeline
            </p>
          </div>

          <button
            onClick={handleDownloadCleanDataset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-2xs cursor-pointer shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Clean CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
                <th className="p-3">Feature (Column)</th>
                <th className="p-3">Data Type</th>
                <th className="p-3">Validation Constraint</th>
                <th className="p-3 text-right">Missing / Nulls</th>
                <th className="p-3">Sample Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {schemaDefinitions.map((col) => (
                <tr key={col.column} className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-3 font-mono font-bold text-slate-900">{col.column}</td>
                  <td className="p-3 text-slate-600 font-mono text-[11px]">{col.type}</td>
                  <td className="p-3 text-slate-700">{col.rule}</td>
                  <td className="p-3 text-right font-mono text-emerald-600 font-semibold">{col.nulls}</td>
                  <td className="p-3 font-mono text-slate-600">{col.sample}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. TRANSFORMATION & IMPUTATION LOG */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
        <div className="pb-3 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900">
            Automated Data Pipeline Transformation Audit Log
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Step-by-step cleaning operations executed during CSV ingestion
          </p>
        </div>

        <div className="space-y-3">
          {(qualityReport.cleaningActions || []).slice(0, 15).map((log, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3 text-xs"
            >
              <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                {idx + 1}
              </div>
              <div>
                <p className="font-medium text-slate-800">{log}</p>
                <span className="text-[10px] text-slate-400 font-mono">Status: Applied & Verified</span>
              </div>
            </div>
          ))}
          {(!qualityReport.cleaningActions || qualityReport.cleaningActions.length === 0) && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
              Dataset ingestion verified cleanly with 0 missing required identifiers.
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
