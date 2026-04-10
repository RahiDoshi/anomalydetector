"""
report.py — GET /api/report/{upload_id}
========================================
Generates and streams a PDF anomaly report using ReportLab.
"""

from __future__ import annotations

import io
from datetime import datetime

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from backend.services import supabase_client

try:
    from reportlab.lib import colors
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib.units import cm
    from reportlab.platypus import (
        Paragraph, Spacer, Table, TableStyle, SimpleDocTemplate, HRFlowable,
    )
    HAS_REPORTLAB = True
except ImportError:
    HAS_REPORTLAB = False

router = APIRouter(prefix="/api/report", tags=["report"])


@router.get("/{upload_id}")
def download_report(upload_id: str):
    """Generate a PDF anomaly report for the given upload."""
    if not HAS_REPORTLAB:
        raise HTTPException(status_code=501, detail="reportlab not installed. Run: pip install reportlab")

    print(f"[REPORT] Generating report for upload {upload_id}...")

    # ── Fetch data ───────────────────────────────────────────
    upload = supabase_client.get_upload(upload_id)
    if not upload:
        raise HTTPException(status_code=404, detail="Upload not found.")

    transactions = supabase_client.get_transactions(upload_id)
    results      = supabase_client.get_results(upload_id)

    # Merge results into transactions
    result_map = {r["transaction_id"]: r for r in results}
    merged = []
    for t in transactions:
        r = result_map.get(t["id"], {})
        merged.append({**t, **r})

    anomalies = [m for m in merged if m.get("is_anomaly")]
    print(f"[REPORT] {len(merged)} transactions, {len(anomalies)} anomalies")

    # ── Build PDF ────────────────────────────────────────────
    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=A4,
        leftMargin=2 * cm,
        rightMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
    )

    styles = getSampleStyleSheet()
    story  = []

    # Title
    title_style = ParagraphStyle("Title2", parent=styles["Title"], fontSize=18, spaceAfter=6)
    story.append(Paragraph("Credit Card Anomaly Detection Report", title_style))
    story.append(Paragraph(
        f"Generated: {datetime.now().strftime('%d %b %Y %H:%M')} &nbsp;|&nbsp; "
        f"File: <b>{upload.get('filename','N/A')}</b>",
        styles["Normal"],
    ))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.grey, spaceAfter=10))

    # Summary box
    normals = len(merged) - len(anomalies)
    pct     = round(len(anomalies) / len(merged) * 100, 1) if merged else 0
    summary_data = [
        ["Total Transactions", str(len(merged))],
        ["Normal",             str(normals)],
        ["Anomalies",          str(len(anomalies))],
        ["Anomaly %",          f"{pct}%"],
    ]
    summary_tbl = Table(summary_data, colWidths=[7 * cm, 5 * cm])
    summary_tbl.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8f9fa")),
        ("TEXTCOLOR",  (0, 0), (0, -1), colors.HexColor("#495057")),
        ("FONTNAME",   (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE",   (0, 0), (-1, -1), 10),
        ("ROWBACKGROUNDS", (0, 0), (-1, -1), [colors.white, colors.HexColor("#f8f9fa")]),
        ("GRID",       (0, 0), (-1, -1), 0.5, colors.lightgrey),
        ("PADDING",    (0, 0), (-1, -1), 8),
    ]))
    story.append(summary_tbl)
    story.append(Spacer(1, 0.5 * cm))

    # Anomaly transactions table
    if anomalies:
        story.append(Paragraph("<b>Flagged Anomalous Transactions</b>", styles["Heading2"]))
        headers = ["Date", "Description", "Amount", "Balance", "Score", "Risk"]
        rows    = [headers]
        for a in anomalies:
            rows.append([
                str(a.get("date", "")),
                str(a.get("description", ""))[:45],
                f"{a.get('amount', 0):,.2f}",
                f"{a.get('balance', ''):}" if a.get("balance") else "—",
                f"{a.get('score', 0):.4f}",
                str(a.get("risk_level", "")).upper(),
            ])

        col_widths = [2.5 * cm, 6 * cm, 2.5 * cm, 2.5 * cm, 2 * cm, 1.5 * cm]
        anom_tbl = Table(rows, colWidths=col_widths, repeatRows=1)
        anom_tbl.setStyle(TableStyle([
            ("BACKGROUND",  (0, 0), (-1, 0), colors.HexColor("#dc3545")),
            ("TEXTCOLOR",   (0, 0), (-1, 0), colors.white),
            ("FONTNAME",    (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE",    (0, 0), (-1, -1), 8),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#fff5f5"), colors.HexColor("#ffe8e8")]),
            ("GRID",        (0, 0), (-1, -1), 0.5, colors.lightgrey),
            ("PADDING",     (0, 0), (-1, -1), 5),
            ("ALIGN",       (2, 1), (4, -1), "RIGHT"),
        ]))
        story.append(anom_tbl)
        story.append(Spacer(1, 0.4 * cm))

    # All transactions table
    story.append(Paragraph("<b>All Transactions</b>", styles["Heading2"]))
    headers2 = ["Date", "Description", "Amount", "Balance", "Status"]
    rows2    = [headers2]
    for m in merged:
        status = "ANOMALY" if m.get("is_anomaly") else "Normal"
        rows2.append([
            str(m.get("date", "")),
            str(m.get("description", ""))[:45],
            f"{m.get('amount', 0):,.2f}",
            f"{m.get('balance', ''):}" if m.get("balance") else "—",
            status,
        ])

    col_widths2 = [2.5 * cm, 7.5 * cm, 2.5 * cm, 2.5 * cm, 2 * cm]
    all_tbl = Table(rows2, colWidths=col_widths2, repeatRows=1)

    row_styles = [
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#343a40")),
        ("TEXTCOLOR",  (0, 0), (-1, 0), colors.white),
        ("FONTNAME",   (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE",   (0, 0), (-1, -1), 8),
        ("GRID",       (0, 0), (-1, -1), 0.5, colors.lightgrey),
        ("PADDING",    (0, 0), (-1, -1), 5),
        ("ALIGN",      (2, 1), (3, -1), "RIGHT"),
    ]
    # Highlight anomaly rows red
    for idx, m in enumerate(merged, start=1):
        if m.get("is_anomaly"):
            row_styles.append(("BACKGROUND", (0, idx), (-1, idx), colors.HexColor("#fff5f5")))
            row_styles.append(("TEXTCOLOR", (4, idx), (4, idx), colors.HexColor("#dc3545")))
    all_tbl.setStyle(TableStyle(row_styles))
    story.append(all_tbl)

    doc.build(story)
    buf.seek(0)
    filename = f"anomaly_report_{upload_id[:8]}.pdf"
    print(f"[REPORT] Report generated: {filename}")

    return StreamingResponse(
        buf,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
