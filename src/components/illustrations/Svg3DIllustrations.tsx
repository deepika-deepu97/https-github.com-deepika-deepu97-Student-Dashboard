/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface SvgProps {
  className?: string;
  size?: number | string;
}

/**
 * 3D-style SVG: Graduation Cap with Gold Tassel & Diploma Scroll
 */
export const Svg3DGraduationCap: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <defs>
      {/* Shadows */}
      <filter id="shadow-cap" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#1E1B4B" floodOpacity="0.25" />
      </filter>
      <filter id="glow-gold" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#F59E0B" floodOpacity="0.4" />
      </filter>

      {/* Gradients */}
      <linearGradient id="cap-top" x1="20" y1="60" x2="180" y2="90" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4F46E5" />
        <stop offset="45%" stopColor="#3730A3" />
        <stop offset="100%" stopColor="#1E1B4B" />
      </linearGradient>

      <linearGradient id="cap-under" x1="100" y1="80" x2="100" y2="150" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#312E81" />
        <stop offset="100%" stopColor="#1E1B4B" />
      </linearGradient>

      <linearGradient id="gold-tassel" x1="80" y1="60" x2="150" y2="150" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="30%" stopColor="#F59E0B" />
        <stop offset="70%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>

      <linearGradient id="scroll-body" x1="40" y1="130" x2="160" y2="170" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="60%" stopColor="#F1F5F9" />
        <stop offset="100%" stopColor="#CBD5E1" />
      </linearGradient>

      <linearGradient id="ribbon-red" x1="90" y1="130" x2="110" y2="175" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F43F5E" />
        <stop offset="100%" stopColor="#BE123C" />
      </linearGradient>

      <radialGradient id="sphere-light" cx="30%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Ambient Glow */}
    <circle cx="100" cy="100" r="75" fill="#EEF2FF" opacity="0.6" />
    <circle cx="150" cy="50" r="12" fill="#FDE68A" opacity="0.5" />
    <circle cx="45" cy="145" r="8" fill="#C7D2FE" opacity="0.6" />

    {/* Floating Stars */}
    <path d="M165 42L168 50L176 53L168 56L165 64L162 56L154 53L162 50Z" fill="#F59E0B" />
    <path d="M35 75L37 81L43 83L37 85L35 91L33 85L27 83L33 81Z" fill="#818CF8" />

    {/* Diploma Scroll (Behind/Under) */}
    <g filter="url(#shadow-cap)">
      <rect x="42" y="136" width="116" height="28" rx="14" fill="url(#scroll-body)" transform="rotate(-6 100 150)" />
      <rect x="90" y="132" width="20" height="34" rx="4" fill="url(#ribbon-red)" transform="rotate(-6 100 150)" />
      <path d="M96 160L90 178L98 174L106 178L100 160Z" fill="url(#ribbon-red)" />
      <ellipse cx="44" cy="154" rx="4" ry="12" fill="#94A3B8" transform="rotate(-6 44 154)" />
    </g>

    {/* Graduation Cap Skull (Lower Half Base) */}
    <g filter="url(#shadow-cap)">
      <path
        d="M60 88C60 88 60 126 100 126C140 126 140 88 140 88L100 102L60 88Z"
        fill="url(#cap-under)"
      />
      <path
        d="M66 94C66 94 66 120 100 120C134 120 134 94 134 94"
        stroke="#4338CA"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>

    {/* Graduation Diamond Cap Board (Top) */}
    <g filter="url(#shadow-cap)">
      {/* 3D Thickness Edge */}
      <polygon points="100,52 182,78 100,104 18,78" fill="#1E1B4B" />
      <polygon points="18,78 100,104 100,110 18,84" fill="#1E1B4B" />
      <polygon points="100,104 182,78 182,84 100,110" fill="#312E81" />

      {/* Main Top Face */}
      <polygon points="100,48 182,74 100,100 18,74" fill="url(#cap-top)" />

      {/* Gloss Highlight Line */}
      <polygon points="100,50 172,74 100,78 28,74" fill="url(#sphere-light)" opacity="0.35" />

      {/* Cap Center Button */}
      <ellipse cx="100" cy="74" rx="8" ry="4.5" fill="#FBBF24" />
      <ellipse cx="100" cy="73" rx="5" ry="3" fill="#FEF3C7" />
    </g>

    {/* Golden Tassel with 3D Flow */}
    <g filter="url(#glow-gold)">
      {/* Tassel Cord */}
      <path
        d="M100 74 C120 74, 155 82, 152 108"
        stroke="url(#gold-tassel)"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      {/* Tassel Ring/Bead */}
      <circle cx="152" cy="110" r="5" fill="#F59E0B" />
      <circle cx="150" cy="108" r="2" fill="#FEF3C7" />
      {/* Tassel Fringe Brush */}
      <path
        d="M148 114 C146 122, 144 140, 142 148 C148 150, 156 150, 162 148 C160 140, 158 122, 156 114 Z"
        fill="url(#gold-tassel)"
      />
    </g>
  </svg>
);

