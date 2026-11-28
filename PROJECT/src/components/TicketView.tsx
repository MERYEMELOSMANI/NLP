import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, Sparkles } from "lucide-react";
import type { ComplaintTicket, ProductCategory } from "../types";
import { PRODUCT_CATEGORIES, PRODUCT_SHORT_LABELS } from "../data/kaggleDataset";
import { filterComplaints } from "../utils/complaintUtils";

interface TicketViewProps {
  tickets: ComplaintTicket[];
  responseCounts: Record<string, number>;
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
  const responses = useMemo(() => Object.keys(responseCounts).sort(), [responseCounts]);
  const filtered = useMemo(
    () =>
      filterComplaints(tickets, {
        search: searchQuery,
        companyResponse: companyResponseFilter,
        timelyResponse: timelyResponseFilter,
        product: productFilter,
      }),
    [
      tickets,
      searchQuery,
      companyResponseFilter,
      timelyResponseFilter,
      productFilter,
    ]
  );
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
    setPage(1);
  };

  const changeFilter = (change: () => void) => {
    change();
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              CFPB complaint records
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Real Kaggle sample rows · response and timeliness reflect original CFPB fields
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenNewComplaint}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E]"
          >
            Test a complaint narrative
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span>Product</span>
            <select
              value={productFilter}
              onChange={(event) =>
                changeFilter(() =>
                  onProductFilterChange(event.target.value as ProductCategory | "All")
                )
              }
              className="max-w-[220px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#0B4DA2] focus:outline-none"
            >
              <option value="All">All five products</option>
              {PRODUCT_CATEGORIES.map((product) => (
                <option key={product} value={product}>
                  {PRODUCT_SHORT_LABELS[product]}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span>Company response</span>
            <select
              value={companyResponseFilter}
              onChange={(event) =>
                changeFilter(() => onCompanyResponseFilterChange(event.target.value))
              }
              className="max-w-[240px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#0B4DA2] focus:outline-none"
            >
              <option value="All">All response values</option>
              {responses.map((response) => (
                <option key={response} value={response}>
                  {response} ({responseCounts[response].toLocaleString()})
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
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
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#0B4DA2] focus:outline-none"
            >
              <option value="All">All</option>
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </label>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <p className="ml-auto text-xs text-slate-500 tabular-nums">
            Showing <strong className="text-slate-800">{paginated.length}</strong> of{" "}
            <strong className="text-slate-800">{filtered.length.toLocaleString()}</strong>
          </p>
        </div>

        <div className="mt-4 overflow-x-auto">
          {paginated.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center">
              <p className="text-sm font-semibold text-slate-700">
                No Kaggle records match these filters.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Change or reset the filters to explore the real sample.
              </p>
            </div>
          ) : (
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-y border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600">
                  <th className="py-3 pl-3 pr-4">Complaint &amp; narrative</th>
                  <th className="py-3 pr-4">CFPB product</th>
                  <th className="py-3 pr-4">Company response</th>
                  <th className="py-3 pr-4">Timely?</th>
                  <th className="py-3 pr-4">Date received</th>
                  <th className="py-3 pr-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {paginated.map((ticket) => (
                  <tr key={ticket.recordKey} className="transition-colors hover:bg-[#F4F8FD]/70">
                    <td className="max-w-sm py-3 pl-3 pr-4">
                      <button
                        type="button"
                        onClick={() => onManageTicket(ticket)}
                        className="group text-left focus-visible:outline-2 focus-visible:outline-[#0B4DA2]"
                      >
                        <p className="max-w-[320px] truncate font-semibold text-slate-900 group-hover:text-[#0B4DA2]">
                          {ticket.company ?? "Company not provided"} ·{" "}
                          {ticket.issue ?? "Issue not provided"}
                        </p>
                        <p className="mt-0.5 max-w-[360px] truncate text-xs text-slate-500">
                          {ticket.id} · {ticket.state ?? "State not provided"} — {ticket.narrative}
                        </p>
                      </button>
                    </td>
                    <td className="py-3 pr-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                      {PRODUCT_SHORT_LABELS[ticket.product]}
                    </td>
                    <td className="max-w-[220px] py-3 pr-4 text-xs text-slate-600">
                      <span className="line-clamp-2">
                        {ticket.companyResponse ?? "Not provided"}
                      </span>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span
                        className={`rounded-md px-2 py-1 text-xs font-semibold ${
                          ticket.timelyResponse === "Yes"
                            ? "bg-emerald-50 text-emerald-700"
                            : ticket.timelyResponse === "No"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {ticket.timelyResponse ?? "Not provided"}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {ticket.dateReceived ?? "—"}
                    </td>
                    <td className="py-3 pr-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onManageTicket(ticket)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0B4DA2] hover:text-[#0B4DA2]"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Analyze
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Rows per page</span>
            <select
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                setPage(1);
              }}
              className="rounded-md border border-slate-200 bg-white px-2 py-1 font-semibold text-slate-700"
            >
              <option value={8}>8</option>
              <option value={12}>12</option>
              <option value={24}>24</option>
            </select>
            <span className="ml-2 tabular-nums">
              Page {safePage} of {totalPages.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              aria-label="Previous page"
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {pageNumbers.map((number) => (
              <button
                key={number}
                type="button"
                onClick={() => setPage(number)}
                aria-current={number === safePage ? "page" : undefined}
                className={`h-8 min-w-8 rounded-lg px-2 text-xs font-semibold tabular-nums ${
                  number === safePage
                    ? "bg-[#0D9488] text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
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
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
