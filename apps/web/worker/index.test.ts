import { describe, expect, it } from "vitest";
import worker from "./index";

describe("TRACEVEIL target Worker", () => {
  it("returns a minimal health response for GET /api/health", async () => {
    const response = await worker.fetch(new Request("https://traceveil.local/api/health"));

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    await expect(response.json()).resolves.toEqual({
      service: "traceveil-target-api",
      status: "ok",
      stage: "foundation",
    });
  });

  it("does not expose an unimplemented API route", async () => {
    const response = await worker.fetch(new Request("https://traceveil.local/api/private"));

    expect(response.status).toBe(404);
    await expect(response.text()).resolves.toBe("Not found");
  });

  it("does not accept non-GET requests on the health route", async () => {
    const response = await worker.fetch(
      new Request("https://traceveil.local/api/health", { method: "POST" }),
    );

    expect(response.status).toBe(404);
  });
});
