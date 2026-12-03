import { spawn } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import {
  getGeminiApiFailure,
  parseGeminiAnalysis,
} from "./src/utils/geminiApi";
import { createTextClassifier, type SerializedTextModel } from "./src/utils/svmClassifier";
import type {
  BatchClassifyResultItem,
  ComplaintTicket,
  KaggleDatasetSummary,
  ProductCategory,
  ResponseTone,
} from "./src/types";
import {
  cleanComplaintText,
  countWords,
  detectRiskFlags,
} from "./src/utils/complaintUtils";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3001);
const HOST = process.env.HOST || "0.0.0.0";
const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";

interface KaggleArtifact {
  sourceFingerprint: string;
  summary: KaggleDatasetSummary;
  records: ComplaintTicket[];
  model: SerializedTextModel;
  verificationCases: Array<{
    narrative: string;
    predictedProduct: string;
    scores: number[];
  }>;
}

function loadKaggleArtifact(): KaggleArtifact {
  const artifactPath = path.resolve(__dirname, "data", "kaggle-artifacts.json");
  let artifact: KaggleArtifact;
  try {
    artifact = JSON.parse(readFileSync(artifactPath, "utf8")) as KaggleArtifact;
  } catch (error: unknown) {
    const reason = error instanceof Error ? error.message : "Unknown file error.";
    throw new Error(
      `Kaggle data artifact is unavailable at ${artifactPath}. Run ` +
        "`python scripts\\prepare_kaggle_data.py` from PROJECT first. " +
        `Details: ${reason}`,
    );
  }
  if (
    artifact.sourceFingerprint !== artifact.summary.sampleFingerprint ||
    artifact.records.length !== artifact.summary.stratifiedSampleSize
  ) {
    throw new Error(
      "Kaggle data artifact is inconsistent. Rebuild it with scripts\\prepare_kaggle_data.py.",
    );
  }
  return artifact;
}

function getConfiguredGeminiApiKey(): string | undefined {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const placeholder = apiKey?.toLowerCase();
  return apiKey && placeholder !== "my_gemini_api_key" && placeholder !== "your_gemini_key"
    ? apiKey
    : undefined;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = getConfiguredGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in PROJECT/.env.");
  }
  return new GoogleGenAI({ apiKey, httpOptions: { timeout: 60_000 } });
}

