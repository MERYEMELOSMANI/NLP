import assert from "node:assert/strict";
import test from "node:test";
import { getGeminiApiFailure, parseGeminiAnalysis } from "./geminiApi";

const analysisJson = JSON.stringify({
  managerSummary: "The customer disputes an unverified debt.",
  rootCause: "The collection continued before validation was supplied.",
  urgencyLevel: "High",
  urgencyJustification: "Collection activity continued after a written validation request.",
  recommendedAction: "Pause collection and review validation records.",
  empathicResponse: "We understand your concern and will review the account.",
});

test("parses Gemini's structured analysis and normalizes urgency", () => {
  const analysis = parseGeminiAnalysis(analysisJson);
  assert.equal(analysis.urgencyLevel, "High");
  assert.equal(analysis.managerSummary, "The customer disputes an unverified debt.");
});

test("rejects malformed or incomplete Gemini analysis", () => {
  assert.throws(() => parseGeminiAnalysis("not JSON"), /invalid JSON/);
  assert.throws(
    () => parseGeminiAnalysis(JSON.stringify({ managerSummary: "Incomplete." })),
    /missing "rootCause"/
  );
});

test("shows the provider's actual access denial reason", () => {
  const providerMessage =
    "The Gemini API free tier is not available for this project.";
  const failure = getGeminiApiFailure(
    Object.assign(
      new Error(JSON.stringify({ error: { code: 403, message: providerMessage } })),
      { status: 403 }
    )
  );

  assert.equal(failure.status, 403);
  assert.ok(failure.message.includes(providerMessage));
});

test("turns Gemini timeouts into a clear gateway timeout", () => {
  const failure = getGeminiApiFailure(new Error("The request timed out."));

  assert.equal(failure.status, 504);
  assert.match(failure.message, /timed out/i);
});
