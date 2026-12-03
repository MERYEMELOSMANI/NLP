import React, { useState } from "react";
import { ArrowRight, Bell, Menu, Search, Sparkles } from "lucide-react";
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

const TAB_TITLES: Record<NavTab, { badge: string; title: string }> = {
  overview: { badge: "Desk", title: "Overview" },
  triage: { badge: "Assistant", title: "Live AI Triage" },
  batch: { badge: "Batch", title: "Batch Intake Queue" },
  complaints: { badge: "Queue", title: "Complaint Records" },
  reports: { badge: "Quality", title: "EDA & NLP Models" },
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
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8f88a8]" />
      <input
        id={id}
        type="search"
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search company, issue, narrative, or CFPB ID…"
        className="w-full rounded-lg border border-[#353147] bg-[#171622] py-2 pl-10 pr-4 text-sm text-white placeholder:text-[#8f88a8] focus:border-[#d5ff60] focus:bg-[#1b1a29] focus:outline-none transition-colors"
      />
    </div>
  );

  return (
    <header className="relative z-20 border-b border-white/10 bg-[#12111b]/95 backdrop-blur-md px-5 py-3.5 lg:px-8 lg:py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-sm border border-[#3c394b] bg-[#171622] p-2 text-[#dcd8eb] hover:border-[#b5a7ff] hover:text-white lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="hidden sm:inline-block px-2.5 py-1 rounded-sm border border-[#454057] bg-[#181624] font-mono-code text-[11px] font-semibold text-[#b5a7ff] whitespace-nowrap">
            {TAB_TITLES[activeTab].badge}
          </span>
          <h1 className="whitespace-nowrap font-display text-xl font-bold tracking-tight text-white">
            {TAB_TITLES[activeTab].title}
          </h1>
        </div>

        <div className="hidden max-w-md flex-1 items-center sm:flex">
          {searchField("global-complaint-search")}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onQuickAnalyze}
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-sm bg-[#d5ff60] px-4 py-2 text-xs font-bold text-[#141a0d] hover:bg-[#e3ff92] transition-colors shadow-[0_0_20px_rgba(213,255,96,0.18)] sm:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Test a complaint
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setAlertsOpen((open) => !open)}
              className="relative flex h-9 w-9 items-center justify-center rounded-sm border border-[#3c394b] bg-[#171622] text-[#dcd8eb] hover:border-[#b5a7ff] hover:text-white transition-colors"
              aria-label={`Untimely company responses (${untimelyComplaints.length})`}
              aria-expanded={alertsOpen}
            >
              <Bell className="h-4 w-4" />
              {untimelyComplaints.length > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d5ff60] px-1 text-[10px] font-extrabold text-[#141a0d] font-mono-code tabular-nums shadow-sm">
                  {untimelyComplaints.length.toLocaleString()}
                </span>
              )}
            </button>

            {alertsOpen && (
              <div
                className="absolute right-0 z-50 mt-2 w-84 rounded-xl border border-[#454057] bg-[#171622] p-4 shadow-2xl text-white"
                role="dialog"
                aria-label="Untimely company responses in the Kaggle sample"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-display text-sm font-bold text-white">
                    Untimely responses
                  </span>
                  <span className="rounded-sm border border-amber-400/35 bg-amber-950/40 px-2 py-0.5 text-xs font-mono-code font-semibold text-amber-300 tabular-nums">
                    {untimelyComplaints.length.toLocaleString()} rows
                  </span>
                </div>
                {untimelyComplaints.length === 0 ? (
                  <p className="py-4 text-xs text-[#a6a0b8]">
                    No untimely responses are recorded in this sample.
                  </p>
                ) : (
                  <ul className="max-h-64 divide-y divide-white/8 overflow-y-auto finsight-scroll">
                    {untimelyComplaints.slice(0, 5).map((ticket) => (
                      <li key={ticket.recordKey}>
                        <button
                          type="button"
                          onClick={() => {
                            setAlertsOpen(false);
                            onSelectTicket(ticket);
                          }}
                          className="flex w-full items-start justify-between gap-2 rounded-lg px-2 py-2.5 text-left hover:bg-[#201e2e] transition-colors"
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-semibold text-white">
                              {ticket.company ?? "Company not provided"}
                            </span>
                            <span className="mt-0.5 block truncate font-mono-code text-[11px] text-[#b5a7ff]">
                              {ticket.id} · {ticket.product}
                            </span>
                          </span>
                          <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d5ff60]" />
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