async function callGeminiWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;
      const status =
        typeof error === "object" && error !== null && "status" in error
          ? Number((error as { status?: unknown }).status)
          : 0;
      if (![429, 500, 503].includes(status) || attempt === maxRetries) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function startServer() {
  const kaggleArtifact = loadKaggleArtifact();
  const classifier = createTextClassifier(kaggleArtifact.model);
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    const hasKey = Boolean(getConfiguredGeminiApiKey());
    res.json({
      ok: true,
      model: MODEL_NAME,
      geminiConfigured: hasKey,
      datasetRecords: kaggleArtifact.records.length,
      classifierModel: classifier.modelName,
    });
  });

  app.get("/api/dataset", (_req, res) => {
    res.json({
      summary: kaggleArtifact.summary,
      records: kaggleArtifact.records,
    });
  });

  app.post("/api/classify", (req, res) => {
    const { narrative } = req.body as { narrative?: unknown };
    if (typeof narrative !== "string" || !narrative.trim()) {
      res.status(400).json({ error: "Please provide a complaint narrative." });
      return;
    }
    try {
      res.json({
        modelName: classifier.modelName,
        prediction: classifier.classify(narrative),
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "The Kaggle classifier failed.";
      if (message.includes("at least 5 cleaned words")) {
        res.status(422).json({ error: message });
        return;
      }
      console.error("Kaggle /api/classify error:", error);
      res.status(500).json({ error: message });
    }
  });

  app.post("/api/classify-batch", (req, res) => {
    const { items } = req.body as {
      items?: Array<{ id?: unknown; narrative?: unknown }>;
    };
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: "Please provide at least one complaint to classify." });
      return;
    }
    const started = performance.now();
    const capped = items.slice(0, 200);
    const validClasses = new Set<string>(kaggleArtifact.model.classes);
    const results: BatchClassifyResultItem[] = capped.map((entry, idx) => {
      const id =
        typeof entry?.id === "string" && entry.id.trim()
          ? entry.id.trim()
          : `BATCH-${String(idx + 1).padStart(3, "0")}`;
      const narrative = typeof entry?.narrative === "string" ? entry.narrative.trim() : "";
      const riskFlags = detectRiskFlags(narrative);
      if (!narrative) {
        return { id, narrative: "", riskFlags, error: "Empty complaint text." };
      }
      try {
        const prediction = classifier.classify(narrative);
        const sorted = [...prediction.decisionScores].sort((a, b) => b.score - a.score);
        const topMargin =
          sorted.length >= 2 ? sorted[0].score - sorted[1].score : sorted[0]?.score ?? 0;
        const predictedProduct = validClasses.has(prediction.predictedProduct)
          ? prediction.predictedProduct
          : undefined;
        return {
          id,
          narrative,
          predictedProduct,
          topMargin,
          riskFlags,
        };
      } catch (err: unknown) {
        return {
          id,
          narrative,
          riskFlags,
          error: err instanceof Error ? err.message : "Could not classify row.",
        };
      }
    });
    res.json({
      modelName: classifier.modelName,
      totalProcessed: results.length,
      elapsedMs: Math.max(1, Math.round(performance.now() - started)),
      results,
    });
  });

  app.post("/api/translate", async (req, res) => {
    try {
      const { text } = req.body as { text?: unknown };
      if (typeof text !== "string" || text.trim().length < 5) {
        res.status(400).json({ error: "Please enter complaint text to translate." });
        return;
      }
      const ai = getGeminiClient();
      const response = await callGeminiWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Translate the following banking customer complaint into clear, natural English for complaint classification. Preserve monetary amounts, dates, or masked digits (XXXX). Return ONLY the English translation without preamble or quotes.\n\nComplaint:\n"""\n${text.trim().slice(0, 2000)}\n"""`,
          config: {
            maxOutputTokens: 450,
          },
        })
      );
      const translatedText = (response.text ?? "").trim();
      if (!translatedText) {
        throw new Error("Translation returned an empty response.");
      }
      res.json({ translatedText, model: MODEL_NAME });
    } catch (err: unknown) {
      console.error("Gemini /api/translate error:", err);
      const failure = getGeminiApiFailure(err);
      res.status(failure.status).json({ error: failure.message });
    }
  });

  app.post("/api/analyze", async (req, res) => {
    try {
      const {
        narrative,
        language = "fr",
        tone = "empathetic",
        departmentOverride,
      } = req.body as {
        narrative?: string;
        language?: "fr" | "en";
        tone?: ResponseTone;
        departmentOverride?: ProductCategory;
      };

      if (!narrative || typeof narrative !== "string" || narrative.trim().length < 15) {
        res.status(400).json({
          error: "Please provide a consumer complaint narrative of at least 15 characters.",
        });
        return;
      }

      if (countWords(cleanComplaintText(narrative)) < 5) {
        res.status(422).json({
          error: "Complaint text must contain at least 5 cleaned words.",
        });
        return;
      }

      const prediction = classifier.classify(narrative);
      const validOverride =
        typeof departmentOverride === "string" &&
        (kaggleArtifact.model.classes as string[]).includes(departmentOverride)
          ? departmentOverride
          : undefined;
      const predictedDepartment = validOverride ?? prediction.predictedProduct;

      const ai = getGeminiClient();

      const toneDirective =
        tone === "formal"
          ? "Adopt a formal, regulatory-compliant banking tone emphasizing verification and policy clarity."
          : tone === "urgent"
            ? "Adopt an urgent escalation tone acknowledging immediate priority handling and senior review."
            : "Adopt a warm, empathetic, customer-first banking advisor tone.";

      const langDirective =
        language === "fr"
          ? "Write managerSummary, rootCause, urgencyJustification, and recommendedAction in clear, professional French. Write empathicResponse in fluent, professional English ready to send to a US banking customer."
          : "Write managerSummary, rootCause, urgencyJustification, recommendedAction, and empathicResponse in clear, professional English.";

      const systemInstruction = `You are a senior banking customer operations & regulatory compliance AI assistant (CFPB complaint triage).
A consumer complaint narrative has been assigned to the banking department: "${predictedDepartment}".
Analyze the raw consumer complaint narrative and produce structured prescriptive guidance for the banking operations team.
${langDirective}
${toneDirective}
Keep managerSummary to at most 2 concise sentences, rootCause to 1 precise sentence, urgencyJustification to 1 concise sentence, and recommendedAction to a short actionable escalation directive (max 10 words).
Return only one JSON object with exactly these string keys: managerSummary, rootCause, urgencyLevel (High, Medium, or Low), urgencyJustification, recommendedAction, empathicResponse. Do not include markdown fences or additional text.`;

      const response = await callGeminiWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Assigned Banking Department: ${predictedDepartment}\n\nComplaint narrative:\n"""\n${narrative.trim().slice(0, 2000)}\n"""`,
          config: {
            systemInstruction,
            maxOutputTokens: 400,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                managerSummary: { type: Type.STRING },
                rootCause: { type: Type.STRING },
                urgencyLevel: { type: Type.STRING },
                urgencyJustification: { type: Type.STRING },
                recommendedAction: { type: Type.STRING },
                empathicResponse: { type: Type.STRING },
              },
              required: [
                "managerSummary",
                "rootCause",
                "urgencyLevel",
                "urgencyJustification",
                "recommendedAction",
                "empathicResponse",
              ],
            },
          },
        })
      );

      res.json({
        model: MODEL_NAME,
        predictedDepartment,
        language,
        analysis: parseGeminiAnalysis(response.text ?? ""),
      });
    } catch (err: unknown) {
      console.error("Gemini /api/analyze error:", err);
      const failure = getGeminiApiFailure(err);
      res.status(failure.status).json({ error: failure.message });
    }
  });

  if (process.env.NODE_ENV === "production") {
    const distPath = path.resolve(__dirname, "dist");

    // Serve the interactive presentation at /presentation/
    const deckPath = path.resolve(__dirname, "../finsight_PRESENTATION_NEW/dist");
    if (existsSync(deckPath)) {
      app.use("/presentation", express.static(deckPath));
      app.get("/presentation", (_req, res) => {
        res.sendFile(path.join(deckPath, "index.html"));
      });
      app.get("/presentation/*", (_req, res) => {
        res.sendFile(path.join(deckPath, "index.html"));
      });
    }

    // Serve standalone HTML deck at /slides
    const htmlDeckPath = path.resolve(__dirname, "../presentation_finsight_nlp_genai.html");
    app.get("/slides", (_req, res) => {
      if (existsSync(htmlDeckPath)) return res.sendFile(htmlDeckPath);
      res.redirect("/");
    });

    // Root "/" serves the PROJECT app (FinSight Analytics dashboard)
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  } else {
    const hmrDisabled = process.env.DISABLE_HMR === "true";
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: !hmrDisabled,
        ws: { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, HOST, () => {
    const address = httpServer.address();
    if (!address || typeof address === "string") return;
    const url = "http://" + HOST + ":" + address.port;
    console.log("FinSight Analytics · " + url);
    if (process.env.FINSIGHT_OPEN === "1") {
      spawn("explorer.exe", [url], { detached: true, stdio: "ignore" }).unref();
    }
  });
}

startServer().catch((error: unknown) => {
  console.error("FinSight server failed to start:", error);
  process.exitCode = 1;
});
