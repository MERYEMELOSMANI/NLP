from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS, TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import MultinomialNB
from sklearn.svm import LinearSVC


PRODUCTS = [
    "Credit reporting or other personal consumer reports",
    "Debt collection",
    "Credit card",
    "Checking or savings account",
    "Mortgage",
]
PRODUCT_COLORS = {
    "Debt collection": "#0B4DA2",
    "Mortgage": "#0EA5E9",
    "Checking or savings account": "#10B981",
    "Credit reporting or other personal consumer reports": "#F59E0B",
    "Credit card": "#6366F1",
}
SHORT_LABELS = {
    "Debt collection": "Debt collection",
    "Mortgage": "Mortgage",
    "Checking or savings account": "Checking & savings",
    "Credit reporting or other personal consumer reports": "Credit reporting",
    "Credit card": "Credit card",
}
RAW_COLUMNS = [
    "Complaint ID",
    "Date received",
    "Product",
    "Issue",
    "Consumer complaint narrative",
    "Company",
    "State",
    "Company response to consumer",
    "Timely response?",
    "Consumer disputed?",
]
NARRATIVE_COLUMN = "Consumer complaint narrative"
SAMPLE_SIZE = 20_000


def json_default(value: Any) -> Any:
    if isinstance(value, np.generic):
        return value.item()
    raise TypeError(f"Object of type {type(value).__name__} is not JSON serializable.")


