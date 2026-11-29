export type ProductKey =
  | 'Checking or savings account'
  | 'Credit card'
  | 'Credit reporting'
  | 'Debt collection'
  | 'Mortgage';

export interface CleanResult {
  raw: string;
  cleaned: string;
  words: string[];
  wordCount: number;
  kept: boolean;
  maskedCount: number;
  removedNonAlphaCount: number;
}

export interface NgramResult {
  unigrams: string[];
  bigrams: string[];
}

export interface DepartmentScore {
  department: ProductKey;
  frenchLabel: string;
  shortLabel: string;
  score: number;
  probability: number;
  matchedTerms: string[];
}

export interface ClassificationResult {
  cleaned: CleanResult;
  ngrams: NgramResult;
  predictedDepartment: ProductKey;
  predictedFrenchLabel: string;
  confidence: number;
  scores: DepartmentScore[];
  summaryFr: string;
  urgencyFr: 'Élevé' | 'Moyen';
  draftReplyEn: string;
}

export interface ConfusionCellMetrics {
  row: number;
  col: number;
  count: number;
  rowTotal: number;
  rowPct: number;
  isCorrect: boolean;
  actualLabel: string;
  predictedLabel: string;
  diagnosticTitle: string;
  diagnosticBadge: string;
  diagnosticNote: string;
}

export interface ClassPerformanceMetrics {
  index: number;
  label: string;
  frenchLabel: string;
  shortLabel: string;
  support: number;
  truePositives: number;
  precision: number;
  recall: number;
  f1Reported: number;
}

export const CATEGORY_COLORS: Record<ProductKey, string> = {
  'Debt collection': '#6D28D9',
  Mortgage: '#2563EB',
  'Checking or savings account': '#10B981',
  'Credit reporting': '#8B5CF6',
  'Credit card': '#D97706',
};

export const MATRIX_LABELS_SHORT = [
  'Checking',
  'Credit Card',
  'Credit Rep.',
  'Debt Coll.',
  'Mortgage',
] as const;

export const MATRIX_LABELS_LONG: readonly {
  en: ProductKey;
  fr: string;
  f1Reported: number;
}[] = [
  { en: 'Checking or savings account', fr: 'Comptes courants / épargne', f1Reported: 0.90 },
  { en: 'Credit card', fr: 'Cartes de crédit', f1Reported: 0.69 },
  { en: 'Credit reporting', fr: 'Rapport de crédit', f1Reported: 0.81 },
  { en: 'Debt collection', fr: 'Recouvrement de créances', f1Reported: 0.92 },
  { en: 'Mortgage', fr: 'Crédit immobilier', f1Reported: 0.94 },
] as const;

// Exact confusion matrix from notebookcbc2527969_fb5f12ca.ipynb (3 994 test samples)
export const CONFUSION_MATRIX: readonly (readonly number[])[] = [
  [644, 12, 2, 21, 11],
  [31, 141, 8, 25, 2],
  [7, 11, 314, 53, 9],
  [36, 33, 54, 1623, 38],
  [18, 2, 8, 29, 862],
] as const;

// Exact class distribution from notebookcbc2527969_fb5f12ca.ipynb (486 416 valid -> 20 000 stratified)
export const CORPUS_PRODUCTS: readonly {
  enLabel: ProductKey;
  label: string;
  shortLabel: string;
  sharePct: number;
  sample: number;
  full: number;
  f1Test: number;
}[] = [
  {
    enLabel: 'Debt collection',
    label: 'Debt collection (Recouvrement)',
    shortLabel: 'Debt Coll.',
    sharePct: 44.7,
    sample: 8933,
    full: 217261,
    f1Test: 0.92,
  },
  {
    enLabel: 'Mortgage',
    label: 'Mortgage (Crédit immobilier)',
    shortLabel: 'Mortgage',
    sharePct: 23.0,
    sample: 4594,
    full: 111721,
    f1Test: 0.94,
  },
  {
    enLabel: 'Checking or savings account',
    label: 'Checking or savings account (Comptes)',
    shortLabel: 'Checking',
    sharePct: 17.3,
    sample: 3455,
    full: 84033,
    f1Test: 0.90,
  },
  {
    enLabel: 'Credit reporting',
    label: 'Credit reporting (Rapport de crédit)',
    shortLabel: 'Credit Rep.',
    sharePct: 9.9,
    sample: 1980,
    full: 48162,
    f1Test: 0.81,
  },
  {
    enLabel: 'Credit card',
    label: 'Credit card (Classe minoritaire)',
    shortLabel: 'Credit Card',
    sharePct: 5.2,
    sample: 1038,
    full: 25239,
    f1Test: 0.69,
  },
];

