"""
supabase_client.py
==================
Manages Supabase connection and provides a unified storage API.

DEMO MODE (default when .env keys are empty):
  Data is stored in JSON files under data/demo_store/.
  This lets the app run fully without any Supabase account.

PRODUCTION MODE (when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set):
  Uses the official supabase-py client with the service role key.
  All writes bypass RLS (server-side only).

>>> HOW TO ACTIVATE SUPABASE:
  1. Copy backend/.env.example  →  backend/.env
  2. Fill in SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
  3. Restart the backend server
"""

from __future__ import annotations

import json
import logging
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)

# ── Where demo storage lives ─────────────────────────────────
_DEMO_DIR = Path(__file__).parent.parent.parent / "data" / "demo_store"

# ── Cached Supabase client ────────────────────────────────────
_supabase_client = None
_demo_mode: Optional[bool] = None  # None = not yet determined


# ==============================================================================
# Public helpers
# ==============================================================================

def is_demo_mode() -> bool:
    """Return True when Supabase is not configured."""
    global _demo_mode
    if _demo_mode is None:
        url = os.getenv("SUPABASE_URL", "").strip()
        key = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
        _demo_mode = not (url and key)
        if _demo_mode:
            print("[SUPABASE] No credentials found → running in DEMO MODE (local JSON storage).")
            print("[SUPABASE] To activate Supabase: fill in backend/.env and restart.")
            _demo_dir_init()
        else:
            print("[SUPABASE] Credentials found → connecting to Supabase.")
    return _demo_mode


def get_client():
    """Return Supabase client (production) or None (demo)."""
    global _supabase_client
    if is_demo_mode():
        return None
    if _supabase_client is None:
        from supabase import create_client
        url = os.getenv("SUPABASE_URL")
        key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
        _supabase_client = create_client(url, key)
        print("[SUPABASE] Client created successfully.")
    return _supabase_client


# ==============================================================================
# Unified DB operations  (same interface whether demo or production)
# ==============================================================================

def insert_upload(user_id: str, filename: str) -> dict:
    upload = {
        "id":               str(uuid.uuid4()),
        "user_id":          user_id,
        "filename":         filename,
        "uploaded_at":      _now(),
        "status":           "pending",
        "transaction_count": 0,
        "anomaly_count":    0,
    }
    print(f"[SUPABASE] insert_upload → {upload['id']} ({filename})")
    if is_demo_mode():
        _demo_upsert("uploads", upload)
    else:
        get_client().table("uploads").insert(upload).execute()
    return upload


def update_upload(upload_id: str, **kwargs):
    print(f"[SUPABASE] update_upload {upload_id} → {kwargs}")
    if is_demo_mode():
        uploads = _demo_load("uploads")
        for u in uploads:
            if u["id"] == upload_id:
                u.update(kwargs)
        _demo_save("uploads", uploads)
    else:
        get_client().table("uploads").update(kwargs).eq("id", upload_id).execute()


def insert_transactions(upload_id: str, transactions: list[dict]) -> list[dict]:
    rows = []
    for t in transactions:
        row = {
            "id":          str(uuid.uuid4()),
            "upload_id":   upload_id,
            "date":        t.get("date"),
            "description": t.get("description", ""),
            "amount":      float(t.get("amount", 0)),
            "balance":     float(t["balance"]) if t.get("balance") is not None else None,
        }
        rows.append(row)

    print(f"[SUPABASE] insert_transactions → {len(rows)} rows for upload {upload_id}")
    if is_demo_mode():
        existing = _demo_load("transactions")
        existing.extend(rows)
        _demo_save("transactions", existing)
    else:
        get_client().table("transactions").insert(rows).execute()
    return rows


def get_transactions(upload_id: str) -> list[dict]:
    print(f"[SUPABASE] get_transactions for upload {upload_id}")
    if is_demo_mode():
        all_txns = _demo_load("transactions")
        return [t for t in all_txns if t["upload_id"] == upload_id]
    resp = (
        get_client().table("transactions")
        .select("*")
        .eq("upload_id", upload_id)
        .execute()
    )
    return resp.data or []


def insert_results(results: list[dict]):
    print(f"[SUPABASE] insert_results → {len(results)} rows")
    if is_demo_mode():
        existing = _demo_load("results")
        existing.extend(results)
        _demo_save("results", existing)
    else:
        get_client().table("results").insert(results).execute()


def get_results(upload_id: str) -> list[dict]:
    print(f"[SUPABASE] get_results for upload {upload_id}")
    if is_demo_mode():
        all_res = _demo_load("results")
        return [r for r in all_res if r["upload_id"] == upload_id]
    resp = (
        get_client().table("results")
        .select("*")
        .eq("upload_id", upload_id)
        .execute()
    )
    return resp.data or []


def get_dashboard_stats(user_id: str) -> dict:
    """Return aggregate statistics for the dashboard."""
    print(f"[SUPABASE] get_dashboard_stats for user {user_id}")
    if is_demo_mode():
        uploads = [u for u in _demo_load("uploads") if u.get("user_id") == user_id]
    else:
        resp = get_client().table("uploads").select("*").eq("user_id", user_id).execute()
        uploads = resp.data or []

    total_uploads = len(uploads)
    total_txns    = sum(u.get("transaction_count", 0) for u in uploads)
    total_anomalies = sum(u.get("anomaly_count", 0) for u in uploads)
    anomaly_pct   = round(total_anomalies / total_txns * 100, 1) if total_txns else 0

    recent = sorted(uploads, key=lambda u: u.get("uploaded_at", ""), reverse=True)[:5]

    return {
        "total_uploads":   total_uploads,
        "total_transactions": total_txns,
        "anomaly_count":   total_anomalies,
        "anomaly_pct":     anomaly_pct,
        "recent_uploads":  recent,
    }


def get_upload(upload_id: str) -> Optional[dict]:
    print(f"[SUPABASE] get_upload {upload_id}")
    if is_demo_mode():
        for u in _demo_load("uploads"):
            if u["id"] == upload_id:
                return u
        return None
    resp = get_client().table("uploads").select("*").eq("id", upload_id).single().execute()
    return resp.data


# ==============================================================================
# Demo storage helpers (JSON file per table)
# ==============================================================================

def _demo_dir_init():
    _DEMO_DIR.mkdir(parents=True, exist_ok=True)
    for table in ("uploads", "transactions", "results"):
        p = _DEMO_DIR / f"{table}.json"
        if not p.exists():
            p.write_text("[]", encoding="utf-8")


def _demo_load(table: str) -> list:
    path = _DEMO_DIR / f"{table}.json"
    if not path.exists():
        return []
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return []


def _demo_save(table: str, data: list):
    path = _DEMO_DIR / f"{table}.json"
    path.write_text(json.dumps(data, default=str, indent=2), encoding="utf-8")


def _demo_upsert(table: str, row: dict):
    rows = _demo_load(table)
    rows = [r for r in rows if r.get("id") != row["id"]]
    rows.append(row)
    _demo_save(table, rows)


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()
