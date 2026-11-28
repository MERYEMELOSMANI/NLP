import React from 'react';
import { SlideTheme } from '../data/presentationData';

interface WhatWeDidBannerProps {
  stepLabel: string;
  summary: string;
  theme: SlideTheme;
}

export const WhatWeDidBanner: React.FC<WhatWeDidBannerProps> = ({
  stepLabel,
  summary,
  theme,
}) => {
  const isDark = theme === 'dark';
  const isLilac = theme === 'lilac';

  const borderClass = isDark
    ? 'border-white/10 text-[#d4d0e2]'
    : isLilac
    ? 'border-[#8f7bc0]/45 text-[#2d1e52]'
    : 'border-[#dcd8e8] text-[#464254]';

  const labelClass = isDark
    ? 'text-[#d5ff60]'
    : isLilac
    ? 'text-[#452a81]'
    : 'text-[#6144c2]';

  return (
    <div
      className={`border-b pb-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs sm:text-sm ${borderClass}`}
    >
      <span
        className={`font-mono-code text-[11px] font-semibold uppercase tracking-wider shrink-0 ${labelClass}`}
      >
        Ce qu&apos;on a fait · {stepLabel} :
      </span>
      <span className="leading-snug">{summary}</span>
    </div>
  );
};
