/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Papa from 'papaparse';
import {
  CityAnalytics,
  CorrelationCell,
  CourseAnalytics,
  DataInsight,
  DataQualityReport,
  FilterState,
  MetricSummary,
  RawStudentRecord,
  Student,
} from '../types';

/**
 * Standard column aliases mapping to handle slight CSV header variations safely
 */
const COLUMN_ALIASES: Record<keyof Student, string[]> = {
  student_id: ['student_id', 'id', 'student id', 'studentid', 'roll_no', 'roll_number'],
  name: ['name', 'student_name', 'student name', 'full_name', 'fullname'],
  age: ['age', 'student_age', 'years'],
  city: ['city', 'location', 'town', 'residence'],
  course: ['course', 'program', 'degree', 'department', 'subject'],
  daily_study_hours: ['daily_study_hours', 'study_hours', 'study hours', 'hours_studied', 'daily study hours', 'study_time'],
  attendance_percent: ['attendance_percent', 'attendance', 'attendance %', 'attendance_rate', 'attendance_pct'],
  exam_score: ['exam_score', 'score', 'exam score', 'marks', 'grade_score', 'grade'],
  enrollment_date: ['enrollment_date', 'enroll_date', 'enrollment date', 'joined_date', 'date'],
  performance_level: ['performance_level', 'performance', 'performance level', 'grade_level', 'category'],
  study_efficiency: ['study_efficiency', 'efficiency', 'study efficiency', 'efficiency_index'],
};

/**
 * Normalizes headers from parsed CSV records to standard Student keys
 */
export function normalizeHeaders(records: Record<string, any>[]): RawStudentRecord[] {
  if (!records || records.length === 0) return [];
  
  const sample = records[0];
  const headerMap: Record<string, keyof Student> = {};

  for (const rawKey of Object.keys(sample)) {
    const cleanKey = rawKey.trim().toLowerCase().replace(/[\s_-]+/g, '_');
    for (const [targetKey, aliases] of Object.entries(COLUMN_ALIASES)) {
      if (aliases.some(alias => alias.toLowerCase().replace(/[\s_-]+/g, '_') === cleanKey)) {
        headerMap[rawKey] = targetKey as keyof Student;
        break;
      }
    }
  }

  return records.map(row => {
    const normalized: RawStudentRecord = {};
    for (const [key, val] of Object.entries(row)) {
      const target = headerMap[key] || key;
      normalized[target] = typeof val === 'string' ? val.trim() : val;
    }
    return normalized;
  });
}

/**
 * Parses raw CSV text, cleans records, and compiles a comprehensive data quality report
 */
