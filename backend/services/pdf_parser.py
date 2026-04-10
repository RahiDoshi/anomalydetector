"""
pdf_parser.py
=============
Generic, bank-agnostic credit card / bank statement PDF parser.

Capabilities
------------
* Accepts any PDF (no bank-specific templates).
* Unlocks password-protected PDFs via pypdf.
* Extracts raw text with pdfplumber (preserves layout better than pdfminer).
* Identifies transaction lines using a heuristic: a line must contain
  BOTH a recognisable date AND a numeric amount.
* Normalises into a consistent schema:
      date        – ISO-8601 string  (YYYY-MM-DD)
      description – cleaned text     (str)
      amount      – signed float     (negative = debit, positive = credit)
      balance     – float | None
* Date formats supported:
      DD/MM/YYYY   DD-MM-YYYY   DD/MM/YY   DD-MM-YY
      YYYY-MM-DD   YYYY/MM/DD
      DD Mon YYYY  DD Mon YY   (Mon = Jan…Dec, case-insensitive)
* Debit / credit detection (in priority order):
      1. Explicit CR / DR suffix / prefix
      2. Leading minus sign or trailing minus sign
      3. Parenthesised amount  (1,234.56)  → debit
      4. * prefix (some Indian bank formats)
      5. Standalone CR column (separate numeric token after amount column)
"""

from __future__ import annotations

import io
import logging
import re
from datetime import datetime
from typing import Optional

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Optional dependency guards
# ---------------------------------------------------------------------------
try:
    import pdfplumber
except ImportError:  # pragma: no cover
    raise ImportError("pdfplumber is required: pip install pdfplumber")

try:
    from pypdf import PdfReader
    from pypdf.errors import FileNotDecryptedError
except ImportError:  # pragma: no cover
    raise ImportError("pypdf is required: pip install pypdf")


# ===========================================================================
# PUBLIC API
# ===========================================================================

def parse_statement(
    file_bytes: bytes,
    password: Optional[str] = None,
) -> list[dict]:
    """
    Parse a credit card statement PDF and return a list of transactions.

    Parameters
    ----------
    file_bytes : bytes
        Raw bytes of the PDF file.
    password : str | None
        Plain-text password if the PDF is encrypted; ``None`` otherwise.

    Returns
    -------
    list[dict]
        Each dict has keys:
            date (str)         – YYYY-MM-DD
            description (str)
            amount (float)     – negative = debit
            balance (float|None)
    """
    print("[PDF_PARSER] Starting PDF parse...")

    # 1. Handle password protection
    file_bytes = _maybe_decrypt(file_bytes, password)

    # 2. Extract raw text from all pages
    raw_lines = _extract_lines(file_bytes)
    print(f"[PDF_PARSER] Extracted {len(raw_lines)} raw lines from PDF.")

    # 3. Identify transaction lines
    transactions = _parse_transactions(raw_lines)
    print(f"[PDF_PARSER] Identified {len(transactions)} transactions.")

    return transactions


def is_password_protected(file_bytes: bytes) -> bool:
    """Return True if the PDF requires a password to open."""
    reader = PdfReader(io.BytesIO(file_bytes))
    return reader.is_encrypted


# ===========================================================================
# STEP 1 – DECRYPT
# ===========================================================================

def _maybe_decrypt(file_bytes: bytes, password: Optional[str]) -> bytes:
    """Decrypt the PDF bytes if a password is supplied (or needed)."""
    reader = PdfReader(io.BytesIO(file_bytes))

    if not reader.is_encrypted:
        print("[PDF_PARSER] PDF is not encrypted.")
        return file_bytes

    print("[PDF_PARSER] PDF is encrypted. Attempting to decrypt...")
    if password is None:
        raise ValueError("PDF is password-protected but no password was supplied.")

    result = reader.decrypt(password)
    if result.value == 0:
        raise ValueError("Wrong PDF password provided.")

    # Re-serialise the decrypted PDF to bytes so pdfplumber can read it
    from pypdf import PdfWriter
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)

    buf = io.BytesIO()
    writer.write(buf)
    print("[PDF_PARSER] PDF decrypted successfully.")
    return buf.getvalue()


# ===========================================================================
# STEP 2 – TEXT EXTRACTION
# ===========================================================================

def _extract_lines(file_bytes: bytes) -> list[str]:
    """
    Extract and clean text lines from every page using pdfplumber.
    pdfplumber preserves horizontal layout better than raw pdfminer text,
    which helps keep date / amount on the same line.
    """
    lines: list[str] = []
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page_num, page in enumerate(pdf.pages, start=1):
            text = page.extract_text(x_tolerance=2, y_tolerance=3)
            if not text:
                print(f"[PDF_PARSER]   Page {page_num}: no text extracted (may be image-based).")
                continue
            for line in text.splitlines():
                stripped = line.strip()
                if stripped:
                    lines.append(stripped)
            print(f"[PDF_PARSER]   Page {page_num}: {len(lines)} cumulative lines.")
    return lines


