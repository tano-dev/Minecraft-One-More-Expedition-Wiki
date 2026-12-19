// GET /api/player?q=<uuid-or-name-prefix>
// Player detail lookup against D1. Exact UUID, exact name (case-insensitive),
// or name prefix returning up to 20 matches (scalars only, no detail payload).
//
// Binding: DB (D1).

function json(body, status = 200, cache = "public, max-age=60, s-maxage=300") {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": cache },
  });
}

const SCALARS =
  "uuid, name, last_seen_ms, updated_at, balance, earned_total, spent_total, " +
  "tx_count, playtime_hours, mined_total, mob_kills, deaths, advancements_done, " +
  "fishing_level, fish_caught, treasure_chests, christmas_tokens, bell_rings";

export async function onRequestGet({ request, env }) {
  const q = (new URL(request.url).searchParams.get("q") || "").trim();
  if (!q) return json({ ok: false, error: "missing q" }, 400, "no-store");

  // Exact match (UUID or full name) -> full detail.
  const exact = await env.DB
    .prepare(`SELECT ${SCALARS}, detail_json FROM players WHERE uuid = ?1 OR name_lower = ?2 LIMIT 1`)
    .bind(q, q.toLowerCase())
    .first();

  if (exact) {
    const { detail_json, ...scalars } = exact;
    let detail = {};
    try { detail = JSON.parse(detail_json || "{}"); } catch { /* keep {} */ }
    return json({ ok: true, player: { ...scalars, detail } });
  }

  // Prefix search for the search box (uses the name_lower index).
  const like = q.toLowerCase().replace(/[%_\\]/g, "\\$&") + "%";
  const { results } = await env.DB
    .prepare(`SELECT ${SCALARS} FROM players WHERE name_lower LIKE ?1 ESCAPE '\\' ORDER BY name_lower LIMIT 20`)
    .bind(like)
    .all();

  return json({ ok: true, matches: results || [] });
}