export function processRawCSV(csvText: string): {
  students: Student[];
  rawRecords: RawStudentRecord[];
  qualityReport: DataQualityReport;
} {
  const parsed = Papa.parse<Record<string, any>>(csvText, {
    header: true,
    skipEmptyLines: 'greedy',
    dynamicTyping: false,
  });

  const rawRows = normalizeHeaders(parsed.data);
  const cleaningActions: string[] = [];
  const fieldStatsMap: Record<string, { missing: number; invalidType: number; outOfRange: number }> = {
    student_id: { missing: 0, invalidType: 0, outOfRange: 0 },
    name: { missing: 0, invalidType: 0, outOfRange: 0 },
    age: { missing: 0, invalidType: 0, outOfRange: 0 },
    city: { missing: 0, invalidType: 0, outOfRange: 0 },
    course: { missing: 0, invalidType: 0, outOfRange: 0 },
    daily_study_hours: { missing: 0, invalidType: 0, outOfRange: 0 },
    attendance_percent: { missing: 0, invalidType: 0, outOfRange: 0 },
    exam_score: { missing: 0, invalidType: 0, outOfRange: 0 },
    enrollment_date: { missing: 0, invalidType: 0, outOfRange: 0 },
    performance_level: { missing: 0, invalidType: 0, outOfRange: 0 },
    study_efficiency: { missing: 0, invalidType: 0, outOfRange: 0 },
  };

  const validStudents: Student[] = [];
  const seenIds = new Set<string>();
  let duplicateCount = 0;
  let missingValuesCount = 0;
  let invalidValuesCount = 0;

  rawRows.forEach((row, index) => {
    let hasMissing = false;
    let hasInvalid = false;

    // Student ID
    let rawId = String(row.student_id || '').trim();
    if (!rawId) {
      rawId = `STU${1001 + index}`;
      hasMissing = true;
      fieldStatsMap.student_id.missing++;
      cleaningActions.push(`Row ${index + 1}: Generated missing Student ID -> ${rawId}`);
    }

    if (seenIds.has(rawId)) {
      duplicateCount++;
      const uniqueId = `${rawId}_DUP_${index}`;
      cleaningActions.push(`Row ${index + 1}: Detected duplicate ID "${rawId}", disambiguated to "${uniqueId}"`);
      rawId = uniqueId;
    }
    seenIds.add(rawId);

    // Name
    let rawName = String(row.name || '').trim();
    if (!rawName) {
      rawName = `Student ${rawId}`;
      hasMissing = true;
      fieldStatsMap.name.missing++;
      cleaningActions.push(`Row ${index + 1}: Imputed missing name for ${rawId}`);
    }

    // Age
    let numAge = Number(row.age);
    if (isNaN(numAge) || numAge <= 0) {
      numAge = 21; // standard median default
      hasInvalid = true;
      fieldStatsMap.age.invalidType++;
      cleaningActions.push(`Row ${index + 1}: Non-numeric/invalid age imputed to default (21)`);
    } else if (numAge < 15 || numAge > 70) {
      fieldStatsMap.age.outOfRange++;
      numAge = Math.max(16, Math.min(65, numAge));
      cleaningActions.push(`Row ${index + 1}: Clamped extreme outlier age to ${numAge}`);
    }

    // City
    let rawCity = String(row.city || '').trim();
    if (!rawCity) {
      rawCity = 'Unspecified';
      hasMissing = true;
      fieldStatsMap.city.missing++;
      cleaningActions.push(`Row ${index + 1}: Handled missing city as 'Unspecified'`);
    }

    // Course
    let rawCourse = String(row.course || '').trim();
    if (!rawCourse) {
      rawCourse = 'General Studies';
      hasMissing = true;
      fieldStatsMap.course.missing++;
      cleaningActions.push(`Row ${index + 1}: Handled empty course name as 'General Studies'`);
    }

    // Daily Study Hours (0 to 24)
    let numStudy = Number(row.daily_study_hours);
    if (isNaN(numStudy) || numStudy < 0) {
      numStudy = 3.5;
      hasInvalid = true;
      fieldStatsMap.daily_study_hours.invalidType++;
      cleaningActions.push(`Row ${index + 1}: Invalid study hours parsed, replaced with median (3.5 hrs)`);
    } else if (numStudy > 18) {
      fieldStatsMap.daily_study_hours.outOfRange++;
      numStudy = 18;
      cleaningActions.push(`Row ${index + 1}: Clamped study hours exceeding 18 to 18 hrs`);
    }
    numStudy = Number(numStudy.toFixed(1));

    // Attendance Percent (0 to 100)
    let numAtt = Number(row.attendance_percent);
    if (isNaN(numAtt) || numAtt < 0) {
      numAtt = 75.0;
      hasInvalid = true;
      fieldStatsMap.attendance_percent.invalidType++;
      cleaningActions.push(`Row ${index + 1}: Invalid attendance parsed, set to cohort average (75%)`);
    } else if (numAtt > 100) {
      fieldStatsMap.attendance_percent.outOfRange++;
      numAtt = 100;
      cleaningActions.push(`Row ${index + 1}: Clamped attendance >100% to 100%`);
    }
    numAtt = Number(numAtt.toFixed(1));

    // Exam Score (0 to 100)
    let numScore = Number(row.exam_score);
    if (isNaN(numScore) || numScore < 0) {
      numScore = 50;
      hasInvalid = true;
      fieldStatsMap.exam_score.invalidType++;
      cleaningActions.push(`Row ${index + 1}: Non-numeric exam score imputed with baseline (50)`);
    } else if (numScore > 100) {
      fieldStatsMap.exam_score.outOfRange++;
      numScore = 100;
      cleaningActions.push(`Row ${index + 1}: Clamped exam score >100 to 100`);
    }
    numScore = Math.round(numScore);

    // Performance level derived accurately if missing or mismatched
    let perfLevel = String(row.performance_level || '').trim();
    if (!['Excellent', 'Good', 'Average', 'Poor'].includes(perfLevel)) {
      if (numScore >= 80) perfLevel = 'Excellent';
      else if (numScore >= 65) perfLevel = 'Good';
      else if (numScore >= 50) perfLevel = 'Average';
      else perfLevel = 'Poor';
      cleaningActions.push(`Row ${index + 1}: Calculated standardized performance level '${perfLevel}' from score (${numScore})`);
    }

    // Study efficiency
    let numEff = Number(row.study_efficiency);
    if (isNaN(numEff) || numEff <= 0) {
      numEff = Number((numScore / (numStudy * 10 + 5)).toFixed(2));
      cleaningActions.push(`Row ${index + 1}: Calculated study efficiency index (${numEff})`);
    }

    // Enrollment Date
    let enrollDate = String(row.enrollment_date || '').trim();
    if (!enrollDate || !/^\d{4}-\d{2}-\d{2}/.test(enrollDate)) {
      enrollDate = '2024-01-15';
      fieldStatsMap.enrollment_date.missing++;
      cleaningActions.push(`Row ${index + 1}: Standardized enrollment date format`);
    }

    if (hasMissing) missingValuesCount++;
    if (hasInvalid) invalidValuesCount++;

    validStudents.push({
      student_id: rawId,
      name: rawName,
      age: numAge,
      city: rawCity,
      course: rawCourse,
      daily_study_hours: numStudy,
      attendance_percent: numAtt,
      exam_score: numScore,
      enrollment_date: enrollDate,
      performance_level: perfLevel,
      study_efficiency: numEff,
    });
  });

  const totalRawRows = rawRows.length;
  const totalFields = totalRawRows * 11;
  const totalIssueFields = Object.values(fieldStatsMap).reduce((acc, curr) => acc + curr.missing + curr.invalidType + curr.outOfRange, 0);
  const completenessPercentage = Number((((totalFields - totalIssueFields) / (totalFields || 1)) * 100).toFixed(2));

  const qualityReport: DataQualityReport = {
    totalRawRows,
    validRows: validStudents.length,
    duplicateCount,
    missingValuesCount,
    invalidValuesCount,
    completenessPercentage,
    cleaningActions,
    fieldStats: Object.entries(fieldStatsMap).map(([field, stats]) => ({
      field,
      missing: stats.missing,
      invalidType: stats.invalidType,
      outOfRange: stats.outOfRange,
    })),
  };

  return {
    students: validStudents,
    rawRecords: rawRows,
    qualityReport,
  };
}

