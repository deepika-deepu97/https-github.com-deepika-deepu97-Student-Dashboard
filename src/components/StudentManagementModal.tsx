/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, UserCheck, Save } from 'lucide-react';
import { Student } from '../types';

interface StudentManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (student: Student) => void;
  studentToEdit?: Student | null;
  coursesList: string[];
  citiesList: string[];
}

export const StudentManagementModal: React.FC<StudentManagementModalProps> = ({
  isOpen,
  onClose,
  onSave,
  studentToEdit,
  coursesList,
  citiesList,
}) => {
  const [name, setName] = useState<string>('');
  const [studentId, setStudentId] = useState<string>('');
  const [age, setAge] = useState<number>(20);
  const [city, setCity] = useState<string>('New York');
  const [course, setCourse] = useState<string>('Computer Science');
  const [attendance, setAttendance] = useState<number>(85);
  const [studyHours, setStudyHours] = useState<number>(5.0);
  const [examScore, setExamScore] = useState<number>(82);

  useEffect(() => {
    if (studentToEdit) {
      setName(studentToEdit.name);
      setStudentId(studentToEdit.student_id);
      setAge(studentToEdit.age);
      setCity(studentToEdit.city);
      setCourse(studentToEdit.course);
      setAttendance(studentToEdit.attendance_percent);
      setStudyHours(studentToEdit.daily_study_hours);
      setExamScore(studentToEdit.exam_score);
    } else {
      setName('');
      setStudentId(`STU-${Math.floor(1000 + Math.random() * 9000)}`);
      setAge(21);
      setCity(citiesList[0] || 'New York');
      setCourse(coursesList[0] || 'Computer Science');
      setAttendance(85);
      setStudyHours(4.5);
      setExamScore(80);
    }
  }, [studentToEdit, coursesList, citiesList, isOpen]);

  if (!isOpen) return null;

  const calculatePerformance = (score: number): 'Excellent' | 'Good' | 'Average' | 'Poor' => {
    if (score >= 85) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Average';
    return 'Poor';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const numScore = Number(examScore);
    const numHours = Number(studyHours);
    const numAtt = Number(attendance);

    const record: Student = {
      student_id: studentId.trim() || `STU-${Math.floor(1000 + Math.random() * 9000)}`,
      name: name.trim(),
      age: Number(age) || 20,
      city,
      course,
      attendance_percent: numAtt,
      daily_study_hours: numHours,
      exam_score: numScore,
      enrollment_date: studentToEdit?.enrollment_date || new Date().toISOString().split('T')[0],
      performance_level: calculatePerformance(numScore),
      study_efficiency: Number((numScore / (numHours || 1)).toFixed(2)),
    };

    onSave(record);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-fadeIn">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1E1B4B]">
                {studentToEdit ? 'Edit Student Record' : 'Enroll New Student'}
              </h3>
              <p className="text-xs text-slate-500">Academic performance and enrollment parameters</p>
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
              <label className="block text-xs font-bold text-slate-700 mb-1">Student Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alex Morgan"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Student ID</label>
              <input
                type="text"
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="STU-1001"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB] font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Age</label>
              <input
                type="number"
                min="16"
                max="50"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB] bg-white"
              >
                {citiesList.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Course</label>
              <select
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB] bg-white"
              >
                {coursesList.map((crs) => (
                  <option key={crs} value={crs}>
                    {crs}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Attendance (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={attendance}
                onChange={(e) => setAttendance(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Study Hours / Day</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="16"
                value={studyHours}
                onChange={(e) => setStudyHours(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Exam Score (0-100)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={examScore}
                onChange={(e) => setExamScore(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#3531AB]"
              />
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
              <span>{studentToEdit ? 'Update Student' : 'Enroll Student'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
