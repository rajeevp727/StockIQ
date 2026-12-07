import { createHash } from "node:crypto";

const SUPPORTED_EXCHANGES = new Set(["NSE", "BSE"]);
const SUPPORTED_STATUSES = new Set(["ACTIVE", "INACTIVE", "UNKNOWN"]);
const ISIN_PATTERN = /^[A-Z]{2}[A-Z0-9]{10}$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export class InstrumentValidationError extends Error {
  constructor(code, message, field) { super(message); this.name = "InstrumentValidationError"; this.code = code; this.field = field; }
}
function optionalText(value) {
  if (value === undefined || value === null || value === "") return null;
  return String(value).trim() || null;
}
function normalizeDate(value, field) {
  const date = optionalText(value);
  if (!date) return null;
  const parsed = new Date(date + "T00:00:00Z");
  if (!ISO_DATE_PATTERN.test(date) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new InstrumentValidationError("INVALID_DATE", field + " must be a valid YYYY-MM-DD date.", field);
  }
  return date;
}
function stableId(identity) { return "ins_" + createHash("sha256").update(identity).digest("hex").slice(0, 32); }

/** Normalize one exchange listing without provider calls or persistence. */
export function normalizeInstrument(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new InstrumentValidationError("INVALID_RECORD", "Instrument must be an object.", "record");
  const exchange = optionalText(input.exchange)?.toUpperCase();
  if (!SUPPORTED_EXCHANGES.has(exchange)) throw new InstrumentValidationError("UNSUPPORTED_EXCHANGE", "Exchange must be NSE or BSE.", "exchange");
  const symbol = optionalText(input.symbol)?.toUpperCase();
  if (!symbol || /\s/.test(symbol)) throw new InstrumentValidationError("INVALID_SYMBOL", "A symbol is required and cannot contain whitespace.", "symbol");
  const series = optionalText(input.series)?.toUpperCase();
  const isin = optionalText(input.isin)?.toUpperCase();
  if (isin && !ISIN_PATTERN.test(isin)) throw new InstrumentValidationError("INVALID_ISIN", "ISIN must contain 12 uppercase alphanumeric characters.", "isin");
  const securityCode = optionalText(input.securityCode);
  const status = (optionalText(input.status) ?? "UNKNOWN").toUpperCase();
  if (!SUPPORTED_STATUSES.has(status)) throw new InstrumentValidationError("INVALID_STATUS", "Status must be ACTIVE, INACTIVE, or UNKNOWN.", "status");
  const identityBasis = securityCode ? "EXCHANGE_SECURITY_CODE" : isin ? "ISIN_AND_SERIES" : "SYMBOL_AND_SERIES";
  const identity = securityCode ? [exchange, securityCode.toUpperCase()] : isin ? [exchange, isin, series ?? ""] : [exchange, symbol, series ?? ""];
  return Object.freeze({
    instrumentId: stableId(identity.join("|")), identityBasis, identityIsProvisional: identityBasis === "SYMBOL_AND_SERIES",
    exchange, symbol, series, isin, securityCode, companyId: optionalText(input.companyId), companyName: optionalText(input.companyName ?? input.name),
    status, effectiveFrom: normalizeDate(input.effectiveFrom, "effectiveFrom"), effectiveTo: normalizeDate(input.effectiveTo, "effectiveTo"),
    sourceId: optionalText(input.sourceId), sourceRecordId: optionalText(input.sourceRecordId), schemaVersion: 1
  });
}

/** Flag contradictory ISINs for the same exchange security code. */
export function findInstrumentIdentityConflict(existing, candidate) {
  if (!existing || !candidate) return null;
  if (existing.exchange === candidate.exchange && existing.securityCode && candidate.securityCode &&
      existing.securityCode.toUpperCase() === candidate.securityCode.toUpperCase() && existing.isin && candidate.isin && existing.isin !== candidate.isin) {
    return { code: "SECURITY_CODE_ISIN_CONFLICT", message: "The same exchange security code is associated with different ISIN values." };
  }
  return null;
}