/**
 * 3D-style SVG: Student Cohort / Female Student Scholar
 */
export const Svg3DStudentScholar: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <defs>
      <filter id="scholar-shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#3531AB" floodOpacity="0.2" />
      </filter>
      <linearGradient id="scholar-bg" x1="20" y1="20" x2="180" y2="180" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#EEF2FF" />
        <stop offset="100%" stopColor="#E0E7FF" />
      </linearGradient>
      <linearGradient id="hair-grad" x1="50" y1="40" x2="150" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4338CA" />
        <stop offset="50%" stopColor="#312E81" />
        <stop offset="100%" stopColor="#1E1B4B" />
      </linearGradient>
      <linearGradient id="skin-grad" x1="70" y1="60" x2="130" y2="130" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FED7AA" />
        <stop offset="100%" stopColor="#FDBA74" />
      </linearGradient>
      <linearGradient id="jacket-grad" x1="50" y1="130" x2="150" y2="190" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6366F1" />
        <stop offset="100%" stopColor="#3730A3" />
      </linearGradient>
      <linearGradient id="hoodie-grad" x1="80" y1="140" x2="120" y2="190" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
    </defs>

    {/* Background Circle */}
    <circle cx="100" cy="100" r="82" fill="url(#scholar-bg)" />
    <circle cx="160" cy="45" r="16" fill="#FDE68A" opacity="0.6" />
    <circle cx="35" cy="60" r="8" fill="#C7D2FE" />
    <circle cx="165" cy="140" r="10" fill="#A5B4FC" opacity="0.5" />

    {/* Floating Star */}
    <path d="M162 36L164 42L170 44L164 46L162 52L160 46L154 44L160 42Z" fill="#F59E0B" />

    {/* Character Base & Clothes */}
    <g filter="url(#scholar-shadow)">
      {/* Torso / Jacket */}
      <path
        d="M48 185 C48 148, 68 136, 100 136 C132 136, 152 148, 152 185 Z"
        fill="url(#jacket-grad)"
      />
      {/* Inner Collar & Shirt */}
      <path d="M82 140 L100 166 L118 140 Z" fill="#FFFFFF" />
      <path d="M88 148 L100 174 L112 148 Z" fill="url(#hoodie-grad)" />

      {/* Neck */}
      <rect x="90" y="112" width="20" height="26" rx="8" fill="#FB923C" opacity="0.6" />
      <rect x="91" y="110" width="18" height="24" rx="8" fill="url(#skin-grad)" />

      {/* Head / Face */}
      <ellipse cx="100" cy="85" rx="34" ry="38" fill="url(#skin-grad)" />

      {/* Hair (Behind & Crown) */}
      <path
        d="M66 85 C66 48, 134 48, 134 85 C134 105, 126 125, 126 125 C120 110, 116 112, 100 112 C84 112, 80 110, 74 125 C74 125, 66 105, 66 85 Z"
        fill="url(#hair-grad)"
      />

      {/* Cute Stylized Glasses */}
      <rect x="74" y="76" width="22" height="16" rx="6" fill="#FFFFFF" opacity="0.25" stroke="#1E1B4B" strokeWidth="2.5" />
      <rect x="104" y="76" width="22" height="16" rx="6" fill="#FFFFFF" opacity="0.25" stroke="#1E1B4B" strokeWidth="2.5" />
      <path d="M96 82 L104 82" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />

      {/* Eyes */}
      <circle cx="85" cy="84" r="3" fill="#1E1B4B" />
      <circle cx="84" cy="83" r="1" fill="#FFFFFF" />
      <circle cx="115" cy="84" r="3" fill="#1E1B4B" />
      <circle cx="114" cy="83" r="1" fill="#FFFFFF" />

      {/* Cheeks Blush */}
      <ellipse cx="75" cy="94" rx="5" ry="3" fill="#FB7185" opacity="0.6" />
      <ellipse cx="125" cy="94" rx="5" ry="3" fill="#FB7185" opacity="0.6" />

      {/* Smile */}
      <path d="M94 97 Q100 103 106 97" stroke="#1E1B4B" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* Mini Graduation Cap on Top */}
      <g transform="translate(10, -8) scale(0.65) translate(40, 20)">
        <polygon points="100,30 145,46 100,62 55,46" fill="#312E81" />
        <polygon points="100,28 145,44 100,60 55,44" fill="#4F46E5" />
        <circle cx="100" cy="44" r="4" fill="#F59E0B" />
        <path d="M100 44 Q125 50 120 70" stroke="#F59E0B" strokeWidth="2.5" fill="none" />
        <circle cx="120" cy="72" r="3" fill="#F59E0B" />
      </g>
    </g>
  </svg>
);

