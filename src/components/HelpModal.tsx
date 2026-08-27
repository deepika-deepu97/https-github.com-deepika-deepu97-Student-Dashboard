/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, BookOpen, Sparkles, CheckCircle2, TrendingUp, Filter, Download } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const guideSections = [
    {
      icon: TrendingUp,
      title: 'Exploratory Data Analysis (EDA)',
      desc: 'Analyze bivariate scatter plots and Pearson correlation coefficients (r) to understand the direct mathematical relationship between attendance rates, study duration, and final exam grades.',
      tag: 'Core EDA',
      tagBg: 'bg-[#EEF0FD] text-[#3531AB]',
    },
    {
      icon: Filter,
      title: 'Interactive Multidimensional Filtering',
      desc: 'Slice the student cohort dynamically by Course Major, Geographic City, Performance Level, Attendance Range, Study Hours, or Student ID. All metrics recalculate instantly.',
      tag: 'Dynamic Slicing',
      tagBg: 'bg-[#FFF7E6] text-[#B45309]',
    },
    {
      icon: Sparkles,
      title: 'AI & Empirical Insights Synthesis',
      desc: 'Explore rule-based statistical takeaways paired with Gemini AI analytical narratives providing comprehensive academic policy recommendations.',
      tag: 'AI Powered',
      tagBg: 'bg-[#EAF8F7] text-[#0D9488]',
    },
    {
      icon: CheckCircle2,
      title: 'Data Quality & Cleaning Transparency',
      desc: 'Inspect raw CSV records, verify missing value imputation, duplicate removal, and outlier detection logic with full reproducible audit trails.',
      tag: 'Data Auditing',
      tagBg: 'bg-[#FEF1F2] text-[#E11D48]',
    },
  ];

  return (
    <div
      id="help-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="help-modal-card"
        className="bg-white rounded-3xl max-w-lg w-full border border-slate-100 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#3531AB] text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-white">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">SPAD User Guide</h3>
              <p className="text-xs text-indigo-200">Capstone Project Quick Reference</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="bg-[#F8F9FE] p-4 rounded-2xl border border-[#EEF0FD]">
            <h4 className="text-xs font-bold text-[#1E1B4B] mb-1">
              Project Statement & Objective
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              <b>Student Performance Analytics Dashboard (SPAD)</b> investigates the empirical relationship between student attendance, daily study habits, and final examination performance to inform targeted academic interventions.
            </p>
          </div>

          <div className="space-y-3">
            {guideSections.map((sec) => {
              const Icon = sec.icon;
              return (
                <div
                  key={sec.title}
                  className="p-3.5 rounded-2xl border border-slate-100 hover:border-indigo-100 bg-white transition-all shadow-xs"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-xl bg-slate-100 text-slate-700">
                        <Icon className="w-4 h-4 text-[#3531AB]" />
                      </div>
                      <span className="text-xs font-bold text-[#1E1B4B]">{sec.title}</span>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${sec.tagBg}`}>
                      {sec.tag}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 pl-8 leading-relaxed">{sec.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#F8F9FE] border-t border-slate-100 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 font-medium">Data Science Capstone 2026</span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#3531AB] text-white font-semibold text-xs hover:bg-[#2c288f] transition-all shadow-md shadow-indigo-900/10"
          >
            Got it, thanks!
          </button>
        </div>
      </div>
    </div>
  );
};
