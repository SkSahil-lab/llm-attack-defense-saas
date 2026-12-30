import { describe, expect, it } from "vitest";
import worker, { type Env } from "./index";

describe("TRACEVEIL target Worker", () => {
  it("returns a minimal health response for GET /api/health", async () => {
    const response = await worker.fetch(
      new Request("https://traceveil.local/api/health"),
      {} as Env,
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    await expect(response.json()).resolves.toEqual({
      service: "traceveil-target-api",
      status: "ok",
      stage: "identity-foundation",
    });
  });

  it("does not expose an unimplemented API route", async () => {
    const response = await worker.fetch(
      new Request("https://traceveil.local/api/private"),
      {} as Env,
    );
    expect(response.status).toBe(404);
    await expect(response.text()).resolves.toBe("Not found");
  });

  it("does not accept non-GET requests on the health route", async () => {
    const response = await worker.fetch(
      new Request("https://traceveil.local/api/health", { method: "POST" }),
      {} as Env,
    );
    expect(response.status).toBe(404);
  });

  it("fails closed when the auth route has no D1 binding or secret", async () => {
    const response = await worker.fetch(
      new Request("https://traceveil.local/api/auth/get-session"),
      {} as Env,
    );
    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("no-store");
    await expect(response.json()).resolves.toEqual({
      error: "Authentication service is not configured",
    });
  });
});
