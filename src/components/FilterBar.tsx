/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Search,
  RotateCcw,
  Check,
  SlidersHorizontal,
  X,
  GraduationCap,
  MapPin,
  Award,
  Calendar,
  Clock,
  UserCheck,
} from 'lucide-react';
import { FilterState } from '../types';

interface FilterBarProps {
  filters: FilterState;
  onUpdateFilters: (filters: FilterState) => void;
  onResetFilters: () => void;
  availableCourses: string[];
  availableCities: string[];
  availablePerformanceLevels: string[];
  totalFiltered: number;
  totalStudents: number;
  isOpen: boolean;
  onClose: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onUpdateFilters,
  onResetFilters,
  availableCourses,
  availableCities,
  availablePerformanceLevels,
  totalFiltered,
  totalStudents,
  isOpen,
  onClose,
}) => {
  // Local state before apply, plus instant live apply
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);

  const handleFieldChange = (field: keyof FilterState, value: string) => {
    const next = { ...localFilters, [field]: value };
    setLocalFilters(next);
    onUpdateFilters(next);
  };

  const handleReset = () => {
    const defaultFilters: FilterState = {
      course: 'All',
      city: 'All',
      performanceLevel: 'All',
      attendanceRange: 'All',
      studyHoursRange: 'All',
      ageRange: 'All',
      searchQuery: '',
    };
    setLocalFilters(defaultFilters);
    onResetFilters();
  };

  const activeCount = [
    localFilters.course !== 'All',
    localFilters.city !== 'All',
    localFilters.performanceLevel !== 'All',
    localFilters.attendanceRange !== 'All',
    localFilters.studyHoursRange !== 'All',
    localFilters.ageRange !== 'All',
    Boolean(localFilters.searchQuery.trim()),
  ].filter(Boolean).length;

  if (!isOpen) return null;

  return (
    <div
      id="global-filters-container"
      className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4 transition-all"
    >
      <div className="flex flex-col gap-3">
        {/* Top filter row: Title, quick search & buttons */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Interactive Data Science Filters
            </span>
            {activeCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-semibold">
                {activeCount} active
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Search Input */}
            <div className="relative min-w-[220px] flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="filter-search-input"
                type="text"
                value={localFilters.searchQuery}
                onChange={(e) => handleFieldChange('searchQuery', e.target.value)}
                placeholder="Search student ID, name, city..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 shadow-2xs"
              />
              {localFilters.searchQuery && (
                <button
                  onClick={() => handleFieldChange('searchQuery', '')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Reset Button */}
            <button
              id="filter-reset-btn"
              onClick={handleReset}
              disabled={activeCount === 0}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                activeCount > 0
                  ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer'
                  : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>

            {/* Close filter drawer */}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
              title="Close filter panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter Dropdowns Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-1">
          {/* Course */}
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Course
            </label>
            <select
              id="filter-select-course"
              value={localFilters.course}
              onChange={(e) => handleFieldChange('course', e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-md py-1.5 px-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="All">All Courses</option>
              {availableCourses.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* City */}
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              City / Location
            </label>
            <select
              id="filter-select-city"
              value={localFilters.city}
              onChange={(e) => handleFieldChange('city', e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-md py-1.5 px-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="All">All Cities</option>
              {availableCities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Performance Level */}
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Performance Level
            </label>
            <select
              id="filter-select-performance"
              value={localFilters.performanceLevel}
              onChange={(e) => handleFieldChange('performanceLevel', e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-md py-1.5 px-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="All">All Levels</option>
              {availablePerformanceLevels.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* Attendance Range */}
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Attendance Range
            </label>
            <select
              id="filter-select-attendance"
              value={localFilters.attendanceRange}
              onChange={(e) => handleFieldChange('attendanceRange', e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-md py-1.5 px-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="All">All Attendance</option>
              <option value="Below 60%">Below 60% (&lt;60%)</option>
              <option value="60–70%">60% – 70%</option>
              <option value="70–80%">70% – 80%</option>
              <option value="80–90%">80% – 90%</option>
              <option value="90–100%">90% – 100%</option>
            </select>
          </div>

          {/* Study Hours */}
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Daily Study Hours
            </label>
            <select
              id="filter-select-study-hours"
              value={localFilters.studyHoursRange}
              onChange={(e) => handleFieldChange('studyHoursRange', e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-md py-1.5 px-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="All">All Hours</option>
              <option value="0–2 hours">0–2 hours</option>
              <option value="2–4 hours">2–4 hours</option>
              <option value="4–6 hours">4–6 hours</option>
              <option value="6–8 hours">6–8 hours</option>
              <option value="8+ hours">8+ hours</option>
            </select>
          </div>

          {/* Age Range */}
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">
              Age Bracket
            </label>
            <select
              id="filter-select-age"
              value={localFilters.ageRange}
              onChange={(e) => handleFieldChange('ageRange', e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-md py-1.5 px-2 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="All">All Ages</option>
              <option value="<20">&lt; 20 years</option>
              <option value="20–22">20 – 22 years</option>
              <option value="23–25">23 – 25 years</option>
              <option value="26+">26+ years</option>
            </select>
          </div>
        </div>

        {/* Live Filter Result Bar */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-200/80 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">
              {totalFiltered} of {totalStudents} students match current criteria
            </span>
            {totalFiltered === 0 && (
              <span className="text-rose-600 font-semibold">
                (No records match — please relax filter criteria)
              </span>
            )}
          </div>
          <span className="text-[11px] text-slate-400">
            Calculations update dynamically in real-time
          </span>
        </div>
      </div>
    </div>
  );
};
