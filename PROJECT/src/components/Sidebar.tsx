import React from "react";
import {
  LayoutGrid,
  Sparkles,
  FileText,
  Layers,
  BarChart3,
  ArrowUpRight,
  X,
} from "lucide-react";

export type NavTab = "overview" | "triage" | "batch" | "complaints" | "reports";

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  complaintCount: number;
  modelName: string;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "overview", label: "Dashboard", sublabel: "Activity & SLA", icon: LayoutGrid },
  { id: "triage", label: "Live AI Triage", sublabel: "Routing & Drafts", icon: Sparkles },
  { id: "batch", label: "Batch Queue", sublabel: "CSV & Multi-Case", icon: Layers },
  { id: "complaints", label: "Complaints", sublabel: "Client Queue", icon: FileText },
  { id: "reports", label: "EDA & Models", sublabel: "Quality & Metrics", icon: BarChart3 },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
  complaintCount,
  modelName,
}) => {
  const handleSelect = (id: NavTab) => {
    onSelectTab(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#090910]/70 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#101017] text-[#f3f2f6] border-r border-white/10 lg:rounded-2xl lg:border lg:border-white/10 transition-transform duration-200 lg:static lg:translate-x-0 shadow-2xl ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Primary Navigation"
      >
        <div className="flex items-center justify-between px-5 pt-6 pb-6 border-b border-white/10">
          <button
            type="button"
            onClick={() => handleSelect("overview")}
            className="text-left group focus-visible:outline-2 focus-visible:outline-[#d5ff60]"
          >
            <div className="flex items-center font-display text-xl font-bold tracking-tight text-white whitespace-nowrap">
              <span
                aria-hidden="true"
                className="inline-flex items-center gap-[3px] -skew-x-12 mr-2.5 h-4"
              >
                <i className="block w-1 h-2 bg-[#d5ff60] not-italic" />
                <i className="block w-1 h-4 bg-[#d5ff60] not-italic" />
                <i className="block w-1 h-3 bg-[#d5ff60] not-italic" />
              </span>
              FinSight<span className="text-[#d5ff60]">.</span>
            </div>
            <span className="mt-1 block font-mono-code text-[11px] font-medium text-[#b5a7ff]">
              Banking Operations Desk
            </span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-sm border border-white/15 p-1.5 text-[#cfcbe0] hover:border-[#b5a7ff] hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`group relative flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-left text-sm transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d5ff60] ${
                  isActive
                    ? "bg-[#d5ff60] text-[#141a0d] font-bold shadow-[0_8px_24px_rgba(213,255,96,0.14)]"
                    : "text-[#dcd8eb] hover:bg-[#191826] hover:text-white font-medium"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive
                        ? "text-[#141a0d]"
                        : "text-[#b5a7ff] group-hover:text-[#d5ff60] transition-colors"
                    }`}
                  />
                  <span className="min-w-0">
                    <span className="block truncate leading-tight">{item.label}</span>
                    <span
                      className={`block truncate text-[11px] font-mono-code ${
                        isActive ? "text-[#141a0d]/75 font-semibold" : "text-[#8f88a8]"
                      }`}
                    >
                      {item.sublabel}
                    </span>
                  </span>
                </span>
                {item.id === "complaints" && complaintCount > 0 && (
                  <span
                    className={`tabular-nums font-mono-code text-[11px] font-bold px-2 py-0.5 rounded-sm ${
                      isActive
                        ? "bg-[#141a0d]/15 text-[#141a0d]"
                        : "bg-[#1d1b2b] text-[#b5a7ff] border border-[#353147]"
                    }`}
                  >
                    {complaintCount.toLocaleString()}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-white/10">
          <div className="rounded-xl border border-[#353147] bg-[#171622] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-code font-semibold text-[#6ee7b7] uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                Active Desk
              </span>
              <span className="font-mono-code text-[10px] text-[#a6a0b8]">5 Services</span>
            </div>
            <p className="text-xs font-medium text-white truncate" title={modelName}>
              CFPB Client Cases
            </p>
            <a
              href="/presentation"
              className="mt-1 flex items-center justify-between rounded-sm border border-[#3c394b] bg-[#100f18] px-2.5 py-1.5 font-mono-code text-[11px] font-semibold text-[#b5a7ff] hover:border-[#d5ff60] hover:text-[#d5ff60] transition-colors"
            >
              <span>Soutenance / Slides</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>
        </div>
      </aside>
    </>
  );
};
