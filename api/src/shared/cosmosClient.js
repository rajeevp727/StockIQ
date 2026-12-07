import { CosmosClient } from "@azure/cosmos";
import { DefaultAzureCredential } from "@azure/identity";

let client;

export function getCosmosClient() {
  if (client) return client;

  const endpoint = process.env.COSMOS_ENDPOINT;
  if (!endpoint) {
    throw new Error("COSMOS_ENDPOINT is not configured.");
  }

  if (process.env.NODE_ENV === "production") {
    // Azure-hosted workloads authenticate through managed identity / DefaultAzureCredential.
    client = new CosmosClient({
      endpoint,
      aadCredentials: new DefaultAzureCredential(),
    });
    return client;
  }

  const key = process.env.COSMOS_KEY;
  if (!key) {
    throw new Error("COSMOS_KEY is required for local Cosmos DB development.");
  }

  client = new CosmosClient({ endpoint, key });
  return client;
}
