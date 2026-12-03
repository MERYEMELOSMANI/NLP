export type ProductCategory =
  | "Debt collection"
  | "Mortgage"
  | "Checking or savings account"
  | "Credit reporting or other personal consumer reports"
  | "Credit card";

export type TicketPriority = "High" | "Medium" | "Low";

export type AdvisorDecisionStatus = "pending" | "approved" | "escalated" | "revision";

export type ResponseTone = "empathetic" | "formal" | "urgent";

export interface CaseDecisionRecord {
  status: AdvisorDecisionStatus;
  overrideDepartment?: ProductCategory;
  advisorNote?: string;
  editedReply?: string;
  updatedAt: string;
}

export interface RiskFlag {
  id: string;
  label: string;
  severity: "High" | "Elevated";
}

export interface BatchClassifyResultItem {
  id: string;
  narrative: string;
  predictedProduct?: ProductCategory;
  topMargin?: number;
  riskFlags: RiskFlag[];
  error?: string;
}

export interface PrescriptiveAnalysis {
  local?: boolean;
  managerSummary: string;
  rootCause: string;
  urgencyLevel: TicketPriority;
  urgencyJustification: string;
  recommendedAction: string;
  empathicResponse: string;
}

export interface ComplaintTicket {
  recordKey: string;
  id: string;
  dateReceived: string | null;
  company: string | null;
  state: string | null;
  issue: string | null;
  product: ProductCategory;
  narrative: string;
  cleanNarrative: string;
  wordCount: number;
  companyResponse: string | null;
  timelyResponse: string | null;
  consumerDisputed: string | null;
  aiAnalysis?: PrescriptiveAnalysis;
}

export interface NlpDecisionScore {
  product: ProductCategory;
  score: number;
}

export interface NlpPredictionResult {
  cleanedText: string;
  wordCount: number;
  meetsMinLength: boolean;
  predictedProduct: ProductCategory;
  decisionScores: NlpDecisionScore[];
  topContributingTerms: string[];
}

export interface ModelBenchmark {
  name: string;
  accuracy: number;
  f1Weighted: number;
  f1Macro: number;
  isBest?: boolean;
}

export interface ClassReportRow {
  product: ProductCategory;
  shortLabel: string;
  precision: number;
  recall: number;
  f1Score: number;
  support: number;
}

export interface CategoryDistributionItem {
  product: ProductCategory;
  shortLabel: string;
  sampleCount: number;
  fullValidCount: number;
  sharePercent: number;
  medianWords: number;
  q75Words: number;
  color: string;
}

export interface AnnualVolumePoint {
  year: string;
  totalSampled: number;
  timelyCount: number;
  untimelyCount: number;
}

export interface KaggleDatasetSummary {
  datasetName: string;
  sourceName: string;
  sourceRows: number;
  validTop5RawCount: number;
  validTop5Total: number;
  duplicateNarrativesRemoved: number;
  stratifiedSampleSize: number;
  cleanedSampleSize: number;
  droppedShortCount: number;
  trainCount: number;
  testCount: number;
  tfidfMaxFeatures: number;
  tfidfNgramRange: string;
  wordCountStats: {
    mean: number;
    std: number;
    min: number;
    q25: number;
    median: number;
    q75: number;
    max: number;
  };
  dateRange: { start: string; end: string } | null;
  sampleDateRange: { start: string; end: string } | null;
  timelyResponseRate: number | null;
  timelyResponseCount: number;
  timelyResponseKnownCount: number;
  companyCount: number;
  responseCounts: Record<string, number>;
  categoryDistribution: CategoryDistributionItem[];
  annualVolume: AnnualVolumePoint[];
  modelName: string;
  modelBenchmarks: ModelBenchmark[];
  classReport: ClassReportRow[];
  confusionMatrix: number[][];
  confusionLabels: ProductCategory[];
  sampleFingerprint: string;
}

export interface KaggleDatasetPayload {
  summary: KaggleDatasetSummary;
  records: ComplaintTicket[];
}
