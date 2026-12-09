// VOIDRUN - Central Configuration (Biomes, Power-Ups, Missions, Stages & Market)

window.VoidRun = window.VoidRun || {};

window.VoidRun.CONFIG = {
  // Fixed 9:16 Portrait Mobile Pixel-Art Resolution
  GOD_MODE: false,
  VIRTUAL_WIDTH: 216,
  VIRTUAL_HEIGHT: 384,

  // Ground layout (comfortable one-thumb mobile horizon)
  GROUND_HEIGHT: 116,

  // Knight placement & size
  PLAYER_SCREEN_X: 38,
  PLAYER_WIDTH: 16,
  PLAYER_HEIGHT: 16,

  // Physics
  GRAVITY: 820,
  JUMP_VELOCITY: -288,
  MAX_FALL_SPEED: 420,
  JUMP_BUFFER_TIME: 0.085,
  COYOTE_TIME: 0.055,

  // Stage-based difficulty (every 1000 pts = new Stage & Biome), Boss at x600, Tower at x000 (ZERO overlap!)
  STAGE_SCORE_STEP: 1000,
  BOSS_FIRST_SCORE: 600,     // First Giant Biome Boss at 600 pts
  BOSS_SCORE_STEP: 1000,     // Then 1600, 2600, 3600... (always 400 pts before each Tower!)
  BOSS_DURATION: 8.5,        // seconds to survive the dragon wave
  BOSS_REWARD_COINS: 50,     // Treasure Chest reward for surviving
  TOWER_QUEST_SCORE: 1000,   // Epic Tower Quest triggers at 1000 points!
  TOWER_QUEST_DURATION: 9.5, // seconds of Tower Guardian gauntlet before reaching Princess
  TOWER_RESCUE_REWARD: 250,  // Massive Gold reward for rescuing the Princess
  REVIVE_PRICE: 150,         // Once-per-run Second Chance cost
  START_SPEED: 112,
  SPEED_PER_STAGE: 18,
  MAX_SPEED: 225,

  // Scoring, Coins & Power-Ups
  SCORE_PER_PIXEL: 0.09,
  COIN_SIZE: 8,
  COIN_SCORE_BONUS: 5,
  POWERUP_SIZE: 10,
  POWERUP_DURATIONS: {
    magnet: 7.5,
    double: 7.0,
    slow: 4.5,
    dark: 5.5,
  },
  FURY_DURATION: 4.2,
  DASH_DURATION: 0.34,
  DASH_COOLDOWN: 4.0,
  GUARD_DURATION: 1.6,
  GUARD_COOLDOWN: 7.5,

  // Obstacles
  INITIAL_GRACE_DISTANCE: 200,
  SPIKE_WIDTH: 12,
  SPIKE_HEIGHT: 12,
  MIN_PIT_WIDTH: 28,
  MAX_PIT_WIDTH: 56,
  BAT_WIDTH: 14,
  BAT_HEIGHT: 10,
  BAT_BASE_SPEED: 26,
  BLOCK_HEIGHT: 18,
  CRUMBLE_TILE_WIDTH: 20,
  CRUMBLE_DELAY: 0.25,

  // Storage keys
  HIGH_SCORE_KEY: "voidrun_high_score_v1",
  PROFILE_KEY: "voidrun_profile_v1",
  REGISTRY_KEY: "voidrun_users_registry_v1",

  // Online Cloud Backend (Supabase REST — Global Unique Usernames & Live Friends Leaderboard)
  SUPABASE: {
    URL: "https://foawmnlpjngjmqufojun.supabase.co",
    KEY: "sb_publishable_GYVMz7fiGTEO8Ls6W2q02w_sR4iv91_",
  },

  // AdMob Rewarded Video Config (Google Official Test IDs — swap with live AdMob IDs before store publish!)
  ADMOB: {
    IS_TESTING: true,
    REWARDED_IOS: "ca-app-pub-3940256099942544/1712485313",
    REWARDED_ANDROID: "ca-app-pub-3940256099942544/5224354917",
  },

  // Daily Lucky Wheel (8 Dark-Fantasy Wedges)
  WHEEL_REWARDS: [
    { id: "g150", labelTr: "+150 Altın", labelEn: "+150 Gold", short: "150G", color: "#3b4261", kind: "gold", amount: 150 },
    { id: "shield", labelTr: "Başlangıç Kalkanı", labelEn: "Starter Shield", short: "KALKAN", color: "#1d6f8a", kind: "item", itemId: "hasShield" },
    { id: "g350", labelTr: "+350 Altın", labelEn: "+350 Gold", short: "350G", color: "#5c4218", kind: "gold", amount: 350 },
    { id: "fury", labelTr: "Öfke İksiri", labelEn: "Fury Elixir", short: "ÖFKE", color: "#8c3214", kind: "item", itemId: "hasStartFury" },
    { id: "g750", labelTr: "+750 Altın", labelEn: "+750 Gold", short: "750G", color: "#2d593e", kind: "gold", amount: 750 },
    { id: "woodchest", labelTr: "Ahşap Sandık", labelEn: "Wooden Chest", short: "SANDIK", color: "#6b3e26", kind: "chest", chestId: "wood" },
    { id: "g1200", labelTr: "+1200 Altın", labelEn: "+1200 Gold", short: "1200G", color: "#522575", kind: "gold", amount: 1200 },
    { id: "goldchest", labelTr: "Altın Sandık", labelEn: "Golden Chest", short: "ALTIN!", color: "#b5651d", kind: "chest", chestId: "gold" },
  ],

  // Roguelike Run Boons (3 Random Cards offered after each Tower Rescue!)
  RUN_BOONS: [
    { id: "gold_rain", icon: "💰", nameTr: "Altın Yağmuru", nameEn: "Gold Rain", descTr: "Bu koşuda +%35 Altın", descEn: "+35% Gold this run", effect: { coinMult: 0.35 } },
    { id: "storm_blade", icon: "⚡", nameTr: "Yıldırım Kılıcı", nameEn: "Storm Blade", descTr: "Kılıç bekleme -%25", descEn: "-25% Dash cooldown", effect: { dashCdMult: 0.75 } },
    { id: "aegis_wall", icon: "🛡️", nameTr: "Aegis Duvarı", nameEn: "Aegis Wall", descTr: "Kalkan bekleme -%25", descEn: "-25% Guard cooldown", effect: { guardCdMult: 0.75 } },
    { id: "dragon_blood", icon: "🔥", nameTr: "Ejderha Kanı", nameEn: "Dragon Blood", descTr: "Bu koşuda +%30 Skor", descEn: "+30% Score this run", effect: { scoreMult: 0.30 } },
    { id: "void_surge", icon: "🌀", nameTr: "Öfke Patlaması", nameEn: "Void Surge", descTr: "Kalkan + %60 Öfke", descEn: "Shield + 60% Fury", effect: { shield: true, furyAdd: 60 } },
    { id: "time_warp", icon: "⏳", nameTr: "Zaman Bükücü", nameEn: "Time Warp", descTr: "6sn Mıknatıs + 2x Skor", descEn: "6s Magnet + 2x Score", effect: { magnetAdd: 6, doubleAdd: 6 } },
    { id: "treasure_pact", icon: "👑", nameTr: "Hazine Yemini", nameEn: "Treasure Pact", descTr: "Anında +150 Altın", descEn: "Instant +150 Gold", effect: { instantGold: 150 } },
    { id: "immortal_aura", icon: "✨", nameTr: "Ölümsüz Aura", nameEn: "Immortal Aura", descTr: "Kalkan + 4sn Koruma", descEn: "Shield + 4s Invuln", effect: { shield: true, invulnAdd: 4 } },
  ],

  // 7 Rotating Daily Special Challenges (Same challenge worldwide each calendar day!)
  DAILY_CHALLENGES: [
    { id: "dark_run", icon: "🌑", nameTr: "Karanlık Maraton", nameEn: "Darkness Marathon", descTr: "Sürekli Karanlık Mod (3x Skor) ile 800 puana ulaş!", descEn: "Reach 800 pts under permanent 3x Darkness!", mod: "dark", goalType: "score", target: 800, rewardGold: 500, chestId: "wood" },
    { id: "meteor_run", icon: "☄️", nameTr: "Meteor Fırtınası", nameEn: "Meteor Storm", descTr: "Sürekli Meteor Yağmurunda 750 puana ulaş!", descEn: "Survive continuous Meteor Shower to 750 pts!", mod: "meteor", goalType: "score", target: 750, rewardGold: 550, chestId: null },
    { id: "turbo_run", icon: "⚡", nameTr: "Işık Hızı", nameEn: "Hyper Speed", descTr: "%35 daha hızlı başlangıçla 900 puana ulaş!", descEn: "Reach 900 pts with +35% starting speed!", mod: "fast", goalType: "score", target: 900, rewardGold: 600, chestId: null },
    { id: "gold_rush", icon: "💰", nameTr: "Altın Fırtınası", nameEn: "Gold Rush", descTr: "Altın yağmurunda tek koşuda 25 altın topla!", descEn: "Collect 25 coins in a single Gold Storm run!", mod: "goldstorm", goalType: "coins", target: 25, rewardGold: 500, chestId: null },
    { id: "shield_trial", icon: "🛡️", nameTr: "Kalkan Sınavı", nameEn: "Aegis Trial", descTr: "Meteor yağmurunda kalkanınla 650 puana ulaş!", descEn: "Reach 650 pts with Shield & Meteors!", mod: "meteor_shield", goalType: "score", target: 650, rewardGold: 550, chestId: null },
    { id: "fury_trial", icon: "🔥", nameTr: "Öfke Koşusu", nameEn: "Fury Sprint", descTr: "2x hızlı dolan Öfke ile 1000 puana ulaş!", descEn: "Reach 1000 pts with 2x faster Void Fury!", mod: "fury", goalType: "score", target: 1000, rewardGold: 650, chestId: null },
    { id: "royal_gauntlet", icon: "👑", nameTr: "Kraliyet Sınavı", nameEn: "Royal Gauntlet", descTr: "Karanlık + Hızlı koşuda 1200 puana ulaş!", descEn: "Reach 1200 pts in Fast Darkness mode!", mod: "royal", goalType: "score", target: 1200, rewardGold: 800, chestId: "gold" },
  ],

  // Promo / Gift Codes (One-time redemption per player!)
  PROMO_CODES: {
    VOID2026: { gold: 500, itemId: null, chestId: null, labelTr: "+500 Altın", labelEn: "+500 Gold" },
    KINGSGIFT: { gold: 0, itemId: null, chestId: "gold", labelTr: "Ücretsiz Altın Sandık!", labelEn: "Free Golden Chest!" },
    KNIGHT100: { gold: 300, itemId: "hasShield", chestId: null, labelTr: "+300 Altın & Başlangıç Kalkanı", labelEn: "+300 Gold & Starter Shield" },
    DARKRUN: { gold: 400, itemId: "hasStartFury", chestId: null, labelTr: "+400 Altın & Öfke İksiri", labelEn: "+400 Gold & Fury Elixir" },
    BOSSSLAYER: { gold: 250, itemId: null, chestId: "wood", labelTr: "+250 Altın & Ahşap Sandık", labelEn: "+250 Gold & Wooden Chest" },
  },

  // Expanded & Long-Term Rebalanced Market Catalog (10 Armors, 6 Pets, 4 Upgrades, 3 Items)
  SHIELD_PRICE: 450,
  CONSUMABLES: [
    { id: "hasShield", name: "Başlangıç Kalkanı", desc: "Sonraki koşuda 1 darbe korur", price: 450, color: "#4cc9f0" },
    { id: "hasStartMagnet", name: "Başlangıç Mıknatısı", desc: "Koşuya aktif mıknatısla başla", price: 350, color: "#ff595e" },
    { id: "hasStartFury", name: "Öfke İksiri", desc: "Koşuya %65 dolu Öfke ile başla", price: 550, color: "#ff8c2b" },
    { id: "hasStartDouble", name: "2x Başlangıç İksiri", desc: "Koşuya aktif 2x Skor ile başla", price: 400, color: "#52d681" },
    { id: "hasStartSlow", name: "Zaman Kum Saati", desc: "Koşuya aktif Yavaş Zamanla başla", price: 380, color: "#72efdd" },
    { id: "hasStartDark", name: "Karanlık Fener", desc: "Koşuya 3x Karanlık Modla başla", price: 480, color: "#c77dff" },
    { id: "hasHeadstart", name: "Hızlı Başlangıç", desc: "Koşuya 250 Puan + Kalkanla başla", price: 650, color: "#ffd166" },
  ],
  UPGRADES: [
    { id: "magnet", name: "Mıknatıs Süresi", desc: "Her seviye +0.15sn mıknatıs", maxLevel: 10, basePrice: 300, stepPrice: 160, color: "#ff595e" },
    { id: "double", name: "2x Skor İksiri", desc: "Her seviye +0.12sn 2x skor", maxLevel: 10, basePrice: 350, stepPrice: 180, color: "#52d681" },
    { id: "fury", name: "VOID FURY Süresi", desc: "Her seviye +0.10sn öfke modu", maxLevel: 10, basePrice: 400, stepPrice: 210, color: "#ff8c2b" },
    { id: "greed", name: "Altın Bonusu", desc: "Her seviye +%1.5 ekstra altın", maxLevel: 10, basePrice: 380, stepPrice: 195, color: "#ffd166" },
    { id: "dash", name: "Kılıç Atılımı", desc: "Her seviye -0.04sn bekleme süresi", maxLevel: 10, basePrice: 340, stepPrice: 175, color: "#4cc9f0" },
    { id: "guard", name: "Kalkan Çekme", desc: "Her seviye -0.08sn bekleme & +0.03sn süre", maxLevel: 10, basePrice: 350, stepPrice: 180, color: "#ffd166" },
    { id: "slow", name: "Yavaş Zaman", desc: "Her seviye +0.12sn yavaş zaman", maxLevel: 10, basePrice: 280, stepPrice: 150, color: "#72efdd" },
    { id: "dark", name: "Karanlık 3x", desc: "Her seviye +0.10sn karanlık 3x", maxLevel: 10, basePrice: 320, stepPrice: 170, color: "#c77dff" },
    { id: "combo", name: "Kombo Süresi", desc: "Her seviye +0.10sn kombo penceresi", maxLevel: 10, basePrice: 300, stepPrice: 160, color: "#ff4d6d" },
    { id: "boss", name: "Boss & Kule Ganimeti", desc: "Her seviye +%2 boss/kule altını", maxLevel: 10, basePrice: 420, stepPrice: 220, color: "#ffba08" },
    { id: "furygain", name: "Öfke Dolum Hızı", desc: "Her seviye +%2 hızlı öfke dolumu", maxLevel: 10, basePrice: 360, stepPrice: 185, color: "#ff5500" },
    { id: "scoreboost", name: "Skor Çarpanı", desc: "Her seviye +%1 kalıcı skor bonusu", maxLevel: 10, basePrice: 450, stepPrice: 230, color: "#90e0ef" },
    { id: "stomp", name: "Ezme & Varil Gücü", desc: "Her seviye +%2 iskelet/varil puanı", maxLevel: 10, basePrice: 290, stepPrice: 155, color: "#b87333" },
    { id: "springboost", name: "Rün Sıçrama Gücü", desc: "Her seviye rün taşından +2 puan", maxLevel: 10, basePrice: 270, stepPrice: 145, color: "#e0aaff" },
  ],
  getUpgradePrice: function (up, curLevel) {
    var lv = Math.max(1, curLevel || 1);
    return Math.round(((up.basePrice + (lv - 1) * up.stepPrice) * Math.pow(1.12, lv - 1)) / 10) * 10;
  },
  CHESTS: [
    { id: "wood", icon: "🪵", name: "Ahşap Sandık", desc: "350-1000 Altın, eşya veya +1 yükseltme", price: 600, color: "#9c6644", minGold: 350, maxGold: 1000, upCount: 1, skinChance: 0 },
    { id: "iron", icon: "⛓️", name: "Demir Sandık", desc: "750-2200 Altın, 2 eşya veya +1 yükseltme", price: 1200, color: "#7b86a6", minGold: 750, maxGold: 2200, upCount: 1, skinChance: 0 },
    { id: "gold", icon: "🏆", name: "Altın Sandık", desc: "1500-4200 Altın, tam eşya veya +2 yükseltme", price: 2200, color: "#ffd166", minGold: 1500, maxGold: 4200, upCount: 2, skinChance: 0.08 },
    { id: "void", icon: "🔮", name: "Boşluk Sandığı", desc: "2500-6800 Altın, +3 yükseltme veya Zırh/Pet", price: 3500, color: "#9d4edd", minGold: 2500, maxGold: 6800, upCount: 3, skinChance: 0.22 },
    { id: "mythic", icon: "👑", name: "Kraliyet Sandığı", desc: "4000-10000 Altın, +4 yükseltme & yüksek Zırh/Pet!", price: 5000, color: "#ff5500", minGold: 4000, maxGold: 10000, upCount: 4, skinChance: 0.38 },
  ],
  TOWER_RELICS: [
    { id: "princess", icon: "👸", name: "Prenses Aria" },
    { id: "wizard", icon: "🧙", name: "Kadim Büyücü" },
    { id: "babydragon", icon: "🐉", name: "Bebek Altın Ejder" },
    { id: "crown", icon: "👑", name: "Kayıp Kraliyet Tacı" },
    { id: "blade", icon: "⚔️", name: "Kader Kılıcı" },
    { id: "voidheart", icon: "💎", name: "Boşluğun Kalbi" },
    { id: "elfarcher", icon: "🧝", name: "Orman Okçusu" },
    { id: "grimoire", icon: "📖", name: "Yasak Büyü Kitabı" },
    { id: "phoenixegg", icon: "🥚", name: "Anka Yumurtası" },
    { id: "chalice", icon: "🏆", name: "Kutsal Zindan Kadehi" },
    { id: "paladin", icon: "🛡️", name: "Esir Paladin" },
    { id: "crystalorb", icon: "🔮", name: "Kahinin Küresi" },
    { id: "runeshield", icon: "🔰", name: "Rünlü Kalkan" },
    { id: "alchemist", icon: "🧪", name: "Usta Simyacı" },
    { id: "frostgem", icon: "❄️", name: "Buzul Mücevheri" },
    { id: "flameheart", icon: "🔥", name: "Volkan Çekirdeği" },
    { id: "shadowkey", icon: "🗝️", name: "Gölge Anahtarı" },
    { id: "starcompass", icon: "🧭", name: "Yıldız Pusulası" },
    { id: "bardlute", icon: "🎸", name: "Sihirli Ozan" },
    { id: "moonring", icon: "💍", name: "Ay Işığı Yüzüğü" },
    { id: "thunderaxe", icon: "🪓", name: "Gök Gürültüsü Baltası" },
    { id: "spiritlantern", icon: "🏮", name: "Ruh Feneri" },
    { id: "timeglass", icon: "⏳", name: "Sonsuz Kum Saati" },
    { id: "ancientscroll", icon: "📜", name: "Kraliyet Fermanı" },
    { id: "cosmicrelic", icon: "🌟", name: "Evren Mührü" },
  ],
  RANKS: [
    { id: "novice", minScore: 0, icon: "🛡️" },
    { id: "hunter", minScore: 300, icon: "⚔️" },
    { id: "slayer", minScore: 1000, icon: "🐉" },
    { id: "conqueror", minScore: 2500, icon: "🏰" },
    { id: "legend", minScore: 5000, icon: "👑" },
  ],
  DAILY_REWARDS: [
    { day: 1, icon: "💰", kind: "gold", amount: 250 },
    { day: 2, icon: "🛡️", kind: "shield_gold", amount: 150 },
    { day: 3, icon: "💰", kind: "gold", amount: 450 },
    { day: 4, icon: "🎁", kind: "chest", chestId: "wood" },
    { day: 5, icon: "💰", kind: "gold", amount: 800 },
    { day: 6, icon: "🎒", kind: "pack_gold", amount: 300 },
    { day: 7, icon: "👑", kind: "mythic_gold", chestId: "mythic", amount: 1000 },
  ],
  PETS: [
    { id: "wisp", name: "Alev Ruhu", desc: "Yakındaki altınları otomatik toplar", price: 1800, color: "#ff8c2b" },
    { id: "slime", name: "Zümrüt Balçık", desc: "İskelet ezme & varil puanına +%15", price: 2400, color: "#52d681" },
    { id: "owl", name: "Buz Baykuşu", desc: "Her 16 sn'de +8 Öfke doldurur", price: 3200, color: "#4cc9f0" },
    { id: "batpet", name: "Gölge Yarasası", desc: "Kılıç bekleme süresini 0.35sn kısaltır", price: 5000, color: "#9d4edd" },
    { id: "ghost", name: "Mavi Hayalet", desc: "Yakın geçiş kombo puanına +%20", price: 6500, color: "#72efdd" },
    { id: "drake", name: "Altın Ejdercik", desc: "Tüm altın ödüllerine +%10 bonus", price: 8500, color: "#ffd166" },
    { id: "golempet", name: "Mini Lav Golemi", desc: "Engel parçalama puanına +%20", price: 10500, color: "#ff5500" },
    { id: "fairy", name: "Zümrüt Peri", desc: "Her 38 sn'de ücretsiz Kalkan verir", price: 13000, color: "#74c69d" },
    { id: "phoenix", name: "Anka Yavrusu", desc: "Efsane: Altın çeker + 18sn'de +10 Öfke", price: 22000, color: "#ff6b1a" },
    { id: "star", name: "Kozmik Yıldız", desc: "Mitik: Altın çeker, +%15 altın & +10 Öfke", price: 30000, color: "#fff3b0" },
  ],
  TRAILS: [
    { id: "none", nameTr: "Klasik İz", nameEn: "Classic Trail", descTr: "Sade zindan toz izi", descEn: "Clean dungeon dust trail", price: 0, colors: ["#9aa6c4", "#7b86a6"] },
    { id: "ember", nameTr: "Alev İzi", nameEn: "Ember Trail", descTr: "Kızgın kor ve ateş kıvılcımları", descEn: "Blazing fire & ember sparks", price: 1200, colors: ["#ff5500", "#ff9e2c", "#ffd166"] },
    { id: "frost", nameTr: "Buz Kristali", nameEn: "Frost Crystal", descTr: "Parlayan buz ve kar taneleri", descEn: "Glittering ice & frost shards", price: 2200, colors: ["#4cc9f0", "#bde8ff", "#ffffff"] },
    { id: "void", nameTr: "Boşluk Kıvılcımı", nameEn: "Void Sparks", descTr: "Mor karanlık enerji parçacıkları", descEn: "Purple dark void energy trail", price: 3500, colors: ["#9d4edd", "#c77dff", "#ff4d94"] },
    { id: "gold", nameTr: "Altın Tozu", nameEn: "Golden Dust", descTr: "Kraliyet altın ışıltı izi", descEn: "Royal golden shimmer trail", price: 5500, colors: ["#ffb703", "#ffd166", "#fff5cc"] },
    { id: "rainbow", nameTr: "Kozmik Gökkuşağı", nameEn: "Cosmic Prism", descTr: "Mitik renk değiştiren yıldız izi", descEn: "Mythic prism starlight trail", price: 9000, colors: ["#ff595e", "#ffca3a", "#52d681", "#4cc9f0", "#c77dff"] },
  ],
  SKINS: [
    {
      id: "iron",
      name: "Demir Şövalye",
      desc: "Dengeli klasik zindan zırhı",
      price: 0,
      swatch: "#9aa6c4",
      accent: "#e04838",
      perk: {},
      palette: { s: "#9aa6c4", l: "#dce5f7", d: "#57617d", r: "#e04838", c: "#ff8c2b", e: "#ffd166", g: "#f2b632" },
    },
    {
      id: "ember",
      name: "Alev Şövalyesi",
      desc: "Pasif: Öfke +%10 hızlı dolar",
      price: 1000,
      swatch: "#3a2433",
      accent: "#ff6b1a",
      perk: { furyRate: 1.1 },
      palette: { s: "#4d3140", l: "#7a4c5e", d: "#261621", r: "#ff5500", c: "#ffd166", e: "#ff9e2c", g: "#ff7b1c" },
    },
    {
      id: "emerald",
      name: "Zümrüt Korucu",
      desc: "Pasif: Kılıç Atılımı %7 daha hızlı dolar",
      price: 2200,
      swatch: "#1b4332",
      accent: "#52d681",
      perk: { dashCdMult: 0.93 },
      palette: { s: "#2d6a4f", l: "#74c69d", d: "#1b4332", r: "#ffd166", c: "#52d681", e: "#fff3b0", g: "#f2b632" },
    },
    {
      id: "void",
      name: "Gölge Muhafız",
      desc: "Pasif: Yakın geçiş puanı +%25",
      price: 3800,
      swatch: "#4a2e7a",
      accent: "#c77dff",
      perk: { styleMult: 1.25 },
      palette: { s: "#4a3275", l: "#8c65d6", d: "#241642", r: "#b5179e", c: "#e0aaff", e: "#72efdd", g: "#c77dff" },
    },
    {
      id: "frost",
      name: "Buz Muhafızı",
      desc: "Pasif: Yavaş Zaman +%15 uzun",
      price: 5500,
      swatch: "#3b82b6",
      accent: "#90e0ef",
      perk: { slowMult: 1.15 },
      palette: { s: "#5aa9d6", l: "#caf0f8", d: "#1d4e89", r: "#00b4d8", c: "#90e0ef", e: "#ffffff", g: "#ade8f4" },
    },
    {
      id: "crimson",
      name: "Kan Şövalyesi",
      desc: "Pasif: Engel parçalama puanı +%22",
      price: 8000,
      swatch: "#660708",
      accent: "#ff4d6d",
      perk: { smashMult: 1.22 },
      palette: { s: "#a4161a", l: "#e5383b", d: "#450608", r: "#fff5cc", c: "#ff4d6d", e: "#ffd166", g: "#ffba08" },
    },
    {
      id: "royal",
      name: "Altın Hükümdar",
      desc: "Pasif: +%12 ekstra altın",
      price: 11000,
      swatch: "#e6b830",
      accent: "#2ec4b6",
      perk: { coinMult: 1.12 },
      palette: { s: "#d9a426", l: "#ffe57f", d: "#8c5e10", r: "#2ec4b6", c: "#80ffdb", e: "#ffffff", g: "#fff3b0" },
    },
    {
      id: "phantom",
      name: "Hayalet Şövalye",
      desc: "Pasif: +%25 yakın geçiş & +%8 öfke",
      price: 15000,
      swatch: "#163842",
      accent: "#72efdd",
      perk: { styleMult: 1.25, furyRate: 1.08 },
      palette: { s: "#3a7d8c", l: "#a8f5eb", d: "#163842", r: "#72efdd", c: "#ffffff", e: "#80ffdb", g: "#4cc9f0" },
    },
    {
      id: "voidlord",
      name: "Boşluk Lordu",
      desc: "Efsane: +%12 altın & +%10 öfke",
      price: 20000,
      swatch: "#1b1033",
      accent: "#ffd166",
      perk: { coinMult: 1.12, furyRate: 1.1 },
      palette: { s: "#2b194d", l: "#c77dff", d: "#100821", r: "#ffd166", c: "#ff5500", e: "#ff5992", g: "#ffd166" },
    },
    {
      id: "celestial",
      name: "Göksel Şampiyon",
      desc: "Mitik: +%18 altın & %10 hızlı kılıç",
      price: 30000,
      swatch: "#eef4ff",
      accent: "#ffd166",
      perk: { coinMult: 1.18, dashCdMult: 0.9 },
      palette: { s: "#dce5f7", l: "#ffffff", d: "#7a93c4", r: "#ffd166", c: "#4cc9f0", e: "#ffd166", g: "#fff3b0" },
    },
    {
      id: "obsidian",
      name: "Obsidyen Şövalye",
      desc: "Pasif: Engel parçalama puanı +%20",
      price: 4600,
      swatch: "#1b1d2b",
      accent: "#ff5500",
      perk: { smashMult: 1.2 },
      palette: { s: "#2b2f45", l: "#575f82", d: "#11131f", r: "#ff5500", c: "#ff8c2b", e: "#ff3b3b", g: "#ff5500" },
    },
    {
      id: "toxic",
      name: "Zehir Avcısı",
      desc: "Pasif: +%20 yakın geçiş & %6 hızlı kılıç",
      price: 6800,
      swatch: "#1f4d2e",
      accent: "#aacc00",
      perk: { styleMult: 1.2, dashCdMult: 0.94 },
      palette: { s: "#2b6e3f", l: "#80ed99", d: "#13331e", r: "#ccff33", c: "#70e000", e: "#ffff3f", g: "#80ed99" },
    },
    {
      id: "cyber",
      name: "Neon Siber",
      desc: "Pasif: Yavaş +%18 & Öfke +%8",
      price: 12500,
      swatch: "#121536",
      accent: "#00f5d4",
      perk: { slowMult: 1.18, furyRate: 1.08 },
      palette: { s: "#262b63", l: "#00f5d4", d: "#0d1029", r: "#ff006e", c: "#00bbf9", e: "#00f5d4", g: "#ff006e" },
    },
    {
      id: "dragonborn",
      name: "Ejderha Kanı",
      desc: "Pasif: +%10 altın & +%22 parçalama",
      price: 17500,
      swatch: "#590d22",
      accent: "#ffba08",
      perk: { coinMult: 1.1, smashMult: 1.22 },
      palette: { s: "#800f2f", l: "#ff4d6d", d: "#380415", r: "#ffba08", c: "#ff758f", e: "#ffd166", g: "#ffba08" },
    },
    {
      id: "solar",
      name: "Güneş Paladini",
      desc: "Efsane: +%15 altın & +%12 öfke",
      price: 25000,
      swatch: "#ff9e00",
      accent: "#fff3b0",
      perk: { coinMult: 1.15, furyRate: 1.12 },
      palette: { s: "#ff9e00", l: "#fff3b0", d: "#b35c00", r: "#ffffff", c: "#ffd166", e: "#ffffff", g: "#fff3b0" },
    },
    {
      id: "omega",
      name: "Omega Boşluk Kralı",
      desc: "FİNAL: +%20 altın, %12 hızlı kılıç, +%12 öfke",
      price: 45000,
      swatch: "#0d0221",
      accent: "#ff007f",
      perk: { coinMult: 1.2, dashCdMult: 0.88, furyRate: 1.12 },
      palette: { s: "#240046", l: "#ff4d94", d: "#080114", r: "#ffd166", c: "#00f5d4", e: "#ffd166", g: "#00f5d4" },
    },
  ],

  // Mini-Mission templates (3 active at a time, replaced on completion)
  MISSION_POOL: [
    { id: "coins_8", type: "coins", target: 8, reward: 25, label: "Tek koşuda 8 altın topla" },
    { id: "coins_18", type: "coins", target: 18, reward: 50, label: "Tek koşuda 18 altın topla" },
    { id: "stage_2", type: "stage", target: 2, reward: 60, label: "Lav Mahzeni'ne (Bölüm 2) ulaş" },
    { id: "stage_3", type: "stage", target: 3, reward: 110, label: "Boşluk Diyarı'na (Bölüm 3) ulaş" },
    { id: "stage_5", type: "stage", target: 5, reward: 200, label: "Kadim Tapınağa (Bölüm 5) ulaş" },
    { id: "duck_3", type: "duckBats", target: 3, reward: 35, label: "3 yarasanın altından eğil" },
    { id: "duck_6", type: "duckBats", target: 6, reward: 60, label: "6 yarasanın altından eğil" },
    { id: "close_4", type: "closeCalls", target: 4, reward: 40, label: "4 yakın geçiş kombosu yap" },
    { id: "power_2", type: "powerups", target: 2, reward: 35, label: "2 güçlendirme (iksir/mıknatıs) al" },
  ],

  // Permanent Achievements (Badges) with one-time Gold rewards (40 Badges)
  ACHIEVEMENTS: [
    // Biome Milestones (10)
    { id: "stage_2_arcane", icon: "🔮", name: "Büyücü Kulesi", desc: "Büyücü Kulesi'ne (Bölüm 2) ulaş", reward: 50 },
    { id: "lava_walker", icon: "🌋", name: "Lav Yürüyücüsü", desc: "Lav Mahzeni'ne (Bölüm 3) ulaş", reward: 60 },
    { id: "temple_walker", icon: "🏛️", name: "Tapınak Fatihi", desc: "Kadim Tapınağa (Bölüm 4) ulaş", reward: 90 },
    { id: "void_walker", icon: "🌌", name: "Boşluk Yolcusu", desc: "Boşluk Diyarı'na (Bölüm 6) ulaş", reward: 120 },
    { id: "stage_10_cathedral", icon: "⛪", name: "Katedral Kahramanı", desc: "Çökmüş Katedral'e (Bölüm 10) ulaş", reward: 180 },
    { id: "frost_walker", icon: "❄️", name: "Buzul Gezgini", desc: "Buzul Zindanı'na (Bölüm 15) ulaş", reward: 240 },
    { id: "stage_18_sunken", icon: "🌊", name: "Derinlik Kâşifi", desc: "Batık Harabeler'e (Bölüm 18) ulaş", reward: 300 },
    { id: "stage_21_crag", icon: "⛰️", name: "Devler Dağı", desc: "Devler Dağı'na (Bölüm 21) ulaş", reward: 360 },
    { id: "stage_24_citadel", icon: "🩸", name: "Kızıl Kale", desc: "Kızıl Kale'ye (Bölüm 24) ulaş", reward: 450 },
    { id: "stage_25_astral", icon: "🌟", name: "Yıldızlar Geçidi", desc: "Son biyom Bölüm 25'e ulaş", reward: 750 },
    // Combat, Guard, Bosses & Combos (12)
    { id: "first_dash", icon: "⚔️", name: "Kılıç Ustası", desc: "Kılıç Atılımı ile 10 engel parçala", reward: 40 },
    { id: "smash_50", icon: "💥", name: "Yıkıcı Güç", desc: "Toplam 50 engel veya ateş topu parçala", reward: 90 },
    { id: "smash_200", icon: "☄️", name: "Durdurulamaz", desc: "Toplam 200 engel veya mermi parçala", reward: 220 },
    { id: "guard_master", icon: "🛡️", name: "Kalkan Ustası", desc: "Kalkanla 10 meteor veya saldırı blokla", reward: 90 },
    { id: "guard_legend", icon: "🔰", name: "Aşılmaz Duvar", desc: "Kalkanla 40 meteor veya saldırı blokla", reward: 200 },
    { id: "boss_slayer", icon: "🐉", name: "Boss Avcısı", desc: "3 Boss dalgasından sağ çık", reward: 75 },
    { id: "boss_hunter_10", icon: "👹", name: "Ejderha Katili", desc: "10 Boss dalgasından sağ çık", reward: 180 },
    { id: "boss_hunter_25", icon: "💀", name: "Boss Hükümdarı", desc: "25 Boss dalgasından sağ çık", reward: 400 },
    { id: "parry_king", icon: "✨", name: "Karşı Saldırı", desc: "Boss'a 3 altın küre geri yansıt", reward: 65 },
    { id: "parry_god", icon: "⚡", name: "Altın Yansıtıcı", desc: "Boss'a 15 altın küre geri yansıt", reward: 190 },
    { id: "combo_master", icon: "🔥", name: "Kombo Ustası", desc: "Tek koşuda x4 komboya ulaş", reward: 50 },
    { id: "combo_god", icon: "💫", name: "Alev Dansçısı", desc: "Tek koşuda x8 komboya ulaş", reward: 150 },
    // Towers & Collection (6)
    { id: "princess_hero", icon: "👑", name: "Kraliyet Kahramanı", desc: "İlk kuleyi kurtar", reward: 100 },
    { id: "minigame_master", icon: "🎲", name: "Bulmaca Ustası", desc: "Toplam 6 kule mini oyunu kazan", reward: 120 },
    { id: "tower_15", icon: "🏰", name: "Kule Fatihi", desc: "Toplam 15 kule kurtar", reward: 260 },
    { id: "tower_collector_5", icon: "🗝️", name: "İlk Koleksiyon", desc: "5 farklı kule ödülü topla (5/25)", reward: 90 },
    { id: "tower_collector_10", icon: "💎", name: "Kule Kaşifi", desc: "10 farklı kule ödülü topla (10/25)", reward: 150 },
    { id: "tower_collector_25", icon: "🏆", name: "Efsane Koleksiyoncu", desc: "Tüm 25 kule ödülünü tamamla (25/25)", reward: 500 },
    // Market, Wealth & Progression (8)
    { id: "skin_collector_4", icon: "🧥", name: "Zırh Tutkunu", desc: "4 farklı zırha sahip ol", reward: 100 },
    { id: "skin_collector_10", icon: "🛡️", name: "Cephanelik Lordu", desc: "10 farklı zırha sahip ol", reward: 250 },
    { id: "skin_collector_all", icon: "👑", name: "Zırh Efendisi", desc: "Tüm 16 zırha sahip ol", reward: 600 },
    { id: "pet_lover_3", icon: "🐾", name: "Yoldaş Dostu", desc: "3 farklı yoldaşa sahip ol", reward: 120 },
    { id: "pet_master_all", icon: "🐉", name: "Yoldaş Efendisi", desc: "Tüm 10 yoldaşa sahip ol", reward: 500 },
    { id: "upgrade_max_1", icon: "⬆️", name: "İlk Zirve", desc: "Bir yükseltmeyi Sv.10 yap", reward: 150 },
    { id: "rich_knight", icon: "💰", name: "Hazine Avcısı", desc: "10.000 altın biriktir", reward: 100 },
    { id: "rich_king", icon: "💎", name: "Altın İmparatoru", desc: "50.000 altın biriktir", reward: 350 },
    // Runs & High Score (4)
    { id: "runner_10", icon: "🏃", name: "Zindan Koşucusu", desc: "10 koşu tamamla", reward: 60 },
    { id: "runner_50", icon: "⚡", name: "Yorulmaz Şövalye", desc: "50 koşu tamamla", reward: 180 },
    { id: "survivor_5k", icon: "🏆", name: "Boşluk Efsanesi", desc: "Tek koşuda 5.000 puana ulaş", reward: 250 },
    { id: "survivor_15k", icon: "🌠", name: "Ölümsüz Şövalye", desc: "Tek koşuda 15.000 puana ulaş", reward: 600 },
  ],

  // 3 Distinct Dungeon Biomes based on Stage
  BIOMES: {
    dungeon: {
      name: "TAŞ ZİNDAN",
      skyTop: "#090b16",
      skyBottom: "#14182b",
      farBrick: "#181d33",
      midWall: "#1f253d",
      midWallDark: "#141829",
      midWallLight: "#2a3250",
      archShadow: "#0c0f1c",
      floorTop: "#5a637d",
      floorHighlight: "#7b86a6",
      floorMid: "#363d54",
      floorSub: "#252b3d",
      floorDark: "#222738",
      floorDeep: "#121521",
      pitAbyssTop: "#090b14",
      pitAbyssBottom: "#030408",
      pitHazard: null,
      blockTop: "#8591b5",
      blockMid: "#47506b",
      blockDark: "#252b3d",
      crumbleTop: "#8a6d56",
      crumbleMid: "#5c4738",
      crumbleCrack: "#1b1410",
      torchGlowOuter: "rgba(255, 118, 28, 0.14)",
      torchGlowInner: "rgba(255, 186, 73, 0.24)",
      moteColor: "rgba(255, 209, 102, 0.24)",
    },
    lava: {
      name: "LAV MAHZENİ",
      skyTop: "#14070a",
      skyBottom: "#260d12",
      farBrick: "#2e1218",
      midWall: "#38181f",
      midWallDark: "#210c11",
      midWallLight: "#4f222b",
      archShadow: "#17070b",
      floorTop: "#6b4747",
      floorHighlight: "#915d5d",
      floorMid: "#42282a",
      floorSub: "#2e1a1c",
      floorDark: "#241214",
      floorDeep: "#17090b",
      pitAbyssTop: "#2b0909",
      pitAbyssBottom: "#120303",
      pitHazard: "#ff5514", // glowing lava at pit bottom
      blockTop: "#9c6252",
      blockMid: "#57322e",
      blockDark: "#2e1817",
      crumbleTop: "#9e6b43",
      crumbleMid: "#664026",
      crumbleCrack: "#1f0d06",
      torchGlowOuter: "rgba(255, 64, 24, 0.2)",
      torchGlowInner: "rgba(255, 152, 48, 0.3)",
      moteColor: "rgba(255, 118, 48, 0.38)",
    },
    void: {
      name: "BOŞLUK DİYARI",
      skyTop: "#090514",
      skyBottom: "#160b2e",
      farBrick: "#1e113d",
      midWall: "#27174d",
      midWallDark: "#140b2b",
      midWallLight: "#3b2373",
      archShadow: "#0c061c",
      floorTop: "#5f4c8c",
      floorHighlight: "#866ec2",
      floorMid: "#39295e",
      floorSub: "#251a40",
      floorDark: "#1c1233",
      floorDeep: "#100921",
      pitAbyssTop: "#120624",
      pitAbyssBottom: "#06020d",
      pitHazard: "#9d4edd", // glowing void energy at pit bottom
      blockTop: "#9d7ee0",
      blockMid: "#503a82",
      blockDark: "#261a45",
      crumbleTop: "#7c5896",
      crumbleMid: "#4d3363",
      crumbleCrack: "#170b21",
      torchGlowOuter: "rgba(157, 78, 221, 0.2)",
      torchGlowInner: "rgba(114, 239, 221, 0.26)",
      moteColor: "rgba(114, 239, 221, 0.34)",
    },
    frost: {
      name: "BUZUL ZİNDANI",
      skyTop: "#081424",
      skyBottom: "#122b47",
      farBrick: "#183759",
      midWall: "#1f4770",
      midWallDark: "#0e2238",
      midWallLight: "#3c74a8",
      archShadow: "#06111f",
      floorTop: "#90e0ef",
      floorHighlight: "#caf0f8",
      floorMid: "#2c648f",
      floorSub: "#1c4363",
      floorDark: "#122c45",
      floorDeep: "#091829",
      pitAbyssTop: "#091d33",
      pitAbyssBottom: "#030b14",
      pitHazard: "#4cc9f0",
      blockTop: "#90e0ef",
      blockMid: "#3578a8",
      blockDark: "#163b59",
      crumbleTop: "#7bdff2",
      crumbleMid: "#2e6d99",
      crumbleCrack: "#0b2238",
      torchGlowOuter: "rgba(76, 201, 240, 0.22)",
      torchGlowInner: "rgba(202, 240, 248, 0.3)",
      moteColor: "rgba(202, 240, 248, 0.45)",
    },
    temple: {
      name: "KADİM TAPINAK",
      skyTop: "#1a1106",
      skyBottom: "#30200b",
      farBrick: "#402b0f",
      midWall: "#543a16",
      midWallDark: "#241707",
      midWallLight: "#8a6226",
      archShadow: "#140c04",
      floorTop: "#ffd166",
      floorHighlight: "#fff3b0",
      floorMid: "#8c6518",
      floorSub: "#5e420e",
      floorDark: "#3b2807",
      floorDeep: "#1f1403",
      pitAbyssTop: "#241505",
      pitAbyssBottom: "#0d0702",
      pitHazard: "#ffba08",
      blockTop: "#ffd166",
      blockMid: "#9c701c",
      blockDark: "#4a330a",
      crumbleTop: "#f2c14e",
      crumbleMid: "#7d5814",
      crumbleCrack: "#291a04",
      torchGlowOuter: "rgba(255, 209, 102, 0.24)",
      torchGlowInner: "rgba(255, 243, 176, 0.32)",
      moteColor: "rgba(255, 220, 120, 0.42)",
    },
  },
};

