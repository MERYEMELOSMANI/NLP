import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { Sidebar, type NavTab } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { OverviewView } from "./components/OverviewView";
import { TicketView } from "./components/TicketView";
import { LiveTriageView } from "./components/LiveTriageView";
import { BatchTriageView } from "./components/BatchTriageView";
import { ReportsView } from "./components/ReportsView";
import type {
  CaseDecisionRecord,
  ComplaintTicket,
  KaggleDatasetPayload,
  PrescriptiveAnalysis,
  ProductCategory,
} from "./types";

const WORKSPACE_STORAGE_KEY = "finsight_advisor_workspace_v1";

interface SavedWorkspaceState {
  analyses?: Record<string, PrescriptiveAnalysis>;
  caseDecisions?: Record<string, CaseDecisionRecord>;
}

function loadSavedWorkspace(): SavedWorkspaceState {
  try {
    const raw = localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as SavedWorkspaceState;
  } catch {
    return {};
  }
}

export default function App() {
  const initialSaved = useMemo(() => loadSavedWorkspace(), []);
  const [activeTab, setActiveTab] = useState<NavTab>(
    location.search.includes("from=slides") ? "triage" : "overview"
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dataset, setDataset] = useState<KaggleDatasetPayload | null>(null);
  const [datasetError, setDatasetError] = useState<string | null>(null);
  const [selectedRecordKey, setSelectedRecordKey] = useState<string | null>(null);
  const [triageMode, setTriageMode] = useState<"ticket" | "custom">("ticket");
  const [customDraftText, setCustomDraftText] = useState<string | undefined>(undefined);
  const [analyses, setAnalyses] = useState<Record<string, PrescriptiveAnalysis>>(
    initialSaved.analyses ?? {}
  );
  const [caseDecisions, setCaseDecisions] = useState<Record<string, CaseDecisionRecord>>(
    initialSaved.caseDecisions ?? {}
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [companyResponseFilter, setCompanyResponseFilter] = useState("All");
  const [timelyResponseFilter, setTimelyResponseFilter] =
    useState<"All" | "Yes" | "No">("All");
  const [productFilter, setProductFilter] = useState<ProductCategory | "All">("All");

  useEffect(() => {
    const abort = new AbortController();
    fetch("/api/dataset", { signal: abort.signal })
      .then(async (response) => {
        if (!response.ok) {
          const payload = (await response.json()) as { error?: string };
          throw new Error(payload.error || `Dataset request failed (${response.status}).`);
        }
        return (await response.json()) as KaggleDatasetPayload;
      })
      .then((payload) => {
        if (!payload.records?.length || !payload.summary) {
          throw new Error("The Kaggle dataset endpoint returned no records or summary.");
        }
        setDataset(payload);
        const latest = [...payload.records].sort((left, right) =>
          (right.dateReceived ?? "").localeCompare(left.dateReceived ?? "")
        )[0];
        setSelectedRecordKey(latest.recordKey);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") return;
        setDatasetError(
          error instanceof Error ? error.message : "The Kaggle dataset could not be loaded."
        );
      });
    return () => abort.abort();
  }, []);

  const tickets = dataset?.records ?? [];
  const untimelyComplaints = useMemo(
    () =>
      [...tickets]
        .filter((ticket) => ticket.timelyResponse === "No")
        .sort((left, right) =>
          (right.dateReceived ?? "").localeCompare(left.dateReceived ?? "")
        ),
    [tickets]
  );
  const selectedRecord = useMemo(
    () => tickets.find((ticket) => ticket.recordKey === selectedRecordKey) ?? tickets[0],
    [tickets, selectedRecordKey]
  );
  const selectedTicket = selectedRecord
    ? { ...selectedRecord, aiAnalysis: analyses[selectedRecord.recordKey] }
    : undefined;

  useEffect(() => {
    try {
      localStorage.setItem(
        WORKSPACE_STORAGE_KEY,
        JSON.stringify({ analyses, caseDecisions })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [analyses, caseDecisions]);

  const handleSelectTicketForTriage = (ticket: ComplaintTicket) => {
    setSelectedRecordKey(ticket.recordKey);
    setCustomDraftText(undefined);
    setTriageMode("ticket");
    setActiveTab("triage");
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    if (query.trim() && activeTab === "overview") setActiveTab("complaints");
  };

  const handleSaveTicketAiAnalysis = (
    recordKey: string,
    analysis: PrescriptiveAnalysis
  ) => {
    setAnalyses((current) => ({ ...current, [recordKey]: analysis }));
  };

  const handleSaveCaseDecision = (
    recordKey: string,
    decision: CaseDecisionRecord
  ) => {
    setCaseDecisions((current) => ({ ...current, [recordKey]: decision }));
  };

  const openNewComplaintTest = () => {
    setCustomDraftText(undefined);
    setTriageMode("custom");
    setActiveTab("triage");
  };

  const handleOpenBatchCaseInTriage = (narrative: string) => {
    setCustomDraftText(narrative);
    setTriageMode("custom");
    setActiveTab("triage");
  };

  const openCategoryFilter = (product: ProductCategory) => {
    setProductFilter(product);
    setCompanyResponseFilter("All");
    setTimelyResponseFilter("All");
    setActiveTab("complaints");
  };

  const openTimelyFilter = (timely: "Yes" | "No") => {
    setTimelyResponseFilter(timely);
    setCompanyResponseFilter("All");
    setProductFilter("All");
    setActiveTab("complaints");
  };

  return (
    <div className="flex min-h-screen bg-[#090910] lg:p-3 lg:gap-3">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab === "triage") setTriageMode("ticket");
          setActiveTab(tab);
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        complaintCount={dataset?.records.length ?? 0}
        modelName={dataset?.summary.modelName ?? "Loading Kaggle model"}
      />

      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[#101018] text-[#f2f1f5] lg:rounded-2xl lg:border lg:border-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.6)]">
        {/* Ambient radial presentation glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-12 h-80 w-80 rounded-full bg-[#7856ec]/14 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 -left-16 h-72 w-72 rounded-full bg-[#d5ff60]/6 blur-3xl"
        />

        {new URLSearchParams(location.search).get("from") === "slides" && (
          <a
            href={
              new URLSearchParams(location.search).get("returnSlide") === "18"
                ? "/presentation?slide=18"
                : "/presentation?slide=14&detail=1"
            }
            className="relative z-20 bg-[#171622] border-b border-white/10 px-6 py-2 font-mono-code text-xs font-semibold text-[#d5ff60] hover:text-[#e2ff8f] transition-colors"
          >
            ← Revenir à la soutenance
          </a>
        )}
        <TopBar
          activeTab={activeTab}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          untimelyComplaints={untimelyComplaints}
          onSelectTicket={handleSelectTicketForTriage}
          onQuickAnalyze={openNewComplaintTest}
        />

        <main className="relative z-10 flex-1 overflow-y-auto p-5 lg:p-7 finsight-scroll">
          {!dataset && !datasetError && (
            <div className="flex min-h-[50vh] items-center justify-center">
              <div className="flex items-center gap-3 rounded-xl border border-[#353147] bg-[#151421] px-5 py-4 text-sm font-medium text-[#dcd8eb] shadow-xl">
                <Loader2 className="h-5 w-5 animate-spin text-[#d5ff60]" />
                Loading the real Kaggle complaint sample…
              </div>
            </div>
          )}

          {datasetError && (
            <section
              role="alert"
              className="mx-auto mt-10 max-w-2xl rounded-2xl border border-rose-500/40 bg-[#1a131a] p-6 shadow-2xl"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                <div>
                  <h2 className="font-display text-base font-bold text-white">
                    Kaggle data could not be loaded
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#dcd8eb]">
                    {datasetError}
                  </p>
                  <p className="mt-3 rounded-lg border border-[#353147] bg-[#0e0e16] p-3 font-mono-code text-xs text-[#d5ff60]">
                    python scripts\prepare_kaggle_data.py
                  </p>
                  <p className="mt-2 text-xs text-[#a6a0b8]">
                    The app does not load sample or simulated complaint data.
                  </p>
                </div>
              </div>
            </section>
          )}

          {dataset && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0.55, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "overview" && (
                <OverviewView
                  tickets={tickets}
                  summary={dataset.summary}
                  onSelectTicket={handleSelectTicketForTriage}
                  onFilterByCategory={openCategoryFilter}
                  onFilterByTimelyResponse={openTimelyFilter}
                  onGoToReports={() => setActiveTab("reports")}
                  onViewAll={() => {
                    setProductFilter("All");
                    setCompanyResponseFilter("All");
                    setTimelyResponseFilter("All");
                    setActiveTab("complaints");
                  }}
                />
              )}

              {activeTab === "complaints" && (
                <TicketView
                  tickets={tickets}
                  responseCounts={dataset.summary.responseCounts}
                  caseDecisions={caseDecisions}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  companyResponseFilter={companyResponseFilter}
                  onCompanyResponseFilterChange={setCompanyResponseFilter}
                  timelyResponseFilter={timelyResponseFilter}
                  onTimelyResponseFilterChange={setTimelyResponseFilter}
                  productFilter={productFilter}
                  onProductFilterChange={setProductFilter}
                  onManageTicket={handleSelectTicketForTriage}
                  onOpenNewComplaint={openNewComplaintTest}
                />
              )}

              {activeTab === "batch" && (
                <BatchTriageView
                  sampleTickets={tickets}
                  onOpenInTriage={handleOpenBatchCaseInTriage}
                />
              )}

              {selectedTicket && activeTab === "triage" && (
                <LiveTriageView
                  selectedTicket={selectedTicket}
                  exampleTickets={tickets}
                  initialMode={triageMode}
                  initialCustomText={customDraftText}
                  savedDecision={caseDecisions[selectedTicket.recordKey]}
                  onSaveTicketAiAnalysis={handleSaveTicketAiAnalysis}
                  onSaveCaseDecision={handleSaveCaseDecision}
                />
              )}

              {activeTab === "reports" && (
                <ReportsView summary={dataset.summary} />
              )}
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
}
