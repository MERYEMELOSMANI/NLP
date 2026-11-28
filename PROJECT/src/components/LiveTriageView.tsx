import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Brain,
  Check,
  Copy,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type {
  ComplaintTicket,
  NlpPredictionResult,
  PrescriptiveAnalysis,
  ProductCategory,
  TicketPriority,
} from "../types";
import { PRODUCT_CATEGORIES, PRODUCT_SHORT_LABELS } from "../data/kaggleDataset";
import { cleanComplaintText, countWords } from "../utils/complaintUtils";

interface LiveTriageViewProps {
  selectedTicket: ComplaintTicket;
  exampleTickets: ComplaintTicket[];
  initialMode: "ticket" | "custom";
  onSaveTicketAiAnalysis: (recordKey: string, analysis: PrescriptiveAnalysis) => void;
}

interface HealthResponse {
  model?: string;
  geminiConfigured?: boolean;
}

interface ClassificationResponse {
  error?: string;
  modelName?: string;
  prediction?: NlpPredictionResult;
}

interface AnalysisResponse {
  error?: string;
  analysis?: PrescriptiveAnalysis;
  predictedDepartment?: ProductCategory;
  model?: string;
}

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

const QUICK_TEST_SCENARIOS: Array<{
  product: ProductCategory;
  label: string;
  topic: RegExp;
}> = [
  { product: "Debt collection", label: "Debt collection", topic: /\bdebt\b|collection|collector/i },
  { product: "Mortgage", label: "Mortgage", topic: /mortgage|escrow|servic(er|ing)/i },
  {
    product: "Credit card",
    label: "Credit card / fraud",
    topic: /fraud|identity theft|unauthori[sz]ed|stolen/i,
  },
];

