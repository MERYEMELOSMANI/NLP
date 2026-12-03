import React from "react";
import { ArrowRight, Award, CheckCircle2, Database, FileText, Layers } from "lucide-react";
import type { KaggleDatasetSummary } from "../types";
import { PRODUCT_COLORS } from "../data/kaggleDataset";

interface ReportsViewProps {
  summary: KaggleDatasetSummary;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ summary }) => {
  const bestBenchmark = summary.modelBenchmarks.find(
    (benchmark) => benchmark.name === summary.modelName
  );
  const matrixMax = Math.max(1, ...summary.confusionMatrix.flat());
  const q75Max = Math.max(
    1,
    ...summary.categoryDistribution.map((category) => category.q75Words)
  );

  const cellColor = (value: number, diagonal: boolean) => {
    const ratio = value / matrixMax;
    if (diagonal) return `rgba(16, 185, 129, ${(0.22 + ratio * 0.68).toFixed(2)})`;
    if (value === 0) return "#100f18";
    return `rgba(217, 119, 6, ${(0.12 + Math.min(0.45, ratio * 0.7)).toFixed(2)})`;
  };

  const benchmarkColors = ["#10B981", "#7856ec", "#D97706"];

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl border border-[#353147] bg-[#151421]/95 p-5 lg:p-6 shadow-xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#7856ec]/16 blur-3xl"
        />

        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-sm border border-[#454057] bg-[#181624] px-2.5 py-0.5 font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#b5a7ff]">
              Corpus Funnel · TF-IDF &amp; Benchmark
            </span>
            <h2 className="mt-2 font-display text-xl font-bold text-white">
              Kaggle pipeline · data-derived results
            </h2>
            <p className="mt-1 text-xs text-[#cfcbe0]">
              {summary.datasetName} · stratified 80/20 split ({summary.trainCount.toLocaleString()} train /{" "}
              {summary.testCount.toLocaleString()} test) · TF-IDF {summary.tfidfNgramRange}
            </p>
            <p className="mt-1 font-mono-code text-[11px] text-[#a6a0b8]">
              Source file: {summary.sourceName} · {summary.sourceRows.toLocaleString()} raw rows
            </p>
          </div>
          <span className="rounded-sm border border-[#d5ff60]/40 bg-[#1f2618] px-3 py-1.5 font-mono-code text-xs font-bold text-[#d5ff60] shadow-xs">
            max_features={summary.tfidfMaxFeatures.toLocaleString()}
          </span>
        </div>

        {/* Visual Data Funnel Strip (echoing CorpusSlide) */}
        <div className="relative mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#0e0d16] p-3 text-xs">
          <div className="rounded-lg border border-[#353147] bg-[#151421] px-3 py-2">
            <span className="block font-mono-code text-[10px] text-[#a6a0b8]">RAW CFPB</span>
            <strong className="font-mono-code text-white tabular-nums">
              {summary.sourceRows.toLocaleString()}
            </strong>
          </div>
          <ArrowRight className="h-4 w-4 text-[#b5a7ff] shrink-0" />
          <div className="rounded-lg border border-[#353147] bg-[#151421] px-3 py-2">
            <span className="block font-mono-code text-[10px] text-[#b5a7ff]">UNIQUE TOP-5</span>
            <strong className="font-mono-code text-white tabular-nums">
              {summary.validTop5Total.toLocaleString()}
            </strong>
          </div>
          <ArrowRight className="h-4 w-4 text-[#b5a7ff] shrink-0" />
          <div className="rounded-lg border border-[#353147] bg-[#151421] px-3 py-2">
            <span className="block font-mono-code text-[10px] text-[#b5a7ff]">STRATIFIED</span>
            <strong className="font-mono-code text-white tabular-nums">
              {summary.stratifiedSampleSize.toLocaleString()}
            </strong>
          </div>
          <ArrowRight className="h-4 w-4 text-[#10B981] shrink-0" />
          <div className="rounded-lg border border-[#10B981]/40 bg-[#12201c] px-3 py-2">
            <span className="block font-mono-code text-[10px] text-[#6ee7b7]">CLEANED (&ge;5w)</span>
            <strong className="font-mono-code text-[#d5ff60] tabular-nums">
              {summary.cleanedSampleSize.toLocaleString()}
            </strong>
          </div>
          <ArrowRight className="h-4 w-4 text-[#d5ff60] shrink-0" />
          <div className="rounded-lg border border-[#7856ec]/45 bg-[#1e1833] px-3 py-2">
            <span className="block font-mono-code text-[10px] text-[#b5a7ff]">HOLDOUT TEST (20%)</span>
            <strong className="font-mono-code text-white tabular-nums">
              {summary.testCount.toLocaleString()}
            </strong>
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-[#3d3752] bg-[#191728] p-4">
            <div className="flex items-center gap-2 font-mono-code text-[11px] font-bold uppercase text-[#b5a7ff]">
              <Database className="h-4 w-4" />
              Unique valid narratives
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold text-white tabular-nums">
              {summary.validTop5Total.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#a6a0b8]">
              From {summary.validTop5RawCount.toLocaleString()} rows with text ·{" "}
              {summary.duplicateNarrativesRemoved.toLocaleString()} duplicates removed
            </p>
          </div>

          <div className="rounded-xl border border-[#353147] bg-[#141320] p-4">
            <div className="flex items-center gap-2 font-mono-code text-[11px] font-bold uppercase text-[#cfcbe0]">
              <Layers className="h-4 w-4 text-[#b5a7ff]" />
              Stratified Kaggle sample
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold text-white tabular-nums">
              {summary.stratifiedSampleSize.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-[#a6a0b8]">
              {summary.cleanedSampleSize.toLocaleString()} model-eligible ·{" "}
              {summary.droppedShortCount.toLocaleString()} &lt; 5 words
            </p>
          </div>

          <div className="rounded-xl border border-[#353147] bg-[#141320] p-4">
            <div className="flex items-center gap-2 font-mono-code text-[11px] font-bold uppercase text-[#cfcbe0]">
              <FileText className="h-4 w-4 text-[#6ee7b7]" />
              Narrative length · sample
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold text-white tabular-nums">
              {summary.wordCountStats.mean} words avg
            </p>
            <p className="mt-1 font-mono-code text-[11px] text-[#a6a0b8] tabular-nums">
              Median {summary.wordCountStats.median} · IQR {summary.wordCountStats.q25}–
              {summary.wordCountStats.q75} · max {summary.wordCountStats.max.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-[#10B981]/50 bg-[#12201c] p-4 text-white shadow-lg">
            <div className="flex items-center gap-2 font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#6ee7b7]">
              <Award className="h-4 w-4 text-[#d5ff60]" />
              Best holdout accuracy
            </div>
            <p className="mt-2 font-display text-3xl font-extrabold text-[#d5ff60] tabular-nums">
              {bestBenchmark ? `${(bestBenchmark.accuracy * 100).toFixed(2)}%` : "—"}
            </p>
            <p className="mt-1 text-xs text-[#a9c7bd]">
              {summary.modelName} · F1-Macro {bestBenchmark ? bestBenchmark.f1Macro.toFixed(4) : "—"}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#353147] bg-[#151421]/95 p-5 lg:col-span-5 lg:p-6 shadow-xl">
          <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#b5a7ff]">
            Benchmark · 3 classifiers
          </span>
          <h3 className="mt-0.5 font-display text-base font-bold text-white">
            Model comparison
          </h3>
          <p className="mt-1 text-xs text-[#a6a0b8]">
            Evaluated on the same stratified holdout of {summary.testCount.toLocaleString()} complaints
          </p>

          {/* Visual Benchmark Bar Chart */}
          <div className="mt-4 space-y-3 rounded-xl border border-white/10 bg-[#0e0d16] p-3.5">
            {summary.modelBenchmarks.map((benchmark, idx) => {
              const color = benchmarkColors[idx] ?? "#b5a7ff";
              const isBest = benchmark.name === summary.modelName;
              return (
                <div key={benchmark.name} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`font-semibold ${isBest ? "text-[#d5ff60]" : "text-[#dcd8eb]"}`}>
                      {benchmark.name}
                    </span>
                    <span className="font-mono-code font-bold text-white tabular-nums">
                      {(benchmark.accuracy * 100).toFixed(2)}% · F1 {benchmark.f1Macro.toFixed(4)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#242133]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, benchmark.accuracy * 100)}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/10 text-xs font-semibold text-[#a6a0b8]">
                  <th className="pb-2.5 pr-3">Model</th>
                  <th className="pb-2.5 pr-3 text-right">Accuracy</th>
                  <th className="pb-2.5 pr-3 text-right">F1 weighted</th>
                  <th className="pb-2.5 text-right">F1 macro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 text-sm">
                {summary.modelBenchmarks.map((benchmark) => {
                  const isBest = benchmark.name === summary.modelName;
                  return (
                    <tr
                      key={benchmark.name}
                      className={isBest ? "bg-[#12201c]" : "hover:bg-[#1d1b2c]"}
                    >
                      <td className="py-3 pr-3 text-xs font-semibold text-white">
                        <span className="inline-flex items-center gap-1.5">
                          {isBest && (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#d5ff60]" />
                          )}
                          {benchmark.name}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-right font-mono-code text-xs font-semibold text-white tabular-nums">
                        {(benchmark.accuracy * 100).toFixed(2)}%
                      </td>
                      <td className="py-3 pr-3 text-right font-mono-code text-xs text-[#cfcbe0] tabular-nums">
                        {benchmark.f1Weighted.toFixed(4)}
                      </td>
                      <td className="py-3 text-right font-mono-code text-xs font-bold text-[#d5ff60] tabular-nums">
                        {benchmark.f1Macro.toFixed(4)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <h4 className="mt-6 font-display text-sm font-bold text-white">
            Narrative length by product
          </h4>
          <div className="mt-3 space-y-3">
            {summary.categoryDistribution.map((category) => (
              <div key={category.product} className="space-y-1">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="truncate font-semibold text-[#dcd8eb]">
                    {category.shortLabel}
                  </span>
                  <span className="whitespace-nowrap font-mono-code text-[#a6a0b8] tabular-nums">
                    median {category.medianWords} · Q75 {category.q75Words}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#242133]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, (category.q75Words / q75Max) * 100)}%`,
                      backgroundColor: PRODUCT_COLORS[category.product] ?? category.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6 rounded-2xl border border-[#353147] bg-[#151421]/95 p-5 lg:col-span-7 lg:p-6 shadow-xl">
          <div>
            <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#6ee7b7]">
              Per-Class Evaluation
            </span>
            <h3 className="mt-0.5 font-display text-base font-bold text-white">
              {summary.modelName} · classification report
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/10 text-xs font-semibold text-[#a6a0b8]">
                    <th className="pb-2.5 pr-3">CFPB product</th>
                    <th className="pb-2.5 pr-3 text-right">Precision</th>
                    <th className="pb-2.5 pr-3 text-right">Recall</th>
                    <th className="pb-2.5 pr-3 text-right">F1</th>
                    <th className="pb-2.5 text-right">Support</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8 text-xs">
                  {summary.classReport.map((row) => (
                    <tr key={row.product} className="hover:bg-[#1d1b2c]">
                      <td className="py-2.5 pr-3 font-semibold text-white">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: PRODUCT_COLORS[row.product] }}
                          />
                          {row.shortLabel}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono-code tabular-nums text-[#cfcbe0]">
                        {row.precision.toFixed(2)}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono-code tabular-nums text-[#cfcbe0]">
                        {row.recall.toFixed(2)}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono-code font-bold tabular-nums text-[#d5ff60]">
                        {row.f1Score.toFixed(2)}
                      </td>
                      <td className="py-2.5 text-right font-mono-code tabular-nums text-[#a6a0b8]">
                        {row.support.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-bold text-white">
                  Confusion matrix · {summary.testCount.toLocaleString()} holdout records
                </h3>
                <p className="mt-1 text-xs text-[#a6a0b8]">
                  Rows: true CFPB product · columns: model prediction (emerald = correct · amber = confusion)
                </p>
              </div>
            </div>
            <div className="mt-3 overflow-x-auto rounded-xl border border-white/10 bg-[#0e0d16] p-3">
              <table className="w-full border-collapse text-center text-xs">
                <thead>
                  <tr>
                    <th className="p-2 text-left font-mono-code text-[11px] font-semibold text-[#b5a7ff]">
                      True \ Pred
                    </th>
                    {summary.confusionLabels.map((label) => (
                      <th
                        key={label}
                        className="p-2 text-[11px] font-semibold text-[#dcd8eb] whitespace-nowrap"
                      >
                        {summary.categoryDistribution.find((item) => item.product === label)
                          ?.shortLabel ?? label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {summary.confusionMatrix.map((row, rowIndex) => {
                    const rowLabel = summary.confusionLabels[rowIndex];
                    return (
                      <tr key={rowLabel}>
                        <td className="p-2 text-left text-[11px] font-semibold text-[#dcd8eb] whitespace-nowrap">
                          {summary.categoryDistribution.find((item) => item.product === rowLabel)
                            ?.shortLabel ?? rowLabel}
                        </td>
                        {row.map((value, columnIndex) => {
                          const diagonal = rowIndex === columnIndex;
                          return (
                            <td
                              key={`${rowIndex}-${columnIndex}`}
                              style={{ backgroundColor: cellColor(value, diagonal) }}
                              className={`border border-[#1b1929] p-2 font-mono-code tabular-nums ${
                                diagonal && value > matrixMax * 0.35
                                  ? "font-extrabold text-[#d5ff60]"
                                  : diagonal
                                    ? "font-bold text-[#6ee7b7]"
                                    : value > 0
                                      ? "text-amber-200"
                                      : "text-[#5c566e]"
                              }`}
                            >
                              {value.toLocaleString()}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