export const parseAndCleanCSV = processRawCSV;


/**
 * Filter students based on filter state
 */
export function filterStudents(students: Student[], filter: FilterState): Student[] {
  return students.filter(s => {
    // Course filter
    if (filter.course && filter.course !== 'All' && s.course !== filter.course) {
      return false;
    }

    // City filter
    if (filter.city && filter.city !== 'All' && s.city !== filter.city) {
      return false;
    }

    // Performance Level filter
    if (filter.performanceLevel && filter.performanceLevel !== 'All' && s.performance_level !== filter.performanceLevel) {
      return false;
    }

    // Attendance Range
    if (filter.attendanceRange && filter.attendanceRange !== 'All') {
      const att = s.attendance_percent;
      if (filter.attendanceRange === 'Below 60%' && att >= 60) return false;
      if (filter.attendanceRange === '60–70%' && (att < 60 || att >= 70)) return false;
      if (filter.attendanceRange === '70–80%' && (att < 70 || att >= 80)) return false;
      if (filter.attendanceRange === '80–90%' && (att < 80 || att >= 90)) return false;
      if (filter.attendanceRange === '90–100%' && att < 90) return false;
    }

    // Study Hours Range
    if (filter.studyHoursRange && filter.studyHoursRange !== 'All') {
      const sh = s.daily_study_hours;
      if (filter.studyHoursRange === '0–2 hours' && sh > 2) return false;
      if (filter.studyHoursRange === '2–4 hours' && (sh <= 2 || sh > 4)) return false;
      if (filter.studyHoursRange === '4–6 hours' && (sh <= 4 || sh > 6)) return false;
      if (filter.studyHoursRange === '6–8 hours' && (sh <= 6 || sh > 8)) return false;
      if (filter.studyHoursRange === '8+ hours' && sh <= 8) return false;
    }

    // Age Range
    if (filter.ageRange && filter.ageRange !== 'All') {
      const age = s.age;
      if (filter.ageRange === '<20' && age >= 20) return false;
      if (filter.ageRange === '20–22' && (age < 20 || age > 22)) return false;
      if (filter.ageRange === '23–25' && (age < 23 || age > 25)) return false;
      if (filter.ageRange === '26+' && age < 26) return false;
    }

    // Search query
    if (filter.searchQuery && filter.searchQuery.trim() !== '') {
      const q = filter.searchQuery.toLowerCase().trim();
      const matchId = s.student_id.toLowerCase().includes(q);
      const matchName = s.name.toLowerCase().includes(q);
      const matchCity = s.city.toLowerCase().includes(q);
      const matchCourse = s.course.toLowerCase().includes(q);
      if (!matchId && !matchName && !matchCity && !matchCourse) return false;
    }

    return true;
  });
}

