/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  LayoutDashboard,
  Users,
  BarChart3,
  GraduationCap,
  GitCompare,
  Lightbulb,
  FileText,
  X,
  LogOut,
  User,
} from 'lucide-react';
import { PageTab } from '../types';
import { useAuth } from '../context/AuthContext';
import { ILLUSTRATIONS } from '../assets/illustrations';

interface SidebarProps {
  activeTab: PageTab;
  onSelectTab: (tab: PageTab) => void;
  isOpen: boolean;
  onClose: () => void;
  studentCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isOpen,
  onClose,
  studentCount,
}) => {
  const { user, logout } = useAuth();

  const navItems: { id: PageTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'eda', label: 'EDA & Analytics', icon: BarChart3 },
    { id: 'correlations', label: 'Correlations', icon: GitCompare },
    { id: 'insights', label: 'Insights', icon: Lightbulb },
    { id: 'reports', label: 'Reports', icon: FileText },
  ];

  return (
    <>
      {/* Mobile overlay backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden backdrop-blur-xs transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        id="app-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white text-[#1E1B4B] flex flex-col border-r border-[#EEF0FD] shadow-xs transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-[#F1F3FA]">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#3531AB] to-[#6C63FF] flex items-center justify-center text-white shadow-md shadow-indigo-900/20">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-xl font-black tracking-tight text-[#3531AB] leading-none font-sans">
                  LearnTrack
                </h1>
                <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full border bg-amber-50 text-amber-900 border-amber-200">
                  Faculty
                </span>
              </div>
              <p className="text-[11px] font-semibold text-slate-400 mt-1 tracking-tight">
                Student Performance Analytics
              </p>
            </div>
          </div>
          <button
            id="close-sidebar-btn"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Structured Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-1.5">
          <div className="px-3 pb-2 text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
            Menu
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-item-${item.id}`}
                onClick={() => {
                  onSelectTab(item.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#3531AB] to-[#554CE1] text-white shadow-md shadow-indigo-900/15'
                    : 'text-slate-600 hover:bg-[#F8F9FE] hover:text-[#3531AB]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.id === 'students' && studentCount > 0 && (
                  <span
                    className={`px-2 py-0.5 text-[10px] rounded-full font-mono font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-[#EEF0FD] text-[#3531AB]'
                    }`}
                  >
                    {studentCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* 3D Student Assistant Widget at bottom of sidebar */}
        <div className="px-4 py-3">
          <div className="p-3.5 rounded-3xl bg-gradient-to-br from-[#FFF7ED] to-[#FFEDD5] border border-[#FED7AA] flex items-center gap-3 shadow-2xs relative overflow-hidden">
            <div className="w-10 h-10 rounded-2xl bg-white p-0.5 shrink-0 border border-orange-200">
              <img
                src={ILLUSTRATIONS.studentStudy}
                alt="Assistant"
                className="w-full h-full object-cover rounded-xl"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-extrabold text-[#9A3412] block truncate">
                Study Smart
              </span>
              <span className="text-[10px] text-orange-800/80 block truncate font-medium">
                Aim for 4.5+ hrs daily
              </span>
            </div>
          </div>
        </div>

        {/* User Card & Bottom Logout */}
        <div className="p-4 border-t border-[#F1F3FA] space-y-2">
          {/* Faculty Profile Card */}
          <div className="p-3 rounded-2xl bg-[#F8F9FE] border border-[#EEF0FD] flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#3531AB] to-indigo-400 text-white font-bold text-xs flex items-center justify-center shrink-0">
                {user?.displayName ? user.displayName.slice(0, 2).toUpperCase() : 'FC'}
              </div>
              <div className="min-w-0">
                <span className="block text-xs font-bold text-[#1E1B4B] truncate">
                  {user?.displayName || 'Faculty Member'}
                </span>
                <span className="text-[10px] text-slate-400 capitalize block truncate">
                  {user?.email || 'faculty@university.edu'}
                </span>
              </div>
            </div>
          </div>

          <button
            id="sidebar-logout-btn"
            onClick={() => logout()}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 transition-colors border border-rose-200/60 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};
