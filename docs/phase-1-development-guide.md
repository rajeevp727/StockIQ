# StockIQ — Phase 1 Development and Release Guide

**Status:** Planning baseline; implementation has not started  
**Version:** 1.0  
**Last updated:** 7 December 2026  
**Phase:** Phase 1 — Instrument Master and Data Foundation  
**Repository:** https://github.com/rajeevp727/StockIQ  
**Source of truth:** [PRD](../PRD.md) · [Architecture](architecture.md)

> Living document: update this guide on every StockIQ implementation or planning update. Keep it consistent with the PRD and architecture. Do not begin Phase 2 work as part of Phase 1.

## 1. Release outcome and scope

Phase 1 delivers a reliable NSE/BSE instrument reference master and controlled CSV ingestion foundation. The owner must be able to:

1. Import a versioned instrument CSV and preview validation before writing canonical data.
2. See accepted, rejected, duplicate, and warning counts with row-level explanations.
3. Explicitly commit accepted rows and inspect import-run history.
4. Search instruments by company/name, exchange, symbol, ISIN, and exchange security code.
5. Inspect listing identity, source provenance, status, and data-quality/freshness.
6. Import daily OHLCV and financial-period records only through approved, documented CSV contracts.
7. Repeat an import safely without duplicating canonical records.
8. Run repeatable automated tests and CI.

**Out of scope:** automated scraping or feeds, live quotes, intraday data, fundamentals/valuation analysis, technical signals, portfolio accounting, AI research, backtesting, paper trading, broker integration, and live orders.

## 2. Non-negotiable rules

- Frontend: React JS + Vite. API: JavaScript Azure Functions v4. Database: Azure Cosmos DB for NoSQL. Hosting: Azure Static Web Apps.
- Cosmos DB and provider credentials remain server-side; never connect to Cosmos from React.
- Keep a modular monolith. No microservices, queues, caches, or paid services without explicit approval.
- Do not use undocumented exchange endpoints or scrape/bypass access controls.
- Confirm source rights for programmatic access, storage, retention, attribution, and derived data before importing real data.
- Treat uploaded files as untrusted. Enforce size/row/column limits; validate encoding, headers, dates, identifiers, and values on the server.
- Browser preview is for usability only; the API repeats all validation.
- Use deterministic identity, deduplication, and validation rules. Fail closed on ambiguous or invalid records.
- Symbols alone are not globally unique. Preserve exchange, security identifiers, source identifiers, and effective dates.
- Store timestamps in UTC; show market dates/times in Asia/Kolkata. Keep market date distinct from ingestion time.
- Use decimal-safe representations for financial values; define precision and rounding centrally.
- Distinguish missing, zero, not applicable, and not reported. Never coerce missing data to zero.
- No live broker execution or unattended order capability.

## 3. Baseline and prerequisites

Phase 0 is merged into `main`. Baseline includes React/Vite, a JavaScript Functions health endpoint, Cosmos client factory, SWA route configuration, documentation, and CI for frontend build/API syntax validation.

Before feature work:

- [ ] Start from the latest `main`; confirm CI is green.
- [ ] Use Node.js 20+ and npm; install Azure Functions Core Tools v4 for local API execution.
- [ ] Run frontend install/build and API install/check locally.
- [ ] Add and commit npm lockfiles; change CI to deterministic `npm ci` installs.
- [ ] Add frontend, API domain, and UI test runners; CI must run tests as well as builds.
- [ ] Confirm the SWA identity-provider and owner-only access configuration plan.
- [ ] Confirm whether an approved Cosmos DB account already exists. Do not provision paid resources without explicit cost approval.
- [ ] Select an authorised data source or a user-supplied CSV with known rights. If unresolved, use synthetic fixtures only.
- [ ] Create a data-source register recording source, terms/permissions, permitted uses, retention, attribution, refresh frequency, and approval status.

**Blocking decisions:** source permissions; canonical identity rules; CSV schema/version; Cosmos partition keys and indexing; raw-file retention; Azure region/subscription/quota/cost approval.

## 4. Proposed architecture and repository structure

Request path:

