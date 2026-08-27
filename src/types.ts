/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Student {
  student_id: string;
  name: string;
  age: number;
  city: string;
  course: string;
  daily_study_hours: number;
  attendance_percent: number;
  exam_score: number;
  enrollment_date: string;
  performance_level: 'Excellent' | 'Good' | 'Average' | 'Poor' | string;
  study_efficiency: number;
}

export interface RawStudentRecord {
  student_id?: any;
  name?: any;
  age?: any;
  city?: any;
  course?: any;
  daily_study_hours?: any;
  attendance_percent?: any;
  exam_score?: any;
  enrollment_date?: any;
  performance_level?: any;
  study_efficiency?: any;
  [key: string]: any;
}

export interface DataQualityReport {
  totalRawRows: number;
  validRows: number;
  duplicateCount: number;
  missingValuesCount: number;
  invalidValuesCount: number;
  completenessPercentage: number;
  cleaningActions: string[];
  fieldStats: {
    field: string;
    missing: number;
    invalidType: number;
    outOfRange: number;
  }[];
}

export interface MetricSummary {
  metric: string;
  displayName: string;
  count: number;
  mean: number;
  median: number;
  stdDev: number;
  min: number;
  max: number;
  q1: number;
  q3: number;
  iqr: number;
}

export interface CorrelationCell {
  var1: string;
  var2: string;
  r: number;
  rSquared: number;
  strength: 'Strong Positive' | 'Moderate Positive' | 'Weak Positive' | 'No/Negligible' | 'Weak Negative' | 'Moderate Negative' | 'Strong Negative';
  slope: number;
  intercept: number;
}

export interface CourseAnalytics {
  course: string;
  studentCount: number;
  avgAttendance: number;
  avgStudyHours: number;
  avgExamScore: number;
  medianScore: number;
  passPercentage: number;
  passedCount: number;
  failedCount: number;
  excellentCount: number;
  goodCount: number;
  averageCount: number;
  poorCount: number;
}

export interface CityAnalytics {
  city: string;
  studentCount: number;
  avgAttendance: number;
  avgStudyHours: number;
  avgExamScore: number;
  passPercentage: number;
}

export interface FilterState {
  course: string;
  city: string;
  performanceLevel: string;
  attendanceRange: string;
  studyHoursRange: string;
  ageRange: string;
  searchQuery: string;
}

export type NumericField =
  | 'daily_study_hours'
  | 'attendance_percent'
  | 'exam_score'
  | 'study_efficiency'
  | 'age';

export interface DataInsight {

  id: string;
  category: 'correlation' | 'attendance' | 'study_hours' | 'course' | 'performance' | 'at_risk';
  title: string;
  description: string;
  metricValue?: string | number;
  importance: 'high' | 'medium' | 'info';
  statisticalBasis: string;
}

export interface GeminiInsightResponse {
  summary: string;
  keyFindings: string[];
  academicRecommendations: string[];
  limitationsNote: string;
}

export type UserRole = 'admin' | 'faculty' | 'student';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  photoURL?: string;
  studentId?: string;
  facultyId?: string;
  assignedCourses?: string[];
  department?: string;
  title?: string;
  createdAt?: string;
}

export interface FacultyMember {
  id: string;
  name: string;
  email: string;
  department: string;
  title: string;
  assignedCourses: string[];
  assignedStudentCount: number;
  phone?: string;
  office?: string;
  status: 'active' | 'on_leave';
  avatar?: string;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  department: string;
  credits: number;
  instructorName: string;
  instructorId?: string;
  enrolledCount: number;
  avgScore: number;
  avgAttendance: number;
  description?: string;
}

export type PageTab =
  | 'overview'
  | 'students'
  | 'faculty'
  | 'courses'
  | 'analytics'
  | 'eda'
  | 'correlations'
  | 'insights'
  | 'data-quality'
  | 'reports'
  | 'dataset'
  | 'settings'
  | 'methodology'
  | 'my-students'
  | 'my-performance'
  | 'my-profile'
  | 'my-analytics'
  | 'my-insights';