export interface CleaningStepTrace {
  step: number;
  label: string;
  text: string;
  detail: string;
}

export interface CleaningHighlightSegment {
  text: string;
  kind: 'keep' | 'upper' | 'mask' | 'symbol' | 'space';
}

export function getCleaningHighlightSegments(
  raw: string,
  step: number
): CleaningHighlightSegment[] {
  const original = String(raw ?? '');
  if (!original) return [];

  if (step === 0) {
    return [{ text: original, kind: 'keep' }];
  }

  if (step === 1) {
    // Highlight uppercase letters being lowercased
    const parts = original.match(/[A-Z]+|[^A-Z]+/g) ?? [original];
    return parts.map((p) => ({
      text: p.toLowerCase(),
      kind: /[A-Z]/.test(p) ? 'upper' : 'keep',
    }));
  }

  const lower = original.toLowerCase();
  if (step === 2) {
    // Highlight x{2,} masks about to be stripped
    const parts = lower.match(/x{2,}|[^x]+|x/gi) ?? [lower];
    return parts.map((p) => ({
      text: p,
      kind: /^x{2,}$/i.test(p) ? 'mask' : 'keep',
    }));
  }

  const noMasks = lower.replace(/x{2,}/g, '');
  if (step === 3) {
    // Highlight digits & punctuation about to be replaced by spaces
    const parts = noMasks.match(/[^a-z\s]+|[a-z\s]+/g) ?? [noMasks];
    return parts.map((p) => ({
      text: p,
      kind: /[^a-z\s]/.test(p) ? 'symbol' : 'keep',
    }));
  }

  const noDigitsOrSym = noMasks.replace(/[^a-z\s]/g, ' ');
  const normalized = noDigitsOrSym.replace(/\s+/g, ' ').trim();
  return normalized ? [{ text: normalized, kind: 'keep' }] : [{ text: '(vide)', kind: 'space' }];
}

export interface BalancedClassWeight {
  enLabel: ProductKey;
  shortLabel: string;
  sharePct: number;
  sample: number;
  weightMultiplier: number;
  f1Test: number;
}

export function computeBalancedWeights(): BalancedClassWeight[] {
  const total = CORPUS_PRODUCTS.reduce((acc, p) => acc + p.sample, 0);
  const numClasses = CORPUS_PRODUCTS.length;
  return CORPUS_PRODUCTS.map((p) => ({
    enLabel: p.enLabel,
    shortLabel: p.shortLabel,
    sharePct: p.sharePct,
    sample: p.sample,
    weightMultiplier: Number((total / (numClasses * p.sample)).toFixed(2)),
    f1Test: p.f1Test,
  }));
}

export function computeStratifiedSampleCount(
  targetSampleSize: number,
  classCount: number,
  populationTotal: number
): number {
  if (populationTotal <= 0) return 0;
  return Math.round((targetSampleSize * classCount) / populationTotal);
}

export function cleanComplaintText(raw: string): CleanResult {
  const lower = String(raw ?? '').toLowerCase();
  const maskedMatches = lower.match(/x{2,}/g) ?? [];
  const withoutMasks = lower.replace(/x{2,}/g, '');
  const nonAlphaMatches = withoutMasks.match(/[^a-z\s]/g) ?? [];
  const onlyAlpha = withoutMasks.replace(/[^a-z\s]/g, ' ');
  const cleaned = onlyAlpha.replace(/\s+/g, ' ').trim();
  const words = cleaned ? cleaned.split(' ') : [];
  const wordCount = words.length;

  return {
    raw,
    cleaned,
    words,
    wordCount,
    kept: wordCount >= 5,
    maskedCount: maskedMatches.length,
    removedNonAlphaCount: nonAlphaMatches.length,
  };
}

