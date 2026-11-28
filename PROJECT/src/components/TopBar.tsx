import React, { useState } from "react";
import { ArrowRight, Bell, Menu, Search } from "lucide-react";
import type { ComplaintTicket } from "../types";
import type { NavTab } from "./Sidebar";

interface TopBarProps {
  activeTab: NavTab;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenMobileMenu: () => void;
  untimelyComplaints: ComplaintTicket[];
  onSelectTicket: (ticket: ComplaintTicket) => void;
  onQuickAnalyze: () => void;
}

const TAB_TITLES: Record<NavTab, string> = {
  overview: "Overview",
  triage: "Live AI Triage",
  complaints: "Complaint Records",
  reports: "EDA & NLP Models",
};

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
  untimelyComplaints,
  onSelectTicket,
  onQuickAnalyze,
}) => {
  const [alertsOpen, setAlertsOpen] = useState(false);

  const searchField = (id: string) => (
    <div className="relative w-full">
      <label htmlFor={id} className="sr-only">
        Search Kaggle complaints by company, ID, product, or narrative
      </label>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        id={id}
        type="search"
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search company, issue, or CFPB ID…"
        className="w-full rounded-lg border border-slate-200 bg-[#F4F7FC] py-2 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0B4DA2] focus:bg-white focus:outline-none"
      />
    </div>
  );

  return (
    <header className="border-b border-slate-200/80 bg-white px-5 py-3.5 lg:px-8 lg:py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="whitespace-nowrap font-display text-xl font-bold tracking-tight text-slate-900">
            {TAB_TITLES[activeTab]}
          </h1>
        </div>

        <div className="hidden max-w-md flex-1 items-center sm:flex">
          {searchField("global-complaint-search")}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onQuickAnalyze}
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0B4DA2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#093D82] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B4DA2] sm:inline-flex"
          >
            Test a complaint
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setAlertsOpen((open) => !open)}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              aria-label={`Untimely company responses (${untimelyComplaints.length})`}
              aria-expanded={alertsOpen}
            >
              <Bell className="h-4 w-4" />
              {untimelyComplaints.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[11px] font-bold text-slate-950 tabular-nums">
                  {untimelyComplaints.length.toLocaleString()}
                </span>
              )}
            </button>

            {alertsOpen && (
              <div
                className="absolute right-0 z-50 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-4 shadow-lg"
                role="dialog"
                aria-label="Untimely company responses in the Kaggle sample"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="text-sm font-semibold text-slate-900">
                    Untimely responses
                  </span>
                  <span className="text-xs font-medium text-amber-700 tabular-nums">
                    {untimelyComplaints.length.toLocaleString()} sample rows
                  </span>
                </div>
                {untimelyComplaints.length === 0 ? (
                  <p className="py-4 text-xs text-slate-500">
                    No untimely responses are recorded in this sample.
                  </p>
                ) : (
                  <ul className="max-h-64 divide-y divide-slate-100 overflow-y-auto">
                    {untimelyComplaints.slice(0, 5).map((ticket) => (
                      <li key={ticket.recordKey}>
                        <button
                          type="button"
                          onClick={() => {
                            setAlertsOpen(false);
                            onSelectTicket(ticket);
                          }}
                          className="flex w-full items-start justify-between gap-2 rounded-md px-1 py-2.5 text-left hover:bg-slate-50"
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-semibold text-slate-900">
                              {ticket.company ?? "Company not provided"}
                            </span>
                            <span className="mt-0.5 block truncate text-xs text-slate-500">
                              {ticket.id} · {ticket.product}
                            </span>
                          </span>
                          <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 sm:hidden">{searchField("mobile-complaint-search")}</div>
    </header>
  );
};
