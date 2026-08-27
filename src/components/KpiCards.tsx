/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Users,
  CalendarCheck,
  Clock,
  GraduationCap,
  Award,
  AlertCircle,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import { Student } from '../types';
import {
  Svg3DStudentScholar,
  Svg3DAttendanceCalendar,
  Svg3DStudyHours,
  Svg3DExamAnalytics,
  Svg3DTrophyAchievement,
  Svg3DWarningShield,
} from './illustrations/Svg3DIllustrations';

interface KpiCardsProps {
  students: Student[];
  totalCohortCount: number;
}

export const KpiCards: React.FC<KpiCardsProps> = ({ students, totalCohortCount }) => {
  const count = students.length;

  if (count === 0) {
    return (
      <div className="bg-[#FFF7E6] border border-[#FDE68A] text-[#B45309] rounded-3xl p-5 text-xs font-semibold flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 shrink-0">
            <Svg3DWarningShield />
          </div>
          <span>No student records match the active filter criteria.</span>
        </div>
        <span>Please reset or modify filters.</span>
      </div>
    );
  }

  // Calculate dynamic KPIs from dataset
  const totalAttendance = students.reduce((acc, s) => acc + s.attendance_percent, 0);
  const avgAttendance = Number((totalAttendance / count).toFixed(1));

  const totalStudy = students.reduce((acc, s) => acc + s.daily_study_hours, 0);
  const avgStudyHours = Number((totalStudy / count).toFixed(1));

  const totalScore = students.reduce((acc, s) => acc + s.exam_score, 0);
  const avgExamScore = Number((totalScore / count).toFixed(1));

  const passedCount = students.filter((s) => s.exam_score >= 40).length;
  const failedCount = count - passedCount;
  const passPercentage = Number(((passedCount / count) * 100).toFixed(1));

  const atRiskCount = students.filter(
    (s) => s.exam_score < 40 || s.attendance_percent < 60
  ).length;
  const atRiskPercentage = Number(((atRiskCount / count) * 100).toFixed(1));

  const sortedScores = [...students].map((s) => s.exam_score).sort((a, b) => a - b);
  const medianScore = sortedScores[Math.floor(count / 2)];

  const sortedAtt = [...students].map((s) => s.attendance_percent).sort((a, b) => a - b);
  const medianAtt = sortedAtt[Math.floor(count / 2)];

  const kpis = [
    {
      id: 'kpi-total-students',
      label: 'Total Students',
      value: count.toLocaleString(),
      subtext: count < totalCohortCount ? `${totalCohortCount} enrolled` : 'Active cohort',
      trend: '+12% vs last term',
      Illustration: Svg3DStudentScholar,
      cardBg: 'bg-gradient-to-br from-[#EEF2FF] via-[#E0E7FF]/70 to-[#F5F3FF]',
      borderColor: 'border-[#C7D2FE]',
      accentColor: 'text-[#4338CA]',
      badgeColor: 'bg-[#4338CA]/10 text-[#4338CA]',
      shapeGradient: 'from-indigo-400/20 to-purple-400/10',
    },
    {
      id: 'kpi-avg-attendance',
      label: 'Avg Attendance',
      value: `${avgAttendance}%`,
      subtext: `Median: ${medianAtt}%`,
      trend: avgAttendance >= 75 ? '+3.4% high consistency' : 'Needs attention',
      Illustration: Svg3DAttendanceCalendar,
      cardBg: 'bg-gradient-to-br from-[#ECFDF5] via-[#D1FAE5]/60 to-[#F0FDF4]',
      borderColor: 'border-[#A7F3D0]',
      accentColor: 'text-[#059669]',
      badgeColor: 'bg-[#059669]/10 text-[#059669]',
      shapeGradient: 'from-emerald-400/20 to-teal-400/10',
    },
    {
      id: 'kpi-avg-study-hours',
      label: 'Avg Study Hours',
      value: `${avgStudyHours} hrs`,
      subtext: `Range: ${Math.min(...students.map((s) => s.daily_study_hours))} – ${Math.max(...students.map((s) => s.daily_study_hours))} hrs`,
      trend: '+0.8h daily effort',
      Illustration: Svg3DStudyHours,
      cardBg: 'bg-gradient-to-br from-[#FFFBEB] via-[#FEF3C7]/60 to-[#FFF7ED]',
      borderColor: 'border-[#FDE68A]',
      accentColor: 'text-[#D97706]',
      badgeColor: 'bg-[#D97706]/10 text-[#D97706]',
      shapeGradient: 'from-amber-400/20 to-orange-400/10',
    },
    {
      id: 'kpi-avg-exam-score',
      label: 'Avg Exam Score',
      value: `${avgExamScore}`,
      subtext: `Median: ${medianScore} / 100`,
      trend: '+5.2 pts benchmark',
      Illustration: Svg3DExamAnalytics,
      cardBg: 'bg-gradient-to-br from-[#F5F3FF] via-[#EDE9FE]/70 to-[#FAF5FF]',
      borderColor: 'border-[#DDD6FE]',
      accentColor: 'text-[#7C3AED]',
      badgeColor: 'bg-[#7C3AED]/10 text-[#7C3AED]',
      shapeGradient: 'from-purple-400/20 to-pink-400/10',
    },
    {
      id: 'kpi-pass-percentage',
      label: 'Pass Percentage',
      value: `${passPercentage}%`,
      subtext: `${passedCount} pass · ${failedCount} fail`,
      trend: 'Top tier success',
      Illustration: Svg3DTrophyAchievement,
      cardBg: 'bg-gradient-to-br from-[#FDF2F8] via-[#FCE7F3]/60 to-[#FFF1F2]',
      borderColor: 'border-[#FBCFE8]',
      accentColor: 'text-[#DB2777]',
      badgeColor: 'bg-[#DB2777]/10 text-[#DB2777]',
      shapeGradient: 'from-pink-400/20 to-rose-400/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {kpis.map((kpi) => {
        const IllustrationComponent = kpi.Illustration;
        return (
          <div
            key={kpi.id}
            id={kpi.id}
            className={`${kpi.cardBg} border ${kpi.borderColor} rounded-3xl p-4.5 shadow-xs card-hover-lift relative overflow-hidden flex flex-col justify-between group cursor-default`}
          >
            {/* Background floating blur shape */}
            <div
              className={`absolute -right-4 -top-4 w-24 h-24 rounded-full bg-gradient-to-br ${kpi.shapeGradient} blur-xl pointer-events-none transition-transform group-hover:scale-125 duration-500`}
            />

            {/* Top Row: Label & 3D SVG Miniature */}
            <div className="flex items-start justify-between gap-2 relative z-10">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 block mb-1">
                  {kpi.label}
                </span>
                <div className="text-2xl sm:text-[28px] font-black text-[#1E1B4B] tracking-tight leading-none font-sans">
                  {kpi.value}
                </div>
              </div>

              {/* 3D SVG miniature illustration */}
              <div className="w-13 h-13 rounded-2xl bg-white/90 p-1 shadow-xs border border-white/80 shrink-0 transform group-hover:rotate-6 group-hover:scale-110 transition-all duration-300 flex items-center justify-center">
                <IllustrationComponent className="w-full h-full" />
              </div>
            </div>

            {/* Bottom Row: Subtext & Trend pill */}
            <div className="mt-3 pt-2.5 border-t border-black/5 flex items-center justify-between gap-1 text-[11px] relative z-10">
              <span className="text-slate-500 font-medium truncate">{kpi.subtext}</span>
              <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] shrink-0 ${kpi.badgeColor}`}>
                {kpi.trend}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

