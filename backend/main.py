"""
main.py — FastAPI Application Entry Point
==========================================
Runs on port 8001 (port 8000 is used by the legacy src/api.py).

To start:
  cd c:\\projects\\creditcard
  .\\venv311\\Scripts\\uvicorn.exe backend.main:app --host 0.0.0.0 --port 8001 --reload

>>> SUPABASE SETUP:
  1. Copy backend/.env.example  →  backend/.env
  2. Fill in SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
  3. Restart the server — it will connect automatically.
  If left empty, the app runs in DEMO MODE (local JSON files).
"""

import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# ── Load environment variables ────────────────────────────────
_env_path = Path(__file__).parent / ".env"
if _env_path.exists():
    load_dotenv(_env_path)
    print(f"[MAIN] Loaded .env from {_env_path}")
else:
    print(f"[MAIN] No .env found at {_env_path}. Using defaults / demo mode.")
    print(f"[MAIN] To configure: copy backend/.env.example → backend/.env and fill in values.")

# ── App ───────────────────────────────────────────────────────
print("[MAIN] Initialising FastAPI application (Credit Card Anomaly Detector v2)...")
app = FastAPI(
    title="Credit Card Anomaly Detection API",
    description=(
        "Full-stack anomaly detection: upload PDF statements, "
        "extract transactions, run Isolation Forest, visualise results."
    ),
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ──────────────────────────────────────────────────────
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        frontend_url, 
        "http://localhost:5173", 
        "http://localhost:5174", 
        "http://localhost:5175",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://localhost:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
print(f"[MAIN] CORS configured for: {frontend_url} and fallbacks")

# ── Warm up model at startup ──────────────────────────────────
from backend.services.model_loader import get_model
from backend.services.supabase_client import is_demo_mode

@app.on_event("startup")
def startup():
    print("[MAIN] Startup: warming up model...")
    get_model()
    is_demo_mode()  # prints storage mode
    print("[MAIN] Startup complete. API ready.")

# ── Routers ───────────────────────────────────────────────────
from backend.routers import upload, predict, dashboard, report

app.include_router(upload.router)
app.include_router(predict.router)
app.include_router(dashboard.router)
app.include_router(report.router)
print("[MAIN] Routers registered: /api/upload, /api/predict, /api/dashboard, /api/report")

# ── Health check ──────────────────────────────────────────────
@app.get("/")
def health():
    return {
        "status":    "ok",
        "version":   "2.0.0",
        "demo_mode": is_demo_mode(),
        "docs":      "/docs",
    }
