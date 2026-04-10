"""Standalone runner — sets sys.path then runs the parser test."""
import sys, os, io
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from backend.services.pdf_parser import parse_statement, is_password_protected

SAMPLE_LINES = [
    "Credit Card Statement - April 2024",
    "Date         Description                      Amount       Balance",
    "01/04/2024   AMAZON INDIA PURCHASE             -2,500.00    47,500.00",
    "03 Apr 2024  SWIGGY ORDER FOOD                  -450.75     47,049.25",
    "2024-04-05   SALARY CREDIT                    50,000.00 CR  97,049.25",
    "07/04/24     NETFLIX SUBSCRIPTION DR           -649.00      96,400.25",
    "10-Apr-2024  ATM WITHDRAWAL                    (5,000.00)   91,400.25",
    "20/04/2024   UPI REFUND                        1,200.00 CR  92,279.75",
    "25/04/2024   FUEL PETROL PUMP DELHI           *1,500.00     90,779.75",
]

# Build test PDF
buf = io.BytesIO()
c = canvas.Canvas(buf, pagesize=A4)
c.setFont("Courier", 10)
y = 780
for line in SAMPLE_LINES:
    c.drawString(40, y, line)
    y -= 14
c.save()
pdf_bytes = buf.getvalue()

print(f"PDF size: {len(pdf_bytes)} bytes")
print("Password protected:", is_password_protected(pdf_bytes))

txns = parse_statement(pdf_bytes)
print(f"\n=== {len(txns)} transactions found ===")
for t in txns:
    sign = "+" if t["amount"] > 0 else ""
    print(f"  {t['date']}  {t['description'][:38]:<38}  {sign}{t['amount']:>10.2f}  bal={t['balance']}")

# Assertions
assert len(txns) >= 5, f"Expected >=5 transactions, got {len(txns)}"
debits  = [t for t in txns if t["amount"] < 0]
credits = [t for t in txns if t["amount"] > 0]
assert len(debits)  >= 3, f"Expected >=3 debits, got {len(debits)}"
assert len(credits) >= 1, f"Expected >=1 credits, got {len(credits)}"
for t in txns:
    assert len(t["date"]) == 10 and t["date"][4] == "-", f"Bad date format: {t['date']}"
    if t["balance"] is not None:
        assert t["balance"] > 0, f"Balance should be positive: {t['balance']}"

print("\n✅  ALL ASSERTIONS PASSED")
