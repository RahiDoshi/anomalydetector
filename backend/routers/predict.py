"""
predict.py — POST /api/predict/{upload_id}
==========================================
Fetches stored transactions, computes features,
runs Isolation Forest, stores & returns annotated results.
"""

from __future__ import annotations

import uuid
import numpy as np
from fastapi import APIRouter, HTTPException

from backend.services import supabase_client, feature_engine, model_loader

router = APIRouter(prefix="/api/predict", tags=["predict"])

# Risk thresholds (decision_function scores — lower = more anomalous)
HIGH_THRESHOLD   = -0.15
MEDIUM_THRESHOLD =  0.00


def _risk_level(score: float, is_anomaly: bool) -> str:
    if not is_anomaly:
        return "low"
    if score < HIGH_THRESHOLD:
        return "high"
    if score < MEDIUM_THRESHOLD:
        return "medium"
    return "low"


@router.post("/{upload_id}")
def run_prediction(upload_id: str):
    """
    Run anomaly detection on a previously uploaded statement.

    Steps:
    1. Load transactions from storage
    2. Compute behavioral features
    3. Predict with Isolation Forest
    4. Persist results
    5. Return annotated transaction list
    """
    print(f"[PREDICT] Starting prediction for upload {upload_id}")

    # ── 1. Fetch transactions ────────────────────────────────
    transactions = supabase_client.get_transactions(upload_id)
    if not transactions:
        raise HTTPException(status_code=404, detail=f"No transactions found for upload_id={upload_id}")
    print(f"[PREDICT] Loaded {len(transactions)} transactions.")

    # ── 2. Compute features ─────────────────────────────────
    print("[PREDICT] Computing features...")
    df, X = feature_engine.compute_features(transactions)

    # ── 3. Run model ─────────────────────────────────────────
    print("[PREDICT] Running Isolation Forest model...")
    model = model_loader.get_model()
    preds  = model.predict(X)                   # -1 = anomaly, 1 = normal
    scores = model.decision_function(X)         # lower = more anomalous
    print(f"[PREDICT] Anomalies detected: {(preds == -1).sum()} / {len(preds)}")

    # ── 4. Build + store results ─────────────────────────────
    print("[PREDICT] Storing results...")
    result_rows = []
    annotated   = []

    for i, txn in enumerate(transactions):
        is_anomaly = bool(preds[i] == -1)
        score      = round(float(scores[i]), 6)
        risk       = _risk_level(score, is_anomaly)

        result_rows.append({
            "id":             str(uuid.uuid4()),
            "transaction_id": txn["id"],
            "upload_id":      upload_id,
            "score":          score,
            "is_anomaly":     is_anomaly,
            "risk_level":     risk,
        })

        annotated.append({
            **txn,
            "score":      score,
            "is_anomaly": is_anomaly,
            "risk_level": risk,
        })

    supabase_client.insert_results(result_rows)

    anomaly_count = sum(1 for r in result_rows if r["is_anomaly"])
    supabase_client.update_upload(
        upload_id,
        status="done",
        anomaly_count=anomaly_count,
    )
    print(f"[PREDICT] Prediction complete. {anomaly_count} anomalies found.")

    return {
        "upload_id":      upload_id,
        "total":          len(annotated),
        "anomaly_count":  anomaly_count,
        "anomaly_pct":    round(anomaly_count / len(annotated) * 100, 1),
        "transactions":   annotated,
    }