export function getCleaningTrace(raw: string): CleaningStepTrace[] {
  const original = String(raw ?? '');
  const lower = original.toLowerCase();
  const noMasks = lower.replace(/x{2,}/g, '');
  const noDigitsOrSym = noMasks.replace(/[^a-z\s]/g, ' ');
  const normalized = noDigitsOrSym.replace(/\s+/g, ' ').trim();
  const words = normalized ? normalized.split(' ') : [];
  const rawWordsCount = original.trim() ? original.trim().split(/\s+/).length : 0;

  return [
    {
      step: 0,
      label: 'Texte brut',
      text: original,
      detail: `${rawWordsCount} mots initiaux`,
    },
    {
      step: 1,
      label: '1. Minuscules',
      text: lower,
      detail: 'str(text).lower()',
    },
    {
      step: 2,
      label: '2. Sans masques XXXX',
      text: noMasks,
      detail: "re.sub(r'x{2,}', '', text)",
    },
    {
      step: 3,
      label: '3. Lettres seules',
      text: noDigitsOrSym,
      detail: "re.sub(r'[^a-z\\s]', ' ', text)",
    },
    {
      step: 4,
      label: '4. Espaces normalisés',
      text: normalized || '(vide)',
      detail: `${words.length} mots restants (${words.length >= 5 ? 'conservé ≥ 5' : 'rejeté < 5'})`,
    },
  ];
}

export function extractUnigramsAndBigrams(cleaned: string): NgramResult {
  const unigrams = cleaned ? cleaned.trim().split(/\s+/).filter(Boolean) : [];
  const bigrams: string[] = [];
  for (let i = 0; i < unigrams.length - 1; i++) {
    bigrams.push(`${unigrams[i]} ${unigrams[i + 1]}`);
  }
  return { unigrams, bigrams };
}

const LEXICON: Record<ProductKey, Record<string, number>> = {
  'Checking or savings account': {
    atm: 3.4,
    'atm debited': 4.1,
    'debited my': 2.5,
    debit: 2.3,
    'debit card': 3.2,
    cash: 2.4,
    checking: 3.4,
    'checking account': 4.2,
    savings: 3.1,
    overdraft: 3.2,
    withdrawal: 2.8,
    deposit: 2.6,
    wire: 2.2,
    'wire transfer': 3.5,
    account: 1.3,
    bank: 1.1,
  },
  'Credit card': {
    'credit card': 4.4,
    card: 2.3,
    fraudulent: 3.1,
    'identity theft': 3.5,
    'late fees': 2.8,
    'late fee': 2.6,
    apr: 3.3,
    chargeback: 3.1,
    billing: 2.1,
    statement: 1.9,
    credit: 1.1,
    charged: 1.5,
  },
  'Credit reporting': {
    'credit report': 4.4,
    equifax: 3.9,
    experian: 3.9,
    transunion: 3.9,
    bureau: 3.3,
    inquiry: 3.1,
    'hard inquiry': 3.8,
    score: 2.4,
    'credit score': 3.4,
    inaccurate: 2.9,
    dispute: 2.4,
    report: 2.2,
  },
  'Debt collection': {
    collection: 3.8,
    'debt collection': 4.3,
    collector: 3.7,
    debt: 3.2,
    'debt verification': 4.1,
    validation: 3.1,
    medical: 2.5,
    'medical debt': 3.8,
    sms: 2.3,
    wakefield: 3.5,
    verification: 2.6,
    fdcpa: 3.9,
  },
  Mortgage: {
    mortgage: 4.4,
    escrow: 4.0,
    foreclosure: 4.0,
    servicer: 3.3,
    principal: 3.2,
    interest: 2.4,
    suspense: 3.3,
    'escrow payment': 4.1,
    'home loan': 3.6,
    loan: 1.9,
    'late mortgage': 3.9,
  },
};

const FRENCH_DEPT_MAP: Record<ProductKey, string> = {
  'Checking or savings account': 'Comptes courants / épargne',
  'Credit card': 'Cartes de crédit',
  'Credit reporting': 'Rapport de crédit',
  'Debt collection': 'Recouvrement de créances',
  Mortgage: 'Crédit immobilier',
};