/**
 * 3D-style SVG: Attendance Calendar & Clock Target
 */
export const Svg3DAttendanceCalendar: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <defs>
      <filter id="cal-shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="12" stdDeviation="8" floodColor="#065F46" floodOpacity="0.2" />
      </filter>
      <filter id="badge-glow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#10B981" floodOpacity="0.35" />
      </filter>
      <linearGradient id="cal-base" x1="40" y1="40" x2="160" y2="170" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#F0FDF4" />
      </linearGradient>
      <linearGradient id="cal-header" x1="40" y1="40" x2="160" y2="80" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#10B981" />
        <stop offset="100%" stopColor="#059669" />
      </linearGradient>
      <linearGradient id="check-badge" x1="120" y1="110" x2="170" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#34D399" />
        <stop offset="100%" stopColor="#059669" />
      </linearGradient>
    </defs>

    {/* Ambient Glows */}
    <circle cx="100" cy="100" r="75" fill="#ECFDF5" />
    <circle cx="45" cy="45" r="14" fill="#A7F3D0" opacity="0.6" />
    <circle cx="165" cy="60" r="8" fill="#6EE7B7" opacity="0.5" />

    {/* 3D Calendar Body */}
    <g filter="url(#cal-shadow)">
      {/* 3D Depth back */}
      <rect x="42" y="46" width="116" height="114" rx="24" fill="#047857" />
      {/* Calendar Card Face */}
      <rect x="40" y="40" width="116" height="114" rx="22" fill="url(#cal-base)" stroke="#A7F3D0" strokeWidth="2" />

      {/* Calendar Top Header Banner */}
      <path
        d="M40 62C40 50 50 40 62 40H134C146 40 156 50 156 62V72H40V62Z"
        fill="url(#cal-header)"
      />

      {/* Calendar Metal Rings */}
      <rect x="66" y="32" width="8" height="16" rx="4" fill="#D1FAE5" stroke="#065F46" strokeWidth="1.5" />
      <rect x="122" y="32" width="8" height="16" rx="4" fill="#D1FAE5" stroke="#065F46" strokeWidth="1.5" />

      {/* Days Grid Dots & Checkmarks */}
      <g opacity="0.85">
        {/* Row 1 */}
        <circle cx="62" cy="90" r="5" fill="#10B981" />
        <circle cx="84" cy="90" r="5" fill="#10B981" />
        <circle cx="106" cy="90" r="5" fill="#10B981" />
        <circle cx="128" cy="90" r="5" fill="#34D399" />

        {/* Row 2 */}
        <circle cx="62" cy="108" r="5" fill="#10B981" />
        <circle cx="84" cy="108" r="5" fill="#10B981" />
        <circle cx="106" cy="108" r="5" fill="#059669" />
        <circle cx="128" cy="108" r="5" fill="#10B981" />

        {/* Row 3 */}
        <circle cx="62" cy="126" r="5" fill="#10B981" />
        <circle cx="84" cy="126" r="5" fill="#34D399" />
        <circle cx="106" cy="126" r="5" fill="#10B981" />
        <circle cx="128" cy="126" r="5" fill="#059669" />
      </g>
    </g>

    {/* Floating 3D Checkmark Shield Badge */}
    <g filter="url(#badge-glow)">
      <circle cx="146" cy="136" r="26" fill="url(#check-badge)" stroke="#FFFFFF" strokeWidth="4" />
      {/* Check Icon */}
      <path
        d="M136 136 L144 144 L158 128"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Highlight Glint */}
      <circle cx="138" cy="124" r="3" fill="#FFFFFF" opacity="0.7" />
    </g>
  </svg>
);

