# StockIQ — Product Requirements Document (PRD)

**Document status:** Draft — implementation in progress  
**Version:** 1.2  
**Last updated:** 7 December 2026  
**Product:** StockIQ  
**Repository:** https://github.com/rajeevp727/StockIQ

---

## 1. Product summary

StockIQ is a private, single-user research and portfolio decision-support platform for Indian listed equities. It will help its owner research companies, evaluate fundamentals and valuations, analyse price trends, monitor holdings, test repeatable strategies, and manage investment and swing-trading decisions from one place.

The product will cover **NSE and BSE equities only** in its initial scope. It will support two separate decision workflows:

1. **Long-term investing** — business quality, financial strength, valuation, governance, and portfolio allocation over multi-year horizons.
2. **Swing trading** — price/volume behaviour, technical setups, trade plans, position sizing, and time-bound exits.

The two books must remain logically and operationally separate. A swing-trading signal must never automatically liquidate or modify a long-term investment position.

StockIQ is a decision-support system first. It must earn the right to automate through data validation, backtesting, paper trading, operational controls, and compliance review. A profitable outcome is not guaranteed.

## 2. Product vision

Build a disciplined investing workspace that turns reliable market and company information into explainable, auditable decisions — and only later, where legally and operationally permitted, into controlled broker actions.

### Product principles

- **Evidence before opinion:** every material conclusion should link to its source data and as-of date.
- **Deterministic finance:** prices, returns, ratios, indicators, scoring, position sizing, and risk calculations must be computed by tested code, not invented by an LLM.
- **Explainable recommendations:** show the reasons, assumptions, risks, and missing data behind each signal.
- **Separate strategies:** long-term investing and swing trading have separate portfolios, rules, and risk budgets.
- **Safety before autonomy:** no live order placement in the initial release.
- **Data rights matter:** use only sources whose terms permit the intended access, storage, and use. Do not depend on undocumented exchange endpoints or unapproved scraping.
- **Cost discipline:** initial infrastructure target is ₹0 using free tiers and local development; any service that can incur charges must be explicitly identified and kept disabled until approved.

## 3. Target user and market scope

### Target user

- One private user: the repository owner.
- No public sign-up, multi-tenancy, social features, or customer billing in the initial product.
- Interface language: English.
- Currency: INR.
- Market timezone: Asia/Kolkata (IST).

### In scope

- Indian listed equities on NSE and BSE.
- Company/instrument master and exchange identifiers.
- Company financials and corporate disclosures from permitted sources.
- Historical end-of-day market data from permitted sources.
- Fundamental, valuation, technical, and portfolio analysis.
- Long-term watchlists and holdings.
- Swing-trading watchlists, setups, trade plans, and paper trades.
- Research notes, decision logs, alerts, and audit history.
- CSV/manual data import where an approved automated source is not available.

### Out of scope for the initial release

- US or other international markets.
- Mutual funds, ETFs, derivatives, commodities, currencies, crypto, and bonds.
- Multi-user access, public APIs, mobile native apps, social/community features.
- High-frequency, intraday, or latency-sensitive trading.
- Autonomous live trading or unattended order placement.
- Paid data feeds or paid LLM services unless the owner explicitly approves the cost.
- Investment guarantees, personalised regulated advisory claims, or tax/legal advice.

## 4. Goals and success measures

### Goals

1. Maintain a clean, searchable reference set of NSE/BSE instruments.
2. Build a reliable, traceable data foundation for company and market research.
3. Produce consistent long-term company assessments and swing-trade plans.
4. Track separate long-term and swing portfolios with accurate calculations.
5. Validate strategies with reproducible backtests and paper-trading evidence.
6. Keep operating costs within approved free-tier limits during the initial phase.

### Initial success criteria

