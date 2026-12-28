const UPSTREAM = "https://poe.kakaogames.com";
const ALLOWED_ORIGIN = "https://shiyoung81-bit.github.io";

function cors(origin) {
  const allowed = origin === ALLOWED_ORIGIN;
  return {
    "Access-Control-Allow-Origin": allowed ? origin : ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const headers = cors(origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }
    if (origin && origin !== ALLOWED_ORIGIN) {
      return new Response(JSON.stringify({ error: "Origin not allowed" }), {
        status: 403, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" }
      });
    }
    if (!["GET", "POST"].includes(request.method) ||
        !url.pathname.startsWith("/api/trade2/") ||
        url.pathname.includes("..")) {
      return new Response(JSON.stringify({ error: "Unsupported request" }), {
        status: 400, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" }
      });
    }

    const upstreamHeaders = new Headers({
      "Accept": request.headers.get("Accept") || "application/json"
    });
    const contentType = request.headers.get("Content-Type");
    if (contentType) upstreamHeaders.set("Content-Type", contentType);

    try {
      const upstream = await fetch(UPSTREAM + url.pathname + url.search, {
        method: request.method,
        headers: upstreamHeaders,
        body: request.method === "POST" ? await request.arrayBuffer() : undefined,
        redirect: "follow",
        signal: AbortSignal.timeout(20000)
      });
      const responseHeaders = new Headers(headers);
      responseHeaders.set("Content-Type", upstream.headers.get("Content-Type") || "application/json; charset=utf-8");
      responseHeaders.set("Cache-Control", "no-store");
      return new Response(upstream.body, {
        status: upstream.status,
        headers: responseHeaders
      });
    } catch (error) {
      return new Response(JSON.stringify({
        error: "Upstream request failed",
        detail: String(error && error.message || error)
      }), {
        status: 502,
        headers: { ...headers, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
      });
    }
  }
};
