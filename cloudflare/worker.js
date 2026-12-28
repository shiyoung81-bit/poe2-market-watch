const UPSTREAM = "https://poe.kakaogames.com";
const POE_NINJA = "https://poe.ninja/poe2/api/economy";
const ALLOWED_ORIGIN = "https://shiyoung81-bit.github.io";

function cors(origin) {
  const allowed = origin === ALLOWED_ORIGIN;
  return {
    "Access-Control-Allow-Origin": allowed ? origin : ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    const headers = cors(origin);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (origin && origin !== ALLOWED_ORIGIN) {
      return new Response(JSON.stringify({ error: "Origin not allowed" }), {
        status: 403, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" }
      });
    }

    // Public PoE2 economy data only. No trade search, account, profile, or authentication routes.
    if (url.pathname.startsWith("/api/economy/")) {
      if (request.method !== "GET") {
        return new Response(JSON.stringify({ error: "GET only" }), {
          status: 405, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" }
        });
      }
      const path = url.pathname.slice("/api/economy".length);
      if (!/^\/(leagues|exchange\/current\/overview|stash\/current\/item\/overview)$/.test(path)) {
        return new Response(JSON.stringify({ error: "Unsupported economy endpoint" }), {
          status: 404, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" }
        });
      }
      const upstreamUrl = POE_NINJA + path + url.search;
      try {
        const response = await fetch(upstreamUrl, {
          headers: {
            "Accept": "application/json",
            "User-Agent": "POE2-Market-Watch-KR/2.0 (GitHub Pages community dashboard)"
          },
          cf: { cacheTtl: 3600, cacheEverything: true }
        });
        const outHeaders = new Headers(headers);
        outHeaders.set("Content-Type", response.headers.get("Content-Type") || "application/json; charset=utf-8");
        outHeaders.set("Cache-Control", "public, max-age=300");
        return new Response(response.body, { status: response.status, headers: outHeaders });
      } catch (error) {
        return new Response(JSON.stringify({ error: "PoE Ninja request failed", detail: String(error && error.message || error) }), {
          status: 502, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" }
        });
      }
    }

    // Retain the old proxy path for compatibility, but the new dashboard does not call it.
    if (!["GET", "POST"].includes(request.method) ||
        !url.pathname.startsWith("/api/trade2/") || url.pathname.includes("..")) {
      return new Response(JSON.stringify({ error: "Unsupported request" }), {
        status: 400, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" }
      });
    }
    const upstreamHeaders = new Headers({ "Accept": request.headers.get("Accept") || "application/json" });
    const contentType = request.headers.get("Content-Type");
    if (contentType) upstreamHeaders.set("Content-Type", contentType);
    try {
      const upstream = await fetch(UPSTREAM + url.pathname + url.search, {
        method: request.method, headers: upstreamHeaders,
        body: request.method === "POST" ? await request.arrayBuffer() : undefined,
        redirect: "follow", signal: AbortSignal.timeout(20000)
      });
      const responseHeaders = new Headers(headers);
      responseHeaders.set("Content-Type", upstream.headers.get("Content-Type") || "application/json; charset=utf-8");
      responseHeaders.set("Cache-Control", "no-store");
      return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
    } catch (error) {
      return new Response(JSON.stringify({ error: "Upstream request failed", detail: String(error && error.message || error) }), {
        status: 502, headers: { ...headers, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
      });
    }
  }
};