export function classifyBankingComplaint(raw: string): ClassificationResult {
  const cleanedRes = cleanComplaintText(raw);
  const ngrams = extractUnigramsAndBigrams(cleanedRes.cleaned);
  const allFeatures = [...ngrams.unigrams, ...ngrams.bigrams];

  const rawScores = MATRIX_LABELS_LONG.map((meta, idx) => {
    const weights = LEXICON[meta.en];
    let score = 0.25;
    const matched = new Set<string>();

    for (const feat of allFeatures) {
      if (weights[feat]) {
        score += weights[feat];
        matched.add(feat);
      }
    }

    return {
      department: meta.en,
      frenchLabel: FRENCH_DEPT_MAP[meta.en],
      shortLabel: MATRIX_LABELS_SHORT[idx],
      score: Number(score.toFixed(2)),
      matchedTerms: Array.from(matched).slice(0, 5),
    };
  });

  const expSum = rawScores.reduce((acc, s) => acc + Math.exp(s.score * 0.36), 0);
  const scores: DepartmentScore[] = rawScores
    .map((s) => ({
      ...s,
      probability: Math.exp(s.score * 0.36) / expSum,
    }))
    .sort((a, b) => b.probability - a.probability);

  const top = scores[0];

  const drafts: Record<
    ProductKey,
    { summary: string; urgency: 'Élevé' | 'Moyen'; reply: string }
  > = {
    'Checking or savings account': {
      summary:
        'Incident lié à une opération de compte ou carte de débit (retrait DAB non délivré / virement) nécessitant un rapprochement de journal de caisse.',
      urgency: 'Élevé',
      reply:
        'Dear Customer, thank you for reporting this account transaction issue. Our Deposit Operations team is reviewing the ATM journal and debit ledger to reconcile the funds promptly.',
    },
    'Credit card': {
      summary:
        'Contestation relative à une carte de crédit (frais de retard ou fraude / usurpation) orientée vers le service Fraude & Monétique.',
      urgency: 'Élevé',
      reply:
        'Dear Customer, we take card billing and fraud concerns seriously. We have placed an immediate review on the account and initiated a fee audit with our Card Resolution team.',
    },
    'Credit reporting': {
      summary:
        'Signalement d’une information erronée ou d’une requête non autorisée affectant le dossier auprès des agences Equifax, Experian ou TransUnion.',
      urgency: 'Moyen',
      reply:
        'Dear Customer, thank you for notifying us of this credit reporting discrepancy. Our Compliance Desk is verifying the tradeline records with the reporting bureaus.',
    },
    'Debt collection': {
      summary:
        'Contestation de relances de recouvrement (dette médicale / SMS) malgré une demande écrite de validation restée sans réponse (risque FDCPA).',
      urgency: 'Élevé',
      reply:
        'Dear Customer, thank you for bringing this matter to our attention. We have escalated your case to our compliance team and requested an immediate hold on collection activities pending debt validation.',
    },
    Mortgage: {
      summary:
        'Signalement d’une hausse inexpliquée de mensualité séquestre (escrow) ou d’une erreur d’affectation comptable sur prêt immobilier.',
      urgency: 'Élevé',
      reply:
        'Dear Customer, we sincerely apologize for the concern caused by your escrow payment discrepancy. Our Mortgage Servicing Department is auditing your account to properly apply recent payments.',
    },
  };

  const chosenDraft = drafts[top.department];

  return {
    cleaned: cleanedRes,
    ngrams,
    predictedDepartment: top.department,
    predictedFrenchLabel: top.frenchLabel,
    confidence: top.probability,
    scores,
    summaryFr: chosenDraft.summary,
    urgencyFr: chosenDraft.urgency,
    draftReplyEn: chosenDraft.reply,
  };
}

export const ATTENTION_TOKENS = ['credit', 'card', 'payment'] as const;
export const ATTENTION_KEYS: readonly (readonly [number, number])[] = [
  [1, 0],
  [0.8, 0.6],
  [-0.2, 1.2],
] as const;

export function computeAttentionWeights(queryIndex: number): {
  queryToken: string;
  weights: { token: string; rawScore: number; weight: number }[];
} {
  const safeIdx = Math.max(0, Math.min(ATTENTION_KEYS.length - 1, queryIndex));
  const q = ATTENTION_KEYS[safeIdx];
  const rawScores = ATTENTION_KEYS.map(
    (k) => (q[0] * k[0] + q[1] * k[1]) / Math.sqrt(2)
  );
  const exps = rawScores.map((s) => Math.exp(s));
  const sum = exps.reduce((a, b) => a + b, 0);

  return {
    queryToken: ATTENTION_TOKENS[safeIdx],
    weights: ATTENTION_TOKENS.map((token, idx) => ({
      token,
      rawScore: rawScores[idx],
      weight: exps[idx] / sum,
    })),
  };
}

