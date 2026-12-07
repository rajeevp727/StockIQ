# StockIQ — MCP1 Development Guide

**Status:** Feature 1 domain slice merged; Feature 1 remains in progress  
**Version:** 2.0  
**Last updated:** 7 December 2026  
**Phase:** MCP1 — Market & Company Data Foundation  
**Repository:** https://github.com/rajeevp727/StockIQ  
**Source of truth:** [PRD](../PRD.md) · [Architecture](architecture.md)

> Living document: update this guide for every implementation/planning change. Complete one feature at a time; do not begin the next feature until the owner explicitly asks.

## 1. MCP1 release goal

Deliver a trustworthy NSE/BSE instrument and company reference foundation, controlled owner-approved data imports, and the minimum operational controls needed to maintain that data. MCP1 is a data foundation, not a trading or recommendation engine.

### Feature sequence

| Feature | Name | Outcome | Status |
|---|---|---|---|
| 1 | Instrument Master | Canonical listing model, identity normalization, collision rules and domain tests | **In progress** |
| 2 | CSV Import Foundation | Versioned templates, parser, server validation, preview and row feedback | Not started |
| 3 | Import Commit & Reconciliation | Explicit commit, idempotency, safe retry and run history | Not started |
| 4 | Instrument API | Search, filters, pagination and listing detail endpoints | Not started |
| 5 | Instrument Workspace UI | Searchable listing table and instrument detail experience | Not started |
| 6 | Data Quality & Provenance | Source register, freshness, import and validation visibility | Not started |
| 7 | Market/Financial Data Imports | Approved daily OHLCV and financial-period CSV contracts | Not started |
| 8 | Security, Operations & Release | Auth, least privilege, runbooks, full CI and release verification | Not started |

**Out of scope:** live quotes/feeds, scraping, intraday data, valuation, fundamental scores, technical signals, portfolio accounting, AI research, backtesting, paper trading, broker integration and live orders.

## 2. Shared engineering rules

- React JS + Vite; JavaScript Azure Functions v4; Azure Cosmos DB for NoSQL; Azure Static Web Apps.
- Modular monolith. Add folders only when a feature needs them; avoid empty abstractions.
- Cosmos DB, provider credentials and authoritative validation remain server-side.
- Do not scrape or use undocumented exchange endpoints. Verify rights for access, storage, retention, attribution and derived use before loading real data.
- Use synthetic fixtures until an approved source and its permitted use are recorded.
- Uploaded files are untrusted. Server validation is authoritative; enforce upload, row, column and processing limits.
- Exchange listing is distinct from issuer/company. One company may have multiple listings; same symbol across exchanges must not collide.
- Preserve source values and provenance separately from normalized values.
- Store timestamps in UTC; market dates remain date-only and display in Asia/Kolkata.
- Financial values need explicit decimal-safe representation, unit, precision and rounding rules. Missing is not zero.
- No automatic broker action or live order capability.

## 3. Repository and runtime baseline

Phase 0 is merged. Baseline includes React/Vite, Functions v4 health endpoint, Cosmos client factory, SWA auth route rules, architecture docs and CI build/syntax checks.

Requirements: Node.js 20+, npm, Azure Functions Core Tools v4. Run:

```bash
npm install
npm run build
cd api
npm install
npm run check
npm test
```

Do not provision Azure resources or incur new costs without explicit owner approval. Hosted privacy is incomplete until SWA identity provider and owner-only access are configured and tested.

## 4. Feature specifications and delivery steps

### Feature 1 — Instrument Master

**Purpose:** establish the canonical domain identity of one exchange listing, independently from its issuer/company record.

**Scope**
- Support NSE and BSE listing records.
- Normalize exchange, symbol, series, ISIN, exchange security code, status and effective dates.
- Keep companyId as a separate optional relationship; never infer issuer identity from symbol/name.
- Generate deterministic internal listing IDs.
- Detect conflicting ISINs attached to the same exchange security code.
- Mark symbol/series-only identities provisional; ticker changes require evidence and review.
- Preserve source identifiers and company display name as metadata. No real feed or persistence is introduced in this feature slice.

**Identity precedence**
1. exchange + security code — preferred listing identity.
2. exchange + ISIN + series — fallback when exchange security code is unavailable.
3. exchange + symbol + series — provisional fallback only.

Security code is preferred so later ISIN enrichment does not change an existing internal ID. ISIN fallback is exchange- and series-scoped. Symbol-only identity must not infer company identity. Rename/crosswalk decisions require source evidence and review.

**Implemented in this branch**
- Pure domain normalization and deterministic identity generation.
- Validation for exchange, symbol, ISIN, status and ISO effective dates.
- Conflict detection for same exchange/security code with different ISINs.
- Node built-in unit tests; no third-party test dependency.
- No Cosmos schema/container, API endpoint, frontend screen or real instrument dataset is claimed complete.

**Acceptance criteria**
- [x] Supported exchanges normalize to uppercase; unsupported exchanges fail closed.
- [x] Same symbol on NSE and BSE generates different listing IDs.
- [x] Same canonical identity yields the same deterministic ID.
- [x] Exchange security code identity survives later ISIN enrichment.
- [x] Invalid identifiers, dates and status values return stable validation codes.
- [x] Conflicting ISIN for the same exchange/security code is flagged for review.
- [x] Unit tests pass in CI (GitHub Actions run 47792420154).
- [ ] PRD, architecture and this guide reflect actual implementation state.

**Remaining Feature 1 work**
- Review identity precedence against approved NSE/BSE reference-file formats before accepting production data.
- Add source-contract fixtures for symbol changes and listing status transitions when formats are approved.
- Complete review and merge only after CI passes.