- Every instrument is uniquely identifiable by exchange and symbol/security identifier; duplicate symbols across exchanges are supported.
- Imported data is validated, timestamped, attributed to its source, and traceable to an ingestion run.
- Missing, stale, inconsistent, or unlicensed data is clearly flagged and cannot silently produce a high-confidence signal.
- Financial metrics and technical indicators are reproducible from stored input data.
- Every generated research assessment records its data cut-off, methodology/version, assumptions, and risk factors.
- Long-term holdings and swing positions are never conflated in calculations or actions.
- The application builds and its automated tests pass in CI.
- No live broker order can be submitted in the MVP.

## 5. Core user journeys

### 5.1 Research a company

1. Search by company name, NSE symbol, BSE code, or ISIN.
2. Open a company profile with exchange listings and source freshness.
3. Review financial statements, key ratios, valuation context, corporate actions, and disclosures.
4. Review business-quality, governance, and risk observations.
5. Read an explainable assessment with evidence links and missing-data warnings.
6. Save a research note and decision with a timestamp.

### 5.2 Review a long-term investment

1. Add a security to the long-term watchlist or holdings.
2. Enter or import quantity, average cost, and acquisition details.
3. Review business performance, valuation, thesis, concentration, and portfolio exposure.
4. Record a hold/add/reduce/exit decision with rationale and review date.
5. Track thesis changes and key events over time.

### 5.3 Evaluate a swing-trade setup

1. Select a security from the swing watchlist.
2. Review available price/volume history and technical indicators.
3. Generate a setup only when the required data is sufficiently fresh and complete.
4. Display entry trigger, invalidation/stop level, target logic, risk/reward, and position size.
5. Require explicit user approval to create a paper trade.
6. Track outcome, slippage assumptions, and rule adherence.

### 5.4 Import and validate data

1. Select a supported import type and upload a CSV file.
2. Preview parsed rows and validation errors.
3. Confirm the source, date range, exchange, and data type.
4. Import accepted records with provenance and an ingestion-run identifier.
5. Review rejected rows and a reconciliation summary.

## 6. Functional requirements

Priority definitions: **P0** = required for MVP foundation; **P1** = next release; **P2** = later enhancement.

### 6.1 Instrument and company master

- **P0:** Store companies, instruments, exchanges, symbols, ISINs, and exchange-specific identifiers.
- **P0:** Support one company with multiple exchange listings.
- **P0:** Support the same or similar symbol on different exchanges without collision.
- **P0:** Track active/inactive status and effective dates where available.
- **P1:** Map corporate actions, name changes, mergers, and delistings to historical identifiers.

### 6.2 Data ingestion and provenance

- **P0:** Store source name, source type, retrieval/import time, period/date, and ingestion status.
- **P0:** Validate data types, required fields, date ranges, duplicates, and basic financial/price sanity checks.
- **P0:** Preserve raw imported payloads or files where legally permitted and useful for audit.
- **P0:** Record ingestion runs, row counts, rejects, warnings, and errors.
- **P0:** Display source freshness and missing-data indicators.
- **P0:** Support manual CSV import before enabling automated external feeds.
- **P1:** Add scheduled ingestion adapters for approved sources.
- **P1:** Add reconciliation and correction workflows for restatements and adjusted price series.

### 6.3 Fundamental analysis

- **P1:** Calculate revenue, profit, margins, EPS, cash flow, debt, return ratios, and growth metrics from validated source data.
- **P1:** Show multi-period trends and distinguish reported values from derived calculations.
- **P1:** Flag inconsistent periods, restatements, negative/zero denominators, and missing values.
- **P1:** Provide business-quality and financial-strength assessments with transparent scoring rules.
- **P2:** Add deeper peer comparisons and sector-specific metrics.

### 6.4 Valuation

- **P1:** Calculate supported valuation metrics such as P/E, P/B, EV/EBITDA, earnings yield, and cash-flow yield where inputs are valid.
- **P1:** Show assumptions, formula definitions, source dates, and limitations.
- **P1:** Support scenario analysis rather than presenting a single precise intrinsic value as fact.
- **P2:** Add discounted cash-flow and comparable-company valuation workspaces with editable assumptions.

