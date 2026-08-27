/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Edit2,
  Trash2,
  BookOpen,
  Mail,
  Phone,
  Building,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { FacultyMember } from '../types';
import { FacultyManagementModal } from './FacultyManagementModal';

interface FacultyManagementPageProps {
  facultyList: FacultyMember[];
  onAddFaculty: (faculty: FacultyMember) => void;
  onUpdateFaculty: (faculty: FacultyMember) => void;
  onDeleteFaculty: (facultyId: string) => void;
  availableCourses: string[];
}

export const FacultyManagementPage: React.FC<FacultyManagementPageProps> = ({
  facultyList,
  onAddFaculty,
  onUpdateFaculty,
  onDeleteFaculty,
  availableCourses,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingFaculty, setEditingFaculty] = useState<FacultyMember | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const departments = Array.from(new Set(facultyList.map((f) => f.department)));

  const filteredFaculty = facultyList.filter((f) => {
    const matchesDept = selectedDept === 'all' || f.department === selectedDept;
    const matchesSearch =
      !searchQuery.trim() ||
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.assignedCourses.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesDept && matchesSearch;
  });

  const handleOpenAdd = () => {
    setEditingFaculty(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (f: FacultyMember) => {
    setEditingFaculty(f);
    setModalOpen(true);
  };

  const handleSave = (record: FacultyMember) => {
    if (editingFaculty) {
      onUpdateFaculty(record);
    } else {
      onAddFaculty(record);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#EEF0FD] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-[#3531AB] text-xs font-bold mb-2">
            <Users className="w-3.5 h-3.5" />
            <span>Academic Faculty Administration</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E1B4B]">Faculty Directory &amp; Course Assignments</h2>
          <p className="text-xs text-slate-500 max-w-xl mt-1">
            Manage professorial appointments, teaching assignments, departmental oversight, and student supervisory rosters.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-5 py-3 rounded-2xl bg-[#3531AB] hover:bg-[#2B2793] text-white font-bold text-xs shadow-md shadow-indigo-900/10 flex items-center gap-2 transition-all cursor-pointer active:scale-95 shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Faculty Member</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-[#EEF0FD] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by faculty name, email, department or course..."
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
            <option value="all">All Departments ({facultyList.length})</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Faculty Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-5">
        {filteredFaculty.map((f) => (
          <div
            key={f.id}
            className="bg-white rounded-3xl p-6 border border-[#EEF0FD] shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-13 h-13 rounded-2xl bg-indigo-50 border border-indigo-100 overflow-hidden shrink-0 shadow-xs">
                    <img
                      src={f.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'}
                      alt={f.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-[#1E1B4B]">{f.name}</h3>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          f.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {f.status === 'active' ? 'Active' : 'On Leave'}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#3531AB]">{f.title}</p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <Building className="w-3 h-3 text-slate-400" />
                      {f.department}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(f)}
                    className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-indigo-50 text-slate-500 hover:text-[#3531AB] flex items-center justify-center transition-colors cursor-pointer"
                    title="Edit Faculty"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirmId(f.id)}
                    className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-red-50 text-slate-500 hover:text-red-600 flex items-center justify-center transition-colors cursor-pointer"
                    title="Delete Faculty"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Contact details */}
              <div className="bg-[#F8F9FE] rounded-2xl p-3 mb-4 space-y-1.5 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" />
                    Email
                  </span>
                  <span className="font-semibold text-slate-800">{f.email}</span>
                </div>
                {f.office && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5" />
                      Office
                    </span>
                    <span className="font-semibold text-slate-800">{f.office}</span>
                  </div>
                )}
                {f.phone && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" />
                      Phone
                    </span>
                    <span className="font-semibold text-slate-800">{f.phone}</span>
                  </div>
                )}
              </div>

              {/* Assigned courses */}
              <div>
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                  Assigned Teaching Courses:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {f.assignedCourses.map((crs) => (
                    <span
                      key={crs}
                      className="px-2.5 py-1 rounded-xl bg-indigo-50 text-[#3531AB] font-bold text-xs border border-indigo-100 flex items-center gap-1"
                    >
                      <BookOpen className="w-3 h-3" />
                      {crs}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Supervising ~{f.assignedStudentCount} students</span>
              <span className="font-mono text-[11px] text-slate-400">{f.id}</span>
            </div>
          </div>
        ))}
      </div>

      {filteredFaculty.length === 0 && (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
          <p className="text-slate-500 text-sm font-semibold">No faculty members found matching your search.</p>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center animate-fadeIn">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#1E1B4B] mb-1">Delete Faculty Member?</h3>
            <p className="text-xs text-slate-500 mb-5">
              Are you sure you want to remove this faculty record? Any course instructor links will be marked TBA.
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
                  onDeleteFaculty(deleteConfirmId);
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
      <FacultyManagementModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        facultyToEdit={editingFaculty}
        availableCourses={availableCourses}
      />
    </div>
  );
};