```text
React UI -> same-origin /api/* -> Azure Functions
 -> application/domain validation -> Cosmos repositories -> Cosmos DB

CSV -> preview -> server-side validation -> staged import run
 -> explicit owner commit -> canonical records
```

Add folders as features are implemented; do not create empty abstractions.

```text
src/features/{instruments,imports}/{components,hooks,services,pages}
src/shared/{api,components,utils}
api/src/functions/{instruments,imports,market-data}
api/src/features/{instruments,imports,market-data}/
  {domain,application,infrastructure}
api/src/shared/{validation,errors,http,config}
docs/{data-model-phase-1.md,data-sources.md,runbooks/}
```

HTTP functions stay thin. Domain logic must be testable without Functions runtime or Cosmos DB.

### Initial API contract (proposed; finalise before implementation)

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Existing health check |
| GET | `/api/instruments` | Search, filter, paginate |
| GET | `/api/instruments/{instrumentId}` | Instrument/listing detail |
| POST | `/api/imports/preview` | Validate CSV without canonical writes |
| POST | `/api/imports` | Create import run and stage results |
| GET | `/api/imports/{runId}` | Run status and summary |
| POST | `/api/imports/{runId}/commit` | Explicitly commit accepted rows |
| GET | `/api/data-quality` | Freshness and validation summary |

Require hosted authentication and server-side authorization for every protected endpoint. Cap upload size, row count, query size, and processing time.

## 5. Data model and Cosmos design

Create `docs/data-model-phase-1.md` and review it before provisioning production containers. The following is a candidate only; validate against actual access patterns and transaction boundaries.

| Entity | Purpose | Key fields |
|---|---|---|
| Company | Issuer identity shared across listings | companyId, legal/display name, status, schemaVersion |
| Instrument/listing | Exchange-specific security | instrumentId, companyId, exchange, symbol, ISIN, security code, series, status, effective dates |
| ImportRun | Upload lifecycle and reconciliation | runId, type, source, file hash, schema version, status, counts, timestamps |
| ImportRow | Staged row and validation result | runId, row number, normalized payload, status, error/warning codes |
| DailyPrice | EOD OHLCV | instrumentId, exchange, marketDate, OHLC, volume, currency, source, runId |
| FinancialPeriod | Reported financial data | companyId/instrumentId, period end/type, metric, value, unit, source, runId |
| DataSource | Permission/provenance register | source name, terms, permitted use, retention, attribution, approval |

Candidate containers and partition keys (not final until documented/reviewed):

| Container | Candidate partition key | Notes |
|---|---|---|
| companies | `/companyId` | Issuer-level profile |
| instruments | `/exchange` | Exchange listing lookup; assess partition growth and uniqueness |
| importRuns | `/runId` | Run summary |
| importRows | `/runId` | Row review and commit by run |
| dailyPrices | `/instrumentId` | Per-instrument time series |
| financialPeriods | `/companyId` | Issuer period history |

Cosmos unique keys are scoped to a logical partition; they do not replace cross-partition duplicate checks. Transactional batches cannot span partition keys. Use resumable, idempotent import state transitions and reconciliation instead of assuming global atomicity.

Schema conventions:
- Include `id`, `schemaVersion`, `createdAtUtc`, `updatedAtUtc` where applicable.
- Persist sourceId, sourceRecordId where available, sourceRetrievedAtUtc, importRunId, marketDate/period end.
- Keep raw values separate from normalized fields when retention is permitted.
- Define decimal-safe encoding, units, precision, and rounding. Keep missing values distinct from zero.
- Define deterministic IDs, idempotency keys, correction/supersession semantics, TTL and retention.
- Document query patterns, indexes, migration/backfill scripts, and partition-key rationale.

## 6. Step-by-step implementation plan

### Step 1 — Freeze contracts and decisions
- [ ] Define supported CSV headers, required/optional fields, encoding, delimiter, date format, and limits.
- [ ] Define exchange normalization (NSE/BSE), identifier priority, and safe fallback for missing identifiers.
- [ ] Define multi-listing, duplicate-in-file, duplicate-in-database, conflicting identifiers, symbol changes, inactive/delisted, and correction behaviour.
- [ ] Define preview vs commit semantics and partial acceptance policy.
- [ ] Write versioned CSV templates, API schemas, response examples, and stable error codes.
- [ ] Record unresolved decisions in ADRs; do not bury assumptions in code.

