import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { Sidebar, type NavTab } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { OverviewView } from "./components/OverviewView";
import { TicketView } from "./components/TicketView";
import { LiveTriageView } from "./components/LiveTriageView";
import { ReportsView } from "./components/ReportsView";
import type {
  ComplaintTicket,
  KaggleDatasetPayload,
  PrescriptiveAnalysis,
  ProductCategory,
} from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>(
    location.search.includes("from=slides") ? "triage" : "overview"
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dataset, setDataset] = useState<KaggleDatasetPayload | null>(null);
  const [datasetError, setDatasetError] = useState<string | null>(null);
  const [selectedRecordKey, setSelectedRecordKey] = useState<string | null>(null);
  const [triageMode, setTriageMode] = useState<"ticket" | "custom">("ticket");
  const [analyses, setAnalyses] = useState<Record<string, PrescriptiveAnalysis>>({});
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

  const handleSelectTicketForTriage = (ticket: ComplaintTicket) => {
    setSelectedRecordKey(ticket.recordKey);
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

  const openNewComplaintTest = () => {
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
    <div className="flex min-h-screen bg-[#0B4DA2] lg:p-3">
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

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#F5F8FD] lg:rounded-3xl">
        {new URLSearchParams(location.search).get("from") === "slides" && (
          <a
            href={
              new URLSearchParams(location.search).get("returnSlide") === "18"
                ? "/?slide=18"
                : "/?slide=14&detail=1"
            }
            className="bg-slate-900 px-6 py-2 text-sm font-semibold text-white"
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

        <main className="flex-1 overflow-y-auto p-5 lg:p-7">
          {!dataset && !datasetError && (
            <div className="flex min-h-[50vh] items-center justify-center">
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm font-medium text-slate-600 shadow-sm">
                <Loader2 className="h-5 w-5 animate-spin text-[#0B4DA2]" />
                Loading the real Kaggle complaint sample…
              </div>
            </div>
          )}

          {datasetError && (
            <section
              role="alert"
              className="mx-auto mt-10 max-w-2xl rounded-2xl border border-rose-200 bg-white p-6"
            >
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Kaggle data could not be loaded
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {datasetError}
                  </p>
                  <p className="mt-3 rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-700">
                    python scripts\prepare_kaggle_data.py
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    The app does not load sample or simulated complaint data.
                  </p>
                </div>
              </div>
            </section>
          )}

          {dataset && activeTab === "overview" && (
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

          {dataset && activeTab === "complaints" && (
            <TicketView
              tickets={tickets}
              responseCounts={dataset.summary.responseCounts}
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

          {dataset && selectedTicket && activeTab === "triage" && (
            <LiveTriageView
              selectedTicket={selectedTicket}
              exampleTickets={tickets}
              initialMode={triageMode}
              onSaveTicketAiAnalysis={handleSaveTicketAiAnalysis}
            />
          )}

          {dataset && activeTab === "reports" && (
            <ReportsView summary={dataset.summary} />
          )}
        </main>
      </div>
    </div>
  );
}