export const LiveTriageView: React.FC<LiveTriageViewProps> = ({
  selectedTicket,
  exampleTickets,
  initialMode,
  onSaveTicketAiAnalysis,
}) => {
  const [mode, setMode] = useState<"ticket" | "custom">(initialMode);
  const [narrativeTab, setNarrativeTab] = useState<"raw" | "cleaned">("raw");
  const [customText, setCustomText] = useState("");
  const [customExample, setCustomExample] = useState<ComplaintTicket | null>(null);
  const [customAnalysis, setCustomAnalysis] = useState<PrescriptiveAnalysis | null>(null);
  const [outputLanguage, setOutputLanguage] = useState<"fr" | "en">("fr");
  const [prediction, setPrediction] = useState<NlpPredictionResult | null>(null);
  const [classifierModel, setClassifierModel] = useState("");
  const [classificationError, setClassificationError] = useState<string | null>(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [geminiModel, setGeminiModel] = useState("");
  const [healthError, setHealthError] = useState<string | null>(null);
  const [editedReply, setEditedReply] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  const activeNarrative = mode === "ticket" ? selectedTicket.narrative : customText;
  const cleanedText = useMemo(
    () => cleanComplaintText(activeNarrative),
    [activeNarrative]
  );
  const wordCount = useMemo(() => countWords(cleanedText), [cleanedText]);
  const activeAnalysis =
    mode === "ticket" ? selectedTicket.aiAnalysis : customAnalysis ?? undefined;
  const exampleOptions = useMemo(
    () => {
      const recent = [...exampleTickets].sort((left, right) =>
        (right.dateReceived ?? "").localeCompare(left.dateReceived ?? "")
      );
      const representatives = PRODUCT_CATEGORIES.map((product) =>
        recent.find((ticket) => ticket.product === product)
      ).filter((ticket): ticket is ComplaintTicket => Boolean(ticket));
      const representativeKeys = new Set(
        representatives.map((ticket) => ticket.recordKey)
      );
      return [
        ...representatives,
        ...recent.filter((ticket) => !representativeKeys.has(ticket.recordKey)),
      ].slice(0, 8);
    },
    [exampleTickets]
  );
  const quickTestOptions = useMemo(
    () =>
      QUICK_TEST_SCENARIOS.flatMap((scenario) => {
        const isEligible = (ticket: ComplaintTicket) =>
            ticket.product === scenario.product &&
            ticket.wordCount >= 5;
        const sample =
          exampleTickets.find(
            (ticket) => isEligible(ticket) && scenario.topic.test(ticket.issue ?? "")
          ) ??
          exampleTickets.find(
            (ticket) => isEligible(ticket) && scenario.topic.test(ticket.narrative)
          );
        return sample ? [{ ...scenario, sample }] : [];
      }),
    [exampleTickets]
  );

  useEffect(() => {
    setMode(initialMode);
    setNarrativeTab("raw");
    setCustomAnalysis(null);
    setAnalysisError(null);
    setEditedReply(selectedTicket.aiAnalysis?.empathicResponse ?? "");
  }, [selectedTicket.recordKey, initialMode]);

  useEffect(() => {
    const abort = new AbortController();
    fetch("/api/health", { signal: abort.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Health request failed (${response.status}).`);
        return (await response.json()) as HealthResponse;
      })
      .then((health) => {
        if (typeof health.geminiConfigured !== "boolean" || !health.model) {
          throw new Error("The health endpoint returned incomplete model status.");
        }
        setGeminiConfigured(health.geminiConfigured);
        setGeminiModel(health.model);
        setHealthError(null);
      })
      .catch((error: unknown) => {
        if (isAbortError(error)) return;
        setHealthError(
          error instanceof Error ? error.message : "The model health check failed."
        );
      });
    return () => abort.abort();
  }, []);

  useEffect(() => {
    setPrediction(null);
    setClassificationError(null);
    setAnalysisError(null);
    if (wordCount < 5) {
      setIsClassifying(false);
      return;
    }

    const abort = new AbortController();
    const timeout = window.setTimeout(() => {
      setIsClassifying(true);
      fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ narrative: activeNarrative }),
        signal: abort.signal,
      })
        .then(async (response) => {
          const payload = (await response.json()) as ClassificationResponse;
          if (!response.ok) {
            throw new Error(payload.error || `Classification failed (${response.status}).`);
          }
          if (!payload.prediction || !payload.modelName) {
            throw new Error("The Kaggle classifier returned an incomplete prediction.");
          }
          return payload;
        })
        .then((payload) => {
          setPrediction(payload.prediction ?? null);
          setClassifierModel(payload.modelName ?? "");
        })
        .catch((error: unknown) => {
          if (isAbortError(error)) return;
          setClassificationError(
            error instanceof Error ? error.message : "The Kaggle classifier failed."
          );
        })
        .finally(() => setIsClassifying(false));
    }, 250);
    return () => {
      window.clearTimeout(timeout);
      abort.abort();
    };
  }, [activeNarrative, wordCount]);

  useEffect(() => {
    setEditedReply(activeAnalysis?.empathicResponse ?? "");
  }, [activeAnalysis]);

  const handleRunGemini = async () => {
    if (!prediction) {
      setAnalysisError("Wait for the trained Kaggle classifier to finish first.");
      return;
    }
    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          narrative: activeNarrative,
          language: outputLanguage,
        }),
      });
      const payload = (await response.json()) as AnalysisResponse;
      if (!response.ok) {
        throw new Error(payload.error || `Gemini request failed (${response.status}).`);
      }
      if (!payload.analysis || payload.predictedDepartment !== prediction.predictedProduct) {
        throw new Error("Gemini returned an incomplete result or a conflicting classification.");
      }
      if (mode === "ticket") {
        onSaveTicketAiAnalysis(selectedTicket.recordKey, payload.analysis);
      } else {
        setCustomAnalysis(payload.analysis);
      }
    } catch (error: unknown) {
      setAnalysisError(
        error instanceof Error ? error.message : "Gemini analysis failed."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyReply = async () => {
    if (!editedReply.trim()) return;
    try {
      await navigator.clipboard.writeText(editedReply);
      setCopied(true);
      setCopyError(null);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error: unknown) {
      setCopied(false);
      setCopyError(
        error instanceof Error ? error.message : "Clipboard access was denied."
      );
    }
  };

  const selectExample = (recordKey: string) => {
    const sample = exampleTickets.find((ticket) => ticket.recordKey === recordKey);
    if (!sample) return;
    setCustomExample(sample);
    setCustomText(sample.narrative);
    setCustomAnalysis(null);
    setAnalysisError(null);
  };

  const urgencyStyles = (level: TicketPriority) => {
    if (level === "High") return "border-rose-200 bg-rose-50 text-rose-700";
    if (level === "Medium") return "border-amber-200 bg-amber-50 text-amber-700";
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  };

  const groundTruth =
    mode === "ticket" ? selectedTicket.product : customExample?.product;
  const displayId = mode === "ticket" ? selectedTicket.id : customExample?.id;

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-4 py-4 sm:px-5">
        <div className="flex w-full rounded-lg bg-slate-100 p-1 sm:w-auto">
          <button
            type="button"
            onClick={() => setMode("ticket")}
            className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold sm:flex-initial ${
              mode === "ticket"
                ? "bg-white text-[#0B4DA2] shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Kaggle record · {selectedTicket.id}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("custom");
              setCustomAnalysis(null);
            }}
            className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold sm:flex-initial ${
              mode === "custom"
                ? "bg-white text-[#0B4DA2] shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Test your own text
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <span>Gemini output</span>
          <select
            aria-label="Gemini output language"
            value={outputLanguage}
            onChange={(event) => setOutputLanguage(event.target.value as "fr" | "en")}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 focus:border-[#0B4DA2] focus:outline-none"
          >
            <option value="fr">French summary · English reply</option>
            <option value="en">English</option>
          </select>
        </label>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:p-6">
        {mode === "ticket" ? (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs text-slate-500 tabular-nums">
                  CFPB complaint {selectedTicket.id} ·{" "}
                  {selectedTicket.dateReceived ?? "Date not provided"} · State{" "}
                  {selectedTicket.state ?? "not provided"}
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
                  {selectedTicket.company ?? "Company not provided"}
                </h2>
                <p className="text-xs text-slate-600">
                  {selectedTicket.issue ?? "Issue not provided"} ·{" "}
                  {PRODUCT_SHORT_LABELS[selectedTicket.product]}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-md bg-slate-100 px-2.5 py-1.5 font-semibold text-slate-700">
                  Company response: {selectedTicket.companyResponse ?? "Not provided"}
                </span>
                <span
                  className={`rounded-md px-2.5 py-1.5 font-semibold ${
                    selectedTicket.timelyResponse === "No"
                      ? "bg-amber-50 text-amber-700"
                      : selectedTicket.timelyResponse === "Yes"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                  }`}
                >
                  Timely: {selectedTicket.timelyResponse ?? "Not provided"}
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setNarrativeTab("raw")}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                    narrativeTab === "raw"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600"
                  }`}
                >
                  Original CFPB narrative
                </button>
                <button
                  type="button"
                  onClick={() => setNarrativeTab("cleaned")}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                    narrativeTab === "cleaned"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600"
                  }`}
                >
                  Cleaned model input
                </button>
              </div>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {wordCount.toLocaleString()} cleaned words
              </span>
            </div>
            <div className="mt-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-sm leading-relaxed text-slate-800">
              {narrativeTab === "raw" ? selectedTicket.narrative : cleanedText}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Test a narrative with the trained Kaggle model
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Custom text is analyzed in memory only. It is not saved or added to the Kaggle dataset.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Quick test examples · real Kaggle complaints
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {quickTestOptions.map((option) => (
                  <button
                    key={option.product}
                    type="button"
                    aria-pressed={customExample?.recordKey === option.sample.recordKey}
                    onClick={() => selectExample(option.sample.recordKey)}
                    className={`min-h-12 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                      customExample?.recordKey === option.sample.recordKey
                        ? "border-[#0B4DA2] bg-blue-50 text-[#0B4DA2]"
                        : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                    }`}
                  >
                    <span className="block">{option.label}</span>
                    <span className="mt-0.5 block truncate text-[11px] font-normal text-slate-500">
                      {option.sample.issue ?? "Kaggle complaint"}
                    </span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500">
                Select one to fill the editable text box. The Kaggle classifier runs automatically;
                Gemini runs only when you choose “Generate with Gemini”.
              </p>
            </div>

            <label className="block text-xs font-medium text-slate-600">
              Or choose another real Kaggle example
              <select
                value={customExample?.recordKey ?? ""}
                onChange={(event) => selectExample(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0B4DA2] focus:outline-none"
              >
                <option value="">Choose a real sample record…</option>
                {exampleOptions.map((sample) => (
                  <option key={sample.recordKey} value={sample.recordKey}>
                    {sample.id} · {sample.company ?? "Company not provided"} ·{" "}
                    {PRODUCT_SHORT_LABELS[sample.product]}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-medium text-slate-600">
              Complaint narrative
              <textarea
                rows={7}
                value={customText}
                onChange={(event) => {
                  setCustomText(event.target.value);
                  setCustomExample(null);
                  setCustomAnalysis(null);
                }}
                placeholder="Paste or type a complaint narrative to classify…"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 focus:border-[#0B4DA2] focus:outline-none"
              />
            </label>
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-semibold text-slate-500">
                Exact preprocessing used for the Kaggle-trained model
              </p>
              <p className="mt-1 line-clamp-3 font-mono text-xs text-slate-700">
                {cleanedText || "Enter a narrative above."}
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0B4DA2]">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                Stage 1 · trained Kaggle classifier
              </h3>
              <p className="text-xs text-slate-500">
                {classifierModel || "Loading model information…"} · TF-IDF unigrams + bigrams
              </p>
            </div>
          </div>
          {isClassifying && (
            <span className="inline-flex items-center gap-2 text-xs text-slate-500" aria-live="polite">
              <Loader2 className="h-4 w-4 animate-spin" />
              Classifying
            </span>
          )}
          {!isClassifying && wordCount < 5 && (
            <span className="text-xs font-medium text-amber-700">
              Need at least 5 cleaned words
            </span>
          )}
        </div>

        {classificationError && (
          <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-xs text-rose-700">
            {classificationError}
          </p>
        )}

        {prediction && (
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.2fr]">
            <div className="rounded-xl bg-[#F4F8FD] p-4">
              <p className="text-xs font-medium text-slate-500">Predicted product</p>
              <p className="mt-1 font-display text-lg font-bold text-[#0B4DA2]">
                {prediction.predictedProduct}
              </p>
              {groundTruth && (
                <p className="mt-2 text-xs text-slate-600">
                  CFPB ground truth:{" "}
                  <strong className="text-slate-900">{groundTruth}</strong>
                  {prediction.predictedProduct === groundTruth
                    ? " · match"
                    : " · model prediction differs"}
                </p>
              )}
              <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                Decision scores are model outputs, not calibrated probabilities.
              </p>
            </div>
            <div className="rounded-xl border border-slate-100 p-4">
              <p className="text-xs font-semibold text-slate-500">Model decision scores</p>
              <div className="mt-2 space-y-2">
                {prediction.decisionScores.map((item) => (
                  <div
                    key={item.product}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="text-slate-700">
                      {PRODUCT_SHORT_LABELS[item.product]}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500">
                      {item.score.toFixed(3)}
                    </span>
                  </div>
                ))}
              </div>
              {prediction.topContributingTerms.length > 0 && (
                <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  Leading contributing terms:{" "}
                  <span className="font-mono text-slate-700">
                    {prediction.topContributingTerms.join(" · ")}
                  </span>
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-[#F4F8FD] px-5 py-4">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Stage 2 · Gemini guidance for human review
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {geminiConfigured === null
                ? "Checking Gemini configuration…"
                : geminiConfigured
                  ? `Configured · ${geminiModel}`
                  : "Gemini API key is not configured"}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunGemini}
            disabled={
              !prediction ||
              !geminiConfigured ||
              isAnalyzing ||
              isClassifying ||
              Boolean(classificationError)
            }
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B4DA2] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#093D82] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating guidance…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate with Gemini
              </>
            )}
          </button>
        </div>

        {healthError && (
          <p role="alert" className="rounded-lg bg-rose-50 p-3 text-xs text-rose-700">
            {healthError}
          </p>
        )}
        {!healthError && geminiConfigured === false && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
            Add <code className="font-mono">GEMINI_API_KEY</code> to the local{" "}
            <code className="font-mono">.env</code> to enable this step. No template or simulated AI response is used.
          </p>
        )}
        {analysisError && (
          <p role="alert" className="rounded-lg bg-rose-50 p-3 text-xs text-rose-700">
            {analysisError}
          </p>
        )}

        {isAnalyzing && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500" aria-live="polite" aria-busy="true">
            <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#0B4DA2]" />
            <p className="mt-2">Waiting for Gemini’s response…</p>
          </div>
        )}

        {!isAnalyzing && activeAnalysis && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <article className="rounded-2xl border border-slate-200/80 bg-white p-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#0B4DA2]" />
                <h4 className="font-display text-sm font-bold text-slate-900">
                  Manager summary
                </h4>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {activeAnalysis.managerSummary}
              </p>
            </article>
            <article className="rounded-2xl border border-slate-200/80 bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#0B4DA2]" />
                  <h4 className="font-display text-sm font-bold text-slate-900">
                    Suggested next action
                  </h4>
                </div>
                <span className={`rounded-md border px-2 py-1 text-xs font-semibold ${urgencyStyles(activeAnalysis.urgencyLevel)}`}>
                  {activeAnalysis.urgencyLevel} · AI assessment
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {activeAnalysis.rootCause}
              </p>
              <p className="mt-3 border-t border-slate-100 pt-3 text-sm font-semibold text-[#0B4DA2]">
                {activeAnalysis.recommendedAction}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                {activeAnalysis.urgencyJustification}
              </p>
            </article>
            <article className="rounded-2xl border border-slate-200/80 bg-white p-5 lg:col-span-2">
              <div className="flex items-center justify-between gap-3">
                <h4 className="font-display text-sm font-bold text-slate-900">
                  Draft customer response · review before use
                </h4>
                <button
                  type="button"
                  onClick={handleCopyReply}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <textarea
                rows={5}
                aria-label="Gemini suggested customer response"
                value={editedReply}
                onChange={(event) => setEditedReply(event.target.value)}
                className="mt-3 w-full rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 text-sm leading-relaxed text-slate-800 focus:border-[#0B4DA2] focus:bg-white focus:outline-none"
              />
              {copyError && (
                <p role="alert" className="mt-2 text-xs text-rose-700">
                  Could not copy the draft: {copyError}
                </p>
              )}
            </article>
          </div>
        )}

        {mode === "custom" && displayId && (
          <p className="text-xs text-slate-400">
            Example loaded from real CFPB record {displayId}; your edited text remains unsaved.
          </p>
        )}
      </section>
    </div>
  );
};
