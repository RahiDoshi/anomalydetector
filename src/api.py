import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

# ---------------------------------------------------------------------------
# App initialisation
# ---------------------------------------------------------------------------
print("[STARTUP] Initialising FastAPI application...")
app = FastAPI(
    title="Credit Card Anomaly Detection API",
    description="POST /predict to classify a transaction as Normal or Anomaly.",
    version="1.0.0",
)

# ---------------------------------------------------------------------------
# Load model at startup (once, not per-request)
# ---------------------------------------------------------------------------
print("[STARTUP] Loading Isolation Forest model from models/isolation_forest.pkl ...")
try:
    MODEL = joblib.load("models/isolation_forest.pkl")
    print("[STARTUP] Model loaded successfully.")
except FileNotFoundError:
    print("[ERROR] Model file not found at models/isolation_forest.pkl")
    raise RuntimeError("Model file not found. Run train_model.py first.")

# ---------------------------------------------------------------------------
# Request / Response schemas
# ---------------------------------------------------------------------------
class TransactionInput(BaseModel):
    amount: float
    user_avg_amt: float
    amt_ratio: float
    balance_diff: float
    txn_count_user: int


class PredictionOutput(BaseModel):
    prediction: str  # "Anomaly" or "Normal"


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@app.get("/")
def health_check():
    print("[GET /] Health check called.")
    return {"status": "ok", "message": "Anomaly Detection API is running."}


@app.post("/predict", response_model=PredictionOutput)
def predict(transaction: TransactionInput):
    print("[POST /predict] Received prediction request.")
    print(f"  amount        = {transaction.amount}")
    print(f"  user_avg_amt  = {transaction.user_avg_amt}")
    print(f"  amt_ratio     = {transaction.amt_ratio}")
    print(f"  balance_diff  = {transaction.balance_diff}")
    print(f"  txn_count_user= {transaction.txn_count_user}")

    # Build feature dataframe (same column order used during training)
    print("[POST /predict] Building feature dataframe...")
    data = {
        "amount":         [transaction.amount],
        "user_avg_amt":   [transaction.user_avg_amt],
        "amt_ratio":      [transaction.amt_ratio],
        "balance_diff":   [transaction.balance_diff],
        "txn_count_user": [transaction.txn_count_user],
    }
    df = pd.DataFrame(data)

    # Convert to numeric matrix (mirrors predict.py preprocessing)
    print("[POST /predict] Converting to numeric matrix...")
    X = df.apply(pd.to_numeric, errors="coerce").fillna(0).values

    # Run model prediction
    print("[POST /predict] Running model.predict()...")
    try:
        result = MODEL.predict(X)[0]
    except Exception as e:
        print(f"[ERROR] Prediction failed: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

    # Map Isolation Forest output (-1 / 1) to human-readable label
    label = "Anomaly" if result == -1 else "Normal"
    print(f"[POST /predict] Raw result: {result} → Prediction: {label}")

    return PredictionOutput(prediction=label)
