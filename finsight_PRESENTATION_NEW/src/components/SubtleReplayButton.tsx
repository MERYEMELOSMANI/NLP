import React from 'react';
import { RotateCw } from 'lucide-react';

interface SubtleReplayButtonProps {
  onClick: () => void;
  label: string;
  theme?: 'dark' | 'light';
  className?: string;
}

/**
 * Discreet corner trigger: hidden at rest (opacity-0), fades in smoothly on parent `.group` hover or keyboard focus.
 */
export const SubtleReplayButton: React.FC<SubtleReplayButtonProps> = ({
  onClick,
  label,
  theme = 'dark',
  className = '',
}) => {
  const isLight = theme === 'light';
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`inline-flex items-center justify-center w-7 h-7 rounded-full border transition-all duration-200 opacity-0 group-hover:opacity-75 hover:!opacity-100 focus-visible:opacity-100 shrink-0 ${
        isLight
          ? 'border-[#d0cbe0] bg-white/90 text-[#5934b5] hover:border-[#6144c2] hover:bg-white'
          : 'border-white/15 bg-[#1a1826]/90 text-[#cfcbe0] hover:border-[#d5ff60] hover:text-[#d5ff60]'
      } ${className}`}
    >
      <RotateCw className="w-3.5 h-3.5" />
    </button>
  );
};
