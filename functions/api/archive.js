// POST /api/archive  (game server / push tool only, Bearer <secret>)
// Body: gzip-compressed snapshot JSON (application/gzip), passthrough to R2.
// Headers: x-archive-day: YYYY-MM-DD (optional; also stores a daily archive copy)
//
// R2 keys:
//   latest.json.gz              overwritten every snapshot (288 PUT/day)
//   archive/YYYY-MM-DD.json.gz  one per day, lifecycle-delete after e.g. 90 days
//
// Bindings: SNAPSHOT_R2 (R2 bucket). Secret: INGEST_SECRET.
// Bucket stays private: no public r2.dev, no custom domain. Reads happen
// only through authenticated tooling or a future read Function.

const MAX_BYTES = 10 * 1024 * 1024; // snapshot is ~311 KB gzipped today

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export async function onRequestPost({ request, env }) {
  const auth = request.headers.get("authorization") || "";
  if (!env.INGEST_SECRET || auth !== `Bearer ${env.INGEST_SECRET}`) {
    return json({ ok: false, error: "unauthorized" }, 401);
  }
  if (!env.SNAPSHOT_R2) {
    return json({ ok: false, error: "R2 binding SNAPSHOT_R2 not configured" }, 500);
  }

  const length = Number(request.headers.get("content-length") || 0);
  if (length > MAX_BYTES) {
    return json({ ok: false, error: "snapshot too large" }, 413);
  }

  // Buffer once so the same bytes can go to latest + daily archive.
  // ~311 KB today; CPU cost is a memcpy, well inside the 10 ms budget.
  const body = await request.arrayBuffer();
  if (body.byteLength === 0 || body.byteLength > MAX_BYTES) {
    return json({ ok: false, error: "empty or oversized body" }, 413);
  }

  const meta = {
    httpMetadata: { contentType: "application/gzip" },
    customMetadata: { uploaded_at: new Date().toISOString() },
  };

  await env.SNAPSHOT_R2.put("latest.json.gz", body, meta);

  const day = request.headers.get("x-archive-day") || "";
  let archived = null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    archived = `archive/${day}.json.gz`;
    await env.SNAPSHOT_R2.put(archived, body, meta);
  }

  return json({ ok: true, bytes: body.byteLength, latest: "latest.json.gz", archived });
}