**Output:** versioned import/API contracts and identity rules.

### Step 2 — Test and CI foundation
- [ ] Add test runner(s) for API domain logic and React UI.
- [ ] Add root scripts for frontend tests and API tests.
- [ ] Commit lockfiles; switch CI to `npm ci`.
- [ ] Add frontend tests/build, API syntax/tests, and static/secret checks to CI.
- [ ] Add synthetic fixtures for valid, invalid, duplicate, ambiguous, and boundary records.
- [ ] Ensure tests run offline without Azure credentials.

**Output:** reproducible local tests and CI.

### Step 3 — Instrument domain and identity
- [ ] Model Company, Instrument/ExchangeListing, and identifiers.
- [ ] Normalize without losing original source values.
- [ ] Implement deterministic identity resolution and collision detection.
- [ ] Support effective dates/status only when source data supports them.
- [ ] Keep source identifiers separate from internal IDs.
- [ ] Test same symbol on NSE/BSE, one issuer with multiple listings, missing identifiers, conflicting ISINs, symbol changes, and repeat imports.

**Output:** pure domain module and unit tests.

### Step 4 — Cosmos persistence
- [ ] Finalise `data-model-phase-1.md`: containers, partition keys, indexes, unique-key limits, TTL/retention, query patterns.
- [ ] Separate domain entities, persistence DTOs, and repository interfaces.
- [ ] Implement Cosmos adapters and configuration validation.
- [ ] Define local/test persistence strategy without production credentials.
- [ ] Add schema-version handling and migration/backfill scripts where needed.
- [ ] Test point reads and common queries; avoid accidental unbounded scans.
- [ ] Add integration tests only against an approved test account/environment.

**Output:** reviewed model, repository adapters, tests, and setup notes.

### Step 5 — Import lifecycle
- [ ] Accept only documented CSV formats; validate extension, MIME, encoding, file size, row and column limits.
- [ ] Hash file; record sanitized filename, size, uploader, source, schema version, and timestamps. Never store local paths.
- [ ] Parse with row numbers; validate required columns, identifiers, exchange, dates, numeric ranges, and duplicates.
- [ ] Return preview with accepted/rejected/duplicate/warning totals and row-level messages.
- [ ] Use explicit states such as uploaded, validating, readyToCommit, committing, completed, completedWithErrors, failed.
- [ ] Preview must not write canonical instrument/price/financial data.
- [ ] Require explicit commit; make it idempotent and safely retryable.
- [ ] Reconcile partial failures; preserve staging/raw files only when source terms and retention policy allow.
- [ ] Provide safe error reports without leaking secrets or unlicensed source content.

**Output:** preview, import history/status, explicit commit, retry/reconciliation.

### Step 6 — Instrument APIs
- [ ] Add filters for exchange, name, symbol, ISIN, security code, and status.
- [ ] Add bounded pagination and stable sort order.
- [ ] Validate/cap all query parameters.
- [ ] Include provenance and quality/freshness indicators.
- [ ] Do not expose Cosmos partition keys or raw sensitive payloads.
- [ ] Test empty results, invalid filters, pagination, collisions, and authorization.

**Output:** documented, tested instrument search/detail APIs.

### Step 7 — React workflows
- [ ] Instruments workspace with search, filters, pagination, loading/empty/error states.
- [ ] Import workflow: choose type, upload, preview, inspect row errors, confirm commit, view history.
- [ ] Detail view with exchange identifiers, issuer link, status, source, as-of date, warnings.
- [ ] Data Quality view with last import, accepted/rejected counts, stale/missing indicators, warnings.
- [ ] Accessible responsive UI: keyboard operation, labels, focus, semantic controls.
- [ ] Clearly label synthetic fixtures; never show fabricated live prices.
- [ ] Keep API calls in client service modules; server validation is authoritative.

**Output:** end-to-end usable instrument/import workflow.