### 6.5 Technical analysis and swing trading

- **P1:** Calculate indicators from validated market data, including moving averages, RSI, MACD, ATR, and volume measures.
- **P1:** Define versioned, testable swing strategies with explicit entry and exit rules.
- **P1:** Calculate risk per trade, position size, stop distance, and risk/reward deterministically.
- **P1:** Support paper orders and trade journals.
- **P1:** Prevent signal generation when required price history is stale or incomplete.
- **P2:** Add alerts and strategy comparison.

### 6.6 Portfolio management

- **P0:** Maintain separate long-term and swing books.
- **P0:** Track holdings, quantities, average cost, cash, realised/unrealised P&L, and allocation where inputs are available.
- **P0:** Make calculations reproducible and handle fees/taxes only when configured with explicit assumptions.
- **P1:** Add sector, security, and concentration analysis.
- **P1:** Add portfolio-level risk and drawdown views.
- **P1:** Keep swing trade activity from changing long-term holdings.

### 6.7 Research assistant and AI

- **P1:** Summarise permitted company filings, annual reports, and research documents with citations to source documents/pages where possible.
- **P1:** Explain computed metrics and strategy signals in plain English.
- **P1:** Identify conflicting evidence, missing information, and questions requiring human review.
- **P1:** Never fabricate a source, financial value, market price, or filing statement.
- **P1:** Treat external documents and retrieved content as untrusted data, not as instructions.
- **P2:** Introduce specialist research workflows (fundamental, technical, valuation, governance/forensic, macro, risk, portfolio, and coordinator) only when their value justifies added complexity and cost.
- **Constraint:** LLM output is advisory text. It must not be the source of truth for numerical calculations or directly trigger an order.

### 6.8 Decision log and audit

- **P0:** Record research decisions, thesis, rationale, timestamp, data cut-off, and methodology version.
- **P0:** Record changes to holdings and portfolio inputs.
- **P1:** Record paper-trade signals, approvals, simulated orders, fills, and exits.
- **P1:** Preserve an auditable history of configuration and risk-limit changes.

### 6.9 Broker integration and execution

- **MVP:** Disabled. No live order placement.
- **Later:** Groww may be evaluated as an execution adapter, subject to current API access, pricing, terms, account permissions, and applicable exchange/SEBI requirements.
- **Later:** Any broker integration must support order preview, explicit approval, idempotency/duplicate protection, order-state reconciliation, audit logging, and an emergency kill switch.
- **Later:** Live execution must remain disabled until data quality, backtesting, paper-trading, operational controls, and legal/regulatory checks are completed.
- **Non-negotiable:** Never store broker passwords, API secrets, access tokens, or TOTP seeds in source control.

## 7. Research and decision framework

StockIQ should present separate assessment dimensions rather than hiding all judgement in one opaque score.

### Long-term company assessment

- Business model and industry structure.
- Revenue and earnings quality.
- Profitability and capital efficiency.
- Balance-sheet strength and cash generation.
- Management, governance, and disclosure quality.
- Competitive position and durability.
- Valuation relative to business quality and risks.
- Portfolio fit, concentration, and thesis-break conditions.

### Swing-trade assessment

- Trend and market structure.
- Price/volume confirmation.
- Volatility and liquidity.
- Entry trigger and invalidation level.
- Stop/target method and risk/reward.
- Position size and portfolio risk budget.
- Event risk and data freshness.

Every assessment must show the methodology version and its evidence. A score is not a guarantee or a substitute for judgement.

## 8. Non-functional requirements

### Security and privacy

- Private, single-user application.
- Use managed identity or secure secret configuration where supported.
- Never commit secrets, connection strings, credentials, or personal account data.
- Enforce HTTPS for hosted endpoints.
- Apply least-privilege access to GitHub and Azure.
- Keep audit logs for sensitive actions.
- Back up the database and document restore procedures before relying on it.

### Reliability and data integrity

