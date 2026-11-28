import { PRODUCT_CATEGORIES } from "../data/kaggleDataset";
import type {
  NlpPredictionResult,
  ProductCategory,
} from "../types";
import { cleanComplaintText, countWords } from "./complaintUtils";

export interface SerializedTextModel {
  name: string;
  kind: "linear" | "multinomial";
  classes: ProductCategory[];
  vocabulary: Record<string, number>;
  idf: number[];
  stopWords: string[];
  weights: number[][];
  intercepts: number[];
  tokenizer: string;
  ngramRange: number[];
}

export interface TextClassifier {
  modelName: string;
  classify: (text: string) => NlpPredictionResult;
}

export function createTextClassifier(model: SerializedTextModel): TextClassifier {
  const featureCount = model.idf.length;
  if (
    featureCount === 0 ||
    Object.keys(model.vocabulary).length !== featureCount ||
    model.classes.length !== model.weights.length ||
    model.classes.length !== model.intercepts.length ||
    model.weights.some((row) => row.length !== featureCount) ||
    model.classes.some((product) => !PRODUCT_CATEGORIES.includes(product))
  ) {
    throw new Error("The generated Kaggle text-model artifact is inconsistent.");
  }

  const featureNames = new Array<string>(featureCount);
  for (const [term, index] of Object.entries(model.vocabulary)) {
    if (!Number.isInteger(index) || index < 0 || index >= featureCount) {
      throw new Error("The generated Kaggle vocabulary has an invalid feature index.");
    }
    featureNames[index] = term;
  }
  if (featureNames.some((term) => typeof term !== "string")) {
    throw new Error("The generated Kaggle vocabulary is missing feature names.");
  }

  const stopWords = new Set(model.stopWords);
  const classWeights = model.weights;
  const intercepts = model.intercepts;

  return {
    modelName: model.name,
    classify(text: string): NlpPredictionResult {
      const cleanedText = cleanComplaintText(text);
      const wordCount = countWords(cleanedText);
      const meetsMinLength = wordCount >= 5;
      if (!meetsMinLength) {
        throw new Error("Complaint text must contain at least 5 cleaned words.");
      }

      const tokens = cleanedText
        .split(/\s+/)
        .filter((token) => token.length >= 2 && !stopWords.has(token));
      const termCounts = new Map<number, number>();
      const terms: string[] = [...tokens];
      for (let index = 0; index < tokens.length - 1; index++) {
        terms.push(`${tokens[index]} ${tokens[index + 1]}`);
      }

      for (const term of terms) {
        const featureIndex = model.vocabulary[term];
        if (featureIndex !== undefined) {
          termCounts.set(featureIndex, (termCounts.get(featureIndex) ?? 0) + 1);
        }
      }

      let squaredNorm = 0;
      const weightedFeatures = new Map<number, number>();
      for (const [featureIndex, termCount] of termCounts) {
        const weightedCount = termCount * model.idf[featureIndex];
        weightedFeatures.set(featureIndex, weightedCount);
        squaredNorm += weightedCount * weightedCount;
      }
      const norm = Math.sqrt(squaredNorm);
      if (norm > 0) {
        for (const [featureIndex, weightedCount] of weightedFeatures) {
          weightedFeatures.set(featureIndex, weightedCount / norm);
        }
      }

      const scored = model.classes.map((product, classIndex) => {
        let score = intercepts[classIndex];
        for (const [featureIndex, tfidfValue] of weightedFeatures) {
          score += classWeights[classIndex][featureIndex] * tfidfValue;
        }
        return { product, score };
      });
      scored.sort((left, right) => right.score - left.score);
      const predictedProduct = scored[0].product;
      const topContributingTerms = [...weightedFeatures.entries()]
        .map(([featureIndex, tfidfValue]) => ({
          term: featureNames[featureIndex],
          contribution:
            classWeights[model.classes.indexOf(predictedProduct)][featureIndex] *
            tfidfValue,
        }))
        .filter((item) => item.contribution > 0)
        .sort((left, right) => right.contribution - left.contribution)
        .slice(0, 6)
        .map((item) => item.term);

      return {
        cleanedText,
        wordCount,
        meetsMinLength,
        predictedProduct,
        decisionScores: scored,
        topContributingTerms,
      };
    },
  };
}
