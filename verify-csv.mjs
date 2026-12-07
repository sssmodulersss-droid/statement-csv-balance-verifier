#!/usr/bin/env node
import fs from "node:fs";

/**
 * Integer-cent bank statement CSV balance verifier.
 * Checks Opening + Credits - Debits = Ending ($0.00 diff).
 */
export function parseAmountToCents(raw) {
  const cleaned = String(raw || "").trim().replace(/[$,\s]/g, "");
  if (!cleaned) return null;
  const neg = cleaned.startsWith("(") && cleaned.endsWith(")");
  const numStr = neg ? "-" + cleaned.slice(1, -1) : cleaned;
  if (!/^-?\d+(\.\d{1,2})?$/.test(numStr)) return null;
  const [whole, frac = ""] = numStr.split(".");
  const sign = whole.startsWith("-") ? -1 : 1;
  const absWhole = Math.abs(Number(whole));
  const absFrac = Number(frac.padEnd(2, "0"));
  return sign * (absWhole * 100 + absFrac);
}

export function verifyBalanceCents({ openingCents, endingCents, amountsCents }) {
  let creditsCents = 0;
  let debitsCents = 0;
  for (const amt of amountsCents) {
    if (amt >= 0) creditsCents += amt;
    else debitsCents += Math.abs(amt);
  }
  const computedEnding = openingCents + creditsCents - debitsCents;
  const diffCents = computedEnding - endingCents;
  return { ok: diffCents === 0, openingCents, creditsCents, debitsCents, endingCents, diffCents };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/"))) {
  const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")));
  if (!args.file || !args.opening || !args.ending) {
    console.error("Usage: node verify-csv.mjs --file=out.csv --opening=1000.00 --ending=1250.50");
    process.exit(1);
  }
  const lines = fs.readFileSync(args.file, "utf8").trim().split(/\r?\n/).slice(1);
  const amountsCents = lines.map((l) => parseAmountToCents(l.split(",").pop())).filter((v) => v !== null);
  const res = verifyBalanceCents({
    openingCents: parseAmountToCents(args.opening),
    endingCents: parseAmountToCents(args.ending),
    amountsCents
  });
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.ok ? 0 : 2);
}
