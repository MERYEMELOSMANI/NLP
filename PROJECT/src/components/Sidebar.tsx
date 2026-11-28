import React from "react";
import {
  LayoutGrid,
  Sparkles,
  FileText,
  BarChart3,
  ShieldCheck,
  X,
} from "lucide-react";

export type NavTab = "overview" | "triage" | "complaints" | "reports";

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
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "overview", label: "Dashboard", icon: LayoutGrid },
  { id: "triage", label: "Live AI Triage", icon: Sparkles },
  { id: "complaints", label: "Complaints", icon: FileText },
  { id: "reports", label: "EDA & Models", icon: BarChart3 },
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
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-[#0B4DA2] text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Primary Navigation"
      >
        <div className="flex items-center justify-between px-6 pt-7 pb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
              FinSight
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 pl-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`group relative flex w-full items-center justify-between rounded-l-full py-3.5 pl-5 pr-5 text-left text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isActive
                    ? "bg-white text-[#0B4DA2] font-semibold shadow-sm"
                    : "text-blue-100/90 hover:bg-white/10 hover:text-white"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive ? "text-[#0B4DA2]" : "text-blue-200 group-hover:text-white"
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === "complaints" && complaintCount > 0 && (
                  <span
                    className={`tabular-nums text-xs font-semibold ${
                      isActive ? "text-[#0B4DA2]" : "text-blue-100"
                    }`}
                  >
                    {complaintCount.toLocaleString()}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-6 py-6 text-xs text-blue-100/80 border-t border-white/10">
          <p className="font-medium text-white">CFPB Kaggle Corpus</p>
          <p className="mt-1 tabular-nums text-blue-100/75">
            {modelName}
          </p>
        </div>
      </aside>
    </>
  );
};
