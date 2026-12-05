import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express, { type NextFunction, type Request, type Response } from "express";
import {
  calculateQuote,
  MAX_EVENT_CAPACITY,
  MISSOURI_FB_TAX_RATE,
  PACKAGES,
  PRICING_VERSION,
  QuoteValidationError,
  type QuoteRequest,
} from "@vistaglass/domain";

interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    field?: string;
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function createApp(): express.Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));

  app.use("/api", (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "vistaglass-api",
      pricingVersion: PRICING_VERSION,
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/api/catalog", (_req, res) => {
    res.json({
      pricingVersion: PRICING_VERSION,
      maxEventCapacity: MAX_EVENT_CAPACITY,
      missouriFbTaxRate: MISSOURI_FB_TAX_RATE,
      packages: PACKAGES,
    });
  });

  app.post(["/api/quote", "/api/quotes"], (req: Request, res: Response<ApiErrorBody | object>) => {
    if (!isRecord(req.body)) {
      res.status(400).json({
        error: {
          code: "INVALID_BODY",
          message: "Send a JSON object describing the proposal.",
        },
      });
      return;
    }

    try {
      const quote = calculateQuote(req.body as unknown as QuoteRequest);
      res.status(200).json({ quote });
    } catch (error) {
      if (error instanceof QuoteValidationError) {
        res.status(400).json({
          error: {
            code: error.code,
            message: error.message,
            field: error.field,
          },
        });
        return;
      }
      throw error;
    }
  });

  app.use("/api", (_req, res) => {
    res.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: "This API route does not exist.",
      },
    });
  });

  const moduleDirectory = path.dirname(fileURLToPath(import.meta.url));
  const webDist = path.resolve(moduleDirectory, "../../web/dist");
  if (existsSync(webDist)) {
    app.use(express.static(webDist, { index: false, maxAge: "1h" }));
    app.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => {
      res.sendFile(path.join(webDist, "index.html"));
    });
  }

  app.use((error: unknown, _req: Request, res: Response<ApiErrorBody>, _next: NextFunction) => {
    if (error instanceof SyntaxError) {
      res.status(400).json({
        error: {
          code: "INVALID_JSON",
          message: "The request body is not valid JSON.",
        },
      });
      return;
    }

    console.error("[vistaglass-api] unhandled error", error);
    res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "The proposal service could not complete that request.",
      },
    });
  });

  return app;
}
