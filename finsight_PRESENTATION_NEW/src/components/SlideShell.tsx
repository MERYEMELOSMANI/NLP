import React from 'react';

interface SlideShellProps {
  stepBadge?: string;
  question: string;
  title: React.ReactNode;
  headerRight?: React.ReactNode;
  onStepClick?: () => void;
  theme?: 'dark' | 'light' | 'lilac';
  children: React.ReactNode;
}

/**
 * Full-height 16:9 presentation slide frame:
 * Row 1 (auto): consistent anchored step tag, guiding question, main title, and optional controls.
 * Row 2 (minmax(0, 1fr)): stage expands smoothly to fill all remaining screen space cleanly.
 */
export const SlideShell: React.FC<SlideShellProps> = ({
  stepBadge,
  question,
  title,
  headerRight,
  onStepClick,
  theme = 'dark',
  children,
}) => {
  const badgeCls =
    theme === 'light'
      ? 'border-[#c5bfd6] bg-white text-[#5934b5] hover:border-[#5934b5]'
      : theme === 'lilac'
      ? 'border-[#8f7bc0] bg-[#dfd4ff] text-[#3b2273] hover:bg-[#d2c3ff]'
      : 'border-[#454057] bg-[#181624] text-[#b5a7ff] hover:border-[#b5a7ff]';

  const questionCls =
    theme === 'light'
      ? 'text-[#4a4559]'
      : theme === 'lilac'
      ? 'text-[#2c1a54]'
      : 'text-[#d6d2e6]';

  const titleCls =
    theme === 'light'
      ? 'text-[#181622]'
      : theme === 'lilac'
      ? 'text-[#1f163c]'
      : 'text-white';

  return (
    <div className="min-h-full lg:h-full w-full max-w-[1620px] mx-auto px-6 sm:px-10 lg:px-14 py-3.5 lg:py-5 2xl:py-6 grid grid-rows-[auto_minmax(0,1fr)] gap-3 lg:gap-4 2xl:gap-5">
      <header className="flex flex-col gap-1.5 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            {stepBadge &&
              (onStepClick ? (
                <button
                  type="button"
                  onClick={onStepClick}
                  className={`px-3 py-1 rounded-sm border slide-tech font-semibold transition-colors whitespace-nowrap shrink-0 ${badgeCls}`}
                >
                  {stepBadge}
                </button>
              ) : (
                <span
                  className={`px-3 py-1 rounded-sm border slide-tech font-semibold whitespace-nowrap shrink-0 ${badgeCls}`}
                >
                  {stepBadge}
                </span>
              ))}
            <span className={`slide-label font-medium truncate ${questionCls}`}>
              {question}
            </span>
          </div>

          {headerRight && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {headerRight}
            </div>
          )}
        </div>

        <h2 className={`slide-title font-bold [text-wrap:balance] m-0 ${titleCls}`}>
          {title}
        </h2>
      </header>

      <div className="w-full min-h-0 flex flex-col justify-center">
        {children}
      </div>
    </div>
  );
};
