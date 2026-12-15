// VOIDRUN - LocalStorage Persistence (High Score, Coins, Skins, Shield, Mute & Missions)

window.VoidRun = window.VoidRun || {};

window.VoidRun.Storage = (function () {
  var memHighScore = 0;
  var memProfile = null;

  function pickInitialMissions() {
    var pool = window.VoidRun.CONFIG.MISSION_POOL;
    return [pool[0].id, pool[2].id, pool[5].id]; // coins_8, stage_2, duck_3
  }

  function defaultProfile() {
    return {
      coins: 0,
      ownedSkins: ["iron"],
      equippedSkin: "iron",
      ownedPets: [],
      equippedPet: null,
      ownedTrails: ["none"],
      equippedTrail: "none",
      hasShield: false,
      hasStartMagnet: false,
      hasStartFury: false,
      hasStartDouble: false,
      hasStartSlow: false,
      hasStartDark: false,
      hasHeadstart: false,
      upgrades: { magnet: 1, double: 1, fury: 1, greed: 1, dash: 1, guard: 1, slow: 1, dark: 1, combo: 1, boss: 1, furygain: 1, scoreboost: 1, stomp: 1, springboost: 1 },
      muted: false,
      musicEnabled: true,
      musicTheme: "classic",
      sfxEnabled: true,
      vibrationEnabled: true,
      highEffects: true,
      swipeSensitivity: "normal",
      lang: "tr",
      tutorialSeen: false,
      guideSeen: false,
      rescues: 0,
      princessName: "",
      collection: [],
      discoveredBiomes: ["dungeon"],
      lastSpinDate: "",
      lastAdSpinDate: "",
      lastChallengeDate: "",
      redeemedCodes: [],
      username: "",
      deviceId: "dev_" + Math.random().toString(36).slice(2) + Date.now().toString(36),
      friends: [],
      daily: { streak: 0, lastClaimDate: "" },
      stats: { runs: 0, distance: 0, smashed: 0, bestCombo: 0, bossesDefeated: 0, reflected: 0, guardBlocks: 0 },
      achievements: [],
      activeMissions: pickInitialMissions(),
    };
  }

  var USERNAME_KEY = "voidrun_username_locked_v1";
  var DEVICE_KEY = "voidrun_device_id_v1";

  function readCookie(key) {
    try {
      if (typeof document === "undefined" || !document.cookie) return null;
      var prefix = encodeURIComponent(key) + "=";
      var parts = document.cookie.split(";");
      for (var i = 0; i < parts.length; i++) {
        var c = parts[i].trim();
        if (c.indexOf(prefix) === 0) return decodeURIComponent(c.slice(prefix.length));
      }
    } catch (e) {}
    return null;
  }

  function writeCookie(key, value) {
    try {
      if (typeof document === "undefined") return;
      if (String(value).length > 3500) return;
      document.cookie = encodeURIComponent(key) + "=" + encodeURIComponent(value) + "; max-age=315360000; path=/; SameSite=Lax";
    } catch (e) {}
  }

  function removeCookie(key) {
    try {
      if (typeof document === "undefined") return;
      document.cookie = encodeURIComponent(key) + "=; max-age=0; path=/; SameSite=Lax";
    } catch (e) {}
  }

  function readRaw(key) {
    try {
      var v = window.localStorage.getItem(key);
      if (v !== null) return v;
    } catch (e) {}
    try {
      var sv = window.sessionStorage.getItem(key);
      if (sv !== null) return sv;
    } catch (e) {}
    try {
      var cv = readCookie(key);
      if (cv !== null) return cv;
    } catch (e) {}
    try {
      if (window.name && window.name.indexOf("{") === 0) {
        var bag = JSON.parse(window.name);
        if (bag && key in bag) return bag[key];
      }
    } catch (e) {}
    return null;
  }

  function writeRaw(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) {}
    try { window.sessionStorage.setItem(key, value); } catch (e) {}
    try { writeCookie(key, value); } catch (e) {}
    try {
      var bag = {};
      if (window.name && window.name.indexOf("{") === 0) {
        bag = JSON.parse(window.name) || {};
      }
      bag[key] = value;
      window.name = JSON.stringify(bag);
    } catch (e) {}
  }

  function removeRaw(key) {
    try { window.localStorage.removeItem(key); } catch (e) {}
    try { window.sessionStorage.removeItem(key); } catch (e) {}
    try { removeCookie(key); } catch (e) {}
    try {
      if (window.name && window.name.indexOf("{") === 0) {
        var bag = JSON.parse(window.name) || {};
        delete bag[key];
        window.name = JSON.stringify(bag);
      }
    } catch (e) {}
  }

  function getHighScore() {
    var key = window.VoidRun.CONFIG.HIGH_SCORE_KEY;
    var raw = readRaw(key);
    var parsed = parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : memHighScore;
  }

  function saveHighScore(score) {
    var current = getHighScore();
    var cleanScore = Math.max(0, Math.floor(score));
    if (cleanScore > current) {
      memHighScore = cleanScore;
      writeRaw(window.VoidRun.CONFIG.HIGH_SCORE_KEY, String(cleanScore));
      cloudSyncStats();
      return { highScore: cleanScore, isNewRecord: true };
    }
    return { highScore: current, isNewRecord: false };
  }

  function getProfile() {
    if (memProfile) return memProfile;
    var base = defaultProfile();
    try {
      var raw = readRaw(window.VoidRun.CONFIG.PROFILE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          base.coins = Number.isFinite(parsed.coins) && parsed.coins >= 0 ? Math.floor(parsed.coins) : 0;
          base.ownedSkins = Array.isArray(parsed.ownedSkins) && parsed.ownedSkins.length > 0 ? parsed.ownedSkins : ["iron"];
          if (base.ownedSkins.indexOf("iron") === -1) base.ownedSkins.unshift("iron");
          base.equippedSkin = typeof parsed.equippedSkin === "string" && base.ownedSkins.indexOf(parsed.equippedSkin) !== -1
            ? parsed.equippedSkin
            : "iron";
          base.ownedPets = Array.isArray(parsed.ownedPets) ? parsed.ownedPets.filter(function (x) { return typeof x === "string"; }) : [];
          base.equippedPet = typeof parsed.equippedPet === "string" && base.ownedPets.indexOf(parsed.equippedPet) !== -1
            ? parsed.equippedPet
            : null;
          base.hasShield = Boolean(parsed.hasShield);
          base.hasStartMagnet = Boolean(parsed.hasStartMagnet);
          base.hasStartFury = Boolean(parsed.hasStartFury);
          base.hasStartDouble = Boolean(parsed.hasStartDouble);
          base.hasStartSlow = Boolean(parsed.hasStartSlow);
          base.hasStartDark = Boolean(parsed.hasStartDark);
          base.hasHeadstart = Boolean(parsed.hasHeadstart);
          if (parsed.upgrades && typeof parsed.upgrades === "object") {
            ["magnet", "double", "fury", "greed", "dash", "guard", "slow", "dark", "combo", "boss", "furygain", "scoreboost", "stomp", "springboost"].forEach(function (k) {
              var lv = parseInt(parsed.upgrades[k], 10);
              if (Number.isFinite(lv) && lv >= 1 && lv <= 10) base.upgrades[k] = lv;
            });
          }
          base.muted = Boolean(parsed.muted);
          base.musicEnabled = parsed.musicEnabled !== undefined ? Boolean(parsed.musicEnabled) : !base.muted;
          if (parsed.musicTheme === "classic" || parsed.musicTheme === "arcade" || parsed.musicTheme === "cosmic") {
            base.musicTheme = parsed.musicTheme;
          }
          base.sfxEnabled = parsed.sfxEnabled !== undefined ? Boolean(parsed.sfxEnabled) : !base.muted;
          base.vibrationEnabled = parsed.vibrationEnabled !== undefined ? Boolean(parsed.vibrationEnabled) : true;
          base.highEffects = parsed.highEffects !== undefined ? Boolean(parsed.highEffects) : true;
          if (Array.isArray(parsed.ownedTrails)) {
            base.ownedTrails = parsed.ownedTrails.filter(function (tr) { return typeof tr === "string"; });
            if (base.ownedTrails.indexOf("none") === -1) base.ownedTrails.unshift("none");
          }
          if (typeof parsed.equippedTrail === "string" && base.ownedTrails.indexOf(parsed.equippedTrail) !== -1) {
            base.equippedTrail = parsed.equippedTrail;
          }
          if (parsed.swipeSensitivity === "high" || parsed.swipeSensitivity === "normal" || parsed.swipeSensitivity === "low") {
            base.swipeSensitivity = parsed.swipeSensitivity;
          }
          if (parsed.lang === "tr" || parsed.lang === "en") {
            base.lang = parsed.lang;
          }
          base.tutorialSeen = Boolean(parsed.tutorialSeen);
          base.guideSeen = Boolean(parsed.guideSeen);
          base.rescues = Number.isFinite(parsed.rescues) && parsed.rescues >= 0 ? Math.floor(parsed.rescues) : 0;
          if (typeof parsed.princessName === "string") {
            base.princessName = parsed.princessName.trim().slice(0, 18);
          }
          if (Array.isArray(parsed.collection)) {
            base.collection = parsed.collection.filter(function (c) { return typeof c === "string"; });
          }
          if (Array.isArray(parsed.discoveredBiomes) && parsed.discoveredBiomes.length > 0) {
            base.discoveredBiomes = parsed.discoveredBiomes.filter(function (b) { return typeof b === "string"; });
            if (base.discoveredBiomes.indexOf("dungeon") === -1) base.discoveredBiomes.unshift("dungeon");
          }
          if (typeof parsed.lastSpinDate === "string") base.lastSpinDate = parsed.lastSpinDate;
          if (typeof parsed.lastAdSpinDate === "string") base.lastAdSpinDate = parsed.lastAdSpinDate;
          if (typeof parsed.lastChallengeDate === "string") base.lastChallengeDate = parsed.lastChallengeDate;
          if (Array.isArray(parsed.redeemedCodes)) {
            base.redeemedCodes = parsed.redeemedCodes.filter(function (c) { return typeof c === "string"; });
          }
          if (typeof parsed.username === "string") base.username = parsed.username.trim().slice(0, 14);
          if (typeof parsed.deviceId === "string" && parsed.deviceId.length > 4) base.deviceId = parsed.deviceId;
          if (Array.isArray(parsed.friends)) {
            base.friends = parsed.friends.filter(function (f) { return typeof f === "string"; });
          }
          if (parsed.daily && typeof parsed.daily === "object") {
            var stVal = parseInt(parsed.daily.streak, 10);
            base.daily = {
              streak: Number.isFinite(stVal) && stVal >= 0 && stVal <= 7 ? stVal : 0,
              lastClaimDate: typeof parsed.daily.lastClaimDate === "string" ? parsed.daily.lastClaimDate : "",
            };
          }
          if (parsed.stats && typeof parsed.stats === "object") {
            ["runs", "distance", "smashed", "bestCombo", "bossesDefeated", "reflected", "guardBlocks"].forEach(function (sk) {
              var sv = parseInt(parsed.stats[sk], 10);
              if (Number.isFinite(sv) && sv >= 0) base.stats[sk] = sv;
            });
          }
          if (Array.isArray(parsed.achievements)) {
            base.achievements = parsed.achievements.filter(function (a) { return typeof a === "string"; });
          }
          if (Array.isArray(parsed.activeMissions) && parsed.activeMissions.length === 3) {
            base.activeMissions = parsed.activeMissions;
          }
        }
      }
    } catch (e) {}
    if (!base.username) {
      var savedUser = readRaw(USERNAME_KEY);
      if (savedUser && /^[a-zA-Z0-9_]{3,14}$/.test(savedUser.trim())) {
        base.username = savedUser.trim();
      }
    }
    var savedDev = readRaw(DEVICE_KEY);
    if (savedDev && savedDev.length > 4) {
      base.deviceId = savedDev;
    } else {
      writeRaw(DEVICE_KEY, base.deviceId);
    }
    memProfile = base;
    return memProfile;
  }

  function saveProfile(profile) {
    memProfile = profile;
    writeRaw(window.VoidRun.CONFIG.PROFILE_KEY, JSON.stringify(profile));
  }

  function addCoins(amount) {
    var p = getProfile();
    p.coins = Math.max(0, p.coins + Math.floor(amount));
    saveProfile(p);
    return p.coins;
  }

  function spendCoins(amount) {
    var p = getProfile();
    var cost = Math.max(0, Math.floor(amount));
    if (p.coins < cost) return false;
    p.coins -= cost;
    saveProfile(p);
    return true;
  }

  function markTutorialSeen() {
    var p = getProfile();
    if (!p.tutorialSeen) {
      p.tutorialSeen = true;
      saveProfile(p);
    }
  }

  function markGuideSeen() {
    var p = getProfile();
    if (!p.guideSeen) {
      p.guideSeen = true;
      saveProfile(p);
    }
  }

  function recordPrincessRescue(rewardCoins, relicId) {
    var p = getProfile();
    p.rescues = (p.rescues || 0) + 1;
    p.coins += Math.max(0, Math.floor(rewardCoins || 0));
    if (!Array.isArray(p.collection)) p.collection = [];
    if (relicId && p.collection.indexOf(relicId) === -1) {
      p.collection.push(relicId);
    }
    saveProfile(p);
    cloudSyncStats();
    return p;
  }

  function setPrincessName(newName) {
    var p = getProfile();
    p.princessName = String(newName || "").trim().slice(0, 18);
    saveProfile(p);
    return p.princessName;
  }

  function toggleMuted() {
    var p = getProfile();
    var currentlyMuted = !p.musicEnabled && !p.sfxEnabled;
    p.musicEnabled = currentlyMuted;
    p.sfxEnabled = currentlyMuted;
    p.muted = !currentlyMuted;
    saveProfile(p);
    return p.muted;
  }

  function updateSetting(key, value) {
    var p = getProfile();
    p[key] = value;
    p.muted = !p.musicEnabled && !p.sfxEnabled;
    saveProfile(p);
    return p;
  }

  function recordBiomeDiscovery(biomeId) {
    if (!biomeId) return;
    var p = getProfile();
    if (!Array.isArray(p.discoveredBiomes)) p.discoveredBiomes = ["dungeon"];
    if (p.discoveredBiomes.indexOf(biomeId) === -1) {
      p.discoveredBiomes.push(biomeId);
      saveProfile(p);
    }
  }

  function canSpinWheel() {
    var p = getProfile();
    return p.lastSpinDate !== getTodayKey();
  }

  function canAdSpinWheel() {
    var p = getProfile();
    var today = getTodayKey();
    return p.lastSpinDate === today && p.lastAdSpinDate !== today;
  }

  function spinDailyWheel(isAdBonus) {
    var cfg = window.VoidRun.CONFIG;
    if (isAdBonus) {
      if (!canAdSpinWheel()) return { ok: false, reason: "already_ad_spun" };
    } else {
      if (!canSpinWheel()) return { ok: false, reason: "already_spun" };
    }
    var p = getProfile();
    var list = cfg.WHEEL_REWARDS || [];
    var idx = Math.floor(Math.random() * list.length);
    var rw = list[idx];
    if (isAdBonus) p.lastAdSpinDate = getTodayKey();
    else p.lastSpinDate = getTodayKey();
    var chestResult = null;
    if (rw.kind === "gold") {
      p.coins += rw.amount;
      saveProfile(p);
    } else if (rw.kind === "item") {
      var alreadyHad = !!p[rw.itemId];
      p[rw.itemId] = true;
      if (alreadyHad) p.coins += 200;
      saveProfile(p);
    } else if (rw.kind === "chest") {
      saveProfile(p);
      chestResult = openChest(rw.chestId, true);
    } else {
      saveProfile(p);
    }
    return { ok: true, index: idx, reward: rw, chestResult: chestResult, profile: getProfile() };
  }

  function getTodayChallenge() {
    var cfg = window.VoidRun.CONFIG;
    var list = cfg.DAILY_CHALLENGES || [];
    var today = getTodayKey();
    var num = parseInt(today.replace(/-/g, ""), 10) || 0;
    var ch = list[num % list.length] || list[0];
    var p = getProfile();
    return {
      challenge: ch,
      completed: p.lastChallengeDate === today,
      dateKey: today,
    };
  }

  function completeTodayChallenge() {
    var st = getTodayChallenge();
    if (!st.challenge || st.completed) return { ok: false, reason: "already_completed" };
    var p = getProfile();
    p.lastChallengeDate = st.dateKey;
    p.coins += st.challenge.rewardGold || 0;
    saveProfile(p);
    var chestResult = null;
    if (st.challenge.chestId) {
      chestResult = openChest(st.challenge.chestId, true);
    }
    return { ok: true, challenge: st.challenge, chestResult: chestResult, profile: getProfile() };
  }

  function redeemPromoCode(rawCode) {
    var clean = String(rawCode || "").trim().toUpperCase();
    var cfg = window.VoidRun.CONFIG;
    var map = (cfg && cfg.PROMO_CODES) || {};
    if (!clean || !map[clean]) return { ok: false, reason: "invalid" };
    var p = getProfile();
    if (!Array.isArray(p.redeemedCodes)) p.redeemedCodes = [];
    if (p.redeemedCodes.indexOf(clean) !== -1) return { ok: false, reason: "already_used" };
    var rw = map[clean];
    p.redeemedCodes.push(clean);
    if (rw.gold) p.coins += rw.gold;
    if (rw.itemId) p[rw.itemId] = true;
    saveProfile(p);
    var chestResult = null;
    if (rw.chestId) {
      chestResult = openChest(rw.chestId, true);
    }
    cloudSyncStats();
    return { ok: true, code: clean, reward: rw, chestResult: chestResult, profile: getProfile() };
  }

  // Unique Username Registry & Friends System (strict case-insensitive uniqueness!)
  var SEED_USERS = {
    karanliklord: { username: "KaranlikLord", highScore: 6420, skin: "voidlord", rescues: 6 },
    alevsovalyesi: { username: "AlevSovalyesi", highScore: 4180, skin: "ember", rescues: 4 },
    buzkral: { username: "BuzKral", highScore: 3250, skin: "frost", rescues: 3 },
    golgeavci: { username: "GolgeAvci", highScore: 2140, skin: "phantom", rescues: 2 },
    ejderhaslayer: { username: "EjderhaSlayer", highScore: 1580, skin: "dragonborn", rescues: 1 },
    voidmaster: { username: "VoidMaster", highScore: 9850, skin: "omega", rescues: 9 },
  };
  var memRegistry = null;

  function getRegistry() {
    if (memRegistry) return memRegistry;
    var key = window.VoidRun.CONFIG.REGISTRY_KEY || "voidrun_users_registry_v1";
    var reg = {};
    for (var k in SEED_USERS) reg[k] = Object.assign({}, SEED_USERS[k]);
    try {
      var raw = readRaw(key);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          for (var pk in parsed) reg[pk] = parsed[pk];
        }
      }
    } catch (e) {}
    memRegistry = reg;
    return memRegistry;
  }

  function saveRegistry(reg) {
    memRegistry = reg;
    var key = window.VoidRun.CONFIG.REGISTRY_KEY || "voidrun_users_registry_v1";
    writeRaw(key, JSON.stringify(reg));
  }

  function syncOwnRegistryStats() {
    var p = getProfile();
    if (!p.username) return;
    var lower = p.username.toLowerCase();
    var reg = getRegistry();
    var prevHash = (reg[lower] && reg[lower].passwordHash) || "";
    reg[lower] = {
      username: p.username,
      passwordHash: prevHash,
      highScore: getHighScore(),
      skin: p.equippedSkin || "iron",
      rescues: p.rescues || 0,
    };
    saveRegistry(reg);
  }

  function hashPassword(usernameLower, password) {
    var str = "voidrun_auth_v1:" + String(usernameLower || "").toLowerCase() + ":" + String(password || "");
    var h1 = 0xdeadbeef ^ str.length;
    var h2 = 0x41c6ce57 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      var ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
  }

  function packCloudProfile(p) {
    try {
      return JSON.stringify({
        coins: p.coins || 0,
        ownedSkins: p.ownedSkins || ["iron"],
        equippedSkin: p.equippedSkin || "iron",
        ownedPets: p.ownedPets || [],
        equippedPet: p.equippedPet || null,
        ownedTrails: p.ownedTrails || ["none"],
        equippedTrail: p.equippedTrail || "none",
        upgrades: p.upgrades || {},
        collection: p.collection || [],
        discoveredBiomes: p.discoveredBiomes || ["dungeon"],
        achievements: p.achievements || [],
        friends: p.friends || [],
        stats: p.stats || {},
      });
    } catch (e) { return ""; }
  }

  function applyCloudProfile(p, rawJson) {
    if (!rawJson || typeof rawJson !== "string") return;
    try {
      var d = JSON.parse(rawJson);
      if (!d || typeof d !== "object") return;
      if (Number.isFinite(d.coins) && d.coins >= 0) p.coins = Math.floor(d.coins);
      if (Array.isArray(d.ownedSkins) && d.ownedSkins.length > 0) p.ownedSkins = d.ownedSkins;
      if (typeof d.equippedSkin === "string") p.equippedSkin = d.equippedSkin;
      if (Array.isArray(d.ownedPets)) p.ownedPets = d.ownedPets;
      if (typeof d.equippedPet === "string" || d.equippedPet === null) p.equippedPet = d.equippedPet;
      if (Array.isArray(d.ownedTrails) && d.ownedTrails.length > 0) p.ownedTrails = d.ownedTrails;
      if (typeof d.equippedTrail === "string") p.equippedTrail = d.equippedTrail;
      if (d.upgrades && typeof d.upgrades === "object") Object.assign(p.upgrades, d.upgrades);
      if (Array.isArray(d.collection)) p.collection = d.collection;
      if (Array.isArray(d.discoveredBiomes) && d.discoveredBiomes.length > 0) p.discoveredBiomes = d.discoveredBiomes;
      if (Array.isArray(d.achievements)) p.achievements = d.achievements;
      if (Array.isArray(d.friends)) p.friends = d.friends;
      if (d.stats && typeof d.stats === "object") Object.assign(p.stats, d.stats);
    } catch (e) {}
  }

  function claimUsername(rawName, password) {
    var clean = String(rawName || "").trim();
    if (!/^[a-zA-Z0-9_]{3,14}$/.test(clean)) return { ok: false, reason: "invalid" };
    if (password !== undefined && String(password).length < 4) return { ok: false, reason: "pass_short" };
    var p = getProfile();
    if (p.username) return { ok: false, reason: "already_set" };
    var lower = clean.toLowerCase();
    var reg = getRegistry();
    if (reg[lower]) return { ok: false, reason: "taken" };
    p.username = clean;
    writeRaw(USERNAME_KEY, clean);
    writeRaw(DEVICE_KEY, getDeviceId());
    saveProfile(p);
    reg[lower] = {
      username: clean,
      passwordHash: password ? hashPassword(lower, password) : "",
      highScore: getHighScore(),
      skin: p.equippedSkin || "iron",
      rescues: p.rescues || 0,
    };
    saveRegistry(reg);
    return { ok: true, username: clean };
  }

  function loginUsernameLocal(rawName, password) {
    var clean = String(rawName || "").trim();
    if (!/^[a-zA-Z0-9_]{3,14}$/.test(clean)) return { ok: false, reason: "invalid" };
    if (!password || String(password).length < 4) return { ok: false, reason: "pass_short" };
    var lower = clean.toLowerCase();
    var reg = getRegistry();
    var entry = reg[lower];
    if (!entry) return { ok: false, reason: "not_found" };
    var expected = entry.passwordHash || "";
    if (expected && expected !== hashPassword(lower, password)) {
      return { ok: false, reason: "wrong_pass" };
    }
    var p = getProfile();
    p.username = entry.username || clean;
    if (entry.rescues) p.rescues = Math.max(p.rescues || 0, entry.rescues);
    writeRaw(USERNAME_KEY, p.username);
    saveProfile(p);
    if (entry.highScore && entry.highScore > getHighScore()) saveHighScore(entry.highScore);
    return { ok: true, username: p.username };
  }

  function addFriend(rawName) {
    var clean = String(rawName || "").trim();
    var lower = clean.toLowerCase();
    if (!lower) return { ok: false, reason: "invalid" };
    var p = getProfile();
    if (p.username && p.username.toLowerCase() === lower) return { ok: false, reason: "self" };
    var reg = getRegistry();
    if (!reg[lower]) return { ok: false, reason: "not_found" };
    if (!Array.isArray(p.friends)) p.friends = [];
    if (p.friends.indexOf(lower) !== -1) return { ok: false, reason: "already" };
    p.friends.push(lower);
    saveProfile(p);
    return { ok: true, friend: reg[lower] };
  }

  function removeFriend(lowerKey) {
    var p = getProfile();
    if (!Array.isArray(p.friends)) return;
    p.friends = p.friends.filter(function (f) { return f !== lowerKey; });
    saveProfile(p);
  }

  function getFriendsLeaderboard() {
    var p = getProfile();
    var reg = getRegistry();
    var list = [];
    var friends = Array.isArray(p.friends) ? p.friends : [];
    for (var i = 0; i < friends.length; i++) {
      var u = reg[friends[i]];
      if (u) list.push(Object.assign({ key: friends[i], isMe: false }, u));
    }
    if (p.username) {
      syncOwnRegistryStats();
      list.push({
        key: p.username.toLowerCase(),
        username: p.username,
        highScore: getHighScore(),
        skin: p.equippedSkin || "iron",
        rescues: p.rescues || 0,
        isMe: true,
      });
    }
    list.sort(function (a, b) { return (b.highScore || 0) - (a.highScore || 0); });
    return list;
  }

  // --- Supabase Cloud Online Sync (Global Unique Usernames & Live Friends) ---
  function getDeviceId() {
    var p = getProfile();
    if (!p.deviceId) {
      p.deviceId = "dev_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
      saveProfile(p);
    }
    return p.deviceId;
  }

  function hasCloud() {
    var sb = window.VoidRun.CONFIG && window.VoidRun.CONFIG.SUPABASE;
    return !!(sb && sb.URL && sb.KEY && typeof fetch === "function");
  }

  function sbFetch(method, path, body, extraHeaders) {
    var sb = window.VoidRun.CONFIG.SUPABASE;
    var headers = {
      "apikey": sb.KEY,
      "Content-Type": "application/json",
    };
    if (extraHeaders) {
      for (var k in extraHeaders) headers[k] = extraHeaders[k];
    }
    var opts = { method: method, headers: headers };
    if (body !== undefined && body !== null) opts.body = JSON.stringify(body);
    return fetch(sb.URL + "/rest/v1/" + path, opts);
  }

  function cloudClaimUsername(rawName, password) {
    var clean = String(rawName || "").trim();
    if (!/^[a-zA-Z0-9_]{3,14}$/.test(clean)) return Promise.resolve({ ok: false, reason: "invalid" });
    if (password !== undefined && String(password).length < 4) return Promise.resolve({ ok: false, reason: "pass_short" });
    var p = getProfile();
    if (p.username) return Promise.resolve({ ok: false, reason: "already_set" });
    var lower = clean.toLowerCase();
    if (!hasCloud()) return Promise.resolve(claimUsername(clean, password));

    var pHash = password ? hashPassword(lower, password) : "";
    var payload = {
      username_lower: lower,
      username: clean,
      device_id: getDeviceId(),
      password_hash: pHash,
      high_score: getHighScore(),
      skin: p.equippedSkin || "iron",
      rescues: p.rescues || 0,
      profile_json: packCloudProfile(p),
    };

    var saveLocalWin = function () {
      p = getProfile();
      p.username = clean;
      writeRaw(USERNAME_KEY, clean);
      writeRaw(DEVICE_KEY, getDeviceId());
      saveProfile(p);
      var reg = getRegistry();
      reg[lower] = {
        username: clean,
        passwordHash: pHash,
        highScore: payload.high_score,
        skin: payload.skin,
        rescues: payload.rescues,
      };
      saveRegistry(reg);
      return { ok: true, username: clean, online: true };
    };

    return sbFetch("POST", "players", payload, { "Prefer": "return=representation" })
      .then(function (res) {
        if (res.status === 409) return { ok: false, reason: "taken", online: true };
        if (res.status === 400) {
          // Graceful fallback if password_hash/profile_json columns haven't been added yet
          var basePayload = {
            username_lower: lower,
            username: clean,
            device_id: payload.device_id,
            high_score: payload.high_score,
            skin: payload.skin,
            rescues: payload.rescues,
          };
          return sbFetch("POST", "players", basePayload, { "Prefer": "return=representation" }).then(function (r2) {
            if (r2.status === 409) return { ok: false, reason: "taken", online: true };
            if (!r2.ok) return { ok: false, reason: "network", online: false };
            return saveLocalWin();
          });
        }
        if (!res.ok) return res.text().then(function (txt) {
          if (txt && txt.indexOf("23505") !== -1) return { ok: false, reason: "taken", online: true };
          return { ok: false, reason: "network", online: false };
        });
        return saveLocalWin();
      })
      .catch(function () {
        return claimUsername(clean, password);
      });
  }

  function cloudLoginAccount(rawName, password) {
    var clean = String(rawName || "").trim();
    if (!/^[a-zA-Z0-9_]{3,14}$/.test(clean)) return Promise.resolve({ ok: false, reason: "invalid" });
    if (!password || String(password).length < 4) return Promise.resolve({ ok: false, reason: "pass_short" });
    var lower = clean.toLowerCase();
    if (!hasCloud()) return Promise.resolve(loginUsernameLocal(clean, password));

    var pHash = hashPassword(lower, password);
    var q = "players?username_lower=eq." + encodeURIComponent(lower) + "&select=username,password_hash,high_score,skin,rescues,profile_json&limit=1";
    return sbFetch("GET", q)
      .then(function (res) {
        if (res.status === 400) {
          var q2 = "players?username_lower=eq." + encodeURIComponent(lower) + "&select=username,high_score,skin,rescues&limit=1";
          return sbFetch("GET", q2).then(function (r2) { return r2.ok ? r2.json() : []; });
        }
        return res.ok ? res.json() : [];
      })
      .then(function (rows) {
        if (!Array.isArray(rows) || rows.length === 0 || !rows[0].username) {
          return { ok: false, reason: "not_found", online: true };
        }
        var row = rows[0];
        if (row.password_hash && row.password_hash !== pHash) {
          return { ok: false, reason: "wrong_pass", online: true };
        }
        var p = getProfile();
        p.username = String(row.username).trim().slice(0, 14);
        if (row.profile_json) applyCloudProfile(p, row.profile_json);
        if (row.skin && p.ownedSkins.indexOf(row.skin) === -1) p.ownedSkins.push(row.skin);
        if (row.skin) p.equippedSkin = row.skin;
        if (row.rescues && row.rescues > (p.rescues || 0)) p.rescues = row.rescues;
        writeRaw(USERNAME_KEY, p.username);
        writeRaw(DEVICE_KEY, getDeviceId());
        saveProfile(p);
        if (row.high_score && row.high_score > getHighScore()) {
          memHighScore = Math.floor(row.high_score);
          writeRaw(window.VoidRun.CONFIG.HIGH_SCORE_KEY, String(memHighScore));
        }
        return { ok: true, username: p.username, online: true };
      })
      .catch(function () {
        return loginUsernameLocal(clean, password);
      });
  }

  function cloudSyncStats() {
    if (!hasCloud()) return Promise.resolve(false);
    var p = getProfile();
    if (!p.username) return Promise.resolve(false);
    var lower = encodeURIComponent(p.username.toLowerCase());
    var payload = {
      high_score: getHighScore(),
      skin: p.equippedSkin || "iron",
      rescues: p.rescues || 0,
      profile_json: packCloudProfile(p),
      updated_at: new Date().toISOString(),
    };
    return sbFetch("PATCH", "players?username_lower=eq." + lower, payload)
      .then(function (res) {
        if (res.status === 400) {
          delete payload.profile_json;
          return sbFetch("PATCH", "players?username_lower=eq." + lower, payload).then(function (r2) { return r2.ok; });
        }
        return res.ok;
      })
      .catch(function () { return false; });
  }

  function cloudRestoreByDevice() {
    if (!hasCloud()) return Promise.resolve({ restored: false });
    var p = getProfile();
    if (p.username) return Promise.resolve({ restored: true, username: p.username });
    var devId = encodeURIComponent(getDeviceId());
    var q = "players?device_id=eq." + devId + "&select=username,high_score,skin,rescues&limit=1";
    return sbFetch("GET", q)
      .then(function (res) { return res.ok ? res.json() : []; })
      .then(function (rows) {
        if (Array.isArray(rows) && rows.length > 0 && rows[0].username) {
          var r = rows[0];
          p = getProfile();
          p.username = String(r.username).trim().slice(0, 14);
          if (r.rescues && r.rescues > (p.rescues || 0)) p.rescues = r.rescues;
          writeRaw(USERNAME_KEY, p.username);
          saveProfile(p);
          if (r.high_score && r.high_score > getHighScore()) {
            saveHighScore(r.high_score);
          }
          return { restored: true, username: p.username };
        }
        return { restored: false };
      })
      .catch(function () { return { restored: false }; });
  }

  function cloudAddFriend(rawName) {
    var clean = String(rawName || "").trim();
    var lower = clean.toLowerCase();
    if (!lower) return Promise.resolve({ ok: false, reason: "invalid" });
    var p = getProfile();
    if (p.username && p.username.toLowerCase() === lower) return Promise.resolve({ ok: false, reason: "self" });
    if (!Array.isArray(p.friends)) p.friends = [];
    if (p.friends.indexOf(lower) !== -1) return Promise.resolve({ ok: false, reason: "already" });
    if (!hasCloud()) return Promise.resolve(addFriend(clean));

    var q = "players?username_lower=eq." + encodeURIComponent(lower) + "&select=username_lower,username,high_score,skin,rescues";
    return sbFetch("GET", q)
      .then(function (res) { return res.ok ? res.json() : []; })
      .then(function (rows) {
        if (Array.isArray(rows) && rows.length > 0) {
          var row = rows[0];
          var reg = getRegistry();
          reg[lower] = {
            username: row.username,
            highScore: row.high_score || 0,
            skin: row.skin || "iron",
            rescues: row.rescues || 0,
          };
          saveRegistry(reg);
          p = getProfile();
          if (!Array.isArray(p.friends)) p.friends = [];
          if (p.friends.indexOf(lower) === -1) p.friends.push(lower);
          saveProfile(p);
          return { ok: true, friend: reg[lower], online: true };
        }
        // Fallback to pre-seeded rival knights if not in cloud table
        var localRes = addFriend(clean);
        return localRes;
      })
      .catch(function () {
        return addFriend(clean);
      });
  }

  function cloudRefreshFriends() {
    if (!hasCloud()) return Promise.resolve(getFriendsLeaderboard());
    var p = getProfile();
    var friends = Array.isArray(p.friends) ? p.friends : [];
    var tasks = [];
    if (p.username) tasks.push(cloudSyncStats());
    if (friends.length > 0) {
      var listStr = friends.map(function (f) { return encodeURIComponent(f); }).join(",");
      var q = "players?username_lower=in.(" + listStr + ")&select=username_lower,username,high_score,skin,rescues";
      tasks.push(
        sbFetch("GET", q)
          .then(function (res) { return res.ok ? res.json() : []; })
          .then(function (rows) {
            if (Array.isArray(rows) && rows.length > 0) {
              var reg = getRegistry();
              for (var i = 0; i < rows.length; i++) {
                var r = rows[i];
                if (r && r.username_lower) {
                  reg[r.username_lower] = {
                    username: r.username,
                    highScore: r.high_score || 0,
                    skin: r.skin || "iron",
                    rescues: r.rescues || 0,
                  };
                }
              }
              saveRegistry(reg);
            }
          })
          .catch(function () {})
      );
    }
    return Promise.all(tasks).then(function () { return getFriendsLeaderboard(); });
  }

  function getLocalGlobalFallback() {
    var p = getProfile();
    var myLower = p.username ? p.username.toLowerCase() : "";
    if (p.username) syncOwnRegistryStats();
    var reg = getRegistry();
    var list = [];
    for (var k in reg) {
      if (reg[k]) {
        list.push(Object.assign({ key: k, isMe: k === myLower }, reg[k]));
      }
    }
    list.sort(function (a, b) { return (b.highScore || 0) - (a.highScore || 0); });
    return list.slice(0, 20);
  }

  function cloudGetGlobalLeaderboard() {
    if (!hasCloud()) return Promise.resolve(getLocalGlobalFallback());
    var p = getProfile();
    var myLower = p.username ? p.username.toLowerCase() : "";
    var q = "players?select=username_lower,username,high_score,skin,rescues&order=high_score.desc&limit=20";
    // Always sync own latest score/skin/rescues FIRST so Global Top 20 immediately reflects new records!
    return cloudSyncStats()
      .then(function () { return sbFetch("GET", q); })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (rows) {
        if (!Array.isArray(rows) || rows.length === 0) return getLocalGlobalFallback();
        var list = [];
        for (var i = 0; i < rows.length; i++) {
          var r = rows[i];
          if (!r || !r.username) continue;
          var key = (r.username_lower || r.username.toLowerCase());
          list.push({
            key: key,
            username: r.username,
            highScore: r.high_score || 0,
            skin: r.skin || "iron",
            rescues: r.rescues || 0,
            isMe: key === myLower,
          });
        }
        return list;
      })
      .catch(function () {
        return getLocalGlobalFallback();
      });
  }

  function resetAllData() {
    memHighScore = 0;
    memProfile = defaultProfile();
    memRegistry = null;
    removeRaw(window.VoidRun.CONFIG.HIGH_SCORE_KEY);
    removeRaw(window.VoidRun.CONFIG.PROFILE_KEY);
    removeRaw(window.VoidRun.CONFIG.REGISTRY_KEY || "voidrun_users_registry_v1");
    removeRaw(USERNAME_KEY);
    return memProfile;
  }

  function cloudDeleteAccount() {
    var p = getProfile();
    var uname = p && p.username ? String(p.username).trim() : "";
    var lower = uname.toLowerCase();

    var finishLocal = function (cloudDeleted) {
      if (lower) {
        try {
          var reg = getRegistry();
          if (reg && reg[lower]) {
            delete reg[lower];
            saveRegistry(reg);
          }
        } catch (e) {}
      }
      resetAllData();
      return { ok: true, cloudDeleted: !!cloudDeleted };
    };

    if (!lower || !isCloudEnabled()) {
      return Promise.resolve(finishLocal(false));
    }

    return sbFetch("players?username_lower=eq." + encodeURIComponent(lower), "DELETE")
      .then(function (res) {
        return finishLocal(res && res.ok);
      })
      .catch(function () {
        return finishLocal(false);
      });
  }

  function getActiveMissions() {
    var p = getProfile();
    var pool = window.VoidRun.CONFIG.MISSION_POOL;
    var list = [];
    for (var i = 0; i < p.activeMissions.length; i++) {
      var id = p.activeMissions[i];
      for (var j = 0; j < pool.length; j++) {
        if (pool[j].id === id) {
          list.push(pool[j]);
          break;
        }
      }
    }
    if (list.length < 3) {
      p.activeMissions = pickInitialMissions();
      saveProfile(p);
      return getActiveMissions();
    }
    return list;
  }

  function completeMission(missionId) {
    var p = getProfile();
    var pool = window.VoidRun.CONFIG.MISSION_POOL;
    var idx = p.activeMissions.indexOf(missionId);
    if (idx === -1) return null;

    var completed = null;
    for (var i = 0; i < pool.length; i++) {
      if (pool[i].id === missionId) {
        completed = pool[i];
        break;
      }
    }
    if (!completed) return null;

    p.coins += completed.reward;

    // Pick a replacement mission not currently active
    var candidates = pool.filter(function (m) {
      return p.activeMissions.indexOf(m.id) === -1;
    });
    if (candidates.length > 0) {
      var next = candidates[Math.floor(Math.random() * candidates.length)];
      p.activeMissions[idx] = next.id;
    }

    saveProfile(p);
    return completed;
  }

  function buyOrEquipSkin(skinId) {
    var cfg = window.VoidRun.CONFIG;
    var p = getProfile();
    var skin = null;
    for (var i = 0; i < cfg.SKINS.length; i++) {
      if (cfg.SKINS[i].id === skinId) {
        skin = cfg.SKINS[i];
        break;
      }
    }
    if (!skin) return { ok: false, reason: "invalid" };

    if (p.ownedSkins.indexOf(skinId) !== -1) {
      p.equippedSkin = skinId;
      saveProfile(p);
      cloudSyncStats();
      return { ok: true, action: "equipped" };
    }

    if (p.coins < skin.price) {
      return { ok: false, reason: "insufficient_coins" };
    }

    p.coins -= skin.price;
    p.ownedSkins.push(skinId);
    p.equippedSkin = skinId;
    saveProfile(p);
    return { ok: true, action: "purchased" };
  }

  function buyConsumable(key) {
    var cfg = window.VoidRun.CONFIG;
    var item = null;
    for (var i = 0; i < cfg.CONSUMABLES.length; i++) {
      if (cfg.CONSUMABLES[i].id === key) { item = cfg.CONSUMABLES[i]; break; }
    }
    if (!item) return { ok: false };
    var p = getProfile();
    if (p[key]) return { ok: false, reason: "already_owned" };
    if (p.coins < item.price) return { ok: false, reason: "insufficient_coins" };
    p.coins -= item.price;
    p[key] = true;
    saveProfile(p);
    return { ok: true };
  }

  function consumeItem(key) {
    var p = getProfile();
    if (!p[key]) return false;
    p[key] = false;
    saveProfile(p);
    return true;
  }

  function buyUpgrade(upgradeId) {
    var cfg = window.VoidRun.CONFIG;
    var up = null;
    for (var i = 0; i < cfg.UPGRADES.length; i++) {
      if (cfg.UPGRADES[i].id === upgradeId) { up = cfg.UPGRADES[i]; break; }
    }
    if (!up) return { ok: false };
    var p = getProfile();
    var curLevel = p.upgrades[upgradeId] || 1;
    if (curLevel >= up.maxLevel) return { ok: false, reason: "maxed" };
    var price = cfg.getUpgradePrice(up, curLevel);
    if (p.coins < price) return { ok: false, reason: "insufficient_coins" };
    p.coins -= price;
    p.upgrades[upgradeId] = curLevel + 1;
    saveProfile(p);
    return { ok: true, level: curLevel + 1 };
  }

  function buyShield() {
    return buyConsumable("hasShield");
  }

  function buyOrEquipPet(petId) {
    var cfg = window.VoidRun.CONFIG;
    var p = getProfile();
    var pet = null;
    for (var i = 0; i < cfg.PETS.length; i++) {
      if (cfg.PETS[i].id === petId) { pet = cfg.PETS[i]; break; }
    }
    if (!pet) return { ok: false, reason: "invalid" };
    if (!Array.isArray(p.ownedPets)) p.ownedPets = [];
    if (p.ownedPets.indexOf(petId) !== -1) {
      p.equippedPet = p.equippedPet === petId ? null : petId;
      saveProfile(p);
      return { ok: true, action: "equipped" };
    }
    if (p.coins < pet.price) return { ok: false, reason: "insufficient_coins" };
    p.coins -= pet.price;
    p.ownedPets.push(petId);
    p.equippedPet = petId;
    saveProfile(p);
    return { ok: true, action: "purchased" };
  }

  function buyOrEquipTrail(trailId) {
    var cfg = window.VoidRun.CONFIG;
    var p = getProfile();
    var list = cfg.TRAILS || [];
    var trail = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === trailId) { trail = list[i]; break; }
    }
    if (!trail) return { ok: false, reason: "invalid" };
    if (!Array.isArray(p.ownedTrails)) p.ownedTrails = ["none"];
    if (p.ownedTrails.indexOf(trailId) !== -1) {
      p.equippedTrail = trailId;
      saveProfile(p);
      return { ok: true, action: "equipped" };
    }
    if (p.coins < trail.price) return { ok: false, reason: "insufficient_coins" };
    p.coins -= trail.price;
    p.ownedTrails.push(trailId);
    p.equippedTrail = trailId;
    saveProfile(p);
    return { ok: true, action: "purchased" };
  }

  function openChest(chestId, isFree) {
    var cfg = window.VoidRun.CONFIG;
    var chest = null;
    for (var i = 0; i < cfg.CHESTS.length; i++) {
      if (cfg.CHESTS[i].id === chestId) { chest = cfg.CHESTS[i]; break; }
    }
    if (!chest) return { ok: false };
    var p = getProfile();
    if (!isFree) {
      if (p.coins < chest.price) return { ok: false, reason: "insufficient_coins" };
      p.coins -= chest.price;
    }

    var roll = Math.random();
    var reward = null;

    // 1. Rare locked Skin or Pet unlock (Gold / Void / Mythic chests)
    if (chest.skinChance > 0 && roll < chest.skinChance) {
      var lockedSkins = cfg.SKINS.filter(function (s) { return p.ownedSkins.indexOf(s.id) === -1; });
      var lockedPets = cfg.PETS.filter(function (pt) { return (p.ownedPets || []).indexOf(pt.id) === -1; });
      if (lockedSkins.length > 0 && (lockedPets.length === 0 || Math.random() < 0.55)) {
        var sk = lockedSkins[Math.floor(Math.random() * lockedSkins.length)];
        p.ownedSkins.push(sk.id);
        p.equippedSkin = sk.id;
        reward = { kind: "skin", id: sk.id, name: sk.name };
      } else if (lockedPets.length > 0) {
        var pet = lockedPets[Math.floor(Math.random() * lockedPets.length)];
        if (!Array.isArray(p.ownedPets)) p.ownedPets = [];
        p.ownedPets.push(pet.id);
        p.equippedPet = pet.id;
        reward = { kind: "pet", id: pet.id, name: pet.name };
      }
    }

    // 2. Free Upgrade Levels (+1 to +4 random upgrades)
    if (!reward && roll < chest.skinChance + 0.38) {
      var availUps = cfg.UPGRADES.filter(function (u) { return ((p.upgrades && p.upgrades[u.id]) || 1) < u.maxLevel; });
      if (availUps.length > 0) {
        var uPick = availUps[Math.floor(Math.random() * availUps.length)];
        var curLv = (p.upgrades && p.upgrades[uPick.id]) || 1;
        var addLv = Math.min(chest.upCount, uPick.maxLevel - curLv);
        p.upgrades[uPick.id] = curLv + addLv;
        reward = { kind: "upgrade", id: uPick.id, levels: addLv, name: uPick.name };
      }
    }

    // 3. Starter Consumables Pack
    if (!reward && roll < chest.skinChance + 0.62) {
      if (chest.id === "wood") {
        p.hasShield = true;
        reward = { kind: "items", count: 1 };
      } else if (chest.id === "iron") {
        p.hasShield = true; p.hasStartMagnet = true;
        reward = { kind: "items", count: 2 };
      } else {
        p.hasShield = true; p.hasStartMagnet = true; p.hasStartFury = true;
        reward = { kind: "items", count: 3 };
      }
    }

    // 4. Gold Jackpot
    if (!reward) {
      var goldWon = Math.round((chest.minGold + Math.random() * (chest.maxGold - chest.minGold)) / 10) * 10;
      p.coins += goldWon;
      reward = { kind: "gold", amount: goldWon };
    }

    // Mythic Chest ALWAYS grants a bonus Starter Shield on top!
    if (chest.id === "mythic") {
      p.hasShield = true;
    }

    saveProfile(p);
    return { ok: true, chest: chest, reward: reward };
  }

  function getTodayKey() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function getYesterdayKey() {
    var d = new Date(Date.now() - 86400000);
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function getDailyStatus() {
    var p = getProfile();
    var daily = p.daily || { streak: 0, lastClaimDate: "" };
    var today = getTodayKey();
    var yesterday = getYesterdayKey();
    var claimedToday = daily.lastClaimDate === today;
    var nextDay;
    if (claimedToday) {
      nextDay = Math.max(1, daily.streak);
    } else if (daily.lastClaimDate === yesterday) {
      nextDay = (daily.streak % 7) + 1;
    } else {
      nextDay = 1;
    }
    return { canClaim: !claimedToday, currentDay: nextDay, claimedToday: claimedToday };
  }

  function claimDailyReward() {
    var cfg = window.VoidRun.CONFIG;
    var st = getDailyStatus();
    if (!st.canClaim) return { ok: false, reason: "already_claimed" };
    var p = getProfile();
    var item = cfg.DAILY_REWARDS[st.currentDay - 1] || cfg.DAILY_REWARDS[0];
    var chestResult = null;

    if (item.amount) p.coins += item.amount;
    if (item.kind === "shield_gold") {
      p.hasShield = true;
    } else if (item.kind === "pack_gold") {
      p.hasShield = true; p.hasStartMagnet = true; p.hasStartFury = true;
    }
    p.daily = { streak: st.currentDay, lastClaimDate: getTodayKey() };
    saveProfile(p);

    // If this day includes a FREE Chest, open it cleanly without charging gold!
    if (item.chestId) {
      var chRes = openChest(item.chestId, true);
      if (chRes && chRes.ok) {
        chestResult = { chest: chRes.chest, res: chRes };
      }
    }
    return { ok: true, day: st.currentDay, item: item, chestResult: chestResult };
  }

  function consumeShield() {
    return consumeItem("hasShield");
  }

  function addStats(delta) {
    var p = getProfile();
    if (!p.stats) p.stats = { runs: 0, distance: 0, smashed: 0, bestCombo: 0, bossesDefeated: 0, reflected: 0 };
    if (delta.runs) p.stats.runs += delta.runs;
    if (delta.distance) p.stats.distance += Math.floor(delta.distance);
    if (delta.smashed) p.stats.smashed += delta.smashed;
    if (delta.bossesDefeated) p.stats.bossesDefeated += delta.bossesDefeated;
    if (delta.reflected) p.stats.reflected += delta.reflected;
    if (delta.guardBlocks) p.stats.guardBlocks = (p.stats.guardBlocks || 0) + delta.guardBlocks;
    if (delta.bestCombo && delta.bestCombo > p.stats.bestCombo) p.stats.bestCombo = delta.bestCombo;
    saveProfile(p);
    return p.stats;
  }

  function unlockAchievement(id) {
    var p = getProfile();
    if (!Array.isArray(p.achievements)) p.achievements = [];
    if (p.achievements.indexOf(id) !== -1) return null;
    var list = window.VoidRun.CONFIG.ACHIEVEMENTS || [];
    var found = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) { found = list[i]; break; }
    }
    if (!found) return null;
    p.achievements.push(id);
    p.coins += found.reward;
    saveProfile(p);
    return found;
  }

  return {
    getHighScore: getHighScore,
    saveHighScore: saveHighScore,
    getProfile: getProfile,
    addCoins: addCoins,
    spendCoins: spendCoins,
    markTutorialSeen: markTutorialSeen,
    markGuideSeen: markGuideSeen,
    recordPrincessRescue: recordPrincessRescue,
    setPrincessName: setPrincessName,
    toggleMuted: toggleMuted,
    updateSetting: updateSetting,
    resetAllData: resetAllData,
    getActiveMissions: getActiveMissions,
    completeMission: completeMission,
    buyOrEquipSkin: buyOrEquipSkin,
    buyOrEquipPet: buyOrEquipPet,
    buyOrEquipTrail: buyOrEquipTrail,
    openChest: openChest,
    getDailyStatus: getDailyStatus,
    claimDailyReward: claimDailyReward,
    recordBiomeDiscovery: recordBiomeDiscovery,
    canSpinWheel: canSpinWheel,
    canAdSpinWheel: canAdSpinWheel,
    spinDailyWheel: spinDailyWheel,
    getTodayChallenge: getTodayChallenge,
    completeTodayChallenge: completeTodayChallenge,
    redeemPromoCode: redeemPromoCode,
    claimUsername: claimUsername,
    loginUsernameLocal: loginUsernameLocal,
    addFriend: addFriend,
    removeFriend: removeFriend,
    getFriendsLeaderboard: getFriendsLeaderboard,
    syncOwnRegistryStats: syncOwnRegistryStats,
    getRegistry: getRegistry,
    hasCloud: hasCloud,
    cloudClaimUsername: cloudClaimUsername,
    cloudLoginAccount: cloudLoginAccount,
    cloudSyncStats: cloudSyncStats,
    cloudRestoreByDevice: cloudRestoreByDevice,
    cloudAddFriend: cloudAddFriend,
    cloudRefreshFriends: cloudRefreshFriends,
    cloudGetGlobalLeaderboard: cloudGetGlobalLeaderboard,
    cloudDeleteAccount: cloudDeleteAccount,
    buyUpgrade: buyUpgrade,
    buyConsumable: buyConsumable,
    consumeItem: consumeItem,
    buyShield: buyShield,
    consumeShield: consumeShield,
    addStats: addStats,
    unlockAchievement: unlockAchievement,
  };
})();
