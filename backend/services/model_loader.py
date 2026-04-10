"""
model_loader.py
===============
Singleton loader for the Isolation Forest model.
Loads once at startup; reused across all requests.

Feature order (must match training in src/train_model.py):
  [0] amount
  [1] user_avg_amt
  [2] amt_ratio
  [3] balance_diff
  [4] txn_count_user
"""

import os
import joblib
import logging
from typing import Any

logger = logging.getLogger(__name__)

_MODEL = None
FEATURE_COLS = ["amount", "user_avg_amt", "amt_ratio", "balance_diff", "txn_count_user"]


def get_model() -> Any:
    """Return cached Isolation Forest model, loading it on first call."""
    global _MODEL
    if _MODEL is not None:
        return _MODEL

    # Resolve path relative to this file → ../../models/isolation_forest.pkl
    base = os.path.dirname(__file__)
    model_path = os.path.abspath(os.path.join(base, "..", "..", "models", "isolation_forest.pkl"))

    print(f"[MODEL] Loading Isolation Forest from: {model_path}")
    if not os.path.exists(model_path):
        raise FileNotFoundError(
            f"Model not found at {model_path}. Run src/train_model.py first."
        )

    _MODEL = joblib.load(model_path)
    print(f"[MODEL] Model loaded successfully. Type: {type(_MODEL).__name__}")
    return _MODEL