### Step 8 — OHLCV and financial-period contracts
- [ ] Define versioned CSV formats, units, currency, date semantics, numeric precision, and adjustment policy.
- [ ] Validate OHLC consistency and non-negative volume without inventing market-specific limits.
- [ ] Distinguish adjusted/unadjusted series; require corporate-action adjustment metadata for adjusted prices.
- [ ] Validate financial period type/end, metric, unit, reported/derived marker, and source.
- [ ] Persist provenance and import-run references.
- [ ] Test missing/zero/legitimate negative values, duplicate dates, overlapping periods, corrections, and precision.
- [ ] Do not add valuation, fundamental scores, indicators, or trading signals here.

**Output:** validated storage/import contracts; no live feed.

### Step 9 — Security and operations
- [ ] Configure SWA identity provider and owner-only access; verify an unauthorised account is denied.
- [ ] Enforce authorization server-side for every protected API operation.
- [ ] Assign least-privilege managed identity Cosmos data-plane role before hosted access.
- [ ] Verify same-origin routing/CORS; do not enable broad origins.
- [ ] Add structured logs with correlationId/importRunId; redact tokens, keys, raw files, and personal data.
- [ ] Add upload limits, safe errors, retention/deletion and backup/restore runbooks.
- [ ] Add dependency/secret scanning; check repository history for credentials and private data.

**Output:** security evidence and operational runbooks.

### Step 10 — Release candidate verification
- [ ] Clean checkout; lockfile installs; run all tests and builds.
- [ ] Import synthetic fixture containing valid, invalid, duplicate, and ambiguous rows.
- [ ] Verify preview causes no canonical writes.
- [ ] Commit and confirm only accepted records persist with provenance.
- [ ] Repeat commit and confirm no duplicates.
- [ ] Reconcile run totals with staged and committed rows.
- [ ] Search by each supported identifier; verify exchange collisions.
- [ ] Verify stale/missing/invalid data warnings.
- [ ] Test owner and unauthorised access.
- [ ] Inspect logs for correlation IDs and absence of secrets/raw sensitive content.
- [ ] Deploy/smoke-test only if Azure resources and costs are approved; otherwise record local/test release evidence.
- [ ] Update PRD, architecture, data model, runbooks, release notes, and this guide.

**Output:** release evidence, known issues, and release decision.

## 7. API error contract

Use stable machine-readable codes, not client parsing of exception strings. Expected HTTP semantics:

- `400`: malformed request, unsupported CSV contract, invalid filters.
- `401/403`: unauthenticated/unauthorised.
- `413`: upload too large.
- `422`: upload parsed but row validation failed; include safe preview/run summary.
- `409`: conflicting identity/duplicate requiring resolution.
- `429`: operation/rate limit reached.
- `500`: unexpected failure with correlation ID; never expose stack traces/secrets.

Row errors include row number, field, stable code, severity, and safe message.

## 8. Test strategy and merge gates

**Unit:** CSV parsing/normalization, required fields, exchange identifiers, identity resolution, duplicate detection, OHLCV invariants, decimal precision, financial periods, hashes/idempotency, import state transitions.

**Integration:** repository queries, import staging/commit, re-import behaviour, partition patterns, API authorization, retry/reconciliation. Use an approved test environment; never mutate production data.

**UI:** preview/errors, commit confirmation, history/status, search/pagination/empty states, accessibility/responsiveness.

Minimum CI gates:
1. Frontend lockfile install, tests, production build.
2. API lockfile install, syntax/static checks, unit tests.
3. Integration tests where a safe test environment is configured.
4. Secret/dependency checks.

Do not merge while required checks fail, conflicts exist, secrets are exposed, or critical security/data-integrity defects remain.

## 9. Release and deployment checklist

### Before deployment
- [ ] Explicit cost approval for Azure resources/configuration; verify current plans, region, quotas, and potential overage.
- [ ] Verify SWA managed API/runtime support and deployment configuration.
- [ ] Configure least-privilege deployment identity/secrets outside source control.
- [ ] Configure SWA identity provider and owner-only access policy.
- [ ] Configure Cosmos endpoint and managed identity role; no frontend key or repository secret.
- [ ] Apply reviewed container/index setup; verify partition keys.
- [ ] Configure environment settings, retention, backup/restore.
- [ ] Confirm no development credentials or synthetic data are mistaken for production.

