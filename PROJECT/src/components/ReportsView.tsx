import React from "react";
import { Award, CheckCircle2, Database, FileText, Layers } from "lucide-react";
import type { KaggleDatasetSummary } from "../types";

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
    if (diagonal) return `rgba(11, 77, 162, ${(0.2 + ratio * 0.75).toFixed(2)})`;
    if (value === 0) return "#F8FAFC";
    return `rgba(14, 165, 233, ${(0.05 + Math.min(0.4, ratio * 0.6)).toFixed(2)})`;
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200/80 bg-[#F4F8FD] p-5 lg:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Kaggle pipeline · data-derived results
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              {summary.datasetName} · stratified 80/20 split · TF-IDF{" "}
              {summary.tfidfNgramRange}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Source file: {summary.sourceName} · {summary.sourceRows.toLocaleString()} raw rows
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[#0B4DA2]">
            max_features={summary.tfidfMaxFeatures.toLocaleString()}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200/80 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Database className="h-4 w-4 text-[#0B4DA2]" />
              Unique valid narratives
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {summary.validTop5Total.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              From {summary.validTop5RawCount.toLocaleString()} rows with text ·{" "}
              {summary.duplicateNarrativesRemoved.toLocaleString()} duplicate narratives removed
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Layers className="h-4 w-4 text-sky-600" />
              Stratified Kaggle sample
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {summary.stratifiedSampleSize.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {summary.cleanedSampleSize.toLocaleString()} model-eligible ·{" "}
              {summary.droppedShortCount.toLocaleString()} shorter than five words
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <FileText className="h-4 w-4 text-emerald-600" />
              Narrative length · model sample
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {summary.wordCountStats.mean} words avg
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              Median {summary.wordCountStats.median} · IQR {summary.wordCountStats.q25}–
              {summary.wordCountStats.q75} · max {summary.wordCountStats.max.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Award className="h-4 w-4 text-amber-600" />
              Best holdout accuracy
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-[#0B4DA2] tabular-nums">
              {bestBenchmark ? `${(bestBenchmark.accuracy * 100).toFixed(2)}%` : "—"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {summary.modelName} · {summary.testCount.toLocaleString()} held-out rows
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-5 lg:p-6">
          <h3 className="font-display text-base font-bold text-slate-900">
            Model comparison
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Evaluated on the same stratified holdout of {summary.testCount.toLocaleString()} complaints
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="pb-2.5 pr-3">Model</th>
                  <th className="pb-2.5 pr-3 text-right">Accuracy</th>
                  <th className="pb-2.5 pr-3 text-right">F1 weighted</th>
                  <th className="pb-2.5 text-right">F1 macro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {summary.modelBenchmarks.map((benchmark) => (
                  <tr
                    key={benchmark.name}
                    className={benchmark.name === summary.modelName ? "bg-[#F4F8FD]/80" : ""}
                  >
                    <td className="py-3 pr-3 text-xs font-medium text-slate-900">
                      <span className="inline-flex items-center gap-1.5">
                        {benchmark.name === summary.modelName && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        )}
                        {benchmark.name}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-right font-mono text-xs text-slate-900 tabular-nums">
                      {(benchmark.accuracy * 100).toFixed(2)}%
                    </td>
                    <td className="py-3 pr-3 text-right font-mono text-xs text-slate-700 tabular-nums">
                      {benchmark.f1Weighted.toFixed(4)}
                    </td>
                    <td className="py-3 text-right font-mono text-xs text-[#0B4DA2] tabular-nums">
                      {benchmark.f1Macro.toFixed(4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h4 className="mt-6 font-display text-sm font-bold text-slate-900">
            Narrative length by product
          </h4>
          <div className="mt-3 space-y-3">
            {summary.categoryDistribution.map((category) => (
              <div key={category.product} className="space-y-1">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="truncate font-medium text-slate-700">
                    {category.shortLabel}
                  </span>
                  <span className="whitespace-nowrap font-mono text-slate-500 tabular-nums">
                    median {category.medianWords} · Q75 {category.q75Words}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, (category.q75Words / q75Max) * 100)}%`,
                      backgroundColor: category.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-7 lg:p-6">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {summary.modelName} · classification report
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="pb-2.5 pr-3">CFPB product</th>
                    <th className="pb-2.5 pr-3 text-right">Precision</th>
                    <th className="pb-2.5 pr-3 text-right">Recall</th>
                    <th className="pb-2.5 pr-3 text-right">F1</th>
                    <th className="pb-2.5 text-right">Support</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {summary.classReport.map((row) => (
                    <tr key={row.product}>
                      <td className="py-2.5 pr-3 font-medium text-slate-800">
                        {row.shortLabel}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-700">
                        {row.precision.toFixed(2)}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-700">
                        {row.recall.toFixed(2)}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono font-semibold tabular-nums text-[#0B4DA2]">
                        {row.f1Score.toFixed(2)}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-slate-500">
                        {row.support.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Confusion matrix · {summary.testCount.toLocaleString()} holdout records
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Rows: true CFPB product · columns: model prediction
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-center text-xs">
                <thead>
                  <tr>
                    <th className="p-2 text-left text-[11px] font-semibold text-slate-500">
                      True \ Predicted
                    </th>
                    {summary.confusionLabels.map((label) => (
                      <th
                        key={label}
                        className="p-2 text-[11px] font-semibold text-slate-600 whitespace-nowrap"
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
                        <td className="p-2 text-left text-[11px] font-semibold text-slate-700 whitespace-nowrap">
                          {summary.categoryDistribution.find((item) => item.product === rowLabel)
                            ?.shortLabel ?? rowLabel}
                        </td>
                        {row.map((value, columnIndex) => {
                          const diagonal = rowIndex === columnIndex;
                          return (
                            <td
                              key={`${rowIndex}-${columnIndex}`}
                              style={{ backgroundColor: cellColor(value, diagonal) }}
                              className={`border border-white p-2 font-mono tabular-nums ${
                                diagonal && value > matrixMax * 0.35
                                  ? "font-bold text-white"
                                  : "text-slate-800"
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
