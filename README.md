# StockIQ

Private, single-user research and portfolio decision-support workspace for Indian listed equities (NSE/BSE).

> **Current status:** Phase 0 engineering foundation. Market values shown in the UI are illustrative placeholders. No market-data provider is connected and no live trading capability exists.

## Technology

- React 19 + JavaScript + Vite
- Azure Static Web Apps
- Azure Functions (Node.js programming model v4)
- Azure Cosmos DB for NoSQL
- GitHub Actions

## Repository map

```text
.
├── api/
│   ├── src/functions/       # Azure Functions HTTP entry points
│   ├── src/shared/          # Shared API infrastructure
│   └── host.json
├── docs/
│   ├── architecture.md
│   └── phase-1-development-guide.md
├── src/                     # React application
├── .github/workflows/       # CI
├── PRD.md                   # Product requirements
└── staticwebapp.config.json # SWA routing and auth policy
```

## Run locally

Requirements: Node.js 20+ and npm. Azure Functions Core Tools v4 is needed to run the API locally.

```bash
npm install
npm run dev
```

In a second terminal:

```bash
cd api
npm install
npm start
```

The Vite development server proxies `/api` requests to `http://localhost:7071`. Health check: `http://localhost:7071/api/health`.

## Configuration

See [.env.example](.env.example). Keep real values in `api/local.settings.json` or secure Azure application settings. Never commit credentials, Cosmos keys, broker tokens or connection strings.

For local Cosmos DB access, configure `COSMOS_ENDPOINT` and `COSMOS_KEY`. In Azure, the API uses `DefaultAzureCredential`; assign the Function App's managed identity an appropriate Cosmos DB data-plane role and set `COSMOS_ENDPOINT`. No database/container provisioning is performed automatically.

## Hosting and privacy

The SWA route configuration requires authenticated access and redirects unauthenticated visitors to the Azure AD login flow. Configure the identity provider and restrict access to the owner's account in Azure before deployment. Do not treat an unconfigured SWA resource as private.

## Product and safety constraints

- NSE/BSE equities only; INR and Asia/Kolkata market timezone.
- Long-term and swing books remain separate.
- Data providers must be authorised for programmatic access and storage.
- No live broker orders, unattended execution or broker credentials in the MVP.
- Azure free-tier availability is not a guaranteed spend cap. Provision resources only after checking current pricing, quota and explicit cost approval.

See [PRD.md](PRD.md) and [docs/architecture.md](docs/architecture.md) for the baseline requirements and architecture.
