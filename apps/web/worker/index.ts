import { createAuth } from "./auth";

export interface Env {
  DB?: D1Database;
  BETTER_AUTH_SECRET?: string;
  BETTER_AUTH_URL?: string;
}

const unavailable = () =>
  Response.json(
    { error: "Authentication service is not configured" },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health" && request.method === "GET") {
      return Response.json({
        service: "traceveil-target-api",
        status: "ok",
        stage: "identity-foundation",
      });
    }

    if (url.pathname === "/api/auth" || url.pathname.startsWith("/api/auth/")) {
      if (!env.DB || !env.BETTER_AUTH_SECRET || !env.BETTER_AUTH_URL) {
        return unavailable();
      }
      return createAuth(env).handler(request);
    }

    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