/**
 * 3D-style SVG: Daily Study Hours / Glowing Hardcover Textbook & Clock
 */
export const Svg3DStudyHours: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <defs>
      <filter id="book-shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#B45309" floodOpacity="0.25" />
      </filter>
      <filter id="clock-glow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#F59E0B" floodOpacity="0.4" />
      </filter>
      <linearGradient id="book-cover" x1="30" y1="90" x2="160" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="50%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
      <linearGradient id="book-pages" x1="40" y1="80" x2="150" y2="140" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#FEF3C7" />
      </linearGradient>
      <linearGradient id="clock-face" x1="100" y1="40" x2="160" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFBEB" />
        <stop offset="100%" stopColor="#FDE68A" />
      </linearGradient>
    </defs>

    {/* Glow Backdrop */}
    <circle cx="100" cy="100" r="75" fill="#FFFBEB" />
    <circle cx="45" cy="55" r="10" fill="#FDE68A" opacity="0.6" />
    <circle cx="160" cy="150" r="12" fill="#FDE68A" opacity="0.4" />

    {/* Floating Stars */}
    <path d="M40 45L42 50L47 52L42 54L40 59L38 54L33 52L38 50Z" fill="#F59E0B" />
    <path d="M165 40L167 45L172 47L167 49L165 54L163 49L158 47L163 45Z" fill="#D97706" />

    {/* 3D Stack of Hardcover Books */}
    <g filter="url(#book-shadow)">
      {/* Bottom Book */}
      <rect x="38" y="142" width="124" height="22" rx="6" fill="#92400E" />
      <rect x="36" y="136" width="124" height="22" rx="6" fill="#F59E0B" />
      <rect x="42" y="139" width="114" height="15" rx="3" fill="url(#book-pages)" />

      {/* Top Open Book Angle */}
      <path
        d="M32 118 C32 118, 64 124, 98 116 C132 124, 164 118, 164 118 L160 134 C160 134, 130 138, 98 130 C66 138, 36 134, 36 134 Z"
        fill="url(#book-cover)"
      />
      <path
        d="M36 112 C36 112, 66 118, 98 110 C130 118, 160 112, 160 112 L158 126 C158 126, 128 132, 98 124 C68 132, 38 126, 38 126 Z"
        fill="url(#book-pages)"
        stroke="#FDE68A"
        strokeWidth="1.5"
      />
      {/* Page Spine Divider */}
      <line x1="98" y1="110" x2="98" y2="124" stroke="#D97706" strokeWidth="2" />

      {/* Red Ribbon Bookmark */}
      <path d="M96 110 L96 138 L101 133 L106 138 L106 110 Z" fill="#EF4444" />
    </g>

    {/* Floating 3D Glowing Clock */}
    <g filter="url(#clock-glow)">
      <circle cx="132" cy="68" r="28" fill="#F59E0B" />
      <circle cx="132" cy="68" r="24" fill="url(#clock-face)" stroke="#FFFFFF" strokeWidth="3" />

      {/* Clock Hands */}
      <circle cx="132" cy="68" r="3.5" fill="#B45309" />
      <line x1="132" y1="68" x2="132" y2="52" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
      <line x1="132" y1="68" x2="145" y2="68" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />

      {/* Clock Tick Marks */}
      <circle cx="132" cy="48" r="1.5" fill="#B45309" />
      <circle cx="152" cy="68" r="1.5" fill="#B45309" />
      <circle cx="132" cy="88" r="1.5" fill="#B45309" />
      <circle cx="112" cy="68" r="1.5" fill="#B45309" />
    </g>
  </svg>
);

/**
 * 3D-style SVG: Exam Score Analytics / Target & Upward Prism Chart
 */
