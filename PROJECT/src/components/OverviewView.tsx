import React, { useMemo, useState } from "react";
import { ArrowUpRight, Database, FileText, ShieldCheck, Smile } from "lucide-react";
import type {
  ComplaintTicket,
  KaggleDatasetSummary,
  ProductCategory,
} from "../types";
import { PRODUCT_SHORT_LABELS } from "../data/kaggleDataset";

interface OverviewViewProps {
  tickets: ComplaintTicket[];
  summary: KaggleDatasetSummary;
  onSelectTicket: (ticket: ComplaintTicket) => void;
  onFilterByCategory: (category: ProductCategory) => void;
  onFilterByTimelyResponse: (timely: "Yes" | "No") => void;
  onGoToReports: () => void;
  onViewAll: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  tickets,
  summary,
  onSelectTicket,
  onFilterByCategory,
  onFilterByTimelyResponse,
  onGoToReports,
  onViewAll,
}) => {
  const [yearWindow, setYearWindow] = useState<"all" | "recent">("all");
  const [hoveredYear, setHoveredYear] = useState<string | null>(null);

  const visibleYears = useMemo(() => {
    if (yearWindow === "all") return summary.annualVolume;
    return summary.annualVolume.slice(-6);
  }, [summary.annualVolume, yearWindow]);
  const activeIndex = Math.max(
    0,
    visibleYears.findIndex((point) => point.year === hoveredYear) < 0
      ? visibleYears.length - 1
      : visibleYears.findIndex((point) => point.year === hoveredYear)
  );
  const activePoint = visibleYears[activeIndex];
  const recentTickets = useMemo(
    () =>
      [...tickets]
        .sort((left, right) =>
          (right.dateReceived ?? "").localeCompare(left.dateReceived ?? "")
        )
        .slice(0, 5),
    [tickets]
  );
  const bestBenchmark = summary.modelBenchmarks.find(
    (benchmark) => benchmark.name === summary.modelName
  );
  const maxValue = Math.max(1, ...visibleYears.map((point) => point.totalSampled));

  const chartW = 760;
  const chartH = 250;
  const padL = 48;
  const padR = 24;
  const padT = 28;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const chartMax = Math.ceil(maxValue / 500) * 500 || 500;
  const getX = (index: number) =>
    visibleYears.length <= 1
      ? padL + plotW / 2
      : padL + (index / (visibleYears.length - 1)) * plotW;
  const getY = (value: number) => padT + plotH - (value / chartMax) * plotH;
  const volumeLine = visibleYears
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${getX(index).toFixed(1)} ${getY(point.totalSampled).toFixed(1)}`
    )
    .join(" ");
  const timelyRate =
    summary.timelyResponseRate === null
      ? "—"
      : `${summary.timelyResponseRate.toFixed(1)}%`;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#0B4DA2]">
              CFPB Kaggle corpus · evidence-based overview
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
              Consumer complaint sample
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {summary.sampleDateRange
                ? `${summary.sampleDateRange.start} — ${summary.sampleDateRange.end}`
                : "Dates unavailable"}{" "}
              · Stratified sample from {summary.validTop5Total.toLocaleString()} unique narratives
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToReports}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0B4DA2] hover:bg-blue-50"
          >
            Dataset &amp; model report
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Database className="h-4 w-4 text-[#0B4DA2]" />
              Kaggle records in sample
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {summary.stratifiedSampleSize.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Real CFPB rows · no generated records
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <FileText className="h-4 w-4 text-sky-600" />
              Unique valid narratives
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {summary.validTop5Total.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Five selected CFPB product categories
            </p>
          </div>

          <button
            type="button"
            onClick={() => onFilterByTimelyResponse("No")}
            className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-left transition-colors hover:border-amber-300 hover:bg-amber-50/50"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <ShieldCheck className="h-4 w-4 text-amber-600" />
              Company response on time
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {timelyRate}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {summary.timelyResponseCount.toLocaleString()} of{" "}
              {summary.timelyResponseKnownCount.toLocaleString()} known responses · click to inspect late cases
            </p>
          </button>

          <button
            type="button"
            onClick={onGoToReports}
            className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-left transition-colors hover:border-emerald-300 hover:bg-emerald-50/50"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Smile className="h-4 w-4 text-emerald-600" />
              Holdout accuracy · {summary.modelName}
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {bestBenchmark ? `${(bestBenchmark.accuracy * 100).toFixed(2)}%` : "—"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Measured on {summary.testCount.toLocaleString()} held-out complaints
            </p>
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Complaint volume by year
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Counts are computed from the actual stratified sample; select a point to inspect it.
            </p>
          </div>
          <select
            aria-label="Filter complaint chart timeframe"
            value={yearWindow}
            onChange={(event) => {
              setYearWindow(event.target.value as "all" | "recent");
              setHoveredYear(null);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#0B4DA2] focus:outline-none"
          >
            <option value="all">All sample years</option>
            <option value="recent">Most recent six years</option>
          </select>
        </div>

        {activePoint ? (
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_180px] lg:items-center">
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="h-64 w-full min-w-[540px]"
                role="img"
                aria-label="Interactive line chart of annual Kaggle complaint counts"
              >
                {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
                  const value = Math.round(chartMax * fraction);
                  const y = getY(value);
                  return (
                    <g key={fraction}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={chartW - padR}
                        y2={y}
                        stroke="#EEF2F6"
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 text-[10px] font-mono"
                      >
                        {value.toLocaleString()}
                      </text>
                    </g>
                  );
                })}
                {visibleYears.map((point, index) => {
                  const x = getX(index);
                  const y = getY(point.totalSampled);
                  const active = point.year === activePoint.year;
                  return (
                    <g
                      key={point.year}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label={`${point.year}: ${point.totalSampled.toLocaleString()} complaints`}
                      onMouseEnter={() => setHoveredYear(point.year)}
                      onFocus={() => setHoveredYear(point.year)}
                      onClick={() => setHoveredYear(point.year)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setHoveredYear(point.year);
                        }
                      }}
                    >
                      <rect
                        x={x - 20}
                        y={padT}
                        width="40"
                        height={plotH}
                        fill="transparent"
                      />
                      <circle
                        cx={x}
                        cy={y}
                        r={active ? 6 : 4}
                        fill="#0B4DA2"
                        stroke="white"
                        strokeWidth="2"
                      />
                      <text
                        x={x}
                        y={chartH - 8}
                        textAnchor="middle"
                        className={`text-[11px] tabular-nums ${
                          active ? "fill-[#0B4DA2] font-semibold" : "fill-slate-500"
                        }`}
                      >
                        {point.year}
                      </text>
                    </g>
                  );
                })}
                <path
                  d={volumeLine}
                  fill="none"
                  stroke="#0B4DA2"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  pointerEvents="none"
                />
              </svg>
            </div>
            <div className="rounded-xl border border-blue-100 bg-[#F4F8FD] p-4">
              <p className="text-xs font-semibold text-slate-500">YEAR {activePoint.year}</p>
              <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
                {activePoint.totalSampled.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500">sample complaints</p>
              <div className="mt-3 border-t border-blue-100 pt-3">
                <p className="text-xs text-slate-500">
                  Timely responses{" "}
                  <strong className="text-slate-800">
                    {activePoint.timelyCount.toLocaleString()}
                  </strong>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Untimely responses{" "}
                  <strong className="text-slate-800">
                    {activePoint.untimelyCount.toLocaleString()}
                  </strong>
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-5 rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
            No annual counts are available in this sample.
          </p>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Recent sampled complaints
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Latest dates in the stratified Kaggle sample
              </p>
            </div>
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs font-semibold text-[#0B4DA2] hover:underline"
            >
              Open records
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                  <th className="pb-3 pr-3">Date</th>
                  <th className="pb-3 pr-3">Company</th>
                  <th className="pb-3 pr-3">CFPB product</th>
                  <th className="pb-3">Company response</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {recentTickets.map((ticket) => (
                  <tr key={ticket.recordKey} className="hover:bg-[#F4F8FD]/70">
                    <td className="py-3 pr-3 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {ticket.dateReceived ?? "—"}
                    </td>
                    <td className="py-3 pr-3">
                      <button
                        type="button"
                        onClick={() => onSelectTicket(ticket)}
                        className="block max-w-[150px] truncate text-left font-medium text-slate-900 hover:text-[#0B4DA2] hover:underline"
                      >
                        {ticket.company ?? "Company not provided"}
                      </button>
                    </td>
                    <td className="py-3 pr-3 text-xs text-slate-600 whitespace-nowrap">
                      {PRODUCT_SHORT_LABELS[ticket.product]}
                    </td>
                    <td className="py-3 text-xs text-slate-600">
                      {ticket.companyResponse ?? "Not provided"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:p-6">
          <div className="mb-4">
            <h2 className="font-display text-base font-bold text-slate-900">
              Product distribution
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Derived from {summary.stratifiedSampleSize.toLocaleString()} real sampled rows · select a category to filter
            </p>
          </div>
          <div className="space-y-4">
            {summary.categoryDistribution.map((category) => (
              <button
                key={category.product}
                type="button"
                onClick={() => onFilterByCategory(category.product)}
                className="block w-full rounded-lg text-left focus-visible:outline-2 focus-visible:outline-[#0B4DA2]"
              >
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium text-slate-800">
                    {category.shortLabel}
                  </span>
                  <span className="whitespace-nowrap text-xs text-slate-500 tabular-nums">
                    {category.sampleCount.toLocaleString()} ·{" "}
                    <strong className="text-slate-800">{category.sharePercent}%</strong>
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${category.sharePercent}%`,
                      backgroundColor: category.color,
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
