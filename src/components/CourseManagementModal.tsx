/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, BookOpen, Save } from 'lucide-react';
import { Course } from '../types';

interface CourseManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (course: Course) => void;
  courseToEdit?: Course | null;
  facultyNames: string[];
}

export const CourseManagementModal: React.FC<CourseManagementModalProps> = ({
  isOpen,
  onClose,
  onSave,
  courseToEdit,
  facultyNames,
}) => {
  const [code, setCode] = useState<string>('CS101');
  const [name, setName] = useState<string>('');
  const [department, setDepartment] = useState<string>('School of Computing');
  const [credits, setCredits] = useState<number>(4);
  const [instructorName, setInstructorName] = useState<string>('');
  const [description, setDescription] = useState<string>('');

  useEffect(() => {
    if (courseToEdit) {
      setCode(courseToEdit.code);
      setName(courseToEdit.name);
      setDepartment(courseToEdit.department);
      setCredits(courseToEdit.credits);
      setInstructorName(courseToEdit.instructorName);
      setDescription(courseToEdit.description || '');
    } else {
      setCode('CS202');
      setName('');
      setDepartment('School of Computing');
      setCredits(4);
      setInstructorName(facultyNames[0] || 'Dr. Eleanor Vance');
      setDescription('');
    }
  }, [courseToEdit, facultyNames, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;

    const record: Course = {
      id: courseToEdit?.id || `CRS-${code.toUpperCase()}`,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      department,
      credits: Number(credits) || 3,
      instructorName,
      enrolledCount: courseToEdit?.enrolledCount || Math.floor(30 + Math.random() * 20),
      avgScore: courseToEdit?.avgScore || 78.5,
      avgAttendance: courseToEdit?.avgAttendance || 83.2,
      description: description.trim() || undefined,
    };

    onSave(record);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-fadeIn">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1E1B4B]">
                {courseToEdit ? 'Edit Course' : 'Create New Course'}
              </h3>
              <p className="text-xs text-slate-500">Configure academic curriculum, credits and instructor assignments</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Course Code *</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. CS101"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB] font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Course Title *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Data Structures & Algorithms"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Academic Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB] bg-white"
              >
                <option value="School of Computing">School of Computing</option>
                <option value="School of Engineering">School of Engineering</option>
                <option value="Department of Mathematics">Department of Mathematics</option>
                <option value="Data Science Institute">Data Science Institute</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Credit Units</label>
              <input
                type="number"
                min="1"
                max="6"
                value={credits}
                onChange={(e) => setCredits(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Lead Instructor</label>
            <select
              value={instructorName}
              onChange={(e) => setInstructorName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB] bg-white"
            >
              {facultyNames.map((fn) => (
                <option key={fn} value={fn}>
                  {fn}
                </option>
              ))}
              <option value="Faculty TBA">Faculty TBA</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Course Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief course objectives, prerequisites, and learning syllabus..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#3531AB] text-white text-xs font-bold hover:bg-[#2B2793] transition-all flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              <span>{courseToEdit ? 'Save Changes' : 'Create Course'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