export const Svg3DExamAnalytics: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <defs>
      <filter id="prism-shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#4338CA" floodOpacity="0.25" />
      </filter>
      <filter id="arrow-glow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#8B5CF6" floodOpacity="0.4" />
      </filter>
      <linearGradient id="bar-1" x1="40" y1="110" x2="65" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#818CF8" />
        <stop offset="100%" stopColor="#4338CA" />
      </linearGradient>
      <linearGradient id="bar-2" x1="75" y1="80" x2="100" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#A78BFA" />
        <stop offset="100%" stopColor="#6D28D9" />
      </linearGradient>
      <linearGradient id="bar-3" x1="110" y1="50" x2="135" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#C084FC" />
        <stop offset="100%" stopColor="#7E22CE" />
      </linearGradient>
      <linearGradient id="target-gold" x1="120" y1="40" x2="175" y2="95" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
    </defs>

    {/* Glow Backdrop */}
    <circle cx="100" cy="100" r="75" fill="#F5F3FF" />
    <circle cx="45" cy="55" r="14" fill="#DDD6FE" opacity="0.6" />
    <circle cx="160" cy="140" r="8" fill="#C4B5FD" opacity="0.4" />

    {/* 3D Isometric / Orthographic Bar Columns */}
    <g filter="url(#prism-shadow)">
      {/* Base Platform */}
      <ellipse cx="100" cy="162" rx="68" ry="18" fill="#EDE9FE" stroke="#C4B5FD" strokeWidth="2" />

      {/* Bar 1 (Low) */}
      <g>
        <rect x="42" y="112" width="22" height="46" rx="6" fill="url(#bar-1)" />
        <ellipse cx="53" cy="112" rx="11" ry="5" fill="#C7D2FE" />
      </g>

      {/* Bar 2 (Medium) */}
      <g>
        <rect x="76" y="86" width="22" height="72" rx="6" fill="url(#bar-2)" />
        <ellipse cx="87" cy="86" rx="11" ry="5" fill="#DDD6FE" />
      </g>

      {/* Bar 3 (High) */}
      <g>
        <rect x="110" y="58" width="22" height="100" rx="6" fill="url(#bar-3)" />
        <ellipse cx="121" cy="58" rx="11" ry="5" fill="#F3E8FF" />
      </g>
    </g>

    {/* Dynamic Upward Trajectory Arrow */}
    <g filter="url(#arrow-glow)">
      <path
        d="M38 126 Q 80 110, 142 46"
        stroke="#10B981"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <polygon points="144,38 152,54 134,50" fill="#10B981" />
    </g>

    {/* Floating Target Bullseye Badge */}
    <g filter="url(#arrow-glow)">
      <circle cx="150" cy="74" r="22" fill="url(#target-gold)" stroke="#FFFFFF" strokeWidth="3" />
      <circle cx="150" cy="74" r="15" fill="#FFFFFF" />
      <circle cx="150" cy="74" r="8" fill="#EF4444" />
      <circle cx="150" cy="74" r="3" fill="#FFFFFF" />
    </g>
  </svg>
);

/**
 * 3D-style SVG: Trophy & Victory Cup Achievement
 */
export const Svg3DTrophyAchievement: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <defs>
      <filter id="trophy-shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#B45309" floodOpacity="0.25" />
      </filter>
      <filter id="star-sparkle" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#F59E0B" floodOpacity="0.5" />
      </filter>
      <linearGradient id="gold-cup" x1="50" y1="40" x2="150" y2="130" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="35%" stopColor="#F59E0B" />
        <stop offset="85%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
      <linearGradient id="trophy-base" x1="70" y1="130" x2="130" y2="175" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4338CA" />
        <stop offset="100%" stopColor="#1E1B4B" />
      </linearGradient>
    </defs>

    {/* Ambient Glow */}
    <circle cx="100" cy="100" r="75" fill="#FEF3C7" opacity="0.6" />
    <circle cx="160" cy="45" r="14" fill="#FDE68A" opacity="0.5" />
    <circle cx="40" cy="140" r="10" fill="#FBCFE8" opacity="0.6" />

    {/* Floating Star Sparks */}
    <path d="M160 40L163 48L171 51L163 54L160 62L157 54L149 51L157 48Z" fill="#F59E0B" filter="url(#star-sparkle)" />
    <path d="M38 48L40 54L46 56L40 58L38 64L36 58L30 56L36 54Z" fill="#EC4899" />
    <path d="M165 130L167 134L171 135L167 137L165 141L163 137L159 135L163 134Z" fill="#F59E0B" />

    {/* 3D Trophy Cup */}
    <g filter="url(#trophy-shadow)">
      {/* Handles */}
      <path
        d="M62 60 C38 60, 38 98, 68 102"
        stroke="url(#gold-cup)"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M138 60 C162 60, 162 98, 132 102"
        stroke="url(#gold-cup)"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />

      {/* Main Cup Body */}
      <path
        d="M60 48 H140 V84 C140 110, 120 124, 100 124 C80 124, 60 110, 60 84 Z"
        fill="url(#gold-cup)"
      />
      {/* Cup Rim Highlight */}
      <ellipse cx="100" cy="48" rx="40" ry="8" fill="#FEF08A" />
      <ellipse cx="100" cy="49" rx="34" ry="5.5" fill="#D97706" />

      {/* Cup Stem */}
      <path d="M92 122 H108 V140 H92 Z" fill="#D97706" />
      <ellipse cx="100" cy="140" rx="16" ry="5" fill="#F59E0B" />

      {/* Trophy Solid Pedestal */}
      <path
        d="M72 144 H128 L134 168 H66 Z"
        fill="url(#trophy-base)"
      />
      <rect x="62" y="166" width="76" height="8" rx="4" fill="#1E1B4B" />

      {/* Pedestal Gold Plaque */}
      <rect x="80" y="149" width="40" height="13" rx="3" fill="#FBBF24" stroke="#FEF08A" strokeWidth="1" />
      <circle cx="100" cy="155.5" r="3" fill="#B45309" />

      {/* Star Emblem on Cup */}
      <path d="M100 70 L103 78 L111 80 L105 85 L107 93 L100 89 L93 93 L95 85 L89 80 L97 78 Z" fill="#FFFFFF" opacity="0.9" />
    </g>
  </svg>
);