def clean_text(text: str) -> str:
    import re

    text = str(text).lower()
    text = re.sub(r"x{2,}", "", text)
    text = re.sub(r"[^a-z\s]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def nullable_string(value: Any) -> str | None:
    if pd.isna(value):
        return None
    return str(value)


def load_valid_rows(source: Path) -> tuple[pd.DataFrame, int, int]:
    chunks: list[pd.DataFrame] = []
    raw_valid_count = 0
    source_row_count = 0
    for chunk in pd.read_csv(
        source,
        usecols=RAW_COLUMNS,
        dtype=str,
        chunksize=250_000,
        low_memory=False,
    ):
        source_row_count += len(chunk)
        chunk = chunk.dropna(subset=[NARRATIVE_COLUMN])
        chunk = chunk[chunk["Product"].isin(PRODUCTS)]
        raw_valid_count += len(chunk)
        chunks.append(chunk)

    if not chunks:
        raise ValueError("The CSV contains no narratives for the selected CFPB products.")

    valid = pd.concat(chunks, ignore_index=True)
    valid = valid.drop_duplicates(subset=[NARRATIVE_COLUMN]).copy()
    valid["State"] = valid["State"].fillna("Unknown")
    valid["Date received"] = pd.to_datetime(valid["Date received"], errors="coerce")
    return valid, raw_valid_count, source_row_count


def sample_rows(valid: pd.DataFrame) -> pd.DataFrame:
    sampled_groups: list[pd.DataFrame] = []
    for _, group in valid.groupby("Product"):
        count = int(round(SAMPLE_SIZE * len(group) / len(valid)))
        sampled_groups.append(group.sample(n=count, random_state=42))
    sample = pd.concat(sampled_groups, ignore_index=True)
    if len(sample) != SAMPLE_SIZE:
        raise ValueError(
            f"Notebook-style stratification produced {len(sample)} rows, "
            f"not the requested {SAMPLE_SIZE}."
        )
    return sample


def build_summary(
    valid: pd.DataFrame,
    raw_valid_count: int,
    source_row_count: int,
    sample: pd.DataFrame,
    model_frame: pd.DataFrame,
    train_count: int,
    test_count: int,
    benchmark_rows: list[dict[str, Any]],
    best_model: Any,
    y_test: pd.Series,
    best_predictions: Any,
    labels: list[str],
) -> dict[str, Any]:
    word_stats = model_frame["word_count"].describe()
    categories = []
    for product in PRODUCTS:
        sampled = sample[sample["Product"] == product]
        words = sampled["word_count"]
        count = len(sampled)
        categories.append(
            {
                "product": product,
                "shortLabel": SHORT_LABELS[product],
                "sampleCount": count,
                "fullValidCount": int((valid["Product"] == product).sum()),
                "sharePercent": round(count / len(sample) * 100, 1),
                "medianWords": round(float(words.median()), 1),
                "q75Words": round(float(words.quantile(0.75)), 1),
                "color": PRODUCT_COLORS[product],
            }
        )

    annual_volume = []
    with_year = sample.dropna(subset=["Date received"]).copy()
    with_year["year"] = with_year["Date received"].dt.year
    for year, group in with_year.groupby("year"):
        annual_volume.append(
            {
                "year": str(int(year)),
                "totalSampled": int(len(group)),
                "timelyCount": int((group["Timely response?"] == "Yes").sum()),
                "untimelyCount": int((group["Timely response?"] == "No").sum()),
            }
        )

    response_counts = (
        sample["Company response to consumer"]
        .fillna("Not provided")
        .value_counts()
        .to_dict()
    )
    timely_count = int((sample["Timely response?"] == "Yes").sum())
    timely_known_count = int(sample["Timely response?"].isin(["Yes", "No"]).sum())
    report = classification_report(
        y_test,
        best_predictions,
        labels=labels,
        output_dict=True,
        zero_division=0,
    )
    matrix = confusion_matrix(y_test, best_predictions, labels=labels)

    sample_dates = sample["Date received"].dropna()
    all_dates = valid["Date received"].dropna()

    def date_range(values: pd.Series) -> dict[str, str] | None:
        if values.empty:
            return None
        return {
            "start": values.min().strftime("%Y-%m-%d"),
            "end": values.max().strftime("%Y-%m-%d"),
        }

    return {
        "datasetName": "CFPB Consumer Complaint Database (Kaggle complaints.csv)",
        "sourceRows": source_row_count,
        "validTop5RawCount": raw_valid_count,
        "validTop5Total": len(valid),
        "duplicateNarrativesRemoved": raw_valid_count - len(valid),
        "stratifiedSampleSize": len(sample),
        "cleanedSampleSize": len(model_frame),
        "droppedShortCount": len(sample) - len(model_frame),
        "trainCount": train_count,
        "testCount": test_count,
        "tfidfMaxFeatures": 15_000,
        "tfidfNgramRange": "(1, 2)",
        "wordCountStats": {
            "mean": round(float(word_stats["mean"]), 2),
            "std": round(float(word_stats["std"]), 2),
            "min": int(word_stats["min"]),
            "q25": int(word_stats["25%"]),
            "median": int(word_stats["50%"]),
            "q75": int(word_stats["75%"]),
            "max": int(word_stats["max"]),
        },
        "dateRange": date_range(all_dates),
        "sampleDateRange": date_range(sample_dates),
        "timelyResponseRate": round(timely_count / timely_known_count * 100, 1)
        if timely_known_count
        else None,
        "timelyResponseCount": timely_count,
        "timelyResponseKnownCount": timely_known_count,
        "companyCount": int(sample["Company"].nunique(dropna=True)),
        "responseCounts": {str(key): int(value) for key, value in response_counts.items()},
        "categoryDistribution": categories,
        "annualVolume": annual_volume,
        "modelName": best_model["name"],
        "modelBenchmarks": benchmark_rows,
        "classReport": [
            {
                "product": label,
                "shortLabel": SHORT_LABELS[label],
                "precision": float(report[label]["precision"]),
                "recall": float(report[label]["recall"]),
                "f1Score": float(report[label]["f1-score"]),
                "support": int(report[label]["support"]),
            }
            for label in labels
        ],
        "confusionMatrix": matrix.tolist(),
        "confusionLabels": labels,
    }


def build_artifact(source: Path) -> dict[str, Any]:
    valid, raw_valid_count, source_row_count = load_valid_rows(source)
    sample = sample_rows(valid)
    sample["clean_narrative"] = sample[NARRATIVE_COLUMN].map(clean_text)
    sample["word_count"] = sample["clean_narrative"].str.split().str.len()
    model_frame = sample[sample["word_count"] >= 5].copy()

    x_train, x_test, y_train, y_test = train_test_split(
        model_frame["clean_narrative"],
        model_frame["Product"],
        test_size=0.20,
        random_state=42,
        stratify=model_frame["Product"],
    )
    vectorizer = TfidfVectorizer(
        max_features=15_000,
        ngram_range=(1, 2),
        stop_words="english",
    )
    x_train_vectorized = vectorizer.fit_transform(x_train)
    x_test_vectorized = vectorizer.transform(x_test)

    models = [
        ("Multinomial Naive Bayes", MultinomialNB()),
        (
            "Logistic Regression (Balanced)",
            LogisticRegression(max_iter=1000, class_weight="balanced", random_state=42),
        ),
        ("Linear SVM (Balanced)", LinearSVC(class_weight="balanced", random_state=42)),
    ]
    trained: list[dict[str, Any]] = []
    for name, model in models:
        model.fit(x_train_vectorized, y_train)
        predictions = model.predict(x_test_vectorized)
        trained.append(
            {
                "name": name,
                "model": model,
                "predictions": predictions,
                "accuracy": float(accuracy_score(y_test, predictions)),
                "f1Weighted": float(f1_score(y_test, predictions, average="weighted")),
                "f1Macro": float(f1_score(y_test, predictions, average="macro")),
            }
        )

    trained.sort(key=lambda result: result["f1Macro"], reverse=True)
    best = trained[0]
    best_model = best["model"]
    labels = sorted(str(value) for value in model_frame["Product"].unique())

    if hasattr(best_model, "coef_"):
        weights = best_model.coef_.tolist()
        intercepts = best_model.intercept_.tolist()
        model_kind = "linear"
    else:
        weights = best_model.feature_log_prob_.tolist()
        intercepts = best_model.class_log_prior_.tolist()
        model_kind = "multinomial"

    model_artifact = {
        "name": best["name"],
        "kind": model_kind,
        "classes": [str(value) for value in best_model.classes_],
        "vocabulary": vectorizer.vocabulary_,
        "idf": vectorizer.idf_.tolist(),
        "stopWords": sorted(ENGLISH_STOP_WORDS),
        "weights": weights,
        "intercepts": intercepts,
        "tokenizer": "unicode-word-two-or-more",
        "ngramRange": [1, 2],
    }
    verification_cases = []
    for label in labels:
        index = y_test[y_test == label].index[0]
        row = sample.loc[index]
        vectorized = vectorizer.transform([row["clean_narrative"]])
        if model_kind == "linear":
            reference_scores = best_model.decision_function(vectorized)
        else:
            reference_scores = best_model._joint_log_likelihood(vectorized)
        verification_cases.append(
            {
                "narrative": str(row[NARRATIVE_COLUMN]),
                "predictedProduct": str(best_model.predict(vectorized)[0]),
                "scores": [
                    float(score)
                    for score in reference_scores.reshape(-1).tolist()
                ],
            }
        )
    summary = build_summary(
        valid=valid,
        raw_valid_count=raw_valid_count,
        source_row_count=source_row_count,
        sample=sample,
        model_frame=model_frame,
        train_count=len(x_train),
        test_count=len(x_test),
        benchmark_rows=[
            {
                "name": result["name"],
                "accuracy": result["accuracy"],
                "f1Weighted": result["f1Weighted"],
                "f1Macro": result["f1Macro"],
                "isBest": result is best,
            }
            for result in trained
        ],
        best_model=best,
        y_test=y_test,
        best_predictions=best["predictions"],
        labels=labels,
    )

    records: list[dict[str, Any]] = []
    fingerprint = hashlib.sha256()
    for row in sample.to_dict(orient="records"):
        narrative = str(row[NARRATIVE_COLUMN])
        complaint_id = nullable_string(row["Complaint ID"])
        key_source = f"{complaint_id or ''}\0{narrative}"
        record_key = hashlib.sha256(key_source.encode("utf-8")).hexdigest()[:20]
        fingerprint.update(key_source.encode("utf-8"))
        fingerprint.update(b"\0")
        fingerprint.update(narrative.encode("utf-8"))
        records.append(
            {
                "recordKey": record_key,
                "id": complaint_id,
                "dateReceived": row["Date received"].strftime("%Y-%m-%d")
                if pd.notna(row["Date received"])
                else None,
                "product": str(row["Product"]),
                "issue": nullable_string(row["Issue"]),
                "narrative": narrative,
                "cleanNarrative": str(row["clean_narrative"]),
                "wordCount": int(row["word_count"]),
                "company": nullable_string(row["Company"]),
                "state": nullable_string(row["State"]),
                "companyResponse": nullable_string(row["Company response to consumer"]),
                "timelyResponse": nullable_string(row["Timely response?"]),
                "consumerDisputed": nullable_string(row["Consumer disputed?"]),
            }
        )

    summary["sampleFingerprint"] = fingerprint.hexdigest()
    summary["sourceName"] = source.name

    return {
        "sourceFingerprint": summary["sampleFingerprint"],
        "summary": summary,
        "records": records,
        "model": model_artifact,
        "verificationCases": verification_cases,
    }


def main() -> None:
    project_root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(
        description="Build the local Kaggle sample and trained NLP artifact."
    )
    parser.add_argument(
        "--input",
        type=Path,
        default=project_root.parent / "complaints.csv",
        help="Path to the original Kaggle complaints.csv.",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=project_root / "data" / "kaggle-artifacts.json",
        help="Output artifact path used by the local app.",
    )
    args = parser.parse_args()
    source = args.input.resolve()
    output = args.output.resolve()
    if not source.is_file():
        raise FileNotFoundError(f"Kaggle source CSV not found: {source}")

    output.parent.mkdir(parents=True, exist_ok=True)
    artifact = build_artifact(source)
    temporary = output.with_name(output.name + ".tmp")
    try:
        with temporary.open("w", encoding="utf-8", newline="\n") as file:
            json.dump(
                artifact,
                file,
                ensure_ascii=False,
                separators=(",", ":"),
                allow_nan=False,
                default=json_default,
            )
            file.flush()
            os.fsync(file.fileno())
        os.replace(temporary, output)
    finally:
        if temporary.exists():
            temporary.unlink()

    summary = artifact["summary"]
    print(f"Built {len(artifact['records']):,} real Kaggle complaint records.")
    print(
        f"Unique top-five pool: {summary['validTop5Total']:,} "
        f"(removed {summary['duplicateNarrativesRemoved']:,} duplicate narratives)."
    )
    print(
        f"Trained model: {summary['modelName']} "
        f"({summary['testCount']:,} test rows, "
        f"{summary['modelBenchmarks'][0]['accuracy']:.2%} accuracy)."
    )
    print(f"Artifact: {output} ({output.stat().st_size / (1024 * 1024):.1f} MiB)")


if __name__ == "__main__":
    main()