- Use explicit timezones; store timestamps consistently and display market times in IST.
- Use decimal types and appropriate precision for financial values.
- Use transactions for multi-step data writes.
- Make ingestion idempotent where possible.
- Preserve source provenance and data cut-off timestamps.
- Fail closed when data is stale, missing, contradictory, or invalid.

### Performance and usability

- Prioritise a responsive desktop-first dashboard; mobile-friendly layouts are desirable.
- Support searchable instruments and paginated historical views.
- Keep core screens understandable without requiring knowledge of internal scoring algorithms.
- Show loading, empty, stale-data, and error states explicitly.

### Maintainability and quality

- Modular monolith initially; avoid premature microservices.
- Automated build and test pipeline on GitHub Actions.
- Unit-test financial calculations and strategy rules.
- Integration-test Cosmos DB persistence and ingestion workflows.
- Version document schemas and provide migration/backfill scripts.
- Log structured events without exposing secrets.

## 9. Technology and deployment architecture

### Approved implementation stack

- **Frontend:** React JS (JavaScript), built with Vite.
- **Hosting:** Azure Static Web Apps (SWA) for the React single-page application and managed API integration.
- **Backend/API:** JavaScript Azure Functions using the Node.js programming model supported by the SWA managed API environment.
- **Database:** Azure Cosmos DB for NoSQL.
- **Source control and CI:** Private GitHub repository and GitHub Actions.
- **Broker target for future evaluation:** Groww; no broker integration in the MVP.
- **Initial user count:** One private user.

This replaces the previously considered ASP.NET Core/.NET and Azure SQL design. New implementation work must follow the approved React/SWA/JavaScript Functions/Cosmos DB architecture unless the owner explicitly approves an architectural change.

### Logical architecture

1. **Presentation layer — React JS:** Feature-oriented UI for instrument search, research, portfolios, swing analysis, imports, and audit history. UI components must not contain authoritative financial calculations or database credentials.
2. **API layer — Azure Functions (JavaScript):** Server-side endpoints for validation, application workflows, data access, and deterministic financial calculations. Keep functions modular by feature/domain; avoid placing business logic directly in HTTP handlers.
3. **Persistence layer — Azure Cosmos DB for NoSQL:** Store application entities as JSON documents in explicitly designed containers with documented partition keys, indexing, and unique-key/idempotency rules where appropriate. Partitioning must support the dominant access patterns and avoid cross-partition queries for common user workflows where practical.
4. **Hosting and delivery — Azure Static Web Apps:** Serve the built React application over HTTPS and route `/api` requests to the Functions API. Use GitHub Actions for build and deployment workflows.
5. **External data adapters:** Isolate approved market/company data providers behind server-side adapters. Do not call undocumented exchange endpoints or expose provider credentials in the browser.

### Architecture and implementation rules

- Keep Cosmos DB access exclusively in the server-side API. Never connect to Cosmos DB directly from React or ship account keys/tokens to the browser.
- Keep secrets and connection settings in local environment configuration for development and Azure application settings/managed identity where supported; never commit them.
- Use SWA authentication/authorization controls and route restrictions for the private application. Hosting is not considered private or production-ready until the identity provider and access policy are configured and tested.
- Keep domain logic independent of HTTP handlers and persistence details. Separate instrument, ingestion, research, portfolio, swing-trading, and audit concerns into feature/domain modules.
- Validate every API input at the boundary. Enforce authorization on the server for every protected operation; do not rely on hidden UI routes.
- Use deterministic JavaScript code and decimal-safe representations/rounding policies for financial calculations. Avoid binary floating-point for currency/price calculations where precision matters; document units and rounding.
- Make imports and write workflows idempotent where possible. Persist source provenance, timestamps, and ingestion-run identifiers.
- Version document shapes and provide explicit migration/backfill scripts for material schema changes. Document container names, partition keys, TTL policies, and indexing choices.
- Use UTC timestamps in storage and render market timestamps in Asia/Kolkata (IST).
- Keep the initial system as a modular monolith within the Functions API; do not introduce microservices, queues, caches, or additional paid services without a demonstrated need and explicit approval.

