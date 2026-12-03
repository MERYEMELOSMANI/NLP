import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  ShieldAlert,
  Sparkles,
  Upload,
} from "lucide-react";
import type {
  BatchClassifyResultItem,
  ComplaintTicket,
  ProductCategory,
} from "../types";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_COLORS,
  PRODUCT_SHORT_LABELS,
} from "../data/kaggleDataset";
import { parseCsvComplaints } from "../utils/complaintUtils";

interface BatchTriageViewProps {
  sampleTickets: ComplaintTicket[];
  onOpenInTriage: (narrative: string) => void;
}

interface BatchResponse {
  error?: string;
  totalProcessed?: number;
  elapsedMs?: number;
  results?: BatchClassifyResultItem[];
}

export const BatchTriageView: React.FC<BatchTriageViewProps> = ({
  sampleTickets,
  onOpenInTriage,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [rawInput, setRawInput] = useState("");
  const [parsedItems, setParsedItems] = useState<Array<{ id: string; narrative: string }>>([]);
  const [results, setResults] = useState<BatchClassifyResultItem[]>([]);
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [departmentFilter, setDepartmentFilter] = useState<ProductCategory | "All">("All");
  const [riskOnly, setRiskOnly] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runBatchRouting = async (items: Array<{ id: string; narrative: string }>) => {
    if (items.length === 0) {
      setError("Paste complaints or upload a CSV file first.");
      return;
    }
    setIsRunning(true);
    setError(null);
    setDepartmentFilter("All");
    setRiskOnly(false);
    try {
      const response = await fetch("/api/classify-batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const payload = (await response.json()) as BatchResponse;
      if (!response.ok || !payload.results) {
        throw new Error(payload.error || `Batch routing failed (${response.status}).`);
      }
      setResults(payload.results);
      setElapsedMs(payload.elapsedMs ?? 1);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Batch routing failed.");
    } finally {
      setIsRunning(false);
    }
  };

  const handleLoadSampleBatch = () => {
    const picked: ComplaintTicket[] = [];
    for (const category of PRODUCT_CATEGORIES) {
      const match = sampleTickets.find(
        (t) => t.product === category && t.wordCount >= 12 && !picked.includes(t)
      );
      if (match) picked.push(match);
    }
    for (const ticket of sampleTickets) {
      if (picked.length >= 8) break;
      if (ticket.wordCount >= 12 && !picked.includes(ticket)) {
        picked.push(ticket);
      }
    }
    const items = picked.map((t) => ({
      id: t.id,
      narrative: t.narrative.replace(/\r?\n+/g, " ").trim(),
    }));
    setRawInput(items.map((i) => i.narrative).join("\n"));
    setParsedItems(items);
    void runBatchRouting(items);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const items = parseCsvComplaints(text);
      if (items.length === 0) {
        setError("No complaint rows could be read from this file.");
        return;
      }
      setRawInput(items.map((i) => i.narrative).join("\n"));
      setParsedItems(items);
      void runBatchRouting(items);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not read uploaded file.");
    } finally {
      event.target.value = "";
    }
  };

  const handleRunFromTextarea = () => {
    const items =
      parsedItems.length > 0 && rawInput === parsedItems.map((i) => i.narrative).join("\n")
        ? parsedItems
        : parseCsvComplaints(rawInput);
    setParsedItems(items);
    void runBatchRouting(items);
  };

  const departmentCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of PRODUCT_CATEGORIES) counts[cat] = 0;
    for (const row of results) {
      if (row.predictedProduct) counts[row.predictedProduct] = (counts[row.predictedProduct] ?? 0) + 1;
    }
    return counts;
  }, [results]);

  const highRiskCount = useMemo(
    () => results.filter((r) => r.riskFlags.some((f) => f.severity === "High")).length,
    [results]
  );

  const visibleResults = useMemo(() => {
    const filtered = results.filter((row) => {
      if (departmentFilter !== "All" && row.predictedProduct !== departmentFilter) return false;
      if (riskOnly && row.riskFlags.length === 0) return false;
      return true;
    });
    // Surface compliance/fraud risk cases first for the banker
    return [...filtered].sort((a, b) => {
      const aHigh = a.riskFlags.some((f) => f.severity === "High") ? 2 : a.riskFlags.length > 0 ? 1 : 0;
      const bHigh = b.riskFlags.some((f) => f.severity === "High") ? 2 : b.riskFlags.length > 0 ? 1 : 0;
      return bHigh - aHigh;
    });
  }, [results, departmentFilter, riskOnly]);

  const handleExportCsv = () => {
    if (results.length === 0) return;
    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const header = ["Case ID", "Assigned Department", "Risk Signals", "Narrative"].join(",");
    const rows = visibleResults.map((r) =>
      [
        escapeCsv(r.id),
        escapeCsv(r.predictedProduct ?? (r.error || "Unclassified")),
        escapeCsv(r.riskFlags.map((f) => f.label).join("; ") || "None"),
        escapeCsv(r.narrative),
      ].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "FinSight-Batch-Routed.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#353147] bg-[#151421]/95 p-5 lg:p-6 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <span className="inline-block rounded-sm border border-[#454057] bg-[#181624] px-2.5 py-0.5 font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#b5a7ff]">
              Batch Intake · Multi-Complaint Dispatch
            </span>
            <h2 className="mt-2 font-display text-xl font-bold text-white">
              Route incoming complaint batches in milliseconds
            </h2>
            <p className="mt-1 text-xs text-[#a6a0b8]">
              Upload a CSV (<code className="font-mono-code text-[#dcd8eb]">narrative</code> or <code className="font-mono-code text-[#dcd8eb]">complaint</code> column), paste one complaint per line, or load 8 real incoming cases.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#454057] bg-[#1b1929] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#b5a7ff] transition-colors"
            >
              <Upload className="h-3.5 w-3.5 text-[#b5a7ff]" />
              Upload CSV / TXT
            </button>
            <button
              type="button"
              onClick={handleLoadSampleBatch}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#d5ff60] px-4 py-2 text-xs font-bold text-[#141a0d] hover:bg-[#e2ff8f] transition-colors shadow-[0_0_18px_rgba(213,255,96,0.16)]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Load 8 Sample Cases
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <label className="block text-xs font-semibold text-[#cfcbe0]">
            Incoming complaints (one per line, up to 200 rows)
            <textarea
              rows={5}
              value={rawInput}
              onChange={(event) => setRawInput(event.target.value)}
              placeholder="Paste multiple customer complaints here (one per line) or click 'Load 8 Sample Cases' above…"
              className="mt-1.5 w-full rounded-xl border border-[#454057] bg-[#0e0d16] p-3.5 text-sm text-white placeholder:text-[#7b748b] focus:border-[#d5ff60] focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono-code text-xs text-[#a6a0b8]">
              {rawInput.trim()
                ? `${rawInput.split(/\r?\n/).filter((l) => l.trim()).length} line(s) ready`
                : "No rows loaded yet"}
            </span>
            <button
              type="button"
              disabled={isRunning || !rawInput.trim()}
              onClick={handleRunFromTextarea}
              className="inline-flex items-center gap-2 rounded-sm border border-[#10B981]/60 bg-[#12201c] px-4 py-2 text-xs font-bold text-[#d5ff60] hover:border-[#d5ff60] disabled:opacity-40 transition-colors"
            >
              {isRunning ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Routing queue…
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Route Batch Queue
                </>
              )}
            </button>
          </div>
          {error && (
            <p role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
              {error}
            </p>
          )}
        </div>
      </section>

      {results.length > 0 && (
        <section className="rounded-2xl border border-[#353147] bg-[#151421]/95 p-5 lg:p-6 shadow-xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#10B981]/50 bg-[#12201c] px-3 py-1 font-mono-code text-xs font-bold text-[#6ee7b7]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#d5ff60]" />
                {results.length} routed in {elapsedMs ?? 1} ms
              </span>
              <button
                type="button"
                onClick={() => setRiskOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1 text-xs font-bold transition-colors ${
                  riskOnly
                    ? "border-rose-400 bg-rose-500/25 text-white"
                    : "border-rose-400/40 bg-rose-950/30 text-rose-200 hover:border-rose-300"
                }`}
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                {highRiskCount} High-Risk Alert{highRiskCount === 1 ? "" : "s"}
              </button>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#454057] bg-[#1b1929] px-3.5 py-1.5 text-xs font-semibold text-[#d5ff60] hover:border-[#d5ff60] transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Export Routed CSV
            </button>
          </div>

          {/* Department filter pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDepartmentFilter("All")}
              className={`rounded-sm border px-2.5 py-1 text-xs font-semibold transition-colors ${
                departmentFilter === "All"
                  ? "border-[#d5ff60] bg-[#d5ff60] text-[#141a0d]"
                  : "border-[#3c394b] bg-[#100f18] text-[#cfcbe0] hover:text-white"
              }`}
            >
              All ({results.length})
            </button>
            {PRODUCT_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() =>
                  setDepartmentFilter(departmentFilter === category ? "All" : category)
                }
                className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-semibold transition-colors ${
                  departmentFilter === category
                    ? "border-[#d5ff60] bg-[#1f2618] text-[#d5ff60]"
                    : "border-[#3c394b] bg-[#100f18] text-[#cfcbe0] hover:text-white"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: PRODUCT_COLORS[category] }}
                />
                {PRODUCT_SHORT_LABELS[category]} ({departmentCounts[category] ?? 0})
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-y border-white/10 bg-[#0e0d16] text-xs font-semibold text-[#a6a0b8]">
                  <th className="py-3 pl-3 pr-3">Case</th>
                  <th className="py-3 pr-4">Complaint summary</th>
                  <th className="py-3 pr-4">Assigned department</th>
                  <th className="py-3 pr-4">Risk &amp; compliance</th>
                  <th className="py-3 pr-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8 text-sm">
                {visibleResults.map((row) => (
                  <tr key={row.id} className="hover:bg-[#1d1b2c] transition-colors">
                    <td className="py-3 pl-3 pr-3 font-mono-code text-xs font-semibold text-[#b5a7ff] whitespace-nowrap">
                      {row.id}
                    </td>
                    <td className="max-w-md py-3 pr-4 text-xs text-[#e8e5f4]">
                      <p className="line-clamp-2">{row.narrative || "Empty row"}</p>
                      {row.error && (
                        <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-300">
                          <AlertTriangle className="h-3 w-3" />
                          {row.error}
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      {row.predictedProduct ? (
                        <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#3d3752] bg-[#100f18] px-2.5 py-1 text-xs font-semibold text-white">
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: PRODUCT_COLORS[row.predictedProduct] }}
                          />
                          {PRODUCT_SHORT_LABELS[row.predictedProduct]}
                        </span>
                      ) : (
                        <span className="text-xs text-[#8f88a8]">Not routed</span>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      {row.riskFlags.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {row.riskFlags.map((flag) => (
                            <span
                              key={flag.id}
                              className={`rounded-sm border px-2 py-0.5 text-[10px] font-bold ${
                                flag.severity === "High"
                                  ? "border-rose-400/50 bg-rose-500/20 text-rose-200"
                                  : "border-amber-400/45 bg-amber-500/20 text-amber-200"
                              }`}
                            >
                              {flag.label}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-[#6e6885]">Standard priority</span>
                      )}
                    </td>
                    <td className="py-3 pr-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={!row.narrative}
                        onClick={() => onOpenInTriage(row.narrative)}
                        className="inline-flex items-center gap-1 rounded-sm border border-[#454057] bg-[#191826] px-3 py-1.5 text-xs font-semibold text-[#d5ff60] hover:border-[#d5ff60] disabled:opacity-40 transition-colors"
                      >
                        Triage &amp; Draft
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
