// Lightweight UI language bridge for static labels in page HTML.
// Elements carrying `data-ome-vi` keep their English text as the default (EN)
// and switch to the Vietnamese value when the wiki language is `vi`.
(function () {
  function currentLang() {
    try {
      return (localStorage.getItem("ome_wiki_lang") || "vi") === "en" ? "en" : "vi";
    } catch (e) {
      return "vi";
    }
  }

  function apply() {
    var lang = currentLang();
    var nodes = document.querySelectorAll("[data-ome-vi]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var vi = el.getAttribute("data-ome-vi");
      var en = el.getAttribute("data-ome-en");
      if (en === null) {
        en = el.textContent;
        el.setAttribute("data-ome-en", en);
      }
      var want = lang === "en" ? en : vi;
      if (el.textContent !== want) el.textContent = want;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply);
  } else {
    apply();
  }
  window.addEventListener("load", apply);

  // Re-apply after the page language buttons update localStorage.
  document.addEventListener("click", function (e) {
    var t = e.target;
    while (t && t !== document) {
      if (t.classList && (t.classList.contains("ome-lang-btn") || t.id === "fishLangEn" || t.id === "fishLangVi")) {
        setTimeout(apply, 0);
        setTimeout(apply, 150);
        return;
      }
      t = t.parentElement;
    }
  }, true);

  window.__omeApplyUiLang = apply;
})();
