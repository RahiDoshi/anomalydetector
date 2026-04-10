"""
test_pdf_parser.py — synthetic test for pdf_parser.py
Creates an in-memory PDF with transactions in multiple formats and asserts results.
"""
import io, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

# We'll use reportlab to create a test PDF; fall back to fpdf2 if not available
try:
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen import canvas
    HAS_REPORTLAB = True
except ImportError:
    HAS_REPORTLAB = False

from backend.services.pdf_parser import parse_statement, is_password_protected

# ---------------------------------------------------------------------------
# Build a synthetic test PDF (plain text PDF, no images)
# ---------------------------------------------------------------------------
SAMPLE_LINES = [
    "Credit Card Statement - April 2024",
    "Account Number: XXXX-XXXX-XXXX-1234",
    "",
    "Date         Description                      Amount       Balance",
    "01/04/2024   AMAZON INDIA PURCHASE             -2,500.00    47,500.00",
    "03 Apr 2024  SWIGGY ORDER FOOD                  -450.75     47,049.25",
    "2024-04-05   SALARY CREDIT                    50,000.00 CR  97,049.25",
    "07/04/24     NETFLIX SUBSCRIPTION DR           -649.00      96,400.25",
    "10-Apr-2024  ATM WITHDRAWAL                    (5,000.00)   91,400.25",
    "15/04/2024   ZOMATO GOLD FOOD DEL               -320.50     91,079.75",
    "20/04/2024   UPI REFUND                        1,200.00 CR  92,279.75",
    "25/04/2024   FUEL PETROL PUMP DELHI           *1,500.00     90,779.75",
    "",
    "Total Debits: 10,420.25   Total Credits: 51,200.00",
]


def build_test_pdf() -> bytes:
    if not HAS_REPORTLAB:
        # Minimal hand-crafted PDF (just enough for pdfplumber to parse)
        lines_encoded = "\n".join(SAMPLE_LINES)
        # This is a stub — real test requires reportlab or fpdf2
        raise RuntimeError("reportlab not installed; run: pip install reportlab")

    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    c.setFont("Courier", 10)
    y = 780
    for line in SAMPLE_LINES:
        c.drawString(40, y, line)
        y -= 14
    c.save()
    return buf.getvalue()


# ---------------------------------------------------------------------------
# Run test
# ---------------------------------------------------------------------------
def test_parser():
    print("=" * 60)
    print("Building synthetic test PDF...")
    pdf_bytes = build_test_pdf()
    print(f"PDF size: {len(pdf_bytes)} bytes")

    print("\nChecking password protection...")
    assert not is_password_protected(pdf_bytes), "Should NOT be password protected"
    print("✓ Not password protected")

    print("\nParsing transactions...")
    txns = parse_statement(pdf_bytes)

    print(f"\n{'='*60}")
    print(f"RESULTS — {len(txns)} transactions found:")
    print(f"{'='*60}")
    for t in txns:
        sign = "+" if t["amount"] > 0 else ""
        print(
            f"  {t['date']}  |  {t['description'][:35]:<35}  |  "
            f"{sign}{t['amount']:>10.2f}  |  bal={t['balance']}"
        )

    # ---------- Assertions ----------
    assert len(txns) >= 6, f"Expected at least 6 transactions, got {len(txns)}"
    print("\n✓ Transaction count OK")

    # All dates must parse to YYYY-MM-DD
    for t in txns:
        assert len(t["date"]) == 10 and t["date"][4] == "-", f"Bad date: {t['date']}"
    print("✓ All dates normalised to ISO-8601")

    # Check sign detection
    debits  = [t for t in txns if t["amount"] < 0]
    credits = [t for t in txns if t["amount"] > 0]
    assert len(debits)  >= 4, f"Expected ≥4 debits, got {len(debits)}"
    assert len(credits) >= 1, f"Expected ≥1 credits, got {len(credits)}"
    print(f"✓ Sign detection OK  ({len(debits)} debits, {len(credits)} credits)")

    # Balances should be positive when present
    for t in txns:
        if t["balance"] is not None:
            assert t["balance"] > 0, f"Balance should be positive: {t['balance']}"
    print("✓ Balance values OK")

    print("\n✅ ALL TESTS PASSED")


if __name__ == "__main__":
    test_parser()