# ===========================================================================
# STEP 3 – TRANSACTION DETECTION & PARSING
# ===========================================================================

# --- Date patterns -----------------------------------------------------------

# Named-month formats:  01 Jan 2024 | 1 Jan 24 | 01-Jan-2024
_NAMED_MONTH = (
    r"(?P<day>\d{1,2})"
    r"[\s\-/]"
    r"(?P<mon>Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)"
    r"[\s\-/]"
    r"(?P<year>\d{2,4})"
)

# Numeric formats: DD/MM/YYYY | DD-MM-YYYY | DD/MM/YY | YYYY-MM-DD | YYYY/MM/DD
_NUMERIC_DMY  = r"(?P<day>\d{1,2})[/\-](?P<month>\d{1,2})[/\-](?P<year>\d{2,4})"
_NUMERIC_YMD  = r"(?P<year>\d{4})[/\-](?P<month>\d{1,2})[/\-](?P<day>\d{1,2})"

_DATE_PATTERNS = [
    (re.compile(_NAMED_MONTH, re.IGNORECASE), "named"),
    (re.compile(_NUMERIC_YMD),                "ymd"),
    (re.compile(_NUMERIC_DMY),                "dmy"),
]

# Month name → number
_MON_MAP = {
    "jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5,  "jun": 6,
    "jul": 7, "aug": 8, "sep": 9, "oct": 10,"nov": 11, "dec": 12,
}

# --- Amount pattern ----------------------------------------------------------
# Matches:  1,23,456.78 | 1234.56 | (1,234.56) | -1,234.56 | 1,234.56-
# Captures optional leading/trailing sign and optional parentheses.
_AMT_RE = re.compile(
    r"(?P<lparen>\()?"          # optional opening paren
    r"(?P<lstar>\*)?"           # optional * prefix
    r"(?P<lminus>-|DR)?"        # optional leading minus / DR
    r"(?P<amount>[\d,]+\.\d{1,2})"  # mandatory numeric part with decimal
    r"(?P<rminus>-|CR|DR)?"     # optional trailing sign / CR / DR
    r"(?P<rparen>\))?"          # optional closing paren
    , re.IGNORECASE,
)

# Loose CR/DR anywhere on same line (used when amount regex didn't capture marker)
_CRDR_RE = re.compile(r"\b(CR|DR)\b", re.IGNORECASE)


def _parse_date(line: str) -> tuple[Optional[str], int, int]:
    """
    Find the first date occurrence in *line*.

    Returns (iso_date_str, match_start, match_end) or (None, -1, -1).
    """
    for pattern, fmt in _DATE_PATTERNS:
        m = pattern.search(line)
        if not m:
            continue
        try:
            if fmt == "named":
                day   = int(m.group("day"))
                month = _MON_MAP[m.group("mon").lower()]
                year  = int(m.group("year"))
            elif fmt == "ymd":
                year  = int(m.group("year"))
                month = int(m.group("month"))
                day   = int(m.group("day"))
            else:  # dmy
                day   = int(m.group("day"))
                month = int(m.group("month"))
                year  = int(m.group("year"))

            # Two-digit year → assume 2000s
            if year < 100:
                year += 2000

            # Basic sanity
            if not (1 <= month <= 12 and 1 <= day <= 31):
                continue

            dt = datetime(year, month, day)
            return dt.strftime("%Y-%m-%d"), m.start(), m.end()

        except (ValueError, KeyError):
            continue

    return None, -1, -1


def _parse_amount(token: str) -> tuple[Optional[float], bool]:
    """
    Parse a string token into (signed_float, is_credit).

    Returns (None, False) if no valid amount found.
    """
    m = _AMT_RE.search(token)
    if not m:
        return None, False

    raw = m.group("amount").replace(",", "")
    try:
        value = float(raw)
    except ValueError:
        return None, False

    # Determine sign
    lminus = (m.group("lminus") or "").upper()
    rminus = (m.group("rminus") or "").upper()
    lparen = m.group("lparen")
    lstar  = m.group("lstar")

    is_credit = rminus == "CR"
    is_debit  = (
        lminus in ("-", "DR")
        or rminus in ("-", "DR")
        or lparen == "("
        or lstar  == "*"
    )

    if is_debit and not is_credit:
        value = -abs(value)
    else:
        value = abs(value)

    return value, is_credit


