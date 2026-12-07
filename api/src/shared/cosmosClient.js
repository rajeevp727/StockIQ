import { CosmosClient } from "@azure/cosmos";

let client;

export function getCosmosClient() {
  if (client) return client;

  const endpoint = process.env.COSMOS_ENDPOINT;
  const key = process.env.COSMOS_KEY;

  if (!endpoint) {
    throw new Error("COSMOS_ENDPOINT is not configured.");
  }

  // Prefer managed identity in Azure; use a key only for local development.
  if (process.env.NODE_ENV === "production" && !process.env.COSMOS_KEY) {
    throw new Error("Configure a managed-identity credential provider before enabling Cosmos DB access.");
  }
  if (!key) {
    throw new Error("COSMOS_KEY is required for local Cosmos DB development.");
  }

  client = new CosmosClient({ endpoint, key });
  return client;
}
