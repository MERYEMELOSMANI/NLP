import type { ComplaintTicket, ProductCategory, RiskFlag } from "../types";

export function cleanComplaintText(text: string): string {
  const lower = String(text ?? "").toLowerCase();
  const withoutMasks = lower.replace(/x{2,}/g, "");
  const alphaOnly = withoutMasks.replace(/[^a-z\s]/g, " ");
  return alphaOnly.replace(/\s+/g, " ").trim();
}

export function countWords(cleanedText: string): number {
  if (!cleanedText.trim()) return 0;
  return cleanedText.trim().split(/\s+/).length;
}

const RISK_RULES: Array<{
  id: string;
  label: string;
  severity: "High" | "Elevated";
  pattern: RegExp;
}> = [
  {
    id: "fraud",
    label: "Fraud / Unauthorized",
    severity: "High",
    pattern: /\b(fraud|fraudulent|identity theft|unauthori[sz]ed|stolen|scam|did not authori[sz]e)\b/i,
  },
  {
    id: "fdcpa",
    label: "FDCPA / Harassment",
    severity: "High",
    pattern: /\b(fdcpa|harass(?:ing|ment)?|cease and desist|debt verification|threaten(?:ed|ing)?|illegal call)\b/i,
  },
  {
    id: "foreclosure",
    label: "Foreclosure / Loss",
    severity: "High",
    pattern: /\b(foreclosure|eviction|repossess(?:ion)?|default notice)\b/i,
  },
  {
    id: "missing_funds",
    label: "Missing Funds / ATM",
    severity: "Elevated",
    pattern: /\b(never received|no cash|missing deposit|debited.*without|discrepancy)\b/i,
  },
  {
    id: "overdue_dispute",
    label: "Extended Delay / Overdue",
    severity: "Elevated",
    pattern: /\b(45 days|60 days|90 days|months without|no response|repeatedly ignored)\b/i,
  },
];

export function detectRiskFlags(text: string): RiskFlag[] {
  const input = String(text ?? "");
  if (!input.trim()) return [];
  return RISK_RULES.filter((rule) => rule.pattern.test(input)).map((rule) => ({
    id: rule.id,
    label: rule.label,
    severity: rule.severity,
  }));
}

export function looksNonEnglish(text: string): boolean {
  const input = String(text ?? "").trim();
  if (!input) return false;
  // Detect Arabic script or common French diacritics/banking words
  if (/[\u0600-\u06FF]/.test(input)) return true;
  if (/[àâäçéèêëîïôöùûüÿœæ]/i.test(input)) return true;
  return /\b(bonjour|réclamation|carte bancaire|prélèvement|virement|compte|banque|crédit|remboursement|débit)\b/i.test(
    input
  );
}

export function parseCsvComplaints(
  rawText: string
): Array<{ id: string; narrative: string }> {
  const lines = String(rawText ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  // Handle simple CSV with quoted fields if header contains narrative/complaint/text/description
  const firstCols = lines[0].split(",").map((c) => c.replace(/^["']|["']$/g, "").trim().toLowerCase());
  const textColIdx = firstCols.findIndex((col) =>
    ["narrative", "complaint", "text", "description", "consumer complaint narrative"].includes(col)
  );
  const idColIdx = firstCols.findIndex((col) =>
    ["id", "complaint id", "case", "case id"].includes(col)
  );

  if (textColIdx >= 0 && lines.length > 1) {
    return lines.slice(1).map((line, index) => {
      // RFC4180-lite split respecting double quotes
      const cols: string[] = [];
      let current = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === "," && !inQuotes) {
          cols.push(current.trim());
          current = "";
        } else {
          current += ch;
        }
      }
      cols.push(current.trim());
      const narrative = (cols[textColIdx] ?? "").trim();
      const id =
        idColIdx >= 0 && cols[idColIdx] ? cols[idColIdx] : `BATCH-${String(index + 1).padStart(3, "0")}`;
      return { id, narrative };
    }).filter((item) => item.narrative.length > 0);
  }

  // Fallback: one complaint per line
  return lines.map((line, index) => ({
    id: `BATCH-${String(index + 1).padStart(3, "0")}`,
    narrative: line.replace(/^["']|["']$/g, ""),
  }));
}

export interface ComplaintFilterCriteria {
  search: string;
  companyResponse: string;
  product: ProductCategory | "All";
  timelyResponse: "All" | "Yes" | "No";
}

export function filterComplaints(
  tickets: ComplaintTicket[],
  criteria: ComplaintFilterCriteria
): ComplaintTicket[] {
  const query = criteria.search.trim().toLowerCase();
  return tickets.filter((ticket) => {
    if (criteria.product !== "All" && ticket.product !== criteria.product) {
      return false;
    }
    if (
      criteria.companyResponse !== "All" &&
      (ticket.companyResponse ?? "Not provided") !== criteria.companyResponse
    ) {
      return false;
    }
    if (
      criteria.timelyResponse !== "All" &&
      ticket.timelyResponse !== criteria.timelyResponse
    ) {
      return false;
    }
    if (!query) return true;
    return [
      ticket.id,
      ticket.company ?? "",
      ticket.issue ?? "",
      ticket.product,
      ticket.narrative,
      ticket.state ?? "",
      ticket.companyResponse ?? "",
    ].some((value) => value.toLowerCase().includes(query));
  });
}
