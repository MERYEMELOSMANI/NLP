import React, { useEffect, useState } from 'react';
import { Play, RotateCcw, Terminal } from 'lucide-react';
import { CodeLineToken } from './CodeBlock';

export interface LiveCodeStep {
  lineIndex: number;
  log: string;
  status?: 'info' | 'warn' | 'ok';
}

interface LiveCodeRunnerProps {
  title: string;
  lines: readonly (readonly CodeLineToken[])[];
  steps: readonly LiveCodeStep[];
  runLabel?: string;
  compact?: boolean;
  autoResetKey?: string;
}

const TOKEN_CLASSES: Record<NonNullable<CodeLineToken['type']>, string> = {
  plain: 'text-[#e8e5f4]',
  kw: 'text-[#c2a9ff]',
  fn: 'text-[#9bd7ff]',
  str: 'text-[#d0f296]',
  num: 'text-[#ffcd84]',
  comment: 'text-[#9e96b2]',
};

export const LiveCodeRunner: React.FC<LiveCodeRunnerProps> = ({
  title,
  lines,
  steps,
  runLabel = 'Exécuter',
  compact = false,
  autoResetKey,
}) => {
  const [running, setRunning] = useState(false);
  const [visibleCount, setVisibleCount] = useState<number>(steps.length);

  // Reset to clean full output whenever input key changes so user sees updated live values immediately
  useEffect(() => {
    setRunning(false);
    setVisibleCount(steps.length);
  }, [autoResetKey, steps.length]);

  useEffect(() => {
    if (!running) return;
    if (visibleCount >= steps.length) {
      setRunning(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisibleCount((c) => c + 1);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [running, visibleCount, steps.length]);

  const handleRun = () => {
    setVisibleCount(1);
    setRunning(true);
  };

  const handleReset = () => {
    setRunning(false);
    setVisibleCount(0);
  };

  const activeLine =
    running && visibleCount > 0 && visibleCount <= steps.length
      ? steps[visibleCount - 1].lineIndex
      : -1;

  const shownLogs = steps.slice(0, visibleCount);

  return (
    <div className="keep-dark rounded-lg border border-[#383447] bg-[#13121b] overflow-hidden text-left flex flex-col shadow-md">
      {/* Header bar */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-[#1c1a27] border-b border-[#322e42]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="px-1.5 py-0.5 rounded-sm bg-[#d7c9ff] text-[#261b3a] font-mono-code text-[10px] font-bold shrink-0">
            Py
          </span>
          <span className="font-mono-code text-xs text-[#e6e1f5] truncate">
            {title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleRun}
            disabled={running}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#d5ff60] hover:bg-[#e4ff94] disabled:opacity-60 text-[#141a0d] font-mono-code text-[11px] font-bold transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-3 h-3 fill-current" />
            {running ? 'En cours...' : runLabel}
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Effacer la console"
            className="p-1 rounded-sm border border-[#3e3952] text-[#bcbacb] hover:text-white hover:border-[#b5a7ff] transition-colors shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Code lines with live execution line highlight */}
      <pre
        className={`m-0 overflow-x-auto font-mono-code ${
          compact ? 'p-2.5 text-[11px] sm:text-xs leading-5' : 'p-3.5 text-xs leading-6'
        }`}
      >
        <code>
          {lines.map((tokens, lineIdx) => {
            const isHighlighted = activeLine === lineIdx;
            return (
              <div
                key={lineIdx}
                className={`flex gap-3 px-1.5 rounded-xs transition-colors ${
                  isHighlighted ? 'bg-[#28331c]' : ''
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`select-none w-4 text-right shrink-0 ${
                    isHighlighted ? 'text-[#d5ff60] font-bold' : 'text-[#6e6782]'
                  }`}
                >
                  {lineIdx + 1}
                </span>
                <span className="whitespace-pre-wrap break-words">
                  {tokens.map((tok, tokIdx) => (
                    <span key={tokIdx} className={TOKEN_CLASSES[tok.type ?? 'plain']}>
                      {tok.text}
                    </span>
                  ))}
                </span>
              </div>
            );
          })}
        </code>
      </pre>

      {/* Live Simulated Console Output */}
      <div className="border-t border-[#2d293b] bg-[#0b0a10] px-3.5 py-2.5 font-mono-code text-[11px] leading-relaxed">
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#9e96b2] mb-1">
          <Terminal className="w-3 h-3 text-[#d5ff60]" />
          <span>Résultat Python en direct</span>
        </div>
        {shownLogs.length === 0 ? (
          <div className="text-[#78708d] italic">
            Cliquez sur &quot;{runLabel}&quot; pour lancer la simulation...
          </div>
        ) : (
          <div className="space-y-0.5" aria-live="polite">
            {shownLogs.map((step, i) => (
              <div
                key={`${i}-${step.log}`}
                className={
                  step.status === 'warn'
                    ? 'text-amber-300'
                    : step.status === 'ok'
                    ? 'text-[#d5ff60] font-semibold'
                    : 'text-[#d8d4e8]'
                }
              >
                &gt;&gt;&gt; {step.log}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
