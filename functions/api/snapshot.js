// GET /api/snapshot
// Serves the latest full stats snapshot from R2 (latest.json.gz, written by
// POST /api/archive every 5 minutes) so the existing stats page can keep
// consuming the exact same JSON shape it used to load from
// data/server_stats_snapshot.json in the repo.
//
// The stored bytes are gzip, but they are DECOMPRESSED here and returned as
// plain JSON. Returning pre-gzipped bytes with a manual content-encoding
// proved unreliable behind the edge cache: some cached variants were
// re-compressed (double gzip) or lost the header, and browsers then fed raw
// gzip to JSON.parse. Plain JSON lets Cloudflare apply exactly one layer of
// compression itself, so reloads always parse.
//
// Abuse / quota protection:
//   * Cache API entry per colo, s-maxage=300 (the snapshot cadence) +
//     stale-while-revalidate, so repeated reloads are served from edge cache
//     without invoking this Function or reading R2.
//   * ETag + If-None-Match -> 304 with no body for revalidating clients.
//   * Cache key is fixed (query strings ignored), so cache-busting query
//     params cannot force origin/R2 reads.
//
// Binding: SNAPSHOT_R2 (R2 bucket, private).

export async function onRequestGet({ request, env, waitUntil }) {
  if (!env.SNAPSHOT_R2) {
    return json({ ok: false, error: "R2 binding SNAPSHOT_R2 not configured" }, 500);
  }

  const cache = caches.default;
  const cacheKey = new Request(new URL("/api/snapshot", request.url), { method: "GET" });
  const hit = await cache.match(cacheKey);
  if (hit) return withEtag(request, hit);

  const object = await env.SNAPSHOT_R2.get("latest.json.gz");
  if (!object) {
    // Nothing archived yet (before the first push). The stats page falls
    // back to the repo JSON file while this returns 503.
    return json({ ok: false, error: "no snapshot yet" }, 503);
  }

  const plain = object.body.pipeThrough(new DecompressionStream("gzip"));
  const response = new Response(plain, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
      ...(object.httpEtag ? { etag: object.httpEtag } : {}),
    },
  });
  waitUntil(cache.put(cacheKey, response.clone()));
  return withEtag(request, response);
}

function withEtag(request, response) {
  const etag = response.headers.get("etag");
  const inm = request.headers.get("if-none-match");
  if (etag && inm && inm.split(",").map((s) => s.trim()).includes(etag)) {
    return new Response(null, {
      status: 304,
      headers: {
        etag,
        "cache-control": response.headers.get("cache-control") || "public, max-age=60",
      },
    });
  }
  return response;
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
