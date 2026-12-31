import { createServer } from "node:http";
import { createLabTarget, assertSafeLabMode } from "./app.mjs";

const HOST = "127.0.0.1";
const PORT = Number(process.env.LAB_PORT ?? 8787);
const mode = process.env.LAB_MODE ?? "secure";

assertSafeLabMode(mode, process.env);
const target = createLabTarget(mode, {
  allowInsecure: process.env.LAB_ALLOW_INSECURE_MODE === "1",
});

const server = createServer(async (incoming, outgoing) => {
  try {
    const chunks = [];
    let totalBytes = 0;

    for await (const chunk of incoming) {
      totalBytes += chunk.length;
      if (totalBytes > 16 * 1024) {
        outgoing.writeHead(413, { "content-type": "application/json", "cache-control": "no-store" });
        outgoing.end(JSON.stringify({ error: "Request body too large" }));
        return;
      }
      chunks.push(chunk);
    }

    const method = incoming.method ?? "GET";
    const url = new URL(incoming.url ?? "/", "http://" + HOST + ":" + PORT);
    const headers = new Headers();

    for (const [key, value] of Object.entries(incoming.headers)) {
      if (value !== undefined) {
        headers.set(key, Array.isArray(value) ? value.join(", ") : String(value));
      }
    }

    const request = new Request(url, {
      method,
      headers,
      ...(method === "GET" || method === "HEAD" ? {} : { body: Buffer.concat(chunks) }),
    });
    const response = await target.fetch(request);
    const responseHeaders = Object.fromEntries(response.headers.entries());
    outgoing.writeHead(response.status, responseHeaders);
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    outgoing.writeHead(500, { "content-type": "application/json", "cache-control": "no-store" });
    outgoing.end(JSON.stringify({ error: "Synthetic target internal error" }));
  }
});

server.listen(PORT, HOST, () => {
  process.stdout.write("TRACEVEIL synthetic target listening at http://" + HOST + ":" + PORT + " (" + mode + ")\n");
});

function shutdown() {
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