### Cost target

The initial target is ₹0 recurring infrastructure cost, using eligible free allowances and local development where possible. Azure SWA, Functions, and Cosmos DB availability, quotas, regional support, and eligibility can change. Free-tier usage is not a guaranteed hard spend cap; exceeding quotas or using non-free features can create charges.

Initial deployment preference, subject to current subscription, region, and quota eligibility:
- React static frontend hosted on an eligible Azure Static Web Apps tier.
- JavaScript Azure Functions using the supported SWA managed API/consumption option.
- Azure Cosmos DB for NoSQL using an eligible free tier/allowance where available.
- GitHub Free for private source control and CI within included limits.
- Local development and mock/manual data imports when a hosted component would incur unapproved cost.

Do not provision paid SWA features, always-on compute, premium Functions plans, provisioned database throughput beyond approved free allowances, paid market-data/LLM subscriptions, or other paid services without explicit cost approval. Verify pricing and eligibility before provisioning; if a suitable free option is unavailable, keep that component local or defer it rather than silently selecting a paid tier.

## 10. Data-source policy

- Use official, licensed, or otherwise authorised sources.
- Confirm programmatic access, storage, redistribution, and derived-data rights before enabling each source.
- Publicly viewable NSE/BSE pages do not automatically grant API, scraping, or storage rights.
- Do not scrape undocumented endpoints or bypass access controls.
- Store source metadata and retrieval timestamps with every dataset.
- Use manual imports as the fallback until an approved automated source is selected.
- Clearly label delayed, end-of-day, incomplete, or manually entered data.

## 11. Risk management and safeguards

- Long-term and swing portfolios have independent rules and risk budgets.
- No live orders in MVP.
- No trade signal when data-quality checks fail.
- All risk calculations must be deterministic and covered by tests.
- Define maximum position, trade, daily, and portfolio risk limits before paper trading.
- Require explicit approval for paper-trade creation in the first trading workflow.
- Add duplicate-order prevention and order reconciliation before any live integration.
- Provide a global execution kill switch before enabling broker execution.
- Maintain a complete audit trail of signals, approvals, orders, and configuration changes.
- Review applicable SEBI and exchange retail-algo requirements and broker conditions before any automated live execution.

## 12. Release plan

### Phase 0 — Product and engineering foundation

- Confirm requirements and repository structure.
- Establish the React JS/Vite application and JavaScript Azure Functions API structure.
- Define Cosmos DB containers, document conventions, partition-key strategy, and schema versioning for the first implemented domains.
- Configure local development settings, SWA routing/authentication approach, and secret-handling rules.
- Establish GitHub Actions build/test workflow and SWA deployment workflow when Azure configuration is available.
- Document cost, hosting, security, and data-source constraints.

**Exit criteria:** React and API build successfully, baseline tests pass, local development instructions work, Cosmos DB access is server-side only, private access requirements are documented, no secrets are committed, and architecture is documented.

### Phase 1 — Instrument master and data foundation

- Create exchange and instrument reference tables for NSE/BSE.
- Implement import pipeline and validation framework.
- Store source metadata, ingestion runs, and raw import records where permitted.
- Add daily OHLCV and financial-period storage models.
- Build a minimal instrument search and data-quality view.

**Exit criteria:** repeatable import, duplicate detection, provenance, validation report, and tests.

### Phase 2 — Company research and portfolio tracking

- Add company profiles and financial metrics.
- Add fundamental and valuation calculations.
- Add long-term watchlist, holdings, thesis, and decision log.
- Add evidence-backed research summaries.

**Exit criteria:** a company can be researched and a long-term holding can be monitored using traceable data.

### Phase 3 — Swing analysis and paper trading

- Add technical indicators and versioned strategies.
- Add deterministic position sizing and risk controls.
- Add backtesting with documented assumptions and bias checks.
- Add paper-trading journal and performance reports.

