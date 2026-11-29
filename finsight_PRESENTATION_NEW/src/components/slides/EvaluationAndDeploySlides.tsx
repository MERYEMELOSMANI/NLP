import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ExternalLink,
  X,
  Sparkles,
  GitBranch,
  Database,
  Globe,
  Laptop,
  AlertCircle,
  Code2,
  FileText,
  Mail,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  WifiOff,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ListChecks,
} from 'lucide-react';
import {
  GENAI_PRESCRIPTIVE_CASES,
  MODEL_BENCHMARKS,
  REAL_PROMPT_BLOCKS,
  SLIDES_META,
} from '../../data/presentationData';
import {
  ATTENTION_TOKENS,
  CATEGORY_COLORS,
  CONFUSION_MATRIX,
  MATRIX_LABELS_LONG,
  MATRIX_LABELS_SHORT,
  computeAttentionWeights,
  formatFrNumber,
  formatFrPercent,
  getAllClassPerformance,
  getConfusionCellMetrics,
  type ProductKey,
} from '../../utils/nlpEngine';
import { LiveCodeRunner } from '../LiveCodeRunner';
import { SubtleReplayButton } from '../SubtleReplayButton';
import { SlideShell } from '../SlideShell';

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
    <SlideShell
      theme="light"
      stepBadge="Étape 05 / 06"
      onStepClick={() => onJump(1)}
      question={`${SLIDES_META[8].question} · 3 994 tests`}
      title={
        <>
          Linear SVM retenu :{' '}
          <span className="text-[#6144c2]">89,73 % Accuracy · 0,8515 F1-Macro.</span>
        </>
      }
      headerRight={
        <div
          role="group"
          aria-label="Vue des scores"
          className="inline-flex border border-[#c9c6d3] rounded-sm p-0.5 bg-white"
        >
          <button
            type="button"
            aria-pressed={viewMode === 'models'}
            onClick={() => setViewMode('models')}
            className={`px-3 py-1.5 slide-tech rounded-sm whitespace-nowrap shrink-0 transition-colors ${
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
            className={`px-3 py-1.5 slide-tech rounded-sm whitespace-nowrap shrink-0 transition-colors ${
              viewMode === 'perClass'
                ? 'bg-[#181622] text-white font-semibold'
                : 'text-[#575366] hover:text-[#181622]'
            }`}
          >
            Par classe (SVM)
          </button>
        </div>
      }
    >
      {viewMode === 'models' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 2xl:gap-5 items-stretch min-h-[410px] xl:min-h-[460px] 2xl:min-h-[540px]">
          {/* Left Primary (~68%): Enlarged Grouped Bar Chart */}
          <div className="lg:col-span-8 rounded-2xl border border-[#d3cfdf] bg-white p-5 2xl:p-7 flex flex-col justify-between gap-3 shadow-xs min-h-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display font-bold slide-statement text-[#181622] m-0">
                Comparaison sur 3 994 réclamations de test
              </h3>
              <div className="flex flex-wrap items-center gap-4 slide-label">
                <span className="flex items-center gap-2 text-[#181622] font-bold">
                  <span className="w-3.5 h-3.5 bg-[#10B981] inline-block rounded-xs" /> Linear SVM
                </span>
                <span className="flex items-center gap-2 text-[#4a4559] font-medium">
                  <span className="w-3.5 h-3.5 bg-[#7856ec] inline-block rounded-xs" /> LogReg
                </span>
                <span className="flex items-center gap-2 text-[#4a4559] font-medium">
                  <span className="w-3.5 h-3.5 bg-[#D97706] inline-block rounded-xs" /> Naive Bayes
                </span>
              </div>
            </div>

            <div className="flex-1 flex items-center py-1">
              <svg
                viewBox="0 0 640 270"
                className="w-full h-full max-h-[410px] 2xl:max-h-[490px]"
                role="img"
                aria-label="Comparaison des 3 modèles sur F1-Macro, Accuracy et F1-Weighted"
              >
                {[0.65, 0.75, 0.85, 0.95].map((tick) => {
                  const y = 216 - ((tick - 0.6) / 0.38) * 176;
                  return (
                    <g key={tick}>
                      <line
                        x1="58"
                        y1={y}
                        x2="624"
                        y2={y}
                        stroke="#e8e5f0"
                        strokeDasharray="4 4"
                      />
                      <text
                        x="48"
                        y={y + 5}
                        textAnchor="end"
                        className="fill-[#4a4559] text-[15px] font-mono"
                      >
                        {tick.toFixed(2).replace('.', ',')}
                      </text>
                    </g>
                  );
                })}

                {MODEL_BENCHMARKS.map((m, groupIdx) => {
                  const gx = 92 + groupIdx * 180;
                  const colors = ['#10B981', '#7856ec', '#D97706'];
                  const textColors = ['#047857', '#452a81', '#92400e'];
                  const activeGroup = metricIdx === m.id;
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
                      <rect
                        x={gx - 18}
                        y={14}
                        width={150}
                        height={244}
                        rx="10"
                        fill={activeGroup ? '#f4f0ff' : 'transparent'}
                        stroke={activeGroup ? '#6144c2' : 'transparent'}
                        strokeWidth={2}
                      />
                      {m.values.map((val, bIdx) => {
                        const h = Math.max(12, ((val - 0.6) / 0.38) * 176);
                        const y = 216 - h;
                        const x = gx + bIdx * 40;
                        return (
                          <g key={bIdx}>
                            <rect
                              x={x}
                              y={y}
                              width="32"
                              height={h}
                              rx="4"
                              fill={colors[bIdx]}
                              opacity={activeGroup ? 1 : 0.65}
                            />
                            <text
                              x={x + 16}
                              y={y - 7}
                              textAnchor="middle"
                              fill={textColors[bIdx]}
                              opacity={activeGroup ? 1 : 0.78}
                              className="text-[12.5px] font-mono font-bold"
                            >
                              {val.toFixed(3).replace('.', ',')}
                            </text>
                          </g>
                        );
                      })}
                      <text
                        x={gx + 56}
                        y={246}
                        textAnchor="middle"
                        className={`text-[17px] font-mono ${
                          activeGroup ? 'fill-[#181622] font-bold' : 'fill-[#575366]'
                        }`}
                      >
                        {m.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Right Secondary (~32%): Concise Decision Rationale without Repeating Chart Bars */}
          <div className="lg:col-span-4 rounded-2xl bg-[#261942] text-white p-5 2xl:p-7 flex flex-col justify-between gap-4 shadow-lg min-h-0">
            <div className="space-y-4">
              <div
                role="group"
                aria-label="Choisir une métrique"
                className="grid grid-cols-3 border border-white/20 rounded-md p-1 bg-[#1b1130] gap-1"
              >
                {MODEL_BENCHMARKS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={metricIdx === m.id}
                    onClick={() => setMetricIdx(m.id)}
                    className={`px-2 py-1.5 slide-tech rounded-sm whitespace-nowrap transition-colors ${
                      metricIdx === m.id
                        ? 'bg-[#d5ff60] text-[#141a0d] font-bold'
                        : 'text-[#dcd4f5] hover:text-white'
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-[#10B981]/45 bg-[#122620] p-5 space-y-1.5">
                <span className="block slide-tech text-[#6ee7b7] font-semibold uppercase tracking-wider">
                  Modèle retenu · Linear SVM
                </span>
                <motion.strong
                  key={metricIdx}
                  initial={{ opacity: 0.4, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="block font-display text-[clamp(2.2rem,3.1vw,3.4rem)] font-extrabold text-[#d5ff60] tabular-nums leading-none"
                >
                  {formatMetric(currentMetric.values[0], isAccuracy)}
                </motion.strong>
                <span className="block slide-tech text-[#dcd8eb] tabular-nums pt-1">
                  Écart vs Naive Bayes :{' '}
                  <strong className="text-white">
                    +{formatMetric(currentMetric.values[0] - currentMetric.values[2], isAccuracy)}
                  </strong>
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-white/15 bg-[#1b1130] p-4 space-y-2 my-auto">
              <div className="slide-label font-bold text-[#d5ff60]">
                {currentMetric.title}
              </div>
              <p className="m-0 slide-body text-[#ece8ff] leading-snug">
                {currentMetric.desc}
              </p>
            </div>

            <div className="pt-3 border-t border-white/12 slide-tech text-[#cfcbe0]">
              <strong className="text-white">Choix final :</strong> marge linéaire optimale en haute dimension (15 000 colonnes) et inférence instantanée sur CPU.
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#d3cfdf] bg-white p-5 2xl:p-7 shadow-xs flex flex-col justify-between gap-4 min-h-[410px] xl:min-h-[460px] 2xl:min-h-[540px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display font-bold slide-statement text-[#181622] m-0">
              Performance par catégorie — Linear SVM (Balanced) · 3 994 tests
            </h3>
            <span className="font-mono-code slide-label font-bold text-[#6144c2] tabular-nums">
              F1-Macro : 0,8515 · Accuracy : 89,73 %
            </span>
          </div>

          <div className="flex-1 flex flex-col justify-evenly gap-3 py-2">
            {classPerf.map((row) => (
              <div key={row.label} className="grid grid-cols-12 items-center gap-4">
                <div className="col-span-5 sm:col-span-4 slide-body font-semibold text-[#181622] flex items-center gap-3 min-w-0">
                  <span
                    className="w-4 h-4 rounded-xs shrink-0"
                    style={{ backgroundColor: CATEGORY_COLORS[row.label as ProductKey] }}
                  />
                  <span className="truncate">
                    {row.label}{' '}
                    <span className="slide-tech text-[#575366] font-normal">
                      ({formatFrNumber(row.support)})
                    </span>
                  </span>
                </div>
                <div className="col-span-5 sm:col-span-6 h-6 bg-[#e8e5f0] rounded-sm overflow-hidden">
                  <motion.div
                    className="h-full rounded-sm"
                    initial={{ width: 0 }}
                    animate={{ width: `${row.f1Reported * 100}%` }}
                    transition={{ duration: 0.45 }}
                    style={{ backgroundColor: CATEGORY_COLORS[row.label as ProductKey] }}
                  />
                </div>
                <div className="col-span-2 text-right font-mono-code slide-statement font-extrabold tabular-nums text-[#181622]">
                  {row.f1Reported.toFixed(2).replace('.', ',')}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#e2deed] bg-[#f8f7fc] px-4 py-3 slide-label text-[#181622] flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="text-[#6144c2]">Lecture clé :</strong> 4 classes atteignent F1 ≥ 0,81, tandis que{' '}
              <strong>Credit card (0,69)</strong> reste plus difficile (5,2 % du corpus).
            </span>
            <span className="slide-tech text-[#575366]">Moyenne pondérée : 0,8971</span>
          </div>
        </div>
      )}
    </SlideShell>
  );
};

export const ConfusionSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [diagView, setDiagView] = useState<'matrix' | 'flow'>('matrix');
  const [matrixMode, setMatrixMode] = useState<'n' | 'p'>('n');
  const [selectedCell, setSelectedCell] = useState<[number, number]>([2, 3]);
  const [showClassMetrics, setShowClassMetrics] = useState<boolean>(false);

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
    const scale = 138 / total;
    let sourceY = 72;
    let targetY = 18;
    return row.map((count, colIdx) => {
      const h = Math.max(4, count * scale);
      const mid = targetY + h / 2;
      const isDiag = colIdx === selRow;
      const path = `M20 ${sourceY} C150 ${sourceY} 240 ${targetY} 336 ${targetY} v${h} C240 ${
        targetY + h
      } 150 ${sourceY + h} 20 ${sourceY + h} Z`;
      const band = {
        colIdx,
        count,
        h,
        mid,
        targetY,
        isDiag,
        fill: isDiag ? '#10B981' : '#8B5CF6',
        path,
        destLabel: MATRIX_LABELS_LONG[colIdx].en,
      };
      sourceY += h;
      targetY += h + 30;
      return band;
    });
  }, [selRow]);

  return (
    <SlideShell
      theme="dark"
      stepBadge="Étape 05 / 06"
      onStepClick={() => onJump(1)}
      question={`${SLIDES_META[9].question} · 3 994 tests`}
      title={
        <>
          Comprendre les erreurs entre{' '}
          <span className="text-[#b5a7ff]">catégories proches.</span>
        </>
      }
      headerRight={
        <div
          role="group"
          aria-label="Affichage des erreurs"
          className="inline-flex border border-[#3c394b] rounded-sm p-0.5 bg-[#161522]"
        >
          <button
            type="button"
            aria-pressed={diagView === 'matrix'}
            onClick={() => setDiagView('matrix')}
            className={`px-3 py-1.5 slide-tech rounded-sm whitespace-nowrap shrink-0 transition-colors ${
              diagView === 'matrix'
                ? 'bg-[#f2f1f5] text-[#14131c] font-semibold'
                : 'text-[#bcbacb] hover:text-white'
            }`}
          >
            Matrice 5×5
          </button>
          <button
            type="button"
            aria-pressed={diagView === 'flow'}
            onClick={() => setDiagView('flow')}
            className={`px-3 py-1.5 slide-tech rounded-sm whitespace-nowrap shrink-0 transition-colors ${
              diagView === 'flow'
                ? 'bg-[#f2f1f5] text-[#14131c] font-semibold'
                : 'text-[#bcbacb] hover:text-white'
            }`}
          >
            Parcours visuel
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 2xl:gap-5 items-stretch min-h-[410px] xl:min-h-[460px] 2xl:min-h-[540px]">
        {/* Left Primary (~66%): Enlarged Confusion Matrix with Row & Column Highlight */}
        <div className="lg:col-span-8 rounded-2xl border border-[#3a364b] bg-[#161522] p-5 2xl:p-7 flex flex-col justify-between gap-3 min-h-0">
          {diagView === 'flow' ? (
            <div className="flex-1 flex flex-col justify-between gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-3 slide-label text-[#e8e5f4]">
                  <span>Classe réelle :</span>
                  <select
                    value={selRow}
                    onChange={(e) => {
                      const nextRow = Number(e.target.value);
                      setSelectedCell([nextRow, nextRow]);
                    }}
                    className="rounded-sm border border-[#5a5172] bg-[#211e2d] text-white px-3 py-1.5 slide-label"
                  >
                    {MATRIX_LABELS_LONG.map((meta, idx) => (
                      <option key={meta.en} value={idx}>
                        {meta.en}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="slide-tech text-[#bcbacb]">
                  Cliquer un flux pour expliquer la confusion
                </span>
              </div>

              <div className="flex-1 flex items-center py-1">
                <svg
                  viewBox="0 0 650 285"
                  className="w-full h-full max-h-[410px] 2xl:max-h-[470px]"
                  role="img"
                  aria-label={`Parcours pour ${MATRIX_LABELS_LONG[selRow].en}`}
                >
                  <text x={10} y={42} className="fill-[#e4ddff] font-display font-bold text-[30px]">
                    {formatFrNumber(cellMetrics.rowTotal)}
                  </text>
                  <text x={10} y={62} className="fill-[#b9b1ca] font-mono text-[14px]">
                    dossiers réels
                  </text>
                  <rect x={14} y={72} width={7} height={138} fill="#e2d7ff" rx={2} />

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
                        <rect x={336} y={b.targetY} width={7} height={b.h} fill={b.fill} rx={2} />
                        <text
                          x={354}
                          y={b.mid + 5}
                          className={`text-[15px] ${
                            pressed ? 'fill-white font-bold' : 'fill-[#d4cee6]'
                          }`}
                        >
                          {b.destLabel}
                        </text>
                        <text
                          x={640}
                          y={b.mid + 5}
                          textAnchor="end"
                          fill={b.fill}
                          className="font-mono font-bold text-[16px]"
                        >
                          {formatFrNumber(b.count)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4 slide-label text-[#e4ddff]">
                  <span>
                    <strong className="text-white">Lignes :</strong> Réel ↓
                  </span>
                  <span>
                    <strong className="text-[#d5ff60]">Colonnes :</strong> Prédit →
                  </span>
                  <span className="inline-flex items-center gap-2 text-[#6ee7b7]">
                    <span className="w-3 h-3 rounded-xs bg-emerald-500/75" /> Diagonale = Exact
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Mode tableau"
                  className="inline-flex border border-[#3c394b] rounded-sm p-0.5 bg-[#100f18]"
                >
                  <button
                    type="button"
                    aria-pressed={matrixMode === 'n'}
                    onClick={() => setMatrixMode('n')}
                    className={`px-3 py-1 slide-tech rounded-sm whitespace-nowrap shrink-0 ${
                      matrixMode === 'n' ? 'bg-white text-[#14131c] font-semibold' : 'text-[#bcbacb]'
                    }`}
                  >
                    Nombres
                  </button>
                  <button
                    type="button"
                    aria-pressed={matrixMode === 'p'}
                    onClick={() => setMatrixMode('p')}
                    className={`px-3 py-1 slide-tech rounded-sm whitespace-nowrap shrink-0 ${
                      matrixMode === 'p' ? 'bg-white text-[#14131c] font-semibold' : 'text-[#bcbacb]'
                    }`}
                  >
                    % ligne
                  </button>
                </div>
              </div>

              <div className="flex-1 grid grid-cols-[minmax(125px,1.25fr)_repeat(5,minmax(0,1fr))] grid-rows-[auto_repeat(5,minmax(0,1fr))] gap-2.5 items-stretch">
                <div className="slide-tech text-[#9e96b2] flex items-center justify-end pr-2">
                  Réel \ Préd.
                </div>
                {MATRIX_LABELS_LONG.map((meta, cIdx) => {
                  const colActive = cIdx === selCol;
                  return (
                    <div
                      key={meta.en}
                      className={`slide-tech px-1 py-1.5 rounded-sm flex items-center justify-center text-center leading-tight transition-colors ${
                        colActive
                          ? 'bg-[#2a2240] text-[#d5ff60] font-bold ring-1 ring-[#d5ff60]/50'
                          : 'text-[#cfcbe0]'
                      }`}
                    >
                      {MATRIX_LABELS_SHORT[cIdx]}
                    </div>
                  );
                })}

                {CONFUSION_MATRIX.map((row, r) => {
                  const rowSum = row.reduce((a, b) => a + b, 0);
                  const rowActive = r === selRow;
                  return (
                    <React.Fragment key={MATRIX_LABELS_LONG[r].en}>
                      <div
                        className={`slide-tech px-2 rounded-sm flex items-center justify-end text-right leading-tight transition-colors ${
                          rowActive
                            ? 'bg-[#2a2240] text-white font-bold ring-1 ring-[#b5a7ff]/60'
                            : 'text-[#cfcbe0]'
                        }`}
                      >
                        {MATRIX_LABELS_SHORT[r]}
                      </div>
                      {row.map((val, c) => {
                        const isDiag = r === c;
                        const isWarn = !isDiag && val >= 50;
                        const active = r === selRow && c === selCol;
                        const inCrosshair = r === selRow || c === selCol;
                        const bg = isDiag
                          ? 'rgba(16, 185, 129, 0.32)'
                          : isWarn
                          ? 'rgba(245, 158, 11, 0.28)'
                          : `rgba(150, 132, 211, ${0.12 + (val / rowSum) * 0.65})`;
                        return (
                          <button
                            key={`${r}-${c}`}
                            type="button"
                            aria-label={`${MATRIX_LABELS_LONG[r].en} prédit ${MATRIX_LABELS_LONG[c].en} : ${val}`}
                            aria-pressed={active}
                            onClick={() => setSelectedCell([r, c])}
                            style={{ backgroundColor: bg }}
                            className={`rounded-md font-mono-code slide-statement font-bold tabular-nums transition-all border flex items-center justify-center py-3 xl:py-3.5 2xl:py-4 ${
                              isDiag
                                ? 'text-[#6ee7b7] border-emerald-500/45'
                                : isWarn
                                ? 'text-[#fde68a] border-amber-400/55'
                                : 'text-[#ede9f8] border-transparent'
                            } ${
                              active
                                ? 'ring-2 ring-[#d5ff60] scale-[1.03] z-10 shadow-lg'
                                : inCrosshair
                                ? 'ring-1 ring-[#b5a7ff]/55 brightness-110'
                                : 'opacity-80 hover:opacity-100 hover:brightness-125'
                            }`}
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

        {/* Right Secondary (~35%): Selected Confusion Diagnostic + Progressive Class Metrics */}
        <div className="lg:col-span-4 rounded-2xl border border-[#3a364b] bg-[#161522] p-5 2xl:p-6 flex flex-col justify-between gap-4 min-h-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 slide-tech">
              <span className="font-semibold text-[#b5a7ff]">Cellule sélectionnée</span>
              <span className="font-semibold text-[#d5ff60]">{cellMetrics.diagnosticBadge}</span>
            </div>

            <motion.div
              key={`${selRow}-${selCol}`}
              initial={{ opacity: 0.55, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24 }}
              className="rounded-xl bg-[#0e0d16] border border-white/12 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="block slide-tech text-[#a6a0b8]">Classe réelle</span>
                  <strong className="slide-label text-white block truncate">
                    {MATRIX_LABELS_SHORT[selRow]}
                  </strong>
                </div>

                <ArrowRight className="w-5 h-5 text-[#d5ff60] shrink-0" />

                <div className="text-right min-w-0">
                  <span className="block slide-tech text-[#a6a0b8]">Classe prédite</span>
                  <strong
                    className={`slide-label block truncate ${
                      cellMetrics.isCorrect ? 'text-[#6ee7b7]' : 'text-amber-300'
                    }`}
                  >
                    {MATRIX_LABELS_SHORT[selCol]}
                  </strong>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex items-baseline justify-between">
                <span className="slide-tech text-[#cfcbe0]">Volume observé</span>
                <span className="font-mono-code slide-statement text-[#d5ff60] font-extrabold tabular-nums">
                  {formatFrNumber(cellMetrics.count)}{' '}
                  <span className="slide-label font-semibold">
                    ({formatFrPercent(cellMetrics.rowPct, 1)})
                  </span>
                </span>
              </div>
            </motion.div>

            <div className="rounded-xl bg-[#1f1b30] border border-[#383152] p-4 space-y-1.5">
              <div className="slide-label font-bold text-white">Pourquoi cette prédiction ?</div>
              <p className="slide-label text-[#e4e0f2] m-0 leading-snug">
                {cellMetrics.diagnosticNote}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 space-y-3">
            <button
              type="button"
              aria-expanded={showClassMetrics}
              onClick={() => setShowClassMetrics((v) => !v)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-[#3e3857] bg-[#1c192b] hover:border-[#b5a7ff] slide-label font-semibold text-[#e6e1f5] transition-colors"
            >
              <span>
                Métriques sur {MATRIX_LABELS_SHORT[selRow]}{' '}
                <span className="slide-tech font-normal text-[#b5a7ff]">
                  ({formatFrNumber(selectedClassPerf.support)})
                </span>
              </span>
              {showClassMetrics ? (
                <ChevronUp className="w-4 h-4 text-[#d5ff60]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#b5a7ff]" />
              )}
            </button>

            {showClassMetrics && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-2.5 px-1"
              >
                {[
                  ['Précision', selectedClassPerf.precision, '#b5a7ff'],
                  ['Rappel', selectedClassPerf.recall, '#7856ec'],
                  ['F1-Score', selectedClassPerf.f1Reported, '#10B981'],
                ].map(([lbl, val, col]) => (
                  <div key={String(lbl)}>
                    <div className="flex justify-between slide-tech mb-1">
                      <span className="text-[#cfcbe0]">{lbl}</span>
                      <span className="font-mono-code text-white font-bold tabular-nums">
                        {formatFrPercent(Number(val) * 100, 1)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-xs bg-[#262235] overflow-hidden">
                      <motion.div
                        className="h-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${Number(val) * 100}%` }}
                        transition={{ duration: 0.35 }}
                        style={{ backgroundColor: String(col) }}
                      />
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </SlideShell>
  );
};

export const GeminiSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [stage, setStage] = useState<'prompt' | 'generation' | 'reliability'>('generation');
  const [caseIdx, setCaseIdx] = useState<number>(0);
  const [promptBlockIdx, setPromptBlockIdx] = useState<number>(0);
  const [genStage, setGenStage] = useState<number>(4);
  const [autoGen, setAutoGen] = useState<boolean>(false);
  const [fallbackStep, setFallbackStep] = useState<number>(2);
  const [simulatingFallback, setSimulatingFallback] = useState<boolean>(false);
  const [showFallbackModal, setShowFallbackModal] = useState<boolean>(false);
  const [attentionOpen, setAttentionOpen] = useState<boolean>(false);
  const [queryTokenIdx, setQueryTokenIdx] = useState<number>(0);

  const currentCase = GENAI_PRESCRIPTIVE_CASES[caseIdx];
  const activeBlock = REAL_PROMPT_BLOCKS[promptBlockIdx];
  const attention = useMemo(() => computeAttentionWeights(queryTokenIdx), [queryTokenIdx]);
  const allAttentionRows = useMemo(() => [0, 1, 2].map((i) => computeAttentionWeights(i)), []);

  useEffect(() => {
    if (!showFallbackModal && !attentionOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowFallbackModal(false);
        setAttentionOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showFallbackModal, attentionOpen]);

  // Smoothly reveal the 4 structured Gemini cards when switching to generation or case
  useEffect(() => {
    if (!autoGen || stage !== 'generation') return;
    if (genStage >= 4) {
      setAutoGen(false);
      return;
    }
    const id = window.setTimeout(() => setGenStage((s) => s + 1), 340);
    return () => window.clearTimeout(id);
  }, [autoGen, genStage, stage]);

  // Smoothly cascade fallback simulation when entering reliability stage or replaying
  useEffect(() => {
    if (!simulatingFallback || stage !== 'reliability') return;
    if (fallbackStep >= 2) {
      setSimulatingFallback(false);
      return;
    }
    const id = window.setTimeout(() => setFallbackStep((s) => s + 1), 580);
    return () => window.clearTimeout(id);
  }, [simulatingFallback, fallbackStep, stage]);

  const fallbackModels = [
    { name: 'gemini-2.5-flash', role: 'Principal', statusErr: 'Indisponible (404)' },
    { name: 'gemini-flash-latest', role: 'Relais', statusErr: 'Saturé (503)' },
    { name: 'gemini-flash-lite-latest', role: 'Secours léger', statusOk: 'Réponse reçue ✓' },
  ];

  return (
    <SlideShell
      theme="dark"
      stepBadge="Étape 06 / 06"
      onStepClick={() => onJump(1)}
      question={SLIDES_META[10].question}
      title={
        <>
          Prompt structuré, réponse Gemini{' '}
          <span className="text-[#b5a7ff]">&amp; validation humaine.</span>
        </>
      }
      headerRight={
        <>
          <button
            type="button"
            onClick={() => setShowFallbackModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#454057] bg-[#171624] hover:border-[#d5ff60] slide-tech text-[#e6e1f5] transition-colors"
          >
            <Code2 className="w-4 h-4 text-[#d5ff60]" />
            Code Fallback
          </button>
          <button
            type="button"
            onClick={() => setAttentionOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#9d86d0] bg-[#282136] hover:bg-[#362c4a] text-[#e6d7ff] slide-tech font-semibold transition-colors"
          >
            <Sparkles className="w-4 h-4 text-[#d5ff60]" />
            Attention ↗
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-3.5 2xl:gap-4">
        {/* Top Row: 3 Presentation States + Case Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div
            role="tablist"
            aria-label="Étapes de l'assistant Gemini"
            className="grid grid-cols-3 gap-2 flex-1 max-w-4xl"
          >
            {[
              { id: 'prompt' as const, label: '1. Construction du prompt' },
              { id: 'generation' as const, label: '2. Génération de la réponse' },
              { id: 'reliability' as const, label: '3. Validation & fiabilité' },
            ].map((tab) => {
              const active = stage === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setStage(tab.id);
                    if (tab.id === 'generation') {
                      setGenStage(0);
                      setAutoGen(true);
                    } else if (tab.id === 'reliability') {
                      setFallbackStep(0);
                      setSimulatingFallback(true);
                    }
                  }}
                  className={`px-3 py-2 rounded-lg border slide-label font-semibold transition-all truncate ${
                    active
                      ? 'bg-[#b5a7ff] text-[#14131c] border-[#b5a7ff] shadow-sm'
                      : 'bg-[#161522] text-[#d6d2e6] border-[#3c394b] hover:border-[#b5a7ff]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Cas Gemini"
            className="inline-flex border border-[#3c394b] rounded-sm p-0.5 bg-[#161522] shrink-0"
          >
            {GENAI_PRESCRIPTIVE_CASES.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={caseIdx === idx}
                onClick={() => {
                  setCaseIdx(idx);
                  if (stage === 'generation') {
                    setGenStage(0);
                    setAutoGen(true);
                  }
                }}
                className={`px-3 py-1.5 rounded-sm slide-tech font-semibold whitespace-nowrap transition-colors ${
                  caseIdx === idx
                    ? 'bg-[#d5ff60] text-[#141a0d]'
                    : 'text-[#d8d4e8] hover:text-white'
                }`}
              >
                {c.tabLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Stage Content Area */}
        {stage === 'prompt' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 2xl:gap-5 items-stretch">
            {/* Left Primary (~62%): Large Color-Highlighted Prompt */}
            <div className="lg:col-span-7 rounded-2xl border border-[#3a364b] bg-[#161522] p-5 2xl:p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="slide-statement font-bold text-white">
                  Structure réelle du prompt envoyé à Gemini
                </span>
                <span className="slide-tech text-[#d5ff60] font-semibold">
                  Cliquer un bloc coloré
                </span>
              </div>

              <div className="rounded-xl border border-white/12 bg-[#0d0c14] p-4 2xl:p-5 space-y-2.5 slide-body font-mono-code leading-relaxed flex flex-col justify-center">
                <button
                  type="button"
                  onClick={() => setPromptBlockIdx(0)}
                  className={`text-left rounded-md px-3 py-2 transition-all border ${
                    promptBlockIdx === 0
                      ? 'bg-[#2a2145] border-[#b5a7ff] text-white'
                      : 'border-transparent text-[#dcd4f5] hover:bg-white/5'
                  }`}
                >
                  <span className="text-[#b5a7ff] font-bold">[Rôle]</span> Tu es un assistant IA expert en service client bancaire.
                </button>

                <button
                  type="button"
                  onClick={() => setPromptBlockIdx(1)}
                  className={`text-left rounded-md px-3 py-2 transition-all border ${
                    promptBlockIdx === 1
                      ? 'bg-[#132922] border-[#10B981] text-white'
                      : 'border-transparent text-[#6ee7b7] hover:bg-white/5'
                  }`}
                >
                  <span className="font-bold">[Classe Linear SVM]</span> Département :{' '}
                  <span className="underline">{currentCase.dept}</span> | Plainte :{' '}
                  <span lang="en" className="text-white/90">&quot;{currentCase.input.slice(1, 56)}…&quot;</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPromptBlockIdx(2)}
                  className={`text-left rounded-md px-3 py-2 transition-all border ${
                    promptBlockIdx === 2
                      ? 'bg-[#252c14] border-[#d5ff60] text-white'
                      : 'border-transparent text-[#d5ff60] hover:bg-white/5'
                  }`}
                >
                  <span className="font-bold">[4 Rubriques]</span> 1. Résumé FR · 2. Cause probable · 3. Urgence · 4. Brouillon EN
                </button>

                <button
                  type="button"
                  onClick={() => setPromptBlockIdx(3)}
                  className={`text-left rounded-md px-3 py-2 transition-all border ${
                    promptBlockIdx === 3
                      ? 'bg-[#2e2315] border-amber-400 text-white'
                      : 'border-transparent text-amber-200 hover:bg-white/5'
                  }`}
                >
                  <span className="font-bold">[Contraintes]</span> 2 phrases max (résumé) · 1 phrase (cause) · ton professionnel
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {REAL_PROMPT_BLOCKS.map((blk, i) => (
                  <button
                    key={blk.id}
                    type="button"
                    aria-pressed={promptBlockIdx === i}
                    onClick={() => setPromptBlockIdx(i)}
                    className={`px-3 py-1.5 rounded-sm slide-tech border transition-colors ${
                      promptBlockIdx === i
                        ? 'bg-[#b5a7ff] text-[#14131c] border-[#b5a7ff] font-bold'
                        : 'bg-[#100f18] text-[#cfcbe0] border-[#353147] hover:border-[#b5a7ff]'
                    }`}
                  >
                    {blk.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Secondary (~38%): Explanation of Selected Prompt Block */}
            <div className="lg:col-span-5 rounded-2xl bg-[#cbb9fb] text-[#1f163c] p-5 2xl:p-7 flex flex-col justify-between gap-4 shadow-xl">
              <div className="space-y-2">
                <span className="slide-tech font-bold text-[#452a81] uppercase tracking-wider">
                  Bloc sélectionné
                </span>
                <h3 className="font-display font-bold slide-title text-[#1f163c] m-0">
                  {activeBlock.label}
                </h3>
              </div>

              <motion.div
                key={activeBlock.id}
                initial={{ opacity: 0.45, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-[#9684be] bg-[#ede7ff] p-5 space-y-3 my-auto"
              >
                <div className="font-mono-code slide-label font-bold text-[#3b2273]">
                  {activeBlock.snippet}
                </div>
                <p className="slide-body font-medium text-[#1b1134] m-0 leading-snug">
                  {activeBlock.explanation}
                </p>
              </motion.div>

              <div className="rounded-xl border border-[#9684be] bg-[#dfd4ff] p-4 slide-label text-[#1f163c]">
                <strong>Principe clé :</strong> Gemini ne reclasse pas la plainte — il reçoit la catégorie validée par{' '}
                <strong>Linear SVM</strong> pour rédiger une synthèse fiable.
              </div>
            </div>
          </div>
        )}

        {stage === 'generation' && (
          <div className="group relative rounded-2xl bg-[#cbb9fb] text-[#1f163c] p-5 2xl:p-6 flex flex-col gap-3.5 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#9e8cc9]">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-display font-bold slide-statement text-[#1f163c]">
                  Service SVM : {currentCase.dept}
                </span>
                <span className="slide-tech font-semibold text-[#3b2273] bg-[#ede7ff] px-2.5 py-0.5 rounded-sm border border-[#a595cc]">
                  {currentCase.sourceBadge}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <SubtleReplayButton
                  theme="light"
                  onClick={() => {
                    setGenStage(0);
                    setAutoGen(true);
                  }}
                  label="Relancer la génération Gemini"
                />
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-[#452a81]/35 bg-[#ede7ff] text-[#1f163c] slide-tech font-bold">
                  <ShieldCheck className="w-4 h-4 text-[#047857]" />
                  Validation humaine
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#a595cc] bg-[#ede7ff] px-4 py-2.5 truncate">
              <span className="slide-tech font-bold text-[#452a81] mr-2">Plainte (EN) :</span>
              <span lang="en" className="slide-label text-[#1f163c]">
                {currentCase.input}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <motion.div
                animate={{ opacity: genStage >= 1 ? 1 : 0.2, y: genStage >= 1 ? 0 : 6 }}
                transition={{ duration: 0.28 }}
                className="rounded-xl border border-[#9684be] bg-[#dfd4ff] p-4 flex flex-col justify-center gap-1.5"
              >
                <span className="flex items-center gap-2 slide-label font-bold text-[#3b2273]">
                  <FileText className="w-5 h-5" /> 1. Résumé manager (FR)
                </span>
                <p className="slide-body font-medium text-[#1b1134] m-0 leading-snug">
                  {currentCase.summary}
                </p>
              </motion.div>

              <motion.div
                animate={{ opacity: genStage >= 2 ? 1 : 0.2, y: genStage >= 2 ? 0 : 6 }}
                transition={{ duration: 0.28 }}
                className="rounded-xl border border-[#9684be] bg-[#dfd4ff] p-4 flex flex-col justify-center gap-1.5"
              >
                <span className="flex items-center gap-2 slide-label font-bold text-[#3b2273]">
                  <AlertTriangle className="w-5 h-5" /> 2. Cause probable
                </span>
                <p className="slide-body font-medium text-[#241645] m-0 leading-snug">
                  {currentCase.rootCause}
                </p>
              </motion.div>

              <motion.div
                animate={{ opacity: genStage >= 3 ? 1 : 0.2, y: genStage >= 3 ? 0 : 6 }}
                transition={{ duration: 0.28 }}
                className="rounded-xl border border-rose-700/35 bg-rose-100/90 p-4 flex flex-col justify-center gap-1.5"
              >
                <span className="flex items-center gap-2 slide-label text-rose-900 font-bold">
                  <AlertCircle className="w-5 h-5" /> 3. Niveau d&apos;urgence
                </span>
                <span className="slide-statement font-extrabold text-rose-950">
                  {currentCase.urgency}
                </span>
              </motion.div>

              <motion.div
                animate={{ opacity: genStage >= 4 ? 1 : 0.2, y: genStage >= 4 ? 0 : 6 }}
                transition={{ duration: 0.28 }}
                className="rounded-xl border border-[#a595cc] bg-[#ede7ff] p-4 flex flex-col justify-center gap-1.5"
              >
                <span className="flex items-center gap-2 slide-label text-[#3b2273] font-bold">
                  <Mail className="w-5 h-5" /> 4. Brouillon de réponse (EN)
                </span>
                <p lang="en" className="slide-label italic text-[#1f163c] m-0 leading-snug">
                  {currentCase.email}
                </p>
              </motion.div>
            </div>
          </div>
        )}

        {stage === 'reliability' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 2xl:gap-5 items-stretch">
            {/* Left Primary (~60%): Large Animated Fallback Cascade */}
            <div className="group relative lg:col-span-7 rounded-2xl border border-[#3a364b] bg-[#161522] p-5 2xl:p-7 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold slide-statement text-white m-0">
                    Cascade Fallback API (3 modèles Flash)
                  </h3>
                  <p className="slide-label text-[#cfcbe0] m-0 mt-1">
                    <strong>Fallback :</strong> essayer un modèle de secours lorsqu&apos;un appel au modèle principal échoue.
                  </p>
                </div>
                <SubtleReplayButton
                  onClick={() => {
                    setFallbackStep(0);
                    setSimulatingFallback(true);
                  }}
                  label="Relancer la cascade fallback"
                />
              </div>

              <div className="space-y-3 my-auto">
                {fallbackModels.map((m, idx) => {
                  const isFailed = idx < fallbackStep;
                  const isSuccess = idx === 2 && fallbackStep === 2;
                  const isTrying = idx === fallbackStep && simulatingFallback;
                  return (
                    <motion.div
                      key={m.name}
                      initial={false}
                      animate={{ opacity: idx <= fallbackStep ? 1 : 0.45 }}
                      className={`rounded-xl border px-4 py-4 flex items-center justify-between gap-3 transition-colors ${
                        isSuccess
                          ? 'border-[#10B981] bg-[#132620] text-white'
                          : isFailed
                          ? 'border-amber-400/45 bg-amber-950/25 text-amber-200'
                          : 'border-[#332f44] bg-[#100f18] text-[#bcbacb]'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="font-mono-code slide-body font-bold block truncate">
                          {idx + 1}. {m.name}
                        </span>
                        <span className="slide-tech text-[#a6a0b8]">{m.role}</span>
                      </div>
                      <span
                        className={`slide-label font-bold shrink-0 ${
                          isSuccess ? 'text-[#6ee7b7]' : isFailed ? 'text-amber-300' : 'text-[#b5a7ff]'
                        }`}
                      >
                        {isSuccess
                          ? m.statusOk
                          : isFailed
                          ? `${m.statusErr} → Bascule`
                          : isTrying
                          ? 'Appel en cours…'
                          : 'En attente'}
                      </span>
                    </motion.div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 slide-tech text-[#cfcbe0]">
                <span>Sortie : texte structuré (notebook) / JSON (app web)</span>
                <span className="text-[#6ee7b7] font-semibold">Tolérance aux quotas API</span>
              </div>
            </div>

            {/* Right Secondary (~40%): Human Governance & Security */}
            <div className="lg:col-span-5 rounded-2xl border border-[#10B981]/45 bg-[#12201c] p-5 2xl:p-7 flex flex-col justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#10B981]/20 border border-[#10B981]/45 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6 text-[#6ee7b7]" />
                </div>
                <div>
                  <span className="slide-tech font-bold text-[#6ee7b7] uppercase tracking-wider block">
                    Gouvernance bancaire
                  </span>
                  <h3 className="font-display font-bold slide-statement text-white m-0">
                    Validation humaine requise
                  </h3>
                </div>
              </div>

              <div className="space-y-3 my-auto">
                <div className="rounded-xl border border-white/10 bg-[#0d1714] p-4 space-y-1">
                  <div className="slide-label font-bold text-[#d5ff60]">1. Jamais d&apos;envoi automatique</div>
                  <p className="slide-label text-[#e4e0f2] m-0">
                    Le conseiller relit, vérifie les montants et valide avant d&apos;envoyer au client.
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-[#0d1714] p-4 space-y-1">
                  <div className="slide-label font-bold text-[#b5a7ff]">2. Clé API protégée côté serveur</div>
                  <p className="slide-label text-[#e4e0f2] m-0">
                    Aucune clé exposée dans le navigateur ou le code client.
                  </p>
                </div>
              </div>

              <div className="slide-tech text-[#a9c7bd]">
                Exemple validé en conditions réelles : Cellule 5 du notebook (`gemini-flash-lite-latest`).
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Optional Fallback Code Modal */}
      {showFallbackModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fallback-code-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowFallbackModal(false);
          }}
        >
          <div className="w-full max-w-2xl max-h-[85dvh] overflow-y-auto rounded-lg border border-[#5d5472] bg-[#171622] p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 id="fallback-code-title" className="font-display font-bold slide-statement text-white">
                Code réel du notebook — call_gemini_with_fallback()
              </h3>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setShowFallbackModal(false)}
                className="p-1.5 rounded border border-[#4a4360] text-[#e5e3ee] hover:border-[#d5ff60]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <LiveCodeRunner
              compact
              title="notebook_cell_5.py"
              runLabel="Simuler la boucle"
              lines={[
                [{ text: 'for ', type: 'kw' }, { text: 'model_name ' }, { text: 'in ', type: 'kw' }, { text: 'available_models:' }],
                [{ text: '    try: return ', type: 'kw' }, { text: 'client.models.generate_content(model=model_name, contents=prompt)' }],
                [{ text: '    except ', type: 'kw' }, { text: '(ServerError, ClientError) as e: time.sleep(1)' }],
                [{ text: 'raise ', type: 'kw' }, { text: 'Exception("Aucun modèle Flash disponible")', type: 'str' }],
              ]}
              steps={[
                { lineIndex: 0, log: '1. Tentative gemini-2.5-flash -> Indisponible (404)', status: 'warn' },
                { lineIndex: 2, log: '2. Tentative gemini-flash-latest -> Saturé (503)', status: 'warn' },
                { lineIndex: 1, log: '3. Tentative gemini-flash-lite-latest -> Réponse reçue', status: 'ok' },
              ]}
            />
          </div>
        </div>
      )}

      {/* Optional Transformer Attention Modal */}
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
          <div className="w-full max-w-2xl max-h-[85dvh] overflow-y-auto rounded-lg border border-[#5d5472] bg-[#1a1726] text-white p-5 sm:p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <span className="slide-tech font-medium text-[#d5ff60]">
                  Principe d&apos;Attention Transformer · Exemple pédagogique
                </span>
                <h3 id="att-dialog-title" className="font-display font-bold slide-statement text-white mt-0.5">
                  Liaison contextuelle entre les mots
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
                  className={`px-3.5 py-1.5 rounded-sm font-mono-code slide-tech border whitespace-nowrap shrink-0 ${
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
                    <div className="flex justify-between slide-tech font-mono-code mb-1">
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
                <div className="grid grid-cols-4 gap-1 text-center font-mono-code slide-tech">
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
                          className={`py-1.5 rounded-xs slide-tech tabular-nums ${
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
    </SlideShell>
  );
};

export const DeploySlide: React.FC<JumpProps> = ({ onJump }) => {
  const [offlineDemoOpen, setOfflineDemoOpen] = useState<boolean>(false);
  const [activeNode, setActiveNode] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(true);

  useEffect(() => {
    if (!autoPlay) return;
    if (activeNode >= 3) {
      setAutoPlay(false);
      return;
    }
    const id = window.setTimeout(() => setActiveNode((s) => s + 1), 650);
    return () => window.clearTimeout(id);
  }, [autoPlay, activeNode]);

  const archNodes = [
    {
      step: '1. Entraînement',
      title: 'Notebook Kaggle',
      stat: '19 969 textes · F1 0,8515',
      detail: 'Entraînement unique TF-IDF (15 000) + Linear SVM. Joblib utilisé dans le notebook pour sauvegarder les modèles.',
      icon: Laptop,
      zone: 'offline' as const,
    },
    {
      step: '2. Export JSON',
      title: 'kaggle-artifacts.json',
      stat: 'Vocabulaire · IDF · Poids SVM',
      detail: 'json.dump() exporte vocab, valeurs IDF, coefficients, intercepts et n-grammes.',
      icon: Database,
      zone: 'offline' as const,
    },
    {
      step: '3. Inférence TypeScript',
      title: 'svmClassifier.ts',
      stat: 'Routage CPU instantané',
      detail: 'Reporte TF-IDF + score de décision SVM entièrement en TypeScript, sans Python en prod.',
      icon: GitBranch,
      zone: 'live' as const,
    },
    {
      step: '4. Application',
      title: 'App Web + Gemini',
      stat: 'Hébergée sur Railway · 4 rubriques',
      detail: 'Affiche le routage et le brouillon au conseiller en ligne.',
      icon: Globe,
      zone: 'live' as const,
    },
  ];

  useEffect(() => {
    if (!offlineDemoOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOfflineDemoOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [offlineDemoOpen]);

  const recordedCase = GENAI_PRESCRIPTIVE_CASES[0];
  const currentArch = archNodes[activeNode];
  const deployedAppUrl =
    (import.meta.env.VITE_RAILWAY_APP_URL as string | undefined)?.trim() || '/';

  return (
    <SlideShell
      theme="light"
      stepBadge="Étape 06 / 06"
      onStepClick={() => onJump(1)}
      question={SLIDES_META[11].question}
      title={
        <>
          De l&apos;entraînement hors ligne à{' '}
          <span className="text-[#6144c2]">l&apos;hébergement sur Railway.</span>
        </>
      }
    >
      <div className="flex flex-col gap-4 2xl:gap-5">
        {/* Zone 1: Enlarged 2-Zone Offline -> Bridge -> Live Architecture */}
        <div className="group relative rounded-2xl border border-[#d3cfdf] bg-white p-5 2xl:p-7 flex flex-col justify-between gap-4 shadow-xs min-h-[300px] xl:min-h-[330px] 2xl:min-h-[400px]">
          <SubtleReplayButton
            theme="light"
            onClick={() => {
              setActiveNode(0);
              setAutoPlay(true);
            }}
            label="Relancer le flux d'architecture"
            className="absolute top-3 right-3 z-10"
          />

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 2xl:gap-5 items-stretch">
            {/* Offline Zone */}
            <div className="rounded-xl border border-[#dcd4f5] bg-[#faf8ff] p-4 2xl:p-5 flex flex-col justify-between gap-3">
              <div className="slide-label font-bold text-[#5934b5]">
                HORS LIGNE · Entraînement unique
              </div>
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {archNodes.slice(0, 2).map((s, idx) => {
                  const Icon = s.icon;
                  const active = activeNode === idx;
                  return (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => {
                        setAutoPlay(false);
                        setActiveNode(idx);
                      }}
                      className={`text-left rounded-xl border-2 p-4 2xl:p-5 flex flex-col justify-between gap-3 transition-all ${
                        active
                          ? 'border-[#6144c2] bg-white shadow-md scale-[1.02]'
                          : 'border-[#dedbe8] bg-white/80 hover:border-[#6144c2]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="slide-tech font-bold text-[#5934b5]">{s.step}</span>
                        <div className="w-11 h-11 rounded-lg bg-[#f3efff] flex items-center justify-center">
                          <Icon className="w-6 h-6 text-[#5934b5]" />
                        </div>
                      </div>
                      <div className="space-y-1.5 my-auto">
                        <h3 className="font-display font-bold slide-statement text-[#181622] m-0">
                          {s.title}
                        </h3>
                        <p className="slide-label text-[#575366] m-0 leading-snug">{s.detail}</p>
                      </div>
                      <div className="font-mono-code slide-tech font-semibold text-[#452a81] bg-[#f4f0ff] px-3 py-1.5 rounded-sm">
                        {s.stat}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Animated Data Bridge */}
            <div className="flex lg:flex-col items-center justify-center gap-2 px-1 py-2">
              <motion.div
                animate={{ x: [0, 6, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                className="w-12 h-12 rounded-full bg-[#181622] text-[#d5ff60] flex items-center justify-center shadow-md"
              >
                <ArrowRight className="w-6 h-6" />
              </motion.div>
              <span className="font-mono-code slide-tech font-bold text-[#452a81] text-center">
                Paramètres JSON
              </span>
            </div>

            {/* Live Zone */}
            <div className="rounded-xl border border-[#a7f3d0] bg-[#f4fdf9] p-4 2xl:p-5 flex flex-col justify-between gap-3">
              <div className="slide-label font-bold text-[#047857]">
                TEMPS RÉEL · Requête conseiller
              </div>
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {archNodes.slice(2, 4).map((s, offset) => {
                  const idx = offset + 2;
                  const Icon = s.icon;
                  const active = activeNode === idx;
                  return (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => {
                        setAutoPlay(false);
                        setActiveNode(idx);
                      }}
                      className={`text-left rounded-xl border-2 p-4 2xl:p-5 flex flex-col justify-between gap-3 transition-all ${
                        active
                          ? 'border-[#10B981] bg-white shadow-md scale-[1.02]'
                          : 'border-[#cceee0] bg-white/80 hover:border-[#10B981]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="slide-tech font-bold text-[#047857]">{s.step}</span>
                        <div className="w-11 h-11 rounded-lg bg-[#ecfdf5] flex items-center justify-center">
                          <Icon className="w-6 h-6 text-[#047857]" />
                        </div>
                      </div>
                      <div className="space-y-1.5 my-auto">
                        <h3 className="font-display font-bold slide-statement text-[#181622] m-0">
                          {s.title}
                        </h3>
                        <p className="slide-label text-[#4a4559] m-0 leading-snug">{s.detail}</p>
                      </div>
                      <div className="font-mono-code slide-tech font-semibold text-[#047857] bg-[#ecfdf5] px-3 py-1.5 rounded-sm">
                        {s.stat}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#e2deed] bg-[#f8f7fc] px-4 py-3 flex flex-wrap items-center justify-between gap-2 slide-label text-[#181622]">
            <span>
              <strong className="text-[#5934b5]">{currentArch.step} · {currentArch.title}</strong> — {currentArch.stat}
            </span>
            <span className="font-mono-code slide-tech text-[#047857] font-bold">
              Clé API sécurisée côté serveur
            </span>
          </div>
        </div>

        {/* Zone 2: Honest Deployment Launch & Recorded Backup */}
        <div className="rounded-2xl bg-[#161522] text-white p-5 2xl:p-6 border border-[#363149] flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1.5">
            <div className="slide-tech font-semibold text-[#d5ff60]">
              {deployedAppUrl
                ? 'Déploiement Railway configuré · Démonstration conseiller'
                : 'Cible de déploiement : Railway · Mode secours prêt'}
            </div>
            <div className="font-display font-bold slide-statement text-white">
              {deployedAppUrl || 'FinSight Analytics — Application Conseiller'}
            </div>
            <div className="flex flex-wrap items-center gap-2.5 slide-label text-[#cfcbe0]">
              <span>1. Plainte EN</span>
              <ArrowRight className="w-4 h-4 text-[#b5a7ff]" />
              <span className="text-[#6ee7b7] font-semibold">2. Routage SVM</span>
              <ArrowRight className="w-4 h-4 text-[#b5a7ff]" />
              <span className="text-[#b5a7ff] font-semibold">3. Brouillon Gemini</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setOfflineDemoOpen(true)}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-sm slide-label font-semibold transition-colors whitespace-nowrap shrink-0 ${
                deployedAppUrl
                  ? 'border border-[#4a4361] bg-[#221f31] hover:border-[#b5a7ff] text-[#e6e1f5]'
                  : 'bg-[#d5ff60] hover:bg-[#e3ff92] text-[#141a0d] font-bold'
              }`}
            >
              <WifiOff className="w-4 h-4 shrink-0" />
              Démo enregistrée (secours)
            </button>

            {deployedAppUrl ? (
              <a
                href={deployedAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm bg-[#d5ff60] hover:bg-[#e3ff92] text-[#141a0d] font-bold slide-label transition-colors whitespace-nowrap shrink-0"
              >
                Ouvrir l&apos;application Railway
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : (
              <div className="inline-flex items-center gap-2 px-4 py-3 rounded-sm border border-[#4a4361] bg-[#1e1b2c] text-[#cfcbe0] font-mono-code slide-tech whitespace-nowrap shrink-0">
                <span>URL Railway : VITE_RAILWAY_APP_URL non définie</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Offline Preloaded Recorded Demo Modal */}
      {offlineDemoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="offline-demo-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOfflineDemoOpen(false);
          }}
        >
          <div className="w-full max-w-2xl max-h-[85dvh] overflow-y-auto rounded-lg border border-[#5d5472] bg-[#171622] text-white p-5 space-y-3 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="slide-tech font-medium text-[#d5ff60]">
                  Secours hors-ligne · Exemple authentique préchargé (Cell 5)
                </span>
                <h3 id="offline-demo-title" className="font-display font-bold slide-statement text-white">
                  Sortie enregistrée du pipeline complet
                </h3>
              </div>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setOfflineDemoOpen(false)}
                className="p-1.5 rounded border border-[#4a4360] text-[#e5e3ee] hover:border-[#d5ff60]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded border border-white/10 bg-[#100f18] p-3.5 slide-label">
              <span className="block font-semibold text-[#b5a7ff] mb-1">
                Entrée réelle du jeu de test
              </span>
              <p lang="en" className="m-0 text-[#e6e1f5]">{recordedCase.input}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 slide-label">
              <div className="rounded border border-[#10B981]/50 bg-[#132620] p-3">
                <span className="block slide-tech text-[#6ee7b7]">Prédiction Linear SVM</span>
                <strong className="text-white">{recordedCase.dept}</strong>
              </div>
              <div className="rounded border border-rose-500/40 bg-rose-950/30 p-3">
                <span className="block slide-tech text-rose-300">Urgence Gemini</span>
                <strong className="text-white">{recordedCase.urgency}</strong>
              </div>
            </div>

            <div className="rounded border border-white/10 bg-[#100f18] p-3.5 slide-label space-y-2">
              <div>
                <strong className="text-[#d5ff60]">Résumé :</strong> {recordedCase.summary}
              </div>
              <div>
                <strong className="text-[#b5a7ff]">Cause probable :</strong> {recordedCase.rootCause}
              </div>
              <div className="italic text-[#cfcbe0] pt-2 border-t border-white/10" lang="en">
                {recordedCase.email}
              </div>
            </div>
          </div>
        </div>
      )}
    </SlideShell>
  );
};

export const OutroSlide: React.FC<JumpProps> = ({ onJump }) => {
  const [detailsOpen, setDetailsOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!detailsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailsOpen]);

  const storyChapters = [
    {
      num: '01',
      label: 'Ce que nous avons construit',
      headline: 'Un pipeline hybride bout-en-bout',
      accent: 'text-[#6ee7b7]',
      topBar: 'border-t-[#10B981] bg-[#121d1a]/90 border-white/10',
      summary:
        'De 3,08 Go CFPB à 19 969 textes stratifiés, routés vers 5 services par Linear SVM puis synthétisés par Gemini avec validation humaine.',
    },
    {
      num: '02',
      label: 'Ce que nos expériences démontrent',
      headline: '89,73 % · 0,8515 F1',
      accent: 'text-[#d5ff60]',
      topBar: 'border-t-[#d5ff60] bg-[#181c14]/90 border-white/10',
      summary:
        'TF-IDF (1, 2) + Linear SVM (class_weight="balanced") surclasse Logistic Regression (0,8466) et Naive Bayes (0,7050) sans fuite de données.',
    },
    {
      num: '03',
      label: 'Ce qu’il reste à améliorer',
      headline: 'Credit card (0,69) & multilingue',
      accent: 'text-[#b5a7ff]',
      topBar: 'border-t-[#7856ec] bg-[#171424]/90 border-white/10',
      summary:
        'Évaluer FinBERT/DeBERTa sur les classes proches, relier un RAG aux procédures internes et étendre au français, à l’arabe et au contexte marocain.',
    },
  ];

  const detailedSections = [
    {
      title: 'Contributions réalisées',
      accent: 'text-[#6ee7b7]',
      items: [
        'Pipeline 3,08 Go → 19 969 textes stratifiés (sans fuite de données)',
        '89,73 % Accuracy · 0,8515 F1-Macro sur 3 994 tests',
        'Benchmark rigoureux de 3 modèles (Linear SVM, LogReg, MNB)',
        'Prompt Gemini structuré + boucle fallback + hébergement sur Railway',
      ],
    },
    {
      title: 'Limites identifiées',
      accent: 'text-amber-300',
      items: [
        'Déséquilibre 9:1 : Credit card reste à F1 = 0,69 (5,2 % du corpus)',
        'Corpus anglophone issu du CFPB (États-Unis)',
        'Suppression des chiffres (montants exacts et dates retirés)',
        'Relecture humaine obligatoire avant tout envoi client',
      ],
    },
    {
      title: 'Perspectives d’évolution',
      accent: 'text-[#b5a7ff]',
      items: [
        'Évaluer FinBERT / DeBERTa pour les ambiguïtés sémantiques fines',
        'Ajouter un RAG connecté aux procédures bancaires internes',
        'Adapter au français, à l’arabe et au contexte bancaire marocain',
        'Mettre en place une évaluation automatique des réponses Gemini',
      ],
    },
  ];

  return (
    <SlideShell
      theme="dark"
      stepBadge="Conclusion"
      onStepClick={() => onJump(0)}
      question={SLIDES_META[12].question}
      title={
        <>
          Bilan, preuves <span className="text-[#d5ff60]">&amp; prochaines étapes.</span>
        </>
      }
      headerRight={
        <>
          <button
            type="button"
            onClick={() => setDetailsOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#454057] bg-[#171624] hover:border-[#b5a7ff] slide-tech font-medium text-[#e6e1f5] transition-colors whitespace-nowrap"
          >
            <ListChecks className="w-4 h-4 text-[#b5a7ff]" />
            Limites &amp; perspectives détaillées
          </button>
          <button
            type="button"
            onClick={() => onJump(0)}
            className="px-3.5 py-1.5 rounded-sm border border-[#d5ff60]/60 bg-[#171624] hover:bg-[#d5ff60] hover:text-[#141a0d] slide-tech font-semibold text-[#d5ff60] transition-colors whitespace-nowrap"
          >
            Accueil
          </button>
        </>
      }
    >
      <div className="flex flex-col justify-between gap-6 min-h-[380px] xl:min-h-[430px] 2xl:min-h-[500px]">
        {/* Coherent 3-Chapter Closing Story Arc */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-5 2xl:gap-7 items-stretch">
          {storyChapters.map((ch) => (
            <article
              key={ch.num}
              className={`rounded-xl border border-t-4 p-6 2xl:p-8 flex flex-col justify-between gap-5 ${ch.topBar}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`slide-label font-bold ${ch.accent}`}>{ch.label}</span>
                <span className={`font-mono-code slide-statement font-extrabold opacity-80 ${ch.accent}`}>
                  {ch.num}
                </span>
              </div>

              <h3 className="font-display font-extrabold text-[clamp(1.65rem,2.35vw,2.75rem)] leading-tight tracking-tight text-white m-0 my-auto">
                {ch.headline}
              </h3>

              <p className="slide-body text-[#e6e2f2] m-0 leading-relaxed pt-4 border-t border-white/10">
                {ch.summary}
              </p>
            </article>
          ))}
        </div>

        {/* Clean Credits Footer */}
        <div className="pt-4 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 slide-body text-[#cfcbe0]">
          <span>
            <strong className="text-white">Master IASDO</strong> · Nissrine Bestout &amp; Meryem El Osmani
          </span>
          <span>Encadré par Pr. Doha Haloui</span>
        </div>
      </div>

      {/* Optional Detailed Limits & Perspectives Modal */}
      {detailsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="outro-details-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDetailsOpen(false);
          }}
        >
          <div className="w-full max-w-4xl max-h-[85dvh] overflow-y-auto rounded-xl border border-[#5d5472] bg-[#171622] text-white p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between gap-4">
              <h3 id="outro-details-title" className="font-display font-bold slide-statement text-white m-0">
                Bilan scientifique complet — Contributions, limites &amp; perspectives
              </h3>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setDetailsOpen(false)}
                className="p-1.5 rounded border border-[#4a4360] text-[#e5e3ee] hover:border-[#d5ff60]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {detailedSections.map((sec) => (
                <div key={sec.title} className="rounded-xl border border-white/10 bg-[#100f18] p-4 space-y-3">
                  <h4 className={`font-display font-bold slide-label m-0 ${sec.accent}`}>
                    {sec.title}
                  </h4>
                  <ul className="space-y-2.5 m-0 p-0 list-none slide-tech text-[#ebe8f5]">
                    {sec.items.map((item) => (
                      <li key={item} className="flex items-start gap-2 leading-snug">
                        <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${sec.accent}`} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </SlideShell>
  );
};
