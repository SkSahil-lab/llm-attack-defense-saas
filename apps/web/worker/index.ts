export interface Env {
  // Cloudflare bindings will be added only after account and resource review.
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({
        service: "traceveil-target-api",
        status: "ok",
        stage: "foundation",
      });
    }

    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
