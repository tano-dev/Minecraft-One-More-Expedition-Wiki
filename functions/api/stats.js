// GET /api/stats
// Returns the precomputed overview + leaderboards from Workers KV.
// Edge-cached for 5 minutes (the snapshot cadence), so almost no request
// actually invokes the Function or reads KV.
//
// Binding: STATS_KV (Workers KV).

export async function onRequestGet({ env }) {
  const cached = await env.STATS_KV.get("stats:overview");
  if (!cached) {
    return new Response(JSON.stringify({ ok: false, error: "no stats yet" }), {
      status: 503,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }
  return new Response(cached, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      // s-maxage: Cloudflare edge cache. stale-while-revalidate keeps the page
      // fast even right after the 5-minute window expires.
      "cache-control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
