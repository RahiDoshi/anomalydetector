"""
upload.py — POST /api/upload
=============================
Accepts a multipart PDF upload, detects password protection,
parses transactions, stores everything, returns upload_id.
"""

from __future__ import annotations

import os
import uuid
from typing import Optional

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import JSONResponse

from backend.services import pdf_parser, supabase_client

router = APIRouter(prefix="/api/upload", tags=["upload"])


@router.post("")
async def upload_pdf(
    file: UploadFile = File(...),
    password: Optional[str] = Form(None),
    user_id: Optional[str] = Form(None),
):
    """
    Upload a credit card statement PDF.

    Steps:
    1. Read file bytes
    2. Detect password protection
    3. Parse transactions
    4. Store upload + transactions
    5. Return upload_id + transaction preview
    """
    user_id = user_id or "demo-user"
    print(f"[UPLOAD] Received file: {file.filename} (user: {user_id})")

    # ── 1. Read bytes ────────────────────────────────────────
    print("[UPLOAD] Reading file bytes...")
    file_bytes = await file.read()
    if len(file_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    print(f"[UPLOAD] File size: {len(file_bytes):,} bytes")

    # ── 2. Password check ────────────────────────────────────
    print("[UPLOAD] Checking password protection...")
    is_protected = pdf_parser.is_password_protected(file_bytes)
    print(f"[UPLOAD] Password protected: {is_protected}")

    if is_protected and not password:
        return JSONResponse(
            status_code=422,
            content={"needs_password": True, "message": "PDF is password-protected. Please provide the password."},
        )

    # ── 3. Parse PDF ─────────────────────────────────────────
    print("[UPLOAD] Parsing PDF transactions...")
    try:
        transactions = pdf_parser.parse_statement(file_bytes, password=password)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print(f"[UPLOAD] Parse error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to parse PDF: {str(e)}")

    if not transactions:
        raise HTTPException(
            status_code=422,
            detail="No transactions found in this PDF. Make sure it is a text-based statement (not a scanned image).",
        )

    print(f"[UPLOAD] Parsed {len(transactions)} transactions.")

    # ── 4. Store in DB ───────────────────────────────────────
    print("[UPLOAD] Storing upload record...")
    upload = supabase_client.insert_upload(user_id, file.filename)
    upload_id = upload["id"]

    print("[UPLOAD] Storing transactions...")
    stored_txns = supabase_client.insert_transactions(upload_id, transactions)

    supabase_client.update_upload(upload_id, status="parsed", transaction_count=len(stored_txns))
    print(f"[UPLOAD] Upload {upload_id} status → parsed")

    # ── 5. Return response ───────────────────────────────────
    return {
        "upload_id":         upload_id,
        "filename":          file.filename,
        "transaction_count": len(stored_txns),
        "is_demo_mode":      supabase_client.is_demo_mode(),
        "transactions":      stored_txns[:5],  # preview only
    }
