/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Search,
  ChevronDown,
  ChevronUp,
  Download,
  AlertTriangle,
  Award,
  Clock,
  ChevronLeft,
  ChevronRight,
  User,
  UserPlus,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  Filter,
  Sparkles,
} from 'lucide-react';
import { Student } from '../types';
import { useAuth } from '../context/AuthContext';
import { StudentManagementModal } from './StudentManagementModal';

interface StudentsPageProps {
  students: Student[];
  onSelectStudent: (student: Student) => void;
  onExportCSV: () => void;
  onAddStudent?: (student: Student) => void;
  onUpdateStudent?: (student: Student) => void;
  onDeleteStudent?: (studentId: string) => void;
}

type SortField =
  | 'student_id'
  | 'name'
  | 'age'
  | 'city'
  | 'course'
  | 'daily_study_hours'
  | 'attendance_percent'
  | 'exam_score'
  | 'performance_level'
  | 'study_efficiency';

type CohortViewMode = 'all' | 'top' | 'at_risk' | 'high_study';

export const StudentsPage: React.FC<StudentsPageProps> = ({
  students,
  onSelectStudent,
  onExportCSV,
  onAddStudent,
  onUpdateStudent,
  onDeleteStudent,
}) => {
  const { role } = useAuth();
  const [viewMode, setViewMode] = useState<CohortViewMode>('all');
  const [sortField, setSortField] = useState<SortField>('exam_score');
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [localSearch, setLocalSearch] = useState<string>('');

  // Modals state
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const coursesList = useMemo(() => Array.from(new Set(students.map((s) => s.course))), [students]);
  const citiesList = useMemo(() => Array.from(new Set(students.map((s) => s.city))), [students]);

  // Tab filtering
  const filteredByView = useMemo(() => {
    let list = students;
    if (viewMode === 'top') {
      list = list.filter((s) => s.exam_score >= 80);
    } else if (viewMode === 'at_risk') {
      list = list.filter((s) => s.exam_score < 40 || s.attendance_percent < 60);
    } else if (viewMode === 'high_study') {
      list = list.filter((s) => s.daily_study_hours >= 6);
    }

    if (localSearch.trim()) {
      const q = localSearch.toLowerCase().trim();
      list = list.filter(
        (s) =>
          s.student_id.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q) ||
          s.course.toLowerCase().includes(q)
      );
    }

    return list;
  }, [students, viewMode, localSearch]);

  // Sorting
  const sortedStudents = useMemo(() => {
    return [...filteredByView].sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (typeof valA === 'string') {
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      }
      return sortAsc ? valA - valB : valB - valA;
    });
  }, [filteredByView, sortField, sortAsc]);

  // Pagination
  const totalRecords = sortedStudents.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
  const pageIndex = Math.min(currentPage, totalPages);
  const startIndex = (pageIndex - 1) * pageSize;
  const pageStudents = sortedStudents.slice(startIndex, startIndex + pageSize);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false); // default descending for metrics
    }
  };

  const getPerformanceBadge = (level: string) => {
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

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (st: Student, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingStudent(st);
    setModalOpen(true);
  };

  const handleDeletePrompt = (stId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteConfirmId(stId);
  };

  const handleSaveStudent = (record: Student) => {
    if (editingStudent) {
      onUpdateStudent?.(record);
    } else {
      onAddStudent?.(record);
    }
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Top Action & View Bar */}
      <div className="bg-white rounded-3xl border border-[#EEF0FD] p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* View Mode Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-[#F8F9FE] border border-[#EEF0FD] rounded-2xl overflow-x-auto">
          <button
            onClick={() => {
              setViewMode('all');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              viewMode === 'all'
                ? 'bg-white text-[#3531AB] shadow-xs'
                : 'text-slate-600 hover:text-[#3531AB]'
            }`}
          >
            All Students ({students.length})
          </button>
          <button
            onClick={() => {
              setViewMode('top');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'top'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-emerald-700'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Top Tier (&ge; 80)</span>
          </button>
          <button
            onClick={() => {
              setViewMode('at_risk');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'at_risk'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-rose-700'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>At-Risk</span>
          </button>
          <button
            onClick={() => {
              setViewMode('high_study');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'high_study'
                ? 'bg-[#3531AB] text-white shadow-xs'
                : 'text-slate-600 hover:text-[#3531AB]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>High Study (&ge;6h)</span>
          </button>
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search table..."
              className="w-full pl-9 pr-3.5 py-2 bg-[#F8F9FE] border border-[#EEF0FD] rounded-xl text-xs text-[#1E1B4B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#3531AB] focus:bg-white"
            />
          </div>

          {onAddStudent && role === 'admin' && (
            <button
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#3531AB] text-white hover:bg-[#2B2793] transition-all shadow-xs cursor-pointer active:scale-95"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Student</span>
            </button>
          )}

          <button
            onClick={onExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white border border-[#EEF0FD] text-slate-700 hover:bg-[#F8F9FE] hover:text-[#3531AB] transition-colors shadow-xs shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Main Student Management Table */}
      <div className="bg-white rounded-3xl border border-[#EEF0FD] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F8F9FE] border-b border-[#EEF0FD] text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                <th
                  onClick={() => handleSort('student_id')}
                  className="p-4 cursor-pointer hover:bg-slate-100 select-none whitespace-nowrap"
                >
                  <div className="flex items-center gap-1">
                    <span>Student ID</span>
                    {sortField === 'student_id' && (sortAsc ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('name')}
                  className="p-4 cursor-pointer hover:bg-slate-100 select-none whitespace-nowrap"
                >
                  <div className="flex items-center gap-1">
                    <span>Student</span>
                    {sortField === 'name' && (sortAsc ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('course')}
                  className="p-4 cursor-pointer hover:bg-slate-100 select-none whitespace-nowrap"
                >
                  <div className="flex items-center gap-1">
                    <span>Course</span>
                    {sortField === 'course' && (sortAsc ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('attendance_percent')}
                  className="p-4 cursor-pointer hover:bg-slate-100 select-none whitespace-nowrap text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Attendance</span>
                    {sortField === 'attendance_percent' && (sortAsc ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('daily_study_hours')}
                  className="p-4 cursor-pointer hover:bg-slate-100 select-none whitespace-nowrap text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Study Hours</span>
                    {sortField === 'daily_study_hours' && (sortAsc ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('exam_score')}
                  className="p-4 cursor-pointer hover:bg-slate-100 select-none whitespace-nowrap text-right"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Exam Score</span>
                    {sortField === 'exam_score' && (sortAsc ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('performance_level')}
                  className="p-4 cursor-pointer hover:bg-slate-100 select-none whitespace-nowrap text-center"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Performance</span>
                    {sortField === 'performance_level' && (sortAsc ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                  </div>
                </th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pageStudents.length > 0 ? (
                pageStudents.map((st) => {
                  const isLowScore = st.exam_score < 40;
                  const isLowAtt = st.attendance_percent < 60;
                  return (
                    <tr
                      key={st.student_id}
                      onClick={() => onSelectStudent(st)}
                      className="hover:bg-[#F8F9FE] cursor-pointer transition-colors"
                    >
                      <td className="p-4 font-mono text-slate-500 font-bold text-[11px]">
                        {st.student_id}
                      </td>
                      <td className="p-4">
                        <div>
                          <span className="font-bold text-[#1E1B4B] block">{st.name}</span>
                          <span className="text-[10px] text-slate-400">{st.city} • {st.age}y</span>
                        </div>
                      </td>
                      <td className="p-4 text-slate-700 font-medium">
                        {st.course}
                      </td>
                      <td className="p-4 text-right font-mono font-bold">
                        <span className={isLowAtt ? 'text-rose-600' : 'text-slate-800'}>
                          {st.attendance_percent}%
                        </span>
                      </td>
                      <td className="p-4 text-right font-mono font-semibold text-slate-700">
                        {st.daily_study_hours}h
                      </td>
                      <td className="p-4 text-right font-mono font-extrabold text-[#3531AB]">
                        <span className={isLowScore ? 'text-rose-600' : 'text-[#3531AB]'}>
                          {st.exam_score}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] border font-bold ${getPerformanceBadge(st.performance_level)}`}>
                          {st.performance_level}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => onSelectStudent(st)}
                            className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-[#3531AB] font-bold text-xs transition-colors"
                            title="View Student Profile"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {role === 'admin' && (
                            <>
                              <button
                                onClick={(e) => handleOpenEdit(st, e)}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-600 hover:text-amber-800 transition-colors"
                                title="Edit Student"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={(e) => handleDeletePrompt(st.student_id, e)}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-700 transition-colors"
                                title="Delete Student"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500">
                    No students match the current criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 bg-[#F8F9FE] border-t border-[#EEF0FD] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>
              Showing <b>{totalRecords > 0 ? startIndex + 1 : 0}</b> to{' '}
              <b>{Math.min(startIndex + pageSize, totalRecords)}</b> of <b>{totalRecords}</b> students
            </span>
            <span className="text-slate-300">|</span>
            <div className="flex items-center gap-1">
              <span className="text-[11px] text-slate-500">Per page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-white border border-slate-300 rounded px-2 py-0.5 text-xs text-slate-800"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={pageIndex <= 1}
              className="p-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 font-medium font-mono text-slate-700">
              Page {pageIndex} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={pageIndex >= totalPages}
              className="p-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center animate-fadeIn">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#1E1B4B] mb-1">Delete Student Record?</h3>
            <p className="text-xs text-slate-500 mb-5">
              Are you sure you want to remove student <span className="font-mono font-bold">{deleteConfirmId}</span> from the active database?
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDeleteStudent?.(deleteConfirmId);
                  setDeleteConfirmId(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Management Modal */}
      <StudentManagementModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveStudent}
        studentToEdit={editingStudent}
        coursesList={coursesList}
        citiesList={citiesList}
      />
    </div>
  );
};
