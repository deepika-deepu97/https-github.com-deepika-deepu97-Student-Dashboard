/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './components/LoginPage';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { OverviewPage } from './components/OverviewPage';
import { StudentsPage } from './components/StudentsPage';
import { EdaPage } from './components/EdaPage';
import { CorrelationsPage } from './components/CorrelationsPage';
import { InsightsPage } from './components/InsightsPage';
import { ReportsPage } from './components/ReportsPage';
import { StudentProfileModal } from './components/StudentProfileModal';

import {
  DataQualityReport,
  FilterState,
  PageTab,
  Student,
} from './types';
import {
  exportStudentsToCSV,
  filterStudents,
  parseAndCleanCSV,
} from './utils/dataProcessing';

import primaryCsvRaw from './data/student_performance_dataset.csv?raw';
import cleanCsvRaw from './data/clean_student_dataset.csv?raw';

const initialDatasetParsed = parseAndCleanCSV(primaryCsvRaw);

function MainAppContent() {
  const { user, loading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<PageTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [filtersOpen, setFiltersOpen] = useState<boolean>(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Synchronously initialized with genuine 500 records dataset
  const [allStudents, setAllStudents] = useState<Student[]>(() => initialDatasetParsed.students);
  const [qualityReport, setQualityReport] = useState<DataQualityReport>(() => initialDatasetParsed.qualityReport);
  const [datasetLoading, setDatasetLoading] = useState<boolean>(false);

  // Filters State
  const [filters, setFilters] = useState<FilterState>({
    course: 'All',
    city: 'All',
    performanceLevel: 'All',
    attendanceRange: 'All',
    studyHoursRange: 'All',
    ageRange: 'All',
    searchQuery: '',
  });

  // Load Initial Dataset
  const loadDataset = async (type: 'primary' | 'clean' = 'primary') => {
    setDatasetLoading(true);
    try {
      let csvText = '';
      const target = type === 'clean' ? 'clean_student_dataset.csv' : 'student_performance_dataset.csv';
      try {
        const res = await fetch(`/api/datasets/${target}`);
        if (res.ok) {
          csvText = await res.text();
        } else {
          csvText = type === 'clean' ? cleanCsvRaw : primaryCsvRaw;
        }
      } catch (e) {
        csvText = type === 'clean' ? cleanCsvRaw : primaryCsvRaw;
      }

      const result = parseAndCleanCSV(csvText);
      setAllStudents(result.students);
      setQualityReport(result.qualityReport);
    } catch (err) {
      console.error('Dataset loading error:', err);
    } finally {
      setDatasetLoading(false);
    }
  };

  useEffect(() => {
    loadDataset('primary');
  }, []);

  // Filtered Students (applies global filters + search)
  const filteredStudents = useMemo(() => {
    let list = filterStudents(allStudents, filters);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.student_id.toLowerCase().includes(q) ||
          s.course.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q)
      );
    }
    return list;
  }, [allStudents, filters, searchQuery]);

  // Dynamic filter dropdown options
  const availableCourses = useMemo(() => {
    return Array.from(new Set(allStudents.map((s) => s.course))).sort();
  }, [allStudents]);

  const availableCities = useMemo(() => {
    return Array.from(new Set(allStudents.map((s) => s.city))).sort();
  }, [allStudents]);

  const availablePerformanceLevels = ['Excellent', 'Good', 'Average', 'Poor'];

  const activeFilterCount = useMemo(() => {
    return [
      filters.course !== 'All',
      filters.city !== 'All',
      filters.performanceLevel !== 'All',
      filters.attendanceRange !== 'All',
      filters.studyHoursRange !== 'All',
      filters.ageRange !== 'All',
      Boolean(filters.searchQuery.trim()),
      Boolean(searchQuery.trim()),
    ].filter(Boolean).length;
  }, [filters, searchQuery]);

  const handleResetFilters = () => {
    setFilters({
      course: 'All',
      city: 'All',
      performanceLevel: 'All',
      attendanceRange: 'All',
      studyHoursRange: 'All',
      ageRange: 'All',
      searchQuery: '',
    });
    setSearchQuery('');
  };

  const handleExportFilteredCSV = () => {
    exportStudentsToCSV(filteredStudents, 'student_performance_export.csv');
  };

  // Student CRUD Operations
  const handleAddStudent = (newStudent: Student) => {
    setAllStudents((prev) => [newStudent, ...prev]);
  };

  const handleUpdateStudent = (updatedStudent: Student) => {
    setAllStudents((prev) =>
      prev.map((s) => (s.student_id === updatedStudent.student_id ? updatedStudent : s))
    );
  };

  const handleDeleteStudent = (studentId: string) => {
    setAllStudents((prev) => prev.filter((s) => s.student_id !== studentId));
  };

  if (!user && !authLoading) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-[#F8F9FE] text-[#1E1B4B] flex font-sans antialiased">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        studentCount={allStudents.length}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Header Bar */}
        <Header
          activeTab={activeTab}
          onOpenSidebar={() => setSidebarOpen(true)}
          onToggleFilters={() => setFiltersOpen(!filtersOpen)}
          filtersOpen={filtersOpen}
          activeFilterCount={activeFilterCount}
          onExportFilteredCSV={handleExportFilteredCSV}
          totalFilteredCount={filteredStudents.length}
          totalCount={allStudents.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Collapsible Filter Bar */}
        <FilterBar
          filters={filters}
          onUpdateFilters={setFilters}
          onResetFilters={handleResetFilters}
          availableCourses={availableCourses}
          availableCities={availableCities}
          availablePerformanceLevels={availablePerformanceLevels}
          totalFiltered={filteredStudents.length}
          totalStudents={allStudents.length}
          isOpen={filtersOpen}
          onClose={() => setFiltersOpen(false)}
        />

        {/* Main Body */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto space-y-6">
          {/* Loading state */}
          {datasetLoading ? (
            <div className="h-64 flex items-center justify-center bg-white rounded-3xl border border-[#EEF0FD]">
              <div className="text-center space-y-2">
                <div className="w-8 h-8 border-3 border-[#3531AB] border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs font-semibold text-slate-600">
                  Processing &amp; Analyzing Student Dataset...
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* ================= 1. OVERVIEW / DASHBOARD TAB ================= */}
              {activeTab === 'overview' && (
                <OverviewPage
                  students={filteredStudents}
                  allStudents={allStudents}
                  onSelectStudent={(st) => setSelectedStudent(st)}
                  onNavigateToTab={(tab) => setActiveTab(tab)}
                />
              )}

              {/* ================= 2. STUDENTS TAB ================= */}
              {activeTab === 'students' && (
                <StudentsPage
                  students={filteredStudents}
                  onSelectStudent={(st) => setSelectedStudent(st)}
                  onExportCSV={handleExportFilteredCSV}
                  onAddStudent={handleAddStudent}
                  onUpdateStudent={handleUpdateStudent}
                  onDeleteStudent={handleDeleteStudent}
                />
              )}

              {/* ================= 3. EDA & ANALYTICS TAB ================= */}
              {activeTab === 'eda' && (
                <EdaPage students={filteredStudents} />
              )}

              {/* ================= 4. CORRELATIONS TAB ================= */}
              {activeTab === 'correlations' && (
                <CorrelationsPage
                  students={filteredStudents}
                  onSelectStudent={(st) => setSelectedStudent(st)}
                />
              )}

              {/* ================= 5. INSIGHTS TAB ================= */}
              {activeTab === 'insights' && (
                <InsightsPage students={filteredStudents} />
              )}

              {/* ================= 6. REPORTS TAB ================= */}
              {activeTab === 'reports' && (
                <ReportsPage
                  students={filteredStudents}
                  allStudents={allStudents}
                />
              )}
            </>
          )}
        </main>

        {/* Global Student Profile Modal */}
        <StudentProfileModal
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
          allStudents={filteredStudents.length > 0 ? filteredStudents : allStudents}
          onSelectStudent={(st) => setSelectedStudent(st)}
        />
      </div>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}

export default App;
