# StockIQ — Product Requirements Document (PRD)

**Document status:** Draft — implementation in progress  
**Version:** 1.3  
**Last updated:** 7 December 2026  
**Product:** StockIQ  
**Repository:** https://github.com/rajeevp727/StockIQ

## MCP1 release plan

MCP1 is delivered as eight independently reviewable features. Work proceeds one feature at a time; the next feature does not begin until the owner explicitly asks.

| Feature | Name | Required outcome | Status |
|---|---|---|---|
| 1 | Instrument Master | Canonical exchange listing model, deterministic identity, validation and collision detection | In progress |
| 2 | CSV Import Foundation | Versioned templates, parsing, validation and preview | Not started |
| 3 | Import Commit & Reconciliation | Explicit commit, idempotency, retries and run history | Not started |
| 4 | Instrument API | Search, filters, pagination and listing detail | Not started |
| 5 | Instrument Workspace UI | Searchable listing workspace and detail view | Not started |
| 6 | Data Quality & Provenance | Source register, freshness and validation visibility | Not started |
| 7 | Market/Financial Data Imports | Daily OHLCV and financial-period CSV contracts | Not started |
| 8 | Security, Operations & Release | Access control, runbooks, CI and release evidence | Not started |

See [MCP1 Development Guide](docs/mcp1-guide.md) for feature scope, acceptance criteria, delivery sequence and status.

## Feature 1 — Instrument Master requirements

- Model an exchange listing separately from the issuer/company.
- Support NSE and BSE, multiple listings per company and same-symbol listings on different exchanges.
- Normalize symbol, series, ISIN, exchange security code, status and effective dates.
- Use deterministic identity precedence: exchange + security code; otherwise exchange + ISIN + series; otherwise provisional exchange + symbol + series.
- Never infer company identity from symbol alone.
- Flag conflicting ISINs for the same exchange/security code; do not overwrite silently.
- Preserve source identifiers and provenance; only load real data from an approved source.

## Product and safety constraints

- NSE/BSE equities only; INR and Asia/Kolkata market timezone.
- Long-term and swing books remain separate.
- No live broker orders, unattended execution or broker credentials in the MVP.
- Do not scrape or use undocumented exchange endpoints.
- Missing, zero, not applicable and not reported must remain distinct.
- Azure resources require explicit cost approval.

## Approved implementation stack

- Frontend: React JS + Vite.
- Hosting: Azure Static Web Apps.
- Backend: JavaScript Azure Functions v4.
- Database: Azure Cosmos DB for NoSQL.
- Source control and CI: private GitHub repository and GitHub Actions.

## Delivery status

- Phase 0 foundation and CI baseline are merged.
- MCP1 is organized into eight numbered features in docs/mcp1-guide.md.
- Feature 1 domain normalization, deterministic listing identity and conflict detection are being implemented and tested.
- Features 2–8 have not started.
- No real market-data source has been approved or connected; no Azure provisioning is implied by this status.