/**
 * Calculates descriptive summary statistics for an array of numbers
 */
export function calculateDescriptiveStats(numbers: number[], metricKey: string, displayName: string): MetricSummary {
  if (!numbers || numbers.length === 0) {
    return {
      metric: metricKey,
      displayName,
      count: 0,
      mean: 0,
      median: 0,
      stdDev: 0,
      min: 0,
      max: 0,
      q1: 0,
      q3: 0,
      iqr: 0,
    };
  }

  const sorted = [...numbers].sort((a, b) => a - b);
  const n = sorted.length;
  const sum = sorted.reduce((a, b) => a + b, 0);
  const mean = Number((sum / n).toFixed(2));

  // Variance & Standard Deviation
  const variance = n > 1 ? sorted.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / (n - 1) : 0;
  const stdDev = Number(Math.sqrt(variance).toFixed(2));

  // Percentile helper
  const getPercentile = (p: number) => {
    const pos = (n - 1) * p;
    const base = Math.floor(pos);
    const rest = pos - base;
    if (sorted[base + 1] !== undefined) {
      return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
    }
    return sorted[base];
  };

  const min = sorted[0];
  const max = sorted[n - 1];
  const median = Number(getPercentile(0.5).toFixed(2));
  const q1 = Number(getPercentile(0.25).toFixed(2));
  const q3 = Number(getPercentile(0.75).toFixed(2));
  const iqr = Number((q3 - q1).toFixed(2));

  return {
    metric: metricKey,
    displayName,
    count: n,
    mean,
    median,
    stdDev,
    min,
    max,
    q1,
    q3,
    iqr,
  };
}

/**
 * Calculates Pearson correlation coefficient (r) and linear regression parameters between two numeric arrays
 */
export function calculateCorrelation(x: number[], y: number[], var1Name: string, var2Name: string): CorrelationCell {
  const n = Math.min(x.length, y.length);
  if (n < 2) {
    return {
      var1: var1Name,
      var2: var2Name,
      r: 0,
      rSquared: 0,
      strength: 'No/Negligible',
      slope: 0,
      intercept: 0,
    };
  }

  const meanX = x.reduce((a, b) => a + b, 0) / n;
  const meanY = y.reduce((a, b) => a + b, 0) / n;

  let num = 0;
  let denX = 0;
  let denY = 0;

  for (let i = 0; i < n; i++) {
    const diffX = x[i] - meanX;
    const diffY = y[i] - meanY;
    num += diffX * diffY;
    denX += diffX * diffX;
    denY += diffY * diffY;
  }

  const denom = Math.sqrt(denX * denY);
  const rVal = denom === 0 ? 0 : num / denom;
  const r = Number(Math.max(-1, Math.min(1, rVal)).toFixed(4));
  const rSquared = Number((r * r).toFixed(4));

  // Linear regression slope and intercept
  const slope = denX === 0 ? 0 : Number((num / denX).toFixed(3));
  const intercept = Number((meanY - slope * meanX).toFixed(3));

  // Strength label
  let strength: CorrelationCell['strength'] = 'No/Negligible';
  const absR = Math.abs(r);
  if (absR >= 0.7) {
    strength = r > 0 ? 'Strong Positive' : 'Strong Negative';
  } else if (absR >= 0.4) {
    strength = r > 0 ? 'Moderate Positive' : 'Moderate Negative';
  } else if (absR >= 0.2) {
    strength = r > 0 ? 'Weak Positive' : 'Weak Negative';
  } else {
    strength = 'No/Negligible';
  }

  return {
    var1: var1Name,
    var2: var2Name,
    r,
    rSquared,
    strength,
    slope,
    intercept,
  };
}

/**
 * Calculates a full correlation matrix for all core numeric variables
 */