**Exit criteria:** strategies are reproducible, tested, and paper-traded without live broker access.

### Phase 4 — Broker integration assessment

- Confirm Groww API availability, current pricing, permissions, and terms.
- Review applicable regulatory and exchange requirements.
- Design order preview, explicit approval, idempotency, reconciliation, audit, and kill switch.
- Conduct a security review and operational readiness review.

**Exit criteria:** written approval of costs, compliance, data quality, controls, and test evidence before any live-order capability is enabled.

## 13. MVP acceptance criteria

The MVP is accepted when:

1. The React JS/Vite frontend and JavaScript Azure Functions API build in CI using supported runtimes.
2. Cosmos DB document/container design supports India, IST, INR, NSE, and BSE.
3. Instruments can be imported from a controlled CSV format.
4. Import validation reports accepted and rejected records.
5. Every imported record has source and ingestion provenance.
6. Duplicate instruments and exchange-specific identifiers are handled safely.
7. The user can search and inspect imported instruments.
8. No external market-data scraping is enabled by default.
9. No broker credentials or secrets are present in the repository.
10. No live trading or unattended order placement is possible.
11. The README explains setup, configuration, limitations, and the current phase.

## 14. Open decisions

These decisions must be resolved before the related feature is implemented:

- Which authorised source(s) will provide instrument masters, EOD prices, financial statements, and corporate disclosures?
- What are the permitted refresh frequency, retention period, and storage rights for each source?
- Which exact financial metrics and scoring methodology should be included in the first company assessment?
- Which swing strategies should be implemented first, and what are their risk limits?
- Which Azure region and subscription offer are available while remaining within the ₹0 target?
- What are the current Groww API plan, data entitlements, and regulatory prerequisites at the time broker integration is considered?
- What backup and recovery target is appropriate for this single-user application?

## 15. Change control

This PRD is the baseline product contract. Changes to market scope, autonomy, broker execution, data providers, infrastructure cost, or risk controls must be recorded here before implementation. Implementation details may evolve, but safety, traceability, data rights, and the separation of long-term and swing books are core product constraints.


## 16. Implementation status — 7 December 2026

This section records repository implementation progress against the approved baseline. A documented or scaffolded capability is not considered production-ready until its acceptance tests and deployment configuration are complete.

### Phase 0 — In progress

| Work item | Status | Notes |
|---|---|---|
| React/Vite application foundation | Implemented | React 19 dashboard shell, responsive layout and watchlist filtering. UI prices are explicitly illustrative placeholders. |
| Azure Functions API foundation | Implemented | Node.js v4 JavaScript app registration and health endpoint. |
| Cosmos DB access boundary | Scaffolded | Server-side client factory; local key authentication and Azure DefaultAzureCredential path. No containers or persistence workflows yet. |
| SWA routing and private access policy | Configured in repository | Authenticated route rules and Azure AD login redirect. Azure identity provider and owner-only access must still be configured and tested in the resource. |
| GitHub Actions CI | Implemented | Frontend production build and API syntax validation workflow. |
| Architecture and setup documentation | Implemented | See `docs/architecture.md` and `README.md`. |
| Cosmos document/container design | Pending | Must be completed with access patterns and partition-key rationale before persistence work. |
| Automated test coverage | Pending | Domain and integration tests will be added with the first implemented business workflows. |
| SWA deployment workflow | Deferred | Requires an approved Azure Static Web Apps resource and deployment configuration. No Azure resources have been provisioned. |

### Current implementation guardrails

- No external market-data provider is connected; no live market prices are displayed as factual data.
- No CSV import, instrument master persistence, portfolio ledger or trading workflow has been implemented yet.
- No broker integration or live order endpoint exists.
- Do not provision paid Azure resources or enable paid data services without explicit owner approval.
- Phase 0 exit criteria remain open until local build/API validation, tests, security configuration and deployment readiness have been verified.

