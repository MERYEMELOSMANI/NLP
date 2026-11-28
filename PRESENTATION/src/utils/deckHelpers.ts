import {
  CHAPTERS,
  CONFUSION_LABELS,
  CONFUSION_MATRIX,
  SLIDES,
} from '../data/presentationData';

export interface ConfusionReading {
  actualLabel: string;
  predictedLabel: string;
  count: number;
  isDiagonal: boolean;
  rowTotal: number;
  rowSharePct: number;
  interpretation: string;
}

export interface CleaningComparison {
  rawText: string;
  svmCleanedText: string;
  rawTokenCount: number;
  svmWordCount: number;
  removedMasksCount: number;
  removedIsolatedDigitsCount: number;
  passesLengthGate: boolean;
  preservedDetails: string[];
}

export function clampSlideIndex(index: number, totalSlides: number = SLIDES.length): number {
  if (totalSlides <= 0) return 0;
  return Math.max(0, Math.min(totalSlides - 1, Math.floor(index)));
}

export function getInitialSlideIndex(search: string): number {
  const params = new URLSearchParams(search);
  const slideParam = params.get('slide');
  if (slideParam !== null) {
    const parsed = Number.parseInt(slideParam, 10);
    if (!Number.isNaN(parsed)) {
      return clampSlideIndex(parsed - 1);
    }
  }
  if (params.get('autostart') === '1') {
    return 2; // Jump directly to Chapter 1 (Introduction: Business Problem)
  }
  return 0;
}

export function getChapterForSlide(slideIndex: number) {
  const slide = SLIDES[clampSlideIndex(slideIndex)];
  return CHAPTERS.find((c) => c.id === slide.chapterId) ?? null;
}

export function computeMatrixSummary(matrix: number[][] = CONFUSION_MATRIX) {
  let total = 0;
  let correct = 0;
  const rowTotals = matrix.map((row) => row.reduce((sum, val) => sum + val, 0));

  matrix.forEach((row, rIdx) => {
    row.forEach((val, cIdx) => {
      total += val;
      if (rIdx === cIdx) correct += val;
    });
  });

  return {
    total,
    correct,
    errors: total - correct,
    accuracyPct: total > 0 ? Number(((correct / total) * 100).toFixed(2)) : 0,
    rowTotals,
  };
}

export function getConfusionReading(
  actualIdx: number,
  predictedIdx: number,
  matrix: number[][] = CONFUSION_MATRIX
): ConfusionReading {
  const actualLabel = CONFUSION_LABELS[actualIdx] ?? 'Inconnu';
  const predictedLabel = CONFUSION_LABELS[predictedIdx] ?? 'Inconnu';
  const row = matrix[actualIdx] ?? [];
  const count = row[predictedIdx] ?? 0;
  const rowTotal = row.reduce((acc, v) => acc + v, 0);
  const rowSharePct = rowTotal > 0 ? Number(((count / rowTotal) * 100).toFixed(1)) : 0;
  const isDiagonal = actualIdx === predictedIdx;

  let interpretation = '';
  if (isDiagonal) {
    interpretation = `${count} dossiers « ${actualLabel} » correctement routés sur ${rowTotal} (${rowSharePct} % de rappel).`;
  } else if (
    (actualIdx === 2 && predictedIdx === 3) ||
    (actualIdx === 3 && predictedIdx === 2)
  ) {
    interpretation = `Confusion croisée majeure (${count} dossiers) : un récit de recouvrement évoque souvent son inscription sur le dossier de crédit et inversement.`;
  } else if (actualIdx === 1 && predictedIdx === 0) {
    interpretation = `31 dossiers « Carte » orientés vers « Compte » : le récit mentionne des frais, paiements ou retraits au guichet/DAB partagés avec les comptes courants.`;
  } else if (actualIdx === 1 && predictedIdx === 3) {
    interpretation = `25 dossiers « Carte » orientés vers « Recouvrement » : dès qu’un solde impayé passe en relance, le lexique du recouvrement domine.`;
  } else {
    interpretation = `${count} dossiers déclarés « ${actualLabel} » classés à tort en « ${predictedLabel} » (${rowSharePct} % de la classe réelle).`;
  }

  return {
    actualLabel,
    predictedLabel,
    count,
    isDiagonal,
    rowTotal,
    rowSharePct,
    interpretation,
  };
}

export function simulateDualCleaning(rawText: string): CleaningComparison {
  const maskMatches = rawText.match(/\bX{2,}\b/gi) ?? [];
  const digitMatches = rawText.match(/(?:^|\s)\$?\d+(?:[.,/]\d+)*(?=\s|[.,;!?]|$)/g) ?? [];

  const preservedDetails: string[] = [];
  if (/\d+\s*(days?|months?|years?|jours?|mois)/i.test(rawText)) {
    const m = rawText.match(/(?:>\s*)?\d+\s*(?:days?|months?|years?|jours?|mois)/gi);
    if (m) preservedDetails.push(...m.map((s) => `Délai conservé : ${s.trim()}`));
  }
  if (/\$\d+/.test(rawText)) {
    const m = rawText.match(/\$\d+(?:[.,]\d+)?/g);
    if (m) preservedDetails.push(...m.map((s) => `Montant conservé : ${s}`));
  }

  // Exact Regex logic from notebook Cell 4: lowercase, strip x{2,}, non-alpha -> space, normalize spaces
  const svmCleanedText = rawText
    .toLowerCase()
    .replace(/x{2,}/gi, '')
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const rawTokens = rawText.trim().split(/\s+/).filter(Boolean);
  const svmTokens = svmCleanedText ? svmCleanedText.split(' ').filter(Boolean) : [];

  return {
    rawText,
    svmCleanedText,
    rawTokenCount: rawTokens.length,
    svmWordCount: svmTokens.length,
    removedMasksCount: maskMatches.length,
    removedIsolatedDigitsCount: digitMatches.length,
    passesLengthGate: svmTokens.length >= 5,
    preservedDetails,
  };
}

export function buildTfidfTokens(cleanedText: string): {
  unigrams: string[];
  bigrams: string[];
} {
  const stopWords = new Set([
    'a', 'an', 'the', 'is', 'are', 'was', 'were', 'to', 'of', 'in', 'on', 'by',
    'for', 'and', 'or', 'my', 'me', 'i', 'that', 'this', 'with', 'from', 'about',
    'keeps', 'more', 'than', 'ago', 'had', 'was', 'have', 'sent',
  ]);
  const words = cleanedText
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 1 && !stopWords.has(w));

  const bigrams: string[] = [];
  for (let i = 0; i < words.length - 1; i++) {
    bigrams.push(`${words[i]} ${words[i + 1]}`);
  }
  return {
    unigrams: Array.from(new Set(words)).slice(0, 8),
    bigrams: Array.from(new Set(bigrams)).slice(0, 6),
  };
}