/**
 * 3D-style SVG: At-Risk Academic Warning & Lifebuoy
 */
export const Svg3DWarningShield: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <defs>
      <filter id="warn-shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#BE123C" floodOpacity="0.25" />
      </filter>
      <linearGradient id="shield-grad" x1="40" y1="30" x2="160" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FB7185" />
        <stop offset="50%" stopColor="#E11D48" />
        <stop offset="100%" stopColor="#9F1239" />
      </linearGradient>
    </defs>

    {/* Ambient Glow */}
    <circle cx="100" cy="100" r="75" fill="#FFE4E6" />
    <circle cx="155" cy="50" r="12" fill="#FECDD3" />
    <circle cx="45" cy="140" r="10" fill="#FDA4AF" opacity="0.6" />

    {/* 3D Shield Badge */}
    <g filter="url(#warn-shadow)">
      {/* 3D Base Thickness */}
      <path
        d="M100 36 L154 58 V106 C154 138, 128 162, 100 172 C72 162, 46 138, 46 106 V58 Z"
        fill="#881337"
      />
      {/* Main Shield Face */}
      <path
        d="M100 32 L154 54 V102 C154 134, 128 158, 100 168 C72 158, 46 134, 46 102 V54 Z"
        fill="url(#shield-grad)"
        stroke="#FECDD3"
        strokeWidth="2"
      />

      {/* Inner Accent Ring */}
      <path
        d="M100 44 L142 62 V100 C142 126, 122 146, 100 154 C78 146, 58 126, 58 100 V62 Z"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        opacity="0.4"
        fill="none"
      />

      {/* Exclamation Mark (3D Spherical) */}
      <g>
        <rect x="94" y="66" width="12" height="42" rx="6" fill="#FFFFFF" />
        <circle cx="100" cy="124" r="7" fill="#FFFFFF" />
        <circle cx="98" cy="122" r="2.5" fill="#FECDD3" />
      </g>
    </g>
  </svg>
);

/**
 * 3D-style SVG: Large Banner Hero Educational Composition
 */
