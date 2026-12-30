export interface Env {
  DB?: D1Database;
  BETTER_AUTH_SECRET?: string;
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health" && request.method === "GET") {
      return Response.json({
        service: "traceveil-target-api",
        status: "ok",
        stage: "foundation",
      });
    }

    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
