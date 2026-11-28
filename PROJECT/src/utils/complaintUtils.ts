import type { ComplaintTicket, ProductCategory } from "../types";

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
