/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Sliders, Moon, Sun, Bell, Database, Check, Shield } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDatasetName: string;
  totalStudents: number;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  currentDatasetName,
  totalStudents,
}) => {
  const [outlierThreshold, setOutlierThreshold] = useState<number>(3.0);
  const [atRiskAttendanceThreshold, setAtRiskAttendanceThreshold] = useState<number>(60);
  const [atRiskScoreThreshold, setAtRiskScoreThreshold] = useState<number>(40);
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(true);
  const [autoImputation, setAutoImputation] = useState<boolean>(true);
  const [savedToast, setSavedToast] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSave = () => {
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      onClose();
    }, 800);
  };

  return (
    <div
      id="settings-modal-backdrop"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="settings-modal-card"
        className="bg-white rounded-3xl max-w-md w-full border border-slate-100 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#3531AB] text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center text-white">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Analytics Settings</h3>
              <p className="text-xs text-indigo-200">Configure parameters & thresholds</p>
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
        <div className="p-6 space-y-5 text-xs text-slate-700">
          {/* Thresholds */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#1E1B4B] uppercase tracking-wider">
              Academic Risk Benchmarks
            </h4>

            <div className="bg-[#F8F9FE] p-3.5 rounded-2xl border border-[#EEF0FD] space-y-3">
              <div>
                <div className="flex justify-between font-semibold mb-1">
                  <span className="text-slate-600">Attendance Risk Threshold</span>
                  <span className="font-mono text-[#3531AB] font-bold">&lt; {atRiskAttendanceThreshold}%</span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="75"
                  step="5"
                  value={atRiskAttendanceThreshold}
                  onChange={(e) => setAtRiskAttendanceThreshold(Number(e.target.value))}
                  className="w-full accent-[#3531AB] cursor-pointer"
                />
                <span className="text-[10px] text-slate-400">Default: 60% attendance minimum</span>
              </div>

              <div>
                <div className="flex justify-between font-semibold mb-1">
                  <span className="text-slate-600">Exam Score Passing Cutoff</span>
                  <span className="font-mono text-[#3531AB] font-bold">&lt; {atRiskScoreThreshold} pts</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="60"
                  step="5"
                  value={atRiskScoreThreshold}
                  onChange={(e) => setAtRiskScoreThreshold(Number(e.target.value))}
                  className="w-full accent-[#3531AB] cursor-pointer"
                />
                <span className="text-[10px] text-slate-400">Default: 40 points out of 100</span>
              </div>
            </div>
          </div>

          {/* Statistical Pipeline */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-[#1E1B4B] uppercase tracking-wider">
              Data Science Pipeline
            </h4>
            <div className="bg-[#F8F9FE] p-3.5 rounded-2xl border border-[#EEF0FD] space-y-2.5">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="font-semibold text-slate-800 block">Automatic Median Imputation</span>
                  <span className="text-[10px] text-slate-500">Impute missing numeric values using column medians</span>
                </div>
                <input
                  type="checkbox"
                  checked={autoImputation}
                  onChange={(e) => setAutoImputation(e.target.checked)}
                  className="w-4 h-4 rounded text-[#3531AB] accent-[#3531AB] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer pt-2 border-t border-slate-200/60">
                <div>
                  <span className="font-semibold text-slate-800 block">Live Data Integrity Alerts</span>
                  <span className="text-[10px] text-slate-500">Flag duplicate rows and anomalous values in real-time</span>
                </div>
                <input
                  type="checkbox"
                  checked={notificationsEnabled}
                  onChange={(e) => setNotificationsEnabled(e.target.checked)}
                  className="w-4 h-4 rounded text-[#3531AB] accent-[#3531AB] cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Current Source Info */}
          <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-2xl flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-2 text-amber-800">
              <Database className="w-4 h-4 text-amber-600" />
              <span>Loaded: <b>{currentDatasetName}</b> ({totalStudents} records)</span>
            </div>
            <span className="text-emerald-700 font-bold">Active</span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#F8F9FE] border-t border-slate-100 flex items-center justify-between">
          {savedToast ? (
            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5 animate-pulse">
              <Check className="w-4 h-4" /> Preferences Saved!
            </span>
          ) : (
            <span className="text-[11px] text-slate-400">Stored in local session</span>
          )}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-[#3531AB] text-white font-semibold hover:bg-[#2c288f] transition-all shadow-md shadow-indigo-900/10"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
