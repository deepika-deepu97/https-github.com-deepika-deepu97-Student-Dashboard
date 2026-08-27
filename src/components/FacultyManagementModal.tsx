/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save, Building, Mail, Phone, BookOpen } from 'lucide-react';
import { FacultyMember } from '../types';

interface FacultyManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (faculty: FacultyMember) => void;
  facultyToEdit?: FacultyMember | null;
  availableCourses: string[];
}

export const FacultyManagementModal: React.FC<FacultyManagementModalProps> = ({
  isOpen,
  onClose,
  onSave,
  facultyToEdit,
  availableCourses,
}) => {
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [department, setDepartment] = useState<string>('Computer Science & AI');
  const [title, setTitle] = useState<string>('Assistant Professor');
  const [phone, setPhone] = useState<string>('');
  const [office, setOffice] = useState<string>('');
  const [status, setStatus] = useState<'active' | 'on_leave'>('active');
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);

  useEffect(() => {
    if (facultyToEdit) {
      setName(facultyToEdit.name);
      setEmail(facultyToEdit.email);
      setDepartment(facultyToEdit.department);
      setTitle(facultyToEdit.title);
      setPhone(facultyToEdit.phone || '');
      setOffice(facultyToEdit.office || '');
      setStatus(facultyToEdit.status);
      setSelectedCourses(facultyToEdit.assignedCourses || []);
    } else {
      setName('');
      setEmail('');
      setDepartment('Computer Science & AI');
      setTitle('Assistant Professor');
      setPhone('');
      setOffice('');
      setStatus('active');
      setSelectedCourses(availableCourses.slice(0, 1));
    }
  }, [facultyToEdit, availableCourses, isOpen]);

  if (!isOpen) return null;

  const toggleCourse = (courseName: string) => {
    if (selectedCourses.includes(courseName)) {
      setSelectedCourses(selectedCourses.filter((c) => c !== courseName));
    } else {
      setSelectedCourses([...selectedCourses, courseName]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    const record: FacultyMember = {
      id: facultyToEdit?.id || `FAC-${Math.floor(100 + Math.random() * 900)}`,
      name: name.trim(),
      email: email.trim(),
      department,
      title,
      phone: phone.trim() || undefined,
      office: office.trim() || undefined,
      status,
      assignedCourses: selectedCourses,
      assignedStudentCount: facultyToEdit?.assignedStudentCount || Math.floor(25 + Math.random() * 30),
      avatar: facultyToEdit?.avatar || `https://images.unsplash.com/photo-${1573496359142 + Math.floor(Math.random() * 50)}?w=150&auto=format&fit=crop&q=80`,
    };

    onSave(record);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-fadeIn">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-[#3531AB] flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1E1B4B]">
                {facultyToEdit ? 'Edit Faculty Member' : 'Add Faculty Member'}
              </h3>
              <p className="text-xs text-slate-500">Configure academic faculty profile and course assignments</p>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Dr. Eleanor Vance"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Academic Email *</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB] bg-white"
              >
                <option value="Computer Science & AI">Computer Science &amp; AI</option>
                <option value="Data Science & Analytics">Data Science &amp; Analytics</option>
                <option value="Electrical Engineering">Electrical Engineering</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="School of Computing">School of Computing</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Academic Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Associate Professor"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Office Location</label>
              <input
                type="text"
                value={office}
                onChange={(e) => setOffice(e.target.value)}
                placeholder="e.g. Turing Hall, Rm 402"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB] bg-white"
              >
                <option value="active">Active Teaching</option>
                <option value="on_leave">On Sabbatical / Leave</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
              <span>Assigned Courses</span>
              <span className="text-[11px] text-slate-400">{selectedCourses.length} selected</span>
            </label>
            <div className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-200 max-h-32 overflow-y-auto">
              {availableCourses.map((crs) => {
                const isSelected = selectedCourses.includes(crs);
                return (
                  <button
                    key={crs}
                    type="button"
                    onClick={() => toggleCourse(crs)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                      isSelected
                        ? 'bg-[#3531AB] text-white border-[#3531AB]'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {crs}
                  </button>
                );
              })}
            </div>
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
              <span>{facultyToEdit ? 'Save Changes' : 'Create Faculty'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
