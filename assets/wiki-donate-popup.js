(function () {
  var STORAGE_KEY = "ome_donate_2027_dismiss_day";
  var STYLE_ID = "omeDonate2027Style";
  var MODAL_ID = "omeDonate2027Modal";

  function todayKey() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function isDismissedToday() {
    try {
      return localStorage.getItem(STORAGE_KEY) === todayKey();
    } catch (e) {
      return false;
    }
  }

  function dismissToday() {
    try {
      localStorage.setItem(STORAGE_KEY, todayKey());
    } catch (e) {}
    var el = document.getElementById(MODAL_ID);
    if (el) el.remove();
  }

  function getLang() {
    try {
      var q = new URLSearchParams(location.search).get("lang");
      if (q === "en" || q === "vi") return q;
      if (localStorage.getItem("ome_wiki_lang") === "en") return "en";
    } catch (e) {}
    return "vi";
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      "#" + MODAL_ID + "{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(4,7,14,0.78);backdrop-filter:blur(8px);animation:omeFadeIn .22s ease;}",
      "@keyframes omeFadeIn{from{opacity:0}to{opacity:1}}",
      ".ome-don-card{width:100%;max-width:740px;max-height:92vh;overflow-y:auto;background:linear-gradient(160deg,rgba(15,23,42,0.97),rgba(10,16,30,0.98));border:1px solid rgba(56,189,248,0.38);border-radius:18px;padding:22px 24px;color:#f1f5f9;box-shadow:0 24px 60px rgba(0,0,0,0.75);font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;position:relative;}",
      ".ome-don-close{position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:9px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.06);color:#cbd5e1;font-size:18px;line-height:1;cursor:pointer;}",
      ".ome-don-close:hover{background:rgba(248,113,113,0.2);color:#fff;border-color:rgba(248,113,113,0.5);}",
      ".ome-don-head{display:flex;align-items:center;gap:12px;margin-bottom:10px;padding-right:36px;}",
      ".ome-don-badge{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:999px;font-size:0.72rem;font-weight:800;background:rgba(74,222,128,0.15);border:1px solid rgba(74,222,128,0.45);color:#4ade80;margin-bottom:6px;}",
      ".ome-don-title{font-size:1.22rem;font-weight:800;color:#fff;line-height:1.25;}",
      ".ome-don-sub{font-size:0.86rem;color:#cbd5e1;line-height:1.5;margin-bottom:14px;}",
      ".ome-don-grid{display:grid;grid-template-columns:1.35fr 0.9fr;gap:16px;align-items:stretch;}",
      "@media(max-width:680px){.ome-don-grid{grid-template-columns:1fr;}}",
      ".ome-don-road{background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.09);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:10px;}",
      ".ome-don-road-title{font-size:0.84rem;font-weight:800;color:#f5c451;display:flex;align-items:center;gap:7px;}",
      ".ome-don-item{display:flex;align-items:flex-start;gap:10px;font-size:0.81rem;line-height:1.45;color:#e2e8f0;}",
      ".ome-don-item img{width:20px;height:20px;flex-shrink:0;margin-top:1px;image-rendering:pixelated;}",
      ".ome-don-qrbox{background:rgba(56,189,248,0.07);border:1px solid rgba(56,189,248,0.3);border-radius:14px;padding:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:9px;}",
      ".ome-don-qr{width:176px;max-width:100%;border-radius:10px;background:#fff;padding:6px;box-shadow:0 8px 20px rgba(0,0,0,0.4);}",
      ".ome-don-actions{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-top:16px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.08);}",
      ".ome-don-btn-primary{display:inline-flex;align-items:center;gap:7px;padding:9px 16px;border-radius:10px;font-size:0.84rem;font-weight:800;text-decoration:none;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;border:1px solid rgba(74,222,128,0.5);}",
      ".ome-don-btn-primary:hover{filter:brightness(1.08);}",
      ".ome-don-btn-later{padding:8px 14px;border-radius:10px;font-size:0.8rem;font-weight:700;background:rgba(255,255,255,0.06);color:#cbd5e1;border:1px solid rgba(255,255,255,0.14);cursor:pointer;}",
      ".ome-don-btn-later:hover{background:rgba(255,255,255,0.12);color:#fff;}"
    ].join("");
    document.head.appendChild(st);
  }

  function showPopup() {
    if (document.getElementById(MODAL_ID)) return;
    if (isDismissedToday()) return;
    try {
      var p = new URLSearchParams(location.search);
      if (p.has("donate") || location.hash === "#donate") return;
    } catch (e) {}

    injectStyles();
    var isEn = getLang() === "en";

    var copy = isEn ? {
      badge: "SERVER MAINTENANCE & 2027 ROADMAP",
      title: "Support One More Expedition into 2027!",
      sub: "Every VND contribution goes directly into keeping the server online 24/7 (no Pay-to-Win) and funding our 2027 major expansion (starting after our graduation project / with Iori & An Bùi):",
      roadTitle: "Roadmap 2027 Highlights",
      items: [
        { icon: "assets/icons/blaze_powder.png", html: "<strong>Alchemy Rework:</strong> Remove old potions — brew Gacha potions by level/time, Color-Attribute matching (Red=Combat, Gray=Mining, Purple=Enchant), Alchemy Skill & Ink Sac <code>???</code> effects." },
        { icon: "assets/icons/mc/golden_hoe.png", html: "<strong>Skyblock Farming & Cooking:</strong> Hand-harvesting with Hoes drops rare ingredients for high-tier potions, stronger fishing baits & Custom Cauldron." },
        { icon: "assets/icons/mc/ender_eye.png", html: "<strong>The Rift (Runic & Deep Blue):</strong> Timed solo/party expeditions to loot as much as possible and extract safely (deaths cost time)." },
        { icon: "assets/icons/netherite_sword.png", html: "<strong>Dark Auction & Custom Weapons:</strong> Periodic Dark Auctions + reworked Item Overlay letting players craft & customize their own weapons." }
      ],
      qrTitle: "Vietcombank QR (VND)",
      qrNote: "Scan to support server upkeep & 2027 updates (receive Prefix + Discord role).",
      btnOpen: "Open Donate Details ↗",
      btnLater: "Close (Show again tomorrow)"
    } : {
      badge: "DUY TRÌ SERVER & ROADMAP 2027",
      title: "Ủng Hộ Duy Trì & Mở Rộng Server 2027!",
      sub: "Toàn bộ tiền donate (VND) được dùng để <strong>bảo trì server 24/7</strong> (không Pay-to-Win) và phát triển <strong>Roadmap 2027</strong> <em>(triển khai sau khi xong đồ án / cùng Iori & An Bùi)</em>:",
      roadTitle: "Lộ Trình Phát Triển 2027",
      items: [
        { icon: "assets/icons/blaze_powder.png", html: "<strong>Rework Alchemy (Lọ Vương):</strong> Xóa lọ thuốc cũ — nấu thuốc Gacha theo cấp/thời gian, thuộc tính theo màu item (Đỏ=Combat, Xám=Mining, Tím=Enchant), kỹ năng Alchemy & Ink Sac hiệu ứng <code>???</code>." },
        { icon: "assets/icons/mc/golden_hoe.png", html: "<strong>Rework Farming & Cooking (Skyblock):</strong> Thu hoạch bằng cuốc rớt nguyên liệu hiếm để nấu thuốc cấp cao, làm mồi câu cá mạnh hơn & Custom Cauldron." },
        { icon: "assets/icons/mc/ender_eye.png", html: "<strong>The Rift (The Runic & Deep Blue):</strong> Đi solo/party trong thời gian giới hạn — loot tối đa và thoát về an toàn (chết sẽ bị trừ time)." },
        { icon: "assets/icons/netherite_sword.png", html: "<strong>Dark Auction & Custom Vũ Khí:</strong> Đấu giá định kỳ + Rework Item Overlay cho phép anh em tự custom vũ khí riêng." }
      ],
      qrTitle: "Quét QR Vietcombank (VND)",
      qrNote: "Mọi đóng góp đều giúp server sống khỏe qua 2027 (nhận Prefix & role Discord).",
      btnOpen: "Mở Trang Donate Chi Tiết ↗",
      btnLater: "Đóng (Hẹn ngày mai hiện lại)"
    };

    var wrap = document.createElement("div");
    wrap.id = MODAL_ID;
    wrap.innerHTML =
      '<div class="ome-don-card" role="dialog" aria-modal="true">' +
        '<button type="button" class="ome-don-close" aria-label="Close">×</button>' +
        '<div class="ome-don-badge"><img src="assets/icons/emerald.png" style="width:14px;height:14px;image-rendering:pixelated;" alt=""/> ' + copy.badge + '</div>' +
        '<div class="ome-don-head"><img src="assets/icons/emerald.png" style="width:30px;height:30px;image-rendering:pixelated;" alt=""/><div class="ome-don-title">' + copy.title + '</div></div>' +
        '<div class="ome-don-sub">' + copy.sub + '</div>' +
        '<div class="ome-don-grid">' +
          '<div class="ome-don-road">' +
            '<div class="ome-don-road-title"><img src="assets/icons/writable_book.png" style="width:16px;height:16px;image-rendering:pixelated;" alt=""/> ' + copy.roadTitle + '</div>' +
            copy.items.map(function (it) {
              return '<div class="ome-don-item"><img src="' + it.icon + '" alt=""/><div>' + it.html + '</div></div>';
            }).join("") +
          '</div>' +
          '<div class="ome-don-qrbox">' +
            '<div style="font-size:0.84rem;font-weight:800;color:#38bdf8;">' + copy.qrTitle + '</div>' +
            '<a href="main.html?donate=vnd" title="' + copy.btnOpen + '"><img class="ome-don-qr" src="assets/donate_vietcombank_qr.png" alt="Donate Vietcombank QR"/></a>' +
            '<div style="font-size:0.76rem;color:#cbd5e1;line-height:1.4;">' + copy.qrNote + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ome-don-actions">' +
          '<a class="ome-don-btn-primary" href="main.html?donate=vnd"><img src="assets/icons/emerald.png" style="width:16px;height:16px;image-rendering:pixelated;" alt=""/> ' + copy.btnOpen + '</a>' +
          '<button type="button" class="ome-don-btn-later">' + copy.btnLater + '</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(wrap);
    wrap.querySelector(".ome-don-close").addEventListener("click", dismissToday);
    wrap.querySelector(".ome-don-btn-later").addEventListener("click", dismissToday);
    wrap.addEventListener("click", function (ev) {
      if (ev.target === wrap) dismissToday();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(showPopup, 650); });
  } else {
    setTimeout(showPopup, 650);
  }
})();