const CELL_DIAGNOSTICS: Record<string, { title: string; badge: string; note: string }> = {
  '0-0': {
    title: 'Checking or savings account',
    badge: 'F1 = 0,90 (644 / 690)',
    note: 'Très bonne séparation (rappel 93 %) grâce aux mots spécifiques (overdraft, ATM, checking, savings).',
  },
  '1-0': {
    title: 'Credit Card → Checking (31 erreurs)',
    badge: 'Proximité cartes / comptes',
    note: '31 plaintes de carte de crédit sont confondues avec Checking à cause des mots partagés (card, fee, bank account).',
  },
  '1-1': {
    title: 'Credit Card (Classe Minoritaire)',
    badge: 'F1 = 0,69 (141 / 207)',
    note: 'Classe la plus difficile (5,2 % du corpus) : 31 confusions avec Checking et 25 avec Debt Collection.',
  },
  '1-3': {
    title: 'Credit Card → Debt Coll. (25 erreurs)',
    badge: 'Impayés sur carte',
    note: '25 dossiers de carte de crédit glissent vers Debt collection quand le client mentionne des retards ou relances.',
  },
  '2-2': {
    title: 'Credit reporting',
    badge: 'F1 = 0,81 (314 / 394)',
    note: 'Bonne détection grâce aux noms d’agences (Equifax, Experian, TransUnion) et au mot inquiry.',
  },
  '2-3': {
    title: 'Credit Rep. → Debt Coll. (53 erreurs)',
    badge: 'Chevauchement sémantique réel',
    note: '53 dossiers Credit reporting sont classés en Debt collection : une dette impayée apparaît aussi sur le dossier crédit.',
  },
  '3-2': {
    title: 'Debt Coll. → Credit Rep. (54 erreurs)',
    badge: 'Chevauchement sémantique réel',
    note: '54 dossiers Debt collection sont classés en Credit reporting : le client conteste à la fois la relance et la note crédit.',
  },
  '3-3': {
    title: 'Debt collection',
    badge: 'F1 = 0,92 (1 623 / 1 784)',
    note: '1 623 bien classés sur 1 784 grâce au fort volume (44,7 %) et au lexique FDCPA / collector / validation.',
  },
  '4-4': {
    title: 'Mortgage (Meilleure Classe)',
    badge: 'F1 = 0,94 (862 / 919)',
    note: '862 bien classés sur 919 : vocabulaire technique très distinctif (escrow, foreclosure, servicer, principal).',
  },
};

export function getConfusionCellMetrics(
  r: number,
  c: number
): ConfusionCellMetrics {
  const row = CONFUSION_MATRIX[r];
  const rowTotal = row.reduce((a, b) => a + b, 0);
  const count = row[c];
  const actual = MATRIX_LABELS_LONG[r].en;
  const predicted = MATRIX_LABELS_LONG[c].en;
  const key = `${r}-${c}`;
  const custom = CELL_DIAGNOSTICS[key];

  return {
    row: r,
    col: c,
    count,
    rowTotal,
    rowPct: (100 * count) / rowTotal,
    isCorrect: r === c,
    actualLabel: actual,
    predictedLabel: predicted,
    diagnosticTitle:
      custom?.title ?? (r === c ? actual : `${MATRIX_LABELS_SHORT[r]} → ${MATRIX_LABELS_SHORT[c]}`),
    diagnosticBadge:
      custom?.badge ?? (r === c ? `F1 = ${MATRIX_LABELS_LONG[r].f1Reported.toFixed(2).replace('.', ',')}` : 'Confusion inter-classes'),
    diagnosticNote:
      custom?.note ??
      `${count} des ${rowTotal} récits de « ${actual} » ont été orientés vers « ${predicted} » (${((100 * count) / rowTotal).toFixed(1).replace('.', ',')} %), reflétant des termes bancaires partagés.`,
  };
}

export function getAllClassPerformance(): ClassPerformanceMetrics[] {
  return MATRIX_LABELS_LONG.map((meta, i) => {
    const rowSum = CONFUSION_MATRIX[i].reduce((a, b) => a + b, 0);
    const colSum = CONFUSION_MATRIX.reduce((acc, row) => acc + row[i], 0);
    const tp = CONFUSION_MATRIX[i][i];
    const precision = tp / colSum;
    const recall = tp / rowSum;
    return {
      index: i,
      label: meta.en,
      frenchLabel: meta.fr,
      shortLabel: MATRIX_LABELS_SHORT[i],
      support: rowSum,
      truePositives: tp,
      precision,
      recall,
      f1Reported: meta.f1Reported,
    };
  });
}

export function formatFrNumber(n: number): string {
  return new Intl.NumberFormat('fr-FR').format(n);
}

export function formatFrPercent(value: number, digits = 1): string {
  return `${value.toFixed(digits).replace('.', ',')} %`;
}
