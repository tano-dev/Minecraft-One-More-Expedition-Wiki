// Language bridge for Waypoint data: swaps `base_label` between EN and VI based on
// the wiki language stored by assets/wiki-lang-sync.js (default: vi).
(function () {
  var data = typeof WAYPOINTS_DATA !== "undefined" ? WAYPOINTS_DATA : null;
  if (!data || !data.length) return;

  function currentLang() {
    try {
      return (localStorage.getItem("ome_wiki_lang") || "vi") === "en" ? "en" : "vi";
    } catch (e) {
      return "vi";
    }
  }

  data.forEach(function (item) {
    if (!item || !item.base_label_vi) return;
    var labelEn = item.base_label;
    var labelVi = item.base_label_vi;
    try {
      Object.defineProperty(item, "base_label", {
        configurable: true,
        enumerable: true,
        get: function () {
          return currentLang() === "en" ? labelEn : labelVi;
        }
      });
    } catch (e) {}
  });
})();
