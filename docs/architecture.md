# StockIQ — Engineering Architecture

**Status:** Phase 0 baseline  
**Date:** 7 December 2026  
**Source of truth:** [PRD](../PRD.md)

## 1. Architecture overview

StockIQ is a private, single-user modular monolith. The React application is a presentation client; all trusted business rules, validation, data access and future integrations live behind the Azure Functions API.

```text
Browser
  |
  v
React 19 + Vite (static assets)
  |
  | HTTPS /api/*
  v
Azure Static Web Apps managed Functions API
  |
  +--> Feature/domain modules
  |      +-- instruments
  |      +-- ingestion
  |      +-- research
  |      +-- portfolios
  |      +-- swing-trading
  |      +-- audit
  |
  +--> Shared infrastructure
         +-- Cosmos DB repository/client
         +-- validation and HTTP helpers
         +-- approved data-provider adapters
  |
  v
Azure Cosmos DB for NoSQL
```

## 2. Repository layout

- `src/`: React UI, feature modules, shared components and client-side API adapters.
- `api/src/functions/`: thin Azure Functions HTTP entry points.
- `api/src/domain/`: deterministic business rules, independent of HTTP and persistence.
- `api/src/features/`: application workflows grouped by product capability.
- `api/src/infrastructure/`: Cosmos DB repositories and external provider adapters.
- `api/src/shared/`: cross-cutting validation, errors, HTTP and configuration.
- `docs/`: architecture decisions, data model and operational runbooks.
- `.github/workflows/`: CI and deployment automation.

The initial implementation will add feature folders only as those domains are implemented; do not create empty abstractions prematurely.

## 3. Runtime and boundaries

### Frontend
- React JavaScript with Vite.
- Feature-oriented UI; components own presentation and local interaction state only.
- No Cosmos DB SDK, account keys, provider secrets or authoritative financial calculations in the browser.
- All API calls use same-origin `/api` routes.

### API
- Azure Functions Node.js programming model v4, JavaScript ESM.
- HTTP handlers validate inputs, invoke application/domain services and map results to HTTP responses.
- Domain calculations must be deterministic and unit-tested.
- Persistence and external provider access must be behind infrastructure adapters.
- Fail closed when required configuration, source provenance or data-quality checks are absent.

### Persistence
- Cosmos DB for NoSQL.
- Database and container names, partition keys, TTL and indexing policies must be documented before each domain is persisted.
- Store UTC timestamps; display market dates/times in Asia/Kolkata.
- Use explicit schema versions and idempotency keys for import/write workflows.
- Never connect to Cosmos DB from React.

## 4. Security and access

- The hosted SPA and API are restricted to authenticated users through SWA route authorization.
- Configure and test the Azure AD identity provider and allowed-user policy before hosting is considered private/production-ready.
- Local development may use the Functions Core Tools local host; local anonymous health endpoint is not a production authorization policy.
- Secrets belong in ignored local settings or Azure application settings/managed identity.
- The Cosmos client currently provides a local-key development seam only. Production managed-identity credential wiring is a prerequisite before Cosmos access is enabled in Azure.
- No broker integration or live order endpoint is part of Phase 0.

## 5. Financial correctness

- Use decimal-safe arithmetic/representations for prices, currency and quantities.
- Define rounding, currency units and percentage conventions centrally.
- Persist source, retrieval time, data cut-off and ingestion-run identifiers.
- Indicators, scoring, position sizing and P&L are computed in tested code, never inferred by an LLM.
- Long-term and swing books have independent records, rules and risk budgets.

## 6. Local development

1. Install Node.js 20 or later.
2. Install frontend dependencies with `npm install`.
3. Start the UI using `npm run dev`.
4. Install API dependencies with `cd api && npm install`.
5. Install Azure Functions Core Tools v4 to run the API locally; start with `func start` from `api/`.
6. Copy `.env.example` values into the local Functions settings file only when configuring a local Cosmos DB account.

The frontend Vite server proxies `/api` to `http://localhost:7071`.

## 7. CI and deployment

- GitHub Actions validates the frontend production build and API JavaScript syntax.
- SWA deployment is intentionally not activated until the owner supplies/approves the Azure Static Web Apps resource and deployment configuration.
- Verify free-tier eligibility, region availability, quotas and potential overage charges before provisioning any Azure resource.
- A successful static build does not prove authentication, Cosmos connectivity or production readiness.

## 8. Phase 0 completion gates

- React app builds.
- Functions API entry point and health route are registered.
- No secrets are committed.
- Hosted access restrictions are documented and configured in SWA routing.
- Cosmos DB remains server-side; production identity is not yet enabled.
- Automated CI checks run on pull requests and pushes to the working branch.
