"""
dashboard.py — GET /api/dashboard
===================================
Returns aggregate stats + recent upload history for a user.
"""

from fastapi import APIRouter, Query
from backend.services import supabase_client

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("")
def get_dashboard(user_id: str = Query(default="demo-user")):
    """
    Return dashboard statistics for a given user.

    Response:
      total_uploads         – number of PDFs uploaded
      total_transactions    – sum of all parsed transactions
      anomaly_count         – total anomalies detected
      anomaly_pct           – percentage of anomalous transactions
      recent_uploads        – last 5 uploads with status + counts
    """
    print(f"[DASHBOARD] Fetching stats for user: {user_id}")
    stats = supabase_client.get_dashboard_stats(user_id)
    print(f"[DASHBOARD] Stats: uploads={stats['total_uploads']}, anomalies={stats['anomaly_count']}")
    return stats
