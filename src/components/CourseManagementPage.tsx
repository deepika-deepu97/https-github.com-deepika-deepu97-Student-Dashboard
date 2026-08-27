/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Search,
  Edit2,
  Trash2,
  Users,
  Award,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
} from 'lucide-react';
import { Course, FacultyMember } from '../types';
import { CourseManagementModal } from './CourseManagementModal';

interface CourseManagementPageProps {
  coursesList: Course[];
  facultyList: FacultyMember[];
  onAddCourse: (course: Course) => void;
  onUpdateCourse: (course: Course) => void;
  onDeleteCourse: (courseId: string) => void;
}

export const CourseManagementPage: React.FC<CourseManagementPageProps> = ({
  coursesList,
  facultyList,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const departments = Array.from(new Set(coursesList.map((c) => c.department)));
  const facultyNames = facultyList.map((f) => f.name);

  const filteredCourses = coursesList.filter((c) => {
    const matchesDept = selectedDept === 'all' || c.department === selectedDept;
    const matchesSearch =
      !searchQuery.trim() ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.instructorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.department.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesDept && matchesSearch;
  });

  const handleOpenAdd = () => {
    setEditingCourse(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (crs: Course) => {
    setEditingCourse(crs);
    setModalOpen(true);
  };

  const handleSave = (record: Course) => {
    if (editingCourse) {
      onUpdateCourse(record);
    } else {
      onAddCourse(record);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#EEF0FD] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold mb-2">
            <BookOpen className="w-3.5 h-3.5 text-amber-600" />
            <span>Academic Curriculum Administration</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E1B4B]">Course Catalog &amp; Enrollment Analytics</h2>
          <p className="text-xs text-slate-500 max-w-xl mt-1">
            Manage course codes, credit distribution, faculty assignments, and historical enrollment performance.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-3 rounded-2xl bg-[#3531AB] hover:bg-[#2B2793] text-white font-bold text-xs shadow-md shadow-indigo-900/10 flex items-center gap-2 transition-all cursor-pointer active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Course</span>
        </button>
      </div>

      {/* Filter & Search */}
      <div className="bg-white rounded-2xl p-4 border border-[#EEF0FD] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by course code, title, instructor or department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-semibold">Department:</span>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
          >
            <option value="all">All Departments ({coursesList.length})</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Course Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCourses.map((crs) => (
          <div
            key={crs.id}
            className="bg-white rounded-3xl p-6 border border-[#EEF0FD] shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-xl bg-indigo-50 text-[#3531AB] font-mono font-bold text-xs border border-indigo-100">
                    {crs.code}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    {crs.credits} Credits
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(crs)}
                    className="w-7 h-7 rounded-lg bg-slate-50 hover:bg-indigo-50 text-slate-500 hover:text-[#3531AB] flex items-center justify-center transition-colors cursor-pointer"
                    title="Edit Course"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirmId(crs.id)}
                    className="w-7 h-7 rounded-lg bg-slate-50 hover:bg-red-50 text-slate-500 hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                    title="Delete Course"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h3 className="text-base font-bold text-[#1E1B4B] mb-1">{crs.name}</h3>
              <p className="text-xs text-slate-500 mb-3">{crs.department}</p>

              {crs.description && (
                <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
                  {crs.description}
                </p>
              )}

              {/* Course KPIs */}
              <div className="grid grid-cols-3 gap-2 p-3 bg-[#F8F9FE] rounded-2xl border border-slate-100 text-center mb-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Enrolled</span>
                  <span className="text-sm font-extrabold text-[#1E1B4B]">{crs.enrolledCount}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Avg Score</span>
                  <span className="text-sm font-extrabold text-[#3531AB]">{crs.avgScore}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Attendance</span>
                  <span className="text-sm font-extrabold text-teal-600">{crs.avgAttendance}%</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 flex items-center gap-1.5 truncate">
                <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-semibold text-slate-800 truncate">{crs.instructorName}</span>
              </span>
            </div>
          </div>
        ))}
      </div>

      {filteredCourses.length === 0 && (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
          <p className="text-slate-500 text-sm font-semibold">No courses found matching your search.</p>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center animate-fadeIn">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#1E1B4B] mb-1">Delete Course?</h3>
            <p className="text-xs text-slate-500 mb-5">
              Are you sure you want to remove this course catalog record?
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
                  onDeleteCourse(deleteConfirmId);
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

      {/* Modal */}
      <CourseManagementModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        courseToEdit={editingCourse}
        facultyNames={facultyNames}
      />
    </div>
  );
};
