import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createTextClassifier, type SerializedTextModel } from "./svmClassifier";
import { filterComplaints } from "./complaintUtils";
import type {
  ComplaintTicket,
  KaggleDatasetSummary,
  ProductCategory,
} from "../types";

interface KaggleTestArtifact {
  summary: KaggleDatasetSummary;
  records: ComplaintTicket[];
  model: SerializedTextModel;
  verificationCases: Array<{
    narrative: string;
    predictedProduct: ProductCategory;
    scores: number[];
  }>;
}

const artifact = JSON.parse(
  readFileSync(new URL("../../data/kaggle-artifacts.json", import.meta.url), "utf8")
) as KaggleTestArtifact;

test("serialized classifier matches sklearn predictions and decision scores on Kaggle holdout records", () => {
  const classifier = createTextClassifier(artifact.model);
  for (const sample of artifact.verificationCases) {
    const prediction = classifier.classify(sample.narrative);
    assert.equal(prediction.predictedProduct, sample.predictedProduct);
    for (const [index, product] of artifact.model.classes.entries()) {
      const actual = prediction.decisionScores.find((score) => score.product === product);
      assert.ok(actual);
      assert.ok(Math.abs(actual.score - sample.scores[index]) < 1e-5);
    }
  }
});

test("dataset and reported evaluation totals agree with the real generated sample", () => {
  const { summary, records } = artifact;
  assert.equal(records.length, summary.stratifiedSampleSize);
  assert.ok(records.every((record) => !("status" in record) && !("priority" in record)));
  assert.equal(new Set(records.map((record) => record.recordKey)).size, records.length);
  assert.equal(
    summary.categoryDistribution.reduce((total, category) => total + category.sampleCount, 0),
    records.length
  );
  assert.equal(
    summary.confusionMatrix.reduce(
      (total, row) => total + row.reduce((rowTotal, value) => rowTotal + value, 0),
      0
    ),
    summary.testCount
  );
  const correct = summary.confusionMatrix.reduce(
    (total, row, index) => total + row[index],
    0
  );
  const selectedBenchmark = summary.modelBenchmarks.find(
    (benchmark) => benchmark.name === summary.modelName
  );
  assert.ok(selectedBenchmark);
  assert.ok(Math.abs(selectedBenchmark.accuracy - correct / summary.testCount) < 1e-10);
});

test("complaint filters use actual company-response and timeliness fields", () => {
  const filtered = filterComplaints(artifact.records, {
    search: "",
    companyResponse: "All",
    timelyResponse: "No",
    product: "All",
  });
  assert.ok(filtered.length > 0);
  assert.ok(filtered.every((record) => record.timelyResponse === "No"));
});
