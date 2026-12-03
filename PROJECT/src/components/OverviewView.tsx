import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Database,
  ShieldCheck,
  Smile,
} from "lucide-react";
import type {
  ComplaintTicket,
  KaggleDatasetSummary,
  ProductCategory,
} from "../types";
import { PRODUCT_COLORS, PRODUCT_SHORT_LABELS } from "../data/kaggleDataset";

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

  const areaPath =
    visibleYears.length > 0
      ? `${volumeLine} L ${getX(visibleYears.length - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : "";
  const activeTimelyPct =
    activePoint && activePoint.totalSampled > 0
      ? Math.round((activePoint.timelyCount / activePoint.totalSampled) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-2xl border border-[#353147] bg-[#151421]/95 p-5 lg:p-6 shadow-xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-[#7856ec]/16 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 bottom-0 h-40 w-40 rounded-full bg-[#d5ff60]/8 blur-3xl"
        />

        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-block rounded-sm border border-[#454057] bg-[#181624] px-2.5 py-0.5 font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#b5a7ff]">
                Customer Operations · Complaint Desk
              </span>
              <span className="inline-block rounded-sm border border-[#10B981]/35 bg-[#12201c] px-2.5 py-0.5 font-mono-code text-[11px] font-semibold text-[#6ee7b7]">
                5 Banking Services Active
              </span>
            </div>
            <h2 className="mt-2.5 font-display text-2xl sm:text-[1.7rem] font-extrabold text-white tracking-tight">
              Banking complaint <span className="text-[#d5ff60]">operations.</span>
            </h2>
            <p className="mt-1 text-sm text-[#cfcbe0]">
              {summary.sampleDateRange
                ? `${summary.sampleDateRange.start} — ${summary.sampleDateRange.end}`
                : "Dates unavailable"}{" "}
              · Monitoring{" "}
              <span className="font-mono-code font-bold text-white">
                {summary.stratifiedSampleSize.toLocaleString()}
              </span>{" "}
              real customer cases across {summary.companyCount.toLocaleString()} financial institutions
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToReports}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#454057] bg-[#1b1929] px-3.5 py-2 text-xs font-semibold text-[#d5ff60] hover:border-[#d5ff60] hover:bg-[#23291b] transition-colors"
          >
            Quality &amp; performance report
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 5-Department Quick Dispatch Strip for the Banker */}
        <div className="relative mt-5 rounded-xl border border-white/10 bg-[#0e0d16] p-3">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#a6a0b8]">
              Quick department filter · click a banking service
            </span>
            <span className="font-mono-code text-[10px] text-[#b5a7ff]">
              {summary.stratifiedSampleSize.toLocaleString()} routed cases
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {summary.categoryDistribution.map((category) => (
              <button
                key={category.product}
                type="button"
                onClick={() => onFilterByCategory(category.product)}
                className="group flex items-center justify-between gap-2 rounded-lg border border-[#2f2b3f] bg-[#151421] px-3 py-2 text-left hover:border-[#d5ff60] hover:bg-[#1c1b2c] transition-all"
              >
                <div className="min-w-0">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-white group-hover:text-[#d5ff60] truncate">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: PRODUCT_COLORS[category.product] ?? category.color,
                      }}
                    />
                    <span className="truncate">{category.shortLabel}</span>
                  </span>
                  <span className="mt-0.5 block font-mono-code text-[10px] text-[#a6a0b8] tabular-nums">
                    {category.sampleCount.toLocaleString()} cases · {category.sharePercent}%
                  </span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#5c566e] group-hover:text-[#d5ff60] transition-colors" />
              </button>
            ))}
          </div>
        </div>

        {/* 4 Dark Bento KPI Cards (Banker-focused metrics) */}
        <div className="relative mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-[#3d3752] bg-[#191728] p-4 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#b5a7ff]">
                Cases in desk queue
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#4a4361] bg-[#241f38] text-[#b5a7ff]">
                <Database className="h-4 w-4" />
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <p className="font-display text-3xl font-extrabold text-white tabular-nums">
                {summary.stratifiedSampleSize.toLocaleString()}
              </p>
              <svg viewBox="0 0 64 20" className="w-16 h-5 shrink-0" aria-hidden="true">
                <rect x="0" y="10" width="10" height="10" rx="1.5" fill="#4f4868" />
                <rect x="13" y="6" width="10" height="14" rx="1.5" fill="#7856ec" />
                <rect x="26" y="8" width="10" height="12" rx="1.5" fill="#b5a7ff" />
                <rect x="39" y="3" width="10" height="17" rx="1.5" fill="#10B981" />
                <rect x="52" y="0" width="12" height="20" rx="1.5" fill="#d5ff60" />
              </svg>
            </div>
            <p className="text-xs text-[#a6a0b8]">
              Real CFPB client complaints · 5 banking services
            </p>
          </div>

          <div className="rounded-xl border border-[#353147] bg-[#141320] p-4 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#cfcbe0]">
                Institutions covered
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#3c394b] bg-[#1e1c2c] text-[#d5ff60]">
                <Building2 className="h-4 w-4" />
              </span>
            </div>
            <p className="font-display text-3xl font-extrabold text-white tabular-nums">
              {summary.companyCount.toLocaleString()}
            </p>
            <p className="text-xs text-[#a6a0b8]">
              Across {summary.validTop5Total.toLocaleString()} verified client complaints
            </p>
          </div>

          <button
            type="button"
            onClick={() => onFilterByTimelyResponse("No")}
            className="group rounded-xl border border-amber-400/35 bg-[#1b1713] p-4 text-left transition-all hover:border-amber-300 hover:bg-[#221c15] flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-amber-300">
                On-time SLA rate
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-950/50 text-amber-300">
                <ShieldCheck className="h-4 w-4" />
              </span>
            </div>
            <div className="w-full space-y-1.5">
              <p className="font-display text-3xl font-extrabold text-white tabular-nums">
                {timelyRate}
              </p>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-amber-400"
                  style={{
                    width: `${summary.timelyResponseRate ?? 0}%`,
                  }}
                />
              </div>
            </div>
            <p className="text-xs text-amber-200/80 group-hover:text-amber-200">
              {summary.timelyResponseCount.toLocaleString()} on time · click for late cases →
            </p>
          </button>

          <button
            type="button"
            onClick={onGoToReports}
            className="group rounded-xl border border-[#10B981]/50 bg-[#12201c] p-4 text-left text-white transition-all hover:border-[#d5ff60] hover:shadow-[0_0_24px_rgba(16,185,129,0.2)] flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#6ee7b7]">
                Auto-routing reliability
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#10B981]/40 bg-[#10B981]/20 text-[#d5ff60]">
                <Smile className="h-4 w-4" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2 w-full">
              <p className="font-display text-3xl font-extrabold text-[#d5ff60] tabular-nums">
                {bestBenchmark ? `${(bestBenchmark.accuracy * 100).toFixed(2)}%` : "—"}
              </p>
              <span className="rounded-sm border border-[#10B981]/40 bg-[#0d1714] px-2 py-0.5 font-mono-code text-[11px] font-bold text-[#6ee7b7]">
                Verified
              </span>
            </div>
            <p className="text-xs text-[#a9c7bd] group-hover:text-white">
              Automatic department dispatch accuracy →
            </p>
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-[#353147] bg-[#151421]/95 p-5 lg:p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#b5a7ff]">
              Temporal Trend · CFPB Intake
            </span>
            <h2 className="mt-0.5 font-display text-lg font-bold text-white">
              Complaint volume by year
            </h2>
            <p className="mt-0.5 text-xs text-[#a6a0b8]">
              Counts computed from the stratified sample; hover or click a node to inspect timeliness.
            </p>
          </div>
          <select
            aria-label="Filter complaint chart timeframe"
            value={yearWindow}
            onChange={(event) => {
              setYearWindow(event.target.value as "all" | "recent");
              setHoveredYear(null);
            }}
            className="rounded-sm border border-[#454057] bg-[#100f18] px-3 py-1.5 text-xs font-semibold text-[#e5e3ee] focus:border-[#d5ff60] focus:outline-none"
          >
            <option value="all">All sample years</option>
            <option value="recent">Most recent six years</option>
          </select>
        </div>

        {activePoint ? (
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_235px] lg:items-stretch">
            <div className="w-full overflow-x-auto rounded-xl border border-white/10 bg-[#0e0d16] p-3">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="h-64 w-full min-w-[540px]"
                role="img"
                aria-label="Interactive line chart of annual Kaggle complaint counts"
              >
                <defs>
                  <linearGradient id="darkVolumeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7856ec" stopOpacity="0.42" />
                    <stop offset="100%" stopColor="#7856ec" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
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
                        stroke="#252236"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-[#8f88a8] text-[10px] font-mono-code"
                      >
                        {value.toLocaleString()}
                      </text>
                    </g>
                  );
                })}
                {areaPath && (
                  <path d={areaPath} fill="url(#darkVolumeGrad)" pointerEvents="none" />
                )}
                <path
                  d={volumeLine}
                  fill="none"
                  stroke="#b5a7ff"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  pointerEvents="none"
                />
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
                      {active && (
                        <>
                          <line
                            x1={x}
                            y1={padT}
                            x2={x}
                            y2={padT + plotH}
                            stroke="#d5ff60"
                            strokeOpacity="0.35"
                            strokeDasharray="3 3"
                          />
                          <circle
                            cx={x}
                            cy={y}
                            r={12}
                            fill="#d5ff60"
                            fillOpacity="0.18"
                          />
                        </>
                      )}
                      <circle
                        cx={x}
                        cy={y}
                        r={active ? 6 : 4}
                        fill={active ? "#d5ff60" : "#7856ec"}
                        stroke={active ? "#0e0d16" : "#b5a7ff"}
                        strokeWidth="2"
                      />
                      <text
                        x={x}
                        y={chartH - 8}
                        textAnchor="middle"
                        className={`text-[11px] font-mono-code tabular-nums ${
                          active ? "fill-[#d5ff60] font-bold" : "fill-[#a6a0b8]"
                        }`}
                      >
                        {point.year}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
            <div className="rounded-xl border border-[#4a3f70] bg-[#1e1833] text-white p-4 flex flex-col justify-between shadow-lg">
              <div>
                <div className="flex items-center justify-between">
                  <p className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#b5a7ff]">
                    Year {activePoint.year}
                  </p>
                  <span className="rounded-sm bg-[#d5ff60]/15 px-1.5 py-0.5 font-mono-code text-[10px] font-bold text-[#d5ff60]">
                    {activeTimelyPct}% timely
                  </span>
                </div>
                <p className="mt-2 font-display text-3xl font-extrabold text-[#d5ff60] tabular-nums">
                  {activePoint.totalSampled.toLocaleString()}
                </p>
                <p className="text-xs text-[#cfcbe0]">sample complaints</p>
              </div>

              <div className="mt-4 border-t border-white/12 pt-3 space-y-2">
                <div className="h-2 w-full overflow-hidden rounded-full bg-amber-400/40">
                  <div
                    className="h-full bg-[#10B981]"
                    style={{ width: `${activeTimelyPct}%` }}
                  />
                </div>
                <p className="flex items-center justify-between text-xs text-[#dcd8eb]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                    Timely
                  </span>
                  <strong className="font-mono-code text-[#6ee7b7] tabular-nums">
                    {activePoint.timelyCount.toLocaleString()}
                  </strong>
                </p>
                <p className="flex items-center justify-between text-xs text-[#dcd8eb]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    Untimely
                  </span>
                  <strong className="font-mono-code text-amber-300 tabular-nums">
                    {activePoint.untimelyCount.toLocaleString()}
                  </strong>
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-5 rounded-xl border border-dashed border-[#353147] p-8 text-center text-sm text-[#a6a0b8]">
            No annual counts are available in this sample.
          </p>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#353147] bg-[#151421]/95 p-5 lg:p-6 shadow-xl">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Recent sampled complaints
              </h2>
              <p className="mt-1 text-xs text-[#a6a0b8]">
                Click any row to open it directly in Live AI Triage
              </p>
            </div>
            <button
              type="button"
              onClick={onViewAll}
              className="inline-flex items-center gap-1 rounded-sm border border-[#454057] bg-[#1b1929] px-2.5 py-1 text-xs font-semibold text-[#b5a7ff] hover:border-[#d5ff60] hover:text-[#d5ff60] transition-colors"
            >
              Open records
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/10 text-xs font-semibold text-[#a6a0b8]">
                  <th className="pb-3 pr-3">Date</th>
                  <th className="pb-3 pr-3">Company</th>
                  <th className="pb-3 pr-3">CFPB product</th>
                  <th className="pb-3">Response</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 text-sm">
                {recentTickets.map((ticket) => (
                  <tr key={ticket.recordKey} className="hover:bg-[#1e1c2e] transition-colors">
                    <td className="py-3 pr-3 font-mono-code text-xs text-[#a6a0b8] tabular-nums whitespace-nowrap">
                      {ticket.dateReceived ?? "—"}
                    </td>
                    <td className="py-3 pr-3">
                      <button
                        type="button"
                        onClick={() => onSelectTicket(ticket)}
                        className="block max-w-[160px] truncate text-left font-semibold text-white hover:text-[#d5ff60] hover:underline"
                      >
                        {ticket.company ?? "Company not provided"}
                      </button>
                      <span className="block max-w-[160px] truncate text-[11px] text-[#8f88a8]">
                        {ticket.issue ?? "Issue not provided"}
                      </span>
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#3d3752] bg-[#100f18] px-2 py-0.5 text-[11px] font-semibold text-[#dcd8eb]">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: PRODUCT_COLORS[ticket.product] }}
                        />
                        {PRODUCT_SHORT_LABELS[ticket.product]}
                      </span>
                    </td>
                    <td className="py-3 text-xs text-[#cfcbe0]">
                      {ticket.companyResponse ?? "Not provided"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-[#353147] bg-[#151421]/95 p-5 lg:p-6 shadow-xl">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Complaints by banking department
              </h2>
              <p className="mt-1 text-xs text-[#a6a0b8]">
                Volume share across the 5 banking services · click a department to filter records
              </p>
            </div>
          </div>
          <div className="space-y-3.5">
            {summary.categoryDistribution.map((category) => (
              <button
                key={category.product}
                type="button"
                onClick={() => onFilterByCategory(category.product)}
                className="group block w-full rounded-xl border border-transparent bg-[#100f18]/70 p-2.5 text-left hover:border-[#454057] hover:bg-[#1b1929] transition-all focus-visible:outline-2 focus-visible:outline-[#d5ff60]"
              >
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 truncate font-semibold text-white group-hover:text-[#d5ff60] transition-colors">
                    <span
                      className="h-2.5 w-2.5 rounded-xs shrink-0"
                      style={{
                        backgroundColor: PRODUCT_COLORS[category.product] ?? category.color,
                      }}
                    />
                    {category.shortLabel}
                  </span>
                  <span className="whitespace-nowrap font-mono-code text-xs text-[#a6a0b8] tabular-nums">
                    {category.sampleCount.toLocaleString()} cases ·{" "}
                    <strong className="text-white">{category.sharePercent}%</strong>
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#242133]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${category.sharePercent}%`,
                      backgroundColor: PRODUCT_COLORS[category.product] ?? category.color,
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
