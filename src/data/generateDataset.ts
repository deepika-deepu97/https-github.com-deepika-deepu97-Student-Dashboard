import fs from 'fs';
import path from 'path';

// Seeded PRNG for reproducible dataset
function pseudoRandom(seed: number) {
  let s = seed;
  return function() {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const rand = pseudoRandom(42);

const firstNames = [
  'Aarav', 'Emma', 'Liam', 'Olivia', 'Noah', 'Sophia', 'Ethan', 'Isabella',
  'Mason', 'Mia', 'Lucas', 'Charlotte', 'Oliver', 'Amelia', 'Elijah', 'Harper',
  'Aiden', 'Evelyn', 'James', 'Abigail', 'Benjamin', 'Emily', 'Alexander', 'Elizabeth',
  'Sebastian', 'Mila', 'Henry', 'Ella', 'Daniel', 'Avery', 'Matthew', 'Sofia',
  'Jackson', 'Camila', 'David', 'Aria', 'Joseph', 'Scarlett', 'Samuel', 'Victoria',
  'Dev', 'Ananya', 'Rohan', 'Priya', 'Kabir', 'Sneha', 'Arjun', 'Isha', 'Reyansh', 'Diya',
  'Carlos', 'Elena', 'Mateo', 'Valentina', 'Santiago', 'Lucia', 'Alejandro', 'Mariana',
  'Chen', 'Mei', 'Wei', 'Ying', 'Jun', 'Lin', 'Hao', 'Xiu', 'Kenji', 'Yuki', 'Hiroshi', 'Sakura'
];

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
  'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson',
  'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker',
  'Patel', 'Sharma', 'Verma', 'Gupta', 'Singh', 'Rao', 'Nair', 'Iyer', 'Deshmukh',
  'Tanaka', 'Sato', 'Watanabe', 'Takahashi', 'Suzuki', 'Zhang', 'Wang', 'Li', 'Liu', 'Chen'
];

const cities = [
  'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix',
  'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'Austin',
  'Boston', 'Seattle', 'Denver', 'Atlanta', 'San Francisco'
];

const courses = [
  'Computer Science',
  'Data Science',
  'Mechanical Engineering',
  'Business Analytics',
  'Electrical Engineering',
  'Information Technology'
];

interface RawStudent {
  student_id: string;
  name: string;
  age: number | string;
  city: string;
  course: string;
  daily_study_hours: number | string;
  attendance_percent: number | string;
  exam_score: number | string;
  enrollment_date: string;
  performance_level: string;
  study_efficiency: number | string;
}

const rawStudents: RawStudent[] = [];
const cleanStudents: RawStudent[] = [];

for (let i = 1; i <= 500; i++) {
  const idNum = 1000 + i;
  const student_id = `STU${idNum}`;
  const firstName = firstNames[Math.floor(rand() * firstNames.length)];
  const lastName = lastNames[Math.floor(rand() * lastNames.length)];
  const name = `${firstName} ${lastName}`;
  const age = Math.floor(18 + rand() * 8); // 18 to 25
  const city = cities[Math.floor(rand() * cities.length)];
  const course = courses[Math.floor(rand() * courses.length)];

  // Study hours between 1.0 and 9.5
  // Attendance between 45% and 99%
  const study_hours_raw = 1.0 + rand() * 8.0;
  const attendance_raw = 45 + rand() * 54;

  // Real data relationship: exam_score has moderate-to-strong correlation with attendance and study hours plus noise
  // Exam score between 25 and 99
  const base_score = 15 + (study_hours_raw * 4.5) + (attendance_raw * 0.45) + ((rand() - 0.5) * 14);
  const exam_score_val = Math.max(25, Math.min(99, Math.round(base_score)));
  
  const study_hours_val = Number(study_hours_raw.toFixed(1));
  const attendance_val = Number(attendance_raw.toFixed(1));

  // Performance level
  let performance_level = 'Average';
  if (exam_score_val >= 80) performance_level = 'Excellent';
  else if (exam_score_val >= 65) performance_level = 'Good';
  else if (exam_score_val >= 50) performance_level = 'Average';
  else performance_level = 'Poor';

  // Study efficiency index: score per study hour normalized
  const study_efficiency_val = Number((exam_score_val / (study_hours_val * 10 + 5)).toFixed(2));

  // Enrollment date between 2023-01-10 and 2024-08-30
  const year = rand() > 0.45 ? 2024 : 2023;
  const month = String(Math.floor(1 + rand() * 12)).padStart(2, '0');
  const day = String(Math.floor(1 + rand() * 28)).padStart(2, '0');
  const enrollment_date = `${year}-${month}-${day}`;

  const cleanRecord: RawStudent = {
    student_id,
    name,
    age,
    city,
    course,
    daily_study_hours: study_hours_val,
    attendance_percent: attendance_val,
    exam_score: exam_score_val,
    enrollment_date,
    performance_level,
    study_efficiency: study_efficiency_val
  };

  cleanStudents.push(cleanRecord);

  // In primary raw dataset, create realistic edge cases for Data Cleaning & Validation:
  // e.g. row 42 has a duplicate ID STU1040, row 105 has an extra space or slightly untrimmed name, row 250 has missing city or age string
  if (i === 42) {
    rawStudents.push({ ...cleanRecord, student_id: 'STU1040' }); // duplicate ID to test duplicate detection
  } else if (i === 115) {
    rawStudents.push({ ...cleanRecord, name: `  ${name}  ` }); // untrimmed whitespace
  } else if (i === 230) {
    rawStudents.push({ ...cleanRecord, city: 'Chicago ' }); // trailing space
  } else if (i === 380) {
    rawStudents.push({ ...cleanRecord, attendance_percent: '92.5' }); // string numeric
  } else {
    rawStudents.push({ ...cleanRecord });
  }
}

// Convert to CSV
function toCSV(data: RawStudent[]): string {
  const headers = [
    'student_id',
    'name',
    'age',
    'city',
    'course',
    'daily_study_hours',
    'attendance_percent',
    'exam_score',
    'enrollment_date',
    'performance_level',
    'study_efficiency'
  ];

  const rows = data.map(item => [
    item.student_id,
    `"${item.name}"`,
    item.age,
    `"${item.city}"`,
    `"${item.course}"`,
    item.daily_study_hours,
    item.attendance_percent,
    item.exam_score,
    item.enrollment_date,
    item.performance_level,
    item.study_efficiency
  ].join(','));

  return [headers.join(','), ...rows].join('\n');
}

// Generate Course Summary from clean records
const courseStats: Record<string, { count: number; totalAtt: number; totalStudy: number; totalScore: number; passed: number }> = {};

for (const s of cleanStudents) {
  const c = s.course;
  if (!courseStats[c]) {
    courseStats[c] = { count: 0, totalAtt: 0, totalStudy: 0, totalScore: 0, passed: 0 };
  }
  const score = Number(s.exam_score);
  courseStats[c].count++;
  courseStats[c].totalAtt += Number(s.attendance_percent);
  courseStats[c].totalStudy += Number(s.daily_study_hours);
  courseStats[c].totalScore += score;
  if (score >= 40) courseStats[c].passed++;
}

const summaryRows = ['course,student_count,avg_attendance,avg_study_hours,avg_exam_score,pass_percentage'];
for (const [course, st] of Object.entries(courseStats)) {
  const avgAtt = (st.totalAtt / st.count).toFixed(2);
  const avgStudy = (st.totalStudy / st.count).toFixed(2);
  const avgScore = (st.totalScore / st.count).toFixed(2);
  const passPct = ((st.passed / st.count) * 100).toFixed(2);
  summaryRows.push(`"${course}",${st.count},${avgAtt},${avgStudy},${avgScore},${passPct}`);
}

const courseSummaryCSV = summaryRows.join('\n');
const rawCSV = toCSV(rawStudents);
const cleanCSV = toCSV(cleanStudents);

const dataDir = path.join(process.cwd(), 'src', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

fs.writeFileSync(path.join(dataDir, 'student_performance_dataset.csv'), rawCSV, 'utf-8');
fs.writeFileSync(path.join(dataDir, 'clean_student_dataset.csv'), cleanCSV, 'utf-8');
fs.writeFileSync(path.join(dataDir, 'course_summary.csv'), courseSummaryCSV, 'utf-8');

// Also write a TS file exporting default raw CSV for instant browser import without fetch failures
const tsContent = `// Auto-generated initial datasets
export const DEFAULT_RAW_CSV = ${JSON.stringify(rawCSV)};
export const DEFAULT_CLEAN_CSV = ${JSON.stringify(cleanCSV)};
export const DEFAULT_COURSE_SUMMARY_CSV = ${JSON.stringify(courseSummaryCSV)};
`;

fs.writeFileSync(path.join(dataDir, 'datasetRaw.ts'), tsContent, 'utf-8');

console.log('Successfully generated datasets in src/data/');