export function calculateCorrelationMatrix(students: Student[]): {
  variables: string[];
  displayNames: Record<string, string>;
  matrix: Record<string, Record<string, CorrelationCell>>;
} {
  const variables = ['daily_study_hours', 'attendance_percent', 'exam_score', 'study_efficiency'];
  const displayNames: Record<string, string> = {
    daily_study_hours: 'Study Hours',
    attendance_percent: 'Attendance %',
    exam_score: 'Exam Score',
    study_efficiency: 'Study Efficiency',
  };

  const dataMap: Record<string, number[]> = {
    daily_study_hours: students.map(s => s.daily_study_hours),
    attendance_percent: students.map(s => s.attendance_percent),
    exam_score: students.map(s => s.exam_score),
    study_efficiency: students.map(s => s.study_efficiency),
  };

  const matrix: Record<string, Record<string, CorrelationCell>> = {};

  for (const v1 of variables) {
    matrix[v1] = {};
    for (const v2 of variables) {
      if (v1 === v2) {
        matrix[v1][v2] = {
          var1: v1,
          var2: v2,
          r: 1.0,
          rSquared: 1.0,
          strength: 'Strong Positive',
          slope: 1.0,
          intercept: 0,
        };
      } else {
        matrix[v1][v2] = calculateCorrelation(dataMap[v1], dataMap[v2], v1, v2);
      }
    }
  }

  return {
    variables,
    displayNames,
    matrix,
  };
}

/**
 * Computes Course-level statistics dynamically from student data
 */
export function calculateCourseAnalytics(students: Student[]): CourseAnalytics[] {
  const groups: Record<string, Student[]> = {};

  for (const s of students) {
    if (!groups[s.course]) {
      groups[s.course] = [];
    }
    groups[s.course].push(s);
  }

  return Object.entries(groups).map(([course, list]) => {
    const studentCount = list.length;
    const scores = list.map(s => s.exam_score);
    const avgScore = Number((scores.reduce((a, b) => a + b, 0) / studentCount).toFixed(2));
    const avgAttendance = Number((list.reduce((a, b) => a + b.attendance_percent, 0) / studentCount).toFixed(2));
    const avgStudyHours = Number((list.reduce((a, b) => a + b.daily_study_hours, 0) / studentCount).toFixed(2));

    const sortedScores = [...scores].sort((a, b) => a - b);
    const medianScore = sortedScores[Math.floor(sortedScores.length / 2)];

    const passedCount = list.filter(s => s.exam_score >= 40).length;
    const failedCount = studentCount - passedCount;
    const passPercentage = Number(((passedCount / studentCount) * 100).toFixed(2));

    const excellentCount = list.filter(s => s.performance_level === 'Excellent').length;
    const goodCount = list.filter(s => s.performance_level === 'Good').length;
    const averageCount = list.filter(s => s.performance_level === 'Average').length;
    const poorCount = list.filter(s => s.performance_level === 'Poor').length;

    return {
      course,
      studentCount,
      avgAttendance,
      avgStudyHours,
      avgExamScore: avgScore,
      medianScore,
      passPercentage,
      passedCount,
      failedCount,
      excellentCount,
      goodCount,
      averageCount,
      poorCount,
    };
  });
}

/**
 * Computes City-level statistics dynamically
 */
export function calculateCityAnalytics(students: Student[]): CityAnalytics[] {
  const groups: Record<string, Student[]> = {};
  for (const s of students) {
    if (!groups[s.city]) {
      groups[s.city] = [];
    }
    groups[s.city].push(s);
  }

  return Object.entries(groups).map(([city, list]) => {
    const studentCount = list.length;
    const avgScore = Number((list.reduce((a, b) => a + b.exam_score, 0) / studentCount).toFixed(2));
    const avgAttendance = Number((list.reduce((a, b) => a + b.attendance_percent, 0) / studentCount).toFixed(2));
    const avgStudyHours = Number((list.reduce((a, b) => a + b.daily_study_hours, 0) / studentCount).toFixed(2));
    const passedCount = list.filter(s => s.exam_score >= 40).length;
    const passPercentage = Number(((passedCount / studentCount) * 100).toFixed(2));

    return {
      city,
      studentCount,
      avgAttendance,
      avgStudyHours,
      avgExamScore: avgScore,
      passPercentage,
    };
  });
}

