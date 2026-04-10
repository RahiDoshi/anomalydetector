"""
feature_engine.py
=================
Computes the 5 behavioural features required by the Isolation Forest model.

Feature order matches training in src/train_model.py:
  amount, user_avg_amt, amt_ratio, balance_diff, txn_count_user

All computation is stateless — pass a list of parsed transactions,
get back a numpy matrix ready for model.predict().
"""

from __future__ import annotations

import logging
import numpy as np
import pandas as pd
from typing import Optional

logger = logging.getLogger(__name__)

FEATURE_COLS = ["amount", "user_avg_amt", "amt_ratio", "balance_diff", "txn_count_user"]


def compute_features(transactions: list[dict]) -> tuple[pd.DataFrame, np.ndarray]:
    """
    Compute model input features from a list of parsed transactions.

    Parameters
    ----------
    transactions : list[dict]
        Each dict: {date, description, amount, balance (optional)}

    Returns
    -------
    (df_with_features, X_matrix)
        df_with_features – DataFrame with original cols + 5 feature cols
        X_matrix         – numpy float matrix, shape (n, 5), ready for model
    """
    print(f"[FEATURE_ENGINE] Computing features for {len(transactions)} transactions...")

    df = pd.DataFrame(transactions)

    # ── Ensure numeric types ─────────────────────────────────
    df["amount"] = pd.to_numeric(df["amount"], errors="coerce").fillna(0.0)

    if "balance" in df.columns:
        df["balance"] = pd.to_numeric(df["balance"], errors="coerce")
    else:
        df["balance"] = None

    # ── Feature 1 & 2: user_avg_amt ─────────────────────────
    # Proxy: avg absolute amount across all transactions in this upload
    user_avg_amt = df["amount"].abs().mean()
    if user_avg_amt == 0:
        user_avg_amt = 1.0  # fallback to avoid division by zero
    df["user_avg_amt"] = user_avg_amt
    print(f"[FEATURE_ENGINE] user_avg_amt = {user_avg_amt:.2f}")

    # ── Feature 3: amt_ratio ─────────────────────────────────
    # How many times larger than average is this transaction?
    df["amt_ratio"] = (df["amount"].abs() / df["user_avg_amt"]).round(6)

    # ── Feature 4: balance_diff ──────────────────────────────
    # Consecutive balance change. Falls back to |amount| if no balance column.
    if df["balance"].notna().any():
        df["balance"] = df["balance"].ffill().bfill().fillna(0.0)
        df["balance_diff"] = df["balance"].diff().abs().fillna(df["amount"].abs())
    else:
        df["balance_diff"] = df["amount"].abs()
    print(f"[FEATURE_ENGINE] balance_diff computed.")

    # ── Feature 5: txn_count_user ────────────────────────────
    df["txn_count_user"] = len(df)

    # ── Build feature matrix ─────────────────────────────────
    X = df[FEATURE_COLS].apply(pd.to_numeric, errors="coerce").fillna(0.0).values
    print(f"[FEATURE_ENGINE] Feature matrix shape: {X.shape}")

    return df, X