### Feature 2 — CSV Import Foundation (not started)
- Define versioned instrument CSV headers, required/optional fields, encoding, delimiter, date format, limits and sample templates.
- Add server-side parser and validation; preview accepted/rejected/duplicate/warning rows without canonical writes.
- Hash files and record source, schema version, safe filename, size and timestamps.
- Reject malformed/oversized files and unsupported schemas. Use synthetic fixtures until source rights are confirmed.

### Feature 3 — Import Commit & Reconciliation (not started)
- Define run states: uploaded, validating, readyToCommit, committing, completed, completedWithErrors, failed.
- Commit only after explicit owner confirmation.
- Make commit idempotent and retry-safe; reconcile partial failures.
- Preserve staging data only where retention terms allow; never assume Cosmos transactions span partition keys.
- Provide import history, row-level outcomes and reconciliation totals.

### Feature 4 — Instrument API (not started)
- GET /api/instruments with bounded search/filter/pagination.
- GET /api/instruments/{instrumentId} for listing detail.
- Validate/cap query parameters; stable sort and error codes.
- Enforce server-side authorization; never expose Cosmos internals or raw sensitive payloads.

### Feature 5 — Instrument Workspace UI (not started)
- Search by company/name, exchange, symbol, ISIN and security code.
- Add exchange/status filters, bounded pagination, loading/empty/error states.
- Listing detail shows identifiers, issuer relationship, status, source and effective dates.
- Clearly label fixtures/demo data; never represent placeholders as live prices.

### Feature 6 — Data Quality & Provenance (not started)
- Maintain source register: terms/permissions, permitted use, retention, attribution, refresh cadence and approval.
- Show last import, accepted/rejected counts, source as-of, missing/stale indicators and unresolved conflicts.
- Keep ingestion time distinct from market date and source retrieval time.

### Feature 7 — Market/Financial Data Imports (not started)
- Versioned CSV contracts for daily OHLCV and financial periods.
- Define units, currency, precision, adjustment policy and reported-vs-derived semantics.
- Validate OHLC consistency, non-negative volume, periods, duplicates and corrections.
- No indicators, valuation, scoring or trading signals.

### Feature 8 — Security, Operations & Release (not started)
- SWA owner-only authentication and server-side authorization.
- Cosmos managed identity with least-privilege data-plane role; no browser DB access.
- Upload limits, safe errors, structured logs/correlation IDs, redaction, retention and backup/restore runbooks.
- CI: deterministic installs, frontend build/tests, API checks/tests, secret/dependency checks.
- Release only with evidence for preview/no-write, explicit commit, idempotent retry, search, auth denial and reconciliation.

## 5. Initial API contract (subject to feature-specific review)

| Method | Route | Feature |
|---|---|---|
| GET | /api/health | Existing |
| GET | /api/instruments | 4 |
| GET | /api/instruments/{instrumentId} | 4 |
| POST | /api/imports/preview | 2 |
| POST | /api/imports | 2/3 |
| GET | /api/imports/{runId} | 3 |
| POST | /api/imports/{runId}/commit | 3 |
| GET | /api/data-quality | 6 |

All protected routes require hosted authentication and server-side authorization.

## 6. Data model and Cosmos design gates

Candidate entities: Company, Instrument/ExchangeListing, ImportRun, ImportRow, DailyPrice, FinancialPeriod and DataSource.

Candidate containers (not approved for provisioning): companies partition /companyId; instruments /exchange; importRuns /runId; importRows /runId; dailyPrices /instrumentId; financialPeriods /companyId.

Before provisioning, document access patterns, partition growth, uniqueness scope, indexes, TTL/retention, transaction boundaries, idempotency, migration and cost. Cosmos unique keys apply within a logical partition; transactional batches cannot span partitions. These candidates are not final decisions.

## 7. API error and test standards

Stable error codes are required. Expected HTTP semantics: 400 malformed/unsupported request; 401/403 unauthenticated/unauthorised; 413 oversized upload; 422 row validation failure with safe row summary; 409 identity conflict; 429 rate limit; 500 unexpected failure with correlation ID only.

Tests: pure domain unit tests; parser/identity fixtures; repository integration tests against an approved test environment; API authorization tests; UI workflow/accessibility tests. CI must not require production credentials or mutate production data.

## 8. Merge, deployment and release policy

- Work on a feature branch and open a focused PR.
- Update this guide in every feature PR; keep PRD, architecture and supporting docs consistent.
- Run checks and inspect changed files for secrets, licensing, data-integrity and security issues.
- Squash auto-merge only after required checks are green, no conflicts exist, and no critical security/data-integrity issue remains. Never bypass failed or missing checks.
- No paid Azure resource provisioning without explicit approval.
- If Azure deployment is not configured, call the outcome a locally validated release candidate, not production.

## 9. Release record

- MCP1 release: not released.
- Feature 1: initial domain slice merged to main; frontend build, API syntax checks and domain unit tests passed in CI. Feature remains in progress pending source-contract review.
- Features 2–8: not started.
- Data-source permission: owner confirmation required.
- Azure resources/deployment: not configured/approved in this work.
- Known limitation: no canonical instrument persistence, import workflow, instrument API or UI is delivered by this domain-only slice.

## 10. Change log

| Version | Date | Changes |
|---|---|---|
| 2.1 | 7 Dec 2026 | Recorded Feature 1 domain slice merge and successful CI; marked completed domain acceptance checks; retained Feature 1 in progress pending source-contract review. |
| 2.0 | 7 Dec 2026 | Renamed to MCP1 guide; organized delivery into numbered features; started Feature 1 implementation and documented identity model/status. |
| 1.0 | 7 Dec 2026 | Initial Phase 1 development guide. |
