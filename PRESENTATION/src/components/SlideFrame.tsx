import React from 'react';

interface SlideFrameProps {
  chapterLabel: string;
  title: string;
  subtitle?: string;
  slideNum?: string;
  dark?: boolean;
  children: React.ReactNode;
}

export function SlideFrame({
  chapterLabel,
  title,
  subtitle,
  slideNum,
  dark = false,
  children,
}: SlideFrameProps) {
  return (
    <section
      aria-label={title}
      className={`slide-enter w-full rounded-2xl transition-colors ${
        dark
          ? 'bg-[#0A1628] text-white ring-1 ring-white/12 shadow-[0_24px_60px_-15px_rgba(4,12,24,0.65)] deck-dark-grid'
          : 'bg-white text-[#0A1628] ring-1 ring-[#0A1628]/8 shadow-[0_20px_50px_-18px_rgba(10,22,40,0.14)]'
      }`}
    >
      {/* Top 3px architectural accent line */}
      <div
        aria-hidden="true"
        className={`h-[3px] w-full rounded-t-2xl ${
          dark
            ? 'bg-gradient-to-r from-[#34D399] via-[#0D9488] to-[#1D4ED8]'
            : 'bg-gradient-to-r from-[#0D9488] via-[#0284C7] to-[#0A1628]'
        }`}
      />

      <div className="p-5 sm:p-6 lg:px-9 lg:py-6 flex flex-col justify-between gap-4 lg:min-h-[540px]">
        <header
          className={`pb-3 border-b flex flex-col lg:flex-row lg:items-end justify-between gap-3 ${
            dark ? 'border-white/12' : 'border-slate-200/80'
          }`}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 text-xs font-semibold">
              {slideNum && (
                <span
                  className={`font-mono tabular-nums ${
                    dark ? 'text-[#34D399]' : 'text-[#0D9488]'
                  }`}
                >
                  {slideNum}
                </span>
              )}
              {slideNum && (
                <span aria-hidden="true" className={dark ? 'text-white/25' : 'text-slate-300'}>
                  ·
                </span>
              )}
              <span className={dark ? 'text-[#34D399]' : 'text-[#0D9488]'}>
                {chapterLabel}
              </span>
            </div>
            <h1
              className={`font-display text-2xl sm:text-[1.75rem] lg:text-[1.95rem] font-bold leading-[1.12] tracking-[-0.025em] max-w-4xl ${
                dark ? 'text-white' : 'text-[#0A1628]'
              }`}
            >
              {title}
            </h1>
          </div>

          {subtitle && (
            <p
              className={`text-xs sm:text-[13px] max-w-sm leading-relaxed ${
                dark ? 'text-slate-300' : 'text-slate-500'
              }`}
            >
              {subtitle}
            </p>
          )}
        </header>

        <div className="flex-1 flex flex-col justify-center gap-4">{children}</div>
      </div>
    </section>
  );
}
