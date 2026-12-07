import { app } from "@azure/functions";
import { jsonResponse } from "../shared/http.js";

app.http("health", {
  methods: ["GET"],
  authLevel: "anonymous",
  route: "health",
  handler: async (_request, context) => {
    context.log("StockIQ health check requested.");
    return jsonResponse(200, {
      status: "ok",
      service: "stockiq-api",
      version: "0.1.0",
      timestamp: new Date().toISOString(),
      dataProviders: "not-configured",
    });
  },
});