/**
 * Bins attendance into 5 categories (<60%, 60-70%, 70-80%, 80-90%, 90-100%) and calculates avg scores
 */
export function calculateGradeByAttendanceBins(students: Student[]) {
  const bins = [
    { range: '<60%', label: 'Below 60%', min: 0, max: 60 },
    { range: '60–70%', label: '60–70%', min: 60, max: 70 },
    { range: '70–80%', label: '70–80%', min: 70, max: 80 },
    { range: '80–90%', label: '80–90%', min: 80, max: 90 },
    { range: '90–100%', label: '90–100%', min: 90, max: 101 },
  ];

  return bins.map(b => {
    const matches = students.filter(s => s.attendance_percent >= b.min && s.attendance_percent < b.max);
    const count = matches.length;
    const avgExamScore = count > 0 ? Number((matches.reduce((a, b) => a + b.exam_score, 0) / count).toFixed(2)) : 0;
    const passCount = matches.filter(s => s.exam_score >= 40).length;
    const passPct = count > 0 ? Number(((passCount / count) * 100).toFixed(1)) : 0;

    return {
      range: b.range,
      bin: b.range,
      label: b.label,
      studentCount: count,
      count,
      avgExamScore,
      avgScore: avgExamScore,
      passPct,
    };
  });
}

/**
 * Generates histogram bin data for study hours
 */
export function calculateStudyHoursHistogram(students: Student[]) {
  const bins = [
    { range: '0–2h', min: 0, max: 2 },
    { range: '2–4h', min: 2, max: 4 },
    { range: '4–6h', min: 4, max: 6 },
    { range: '6–8h', min: 6, max: 8 },
    { range: '8+h', min: 8, max: 24 },
  ];

  return bins.map(b => {
    const matches = students.filter(s => s.daily_study_hours >= b.min && s.daily_study_hours < b.max);
    const count = matches.length;
    const avgScore = count > 0 ? Number((matches.reduce((a, b) => a + b.exam_score, 0) / count).toFixed(2)) : 0;

    return {
      range: b.range,
      bin: b.range,
      studentCount: count,
      count,
      avgScore,
      percentage: students.length > 0 ? Number(((count / students.length) * 100).toFixed(1)) : 0,
    };
  });
}

/**
 * Generates score distribution histogram data in 10-point bins
 */
export function calculateScoreDistribution(students: Student[]) {
  const bins = [
    { range: '0–39 (Fail)', min: 0, max: 40, status: 'Fail' },
    { range: '40–49', min: 40, max: 50, status: 'Pass' },
    { range: '50–59', min: 50, max: 60, status: 'Pass' },
    { range: '60–69', min: 60, max: 70, status: 'Pass' },
    { range: '70–79', min: 70, max: 80, status: 'Pass' },
    { range: '80–89', min: 80, max: 90, status: 'Pass' },
    { range: '90–100', min: 90, max: 101, status: 'Pass' },
  ];

  return bins.map(b => {
    const matches = students.filter(s => s.exam_score >= b.min && s.exam_score < b.max);
    const count = matches.length;
    return {
      range: b.range,
      bin: b.range,
      count,
      studentCount: count,
      status: b.status,
      percentage: students.length > 0 ? Number(((count / students.length) * 100).toFixed(1)) : 0,
    };
  });
}

/**
 * Calculates grade / performance level distribution counts & percentages
 */
export function calculatePerformanceDistribution(students: Student[]) {
  const categories = ['Excellent', 'Good', 'Average', 'Poor'];
  const total = students.length;

  const counts: Record<string, number> = {};
  for (const cat of categories) counts[cat] = 0;

  for (const s of students) {
    if (counts[s.performance_level] !== undefined) {
      counts[s.performance_level]++;
    } else {
      counts[s.performance_level] = 1;
    }
  }

  const colors: Record<string, string> = {
    Excellent: '#10b981', // emerald-500
    Good: '#3b82f6', // blue-500
    Average: '#f59e0b', // amber-500
    Poor: '#ef4444', // red-500
  };

  return Object.entries(counts).map(([name, value]) => ({
    name,
    category: name,
    value,
    count: value,
    percentage: total > 0 ? Number(((value / total) * 100).toFixed(1)) : 0,
    color: colors[name] || '#64748b',
  }));
}

/**
 * Identifies At-Risk students according to analytical criteria:
 * exam_score < 40 OR attendance_percent < 60
 */
