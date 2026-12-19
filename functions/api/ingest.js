// POST /api/ingest  (game server / push tool only, Bearer INGEST_SECRET)
//
// Body (produced by tools/push_snapshot.py, max 40 changed players/request):
// {
//   "generated_at": "...",
//   "overview": { ... } | null,        // only on the first chunk -> KV
//   "daily":    { ... } | null,        // at most hourly -> D1 server_stats_daily
//   "players":  [ {uuid, name, ..., detail, record_hash}, ... ]
// }
//
// Bindings: DB (D1), STATS_KV (Workers KV). Secret: INGEST_SECRET.
//
// Sanity guard: the first chunk carries the overview, so it is checked
// against the overview already in KV before anything is written. A
// snapshot whose player count collapses or whose total balance jumps by
// an order of magnitude (e.g. AllayOps reading a test server's data root)
// is rejected with 422; the pusher then aborts before the R2 archive and
// does not advance its state file, so the good data stays live and the
// next correct cycle retries in full. For an intentional reset/reseed,
// send header "x-ingest-force: 1" to bypass the comparison.

const MAX_PLAYERS_PER_REQUEST = 40;

const int = (v) => Math.trunc(Number(v) || 0);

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

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ ok: false, error: "invalid json" }, 400);
  }

  const players = Array.isArray(payload.players) ? payload.players : [];
  if (players.length > MAX_PLAYERS_PER_REQUEST) {
    return json({ ok: false, error: `too many players, max ${MAX_PLAYERS_PER_REQUEST}` }, 413);
  }

  if (payload.overview && typeof payload.overview === "object"
      && request.headers.get("x-ingest-force") !== "1") {
    const server = payload.overview.server || {};
    const newCount = Number(server.players_count);
    const newBalance = Number(server.total_balance_circulation);
    if (!Number.isFinite(newCount) || newCount <= 0
        || !Number.isFinite(newBalance) || newBalance < 0) {
      return json({ ok: false, error: "overview missing players_count/total_balance_circulation" }, 422);
    }
    const existingRaw = await env.STATS_KV.get("stats:overview");
    if (existingRaw) {
      let existing = null;
      try { existing = JSON.parse(existingRaw)?.server || null; } catch { /* treat as no baseline */ }
      const oldCount = Number(existing?.players_count);
      const oldBalance = Number(existing?.total_balance_circulation);
      if (Number.isFinite(oldCount) && oldCount >= 100 && newCount < oldCount * 0.5) {
        return json({
          ok: false,
          error: `rejected: players_count ${newCount} vs existing ${oldCount} (possible wrong data source; send x-ingest-force: 1 to override)`,
        }, 422);
      }
      if (Number.isFinite(oldBalance) && oldBalance > 0
          && (newBalance > oldBalance * 10 || newBalance < oldBalance * 0.1)) {
        return json({
          ok: false,
          error: `rejected: total_balance_circulation ${newBalance} vs existing ${oldBalance} (possible wrong data source; send x-ingest-force: 1 to override)`,
        }, 422);
      }
    }
  }

  const statements = [];

  for (const p of players) {
    if (!p || typeof p.uuid !== "string" || typeof p.name !== "string") {
      return json({ ok: false, error: "player missing uuid/name" }, 400);
    }
    statements.push(
      env.DB.prepare(
        `INSERT INTO players (
           uuid, name, name_lower, last_seen_ms, updated_at, balance, earned_total,
           spent_total, tx_count, playtime_hours, mined_total, mob_kills, deaths,
           advancements_done, fishing_level, fish_caught, treasure_chests,
           christmas_tokens, bell_rings, detail_json, record_hash)
         VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?16,?17,?18,?19,?20,?21)
         ON CONFLICT(uuid) DO UPDATE SET
           name=excluded.name, name_lower=excluded.name_lower,
           last_seen_ms=excluded.last_seen_ms, updated_at=excluded.updated_at,
           balance=excluded.balance, earned_total=excluded.earned_total,
           spent_total=excluded.spent_total, tx_count=excluded.tx_count,
           playtime_hours=excluded.playtime_hours, mined_total=excluded.mined_total,
           mob_kills=excluded.mob_kills, deaths=excluded.deaths,
           advancements_done=excluded.advancements_done,
           fishing_level=excluded.fishing_level, fish_caught=excluded.fish_caught,
           treasure_chests=excluded.treasure_chests,
           christmas_tokens=excluded.christmas_tokens, bell_rings=excluded.bell_rings,
           detail_json=excluded.detail_json, record_hash=excluded.record_hash
         WHERE players.record_hash != excluded.record_hash`
      ).bind(
        p.uuid, p.name, p.name.toLowerCase(), int(p.last_seen_ms),
        String(p.updated_at || payload.generated_at || ""),
        int(p.balance), int(p.earned_total), int(p.spent_total), int(p.tx_count),
        Number(p.playtime_hours) || 0, int(p.mined_total), int(p.mob_kills),
        int(p.deaths), int(p.advancements_done), int(p.fishing_level),
        int(p.fish_caught), int(p.treasure_chests), int(p.christmas_tokens),
        int(p.bell_rings), JSON.stringify(p.detail || {}), String(p.record_hash || "")
      )
    );
  }

  if (payload.daily && typeof payload.daily.day === "string") {
    const d = payload.daily;
    statements.push(
      env.DB.prepare(
        `INSERT INTO server_stats_daily (
           day, generated_at, players_count, total_balance_circulation,
           total_playtime_hours, total_mined, total_mob_kills, total_deaths,
           total_fish_caught, total_treasure_chests, detail_json)
         VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11)
         ON CONFLICT(day) DO UPDATE SET
           generated_at=excluded.generated_at, players_count=excluded.players_count,
           total_balance_circulation=excluded.total_balance_circulation,
           total_playtime_hours=excluded.total_playtime_hours,
           total_mined=excluded.total_mined, total_mob_kills=excluded.total_mob_kills,
           total_deaths=excluded.total_deaths, total_fish_caught=excluded.total_fish_caught,
           total_treasure_chests=excluded.total_treasure_chests,
           detail_json=excluded.detail_json`
      ).bind(
        d.day, String(d.generated_at || ""), int(d.players_count),
        int(d.total_balance_circulation), Number(d.total_playtime_hours) || 0,
        int(d.total_mined), int(d.total_mob_kills), int(d.total_deaths),
        int(d.total_fish_caught), int(d.total_treasure_chests),
        JSON.stringify(d.detail || {})
      )
    );
  }

  let rowsWritten = 0;
  if (statements.length) {
    const results = await env.DB.batch(statements);
    for (const r of results) rowsWritten += r?.meta?.rows_written || 0;
  }

  // Overview + leaderboards: one KV write per snapshot (288/day, limit 1,000/day).
  let overviewWritten = false;
  if (payload.overview && typeof payload.overview === "object") {
    await env.STATS_KV.put("stats:overview", JSON.stringify(payload.overview));
    overviewWritten = true;
  }

  return json({ ok: true, players: players.length, rows_written: rowsWritten, overview_written: overviewWritten });
}
