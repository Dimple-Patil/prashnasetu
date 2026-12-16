import React from 'react';

interface PrashnaSetuLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const PrashnaSetuLogo: React.FC<PrashnaSetuLogoProps> = ({
  size = 'md',
}) => {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  };

  return (
    <div
      className={`relative rounded-xl flex items-center justify-center select-none shrink-0 shadow-md ${sizeMap[size]} bg-gradient-to-tr from-amber-600 via-orange-500 to-amber-400 text-slate-950 border border-amber-300/50 p-1.5`}
      title="PrashnaSetu • प्रश्नसेतू"
    >
      {/* Subtle glossy glass glow */}
      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/25 via-transparent to-black/10 pointer-events-none" />

      {/* Pure Vector Path for Marathi Devanagari 'प' with Setu bridge motif */}
      <svg
        viewBox="0 0 32 32"
        className="w-full h-full text-slate-950 drop-shadow-xs"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Top Shirorekha (Headline) */}
        <line
          x1="6"
          y1="8"
          x2="26"
          y2="8"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Right Vertical Stem */}
        <line
          x1="21"
          y1="8"
          x2="21"
          y2="23"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Marathi 'प' loop/cup connecting to stem */}
        <path
          d="M10 8V15.5C10 18.5 12.5 20.2 16 20.2H21"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Stylized Setu (Bridge Arch) underneath */}
        <path
          d="M6 26.5C11 23.5 21 23.5 26 26.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Bridge pillars */}
        <circle cx="11" cy="27" r="0.9" fill="currentColor" />
        <circle cx="16" cy="26" r="0.9" fill="currentColor" />
        <circle cx="21" cy="27" r="0.9" fill="currentColor" />
      </svg>
    </div>
  );
};
