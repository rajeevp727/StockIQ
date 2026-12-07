import test from "node:test";
import assert from "node:assert/strict";
import { InstrumentValidationError, findInstrumentIdentityConflict, normalizeInstrument } from "./instrument.js";

test("normalizes exchange and listing identifiers", () => {
  const x = normalizeInstrument({ exchange: " nse ", symbol: "reliance", series: " eq ", isin: "INE002A01018", securityCode: " 500325 " });
  assert.equal(x.exchange, "NSE"); assert.equal(x.symbol, "RELIANCE"); assert.equal(x.series, "EQ");
  assert.equal(x.securityCode, "500325"); assert.equal(x.identityBasis, "EXCHANGE_SECURITY_CODE");
});
test("same symbol on different exchanges has different identity", () => {
  const a = normalizeInstrument({ exchange: "NSE", symbol: "ABC", series: "EQ" });
  const b = normalizeInstrument({ exchange: "BSE", symbol: "ABC", series: "EQ" });
  assert.notEqual(a.instrumentId, b.instrumentId);
});
test("symbol-only identity is deterministic and provisional", () => {
  const a = normalizeInstrument({ exchange: "NSE", symbol: "abc", series: "eq" });
  const b = normalizeInstrument({ exchange: "NSE", symbol: "ABC", series: "EQ" });
  assert.equal(a.instrumentId, b.instrumentId); assert.equal(a.identityIsProvisional, true);
});
test("security code identity survives later ISIN enrichment", () => {
  const a = normalizeInstrument({ exchange: "BSE", symbol: "ABC", securityCode: "500001" });
  const b = normalizeInstrument({ exchange: "BSE", symbol: "ABC", securityCode: "500001", isin: "INE000A01011" });
  assert.equal(a.instrumentId, b.instrumentId);
});
test("rejects unsupported exchange, invalid symbol, and malformed ISIN", () => {
  assert.throws(() => normalizeInstrument({ exchange: "NFO", symbol: "ABC" }), InstrumentValidationError);
  assert.throws(() => normalizeInstrument({ exchange: "NSE", symbol: "A B" }), { code: "INVALID_SYMBOL" });
  assert.throws(() => normalizeInstrument({ exchange: "NSE", symbol: "ABC", isin: "BAD" }), { code: "INVALID_ISIN" });
});
test("rejects invalid effective dates and status", () => {
  assert.throws(() => normalizeInstrument({ exchange: "NSE", symbol: "ABC", effectiveFrom: "07/12/2026" }), { code: "INVALID_DATE" });
  assert.throws(() => normalizeInstrument({ exchange: "NSE", symbol: "ABC", status: "MAYBE" }), { code: "INVALID_STATUS" });
});
test("detects conflicting ISINs for the same exchange security code", () => {
  const a = normalizeInstrument({ exchange: "BSE", symbol: "ABC", securityCode: "500001", isin: "INE000A01011" });
  const b = normalizeInstrument({ exchange: "BSE", symbol: "XYZ", securityCode: "500001", isin: "INE000B01011" });
  assert.equal(findInstrumentIdentityConflict(a, b)?.code, "SECURITY_CODE_ISIN_CONFLICT");
});
test("does not flag unrelated identities", () => {
  const a = normalizeInstrument({ exchange: "NSE", symbol: "ABC", securityCode: "1" });
  const b = normalizeInstrument({ exchange: "NSE", symbol: "XYZ", securityCode: "2" });
  assert.equal(findInstrumentIdentityConflict(a, b), null);
});
