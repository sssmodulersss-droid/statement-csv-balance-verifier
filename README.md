# statement-csv-balance-verifier

Zero-dependency integer-cent balance verifier for QuickBooks and Xero bank statement CSV exports.

Built alongside **[Statement CSV Pass](https://statement-csv-pass.vercel.app)** — an offline, 0-byte-upload browser tool that converts digital Chase, Bank of America, Wells Fargo, and Mercury PDF statements into QuickBooks and Xero CSVs.

## Why Integer-Cent Verification?

Floating-point math (`0.1 + 0.2`) and silent OCR errors cause subtle `$0.01` discrepancies that only show up during reconciliation. Every transaction row should satisfy:

```text
Opening Cents + Total Credits Cents - Total Debits Cents === Ending Cents ($0.00 Diff)
```

## Quick Usage (Node.js 18+)

```bash
node verify-csv.mjs --file statement.csv --opening 12450.00 --ending 14210.55
```

## Web Converter (100% Browser-Local, Works Offline)

- **0 Bytes Uploaded:** PDF parsing runs inside a local `pdf.js` Web Worker (verifiable with Wi-Fi turned off).
- **Scanned PDF Guard:** Blocks image-only PDFs instead of guessing numbers with OCR.
- **CSV Formats:** QuickBooks 3-column (`Date,Description,Amount`) and Xero (`*Date,*Amount,Payee,Description,Reference`), with formula-injection protection.

Try the offline browser converter: **[https://statement-csv-pass.vercel.app](https://statement-csv-pass.vercel.app)**

Maintained by **SSSMODULER** · MIT License
