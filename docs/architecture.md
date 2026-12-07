# StockIQ — Engineering Architecture

**Status:** Phase 0 baseline; MCP1 Feature 1 in progress  
**Date:** 7 December 2026  
**Source of truth:** [PRD](../PRD.md) · [MCP1 Guide](mcp1-guide.md)

## Architecture overview

Private, single-user modular monolith. React is the presentation client; trusted business rules, validation, data access and integrations remain behind the Azure Functions API.

```text
Browser -> React 19 + Vite -> SWA /api -> Azure Functions v4 -> Feature modules -> Cosmos DB for NoSQL
```

## Repository layout

- src/: React UI, feature modules, shared components and API adapters.
- api/src/functions/: thin Azure Functions HTTP entry points.
- api/src/features/<feature>/domain/: deterministic domain entities and rules.
- api/src/features/<feature>/application/: use cases and orchestration.
- api/src/features/<feature>/infrastructure/: Cosmos repositories and provider adapters.
- api/src/shared/: validation, errors, HTTP and configuration.
- docs/: architecture, MCP1 guide, data model and runbooks.

Create feature folders only as required; do not add empty abstractions.

## Runtime boundaries

### Frontend
- React JavaScript with Vite; presentation and local interaction state only.
- No Cosmos SDK, account keys, provider secrets or authoritative financial calculations in browser.
- Same-origin /api routes only.

### API
- Azure Functions Node.js programming model v4, JavaScript ESM.
- HTTP handlers validate inputs and invoke application/domain services.
- Domain logic is deterministic, independently testable and isolated from HTTP and persistence.
- Provider access and persistence live behind infrastructure adapters.

### Persistence
- Cosmos DB for NoSQL.
- Document containers, partition keys, TTL and indexes before persistence.
- UTC timestamps; market dates are date-only and displayed in Asia/Kolkata.
- Explicit schema versions and idempotency keys for write workflows.

## Feature 1 — Instrument Master domain

Feature 1 models one exchange listing, not an issuer. A company may link to multiple listings; NSE and BSE listings are distinct records.

Current module: api/src/features/instruments/domain/instrument.js.

- Supported exchanges: NSE and BSE.
- Normalize exchange, symbol, series, ISIN, status, security code and effective dates.
- Deterministic identity: exchange + security code; else exchange + ISIN + series; else exchange + symbol + series (provisional).
- Symbol-only identity never infers company identity. Rename/crosswalk decisions require evidence and review.
- Conflicting ISINs for the same exchange/security code are data-integrity conflicts.
- Domain code has no Cosmos dependency and performs no persistence. Container/partition design is not finalized.

## Security and financial correctness

- Hosted SPA/API remain restricted to authenticated users; configure and test owner-only SWA access.
- Secrets belong in ignored local settings or Azure application settings/managed identity.
- Cosmos production access requires managed identity and least-privilege data-plane role.
- Use decimal-safe representations for financial values; missing, zero, N/A and not reported remain distinct.
- Persist source, retrieval time, market date/period and import-run identifiers when ingestion is implemented.
- No broker integration or live order endpoint in MCP1.

## Local development and CI

1. Install Node.js 20+.
2. Install frontend dependencies and run npm run build.
3. In api/, run npm install, npm run check and npm test.
4. Install Azure Functions Core Tools v4 to run the API locally.

Existing CI builds frontend and checks API syntax. Feature 1 adds Node built-in domain tests; CI wiring is included in this branch. No Azure deployment is activated without owner approval.

## Delivery status

- Phase 0 baseline merged.
- MCP1 delivery guide: docs/mcp1-guide.md; eight numbered features.
- Feature 1 domain implementation is in progress on feature/1-instrument-master.
- No Cosmos containers, production source data, instrument API/UI or live provider are delivered by this domain-only slice.
- Features 2–8 remain not started and require explicit owner instruction.
