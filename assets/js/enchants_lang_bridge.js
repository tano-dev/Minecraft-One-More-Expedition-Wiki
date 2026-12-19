// Language bridge for Enchantment data: swaps `supported_display` and `exclusive_groups`
// labels between EN and VI based on the wiki language (default: vi).
(function () {
  var data = typeof ALL_ENCHANTMENTS !== "undefined" ? ALL_ENCHANTMENTS : (window.ALL_ENCHANTMENTS || null);
  if (!data || !data.length) return;

  var DISPLAY_VI = {
    "Fishing Rods": "Cần Câu Cá",
    "Melee Weapons": "Vũ Khí Cận Chiến",
    "Helmets": "Mũ Giáp",
    "Boots": "Ủng",
    "Bows & Crossbows": "Cung & Nỏ",
    "Armor": "Giáp",
    "Chestplates": "Áo Giáp",
    "Leggings": "Quần Giáp",
    "Pickaxes": "Cúp",
    "Tridents": "Đinh Ba",
    "Crossbows": "Nỏ",
    "All Durable Gear": "Mọi Trang Bị Có Độ Bền",
    "Bows": "Cung",
    "Elytra": "Elytra",
    "Void Pendant": "Mặt Dây Chuyền Hư Không",
    "Maces": "Chùy",
    "Wolf Armor": "Giáp Sói",
    "Swords & Melee Weapons": "Kiếm & Vũ Khí Cận Chiến",
    "Shields": "Khiên",
    "Relic Armor": "Giáp Cổ Vật",
    "Dungeon Trigger": "Kích Hoạt Hầm Ngục",
    "Diamond Swords": "Kiếm Kim Cương",
    "Swords & Maces": "Kiếm & Chùy",
    "Saddles & Mounts": "Yên & Thú Cưỡi",
    "Spears": "Giáo",
    "Swords": "Kiếm",
    "Tools & Weapons": "Công Cụ & Vũ Khí",
    "Golden Swords": "Kiếm Vàng",
    "Tools": "Công Cụ",
    "Iron Swords": "Kiếm Sắt",
    "Pickaxes, Shovels, Axes & Hoes": "Cúp, Xẻng, Rìu & Cuốc",
    "Chestplates & Leggings": "Áo Giáp & Quần Giáp",
    "Bows, Crossbows & Tridents": "Cung, Nỏ & Đinh Ba",
    "Swords & Axes": "Kiếm & Rìu",
    "Compatible Gear": "Trang Bị Tương Thích",
    "Boss Raj Gear": "Trang Bị Boss Raj",
    "Hoes": "Cuốc",
    "Happy Ghast Harnesses": "Đai Ghast Hạnh Phúc",
    "Swords, Axes & Maces": "Kiếm, Rìu & Chùy",
    "All Gear": "Mọi Trang Bị",
    "Saddles": "Yên",
    "Sticks": "Gậy",
    "Golden Axes": "Rìu Vàng",
    "Chestplates & Tools": "Áo Giáp & Công Cụ",
    "Mining Tools": "Công Cụ Khai Mỏ",
    "Netherite Axes": "Rìu Netherite",
    "Netherite Hoes": "Cuốc Netherite",
    "Echo Shards": "Mảnh Vang",
    "Stone Swords": "Kiếm Đá",
    "Helmet": "Mũ Giáp",
    "Blaze Rods": "Que Lửa",
    "All Enchantable Gear": "Mọi Trang Bị Có Thể Phù Phép",
    "Elytra & Horse Armor": "Elytra & Giáp Ngựa",
    "Boss Raj Crossbow": "Nỏ Boss Raj",
    "Mining & Harvesting Tools": "Công Cụ Khai Mỏ & Thu Hoạch",
    "Weapons (Sword, Axe, Spear, Mace, Trident) & Fishing Rods": "Vũ Khí (Kiếm, Rìu, Giáo, Chùy, Đinh Ba) & Cần Câu",
    "Saddles & Harnesses": "Yên & Đai",
    "Sticks & Flint": "Gậy & Đá Lửa",
    "Armor & Elytra": "Giáp & Elytra",
    "Metal Gear": "Trang Bị Kim Loại",
    "Netherite Swords": "Kiếm Netherite",
    "Pickaxes, Shovels, Axes, Hoes & Shears": "Cúp, Xẻng, Rìu, Cuốc & Kéo",
    "Mine Treasure Pickaxes": "Cúp Kho Báu Mỏ",
    "Swords & Shields": "Kiếm & Khiên",
    "Netherite Swords & Crossbows": "Kiếm & Nỏ Netherite",
    "Prismatic Tridents": "Đinh Ba Lăng Kính",
    "Horse Armor": "Giáp Ngựa",
    "Prismatic Pearls": "Ngọc Lăng Kính",
    "Harnesses": "Đai"
  };

  var GROUP_VI = {
    "Ultimate (Max 1/item)": "Tối Thượng (Tối đa 1/vật phẩm)",
    "Bow Arrow Effects": "Hiệu Ứng Mũi Tên Cung",
    "Cosmetic Aura": "Hào Quang Ngoại Hình",
    "Damage (Sharpness / Bane)": "Sát Thương (Sắc Bén / Diệt Trùng)",
    "Aspect (Melee Status)": "Khía (Trạng Thái Cận Chiến)",
    "Armor Protection": "Bảo Vệ Giáp",
    "Auto-Repair / Durability": "Tự Sửa Chữa / Độ Bền",
    "Crossbow Shots": "Phát Bắn Nỏ",
    "Boots Movement": "Di Chuyển Ủng",
    "Vision Curses": "Lời Nguyền Tầm Nhìn",
    "Chestplate Alloy": "Hợp Kim Áo Giáp",
    "Boots Walker": "Bước Đi Ủng",
    "Bow Infused Arrows": "Mũi Tên Truyền Năng Lượng Cung",
    "Trident / Water Aura": "Đinh Ba / Hào Quang Nước",
    "Shield": "Khiên",
    "Mace Strike": "Đòn Chùy",
    "Bow Special (Enchant+)": "Cung Đặc Biệt (Enchant+)",
    "Crossbow (Multishot / Piercing)": "Nỏ (Bắn Loạt / Xuyên Thấu)",
    "Bow (Structure Multishot/Piercing)": "Cung (Bắn Loạt/Xuyên Thấu Công Trình)",
    "Spirit Wolf": "Sói Linh Hồn",
    "Mining / Haste": "Khai Mỏ / Đào Nhanh",
    "Armor (Lifeplus / Fury / Prot)": "Giáp (Lifeplus / Fury / Prot)",
    "Reach": "Tầm Với",
    "Sword Attributes (Enchant+)": "Thuộc Tính Kiếm (Enchant+)",
    "Sword Buffs (Fire / Ice / Web)": "Cường Hóa Kiếm (Lửa / Băng / Mạng)",
    "Leggings Movement": "Di Chuyển Quần Giáp",
    "Trident (Riptide / Loyalty)": "Đinh Ba (Lướt Sóng / Trung Thành)",
    "Helmet Utility": "Tiện Ích Mũ Giáp",
    "Pacifier / Poppy": "Giảm Đau / Anh Túc",
    "Elytra": "Elytra",
    "Trident (Channeling / Gungnir)": "Đinh Ba (Dẫn Sét / Gungnir)",
    "Tool Utility (Crab Claw / Gluttony)": "Tiện Ích Công Cụ (Càng Cua / Tham Lam)",
    "Boots (Soul Speed / Traveler)": "Ủng (Tốc Độ Linh Hồn / Lữ Khách)",
    "Wither (Coated / Aspect)": "Wither (Phủ / Khía)",
    "Sword Effects (Enchant+)": "Hiệu Ứng Kiếm (Enchant+)",
    "Mining (Fortune / Silk Touch)": "Khai Mỏ (May Mắn / Chạm Lụa)",
    "Size / Height": "Kích Thước / Chiều Cao",
    "Illager / Raider Bane": "Diệt Illager / Cướp",
    "Bow (Infinity / Mending)": "Cung (Vô Hạn / Sửa Chữa)",
    "Bow (Infinity / Replenish)": "Cung (Vô Hạn / Bổ Sung)",
    "Light / Blast Protection": "Bảo Vệ Ánh Sáng / Nổ",
    "Horse Armor": "Giáp Ngựa",
    "XP Boost / Scholar": "Tăng XP / Học Giả",
    "Wolf Armor": "Giáp Sói",
    "Saddle / Mount": "Yên / Thú Cưỡi"
  };

  function currentLang() {
    try {
      return (localStorage.getItem("ome_wiki_lang") || "vi") === "en" ? "en" : "vi";
    } catch (e) {
      return "vi";
    }
  }

  function bindProp(obj, key, viValue) {
    var enValue = obj[key];
    try {
      Object.defineProperty(obj, key, {
        configurable: true,
        enumerable: true,
        get: function () { return currentLang() === "en" ? enValue : viValue; }
      });
    } catch (e) {}
  }

  data.forEach(function (item) {
    if (!item) return;
    if (typeof item.supported_display === "string" && DISPLAY_VI[item.supported_display]) {
      bindProp(item, "supported_display", DISPLAY_VI[item.supported_display]);
    }
    if (Array.isArray(item.exclusive_groups)) {
      var groupsEn = item.exclusive_groups.slice();
      var groupsVi = groupsEn.map(function (g) { return GROUP_VI[g] || g; });
      try {
        Object.defineProperty(item, "exclusive_groups", {
          configurable: true,
          enumerable: true,
          get: function () { return currentLang() === "en" ? groupsEn : groupsVi; }
        });
      } catch (e) {}
    }
  });
})();
