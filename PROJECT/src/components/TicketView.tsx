import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, ShieldAlert, Sparkles } from "lucide-react";
import type { CaseDecisionRecord, ComplaintTicket, ProductCategory } from "../types";
import { PRODUCT_CATEGORIES, PRODUCT_COLORS, PRODUCT_SHORT_LABELS } from "../data/kaggleDataset";
import { detectRiskFlags, filterComplaints } from "../utils/complaintUtils";

interface TicketViewProps {
  tickets: ComplaintTicket[];
  responseCounts: Record<string, number>;
  caseDecisions?: Record<string, CaseDecisionRecord>;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  companyResponseFilter: string;
  onCompanyResponseFilterChange: (response: string) => void;
  timelyResponseFilter: "All" | "Yes" | "No";
  onTimelyResponseFilterChange: (value: "All" | "Yes" | "No") => void;
  productFilter: ProductCategory | "All";
  onProductFilterChange: (product: ProductCategory | "All") => void;
  onManageTicket: (ticket: ComplaintTicket) => void;
  onOpenNewComplaint: () => void;
}

export const TicketView: React.FC<TicketViewProps> = ({
  tickets,
  responseCounts,
  caseDecisions = {},
  searchQuery,
  onSearchChange,
  companyResponseFilter,
  onCompanyResponseFilterChange,
  timelyResponseFilter,
  onTimelyResponseFilterChange,
  productFilter,
  onProductFilterChange,
  onManageTicket,
  onOpenNewComplaint,
}) => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [highRiskOnly, setHighRiskOnly] = useState(false);
  const responses = useMemo(() => Object.keys(responseCounts).sort(), [responseCounts]);
  const filtered = useMemo(() => {
    const base = filterComplaints(tickets, {
      search: searchQuery,
      companyResponse: companyResponseFilter,
      timelyResponse: timelyResponseFilter,
      product: productFilter,
    });
    if (!highRiskOnly) return base;
    return base.filter((ticket) =>
      detectRiskFlags(ticket.narrative).some((flag) => flag.severity === "High")
    );
  }, [
    tickets,
    searchQuery,
    companyResponseFilter,
    timelyResponseFilter,
    productFilter,
    highRiskOnly,
  ]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const firstPage = Math.max(1, Math.min(safePage - 2, totalPages - 4));
  const pageNumbers = Array.from(
    { length: Math.min(5, totalPages) },
    (_, index) => firstPage + index
  );

  const resetFilters = () => {
    onSearchChange("");
    onCompanyResponseFilterChange("All");
    onTimelyResponseFilterChange("All");
    onProductFilterChange("All");
    setHighRiskOnly(false);
    setPage(1);
  };

  const changeFilter = (change: () => void) => {
    change();
    setPage(1);
  };

  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    companyResponseFilter !== "All" ||
    timelyResponseFilter !== "All" ||
    productFilter !== "All";

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[#353147] bg-[#151421]/95 p-5 lg:p-6 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <span className="inline-block rounded-sm border border-[#454057] bg-[#181624] px-2.5 py-0.5 font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#b5a7ff]">
              CFPB Kaggle sample · interactive inspector
            </span>
            <h2 className="mt-2 font-display text-xl font-bold text-white">
              CFPB complaint records
            </h2>
            <p className="mt-1 text-xs text-[#a6a0b8]">
              Real Kaggle sample rows · response and timeliness reflect original CFPB fields
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenNewComplaint}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#d5ff60] px-4 py-2 text-xs font-bold text-[#141a0d] hover:bg-[#e2ff8f] transition-colors shadow-[0_0_18px_rgba(213,255,96,0.16)]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Test a complaint narrative
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#cfcbe0]">
            <span>Product</span>
            <select
              value={productFilter}
              onChange={(event) =>
                changeFilter(() =>
                  onProductFilterChange(event.target.value as ProductCategory | "All")
                )
              }
              className="max-w-[220px] rounded-sm border border-[#454057] bg-[#0e0d16] px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#d5ff60] focus:outline-none"
            >
              <option value="All">All five products</option>
              {PRODUCT_CATEGORIES.map((product) => (
                <option key={product} value={product}>
                  {PRODUCT_SHORT_LABELS[product]}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs font-semibold text-[#cfcbe0]">
            <span>Company response</span>
            <select
              value={companyResponseFilter}
              onChange={(event) =>
                changeFilter(() => onCompanyResponseFilterChange(event.target.value))
              }
              className="max-w-[240px] rounded-sm border border-[#454057] bg-[#0e0d16] px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#d5ff60] focus:outline-none"
            >
              <option value="All">All response values</option>
              {responses.map((response) => (
                <option key={response} value={response}>
                  {response} ({responseCounts[response].toLocaleString()})
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs font-semibold text-[#cfcbe0]">
            <span>Timely response</span>
            <select
              value={timelyResponseFilter}
              onChange={(event) =>
                changeFilter(() =>
                  onTimelyResponseFilterChange(
                    event.target.value as "All" | "Yes" | "No"
                  )
                )
              }
              className="rounded-sm border border-[#454057] bg-[#0e0d16] px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#d5ff60] focus:outline-none"
            >
              <option value="All">All</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </label>

          <button
            type="button"
            aria-pressed={highRiskOnly}
            onClick={() => changeFilter(() => setHighRiskOnly((v) => !v))}
            className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-xs font-bold transition-colors ${
              highRiskOnly
                ? "border-rose-400 bg-rose-500/25 text-white"
                : "border-rose-400/35 bg-rose-950/25 text-rose-200 hover:border-rose-300"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            High-Risk Alerts
          </button>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 rounded-sm border border-[#3c394b] bg-[#191826] px-2.5 py-1.5 text-xs font-semibold text-[#cfcbe0] hover:border-[#b5a7ff] hover:text-white transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <p className="ml-auto font-mono-code text-xs text-[#a6a0b8] tabular-nums">
            Showing <strong className="text-white">{paginated.length}</strong> of{" "}
            <strong className="text-[#d5ff60]">{filtered.length.toLocaleString()}</strong>
          </p>
        </div>

        {hasActiveFilter && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-white/8 bg-[#100f18] px-3 py-2 text-xs">
            <span className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#b5a7ff]">
              Active filters:
            </span>
            {productFilter !== "All" && (
              <span className="rounded-sm border border-[#4a4361] bg-[#1e1b2d] px-2 py-0.5 text-[#dcd8eb]">
                Product: <strong className="text-[#d5ff60]">{PRODUCT_SHORT_LABELS[productFilter]}</strong>
              </span>
            )}
            {companyResponseFilter !== "All" && (
              <span className="rounded-sm border border-[#4a4361] bg-[#1e1b2d] px-2 py-0.5 text-[#dcd8eb]">
                Response: <strong className="text-white">{companyResponseFilter}</strong>
              </span>
            )}
            {timelyResponseFilter !== "All" && (
              <span className="rounded-sm border border-[#4a4361] bg-[#1e1b2d] px-2 py-0.5 text-[#dcd8eb]">
                Timely: <strong className="text-amber-300">{timelyResponseFilter}</strong>
              </span>
            )}
            {searchQuery.trim() && (
              <span className="rounded-sm border border-[#4a4361] bg-[#1e1b2d] px-2 py-0.5 font-mono-code text-[#dcd8eb]">
                &quot;{searchQuery.trim()}&quot;
              </span>
            )}
          </div>
        )}

        <div className="mt-4 overflow-x-auto">
          {paginated.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#454057] bg-[#100f18] py-12 text-center">
              <p className="text-sm font-semibold text-white">
                No Kaggle records match these filters.
              </p>
              <p className="mt-1 text-xs text-[#a6a0b8]">
                Change or reset the filters to explore the real sample.
              </p>
            </div>
          ) : (
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-y border-white/10 bg-[#0e0d16] text-xs font-semibold text-[#a6a0b8]">
                  <th className="py-3 pl-3 pr-4">Complaint &amp; narrative</th>
                  <th className="py-3 pr-4">CFPB product</th>
                  <th className="py-3 pr-4">Company response</th>
                  <th className="py-3 pr-4">Timely?</th>
                  <th className="py-3 pr-4">Date received</th>
                  <th className="py-3 pr-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 text-sm">
                {paginated.map((ticket) => {
                  const decision = caseDecisions[ticket.recordKey];
                  const highFlag = detectRiskFlags(ticket.narrative).find(
                    (f) => f.severity === "High"
                  );
                  return (
                  <tr key={ticket.recordKey} className="transition-colors hover:bg-[#1d1b2c]">
                    <td className="max-w-sm py-3 pl-3 pr-4">
                      <button
                        type="button"
                        onClick={() => onManageTicket(ticket)}
                        className="group text-left focus-visible:outline-2 focus-visible:outline-[#d5ff60]"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="max-w-[270px] truncate font-semibold text-white group-hover:text-[#d5ff60]">
                            {ticket.company ?? "Company not provided"} ·{" "}
                            {ticket.issue ?? "Issue not provided"}
                          </p>
                          {highFlag && (
                            <span className="rounded-sm border border-rose-400/50 bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                              {highFlag.label}
                            </span>
                          )}
                          {decision && decision.status !== "pending" && (
                            <span
                              className={`rounded-sm border px-1.5 py-0.5 font-mono-code text-[10px] font-bold uppercase ${
                                decision.status === "approved"
                                  ? "border-[#10B981]/50 bg-[#12201c] text-[#6ee7b7]"
                                  : decision.status === "escalated"
                                    ? "border-rose-400/50 bg-rose-950/40 text-rose-200"
                                    : "border-amber-400/50 bg-amber-950/40 text-amber-200"
                              }`}
                            >
                              {decision.status}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 max-w-[360px] truncate text-xs text-[#a6a0b8]">
                          <span className="font-mono-code font-semibold text-[#b5a7ff]">
                            {ticket.id}
                          </span>{" "}
                          · {ticket.state ?? "State not provided"} — {ticket.narrative}
                        </p>
                      </button>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#3d3752] bg-[#100f18] px-2 py-0.5 text-[11px] font-semibold text-[#dcd8eb]">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: PRODUCT_COLORS[ticket.product] }}
                        />
                        {PRODUCT_SHORT_LABELS[ticket.product]}
                      </span>
                    </td>
                    <td className="max-w-[220px] py-3 pr-4 text-xs text-[#cfcbe0]">
                      <span className="line-clamp-2">
                        {ticket.companyResponse ?? "Not provided"}
                      </span>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span
                        className={`rounded-sm px-2 py-1 text-xs font-semibold border ${
                          ticket.timelyResponse === "Yes"
                            ? "border-[#10B981]/45 bg-[#12201c] text-[#6ee7b7]"
                            : ticket.timelyResponse === "No"
                              ? "border-amber-400/40 bg-amber-950/40 text-amber-300"
                              : "border-[#353147] bg-[#100f18] text-[#a6a0b8]"
                        }`}
                      >
                        {ticket.timelyResponse ?? "Not provided"}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono-code text-xs text-[#a6a0b8] tabular-nums whitespace-nowrap">
                      {ticket.dateReceived ?? "—"}
                    </td>
                    <td className="py-3 pr-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onManageTicket(ticket)}
                        className="inline-flex items-center gap-1 rounded-sm border border-[#454057] bg-[#191826] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#d5ff60] hover:bg-[#23291b] hover:text-[#d5ff60] transition-colors"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#b5a7ff]" />
                        Analyze
                      </button>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
          <div className="flex items-center gap-2 text-xs text-[#a6a0b8]">
            <span>Rows per page</span>
            <select
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
              className="rounded-sm border border-[#454057] bg-[#0e0d16] px-2 py-1 font-mono-code font-semibold text-white"
            >
              <option value={8}>8</option>
              <option value={12}>12</option>
              <option value={24}>24</option>
            </select>
            <span className="ml-2 font-mono-code tabular-nums">
              Page {safePage} of {totalPages.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              aria-label="Previous page"
              className="rounded-sm border border-[#454057] bg-[#100f18] p-2 text-[#dcd8eb] hover:border-[#b5a7ff] disabled:opacity-35 transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {pageNumbers.map((number) => (
              <button
                key={number}
                type="button"
                onClick={() => setPage(number)}
                aria-current={number === safePage ? "page" : undefined}
                className={`h-8 min-w-8 rounded-sm px-2 font-mono-code text-xs font-bold tabular-nums transition-colors ${
                  number === safePage
                    ? "bg-[#d5ff60] text-[#141a0d]"
                    : "border border-[#454057] bg-[#100f18] text-[#cfcbe0] hover:border-[#b5a7ff] hover:text-white"
                }`}
              >
                {number}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              aria-label="Next page"
              className="rounded-sm border border-[#454057] bg-[#100f18] p-2 text-[#dcd8eb] hover:border-[#b5a7ff] disabled:opacity-35 transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
