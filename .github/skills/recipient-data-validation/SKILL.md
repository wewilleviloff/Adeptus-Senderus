---
name: recipient-data-validation
description: Builds and tests the browser-local recipient import pipeline for CSV, TXT, TSV and clipboard input, including EVM address validation, duplicates and precise token amount parsing.
---

# Recipient Data Validation

## Supported formats
- CSV with header: address,amount; aliases address/recipient/wallet and amount.
- CSV without header: address,amount.
- TSV/spreadsheet paste: address then amount.
- TXT/address-only list: address per line plus an explicitly entered uniform amount.
- Files: CSV/TXT up to 2 MiB.

Do not add XLSX, JSON, ENS or locale-guessing in v1.

## Pipeline
1. Preserve source row numbers.
2. Normalize line endings and trim cell whitespace.
3. Parse CSV with an RFC 4180-compatible parser; parse tabs separately.
4. Recognize permitted headers; reject ambiguous/missing columns.
5. Validate EVM address syntax and mixed-case checksum.
6. Reject zero address and MultiSend contract address.
7. Warn on sender self-transfer.
8. Detect duplicates case-insensitively; require explicit Keep or Merge action.
9. Validate decimal strings: no sign, exponent notation, zero, or excess decimals.
10. Convert with viem parseUnits and token decimals.
11. Sum using bigint only.
12. Preserve source-to-output row mapping for merge and receipt export.
13. Return row-level errors and warnings; do not silently discard malformed rows.

## Acceptance tests
Cover CRLF/LF, blank lines, quoted CSV cells, header aliases, missing cells, extra columns, invalid checksum, zero address, duplicate rows, fractional precision, 6/18 decimals, huge integers and exact bigint totals.

## Privacy
Parsing happens locally in the browser. Do not send raw input, files, addresses or amounts to analytics or server logs.
