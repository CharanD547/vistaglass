import type { Server } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  server = createApp().listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("No test port");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

async function postQuote(body: unknown) {
  const response = await fetch(`${baseUrl}/api/quotes`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return {
    status: response.status,
    body: (await response.json()) as Record<string, unknown>,
  };
}

describe("Vistaglass API boundary", () => {
  it("reports health and the active pricing version", async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    const body = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect(body.status).toBe("ok");
    expect(body.pricingVersion).toBe("vistaglass-prd-2026-12-04");
  });

  it("serves exactly six published packages", async () => {
    const response = await fetch(`${baseUrl}/api/catalog`);
    const body = (await response.json()) as {
      packages: Array<{ id: string }>;
      maxEventCapacity: number;
    };

    expect(response.status).toBe(200);
    expect(body.maxEventCapacity).toBe(225);
    expect(body.packages.map((pkg) => pkg.id)).toEqual([
      "elopement",
      "micro_wedding",
      "venue_only",
      "winter_promo_venue_only",
      "momentum",
      "three_day_signature",
    ]);
  });

  it("returns the authoritative flagship quote from the deterministic core", async () => {
    const { status, body } = await postQuote({
      packageId: "momentum",
      eventDate: "2027-10-16",
      guestCount: 140,
    });
    const quote = body.quote as {
      totalLowCents: number;
      totalHighCents: number;
      pricingVersion: string;
    };

    expect(status).toBe(200);
    expect(quote.totalLowCents).toBe(3_436_520);
    expect(quote.totalHighCents).toBe(3_453_264);
    expect(quote.pricingVersion).toBe("vistaglass-prd-2026-12-04");
  });

  it("rejects over-capacity requests with a structured error", async () => {
    const { status, body } = await postQuote({
      packageId: "momentum",
      eventDate: "2027-10-16",
      guestCount: 260,
    });
    const error = body.error as { code: string; message: string; field: string };

    expect(status).toBe(400);
    expect(error.code).toBe("INVALID_INTEGER");
    expect(error.field).toBe("guestCount");
    expect(error.message).toMatch(/between 1 and 225/i);
  });

  it("rejects invalid calendar dates", async () => {
    const { status, body } = await postQuote({
      packageId: "momentum",
      eventDate: "2027-02-30",
      guestCount: 140,
    });
    const error = body.error as { code: string };

    expect(status).toBe(400);
    expect(error.code).toBe("INVALID_DATE");
  });

  it("keeps the API response free of stack traces", async () => {
    const { status, body } = await postQuote({ nope: true });
    const error = body.error as { code: string };

    expect(status).toBe(400);
    expect(error.code).toBe("UNKNOWN_PACKAGE");
    expect(JSON.stringify(body)).not.toMatch(/at calculateQuote|node_modules/);
  });

  it("serves a JSON 404 for unknown API routes", async () => {
    const response = await fetch(`${baseUrl}/api/not-a-route`);
    const body = (await response.json()) as { error: { code: string } };

    expect(response.status).toBe(404);
    expect(body.error.code).toBe("NOT_FOUND");
  });
});