def _parse_transactions(lines: list[str]) -> list[dict]:
    """
    Walk through all lines and detect transaction rows.

    Heuristic: a line is a transaction candidate if it contains:
      - a recognisable date, AND
      - at least one amount-like token (digits with decimal point)

    Multi-line descriptions: if a line immediately after a transaction line
    has NO date and NO amount, it is treated as a description continuation.
    """
    transactions: list[dict] = []
    i = 0

    while i < len(lines):
        line = lines[i]

        # --- Try to find a date on this line ---
        iso_date, date_start, date_end = _parse_date(line)
        if iso_date is None:
            i += 1
            continue

        # Remainder of line after the date
        remainder = line[date_end:].strip()

        # --- Find all amount-like tokens in the remainder ---
        amt_matches = list(_AMT_RE.finditer(remainder))
        if not amt_matches:
            # No numeric amount → not a transaction line
            i += 1
            continue

        print(f"[PDF_PARSER]   Candidate line [{i}]: {line[:80]}")

        # --- Determine description and amounts ---
        # Strategy: first amount → transaction amount, last amount → running balance
        #           if only one amount, balance = None
        amounts_parsed: list[tuple[float, bool]] = []
        for am in amt_matches:
            val, is_cr = _parse_amount(am.group())
            if val is not None:
                amounts_parsed.append((val, is_cr))

        if not amounts_parsed:
            i += 1
            continue

        # Check for explicit CR/DR flag anywhere on the full line
        crdr_match = _CRDR_RE.search(line)
        line_cr = crdr_match and crdr_match.group().upper() == "CR" if crdr_match else False
        line_dr = crdr_match and crdr_match.group().upper() == "DR" if crdr_match else False

        # Use the FIRST amount as the transaction amount
        txn_amount, is_credit_flag = amounts_parsed[0]

        # Override sign if explicit CR/DR found on line and amount regex didn't catch it
        if line_cr and txn_amount < 0:
            txn_amount = abs(txn_amount)   # CR → positive
        elif line_dr and txn_amount > 0:
            txn_amount = -abs(txn_amount)  # DR → negative

        # Running balance = last amount if more than one distinct amount found
        balance: Optional[float] = None
        if len(amounts_parsed) >= 2:
            balance = abs(amounts_parsed[-1][0])

        # --- Extract description ---
        # Remove all recognised date and amount substrings, clean leftovers
        desc_raw = line
        # Strip date
        desc_raw = desc_raw[:date_start] + desc_raw[date_end:]
        # Strip amount tokens
        desc_raw = _AMT_RE.sub("", desc_raw)
        # Strip CR / DR markers
        desc_raw = _CRDR_RE.sub("", desc_raw)
        # Strip common noise characters
        desc_raw = re.sub(r"[|/\\\-_]{2,}", " ", desc_raw)
        desc_raw = re.sub(r"\s+", " ", desc_raw).strip()

        # --- Absorb continuation lines (no date, no amount) ---
        j = i + 1
        while j < len(lines):
            next_line = lines[j]
            next_date, _, _ = _parse_date(next_line)
            next_amts = list(_AMT_RE.finditer(next_line))
            if next_date is None and not next_amts:
                # Pure description continuation
                continuation = next_line.strip()
                if continuation and len(continuation) > 3:
                    desc_raw = (desc_raw + " " + continuation).strip()
                j += 1
            else:
                break

        # Final description clean-up
        description = re.sub(r"\s{2,}", " ", desc_raw).strip(" .-|")

        if not description:
            description = "N/A"

        txn: dict = {
            "date":        iso_date,
            "description": description,
            "amount":      round(txn_amount, 2),
            "balance":     round(balance, 2) if balance is not None else None,
        }
        print(
            f"[PDF_PARSER]     => {txn['date']} | {txn['description'][:40]!r} "
            f"| amount={txn['amount']} | balance={txn['balance']}"
        )
        transactions.append(txn)
        i = j  # skip continuation lines

    return transactions


# ===========================================================================
# STANDALONE TEST UTILITY
# ===========================================================================

def main():
    """Quick smoke-test: pass a PDF path as CLI argument."""
    import sys, json

    if len(sys.argv) < 2:
        print("Usage: python pdf_parser.py <path-to-pdf> [password]")
        sys.exit(1)

    pdf_path = sys.argv[1]
    pwd = sys.argv[2] if len(sys.argv) > 2 else None

    logging.basicConfig(level=logging.INFO)

    with open(pdf_path, "rb") as f:
        data = f.read()

    protected = is_password_protected(data)
    print(f"Password protected: {protected}")

    txns = parse_statement(data, password=pwd)
    print(f"\nTotal transactions found: {len(txns)}\n")
    print(json.dumps(txns, indent=2))


if __name__ == "__main__":
    main()
