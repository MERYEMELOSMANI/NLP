import type { PrescriptiveAnalysis, TicketPriority } from "../types";

export interface GeminiApiFailure {
  status: number;
  message: string;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function getProviderMessage(rawMessage: string): string | undefined {
  const jsonStart = rawMessage.indexOf("{");
  if (jsonStart === -1) return undefined;

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawMessage.slice(jsonStart));
  } catch {
    return undefined;
  }

  const error = asRecord(asRecord(parsed)?.error);
  return typeof error?.message === "string" ? error.message : undefined;
}

function getRequiredString(value: Record<string, unknown>, field: string): string {
  const fieldValue = value[field];
  if (typeof fieldValue !== "string" || !fieldValue.trim()) {
    throw new Error(`Gemini response is missing "${field}".`);
  }
  return fieldValue.trim();
}

function normalizeUrgency(value: string): TicketPriority {
  const urgency = value.toLowerCase();
  if (urgency.includes("high") || urgency.includes("elev") || urgency.includes("haute")) {
    return "High";
  }
  if (urgency.includes("low") || urgency.includes("faible")) {
    return "Low";
  }
  if (urgency.includes("medium") || urgency.includes("moderate") || urgency.includes("moyen")) {
    return "Medium";
  }
  throw new Error(`Gemini returned an unsupported urgency level: ${value}`);
}

export function parseGeminiAnalysis(responseText: string): PrescriptiveAnalysis {
  let parsed: unknown;
  try {
    parsed = JSON.parse(responseText.trim());
  } catch {
    throw new Error("Gemini returned invalid JSON for the analysis.");
  }

  const analysis = asRecord(parsed);
  if (!analysis) {
    throw new Error("Gemini returned an invalid analysis object.");
  }

  return {
    managerSummary: getRequiredString(analysis, "managerSummary"),
    rootCause: getRequiredString(analysis, "rootCause"),
    urgencyLevel: normalizeUrgency(getRequiredString(analysis, "urgencyLevel")),
    urgencyJustification: getRequiredString(analysis, "urgencyJustification"),
    recommendedAction: getRequiredString(analysis, "recommendedAction"),
    empathicResponse: getRequiredString(analysis, "empathicResponse"),
  };
}

export function getGeminiApiFailure(error: unknown): GeminiApiFailure {
  const rawStatus =
    typeof error === "object" && error !== null && "status" in error
      ? Number((error as { status?: unknown }).status)
      : 0;
  const status = Number.isFinite(rawStatus) ? rawStatus : 0;
  const providerMessage =
    error instanceof Error ? error.message : "Unknown Gemini API error.";
  const providerDetails = getProviderMessage(providerMessage);

  if (
    error instanceof Error &&
    (error.name === "AbortError" || /timed?\s*out|timeout/i.test(providerMessage))
  ) {
    return {
      status: 504,
      message: "Gemini timed out before returning an analysis. Check the connection and try again.",
    };
  }
  if (status === 401) {
    return {
      status,
      message: "Gemini rejected the API key. Check that the key is active.",
    };
  }
  if (status === 403) {
    return {
      status,
      message: providerDetails
        ? `Gemini denied access: ${providerDetails}`
        : "Gemini denied access. Check the key and project's Gemini API access.",
    };
  }
  if (status === 429) {
    return {
      status,
      message: "Gemini rate limit or quota reached (429). Wait and retry later.",
    };
  }
  if (status === 400) {
    return {
      status,
      message: providerDetails
        ? `Gemini rejected the request: ${providerDetails}`
        : "Gemini rejected the request (HTTP 400). Check the server terminal for details.",
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: providerMessage,
  };
}
