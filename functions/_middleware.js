// Two small injections into HTML pages, both done here so the encrypted
// page scripts in the repo do not need to be edited or re-encrypted:
//
// 1. Master key: injects the wiki master key into every HTML page before
//    wiki-guard.js runs, so visitors are not prompted for the key on each
//    visit. The key comes from the MASTER_KEY environment variable (Pages
//    project settings). NOTE: anything injected into the page is visible in
//    the page source, so this makes the guard's encryption cosmetic only.
//    Remove the MASTER_KEY variable to restore the key prompt.
//
// 2. Stats data source (stats page only): the page currently fetches
//    data/server_stats_snapshot.json from the repo and also tries a live API
//    on the game server directly. On Cloudflare both are redirected to
//    GET /api/snapshot (latest snapshot from R2, same JSON shape), so the
//    snapshot file can leave the repo and the game-server endpoint is no
//    longer exposed to visitors. If /api/snapshot is not seeded yet, the
//    page falls back to the repo JSON file exactly as before.
const STATS_REWRITE = `<script>(function(){var f=window.fetch;if(!f)return;window.fetch=function(u,o){var s=typeof u==="string"?u:(u&&u.url)||"";if(s.indexOf("data/server_stats_snapshot.json")!==-1){return f("/api/snapshot",o).then(function(r){if(!r.ok)throw new Error("HTTP "+r.status);return r;}).catch(function(){return f(u,o);});}if(s.indexOf("/api/player-stats/wiki-snapshot")!==-1){return Promise.reject(new Error("live API disabled on Cloudflare; using /api/snapshot"));}return f(u,o);};})();</script>`;

export async function onRequest(context) {
  const response = await context.next();

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) return response;

  const scripts = [];

  const key = context.env.MASTER_KEY;
  if (key) {
    scripts.push(
      `<script>try{sessionStorage.setItem("ome_master_key",` +
        `${JSON.stringify(key)})}catch(e){}</script>`
    );
  }

  const path = new URL(context.request.url).pathname;
  if (path === "/stats" || path === "/stats.html") {
    scripts.push(STATS_REWRITE);
  }

  if (scripts.length === 0) return response;

  return new HTMLRewriter()
    .on("head", {
      element(el) {
        el.prepend(scripts.join(""), { html: true });
      },
    })
    .transform(response);
}