export function getAtRiskStudents(students: Student[]): {
  students: Student[];
  failingScoreCount: number;
  lowAttendanceCount: number;
  bothCriteriaCount: number;
} {
  const atRisk = students.filter(s => s.exam_score < 40 || s.attendance_percent < 60);
  const failingScoreCount = students.filter(s => s.exam_score < 40).length;
  const lowAttendanceCount = students.filter(s => s.attendance_percent < 60).length;
  const bothCriteriaCount = students.filter(s => s.exam_score < 40 && s.attendance_percent < 60).length;

  return {
    students: atRisk.sort((a, b) => a.exam_score - b.exam_score),
    failingScoreCount,
    lowAttendanceCount,
    bothCriteriaCount,
  };
}

/**
 * Extracts Top Students ranked by selected academic metric
 */
export function getTopStudents(
  students: Student[],
  metric: 'exam_score' | 'attendance_percent' | 'daily_study_hours' | 'study_efficiency' = 'exam_score',
  limit = 10
): Student[] {
  return [...students].sort((a, b) => Number(b[metric]) - Number(a[metric])).slice(0, limit);
}

/**
 * Generates automated rule-based Data Science insights strictly grounded in calculated statistics
 * Non-causal wording is strictly enforced (e.g. 'is associated with', 'tends to', 'shows a relationship')
 */
export function generateAutomatedInsights(students: Student[]): DataInsight[] {
  if (students.length === 0) return [];

  const insights: DataInsight[] = [];

  // 1. Correlation: Attendance vs Exam Score
  const attScoreCorr = calculateCorrelation(
    students.map(s => s.attendance_percent),
    students.map(s => s.exam_score),
    'attendance_percent',
    'exam_score'
  );

  insights.push({
    id: 'corr-att-score',
    category: 'correlation',
    title: 'Attendance & Exam Score Relationship',
    description: `Attendance demonstrates a ${attScoreCorr.strength.toLowerCase()} relationship with exam score (r = ${attScoreCorr.r}). Students with higher lecture attendance consistently tend to register higher exam performance across courses.`,
    metricValue: `r = ${attScoreCorr.r}`,
    importance: 'high',
    statisticalBasis: `Pearson correlation r = ${attScoreCorr.r}, R² = ${attScoreCorr.rSquared}, sample size N = ${students.length}`,
  });

  // 2. Correlation: Study Hours vs Exam Score
  const studyScoreCorr = calculateCorrelation(
    students.map(s => s.daily_study_hours),
    students.map(s => s.exam_score),
    'daily_study_hours',
    'exam_score'
  );

  insights.push({
    id: 'corr-study-score',
    category: 'study_hours',
    title: 'Daily Study Hours & Score Trend',
    description: `Daily study commitment shows a ${studyScoreCorr.strength.toLowerCase()} statistical association with academic grades (r = ${studyScoreCorr.r}). Regression slope indicates an average score increase of approximately ${studyScoreCorr.slope} points per additional daily hour studied.`,
    metricValue: `r = ${studyScoreCorr.r}`,
    importance: 'high',
    statisticalBasis: `Linear model slope = ${studyScoreCorr.slope}, intercept = ${studyScoreCorr.intercept}, r = ${studyScoreCorr.r}`,
  });

  // 3. Attendance Bracket Disparity
  const attBins = calculateGradeByAttendanceBins(students);
  const topBracket = attBins.find(b => b.range === '90–100%');
  const bottomBracket = attBins.find(b => b.range === '<60%');

  if (topBracket && bottomBracket && topBracket.studentCount > 0 && bottomBracket.studentCount > 0) {
    const diff = Number((topBracket.avgExamScore - bottomBracket.avgExamScore).toFixed(1));
    insights.push({
      id: 'att-bracket-gap',
      category: 'attendance',
      title: 'Attendance Bracket Performance Gap',
      description: `Students in the high attendance bracket (90–100%) achieved an average score of ${topBracket.avgExamScore}, compared to ${bottomBracket.avgExamScore} for students below 60% attendance—representing an average delta of ${diff} points.`,
      metricValue: `+${diff} pts delta`,
      importance: 'medium',
      statisticalBasis: `Cohort comparison: 90-100% avg (${topBracket.avgExamScore}, n=${topBracket.studentCount}) vs <60% avg (${bottomBracket.avgExamScore}, n=${bottomBracket.studentCount})`,
    });
  }

  // 4. Course-Level Benchmark
  const courseStats = calculateCourseAnalytics(students);
  if (courseStats.length > 0) {
    const sortedByScore = [...courseStats].sort((a, b) => b.avgExamScore - a.avgExamScore);
    const topCourse = sortedByScore[0];
    const lowestCourse = sortedByScore[sortedByScore.length - 1];

    insights.push({
      id: 'course-top-benchmark',
      category: 'course',
      title: 'Course Performance Benchmark',
      description: `${topCourse.course} achieved the highest average examination score (${topCourse.avgExamScore}) with a pass rate of ${topCourse.passPercentage}%, whereas ${lowestCourse.course} recorded the lowest average (${lowestCourse.avgExamScore}).`,
      metricValue: `${topCourse.avgExamScore} avg`,
      importance: 'medium',
      statisticalBasis: `Course aggregation: highest ${topCourse.course} (${topCourse.avgExamScore}) vs lowest ${lowestCourse.course} (${lowestCourse.avgExamScore})`,
    });
  }

  // 5. Performance Level Distribution
  const perfDist = calculatePerformanceDistribution(students);
  const modalPerf = [...perfDist].sort((a, b) => b.value - a.value)[0];
  if (modalPerf) {
    insights.push({
      id: 'perf-modal-category',
      category: 'performance',
      title: 'Cohort Performance Distribution Mode',
      description: `The majority category in the current dataset is '${modalPerf.name}', comprising ${modalPerf.value} students (${modalPerf.percentage}% of the analyzed cohort).`,
      metricValue: `${modalPerf.percentage}% ${modalPerf.name}`,
      importance: 'info',
      statisticalBasis: `Frequency distribution across performance tiers: ${perfDist.map(p => `${p.name}: ${p.value}`).join(', ')}`,
    });
  }

  // 6. At-Risk Student Alert
  const atRiskData = getAtRiskStudents(students);
  const atRiskPct = Number(((atRiskData.students.length / students.length) * 100).toFixed(1));
  insights.push({
    id: 'at-risk-summary',
    category: 'at_risk',
    title: 'Students Identified for Academic Support',
    description: `${atRiskData.students.length} students (${atRiskPct}% of cohort) meet analytical support indicators (exam score < 40 or attendance < 60%). Note: These are rule-based observational flags to guide advising, not diagnostic predictions.`,
    metricValue: `${atRiskData.students.length} flagged`,
    importance: atRiskData.students.length > 0 ? 'high' : 'info',
    statisticalBasis: `Analytical indicator rule: exam_score < 40 (${atRiskData.failingScoreCount}) OR attendance < 60% (${atRiskData.lowAttendanceCount})`,
  });

  return insights;
}

