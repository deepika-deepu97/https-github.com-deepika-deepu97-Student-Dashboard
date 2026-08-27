/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import {
  Menu,
  Download,
  SlidersHorizontal,
  Search,
  LogOut,
  ChevronDown,
  User,
} from 'lucide-react';
import { PageTab } from '../types';
import { useAuth } from '../context/AuthContext';
import { ILLUSTRATIONS } from '../assets/illustrations';

interface HeaderProps {
  activeTab: PageTab;
  onOpenSidebar: () => void;
  onToggleFilters: () => void;
  filtersOpen: boolean;
  activeFilterCount: number;
  onExportFilteredCSV: () => void;
  totalFilteredCount: number;
  totalCount: number;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onOpenSidebar,
  onToggleFilters,
  filtersOpen,
  activeFilterCount,
  onExportFilteredCSV,
  totalFilteredCount,
  totalCount,
  searchQuery = '',
  onSearchChange,
}) => {
  const { user, logout } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const facultyDisplayName = user?.displayName || 'Faculty';

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EEF0FD] shadow-xs">
      <div className="px-4 sm:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Left side: Mobile menu toggle & Standardized Faculty Greeting */}
        <div className="flex items-center gap-3.5">
          <button
            id="mobile-menu-toggle"
            onClick={onOpenSidebar}
            className="p-2 rounded-2xl text-slate-600 hover:text-[#3531AB] hover:bg-[#F8F9FE] lg:hidden border border-slate-200"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-[#1E1B4B] tracking-tight font-sans">
                Good morning, {facultyDisplayName}! 👋
              </h2>
              {totalFilteredCount < totalCount && (
                <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#EEF0FD] text-[#3531AB]">
                  {totalFilteredCount} of {totalCount} filtered
                </span>
              )}
            </div>
            <p className="text-xs font-semibold text-slate-400 mt-0.5">
              Here&apos;s what&apos;s happening with student performance today.
            </p>
          </div>
        </div>

        {/* Right side: Search, Filters toggle, Export CSV, and Faculty Profile with Logout */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Global student search input */}
          {onSearchChange && (
            <div className="relative w-full sm:w-60">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                id="header-student-search"
                placeholder="Search students, courses..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-2xl bg-[#F8F9FE] border border-[#EEF0FD] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#3531AB] focus:bg-white transition-all shadow-2xs"
              />
            </div>
          )}

          {/* Filter Toggle Button */}
          <button
            id="toggle-filter-bar-btn"
            onClick={onToggleFilters}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
              filtersOpen || activeFilterCount > 0
                ? 'bg-[#3531AB] text-white shadow-indigo-900/15'
                : 'bg-white border border-[#EEF0FD] text-slate-700 hover:bg-[#F8F9FE] hover:text-[#3531AB]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span
                className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${
                  filtersOpen || activeFilterCount > 0 ? 'bg-white text-[#3531AB]' : 'bg-[#3531AB] text-white'
                }`}
              >
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Export Filtered CSV Button */}
          <button
            id="header-export-csv-btn"
            onClick={onExportFilteredCSV}
            title="Download CSV of current student view"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold bg-white border border-[#EEF0FD] text-slate-700 hover:bg-[#F8F9FE] hover:text-[#3531AB] transition-all shadow-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          {/* Faculty Profile Dropdown with Logout */}
          <div className="relative" ref={menuRef}>
            <button
              id="header-profile-menu-btn"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-2xl bg-white border border-[#EEF0FD] hover:bg-[#F8F9FE] transition-colors shadow-xs cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xl overflow-hidden bg-amber-50 border border-amber-200 shrink-0 flex items-center justify-center">
                <img
                  src={ILLUSTRATIONS.cuteStudentGrad}
                  alt={facultyDisplayName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="text-left hidden sm:block">
                <span className="block text-xs font-extrabold text-[#1E1B4B] leading-none">
                  {facultyDisplayName}
                </span>
                <span className="text-[10px] font-bold text-amber-900 capitalize">
                  Faculty Member
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-3xl p-3 shadow-2xl border border-slate-100 z-50 animate-fadeIn">
                {/* Faculty Info */}
                <div className="p-2.5 rounded-2xl bg-[#F8F9FE] border border-[#EEF0FD] mb-2 flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl overflow-hidden bg-amber-100 shrink-0 border border-amber-200">
                    <img
                      src={ILLUSTRATIONS.cuteStudentGrad}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-[#1E1B4B] truncate">{facultyDisplayName}</p>
                    <p className="text-[10px] text-slate-500 truncate">{user?.email || 'faculty@university.edu'}</p>
                    <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[9px] font-extrabold border bg-amber-50 text-amber-900 border-amber-200">
                      Faculty Member
                    </span>
                  </div>
                </div>

                {/* Logout Action */}
                <div className="pt-2 border-t border-slate-100">
                  <button
                    id="header-logout-btn"
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
