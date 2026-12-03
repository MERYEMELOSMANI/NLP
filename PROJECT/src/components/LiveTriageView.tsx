import React, { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  AlertTriangle,
  Brain,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Languages,
  Loader2,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type {
  AdvisorDecisionStatus,
  CaseDecisionRecord,
  ComplaintTicket,
  NlpPredictionResult,
  PrescriptiveAnalysis,
  ProductCategory,
  ResponseTone,
  TicketPriority,
} from "../types";
import { PRODUCT_CATEGORIES, PRODUCT_SHORT_LABELS } from "../data/kaggleDataset";
import {
  cleanComplaintText,
  countWords,
  detectRiskFlags,
  looksNonEnglish,
} from "../utils/complaintUtils";

interface LiveTriageViewProps {
  selectedTicket: ComplaintTicket;
  exampleTickets: ComplaintTicket[];
  initialMode: "ticket" | "custom";
  initialCustomText?: string;
  savedDecision?: CaseDecisionRecord;
  onSaveTicketAiAnalysis: (recordKey: string, analysis: PrescriptiveAnalysis) => void;
  onSaveCaseDecision?: (recordKey: string, decision: CaseDecisionRecord) => void;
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

function renderMaskedNarrative(text: string): React.ReactNode {
  const parts = String(text ?? "").split(/(X{2,}|x{2,})/g);
  return parts.map((part, idx) =>
    /^[Xx]{2,}$/.test(part) ? (
      <span
        key={idx}
        className="mx-0.5 inline-block rounded-xs border border-white/10 bg-white/5 px-1 font-mono-code text-xs text-[#a6a0b8]"
        title="Privacy-redacted customer information"
      >
        {part}
      </span>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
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
  initialCustomText,
  savedDecision,
  onSaveTicketAiAnalysis,
  onSaveCaseDecision,
}) => {
  const [mode, setMode] = useState<"ticket" | "custom">(initialMode);
  const [narrativeTab, setNarrativeTab] = useState<"raw" | "cleaned">("raw");
  const [customText, setCustomText] = useState(initialCustomText ?? "");
  const [customExample, setCustomExample] = useState<ComplaintTicket | null>(null);
  const [customAnalysis, setCustomAnalysis] = useState<PrescriptiveAnalysis | null>(null);
  const [outputLanguage, setOutputLanguage] = useState<"fr" | "en">("fr");
  const [replyTone, setReplyTone] = useState<ResponseTone>("empathetic");
  const [overrideDepartment, setOverrideDepartment] = useState<ProductCategory | "">("");
  const [advisorStatus, setAdvisorStatus] = useState<AdvisorDecisionStatus>("pending");
  const [advisorNote, setAdvisorNote] = useState("");
  const [decisionUpdatedAt, setDecisionUpdatedAt] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedNote, setTranslatedNote] = useState<string | null>(null);
  const [translationError, setTranslationError] = useState<string | null>(null);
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
    setTranslationError(null);
    setTranslatedNote(null);
    if (initialMode === "custom" && initialCustomText) {
      setCustomText(initialCustomText);
      setCustomExample(null);
      setOverrideDepartment("");
      setAdvisorStatus("pending");
      setAdvisorNote("");
      setDecisionUpdatedAt(null);
      setEditedReply("");
      return;
    }
    setOverrideDepartment(savedDecision?.overrideDepartment ?? "");
    setAdvisorStatus(savedDecision?.status ?? "pending");
    setAdvisorNote(savedDecision?.advisorNote ?? "");
    setDecisionUpdatedAt(savedDecision?.updatedAt ?? null);
    setEditedReply(
      savedDecision?.editedReply ?? selectedTicket.aiAnalysis?.empathicResponse ?? ""
    );
  }, [selectedTicket.recordKey, initialMode, initialCustomText, savedDecision, selectedTicket.aiAnalysis?.empathicResponse]);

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

  const effectiveDepartment =
    (overrideDepartment || prediction?.predictedProduct) ?? undefined;
  const riskFlags = useMemo(
    () => detectRiskFlags(activeNarrative),
    [activeNarrative]
  );
  const nonEnglishDetected = useMemo(
    () => mode === "custom" && looksNonEnglish(customText),
    [mode, customText]
  );

  const persistDecision = (
    status: AdvisorDecisionStatus,
    nextOverride?: ProductCategory | "",
    nextNote?: string,
    nextReply?: string
  ) => {
    const timestamp = new Date().toISOString();
    setAdvisorStatus(status);
    setDecisionUpdatedAt(timestamp);
    if (mode === "ticket" && onSaveCaseDecision) {
      onSaveCaseDecision(selectedTicket.recordKey, {
        status,
        overrideDepartment:
          (nextOverride ?? overrideDepartment) || undefined,
        advisorNote: (nextNote ?? advisorNote).trim() || undefined,
        editedReply: (nextReply ?? editedReply) || undefined,
        updatedAt: timestamp,
      });
    }
  };

  const handleTranslateComplaint = async () => {
    if (!customText.trim()) return;
    setIsTranslating(true);
    setTranslationError(null);
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: customText }),
      });
      const payload = (await response.json()) as {
        translatedText?: string;
        error?: string;
      };
      if (!response.ok || !payload.translatedText) {
        throw new Error(
          payload.error || `Translation failed (${response.status}).`
        );
      }
      setTranslatedNote(customText.trim());
      setCustomText(payload.translatedText);
      setCustomAnalysis(null);
    } catch (error: unknown) {
      setTranslationError(
        error instanceof Error ? error.message : "Translation failed."
      );
    } finally {
      setIsTranslating(false);
    }
  };

  const handleRunGemini = async () => {
    if (!prediction || !effectiveDepartment) {
      setAnalysisError("Wait for automatic department routing to finish first.");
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
          tone: replyTone,
          departmentOverride: overrideDepartment || undefined,
        }),
      });
      const payload = (await response.json()) as AnalysisResponse;
      if (!response.ok) {
        throw new Error(payload.error || `Gemini request failed (${response.status}).`);
      }
      if (!payload.analysis || payload.predictedDepartment !== effectiveDepartment) {
        throw new Error("Gemini returned an incomplete result or a conflicting department.");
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

  const handleExportBrief = () => {
    if (!activeAnalysis) return;
    const caseId = mode === "ticket" ? selectedTicket.id : customExample?.id ?? "CUSTOM-CASE";
    const company = mode === "ticket" ? selectedTicket.company ?? "N/A" : "Custom Intake";
    const dept = effectiveDepartment ?? "Unassigned";
    const flags = riskFlags.length > 0 ? riskFlags.map((f) => f.label).join(", ") : "None detected";
    const lines = [
      "FINSIGHT BANKING OPERATIONS — CASE RESOLUTION BRIEF",
      "====================================================",
      `Case ID: ${caseId}`,
      `Institution: ${company}`,
      `Assigned Department: ${dept}${overrideDepartment ? " (Advisor Override)" : ""}`,
      `Advisor Status: ${advisorStatus.toUpperCase()}${decisionUpdatedAt ? ` (${new Date(decisionUpdatedAt).toLocaleString()})` : ""}`,
      `Risk Signals: ${flags}`,
      `Urgency: ${activeAnalysis.urgencyLevel}`,
      "",
      "MANAGER SUMMARY:",
      activeAnalysis.managerSummary,
      "",
      "ROOT CAUSE & JUSTIFICATION:",
      `${activeAnalysis.rootCause} (${activeAnalysis.urgencyJustification})`,
      "",
      "RECOMMENDED ESCALATION ACTION:",
      activeAnalysis.recommendedAction,
      ...(advisorNote.trim() ? ["", "ADVISOR NOTE:", advisorNote.trim()] : []),
      "",
      "APPROVED / DRAFT CUSTOMER RESPONSE:",
      editedReply,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `FinSight-${caseId}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const selectExample = (recordKey: string) => {
    const sample = exampleTickets.find((ticket) => ticket.recordKey === recordKey);
    if (!sample) return;
    setCustomExample(sample);
    setCustomText(sample.narrative);
    setCustomAnalysis(null);
    setOverrideDepartment("");
    setAdvisorStatus("pending");
    setAdvisorNote("");
    setDecisionUpdatedAt(null);
    setTranslatedNote(null);
    setAnalysisError(null);
  };

  const urgencyStyles = (level: TicketPriority) => {
    if (level === "High") return "border-rose-400/50 bg-rose-500/20 text-rose-200";
    if (level === "Medium") return "border-amber-400/50 bg-amber-500/20 text-amber-200";
    return "border-[#10B981]/50 bg-[#10B981]/20 text-[#6ee7b7]";
  };

  const groundTruth =
    mode === "ticket" ? selectedTicket.product : customExample?.product;
  const displayId = mode === "ticket" ? selectedTicket.id : customExample?.id;
  const mailtoSubject = encodeURIComponent(
    `[FinSight · Case ${displayId ?? "Intake"}] Update regarding your ${effectiveDepartment ? PRODUCT_SHORT_LABELS[effectiveDepartment] : "banking"} inquiry`
  );
  const mailtoBody = encodeURIComponent(editedReply);

  const scoreBounds = useMemo(() => {
    if (!prediction?.decisionScores.length) return { min: -1, span: 2 };
    const scores = prediction.decisionScores.map((s) => s.score);
    const min = Math.min(...scores);
    const max = Math.max(...scores);
    return { min, span: Math.max(0.001, max - min) };
  }, [prediction]);

  return (
    <div className="space-y-6">
      {/* Top Mode, Tone & Language Strip */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#353147] bg-[#151421]/95 px-4 py-3.5 sm:px-5 shadow-xl">
        <div className="flex w-full rounded-sm border border-[#3c394b] bg-[#0e0d16] p-0.5 sm:w-auto">
          <button
            type="button"
            onClick={() => setMode("ticket")}
            className={`flex-1 rounded-sm px-3.5 py-2 text-xs font-bold transition-colors sm:flex-initial ${
              mode === "ticket"
                ? "bg-[#d5ff60] text-[#141a0d]"
                : "text-[#cfcbe0] hover:text-white"
            }`}
          >
            Selected Case · {selectedTicket.id}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("custom");
              setCustomAnalysis(null);
            }}
            className={`flex-1 rounded-sm px-3.5 py-2 text-xs font-bold transition-colors sm:flex-initial ${
              mode === "custom"
                ? "bg-[#d5ff60] text-[#141a0d]"
                : "text-[#cfcbe0] hover:text-white"
            }`}
          >
            New / Custom Complaint
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#cfcbe0]">
            <span>Draft tone</span>
            <select
              aria-label="Reply tone"
              value={replyTone}
              onChange={(event) => setReplyTone(event.target.value as ResponseTone)}
              className="rounded-sm border border-[#454057] bg-[#100f18] px-2.5 py-2 text-xs font-semibold text-white focus:border-[#d5ff60] focus:outline-none"
            >
              <option value="empathetic">Empathetic advisor</option>
              <option value="formal">Formal compliance</option>
              <option value="urgent">Urgent escalation</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs font-semibold text-[#cfcbe0]">
            <span>Response language</span>
            <select
              aria-label="Gemini output language"
              value={outputLanguage}
              onChange={(event) => setOutputLanguage(event.target.value as "fr" | "en")}
              className="rounded-sm border border-[#454057] bg-[#100f18] px-3 py-2 text-xs font-semibold text-white focus:border-[#d5ff60] focus:outline-none"
            >
              <option value="fr">French summary · English reply</option>
              <option value="en">English</option>
            </select>
          </label>
        </div>
      </section>

      {/* Customer Complaint Card */}
      <section className="rounded-2xl border border-[#353147] bg-[#151421]/95 p-5 lg:p-6 shadow-xl">
        {mode === "ticket" ? (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-mono-code text-xs text-[#b5a7ff] font-semibold tabular-nums">
                    Case #{selectedTicket.id} ·{" "}
                    {selectedTicket.dateReceived ?? "Date not provided"} · State{" "}
                    {selectedTicket.state ?? "not provided"}
                  </p>
                  {advisorStatus !== "pending" && (
                    <span
                      className={`rounded-sm border px-2 py-0.5 font-mono-code text-[10px] font-bold uppercase ${
                        advisorStatus === "approved"
                          ? "border-[#10B981]/50 bg-[#12201c] text-[#6ee7b7]"
                          : advisorStatus === "escalated"
                            ? "border-rose-400/50 bg-rose-950/40 text-rose-200"
                            : "border-amber-400/50 bg-amber-950/40 text-amber-200"
                      }`}
                    >
                      {advisorStatus}
                    </span>
                  )}
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-white">
                  {selectedTicket.company ?? "Company not provided"}
                </h2>
                <p className="text-xs text-[#a6a0b8]">
                  {selectedTicket.issue ?? "Issue not provided"} ·{" "}
                  <span className="text-[#dcd8eb]">
                    {PRODUCT_SHORT_LABELS[selectedTicket.product]}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-sm border border-[#3d3752] bg-[#1e1b2d] px-2.5 py-1.5 font-semibold text-[#dcd8eb]">
                  Status: {selectedTicket.companyResponse ?? "Not provided"}
                </span>
                <span
                  className={`rounded-sm px-2.5 py-1.5 font-semibold border ${
                    selectedTicket.timelyResponse === "No"
                      ? "border-amber-400/40 bg-amber-950/40 text-amber-300"
                      : selectedTicket.timelyResponse === "Yes"
                        ? "border-[#10B981]/45 bg-[#12201c] text-[#6ee7b7]"
                        : "border-[#353147] bg-[#100f18] text-[#a6a0b8]"
                  }`}
                >
                  SLA Timely: {selectedTicket.timelyResponse ?? "Not provided"}
                </span>
              </div>
            </div>

            {riskFlags.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-rose-400/35 bg-rose-950/25 px-3 py-2">
                <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] font-bold uppercase tracking-wider text-rose-200">
                  <ShieldAlert className="h-3.5 w-3.5 text-rose-300" />
                  Compliance &amp; Fraud Signals:
                </span>
                {riskFlags.map((flag) => (
                  <span
                    key={flag.id}
                    className={`rounded-sm border px-2 py-0.5 text-[11px] font-bold ${
                      flag.severity === "High"
                        ? "border-rose-400/50 bg-rose-500/20 text-rose-100"
                        : "border-amber-400/45 bg-amber-500/20 text-amber-200"
                    }`}
                  >
                    {flag.label}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex rounded-sm border border-[#3c394b] bg-[#0e0d16] p-0.5">
                <button
                  type="button"
                  onClick={() => setNarrativeTab("raw")}
                  className={`rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
                    narrativeTab === "raw"
                      ? "bg-[#241f38] text-white border border-[#7856ec]/60"
                      : "text-[#a6a0b8] hover:text-white"
                  }`}
                >
                  Customer narrative
                </button>
                <button
                  type="button"
                  onClick={() => setNarrativeTab("cleaned")}
                  className={`rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors ${
                    narrativeTab === "cleaned"
                      ? "bg-[#d5ff60] text-[#141a0d] font-bold"
                      : "text-[#a6a0b8] hover:text-white"
                  }`}
                >
                  Normalized text
                </button>
              </div>
              <span className="rounded-sm border border-[#353147] bg-[#100f18] px-2.5 py-1 font-mono-code text-[11px] text-[#a6a0b8]">
                Privacy masks preserved for confidentiality
              </span>
            </div>

            <div
              className={`mt-3 rounded-xl border p-4 text-sm leading-relaxed transition-colors ${
                narrativeTab === "cleaned"
                  ? "border-[#353147] bg-[#0e0d16] text-[#dcd8eb]"
                  : "border-[#2f2b3f] bg-[#0e0d16] text-[#f2f1f5]"
              }`}
            >
              {narrativeTab === "raw"
                ? renderMaskedNarrative(selectedTicket.narrative)
                : cleanedText}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Analyze a customer complaint
              </h2>
              <p className="mt-1 text-xs text-[#a6a0b8]">
                Enter or load a sample complaint below to automatically identify the responsible banking department and draft an advisor response.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#b5a7ff]">
                Quick sample scenarios
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {quickTestOptions.map((option) => (
                  <button
                    key={option.product}
                    type="button"
                    aria-pressed={customExample?.recordKey === option.sample.recordKey}
                    onClick={() => selectExample(option.sample.recordKey)}
                    className={`min-h-12 rounded-xl border px-3.5 py-2.5 text-left text-sm font-semibold transition-all ${
                      customExample?.recordKey === option.sample.recordKey
                        ? "border-[#d5ff60] bg-[#1f2618] text-[#d5ff60] shadow-md"
                        : "border-[#353147] bg-[#100f18] text-white hover:border-[#b5a7ff] hover:bg-[#191726]"
                    }`}
                  >
                    <span className="block">{option.label}</span>
                    <span className="mt-0.5 block truncate text-[11px] font-normal text-[#a6a0b8]">
                      {option.sample.issue ?? "Customer complaint"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <label className="block text-xs font-semibold text-[#cfcbe0]">
              Or choose another recorded case
              <select
                value={customExample?.recordKey ?? ""}
                onChange={(event) => selectExample(event.target.value)}
                className="mt-1 w-full rounded-sm border border-[#454057] bg-[#0e0d16] px-3 py-2 text-sm text-white focus:border-[#d5ff60] focus:outline-none"
              >
                <option value="">Choose a recorded case…</option>
                {exampleOptions.map((sample) => (
                  <option key={sample.recordKey} value={sample.recordKey}>
                    {sample.id} · {sample.company ?? "Company not provided"} ·{" "}
                    {PRODUCT_SHORT_LABELS[sample.product]}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="custom-complaint-input"
                  className="text-xs font-semibold text-[#cfcbe0]"
                >
                  Customer complaint text (English, French, or Arabic)
                </label>
                {geminiConfigured && customText.trim().length >= 5 && (
                  <button
                    type="button"
                    disabled={isTranslating}
                    onClick={handleTranslateComplaint}
                    className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1 text-xs font-bold transition-colors disabled:opacity-50 ${
                      nonEnglishDetected
                        ? "border-[#d5ff60] bg-[#1f2618] text-[#d5ff60]"
                        : "border-[#454057] bg-[#181624] text-[#b5a7ff] hover:border-[#b5a7ff]"
                    }`}
                  >
                    {isTranslating ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Translating…
                      </>
                    ) : (
                      <>
                        <Languages className="h-3.5 w-3.5" />
                        Translate FR / AR → EN
                      </>
                    )}
                  </button>
                )}
              </div>
              <textarea
                id="custom-complaint-input"
                rows={6}
                value={customText}
                onChange={(event) => {
                  setCustomText(event.target.value);
                  setCustomExample(null);
                  setCustomAnalysis(null);
                  setTranslatedNote(null);
                }}
                placeholder="Paste or type a customer complaint message in English, French, or Arabic…"
                className="w-full rounded-xl border border-[#454057] bg-[#0e0d16] p-3.5 text-sm text-white placeholder:text-[#7b748b] focus:border-[#d5ff60] focus:bg-[#141320] focus:outline-none transition-colors"
              />
              {nonEnglishDetected && !translatedNote && (
                <p className="mt-2 rounded-lg border border-[#d5ff60]/35 bg-[#1f2618] px-3 py-2 text-xs text-[#d5ff60]">
                  Non-English message detected — click <strong>Translate FR / AR → EN</strong> above so department routing classifies accurately.
                </p>
              )}
              {translatedNote && (
                <p className="mt-2 rounded-lg border border-[#10B981]/35 bg-[#12201c] px-3 py-2 text-xs text-[#a9c7bd]">
                  Translated from original customer message: <span className="italic text-white">&quot;{translatedNote.slice(0, 140)}{translatedNote.length > 140 ? "…" : ""}&quot;</span>
                </p>
              )}
              {translationError && (
                <p role="alert" className="mt-2 text-xs text-rose-300">
                  {translationError}
                </p>
              )}
              {riskFlags.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-rose-400/35 bg-rose-950/25 px-3 py-2">
                  <span className="inline-flex items-center gap-1.5 font-mono-code text-[11px] font-bold uppercase tracking-wider text-rose-200">
                    <ShieldAlert className="h-3.5 w-3.5 text-rose-300" />
                    Compliance &amp; Fraud Signals:
                  </span>
                  {riskFlags.map((flag) => (
                    <span
                      key={flag.id}
                      className={`rounded-sm border px-2 py-0.5 text-[11px] font-bold ${
                        flag.severity === "High"
                          ? "border-rose-400/50 bg-rose-500/20 text-rose-100"
                          : "border-amber-400/45 bg-amber-500/20 text-amber-200"
                      }`}
                    >
                      {flag.label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Stage 1: Automatic Department Routing */}
      <section className="rounded-2xl border border-[#10B981]/45 bg-[#151421]/95 p-5 lg:p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#10B981]/45 bg-[#12201c] text-[#6ee7b7]">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <span className="inline-block font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#6ee7b7]">
                Step 1 · Automatic Service Dispatch
              </span>
              <h3 className="font-display text-base font-bold text-white">
                Assigned banking department
              </h3>
              <p className="text-xs text-[#a6a0b8]">
                {classifierModel ? "Instant routing across 5 banking services" : "Loading routing engine…"}
              </p>
            </div>
          </div>
          {isClassifying && (
            <span className="inline-flex items-center gap-2 font-mono-code text-xs font-semibold text-[#d5ff60]" aria-live="polite">
              <Loader2 className="h-4 w-4 animate-spin" />
              Routing case…
            </span>
          )}
          {!isClassifying && wordCount < 5 && (
            <span className="rounded-sm border border-amber-400/40 bg-amber-950/40 px-2.5 py-1 text-xs font-semibold text-amber-300">
              Enter a few words to route the complaint
            </span>
          )}
        </div>

        {classificationError && (
          <p role="alert" className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
            {classificationError}
          </p>
        )}

        {prediction && (
          <motion.div
            key={prediction.predictedProduct}
            initial={{ opacity: 0.5, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.25fr]"
          >
            <div className="rounded-xl border border-[#10B981]/50 bg-[#12201c] p-5 text-white flex flex-col justify-between gap-3.5 shadow-lg">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#6ee7b7]">
                    {overrideDepartment ? "Advisor Override Department" : "Recommended Department"}
                  </p>
                  {overrideDepartment && (
                    <span className="rounded-sm border border-[#d5ff60]/45 bg-[#1f2618] px-1.5 py-0.5 font-mono-code text-[10px] font-bold text-[#d5ff60]">
                      MANUAL
                    </span>
                  )}
                </div>
                <p className="mt-2 font-display text-xl sm:text-2xl font-extrabold text-[#d5ff60] leading-snug">
                  {effectiveDepartment}
                </p>
              </div>
              {groundTruth && (
                <div className="rounded-lg border border-white/10 bg-[#0d1714] px-3 py-2 text-xs text-[#e4e0f2]">
                  <span className="text-[#a9c7bd]">Recorded service: </span>
                  <strong className="text-white">{groundTruth}</strong>
                  <span
                    className={`ml-2 inline-block rounded-sm px-1.5 py-0.5 font-mono-code text-[10px] font-bold ${
                      effectiveDepartment === groundTruth
                        ? "bg-[#10B981]/20 text-[#6ee7b7]"
                        : "bg-amber-400/20 text-amber-300"
                    }`}
                  >
                    {effectiveDepartment === groundTruth ? "CONFIRMED" : "DIFFERS"}
                  </span>
                </div>
              )}
              <label className="block text-xs text-[#a9c7bd]">
                <span className="block font-semibold text-[#e4e0f2] mb-1">
                  Reassign department (if needed)
                </span>
                <select
                  aria-label="Override assigned banking department"
                  value={overrideDepartment}
                  onChange={(event) => {
                    const nextVal = event.target.value as ProductCategory | "";
                    setOverrideDepartment(nextVal);
                    if (mode === "ticket" && onSaveCaseDecision) {
                      onSaveCaseDecision(selectedTicket.recordKey, {
                        status: advisorStatus,
                        overrideDepartment: nextVal || undefined,
                        advisorNote: advisorNote.trim() || undefined,
                        editedReply: editedReply || undefined,
                        updatedAt: new Date().toISOString(),
                      });
                    }
                  }}
                  className="w-full rounded-sm border border-[#10B981]/40 bg-[#0d1714] px-2.5 py-1.5 text-xs font-semibold text-white focus:border-[#d5ff60] focus:outline-none"
                >
                  <option value="">
                    Use AI prediction ({PRODUCT_SHORT_LABELS[prediction.predictedProduct]})
                  </option>
                  {PRODUCT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      Override → {category}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0e0d16] p-4 flex flex-col justify-between">
              <div>
                <p className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#b5a7ff]">
                  Department match overview
                </p>
                <div className="mt-3 space-y-2.5">
                  {prediction.decisionScores.map((item, idx) => {
                    const pct = Math.max(
                      8,
                      Math.round(((item.score - scoreBounds.min) / scoreBounds.span) * 100)
                    );
                    const isTop = idx === 0 || item.product === prediction.predictedProduct;
                    return (
                      <div key={item.product} className="space-y-1">
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span
                            className={`font-semibold ${
                              isTop ? "text-[#d5ff60]" : "text-[#cfcbe0]"
                            }`}
                          >
                            {PRODUCT_SHORT_LABELS[item.product]}
                          </span>
                          <span
                            className={`font-mono-code tabular-nums ${
                              isTop ? "font-bold text-[#6ee7b7]" : "text-[#8f88a8]"
                            }`}
                          >
                            {item.score.toFixed(2)}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#242133]">
                          <div
                            className={`h-full rounded-full ${
                              isTop ? "bg-[#10B981]" : "bg-[#6d5c9e]"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              {prediction.topContributingTerms.length > 0 && (
                <div className="mt-3 border-t border-white/10 pt-3">
                  <span className="block font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#a6a0b8] mb-2">
                    Key complaint signals
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {prediction.topContributingTerms.map((term) => (
                      <span
                        key={term}
                        className="rounded-sm border border-[#4a4361] bg-[#1a1728] px-2 py-0.5 text-[11px] font-semibold text-[#dcd8eb]"
                      >
                        {term}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </section>

      {/* Stage 2: Generative AI Advisor Guidance */}
      <section className="space-y-4">
        <div className="relative overflow-hidden flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#4a3f70] bg-[#1a162b] px-5 py-4 text-white shadow-xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#7856ec]/25 blur-2xl"
          />
          <div className="relative">
            <span className="font-mono-code text-[11px] font-bold uppercase tracking-wider text-[#b5a7ff]">
              Step 2 · Advisor Assistance
            </span>
            <h3 className="mt-0.5 font-display text-lg font-bold text-white">
              Gemini guidance for human review
            </h3>
            <p className="mt-0.5 text-xs text-[#cfcbe0]">
              {geminiConfigured === null
                ? "Checking assistant availability…"
                : geminiConfigured
                  ? "Ready to generate summary, urgency assessment, and client response draft"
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
            className="relative inline-flex items-center gap-2 rounded-sm bg-[#d5ff60] px-5 py-2.5 text-xs font-bold text-[#141a0d] hover:bg-[#e3ff92] transition-colors disabled:cursor-not-allowed disabled:opacity-45 shadow-[0_0_24px_rgba(213,255,96,0.2)]"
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
          <p role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
            {healthError}
          </p>
        )}
        {!healthError && geminiConfigured === false && (
          <p className="rounded-xl border border-amber-400/40 bg-amber-950/30 p-4 text-xs leading-relaxed text-amber-200">
            Add <code className="font-mono-code font-bold text-[#d5ff60]">GEMINI_API_KEY</code> to the local{" "}
            <code className="font-mono-code font-bold text-[#d5ff60]">.env</code> to enable this step. No template or simulated AI response is used.
          </p>
        )}
        {analysisError && (
          <p role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
            {analysisError}
          </p>
        )}

        {isAnalyzing && (
          <div className="rounded-2xl border border-[#454057] bg-[#151421] p-6 text-center text-sm text-[#cfcbe0]" aria-live="polite" aria-busy="true">
            <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#d5ff60]" />
            <p className="mt-2 font-medium">Waiting for Gemini’s response…</p>
          </div>
        )}

        {!isAnalyzing && activeAnalysis && (
          <motion.div
            initial={{ opacity: 0.45, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24 }}
            className="grid grid-cols-1 gap-4 lg:grid-cols-2"
          >
            <article className="rounded-2xl border border-[#7856ec]/50 bg-[#1e1833] p-5 text-white shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#b5a7ff]">
                  <Sparkles className="h-4 w-4" />
                  <h4 className="font-display text-sm font-bold text-white">
                    1 · Manager summary
                  </h4>
                </div>
                <span className="font-mono-code text-[10px] font-bold uppercase text-[#b5a7ff]">
                  Concise brief
                </span>
              </div>
              <p className="mt-3 text-sm font-medium leading-relaxed text-[#ece8ff]">
                {activeAnalysis.managerSummary}
              </p>
            </article>

            <article className="rounded-2xl border border-[#454057] bg-[#171622] p-5 text-white shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#d5ff60]">
                  <ShieldCheck className="h-4 w-4" />
                  <h4 className="font-display text-sm font-bold text-white">
                    2 · Suggested next action
                  </h4>
                </div>
                <span className={`rounded-sm border px-2.5 py-1 text-xs font-bold ${urgencyStyles(activeAnalysis.urgencyLevel)}`}>
                  {activeAnalysis.urgencyLevel} · AI assessment
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#dcd8eb]">
                {activeAnalysis.rootCause}
              </p>
              <p className="mt-3 border-t border-white/10 pt-3 text-sm font-bold text-[#d5ff60]">
                {activeAnalysis.recommendedAction}
              </p>
              <p className="mt-2 text-xs text-[#a6a0b8]">
                {activeAnalysis.urgencyJustification}
              </p>
            </article>

            <article className="rounded-2xl border border-[#10B981]/45 bg-[#12201c] p-5 lg:col-span-2 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h4 className="font-display text-sm font-bold text-white">
                    3 · Draft customer response · advisor validation
                  </h4>
                  <span className="inline-flex items-center gap-1 rounded-sm border border-[#10B981]/50 bg-[#0d1714] px-2.5 py-0.5 font-mono-code text-[11px] font-bold text-[#6ee7b7]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {advisorStatus === "approved"
                      ? "Approved by advisor"
                      : advisorStatus === "escalated"
                        ? "Escalated to compliance"
                        : advisorStatus === "revision"
                          ? "Marked for revision"
                          : "Human validation required"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyReply}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-[#10B981]/45 bg-[#0d1714] px-3 py-1.5 text-xs font-semibold text-[#e5e3ee] hover:border-[#d5ff60] hover:text-[#d5ff60] transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#10B981]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#6ee7b7]" />
                        Copy
                      </>
                    )}
                  </button>
                  <a
                    href={`mailto:?subject=${mailtoSubject}&body=${mailtoBody}`}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-[#10B981]/45 bg-[#0d1714] px-3 py-1.5 text-xs font-semibold text-[#e5e3ee] hover:border-[#b5a7ff] hover:text-[#b5a7ff] transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#b5a7ff]" />
                    Open in Email
                  </a>
                  <button
                    type="button"
                    onClick={handleExportBrief}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-[#10B981]/45 bg-[#0d1714] px-3 py-1.5 text-xs font-semibold text-[#e5e3ee] hover:border-[#d5ff60] hover:text-[#d5ff60] transition-colors"
                  >
                    <Download className="h-3.5 w-3.5 text-[#d5ff60]" />
                    Export Case Brief
                  </button>
                </div>
              </div>

              <textarea
                rows={5}
                aria-label="Gemini suggested customer response"
                value={editedReply}
                onChange={(event) => {
                  const val = event.target.value;
                  setEditedReply(val);
                  if (mode === "ticket" && onSaveCaseDecision && advisorStatus !== "pending") {
                    onSaveCaseDecision(selectedTicket.recordKey, {
                      status: advisorStatus,
                      overrideDepartment: overrideDepartment || undefined,
                      advisorNote: advisorNote.trim() || undefined,
                      editedReply: val,
                      updatedAt: new Date().toISOString(),
                    });
                  }
                }}
                className="w-full rounded-xl border border-white/12 bg-[#0b1311] p-3.5 text-sm leading-relaxed text-[#f2f1f5] focus:border-[#d5ff60] focus:outline-none transition-colors"
              />

              {/* Advisor Decision & Internal Note Bar */}
              <div className="rounded-xl border border-white/10 bg-[#0d1714] p-3.5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <input
                    type="text"
                    value={advisorNote}
                    onChange={(event) => setAdvisorNote(event.target.value)}
                    placeholder="Optional internal advisor note (e.g., refund reference, escalation reason)…"
                    aria-label="Internal advisor note"
                    className="flex-1 rounded-sm border border-[#2d4a40] bg-[#0b1311] px-3 py-2 text-xs text-white placeholder:text-[#7c9c91] focus:border-[#d5ff60] focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => persistDecision("approved")}
                      className={`inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-bold transition-colors ${
                        advisorStatus === "approved"
                          ? "bg-[#d5ff60] text-[#141a0d]"
                          : "border border-[#10B981]/50 bg-[#132620] text-[#6ee7b7] hover:bg-[#1a352c]"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve Draft
                    </button>
                    <button
                      type="button"
                      onClick={() => persistDecision("escalated")}
                      className={`inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-bold transition-colors ${
                        advisorStatus === "escalated"
                          ? "bg-rose-500 text-white"
                          : "border border-rose-400/45 bg-rose-950/35 text-rose-200 hover:bg-rose-950/60"
                      }`}
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Escalate
                    </button>
                    <button
                      type="button"
                      onClick={() => persistDecision("revision")}
                      className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-2 text-xs font-semibold transition-colors ${
                        advisorStatus === "revision"
                          ? "bg-amber-400 text-[#141a0d]"
                          : "border border-amber-400/40 bg-amber-950/30 text-amber-200 hover:bg-amber-950/55"
                      }`}
                    >
                      Needs Revision
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-code text-[#a9c7bd]">
                  <span>
                    {decisionUpdatedAt
                      ? `Decision recorded at ${new Date(decisionUpdatedAt).toLocaleTimeString()} · Saved to workspace`
                      : "Advisor-editable draft · never auto-sent"}
                  </span>
                  <span>{countWords(editedReply)} words</span>
                </div>
              </div>

              {copyError && (
                <p role="alert" className="mt-2 text-xs text-rose-300">
                  Could not copy the draft: {copyError}
                </p>
              )}
            </article>
          </motion.div>
        )}

        {mode === "custom" && displayId && (
          <p className="font-mono-code text-xs text-[#a6a0b8]">
            Example loaded from real CFPB record {displayId}; your edited text remains unsaved.
          </p>
        )}
      </section>
    </div>
  );
};