### Deploy and smoke test
- [ ] Merge only after CI passes and code/data/security review is complete.
- [ ] Deploy the exact merged `main` SHA using approved SWA workflow.
- [ ] Verify frontend and API deployment.
- [ ] Run authenticated health, search, preview, commit, and import-history smoke tests.
- [ ] Verify unauthenticated/non-owner access is denied.
- [ ] Verify Cosmos managed-identity connectivity.
- [ ] Verify logs and data-quality status after synthetic smoke import.
- [ ] Record commit SHA, environment, URL, timestamp, operator, and test evidence.

If Azure hosting is not approved/configured, label the result **locally validated release candidate**, not production deployed.

### Rollback
- [ ] Stop imports if data integrity is uncertain.
- [ ] Disable affected import operation or roll back application deployment.
- [ ] Never delete canonical records as an improvised rollback.
- [ ] Repair data through reviewed, auditable correction/backfill.
- [ ] Preserve failed-run diagnostics subject to retention policy.
- [ ] Reconcile before re-enabling imports.

## 10. Phase 1 acceptance criteria

Phase 1 is complete only when evidence exists for each applicable item:

- [ ] Versioned instrument CSV and API contracts documented.
- [ ] Rights/provenance documented for each real source.
- [ ] Stable company and exchange-specific instrument identities.
- [ ] Same symbol across NSE/BSE supported without collision.
- [ ] Duplicate rows and repeated imports handled safely.
- [ ] Preview reports accepted/rejected/duplicate/warning counts and makes no canonical writes.
- [ ] Explicit commit persists accepted records with source/run provenance.
- [ ] Partial failures are reconcilable and safely retryable.
- [ ] Search/detail views support documented identifiers.
- [ ] Data quality and source freshness are visible.
- [ ] OHLCV and financial-period contracts/storage validated if included in release scope.
- [ ] Domain, integration, and critical UI tests pass.
- [ ] CI passes from a clean checkout.
- [ ] Hosted auth, owner-only access, managed identity, and secret handling verified if deployed.
- [ ] No scraping, live orders, or broker credentials.
- [ ] README, PRD, architecture, data model, runbooks, and this guide match shipped behaviour.
- [ ] Known limitations and release evidence recorded.

A checkbox is complete only when supported by a test, CI run, PR, or deployment/smoke-test reference.

## 11. Branch and PR workflow

Use short-lived branches from latest `main`, for example:
- `phase-1/contracts-and-tests`
- `phase-1/instrument-domain`
- `phase-1/cosmos-persistence`
- `phase-1/import-pipeline`
- `phase-1/instrument-search-ui`
- `phase-1/market-data-storage`
- `phase-1/release-hardening`

Every PR includes summary, requirements addressed, API/schema/migration impact, tests and results, security/data-rights impact, UI screenshots where relevant, documentation changes, and known risks.

Project merge policy: squash merge when all required checks pass, the branch is conflict-free, tests pass, and no critical security/data-integrity issue or exposed secret exists. A failed gate means the PR stays open; never bypass checks to satisfy auto-merge.

## 12. Documentation update policy

On **every StockIQ implementation or planning update**, update this guide in the same PR/change whenever practical if any of these change: task status/sequence/scope; APIs/contracts/validation; Cosmos entities/containers/partition keys/indexes/retention; CSV formats/source rights/provenance; security/deployment/cost/operations; test/CI gates; release evidence/status.

For each update:
1. Bump version and `Last updated`.
2. Add a change-log entry.
3. Check consistency with PRD and architecture.
4. Update supporting data-model/source/runbook documents when their details change.
5. Mark work complete only when evidence exists.
6. Include the guide update in the same PR as related code/configuration where practical.

### Change log

| Version | Date | Changes |
|---|---|---|
| 1.0 | 7 December 2026 | Initial Phase 1 execution, data model, testing, security, deployment, acceptance, and documentation guide. |

## 13. Phase 1 release record

- Release version: Not assigned
- Release commit: Not assigned
- CI run: Pending
- Deployment environment/URL: Not configured
- Database schema/migration version: Pending
- Approved data sources/permissions: Pending owner confirmation
- Smoke-test evidence: Pending
- Known issues: Implementation has not started
- Release decision: Not released