export const Svg3DHeroBanner: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 400 300"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <defs>
      <filter id="hero-big-shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="16" stdDeviation="14" floodColor="#1E1B4B" floodOpacity="0.3" />
      </filter>
      <linearGradient id="hero-grad-main" x1="50" y1="50" x2="350" y2="280" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#818CF8" />
        <stop offset="50%" stopColor="#4F46E5" />
        <stop offset="100%" stopColor="#312E81" />
      </linearGradient>
      <linearGradient id="gold-bright" x1="100" y1="20" x2="300" y2="200" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="50%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
    </defs>

    {/* Background Decorative Rings */}
    <circle cx="200" cy="150" r="120" fill="#EEF2FF" opacity="0.3" />
    <circle cx="320" cy="70" r="45" fill="#FDE68A" opacity="0.3" />
    <circle cx="80" cy="220" r="35" fill="#A7F3D0" opacity="0.25" />

    {/* Floating Stars & Confetti */}
    <path d="M330 50L334 62L346 66L334 70L330 82L326 70L314 66L326 62Z" fill="#F59E0B" />
    <path d="M70 70L73 78L81 81L73 84L70 92L67 84L59 81L67 78Z" fill="#818CF8" />
    <path d="M350 200L352 206L358 208L352 210L350 216L348 210L342 208L348 206Z" fill="#34D399" />

    {/* Stack of 3D Books (Base) */}
    <g filter="url(#hero-big-shadow)">
      {/* Book 1 */}
      <rect x="90" y="210" width="220" height="34" rx="8" fill="#1E1B4B" />
      <rect x="85" y="202" width="220" height="34" rx="8" fill="#3B82F6" />
      <rect x="95" y="207" width="200" height="24" rx="4" fill="#F8FAFC" />

      {/* Book 2 */}
      <rect x="110" y="174" width="180" height="32" rx="8" fill="#B45309" />
      <rect x="106" y="168" width="180" height="32" rx="8" fill="#F59E0B" />
      <rect x="114" y="173" width="162" height="22" rx="4" fill="#FEF3C7" />
    </g>

    {/* Center 3D Graduation Cap with Golden Flare */}
    <g filter="url(#hero-big-shadow)">
      {/* Base */}
      <path
        d="M140 120 C140 120 140 165 200 165 C260 165 260 120 260 120 L200 138 L140 120 Z"
        fill="#1E1B4B"
      />
      {/* Diamond Board */}
      <polygon points="200,60 305,98 200,136 95,98" fill="#312E81" />
      <polygon points="200,54 305,92 200,130 95,92" fill="url(#hero-grad-main)" />

      {/* Center Gold Pin */}
      <ellipse cx="200" cy="92" rx="10" ry="6" fill="#FEF08A" />

      {/* Tassel */}
      <path
        d="M200 92 C230 92, 275 105, 270 140"
        stroke="url(#gold-bright)"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="270" cy="142" r="7" fill="#F59E0B" />
      <path
        d="M265 148 C262 160, 258 185, 256 195 C264 198, 276 198, 284 195 C282 185, 278 160, 275 148 Z"
        fill="url(#gold-bright)"
      />
    </g>

    {/* Floating Trophy on Right */}
    <g transform="translate(180, 0) scale(0.65)" filter="url(#hero-big-shadow)">
      <Svg3DTrophyAchievement />
    </g>

    {/* Floating Analytics Target on Left */}
    <g transform="translate(-30, 10) scale(0.65)" filter="url(#hero-big-shadow)">
      <Svg3DExamAnalytics />
    </g>
  </svg>
);

/**
 * 3D-style SVG: Data Quality & Database Cleanliness
 */
export const Svg3DDataQuality: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <defs>
      <filter id="data-shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#1E1B4B" floodOpacity="0.2" />
      </filter>
      <linearGradient id="cylinder-grad" x1="40" y1="40" x2="160" y2="160" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="50%" stopColor="#0284C7" />
        <stop offset="100%" stopColor="#0369A1" />
      </linearGradient>
    </defs>

    {/* Ambient Glow */}
    <circle cx="100" cy="100" r="75" fill="#F0F9FF" />
    <circle cx="160" cy="50" r="12" fill="#BAE6FD" opacity="0.6" />

    {/* 3D Database Cylinders */}
    <g filter="url(#data-shadow)">
      {/* Bottom Disk */}
      <path d="M50 120 V145 C50 160, 150 160, 150 145 V120 Z" fill="#075985" />
      <ellipse cx="100" cy="120" rx="50" ry="16" fill="url(#cylinder-grad)" />

      {/* Middle Disk */}
      <path d="M50 85 V110 C50 125, 150 125, 150 110 V85 Z" fill="#0284C7" />
      <ellipse cx="100" cy="85" rx="50" ry="16" fill="#38BDF8" />

      {/* Top Disk */}
      <path d="M50 50 V75 C50 90, 150 90, 150 75 V50 Z" fill="#0369A1" />
      <ellipse cx="100" cy="50" rx="50" ry="16" fill="#7DD3FC" />
      <ellipse cx="100" cy="48" rx="44" ry="13" fill="#E0F2FE" />
    </g>

    {/* Holographic Verification Shield & Sparkles */}
    <g>
      <circle cx="145" cy="135" r="24" fill="#10B981" stroke="#FFFFFF" strokeWidth="3" />
      <path d="M136 135 L143 142 L155 128" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
);
