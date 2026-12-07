# StockIQ

Private, single-user research and portfolio decision-support workspace for Indian listed equities (NSE/BSE).

> **Current status:** Phase 0 engineering foundation merged. MCP1 Feature 1 (Instrument Master domain) is in progress. Market values shown in the UI are illustrative placeholders. No market-data provider is connected and no live trading capability exists.

## Technology

- React 19 + JavaScript + Vite
- Azure Static Web Apps
- Azure Functions (Node.js programming model v4)
- Azure Cosmos DB for NoSQL
- GitHub Actions

## Repository map

```text
.
├── api/src/functions/       # Azure Functions HTTP entry points
├── api/src/features/        # Feature domain/application/infrastructure modules
├── api/src/shared/          # Shared API infrastructure
├── docs/architecture.md
├── docs/mcp1-guide.md       # Numbered MCP1 feature delivery guide
├── src/                     # React application
├── .github/workflows/       # CI
├── PRD.md
└── staticwebapp.config.json
```

## Run locally

Requirements: Node.js 20+ and npm. Azure Functions Core Tools v4 is needed to run the API.

```bash
npm install
npm run dev
```

In a second terminal:

```bash
cd api
npm install
npm run check
npm test
npm start
```

Vite proxies /api to http://localhost:7071. Health check: http://localhost:7071/api/health.

## Configuration

See .env.example. Keep real values in api/local.settings.json or secure Azure application settings. Never commit credentials, Cosmos keys, broker tokens or connection strings. No database/container provisioning is performed automatically.

## Hosting and product safety

- Configure SWA identity provider and restrict access to the owner before deployment.
- NSE/BSE equities only; INR and Asia/Kolkata market timezone.
- Data providers must be authorised for programmatic access and storage.
- No live broker orders or unattended execution in the MVP.
- Provision Azure resources only after checking pricing, quotas and explicit cost approval.

See [PRD.md](PRD.md), [architecture](docs/architecture.md) and [MCP1 guide](docs/mcp1-guide.md).