// Build 25 Distinct Tower-Themed Biomes (1 Biome per 1000-pt Stage / Tower Relic!)
(function () {
  function mkB(id, name, nameEn, boss, hazard, atmo, p) {
    return {
      id: id, name: name, nameEn: nameEn, boss: boss, hazard: hazard, atmo: atmo,
      skyTop: p[0], skyBottom: p[1], farBrick: p[2], midWall: p[3], midWallDark: p[4], midWallLight: p[5], archShadow: p[6],
      floorTop: p[7], floorHighlight: p[8], floorMid: p[9], floorSub: p[10], floorDark: p[11], floorDeep: p[12],
      pitAbyssTop: p[13], pitAbyssBottom: p[14], pitHazard: p[15],
      blockTop: p[16], blockMid: p[17], blockDark: p[18],
      crumbleTop: p[19], crumbleMid: p[20], crumbleCrack: p[21],
      torchGlowOuter: p[22], torchGlowInner: p[23], moteColor: p[24],
    };
  }
  var b = window.VoidRun.CONFIG.BIOMES;
  var list = [
    // 1. Prenses Aria — Taş Zindan
    Object.assign({ id: "dungeon", nameEn: "STONE DUNGEON", boss: "dragon", hazard: null, atmo: "dust" }, b.dungeon),
    // 2. Kadim Büyücü — Büyücü Kulesi
    mkB("arcane", "BÜYÜCÜ KULESİ", "ARCANE SPIRE", "voideye", "voidbeam", "runes", [
      "#0b0824", "#181242", "#221a59", "#2c2270", "#16103d", "#45379c", "#0e0a2b",
      "#7b68ee", "#a99bff", "#43348c", "#2d2163", "#20174a", "#110b2b",
      "#130d33", "#070417", "#72efdd", "#9b87ff", "#5241a3", "#281e59",
      "#8c70d6", "#533d8f", "#1a1133", "rgba(114,239,221,0.2)", "rgba(199,125,255,0.28)", "rgba(169,155,255,0.4)",
    ]),
    // 3. Bebek Altın Ejder — Lav Mahzeni
    Object.assign({ id: "lava", nameEn: "LAVA VAULT", boss: "golem", hazard: "lavageyser", atmo: "embers" }, b.lava),
    // 4. Kayıp Kraliyet Tacı — Kadim Tapınak
    Object.assign({ id: "temple", nameEn: "ANCIENT TEMPLE", boss: "shadowking", hazard: "arrowtrap", atmo: "gold" }, b.temple),
    // 5. Kader Kılıcı — Demir Demirhane
    mkB("forge", "DEMİR DEMİRHANE", "IRON FORGE", "golem", "flamejet", "sparks", [
      "#170c0a", "#2b1612", "#381d18", "#47251f", "#24110e", "#63352c", "#1a0b09",
      "#8c6d63", "#b89588", "#573f38", "#3b2823", "#2b1c18", "#170e0c",
      "#2e0d08", "#140402", "#ff7b00", "#a68579", "#634941", "#30211d",
      "#9e6d4b", "#664228", "#241309", "rgba(255,123,0,0.24)", "rgba(255,209,102,0.34)", "rgba(255,158,44,0.45)",
    ]),
    // 6. Boşluğun Kalbi — Boşluk Diyarı
    Object.assign({ id: "void", nameEn: "VOID REALM", boss: "voideye", hazard: "voidbeam", atmo: "void" }, b.void),
    // 7. Orman Okçusu — Lanetli Orman
    mkB("forest", "LANETLİ ORMAN", "CURSED FOREST", "dragon", "arrowtrap", "leaves", [
      "#06140e", "#0e291d", "#143828", "#1c4a35", "#0d241a", "#2b6e50", "#081a12",
      "#4d8c65", "#74c69d", "#2b593e", "#1c3d2a", "#132b1d", "#09170f",
      "#0a2117", "#030d08", "#52d681", "#6eb887", "#366b4b", "#183825",
      "#7d6a4d", "#4f412e", "#1c160e", "rgba(82,214,129,0.2)", "rgba(183,228,199,0.28)", "rgba(116,198,157,0.4)",
    ]),
    // 8. Yasak Büyü Kitabı — Gölge Kütüphanesi
    mkB("library", "GÖLGE KÜTÜPHANESİ", "SHADOW LIBRARY", "shadowking", "pendulum", "runes", [
      "#140b18", "#26152e", "#331c3d", "#42254f", "#211129", "#5e3670", "#170b1c",
      "#8c5e7d", "#b882a6", "#54344a", "#382131", "#291623", "#140a11",
      "#1c0c21", "#0a040d", "#e0aaff", "#a87497", "#634057", "#301d2a",
      "#8f6b58", "#5c4235", "#1f140f", "rgba(224,170,255,0.22)", "rgba(255,209,102,0.28)", "rgba(216,180,254,0.4)",
    ]),
    // 9. Anka Yumurtası — Küller Vadisi
    mkB("caldera", "KÜLLER VADİSİ", "ASH CALDERA", "dragon", "lavageyser", "embers", [
      "#1c0d0d", "#331919", "#422222", "#522b2b", "#291414", "#733e3e", "#1c0e0e",
      "#945d5d", "#c48484", "#5c3636", "#3d2222", "#2e1818", "#170b0b",
      "#360b0b", "#170303", "#ff4d00", "#ad6e6e", "#693e3e", "#361e1e",
      "#8c7575", "#594848", "#1f1818", "rgba(255,77,0,0.24)", "rgba(255,186,8,0.32)", "rgba(255,140,66,0.44)",
    ]),
    // 10. Kutsal Zindan Kadehi — Çökmüş Katedral
    mkB("cathedral", "ÇÖKMÜŞ KATEDRAL", "SUNKEN CATHEDRAL", "shadowking", "pendulum", "gold", [
      "#0d111f", "#182038", "#212b4a", "#2b3861", "#141b33", "#41548c", "#0c1021",
      "#8d99ae", "#cbd5e1", "#525e75", "#364054", "#262e3d", "#131721",
      "#0e1426", "#05070f", "#ffd166", "#a8b4c9", "#606e87", "#2e3647",
      "#948772", "#615748", "#211d17", "rgba(255,209,102,0.22)", "rgba(255,245,204,0.32)", "rgba(255,224,130,0.38)",
    ]),
    // 11. Esir Paladin — Gümüş Hisar
    mkB("bastion", "GÜMÜŞ HİSAR", "SILVER BASTION", "frostgiant", "sawblade", "sparks", [
      "#101724", "#1d2a40", "#263754", "#31466b", "#172338", "#486599", "#0e1624",
      "#9fb3c8", "#dce5f7", "#5c7087", "#3d4d61", "#2b3747", "#141b24",
      "#101b2e", "#060b14", "#4cc9f0", "#b3c6db", "#6a8099", "#334254",
      "#8c99a8", "#596370", "#1c2026", "rgba(76,201,240,0.2)", "rgba(255,255,255,0.3)", "rgba(202,240,248,0.4)",
    ]),
    // 12. Kahinin Küresi — Ay Işığı Gölü
    mkB("moonlake", "AY IŞIĞI GÖLÜ", "MOONLIT LAKE", "voideye", "voidbeam", "stars", [
      "#050a1c", "#0b183b", "#112454", "#18316e", "#091636", "#274b9e", "#060e24",
      "#6495ed", "#a3c4ff", "#365ba8", "#223c75", "#172b57", "#0b1630",
      "#081a40", "#020817", "#72efdd", "#82b1ff", "#416cc2", "#1e376e",
      "#6f88b5", "#43567a", "#151d2e", "rgba(114,239,221,0.22)", "rgba(202,240,248,0.32)", "rgba(173,232,244,0.45)",
    ]),
    // 13. Rünlü Kalkan — Fırtına Zirvesi
    mkB("storm", "FIRTINA ZİRVESİ", "STORM PEAK", "dragon", "sawblade", "rain", [
      "#0b131e", "#162438", "#1f324d", "#284061", "#121f33", "#3b5c8a", "#0b1421",
      "#6c809a", "#a2b8d4", "#3f4f63", "#293545", "#1c2533", "#0d121a",
      "#0d1a2b", "#04080f", "#00f5d4", "#8199b8", "#4a5d75", "#243040",
      "#707d8f", "#46505e", "#171c24", "rgba(0,245,212,0.22)", "rgba(255,243,176,0.34)", "rgba(144,224,239,0.48)",
    ]),
    // 14. Usta Simyacı — Zehirli Bataklık
    mkB("marsh", "ZEHİRLİ BATAKLIK", "VENOM MARSH", "golem", "lavageyser", "bubbles", [
      "#0a1406", "#162b0d", "#1f3b13", "#294d19", "#12240a", "#3d7026", "#0b1706",
      "#70a832", "#aacc00", "#456e1d", "#2d4a11", "#1f360a", "#0f1c04",
      "#173007", "#071202", "#ccff33", "#8ac926", "#527d14", "#274007",
      "#6b7d4b", "#44522d", "#181f0e", "rgba(170,204,0,0.24)", "rgba(204,255,51,0.34)", "rgba(158,240,26,0.46)",
    ]),
    // 15. Buzul Mücevheri — Buzul Zindanı
    Object.assign({ id: "frost", nameEn: "FROST DUNGEON", boss: "frostgiant", hazard: "icicle", atmo: "snow" }, b.frost),
    // 16. Volkan Çekirdeği — Magma Çekirdeği
    mkB("magmacore", "MAGMA ÇEKİRDEĞİ", "MAGMA CORE", "golem", "lavageyser", "embers", [
      "#1f0500", "#3b0c00", "#4f1200", "#661900", "#330a00", "#8f2700", "#210600",
      "#cc5803", "#ff9505", "#7a3000", "#521e00", "#381200", "#1c0800",
      "#470e00", "#1f0400", "#ffba08", "#e85d04", "#9d3c00", "#4d1a00",
      "#a85832", "#6e351c", "#291108", "rgba(255,107,0,0.28)", "rgba(255,209,102,0.36)", "rgba(255,158,0,0.5)",
    ]),
    // 17. Gölge Anahtarı — Karanlık Mahzen
    mkB("crypt", "KARANLIK MAHZEN", "PITCH CRYPT", "shadowking", "pendulum", "ghosts", [
      "#05060a", "#0c0f17", "#121621", "#181e2e", "#0a0d14", "#252f47", "#040508",
      "#4d5870", "#7683a3", "#2c3345", "#1c212e", "#131721", "#090b12",
      "#07090f", "#020305", "#9d4edd", "#606e8c", "#353e52", "#181d29",
      "#595566", "#383542", "#121017", "rgba(157,78,221,0.2)", "rgba(199,125,255,0.28)", "rgba(160,174,192,0.35)",
    ]),
    // 18. Yıldız Pusulası — Batık Harabeler
    mkB("sunken", "BATIK HARABELER", "SUNKEN RUINS", "frostgiant", "icicle", "bubbles", [
      "#03141c", "#072836", "#0b384a", "#104961", "#06222e", "#1a6b8c", "#041821",
      "#2a9d8f", "#72efdd", "#1b6b63", "#114742", "#0b332f", "#051a18",
      "#062933", "#020f14", "#00f5d4", "#48bfe3", "#25758f", "#103a47",
      "#5c8a85", "#385955", "#122120", "rgba(0,245,212,0.22)", "rgba(128,255,219,0.32)", "rgba(114,239,221,0.45)",
    ]),
    // 19. Sihirli Ozan — Hayalet Opera
    mkB("opera", "HAYALET OPERA", "PHANTOM THEATER", "voideye", "arrowtrap", "petals", [
      "#1c0714", "#360e27", "#471434", "#5c1b44", "#2b0a1f", "#822961", "#1c0614",
      "#b5447c", "#ff75b5", "#70244a", "#4a1630", "#330d20", "#1a0510",
      "#29081b", "#12020b", "#ff4d94", "#cc5891", "#7d2e56", "#3d1429",
      "#9e637f", "#663c50", "#24121b", "rgba(255,77,148,0.24)", "rgba(255,209,102,0.32)", "rgba(255,143,191,0.45)",
    ]),
    // 20. Ay Işığı Yüzüğü — Kristal Bahçe
    mkB("crystal", "KRİSTAL BAHÇE", "CRYSTAL GARDEN", "frostgiant", "icicle", "petals", [
      "#120b24", "#221642", "#2e1e59", "#3b2770", "#1b1136", "#573ba3", "#120a26",
      "#e07be0", "#ffb3ff", "#8a4294", "#5c2a63", "#401c45", "#210d24",
      "#1c0f36", "#0a0417", "#ff99ff", "#d883ff", "#8748a8", "#442157",
      "#b382cc", "#75508a", "#261730", "rgba(255,153,255,0.24)", "rgba(114,239,221,0.32)", "rgba(240,180,255,0.48)",
    ]),
    // 21. Gök Gürültüsü Baltası — Devler Dağı
    mkB("crag", "DEVLER DAĞI", "GIANT'S CRAG", "golem", "sawblade", "ash", [
      "#141210", "#26221e", "#332e28", "#423b34", "#211d19", "#61574d", "#171411",
      "#8c7b6b", "#bdab99", "#54483e", "#383029", "#29221d", "#14100d",
      "#1f1914", "#0a0806", "#ff9f1c", "#a39180", "#615449", "#2e2721",
      "#87725c", "#574838", "#1f1912", "rgba(255,159,28,0.22)", "rgba(255,220,160,0.3)", "rgba(200,190,180,0.42)",
    ]),
    // 22. Ruh Feneri — Ruhlar Mezarlığı
    mkB("graveyard", "RUHLAR MEZARLIĞI", "SPIRIT GRAVEYARD", "shadowking", "voidbeam", "ghosts", [
      "#051214", "#0c2429", "#12333a", "#19434d", "#091d21", "#286573", "#061417",
      "#52999e", "#80ffdb", "#2d5c61", "#1d3d40", "#132b2e", "#081417",
      "#082124", "#020c0d", "#64dfdf", "#66b2b8", "#356c70", "#183638",
      "#5c7d78", "#384f4c", "#121c1b", "rgba(100,223,223,0.24)", "rgba(128,255,219,0.34)", "rgba(128,255,219,0.48)",
    ]),
    // 23. Sonsuz Kum Saati — Zaman Çölü
    mkB("desert", "ZAMAN ÇÖLÜ", "CHRONO DESERT", "dragon", "arrowtrap", "sand", [
      "#1f1408", "#3b2610", "#4f3416", "#66431d", "#33200c", "#8f602b", "#211508",
      "#d4a359", "#ffe0a3", "#8c642b", "#5e411a", "#422d10", "#211506",
      "#362009", "#170c02", "#ffd166", "#e0b36c", "#946c31", "#4a3312",
      "#c29659", "#806035", "#2b1e0d", "rgba(255,209,102,0.25)", "rgba(255,243,176,0.35)", "rgba(244,213,141,0.48)",
    ]),
    // 24. Kraliyet Fermanı — Kızıl Kale
    mkB("citadel", "KIZIL KALE", "CRIMSON CITADEL", "shadowking", "flamejet", "embers", [
      "#1a0409", "#330812", "#450c19", "#591021", "#2b060f", "#801830", "#1c040a",
      "#b5334a", "#ff5978", "#6e1a29", "#470f19", "#300910", "#170307",
      "#2e050e", "#120105", "#ff2a55", "#cc435c", "#7d2233", "#3d0d16",
      "#994d5a", "#612d36", "#210d10", "rgba(255,42,85,0.26)", "rgba(255,209,102,0.34)", "rgba(255,89,120,0.48)",
    ]),
    // 25. Evren Mührü — Yıldızlar Geçidi
    mkB("astral", "YILDIZLAR GEÇİDİ", "ASTRAL RIFT", "voideye", "voidbeam", "stars", [
      "#040214", "#0d0636", "#160c54", "#211275", "#0c062e", "#3721b3", "#05021a",
      "#72efdd", "#ffffff", "#4338ca", "#2a2087", "#1b145c", "#0c0830",
      "#0e0638", "#030114", "#ffd166", "#a78bfa", "#5b3fd4", "#281878",
      "#8093f1", "#4b5bbd", "#161c47", "rgba(114,239,221,0.28)", "rgba(255,209,102,0.38)", "rgba(255,255,255,0.58)",
    ]),
  ];
  window.VoidRun.CONFIG.BIOME_LIST = list;
  window.VoidRun.CONFIG.getBiomeForStage = function (stage) {
    var idx = (Math.max(1, stage || 1) - 1) % list.length;
    return list[idx];
  };

  // 25 UNIQUE BIOME BOSSES (1 Exclusive Custom Boss for EVERY Stage 1..25!)
  var BOSS_LIST = [
    { id: "b1_crimson_dragon", nameTr: "KIZIL EJDERHA", nameEn: "CRIMSON DRAGON", base: "dragon", auraOuter: "rgba(230,57,70,0.22)", auraInner: "rgba(255,130,30,0.28)", barColor: "#ff4500", palette: null },
    { id: "b2_archmage", nameTr: "BAŞBÜYÜCÜ MALAKOR", nameEn: "ARCHMAGE MALAKOR", base: "voideye", auraOuter: "rgba(123,104,238,0.24)", auraInner: "rgba(114,239,221,0.3)", barColor: "#7b68ee", palette: { u: "#2d2163", z: "#7b68ee", n: "#72efdd", y: "#a99bff", r: "#4cc9f0" } },
    { id: "b3_lava_golem", nameTr: "LAV GOLEMİ", nameEn: "LAVA GOLEM", base: "golem", auraOuter: "rgba(255,90,20,0.24)", auraInner: "rgba(255,158,44,0.3)", barColor: "#ff6b1a", palette: null },
    { id: "b4_anubis", nameTr: "FİRAVUN ANUBİS", nameEn: "PHARAOH ANUBIS", base: "shadowking", auraOuter: "rgba(255,209,102,0.24)", auraInner: "rgba(255,159,28,0.3)", barColor: "#ffd166", palette: { u: "#422d10", z: "#b5651d", n: "#ffd166", r: "#fff3b0", e: "#ff9f1c" } },
    { id: "b5_iron_titan", nameTr: "DEMİR TİTAN", nameEn: "IRON TITAN", base: "golem", auraOuter: "rgba(255,123,0,0.22)", auraInner: "rgba(184,149,136,0.28)", barColor: "#ff7b00", palette: { x: "#634941", r: "#a68579", f: "#ff7b00", y: "#ffd166", k: "#2b1c18" } },
    { id: "b6_void_eye", nameTr: "BOŞLUK GÖZÜ", nameEn: "VOID EYE", base: "voideye", auraOuter: "rgba(157,78,221,0.24)", auraInner: "rgba(199,125,255,0.3)", barColor: "#c77dff", palette: null },
    { id: "b7_emerald_wyvern", nameTr: "ZÜMRÜT WYVERN", nameEn: "EMERALD WYVERN", base: "dragon", auraOuter: "rgba(82,214,129,0.22)", auraInner: "rgba(116,198,157,0.28)", barColor: "#52d681", palette: { r: "#2d6a4f", x: "#1b4332", f: "#52d681", y: "#b7e4c7", n: "#95d5b2" } },
    { id: "b8_forbidden_lich", nameTr: "YASAK LİCH", nameEn: "FORBIDDEN LICH", base: "shadowking", auraOuter: "rgba(224,170,255,0.24)", auraInner: "rgba(140,94,125,0.3)", barColor: "#e0aaff", palette: { u: "#331c3d", z: "#8c5e7d", n: "#e0aaff", r: "#ffd166", e: "#ff75b5" } },
    { id: "b9_phoenix_lord", nameTr: "ANKA EJDERİ", nameEn: "PHOENIX WYRM", base: "dragon", auraOuter: "rgba(255,77,0,0.26)", auraInner: "rgba(255,209,102,0.34)", barColor: "#ff9505", palette: { r: "#ff4d00", x: "#9d0208", f: "#ffba08", y: "#fff3b0", n: "#ffd166" } },
    { id: "b10_archbishop", nameTr: "BAŞPİSKOPOS VEX", nameEn: "ARCHBISHOP VEX", base: "shadowking", auraOuter: "rgba(255,209,102,0.22)", auraInner: "rgba(203,213,225,0.28)", barColor: "#cbd5e1", palette: { u: "#262e3d", z: "#8d99ae", n: "#ffd166", r: "#ffffff", e: "#4cc9f0" } },
    { id: "b11_silver_colossus", nameTr: "GÜMÜŞ MUHAFIZ", nameEn: "SILVER COLOSSUS", base: "frostgiant", auraOuter: "rgba(220,229,247,0.24)", auraInner: "rgba(76,201,240,0.28)", barColor: "#dce5f7", palette: { a: "#dce5f7", s: "#9fb3c8", d: "#3d4d61", w: "#ffffff", e: "#ffd166" } },
    { id: "b12_lunar_oracle", nameTr: "AY KAHİNİ", nameEn: "LUNAR ORACLE", base: "voideye", auraOuter: "rgba(100,149,237,0.24)", auraInner: "rgba(114,239,221,0.3)", barColor: "#6495ed", palette: { u: "#172b57", z: "#6495ed", n: "#72efdd", y: "#ffffff", r: "#a3c4ff" } },
    { id: "b13_storm_dragon", nameTr: "YILDIRIM EJDERİ", nameEn: "STORM DRAGON", base: "dragon", auraOuter: "rgba(0,245,212,0.24)", auraInner: "rgba(255,243,176,0.3)", barColor: "#00f5d4", palette: { r: "#2b59c3", x: "#162438", f: "#00f5d4", y: "#fff3b0", n: "#4cc9f0" } },
    { id: "b14_venom_behemoth", nameTr: "ZEHİR DEVİ", nameEn: "VENOM BEHEMOTH", base: "golem", auraOuter: "rgba(170,204,0,0.24)", auraInner: "rgba(204,255,51,0.3)", barColor: "#aacc00", palette: { x: "#2d4a11", r: "#70a832", f: "#ccff33", y: "#d9ed92", k: "#162b0d" } },
    { id: "b15_frost_giant", nameTr: "BUZ DEVİ", nameEn: "FROST GIANT", base: "frostgiant", auraOuter: "rgba(76,201,240,0.24)", auraInner: "rgba(202,240,248,0.3)", barColor: "#4cc9f0", palette: null },
    { id: "b16_volcano_lord", nameTr: "VOLKAN LORDI", nameEn: "VOLCANO LORD", base: "golem", auraOuter: "rgba(255,107,0,0.28)", auraInner: "rgba(255,186,8,0.34)", barColor: "#ff5500", palette: { x: "#3b0c00", r: "#e85d04", f: "#ffba08", y: "#ffffff", k: "#1f0500" } },
    { id: "b17_shadow_king", nameTr: "GÖLGE KRALI", nameEn: "SHADOW KING", base: "shadowking", auraOuter: "rgba(157,78,221,0.24)", auraInner: "rgba(255,209,102,0.28)", barColor: "#9d4edd", palette: null },
    { id: "b18_sea_kraken", nameTr: "DENİZ KRAKENİ", nameEn: "ABYSSAL KRAKEN", base: "frostgiant", auraOuter: "rgba(0,245,212,0.24)", auraInner: "rgba(42,157,143,0.3)", barColor: "#00f5d4", palette: { a: "#2a9d8f", s: "#72efdd", d: "#0b384a", w: "#00f5d4", e: "#ffd166" } },
    { id: "b19_opera_phantom", nameTr: "OPERA HAYALETİ", nameEn: "OPERA PHANTOM", base: "voideye", auraOuter: "rgba(255,77,148,0.24)", auraInner: "rgba(255,209,102,0.3)", barColor: "#ff4d94", palette: { u: "#4a1630", z: "#b5447c", n: "#ff4d94", y: "#ffd166", r: "#ff75b5" } },
    { id: "b20_crystal_golem", nameTr: "KRİSTAL DEVİ", nameEn: "CRYSTAL TITAN", base: "frostgiant", auraOuter: "rgba(255,153,255,0.26)", auraInner: "rgba(114,239,221,0.3)", barColor: "#ff99ff", palette: { a: "#e07be0", s: "#ffb3ff", d: "#5c2a63", w: "#ffffff", e: "#72efdd" } },
    { id: "b21_crag_emperor", nameTr: "KAYA İMPARATORU", nameEn: "CRAG EMPEROR", base: "golem", auraOuter: "rgba(255,159,28,0.22)", auraInner: "rgba(189,171,153,0.28)", barColor: "#bdab99", palette: { x: "#423b34", r: "#8c7b6b", f: "#ff9f1c", y: "#fff3b0", k: "#1f1914" } },
    { id: "b22_soul_reaper", nameTr: "ÖLÜM MELEĞİ", nameEn: "SOUL REAPER", base: "shadowking", auraOuter: "rgba(100,223,223,0.26)", auraInner: "rgba(128,255,219,0.32)", barColor: "#64dfdf", palette: { u: "#0c2429", z: "#2d5c61", n: "#80ffdb", r: "#64dfdf", e: "#ffffff" } },
    { id: "b23_chrono_dragon", nameTr: "ZAMAN EJDERİ", nameEn: "CHRONO DRAGON", base: "dragon", auraOuter: "rgba(255,209,102,0.26)", auraInner: "rgba(255,243,176,0.34)", barColor: "#ffd166", palette: { r: "#d4a359", x: "#5e411a", f: "#ffd166", y: "#ffffff", n: "#ffe0a3" } },
    { id: "b24_blood_baron", nameTr: "KAN BARONU", nameEn: "BLOOD BARON", base: "shadowking", auraOuter: "rgba(255,42,85,0.28)", auraInner: "rgba(255,89,120,0.34)", barColor: "#ff2a55", palette: { u: "#330812", z: "#b5334a", n: "#ff2a55", r: "#ff5978", e: "#ffd166" } },
    { id: "b25_cosmic_emperor", nameTr: "KOZMİK İMPARATOR", nameEn: "COSMIC EMPEROR", base: "voideye", auraOuter: "rgba(114,239,221,0.3)", auraInner: "rgba(255,209,102,0.36)", barColor: "#ffd166", palette: { u: "#160c54", z: "#4338ca", n: "#72efdd", y: "#ffd166", r: "#ffffff" } },
  ];
  window.VoidRun.CONFIG.BIOME_BOSSES = BOSS_LIST;
  window.VoidRun.CONFIG.getBossForStage = function (stage) {
    var idx = (Math.max(1, stage || 1) - 1) % BOSS_LIST.length;
    return BOSS_LIST[idx];
  };
})();