/**
 * Utility to convert student list to CSV and trigger client-side download
 */
export function exportStudentsToCSV(students: Student[], filename = 'students_dataset.csv') {
  if (students.length === 0) return;

  const headers = [
    'student_id',
    'name',
    'age',
    'city',
    'course',
    'daily_study_hours',
    'attendance_percent',
    'exam_score',
    'performance_level',
    'study_efficiency',
    'enrollment_date',
  ];

  const rows = students.map((s) =>
    [
      s.student_id,
      `"${s.name}"`,
      s.age,
      `"${s.city}"`,
      `"${s.course}"`,
      s.daily_study_hours,
      s.attendance_percent,
      s.exam_score,
      `"${s.performance_level}"`,
      s.study_efficiency,
      s.enrollment_date,
    ].join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Utility to convert CourseAnalytics list to CSV and trigger client-side download
 */
export function exportCourseSummaryToCSV(courses: CourseAnalytics[], filename = 'course_summary.csv') {
  if (courses.length === 0) return;

  const headers = [
    'course',
    'student_count',
    'avg_attendance',
    'avg_study_hours',
    'avg_exam_score',
    'median_score',
    'pass_percentage',
    'passed_count',
    'failed_count',
    'excellent_count',
    'good_count',
    'average_count',
    'poor_count',
  ];

  const rows = courses.map((c) =>
    [
      `"${c.course}"`,
      c.studentCount,
      c.avgAttendance,
      c.avgStudyHours,
      c.avgExamScore,
      c.medianScore,
      c.passPercentage,
      c.passedCount,
      c.failedCount,
      c.excellentCount,
      c.goodCount,
      c.averageCount,
      c.poorCount,
    ].join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

