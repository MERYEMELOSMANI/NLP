import React, { useMemo, useState } from 'react';
import {
  ExternalLink,
  X,
  Sparkles,
  GitBranch,
  Database,
  Globe,
  Laptop,
  AlertCircle,
} from 'lucide-react';
import {
  CLASSIFIER_LABELS,
  GENAI_PRESCRIPTIVE_CASES,
  MODEL_BENCHMARKS,
} from '../../data/presentationData';
import {
  ATTENTION_TOKENS,
  CONFUSION_MATRIX,
  MATRIX_LABELS_LONG,
  MATRIX_LABELS_SHORT,
  computeAttentionWeights,
  formatFrNumber,
  formatFrPercent,
  getAllClassPerformance,
  getConfusionCellMetrics,
} from '../../utils/nlpEngine';
import { LiveCodeRunner, LiveCodeStep } from '../LiveCodeRunner';
import { WhatWeDidBanner } from '../WhatWeDidBanner';

interface JumpProps {
  onJump: (index: number) => void;
}

export const BenchmarkSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [metricIdx, setMetricIdx] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'models' | 'perClass'>('models');

  const currentMetric = MODEL_BENCHMARKS[metricIdx];
  const classPerf = useMemo(() => getAllClassPerformance(), []);

  const formatMetric = (v: number, isAcc: boolean) =>
    isAcc ? formatFrPercent(v * 100, 2) : v.toFixed(4).replace('.', ',');

  const isAccuracy = metricIdx === 1;

  return (
    <div className="w-full max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 py-5 flex flex-col justify-center gap-4 min-h-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 font-mono-code text-xs uppercase tracking-wider text-[#575366]">
          <button
            type="button"
            onClick={() => onJump(1)}
            className="px-2 py-0.5 rounded-sm border border-[#c9c6d3] text-[#6144c2] hover:border-[#6144c2] transition-colors whitespace-nowrap shrink-0"
          >
            Étape 05 / 06
          </button>
          <span>Comparaison des 3 modèles · 3 994 tests</span>
        </div>

        <div
          role="group"
          aria-label="Vue des scores"
          className="inline-flex border border-[#c9c6d3] rounded-sm p-0.5 bg-white"
        >
          <button
            type="button"
            aria-pressed={viewMode === 'models'}
            onClick={() => setViewMode('models')}
            className={`px-3 py-1.5 text-xs font-mono-code rounded-sm transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'models'
                ? 'bg-[#181622] text-white font-semibold'
                : 'text-[#575366] hover:text-[#181622]'
            }`}
          >
            3 Modèles
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'perClass'}
            onClick={() => setViewMode('perClass')}
            className={`px-3 py-1.5 text-xs font-mono-code rounded-sm transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'perClass'
                ? 'bg-[#181622] text-white font-semibold'
                : 'text-[#575366] hover:text-[#181622]'
            }`}
          >
            Par service (SVM)
          </button>
        </div>
      </div>

      <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-[#181622] [text-wrap:balance]">
        Linear SVM gagne avec <span className="text-[#6144c2]">89,73 %.</span>
      </h2>

      <WhatWeDidBanner
        stepLabel="Comparaison"
        summary="On teste 3 modèles sur les 3 994 mêmes messages. Linear SVM est le meilleur."
        theme="light"
      />

      {viewMode === 'models' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 rounded-lg border border-[#c9c6d3] bg-white p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display font-bold text-base text-[#181622]">
                Les 3 scores côte à côte
              </h3>
              <div className="flex items-center gap-3 text-[11px] font-mono-code">
                <span className="flex items-center gap-1 text-[#181622]">
                  <span className="w-2.5 h-2.5 bg-[#483393] inline-block" /> SVM
                </span>
                <span className="flex items-center gap-1 text-[#575366]">
                  <span className="w-2.5 h-2.5 bg-[#8e74c8] inline-block" /> LogReg
                </span>
                <span className="flex items-center gap-1 text-[#575366]">
                  <span className="w-2.5 h-2.5 bg-[#d97706] inline-block" /> NaiveB
                </span>
              </div>
            </div>

            <svg viewBox="0 0 460 190" className="w-full h-auto" role="img" aria-label="Comparaison des 3 modèles">
              {[0.65, 0.75, 0.85, 0.95].map((tick) => {
                const y = 158 - ((tick - 0.6) / 0.38) * 135;
                return (
                  <g key={tick}>
                    <line x1="38" y1={y} x2="445" y2={y} stroke="#e8e5f0" strokeDasharray="3 3" />
                    <text x="32" y={y + 4} textAnchor="end" className="fill-[#575366] text-[10px] font-mono">
                      {tick.toFixed(2).replace('.', ',')}
                    </text>
                  </g>
                );
              })}

              {MODEL_BENCHMARKS.map((m, groupIdx) => {
                const gx = 68 + groupIdx * 132;
                const colors = ['#483393', '#8e74c8', '#d97706'];
                return (
                  <g
                    key={m.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Choisir la métrique ${m.name}`}
                    className="cursor-pointer"
                    onClick={() => setMetricIdx(m.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setMetricIdx(m.id);
                      }
                    }}
                  >
                    {m.values.map((val, bIdx) => {
                      const h = Math.max(8, ((val - 0.6) / 0.38) * 135);
                      const y = 158 - h;
                      const x = gx + bIdx * 28;
                      return (
                        <g key={bIdx}>
                          <rect
                            x={x}
                            y={y}
                            width="22"
                            height={h}
                            rx="2"
                            fill={colors[bIdx]}
                            opacity={metricIdx === m.id ? 1 : 0.72}
                          />
                          {bIdx === 0 && (
                            <text
                              x={x + 11}
                              y={y - 5}
                              textAnchor="middle"
                              className="fill-[#483393] text-[10px] font-mono font-bold"
                            >
                              {val.toFixed(2).replace('.', ',')}
                            </text>
                          )}
                        </g>
                      );
                    })}
                    <text
                      x={gx + 39}
                      y={178}
                      textAnchor="middle"
                      className={`text-[11px] font-mono ${
                        metricIdx === m.id ? 'fill-[#181622] font-bold' : 'fill-[#575366]'
                      }`}
                    >
                      {m.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="lg:col-span-6 rounded-lg bg-[#2e1e4c] text-white p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                role="group"
                aria-label="Choisir un score"
                className="inline-flex border border-white/20 rounded-sm p-0.5 bg-[#201438]"
              >
                {MODEL_BENCHMARKS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={metricIdx === m.id}
                    onClick={() => setMetricIdx(m.id)}
                    className={`px-2.5 py-1 text-xs font-mono-code rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                      metricIdx === m.id
                        ? 'bg-[#d5ff60] text-[#141a0d] font-bold'
                        : 'text-[#dcd4f5] hover:text-white'
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
              <span className="font-mono-code text-xl font-extrabold text-[#d5ff60] tabular-nums">
                {formatMetric(currentMetric.values[0], isAccuracy)}
              </span>
            </div>

            <div className="space-y-3">
              {CLASSIFIER_LABELS.map((label, idx) => {
                const val = currentMetric.values[idx];
                const barColors = ['bg-[#d5ff60]', 'bg-[#b5a7ff]', 'bg-amber-400'];
                return (
                  <div key={label}>
                    <div className="flex items-baseline justify-between text-xs mb-1">
                      <span className={idx === 0 ? 'font-bold text-white' : 'text-[#dcd4f5]'}>
                        {label}
                      </span>
                      <strong className="font-mono-code tabular-nums text-white">
                        {formatMetric(val, isAccuracy)}
                      </strong>
                    </div>
                    <div className="h-3 w-full rounded-xs bg-white/15 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${barColors[idx]}`}
                        style={{ width: `${val * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-white/15 flex items-center justify-between gap-3 text-xs text-[#e4ddff]">
              <span>{currentMetric.desc}</span>
              <span className="font-mono-code text-[11px] text-[#d5ff60] hidden sm:inline">
                {currentMetric.title}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-[#c9c6d3] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="font-display font-bold text-lg text-[#181622]">
              Score F1 par service (Linear SVM)
            </h3>
            <span className="font-mono-code text-xs text-[#6144c2] tabular-nums">
              F1-Macro : 0,8515 · Réussite : 89,73 %
            </span>
          </div>
          <div className="space-y-3">
            {classPerf.map((row) => (
              <div key={row.label} className="grid grid-cols-12 items-center gap-3 text-xs sm:text-sm">
                <div className="col-span-5 sm:col-span-4 font-semibold text-[#181622] truncate">
                  {row.label}
                </div>
                <div className="col-span-5 sm:col-span-6 h-4 bg-[#e8e5f0] rounded-xs overflow-hidden">
                  <div
                    className={`h-full ${row.f1Reported < 0.75 ? 'bg-[#d97706]' : 'bg-[#483393]'}`}
                    style={{ width: `${row.f1Reported * 100}%` }}
                  />
                </div>
                <div className="col-span-2 text-right font-mono-code font-bold tabular-nums text-[#181622]">
                  {row.f1Reported.toFixed(2).replace('.', ',')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const ConfusionSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [diagView, setDiagView] = useState<'matrix' | 'flow'>('matrix');
  const [matrixMode, setMatrixMode] = useState<'n' | 'p'>('n');
  const [selectedCell, setSelectedCell] = useState<[number, number]>([2, 3]);

  const [selRow, selCol] = selectedCell;
  const cellMetrics = useMemo(
    () => getConfusionCellMetrics(selRow, selCol),
    [selRow, selCol]
  );
  const classPerf = useMemo(() => getAllClassPerformance(), []);
  const selectedClassPerf = classPerf[selRow];

  const flowBands = useMemo(() => {
    const row = CONFUSION_MATRIX[selRow];
    const total = row.reduce((a, b) => a + b, 0);
    const scale = 115 / total;
    let sourceY = 65;
    let targetY = 18;
    return row.map((count, colIdx) => {
      const h = Math.max(2, count * scale);
      const mid = targetY + h / 2;
      const isDiag = colIdx === selRow;
      const path = `M18 ${sourceY} C128 ${sourceY} 220 ${targetY} 310 ${targetY} v${h} C220 ${
        targetY + h
      } 128 ${sourceY + h} 18 ${sourceY + h} Z`;
      const band = {
        colIdx,
        count,
        h,
        mid,
        targetY,
        isDiag,
        fill: isDiag ? '#d5ff60' : '#9684d3',
        path,
        destLabel: MATRIX_LABELS_LONG[colIdx].en,
      };
      sourceY += h;
      targetY += h + 26;
      return band;
    });
  }, [selRow]);

  return (
    <div className="w-full max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 py-5 flex flex-col justify-center gap-4 min-h-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 font-mono-code text-xs uppercase tracking-wider text-[#bcbacb]">
          <button
            type="button"
            onClick={() => onJump(1)}
            className="px-2 py-0.5 rounded-sm border border-[#454057] text-[#b5a7ff] hover:border-[#b5a7ff] transition-colors whitespace-nowrap shrink-0"
          >
            Étape 05 / 06
          </button>
          <span>Tableau des erreurs · 3 994 tests</span>
        </div>

        <div
          role="group"
          aria-label="Affichage des erreurs"
          className="inline-flex border border-[#3c394b] rounded-sm p-0.5 bg-[#161522]"
        >
          <button
            type="button"
            aria-pressed={diagView === 'matrix'}
            onClick={() => setDiagView('matrix')}
            className={`px-3 py-1.5 text-xs font-mono-code rounded-sm transition-colors whitespace-nowrap shrink-0 ${
              diagView === 'matrix'
                ? 'bg-[#f2f1f5] text-[#14131c] font-semibold'
                : 'text-[#bcbacb] hover:text-white'
            }`}
          >
            Tableau 5×5
          </button>
          <button
            type="button"
            aria-pressed={diagView === 'flow'}
            onClick={() => setDiagView('flow')}
            className={`px-3 py-1.5 text-xs font-mono-code rounded-sm transition-colors whitespace-nowrap shrink-0 ${
              diagView === 'flow'
                ? 'bg-[#f2f1f5] text-[#14131c] font-semibold'
                : 'text-[#bcbacb] hover:text-white'
            }`}
          >
            Parcours visuel
          </button>
        </div>
      </div>

      <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-white [text-wrap:balance]">
        Où le modèle <span className="text-[#b5a7ff]">se trompe-t-il ?</span>
      </h2>

      <WhatWeDidBanner
        stepLabel="Erreurs"
        summary="Mortgage (0,94) et Debt collection (0,92) sont très forts ; 53/54 confusions entre Credit reporting et Debt collection."
        theme="dark"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 rounded-lg border border-[#3a364b] bg-[#161522] p-4 sm:p-5">
          {diagView === 'flow' ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <label className="flex items-center gap-2 font-mono-code text-xs text-[#d8d4e8]">
                  <span>Vrai service :</span>
                  <select
                    value={selRow}
                    onChange={(e) => {
                      const nextRow = Number(e.target.value);
                      setSelectedCell([nextRow, nextRow]);
                    }}
                    className="rounded-sm border border-[#5a5172] bg-[#211e2d] text-white px-2.5 py-1 text-xs"
                  >
                    {MATRIX_LABELS_LONG.map((meta, idx) => (
                      <option key={meta.en} value={idx}>
                        {meta.en}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="font-mono-code text-[11px] text-[#bcbacb]">
                  Cliquer un flux
                </span>
              </div>

              <svg
                viewBox="0 0 590 250"
                className="w-full h-auto max-h-[260px]"
                role="img"
                aria-label={`Parcours pour ${MATRIX_LABELS_LONG[selRow].en}`}
              >
                <text x={10} y={40} className="fill-[#e4ddff] font-display font-bold text-[26px]">
                  {formatFrNumber(cellMetrics.rowTotal)}
                </text>
                <text x={10} y={56} className="fill-[#b9b1ca] font-mono text-[11px]">
                  dossiers réels
                </text>
                <rect x={12} y={65} width={6} height={115} fill="#e2d7ff" rx={2} />

                {flowBands.map((b) => {
                  const pressed = selCol === b.colIdx;
                  return (
                    <g
                      key={b.destLabel}
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedCell([selRow, b.colIdx])}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedCell([selRow, b.colIdx]);
                        }
                      }}
                      className="cursor-pointer"
                    >
                      <path
                        d={b.path}
                        fill={b.fill}
                        opacity={pressed ? 1 : 0.52}
                        className="transition-opacity"
                      />
                      <rect x={310} y={b.targetY} width={6} height={b.h} fill={b.fill} rx={1} />
                      <text
                        x={324}
                        y={b.mid + 4}
                        className={`text-[13px] ${pressed ? 'fill-white font-semibold' : 'fill-[#d4cee6]'}`}
                      >
                        {b.destLabel}
                      </text>
                      <text
                        x={580}
                        y={b.mid + 4}
                        textAnchor="end"
                        fill={b.fill}
                        className="font-mono font-bold text-[14px]"
                      >
                        {formatFrNumber(b.count)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="font-mono-code text-[11px] uppercase tracking-wider text-[#bcbacb]">
                  Vrai ↓ · Prédit →
                </span>
                <div
                  role="group"
                  aria-label="Mode tableau"
                  className="inline-flex border border-[#3c394b] rounded-sm p-0.5 bg-[#100f18]"
                >
                  <button
                    type="button"
                    aria-pressed={matrixMode === 'n'}
                    onClick={() => setMatrixMode('n')}
                    className={`px-2.5 py-1 text-[11px] font-mono-code rounded-sm whitespace-nowrap shrink-0 ${
                      matrixMode === 'n' ? 'bg-white text-[#14131c] font-semibold' : 'text-[#bcbacb]'
                    }`}
                  >
                    Nombres
                  </button>
                  <button
                    type="button"
                    aria-pressed={matrixMode === 'p'}
                    onClick={() => setMatrixMode('p')}
                    className={`px-2.5 py-1 text-[11px] font-mono-code rounded-sm whitespace-nowrap shrink-0 ${
                      matrixMode === 'p' ? 'bg-white text-[#14131c] font-semibold' : 'text-[#bcbacb]'
                    }`}
                  >
                    % ligne
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-6 gap-1.5 items-center text-center">
                <div />
                {MATRIX_LABELS_SHORT.map((lbl) => (
                  <div key={lbl} className="font-mono-code text-[10px] sm:text-[11px] text-[#c4bfd2] py-1">
                    {lbl}
                  </div>
                ))}

                {CONFUSION_MATRIX.map((row, r) => {
                  const rowSum = row.reduce((a, b) => a + b, 0);
                  return (
                    <React.Fragment key={MATRIX_LABELS_SHORT[r]}>
                      <div className="font-mono-code text-[10px] sm:text-[11px] text-[#c4bfd2] text-right pr-2">
                        {MATRIX_LABELS_SHORT[r]}
                      </div>
                      {row.map((val, c) => {
                        const isDiag = r === c;
                        const isWarn = !isDiag && val >= 50;
                        const active = r === selRow && c === selCol;
                        const bg = isDiag
                          ? 'rgba(16, 185, 129, 0.30)'
                          : isWarn
                          ? 'rgba(245, 158, 11, 0.25)'
                          : `rgba(150, 132, 211, ${0.12 + (val / rowSum) * 0.65})`;
                        return (
                          <button
                            key={`${r}-${c}`}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setSelectedCell([r, c])}
                            style={{ backgroundColor: bg }}
                            className={`py-2.5 rounded-sm font-mono-code text-xs sm:text-sm font-semibold tabular-nums transition-transform border ${
                              isDiag
                                ? 'text-[#6ee7b7] border-emerald-500/45'
                                : isWarn
                                ? 'text-[#fde68a] border-amber-400/50'
                                : 'text-[#ede9f8] border-transparent'
                            } ${active ? 'ring-2 ring-white scale-[1.03]' : 'hover:brightness-125'}`}
                          >
                            {matrixMode === 'n'
                              ? formatFrNumber(val)
                              : `${((100 * val) / rowSum).toFixed(1).replace('.', ',')}%`}
                          </button>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 rounded-lg border border-[#3a364b] bg-[#161522] p-5 flex flex-col justify-between gap-4">
          <div>
            <span className="block font-mono-code text-[11px] uppercase tracking-wider text-[#b5a7ff]">
              Case choisie
            </span>
            <div className="font-display font-extrabold text-5xl text-[#d5ff60] tracking-tight tabular-nums mt-1">
              {formatFrNumber(cellMetrics.count)}
            </div>
            <h3 className="font-display font-bold text-lg text-white mt-1">
              {cellMetrics.diagnosticTitle}
            </h3>
            <p className="text-xs text-[#c8c3d6] mt-1.5 leading-snug">
              {cellMetrics.diagnosticNote}
            </p>
          </div>

          <div className="pt-3 border-t border-white/10 space-y-2.5 text-xs font-mono-code">
            {[
              ['Précision', selectedClassPerf.precision, '#b5a7ff'],
              ['Rappel', selectedClassPerf.recall, '#9d82f5'],
              ['Score F1', selectedClassPerf.f1Reported, '#d5ff60'],
            ].map(([lbl, val, col]) => (
              <div key={String(lbl)}>
                <div className="flex justify-between mb-1">
                  <span className="text-[#bcbacb]">{lbl}</span>
                  <span className="text-white font-bold tabular-nums">
                    {formatFrPercent(Number(val) * 100, 1)}
                  </span>
                </div>
                <div className="h-2 w-full rounded-xs bg-[#262235] overflow-hidden">
                  <div
                    className="h-full"
                    style={{ width: `${Number(val) * 100}%`, backgroundColor: String(col) }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const GeminiSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [caseIdx, setCaseIdx] = useState<number>(0);
  const [simulateOutage, setSimulateOutage] = useState<boolean>(true);
  const [attentionOpen, setAttentionOpen] = useState<boolean>(false);
  const [queryTokenIdx, setQueryTokenIdx] = useState<number>(0);

  const currentCase = GENAI_PRESCRIPTIVE_CASES[caseIdx];
  const attention = useMemo(() => computeAttentionWeights(queryTokenIdx), [queryTokenIdx]);
  const allAttentionRows = useMemo(() => [0, 1, 2].map((i) => computeAttentionWeights(i)), []);

  const liveSteps: LiveCodeStep[] = useMemo(() => {
    if (simulateOutage) {
      return [
        { lineIndex: 1, log: `1. Test gemini-2.5-flash -> Erreur 404 (modèle indisponible)`, status: 'warn' },
        { lineIndex: 3, log: `2. Bascule gemini-flash-latest -> Erreur 503 (saturé)`, status: 'warn' },
        { lineIndex: 2, log: `3. Bascule gemini-flash-lite-latest -> 200 OK`, status: 'ok' },
        { lineIndex: 2, log: `4. JSON prêt : ${currentCase.dept} | ${currentCase.urgency}`, status: 'ok' },
      ];
    }
    return [
      { lineIndex: 1, log: `1. Appel gemini-flash-lite-latest -> 200 OK`, status: 'ok' },
      { lineIndex: 2, log: `2. JSON prêt : ${currentCase.dept} | ${currentCase.urgency}`, status: 'ok' },
    ];
  }, [simulateOutage, currentCase]);

  return (
    <div className="w-full max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 py-5 flex flex-col justify-center gap-3.5 min-h-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 font-mono-code text-xs uppercase tracking-wider text-[#bcbacb]">
          <button
            type="button"
            onClick={() => onJump(1)}
            className="px-2 py-0.5 rounded-sm border border-[#454057] text-[#b5a7ff] hover:border-[#b5a7ff] transition-colors whitespace-nowrap shrink-0"
          >
            Étape 06 / 06
          </button>
          <span>Réponse automatique Gemini · Simulation Python</span>
        </div>

        <button
          type="button"
          onClick={() => setAttentionOpen(true)}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-[#9d86d0] bg-[#282136] hover:bg-[#362c4a] text-[#e6d7ff] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#d5ff60]" />
          Voir l&apos;Attention ↗
        </button>
      </div>

      <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-white [text-wrap:balance]">
        Réponse Gemini &amp; <span className="text-[#b5a7ff]">bascule automatique.</span>
      </h2>

      <div role="group" aria-label="Exemples Gemini" className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {GENAI_PRESCRIPTIVE_CASES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={caseIdx === idx}
              onClick={() => setCaseIdx(idx)}
              className={`px-3.5 py-1.5 rounded-sm text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                caseIdx === idx
                  ? 'bg-[#d5ff60] text-[#141a0d] border-[#d5ff60]'
                  : 'bg-[#171622] text-[#d8d4e8] border-[#3d3850] hover:border-[#b5a7ff]'
              }`}
            >
              {c.tabLabel}
            </button>
          ))}
        </div>

        <button
          type="button"
          aria-pressed={simulateOutage}
          onClick={() => setSimulateOutage((s) => !s)}
          className={`px-3 py-1.5 rounded-sm text-xs font-mono-code border transition-colors whitespace-nowrap shrink-0 ${
            simulateOutage
              ? 'border-amber-400/60 bg-amber-950/35 text-amber-200'
              : 'border-[#3d3850] bg-[#171622] text-[#bcbacb]'
          }`}
        >
          {simulateOutage ? 'Panne 404/503 simulée : OUI' : 'Panne 404/503 simulée : NON'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          <div className="rounded-lg border border-[#3a364b] bg-[#161522] p-3.5">
            <span className="block font-mono-code text-[10px] uppercase tracking-wider text-[#b5a7ff] mb-1">
              Message du client
            </span>
            <p lang="en" className="text-xs text-[#edeaf6] leading-relaxed m-0">
              {currentCase.input}
            </p>
          </div>

          <LiveCodeRunner
            compact
            title="gemini_fallback.py"
            runLabel="Exécuter Gemini"
            autoResetKey={`${currentCase.id}-${simulateOutage}`}
            lines={[
              [{ text: 'MODELS = ["gemini-2.5-flash", "gemini-flash-latest", "gemini-flash-lite-latest"]', type: 'str' }],
              [{ text: 'for ', type: 'kw' }, { text: 'model ' }, { text: 'in ', type: 'kw' }, { text: 'MODELS:' }],
              [{ text: '    try: return ', type: 'kw' }, { text: 'client.models.generate_content(model, prompt)' }],
              [{ text: '    except ', type: 'kw' }, { text: '(ServerError, ClientError): continue' }],
            ]}
            steps={liveSteps}
          />
        </div>

        <div className="lg:col-span-7 rounded-lg bg-[#cbb9fb] text-[#1f163c] p-5 flex flex-col justify-between gap-3 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#9e8cc9]">
            <div>
              <span className="block font-mono-code text-[10px] uppercase text-[#4b386b] font-semibold">
                Service choisi (SVM)
              </span>
              <span className="font-display font-bold text-xl sm:text-2xl text-[#1f163c]">
                {currentCase.dept}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-rose-700/40 bg-rose-600/15 text-rose-950 font-mono-code text-xs font-bold">
              <AlertCircle className="w-3.5 h-3.5" />
              {currentCase.urgency}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded border border-[#9684be] bg-[#dfd4ff] p-3">
              <span className="block font-mono-code text-[10px] uppercase text-[#452a81] font-semibold mb-1">
                Résumé simple (FR)
              </span>
              <p className="text-xs sm:text-sm font-medium text-[#1b1134] m-0 leading-snug">
                {currentCase.summary}
              </p>
            </div>
            <div className="rounded border border-[#9684be] bg-[#dfd4ff] p-3">
              <span className="block font-mono-code text-[10px] uppercase text-[#452a81] font-semibold mb-1">
                Cause du problème
              </span>
              <p className="text-xs sm:text-sm text-[#241645] m-0 leading-snug">
                {currentCase.rootCause}
              </p>
            </div>
          </div>

          <div>
            <span className="block font-mono-code text-[10px] uppercase text-[#4b386b] font-semibold mb-1">
              Réponse prête à envoyer
            </span>
            <blockquote
              lang="en"
              className="rounded border border-[#a595cc] bg-[#ede7ff] p-3 text-xs sm:text-sm italic text-[#1f163c] m-0 leading-snug"
            >
              {currentCase.email}
            </blockquote>
          </div>
        </div>
      </div>

      {attentionOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="att-dialog-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAttentionOpen(false);
          }}
        >
          <div className="w-full max-w-2xl rounded-lg border border-[#5d5472] bg-[#1a1726] text-white p-5 sm:p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <span className="font-mono-code text-[11px] uppercase tracking-wider text-[#d5ff60]">
                  Attention Transformer · Q · Kᵀ / <span className="normal-case">√d</span>
                </span>
                <h3 id="att-dialog-title" className="font-display font-bold text-2xl text-white mt-0.5">
                  Quels mots se relient entre eux ?
                </h3>
              </div>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setAttentionOpen(false)}
                className="p-1.5 rounded border border-[#4a4360] hover:border-[#d5ff60] text-[#e5e3ee]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {ATTENTION_TOKENS.map((tok, idx) => (
                <button
                  key={tok}
                  type="button"
                  aria-pressed={queryTokenIdx === idx}
                  onClick={() => setQueryTokenIdx(idx)}
                  className={`px-3.5 py-1.5 rounded-sm font-mono-code text-xs border transition-colors whitespace-nowrap shrink-0 ${
                    queryTokenIdx === idx
                      ? 'bg-[#d5ff60] text-[#141a0d] border-[#d5ff60] font-bold'
                      : 'bg-[#242033] text-[#e5e3ee] border-[#453f5a] hover:border-[#b5a7ff]'
                  }`}
                >
                  Mot : {tok}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              <div className="sm:col-span-7 space-y-3">
                {attention.weights.map((w) => (
                  <div key={w.token}>
                    <div className="flex justify-between text-xs font-mono-code mb-1">
                      <span className="text-white">{w.token}</span>
                      <span className="text-[#d5ff60] tabular-nums">
                        {formatFrPercent(w.weight * 100, 1)}
                      </span>
                    </div>
                    <div className="h-3 w-full rounded-xs bg-[#2c273c] overflow-hidden">
                      <div className="h-full bg-[#b5a7ff]" style={{ width: `${w.weight * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="sm:col-span-5 rounded border border-[#3d3752] bg-[#13111c] p-3">
                <div className="grid grid-cols-4 gap-1 text-center font-mono-code text-[10px]">
                  <div />
                  {ATTENTION_TOKENS.map((t) => (
                    <div key={t} className="text-[#b5a7ff] truncate">{t}</div>
                  ))}
                  {allAttentionRows.map((row, rIdx) => (
                    <React.Fragment key={row.queryToken}>
                      <div className="text-right pr-1 text-[#b5a7ff] self-center">{row.queryToken}</div>
                      {row.weights.map((cell) => (
                        <div
                          key={`${rIdx}-${cell.token}`}
                          style={{ backgroundColor: `rgba(181, 167, 255, ${0.15 + cell.weight * 0.75})` }}
                          className={`py-1.5 rounded-xs text-[10px] tabular-nums ${
                            rIdx === queryTokenIdx ? 'ring-1 ring-[#d5ff60] text-white font-bold' : 'text-[#e5e3ee]'
                          }`}
                        >
                          {Math.round(cell.weight * 100)}%
                        </div>
                      ))}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const DeploySlide: React.FC<JumpProps> = ({ onJump }) => {
  const stages = [
    { step: '01 · KAGGLE', title: 'Sauvegarde .pkl', stat: 'Modèle + TF-IDF', icon: Database },
    { step: '02 · VS CODE', title: 'Page app.py', stat: 'Interface simple', icon: Laptop },
    { step: '03 · GITHUB', title: 'Code en ligne', stat: 'Sans clé secrète', icon: GitBranch },
    { step: '04 · CLOUD', title: 'Streamlit Live', stat: 'Ouvert à tous', icon: Globe },
  ];

  return (
    <div className="w-full max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 py-5 flex flex-col justify-center gap-5 min-h-full">
      <div className="flex items-center gap-3 font-mono-code text-xs uppercase tracking-wider text-[#575366]">
        <button
          type="button"
          onClick={() => onJump(1)}
          className="px-2 py-0.5 rounded-sm border border-[#c9c6d3] text-[#6144c2] hover:border-[#6144c2] transition-colors whitespace-nowrap shrink-0"
        >
          Étape 06 / 06
        </button>
        <span>Mise en ligne de l&apos;application</span>
      </div>

      <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-[#181622] [text-wrap:balance]">
        Du notebook Kaggle <span className="text-[#6144c2]">au site Web.</span>
      </h2>

      <WhatWeDidBanner
        stepLabel="Publication"
        summary="On sauvegarde le modèle en .pkl, on crée l’interface app.py et on publie sur Streamlit Cloud."
        theme="light"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stages.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.step}
              className="border-t-2 border-[#6144c2] bg-white rounded-b-lg border-x border-b border-[#dedbe8] p-5 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-code text-xs font-bold text-[#6144c2]">{s.step}</span>
                <Icon className="w-5 h-5 text-[#6144c2]" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-[#181622]">{s.title}</h3>
                <div className="font-mono-code text-xs text-[#575366] mt-1">{s.stat}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-lg bg-[#191724] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#343045]">
        <div>
          <span className="block font-mono-code text-[11px] uppercase tracking-wider text-[#d5ff60]">
            Tester la vraie application en direct
          </span>
          <div className="font-display font-bold text-lg text-white mt-0.5">
            bank-complaints-nlp.streamlit.app
          </div>
        </div>

        <a
          href="https://bank-complaints-nlp.streamlit.app"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-[#d5ff60] hover:bg-[#e3ff92] text-[#141a0d] font-bold text-sm transition-colors whitespace-nowrap shrink-0"
        >
          Ouvrir l&apos;application
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
};

export const OutroSlide: React.FC<JumpProps> = ({ onJump }) => {
  const perspectives = [
    {
      num: '01',
      title: 'FinBERT / DeBERTa',
      tag: 'Mieux noter Credit Card',
      desc: 'Tester un modèle plus fin pour passer de 0,69 à > 0,85 sur les cartes.',
    },
    {
      num: '02',
      title: 'RAG Bancaire',
      tag: 'Règles de la banque',
      desc: 'Donner à Gemini les documents internes pour des réponses encore plus justes.',
    },
    {
      num: '03',
      title: 'Français & Arabe',
      tag: 'Marché marocain',
      desc: 'Comprendre directement les messages clients en français et en arabe.',
    },
  ];

  return (
    <div className="w-full max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 py-6 flex flex-col justify-center gap-5 min-h-full bg-[radial-gradient(ellipse_at_12%_75%,#271f3b_0%,transparent_60%)]">
      <div className="font-mono-code text-xs uppercase tracking-wider text-[#bcbacb]">
        Conclusion &amp; Suite du projet
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6">
          <div className="font-display font-extrabold text-6xl sm:text-8xl tracking-tight text-[#d5ff60] tabular-nums leading-none">
            89,73<span className="text-4xl sm:text-5xl ml-1">%</span>
          </div>
          <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-white mt-3 [text-wrap:balance]">
            Un outil rapide, fiable <span className="text-[#b5a7ff]">et déjà en ligne.</span>
          </h2>

          <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-white/12">
            <div>
              <div className="font-display font-bold text-xl text-white tabular-nums">&lt; 5 ms</div>
              <div className="font-mono-code text-[11px] text-[#bcbacb]">Tri par message</div>
            </div>
            <div>
              <div className="font-display font-bold text-xl text-[#d5ff60] tabular-nums">0,8515</div>
              <div className="font-mono-code text-[11px] text-[#bcbacb]">Score F1-Macro</div>
            </div>
            <div>
              <div className="font-display font-bold text-xl text-[#b5a7ff]">404/503</div>
              <div className="font-mono-code text-[11px] text-[#bcbacb]">Bascule auto</div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-mono-code text-[#dcd7eb]">
            <span>Nissrine Bestout &amp; Meryem El Osmani · Pr. Doha Haloui</span>
            <button
              type="button"
              onClick={() => onJump(0)}
              className="text-[#d5ff60] hover:underline whitespace-nowrap"
            >
              ↺ Revoir depuis le début
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-3">
          {perspectives.map((p, idx) => (
            <div
              key={p.num}
              className={`w-full text-left rounded-lg border p-4 ${
                idx === 0
                  ? 'border-[#d5ff60]/60 bg-[#1e231a]'
                  : 'border-[#373348] bg-[#161522]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono-code text-lg font-bold text-[#d5ff60]">
                    {p.num}
                  </span>
                  <span className="font-display font-bold text-lg text-white">
                    {p.title}
                  </span>
                </div>
                <span className="font-mono-code text-[11px] text-[#b5a7ff]">
                  {p.tag}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#c8c3d6] mt-1.5 m-0">
                {p.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
