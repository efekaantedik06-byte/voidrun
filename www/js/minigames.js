// VOIDRUN - 25 Unique Tower Minigames Engine (1 Unique Challenge per Tower / Biome!)

window.VoidRun = window.VoidRun || {};

window.VoidRun.Minigames = (function () {
  // Ordered 1-to-1 with the 25 Towers & 25 Biomes
  var MODES = [
    "locks",      // 1. Taş Zindan (Prenses Aria)
    "runes",      // 2. Büyücü Kulesi (Kadim Büyücü)
    "duel",       // 3. Lav Mahzeni (Bebek Altın Ejder)
    "mash",       // 4. Kadim Tapınak (Kayıp Kraliyet Tacı)
    "forge",      // 5. Demir Demirhane (Kader Kılıcı)
    "memory",     // 6. Boşluk Diyarı (Boşluğun Kalbi)
    "archery",    // 7. Lanetli Orman (Orman Okçusu)
    "cipher",     // 8. Gölge Kütüphanesi (Yasak Büyü Kitabı)
    "hold",       // 9. Küller Vadisi (Anka Yumurtası)
    "mimic",      // 10. Çökmüş Katedral (Kutsal Zindan Kadehi)
    "parry4",     // 11. Gümüş Hisar (Esir Paladin)
    "oddone",     // 12. Ay Işığı Gölü (Kahinin Küresi)
    "lightning",  // 13. Fırtına Zirvesi (Rünlü Kalkan)
    "alchemy",    // 14. Zehirli Bataklık (Usta Simyacı)
    "iceshatter", // 15. Buzul Zindanı (Buzul Mücevheri)
    "safegrid",   // 16. Magma Çekirdeği (Volkan Çekirdeği)
    "dial",       // 17. Karanlık Mahzen (Gölge Anahtarı)
    "compass",    // 18. Batık Harabeler (Yıldız Pusulası)
    "rhythm",     // 19. Hayalet Opera (Sihirli Ozan)
    "pairs",      // 20. Kristal Bahçe (Ay Işığı Yüzüğü)
    "boulder",    // 21. Devler Dağı (Gök Gürültüsü Baltası)
    "whack",      // 22. Ruhlar Mezarlığı (Ruh Feneri)
    "stopwatch",  // 23. Zaman Çölü (Sonsuz Kum Saati)
    "math",       // 24. Kızıl Kale (Kraliyet Fermanı)
    "finale",     // 25. Yıldızlar Geçidi (Evren Mührü)
  ];

  var BUILTIN = { locks: 1, runes: 1, duel: 1, mash: 1, memory: 1, mimic: 1 };

  var META = {
    forge:      { tr: ["KILIÇ DÖVME!", "Kızgın hedef alan her vuruşta yer değiştirir, tam ortada vur!", "DÖVME"], en: ["BLADE FORGING!", "The red-hot sweet spot moves each hit—strike inside it!", "FORGE"] },
    archery:    { tr: ["ORMAN OKÇULUĞU!", "Beliren hedef tahtasına kaybolmadan dokun!", "HEDEF"], en: ["FOREST ARCHERY!", "Tap the glowing bullseye target before it vanishes!", "HIT"] },
    cipher:     { tr: ["YASAK ŞİFRE!", "Yukarıdaki kadim sembolün eşini aşağıdan seç!", "ŞİFRE"], en: ["SPELL CIPHER!", "Pick the exact matching ancient symbol below!", "SEAL"] },
    hold:       { tr: ["ANKA ISISI!", "Butona basılı tut, ibre yeşil alana gelince bırak!", "ISI"], en: ["PHOENIX HEAT!", "Hold the button to raise heat, release inside the green zone!", "HEAT"] },
    parry4:     { tr: ["DÖRT YÖN KALKAN!", "Muhafızın 4 yönden gelen saldırısını doğru okla blokla!", "BLOK"], en: ["4-WAY PARRY!", "Block attacks from all 4 directions fast!", "PARRY"] },
    oddone:     { tr: ["FARKLIYI BUL!", "9 küreden diğerlerinden farklı olan tek küreye dokun!", "BUL"], en: ["ODD ONE OUT!", "Spot and tap the single different orb in the 3x3 grid!", "FOUND"] },
    lightning:  { tr: ["YILDIRIM YAKALA!", "Sadece şimşek çakan paratonere dokun, dumana basma!", "YILDIRIM"], en: ["LIGHTNING CATCH!", "Tap ONLY the electrified rod—ignore smoke decoys!", "BOLT"] },
    alchemy:    { tr: ["İKSİR KARIŞTIR!", "Tarifteki iki malzemeye sırasıyla dokun!", "İKSİR"], en: ["POTION BREW!", "Tap the two recipe ingredients in the exact order!", "BREW"] },
    iceshatter: { tr: ["BUZ KIRMA!", "Süre dolmadan tüm parlayan çatlak buzları kır!", "BUZ"], en: ["ICE SHATTER!", "Tap all glowing cracked glacier blocks before time runs out!", "ICE"] },
    safegrid:   { tr: ["LAV KÖPRÜSÜ!", "Güvenli taşları ezberle, lavlara basmadan geç!", "TAŞ"], en: ["MAGMA STEPPING!", "Memorize safe stones, then step on them avoiding lava!", "STEP"] },
    dial:       { tr: ["GÖLGE KİLİDİ!", "Dönen rakam hedef şifreye gelince KİLİTLE'ye bas!", "PİM"], en: ["VAULT DIAL!", "Hit LOCK when the spinning digit matches the target!", "PIN"] },
    compass:    { tr: ["YILDIZ PUSULASI!", "İstenen yönü (Kuzey/Güney/Doğu/Batı) hızlıca seç!", "YÖN"], en: ["STAR COMPASS!", "Tap the requested cardinal direction fast!", "DIR"] },
    rhythm:     { tr: ["OZAN RİTMİ!", "Düşen nota altın çizgiye inince o şeride dokun!", "NOTA"], en: ["BARD RHYTHM!", "Tap the lane the moment the note enters the gold line!", "NOTE"] },
    pairs:      { tr: ["KRİSTAL ÇİFTLER!", "Kartları çevir ve 3 parlak kristal çiftini eşle!", "ÇİFT"], en: ["CRYSTAL PAIRS!", "Flip cards and match all 3 glowing crystal pairs!", "PAIR"] },
    boulder:    { tr: ["KAYA PARÇALA!", "SOL ve SAĞ butonlarına sırayla hızlıca basıp kayayı yar!", "DARBE"], en: ["BOULDER CLEAVE!", "Alternate LEFT and RIGHT strikes fast to split the boulder!", "HIT"] },
    whack:      { tr: ["HAYALET KOV!", "Kötü hayaletlere dokun, dost perilere sakın dokunma!", "HAYALET"], en: ["GHOST BANISH!", "Banish evil ghosts—do NOT tap friendly fairies!", "GHOST"] },
    stopwatch:  { tr: ["ZAMAN ÇÖLÜ!", "Sayaç hedef saniye aralığına girince DUR! butonuna bas!", "ZAMAN"], en: ["CHRONO STOP!", "Hit STOP inside the golden target second window!", "TIME"] },
    math:       { tr: ["KIZIL MÜHÜR!", "Zindan işlemini çöz ve doğru sayı taşına dokun!", "MÜHÜR"], en: ["CRIMSON SEAL!", "Solve the quick dungeon equation and tap the answer!", "SEAL"] },
    finale:     { tr: ["EVREN MÜHRÜ!", "Son sınav: Zamanlama, Yön ve Hızlı Güç aşamalarını aş!", "AŞAMA"], en: ["COSMIC FINALE!", "Final Trial: clear Timing, Direction, and Cosmic Surge!", "PHASE"] },
  };

  function isEn() {
    return window.VoidRun.I18N && window.VoidRun.I18N.getLang() === "en";
  }

  function txt(tr, en) {
    return isEn() ? en : tr;
  }

  function isCustom(mode) {
    return !BUILTIN[mode];
  }

  function getModeForTier(tier) {
    return MODES[(Math.max(1, tier || 1) - 1) % MODES.length];
  }

  function getMeta(mode) {
    var m = META[mode];
    if (!m) return null;
    var arr = isEn() ? m.en : m.tr;
    return { title: arr[0], intro: arr[1], label: arr[2] };
  }

  function randInt(n) {
    return Math.floor(Math.random() * n);
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = randInt(i + 1);
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function bindPress(el, fn) {
    if (!el) return;
    el.addEventListener("pointerdown", function (e) {
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      fn();
    }, { passive: false });
  }

  // Initialize state & render initial DOM inside #mg-custom-wrap
  function init(game, mode, tier) {
    var mg = game.minigame;
    mg.c = {};
    var c = mg.c;

    if (mode === "forge") {
      mg.locksTotal = 3;
      c.pos = 0.1; c.dir = 1; c.speed = 1.35; c.target = 0.35 + Math.random() * 0.35; c.half = 0.14;
    } else if (mode === "archery") {
      mg.locksTotal = 4;
      c.target = randInt(9); c.maxTime = 1.65; c.timer = c.maxTime;
    } else if (mode === "cipher") {
      mg.locksTotal = 4;
      c.pool = ["ᛟ", "ᛉ", "ᛞ", "ᛇ", "ᚹ", "ᛃ"];
      setupCipherRound(c);
    } else if (mode === "hold") {
      mg.locksTotal = 3;
      c.val = 0; c.holding = false; c.min = 0.58; c.max = 0.84; c.speed = 0.92;
    } else if (mode === "parry4") {
      mg.locksTotal = 4;
      c.dirs = ["up", "down", "left", "right"];
      c.target = c.dirs[randInt(4)]; c.maxTime = 1.75; c.timer = c.maxTime;
    } else if (mode === "oddone") {
      mg.locksTotal = 3;
      setupOddOneRound(c);
    } else if (mode === "lightning") {
      mg.locksTotal = 3;
      c.rod = randInt(4); c.isBolt = true; c.swapTimer = 0.95; c.maxTime = 6.5; c.timer = c.maxTime;
    } else if (mode === "alchemy") {
      mg.locksTotal = 3;
      c.items = ["🔥", "💧", "🌿", "⚡"];
      setupAlchemyRound(c);
    } else if (mode === "iceshatter") {
      mg.locksTotal = 4;
      setupIceRound(c);
    } else if (mode === "safegrid") {
      mg.locksTotal = 3;
      setupSafeGridRound(c);
    } else if (mode === "dial") {
      mg.locksTotal = 3;
      c.cur = 1; c.target = 1 + randInt(9); c.tick = 0.28; c.stepTime = 0.28;
    } else if (mode === "compass") {
      mg.locksTotal = 4;
      c.dirs = ["N", "S", "E", "W"];
      c.target = c.dirs[randInt(4)]; c.maxTime = 1.75; c.timer = c.maxTime;
    } else if (mode === "rhythm") {
      mg.locksTotal = 4;
      c.lane = randInt(3); c.y = 0; c.speed = 0.72;
    } else if (mode === "pairs") {
      mg.locksTotal = 3;
      var syms = shuffle(["💎", "💎", "🌙", "🌙", "🌸", "🌸"]);
      c.cards = syms; c.matched = [false, false, false, false, false, false];
      c.first = -1; c.second = -1; c.hideTimer = 0;
    } else if (mode === "boulder") {
      mg.locksTotal = 8;
      c.expect = "L"; c.maxTime = 5.5; c.timer = c.maxTime;
    } else if (mode === "whack") {
      mg.locksTotal = 4;
      c.slot = randInt(9); c.isFairy = false; c.popTimer = 1.25; c.maxTime = 8.0; c.timer = c.maxTime;
    } else if (mode === "stopwatch") {
      mg.locksTotal = 3;
      setupStopwatchRound(c);
    } else if (mode === "math") {
      mg.locksTotal = 3;
      setupMathRound(c);
    } else if (mode === "finale") {
      mg.locksTotal = 3;
      c.phase = 0; // 0: timing strike, 1: 4-way parry, 2: rapid cosmic surge
      c.pos = 0.1; c.dir = 1; c.speed = 1.45; c.target = 0.5; c.half = 0.15;
      c.parryDir = "up"; c.parryTimer = 2.0; c.parryMax = 2.0;
      c.surge = 0; c.surgeTimer = 3.8; c.surgeMax = 3.8;
    }

    render(game);
  }

  function setupCipherRound(c) {
    var picks = shuffle(c.pool).slice(0, 4);
    c.options = picks;
    c.targetIdx = randInt(4);
    c.targetSym = picks[c.targetIdx];
    c.maxTime = 2.2; c.timer = c.maxTime;
  }

  function setupOddOneRound(c) {
    var pairs = [["🔮", "🌑"], ["🌙", "☀️"], ["⭐", "✨"], ["💎", "🔷"], ["👁️", "🌀"]];
    var pair = pairs[randInt(pairs.length)];
    c.common = pair[0]; c.odd = pair[1]; c.oddIdx = randInt(9);
    c.maxTime = 3.2; c.timer = c.maxTime;
  }

  function setupAlchemyRound(c) {
    var a = randInt(4);
    var b = (a + 1 + randInt(3)) % 4;
    c.recipe = [a, b];
    c.step = 0;
    c.maxTime = 3.4; c.timer = c.maxTime;
  }

  function setupIceRound(c) {
    var idxs = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4);
    c.cracked = {};
    for (var i = 0; i < idxs.length; i++) c.cracked[idxs[i]] = true;
    c.maxTime = 4.6; c.timer = c.maxTime;
  }

  function setupSafeGridRound(c) {
    var idxs = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 3);
    c.safe = {};
    c.picked = {};
    for (var i = 0; i < idxs.length; i++) c.safe[idxs[i]] = true;
    c.phase = "show"; c.timer = 1.05;
  }

  function setupStopwatchRound(c) {
    c.time = 0;
    c.winMin = +(1.1 + Math.random() * 1.1).toFixed(2);
    c.winMax = +(c.winMin + 0.45).toFixed(2);
  }

  function setupMathRound(c) {
    var op = randInt(3);
    var a, b, ans, expr;
    if (op === 0) { a = 3 + randInt(12); b = 2 + randInt(11); ans = a + b; expr = a + " + " + b + " = ?"; }
    else if (op === 1) { a = 9 + randInt(12); b = 2 + randInt(8); ans = a - b; expr = a + " - " + b + " = ?"; }
    else { a = 2 + randInt(7); b = 2 + randInt(5); ans = a * b; expr = a + " × " + b + " = ?"; }
    var d1 = ans + (Math.random() < 0.5 ? 2 : -2);
    var d2 = ans + (Math.random() < 0.5 ? 3 : -1);
    if (d1 === ans || d1 < 0) d1 = ans + 4;
    if (d2 === ans || d2 === d1 || d2 < 0) d2 = ans + 1;
    c.expr = expr;
    c.answer = ans;
    c.options = shuffle([ans, d1, d2]);
    c.maxTime = 3.6; c.timer = c.maxTime;
  }

  function render(game) {
    var wrap = game.el.mgCustomWrap;
    if (!wrap) return;
    var mg = game.minigame;
    var mode = mg.mode;
    var c = mg.c || {};
    wrap.innerHTML = "";

    if (mode === "forge") {
      wrap.innerHTML =
        "<div class='mg-bar-track'><div id='mgc-zone' class='mg-target-zone mg-forge-zone'></div><div id='mgc-cur' class='mg-cursor'></div></div>" +
        "<button id='mgc-btn' class='pixel-btn btn-primary mg-strike-btn' type='button'>" + txt("DÖV!", "STRIKE!") + "</button>";
      updateVisuals(game);
      bindPress(wrap.querySelector("#mgc-btn"), function () { action(game, "strike"); });
    } else if (mode === "archery") {
      var html = "<div class='mg-timer-track'><div id='mgc-bar' class='mg-timer-fill'></div></div><div class='mg-grid-3'>";
      for (var i = 0; i < 9; i++) {
        html += "<button class='rune-btn mg-cell" + (i === c.target ? " active-rune" : "") + "' data-i='" + i + "' type='button'>" + (i === c.target ? "🎯" : "·") + "</button>";
      }
      html += "</div>";
      wrap.innerHTML = html;
      bindCells(wrap, function (idx) { action(game, "cell", idx); });
    } else if (mode === "cipher") {
      var ch = "<div class='mg-duel-prompt'>" + txt("HEDEF: ", "MATCH: ") + "<span style='font-size:20px;color:#ffd166'>" + c.targetSym + "</span></div>" +
        "<div class='mg-timer-track'><div id='mgc-bar' class='mg-timer-fill'></div></div><div class='mg-runes-grid'>";
      for (var ci = 0; ci < 4; ci++) {
        ch += "<button class='rune-btn mg-cell' data-i='" + ci + "' type='button'>" + c.options[ci] + "</button>";
      }
      ch += "</div>";
      wrap.innerHTML = ch;
      bindCells(wrap, function (idx) { action(game, "cell", idx); });
    } else if (mode === "hold") {
      wrap.innerHTML =
        "<div class='mg-bar-track'><div id='mgc-zone' class='mg-target-zone'></div><div id='mgc-fill' class='mg-mash-fill'></div></div>" +
        "<button id='mgc-hold' class='pixel-btn btn-primary mg-strike-btn' type='button'>" + txt("BASILI TUT & BIRAK", "HOLD & RELEASE") + "</button>";
      updateVisuals(game);
      var hb = wrap.querySelector("#mgc-hold");
      if (hb) {
        hb.addEventListener("pointerdown", function (e) { if (e.cancelable) e.preventDefault(); e.stopPropagation(); action(game, "holdStart"); }, { passive: false });
        hb.addEventListener("pointerup", function (e) { if (e.cancelable) e.preventDefault(); e.stopPropagation(); action(game, "holdEnd"); }, { passive: false });
        hb.addEventListener("pointercancel", function () { action(game, "holdEnd"); });
      }
    } else if (mode === "parry4") {
      var labels = isEn() ? { up: "HIGH ATTACK!", down: "LOW ATTACK!", left: "LEFT ATTACK!", right: "RIGHT ATTACK!" } : { up: "YUKARIDAN SALDIRI!", down: "ALTTAN SALDIRI!", left: "SOLDAN SALDIRI!", right: "SAĞDAN SALDIRI!" };
      wrap.innerHTML =
        "<div class='mg-duel-prompt'>" + labels[c.target] + "</div>" +
        "<div class='mg-timer-track'><div id='mgc-bar' class='mg-timer-fill'></div></div>" +
        "<div class='mg-runes-grid'>" +
        "<button class='pixel-btn btn-primary mg-dir' data-d='up' type='button'>" + txt("YUKARI", "UP") + "</button>" +
        "<button class='pixel-btn btn-market mg-dir' data-d='down' type='button'>" + txt("AŞAĞI", "DOWN") + "</button>" +
        "<button class='pixel-btn btn-secondary mg-dir' data-d='left' type='button'>" + txt("SOL", "LEFT") + "</button>" +
        "<button class='pixel-btn btn-secondary mg-dir' data-d='right' type='button'>" + txt("SAĞ", "RIGHT") + "</button>" +
        "</div>";
      bindDirs(wrap, function (d) { action(game, "dir", d); });
    } else if (mode === "oddone") {
      var oh = "<div class='mg-timer-track'><div id='mgc-bar' class='mg-timer-fill'></div></div><div class='mg-grid-3'>";
      for (var oi = 0; oi < 9; oi++) {
        oh += "<button class='rune-btn mg-cell' data-i='" + oi + "' type='button'>" + (oi === c.oddIdx ? c.odd : c.common) + "</button>";
      }
      oh += "</div>";
      wrap.innerHTML = oh;
      bindCells(wrap, function (idx) { action(game, "cell", idx); });
    } else if (mode === "lightning") {
      var lh = "<div class='mg-timer-track'><div id='mgc-bar' class='mg-timer-fill'></div></div><div class='mg-runes-grid'>";
      for (var li = 0; li < 4; li++) {
        var sym = li === c.rod ? (c.isBolt ? "⚡" : "💨") : "│";
        lh += "<button class='rune-btn mg-cell" + (li === c.rod && c.isBolt ? " active-rune" : "") + "' data-i='" + li + "' type='button'>" + sym + "</button>";
      }
      lh += "</div>";
      wrap.innerHTML = lh;
      bindCells(wrap, function (idx) { action(game, "cell", idx); });
    } else if (mode === "alchemy") {
      var r1 = c.items[c.recipe[0]], r2 = c.items[c.recipe[1]];
      var ah = "<div class='mg-duel-prompt'>" + txt("TARİF: ", "RECIPE: ") + (c.step === 0 ? "[" + r1 + "] → " + r2 : "✓ → [" + r2 + "]") + "</div>" +
        "<div class='mg-timer-track'><div id='mgc-bar' class='mg-timer-fill'></div></div><div class='mg-runes-grid'>";
      for (var ai = 0; ai < 4; ai++) {
        ah += "<button class='rune-btn mg-cell' data-i='" + ai + "' type='button'>" + c.items[ai] + "</button>";
      }
      ah += "</div>";
      wrap.innerHTML = ah;
      bindCells(wrap, function (idx) { action(game, "cell", idx); });
    } else if (mode === "iceshatter") {
      var ih = "<div class='mg-timer-track'><div id='mgc-bar' class='mg-timer-fill'></div></div><div class='mg-grid-3'>";
      for (var ii = 0; ii < 9; ii++) {
        var cr = Boolean(c.cracked[ii]);
        ih += "<button class='rune-btn mg-cell" + (cr ? " active-rune" : "") + "' data-i='" + ii + "' type='button'>" + (cr ? "🧊" : "·") + "</button>";
      }
      ih += "</div>";
      wrap.innerHTML = ih;
      bindCells(wrap, function (idx) { action(game, "cell", idx); });
    } else if (mode === "safegrid") {
      var sh = "<div class='mg-duel-prompt'>" + (c.phase === "show" ? txt("TAŞLARI EZBERLE!", "MEMORIZE STONES!") : txt("GÜVENLİ TAŞLARA BAS!", "STEP ON SAFE STONES!")) + "</div><div class='mg-grid-3'>";
      for (var si = 0; si < 9; si++) {
        var icon = "⬛";
        var cls = "";
        if (c.phase === "show") {
          icon = c.safe[si] ? "🪨" : "🔥";
          cls = c.safe[si] ? " active-rune" : " mimic-reveal-trap";
        } else if (c.picked[si]) {
          icon = "🪨"; cls = " active-rune";
        }
        sh += "<button class='rune-btn mg-cell" + cls + "' data-i='" + si + "' type='button'>" + icon + "</button>";
      }
      sh += "</div>";
      wrap.innerHTML = sh;
      bindCells(wrap, function (idx) { action(game, "cell", idx); });
    } else if (mode === "dial") {
      wrap.innerHTML =
        "<div class='mg-duel-prompt'>" + txt("HEDEF ŞİFRE: ", "TARGET CODE: ") + "<span style='color:#ffd166;font-size:16px'>" + c.target + "</span></div>" +
        "<div id='mgc-dial' class='mg-stopwatch-display'>" + c.cur + "</div>" +
        "<button id='mgc-btn' class='pixel-btn btn-primary mg-strike-btn' type='button'>" + txt("KİLİTLE!", "LOCK!") + "</button>";
      bindPress(wrap.querySelector("#mgc-btn"), function () { action(game, "strike"); });
    } else if (mode === "compass") {
      var cLbl = isEn() ? { N: "NORTH", S: "SOUTH", E: "EAST", W: "WEST" } : { N: "KUZEY", S: "GÜNEY", E: "DOĞU", W: "BATI" };
      wrap.innerHTML =
        "<div class='mg-duel-prompt'>" + txt("YÖN: ", "HEAD: ") + cLbl[c.target] + "</div>" +
        "<div class='mg-timer-track'><div id='mgc-bar' class='mg-timer-fill'></div></div>" +
        "<div class='mg-runes-grid'>" +
        "<button class='pixel-btn btn-primary mg-dir' data-d='N' type='button'>" + cLbl.N + "</button>" +
        "<button class='pixel-btn btn-market mg-dir' data-d='S' type='button'>" + cLbl.S + "</button>" +
        "<button class='pixel-btn btn-secondary mg-dir' data-d='W' type='button'>" + cLbl.W + "</button>" +
        "<button class='pixel-btn btn-secondary mg-dir' data-d='E' type='button'>" + cLbl.E + "</button>" +
        "</div>";
      bindDirs(wrap, function (d) { action(game, "dir", d); });
    } else if (mode === "rhythm") {
      var rh = "<div class='mg-lanes-3'>";
      for (var rl = 0; rl < 3; rl++) {
        rh += "<div class='mg-lane'><div class='mg-lane-hit'></div>" + (rl === c.lane ? "<div id='mgc-note' class='mg-note'>♪</div>" : "") + "</div>";
      }
      rh += "</div><div class='mg-mimic-row'>";
      for (var rb = 0; rb < 3; rb++) {
        rh += "<button class='pixel-btn btn-primary mg-cell' data-i='" + rb + "' type='button'>" + (rb + 1) + "</button>";
      }
      rh += "</div>";
      wrap.innerHTML = rh;
      updateVisuals(game);
      bindCells(wrap, function (idx) { action(game, "cell", idx); });
    } else if (mode === "pairs") {
      var ph = "<div class='mg-grid-3'>";
      for (var pi = 0; pi < 6; pi++) {
        var open = c.matched[pi] || pi === c.first || pi === c.second;
        ph += "<button class='rune-btn mg-cell" + (open ? " active-rune" : "") + "' data-i='" + pi + "' type='button'>" + (open ? c.cards[pi] : "?") + "</button>";
      }
      ph += "</div>";
      wrap.innerHTML = ph;
      bindCells(wrap, function (idx) { action(game, "cell", idx); });
    } else if (mode === "boulder") {
      wrap.innerHTML =
        "<div class='mg-duel-prompt'>" + (c.expect === "L" ? txt("SOLA VUR!", "STRIKE LEFT!") : txt("SAĞA VUR!", "STRIKE RIGHT!")) + "</div>" +
        "<div class='mg-timer-track'><div id='mgc-bar' class='mg-timer-fill'></div></div>" +
        "<div class='mg-duel-btns'>" +
        "<button class='pixel-btn " + (c.expect === "L" ? "btn-primary" : "btn-secondary") + " mg-dir' data-d='L' type='button'>" + txt("SOL", "LEFT") + "</button>" +
        "<button class='pixel-btn " + (c.expect === "R" ? "btn-primary" : "btn-secondary") + " mg-dir' data-d='R' type='button'>" + txt("SAĞ", "RIGHT") + "</button>" +
        "</div>";
      bindDirs(wrap, function (d) { action(game, "dir", d); });
    } else if (mode === "whack") {
      var wh = "<div class='mg-timer-track'><div id='mgc-bar' class='mg-timer-fill'></div></div><div class='mg-grid-3'>";
      for (var wi = 0; wi < 9; wi++) {
        var ws = wi === c.slot ? (c.isFairy ? "🧚" : "👻") : "🪦";
        var wc = wi === c.slot ? (c.isFairy ? " mimic-reveal-trap" : " active-rune") : "";
        wh += "<button class='rune-btn mg-cell" + wc + "' data-i='" + wi + "' type='button'>" + ws + "</button>";
      }
      wh += "</div>";
      wrap.innerHTML = wh;
      bindCells(wrap, function (idx) { action(game, "cell", idx); });
    } else if (mode === "stopwatch") {
      wrap.innerHTML =
        "<div class='mg-duel-prompt'>" + txt("HEDEF: ", "TARGET: ") + c.winMin.toFixed(2) + "s – " + c.winMax.toFixed(2) + "s</div>" +
        "<div id='mgc-dial' class='mg-stopwatch-display'>" + c.time.toFixed(2) + "s</div>" +
        "<button id='mgc-btn' class='pixel-btn btn-primary mg-strike-btn' type='button'>" + txt("DUR!", "STOP!") + "</button>";
      bindPress(wrap.querySelector("#mgc-btn"), function () { action(game, "strike"); });
    } else if (mode === "math") {
      var mh = "<div class='mg-duel-prompt'>" + c.expr + "</div>" +
        "<div class='mg-timer-track'><div id='mgc-bar' class='mg-timer-fill'></div></div><div class='mg-mimic-row'>";
      for (var mi = 0; mi < 3; mi++) {
        mh += "<button class='rune-btn mg-cell' data-i='" + mi + "' type='button'>" + c.options[mi] + "</button>";
      }
      mh += "</div>";
      wrap.innerHTML = mh;
      bindCells(wrap, function (idx) { action(game, "cell", idx); });
    } else if (mode === "finale") {
      if (c.phase === 0) {
        wrap.innerHTML =
          "<div class='mg-duel-prompt'>" + txt("1/3: EVREN ZAMANLAMASI", "1/3: COSMIC TIMING") + "</div>" +
          "<div class='mg-bar-track'><div id='mgc-zone' class='mg-target-zone'></div><div id='mgc-cur' class='mg-cursor'></div></div>" +
          "<button id='mgc-btn' class='pixel-btn btn-primary mg-strike-btn' type='button'>" + txt("VUR!", "STRIKE!") + "</button>";
        updateVisuals(game);
        bindPress(wrap.querySelector("#mgc-btn"), function () { action(game, "strike"); });
      } else if (c.phase === 1) {
        var fl = isEn() ? { up: "UP", down: "DOWN", left: "LEFT", right: "RIGHT" } : { up: "YUKARI", down: "AŞAĞI", left: "SOL", right: "SAĞ" };
        wrap.innerHTML =
          "<div class='mg-duel-prompt'>" + txt("2/3: YÖN MÜHRÜ — ", "2/3: DIRECTION — ") + fl[c.parryDir] + "</div>" +
          "<div class='mg-timer-track'><div id='mgc-bar' class='mg-timer-fill'></div></div>" +
          "<div class='mg-runes-grid'>" +
          "<button class='pixel-btn btn-primary mg-dir' data-d='up' type='button'>" + fl.up + "</button>" +
          "<button class='pixel-btn btn-market mg-dir' data-d='down' type='button'>" + fl.down + "</button>" +
          "<button class='pixel-btn btn-secondary mg-dir' data-d='left' type='button'>" + fl.left + "</button>" +
          "<button class='pixel-btn btn-secondary mg-dir' data-d='right' type='button'>" + fl.right + "</button>" +
          "</div>";
        bindDirs(wrap, function (d) { action(game, "dir", d); });
      } else {
        wrap.innerHTML =
          "<div class='mg-duel-prompt'>" + txt("3/3: EVREN GÜCÜNÜ DOLDUR!", "3/3: COSMIC SURGE!") + "</div>" +
          "<div class='mg-timer-track'><div id='mgc-bar' class='mg-timer-fill'></div></div>" +
          "<div class='mg-mash-track'><div id='mgc-fill' class='mg-mash-fill'></div></div>" +
          "<button id='mgc-btn' class='pixel-btn btn-primary mg-strike-btn' type='button'>" + txt("HIZLI BAS!", "TAP FAST!") + "</button>";
        updateVisuals(game);
        bindPress(wrap.querySelector("#mgc-btn"), function () { action(game, "surge"); });
      }
    }
  }

  function bindCells(wrap, fn) {
    var btns = wrap.querySelectorAll ? wrap.querySelectorAll(".mg-cell") : [];
    for (var i = 0; i < btns.length; i++) {
      (function (b) {
        var idx = parseInt(b.getAttribute("data-i"), 10);
        bindPress(b, function () { fn(idx); });
      })(btns[i]);
    }
  }

  function bindDirs(wrap, fn) {
    var btns = wrap.querySelectorAll ? wrap.querySelectorAll(".mg-dir") : [];
    for (var i = 0; i < btns.length; i++) {
      (function (b) {
        var d = b.getAttribute("data-d");
        bindPress(b, function () { fn(d); });
      })(btns[i]);
    }
  }

  function updateVisuals(game) {
    var wrap = game.el.mgCustomWrap;
    if (!wrap || !wrap.querySelector) return;
    var mg = game.minigame;
    var mode = mg.mode;
    var c = mg.c || {};
    var bar = wrap.querySelector("#mgc-bar");
    var zone = wrap.querySelector("#mgc-zone");
    var cur = wrap.querySelector("#mgc-cur");
    var fill = wrap.querySelector("#mgc-fill");
    var dial = wrap.querySelector("#mgc-dial");
    var note = wrap.querySelector("#mgc-note");

    if (bar && c.maxTime) bar.style.width = Math.max(0, (c.timer / c.maxTime) * 100).toFixed(1) + "%";
    if (mode === "forge" || (mode === "finale" && c.phase === 0)) {
      if (zone) { zone.style.left = ((c.target - c.half) * 100).toFixed(1) + "%"; zone.style.width = (c.half * 200).toFixed(1) + "%"; }
      if (cur) cur.style.left = (c.pos * 100).toFixed(1) + "%";
    } else if (mode === "hold") {
      if (zone) { zone.style.left = (c.min * 100).toFixed(1) + "%"; zone.style.width = ((c.max - c.min) * 100).toFixed(1) + "%"; }
      if (fill) fill.style.width = Math.min(100, c.val * 100).toFixed(1) + "%";
    } else if (mode === "dial" && dial) {
      dial.textContent = String(c.cur);
    } else if (mode === "stopwatch" && dial) {
      dial.textContent = c.time.toFixed(2) + "s";
    } else if (mode === "rhythm" && note) {
      note.style.top = Math.min(92, c.y * 100).toFixed(1) + "%";
    } else if (mode === "finale" && c.phase === 1 && bar) {
      bar.style.width = Math.max(0, (c.parryTimer / c.parryMax) * 100).toFixed(1) + "%";
    } else if (mode === "finale" && c.phase === 2) {
      if (bar) bar.style.width = Math.max(0, (c.surgeTimer / c.surgeMax) * 100).toFixed(1) + "%";
      if (fill) fill.style.width = Math.min(100, c.surge).toFixed(1) + "%";
    }
  }

  function update(game, dt) {
    var mg = game.minigame;
    var mode = mg.mode;
    var c = mg.c || {};

    if (mode === "forge" || (mode === "finale" && c.phase === 0)) {
      c.pos += c.dir * c.speed * dt;
      if (c.pos >= 0.96) { c.pos = 0.96; c.dir = -1; }
      else if (c.pos <= 0.04) { c.pos = 0.04; c.dir = 1; }
      updateVisuals(game);
    } else if (mode === "hold") {
      if (c.holding) {
        c.val = Math.min(1, c.val + c.speed * dt);
        if (c.val >= 1) { c.holding = false; c.val = 0; game.failMinigameStep(txt("AŞIRI ISINDI!", "OVERHEATED!")); }
      } else {
        c.val = Math.max(0, c.val - 0.55 * dt);
      }
      updateVisuals(game);
    } else if (mode === "archery" || mode === "cipher" || mode === "parry4" || mode === "oddone" || mode === "alchemy" || mode === "iceshatter" || mode === "compass" || mode === "boulder" || mode === "math") {
      c.timer -= dt;
      updateVisuals(game);
      if (c.timer <= 0) {
        onFailReset(game, mode, c);
        game.failMinigameStep(txt("SÜRE DOLDU!", "TIME UP!"));
      }
    } else if (mode === "lightning") {
      c.timer -= dt;
      c.swapTimer -= dt;
      if (c.swapTimer <= 0) {
        c.rod = randInt(4);
        c.isBolt = Math.random() < 0.65;
        c.swapTimer = 0.82;
        render(game);
      } else {
        updateVisuals(game);
      }
      if (c.timer <= 0) {
        c.timer = c.maxTime;
        game.failMinigameStep(txt("SÜRE DOLDU!", "TIME UP!"));
      }
    } else if (mode === "safegrid") {
      if (c.phase === "show") {
        c.timer -= dt;
        if (c.timer <= 0) { c.phase = "pick"; render(game); }
      }
    } else if (mode === "dial") {
      c.tick -= dt;
      if (c.tick <= 0) {
        c.tick = c.stepTime;
        c.cur = (c.cur % 9) + 1;
        updateVisuals(game);
      }
    } else if (mode === "rhythm") {
      c.y += c.speed * dt;
      updateVisuals(game);
      if (c.y >= 1.0) {
        c.lane = randInt(3); c.y = 0;
        render(game);
        game.failMinigameStep(txt("NOTA KAÇTI!", "MISSED NOTE!"));
      }
    } else if (mode === "pairs") {
      if (c.hideTimer > 0) {
        c.hideTimer -= dt;
        if (c.hideTimer <= 0) { c.first = -1; c.second = -1; render(game); }
      }
    } else if (mode === "whack") {
      c.timer -= dt;
      c.popTimer -= dt;
      if (c.popTimer <= 0) {
        c.slot = randInt(9);
        c.isFairy = Math.random() < 0.25;
        c.popTimer = 1.15;
        render(game);
      } else {
        updateVisuals(game);
      }
      if (c.timer <= 0) {
        c.timer = c.maxTime;
        game.failMinigameStep(txt("SÜRE DOLDU!", "TIME UP!"));
      }
    } else if (mode === "stopwatch") {
      c.time += dt * 1.15;
      if (c.time > 3.2) { c.time = 0; game.failMinigameStep(txt("ÇOK GEÇ!", "TOO LATE!")); }
      updateVisuals(game);
    } else if (mode === "finale") {
      if (c.phase === 1) {
        c.parryTimer -= dt;
        updateVisuals(game);
        if (c.parryTimer <= 0) {
          c.parryDir = ["up", "down", "left", "right"][randInt(4)];
          c.parryTimer = c.parryMax;
          render(game);
          game.failMinigameStep(txt("GEÇ KALDIN!", "TOO SLOW!"));
        }
      } else if (c.phase === 2) {
        c.surgeTimer -= dt;
        c.surge = Math.max(0, c.surge - 14 * dt);
        updateVisuals(game);
        if (c.surgeTimer <= 0) {
          c.surge = 20; c.surgeTimer = c.surgeMax;
          game.failMinigameStep(txt("SÜRE DOLDU!", "TIME UP!"));
        }
      }
    }
  }

  function onFailReset(game, mode, c) {
    if (mode === "archery") { c.target = randInt(9); c.timer = c.maxTime; }
    else if (mode === "cipher") { setupCipherRound(c); }
    else if (mode === "parry4") { c.target = c.dirs[randInt(4)]; c.timer = c.maxTime; }
    else if (mode === "oddone") { setupOddOneRound(c); }
    else if (mode === "alchemy") { setupAlchemyRound(c); }
    else if (mode === "iceshatter") { setupIceRound(c); game.minigame.locksBroken = 0; }
    else if (mode === "safegrid") { setupSafeGridRound(c); game.minigame.locksBroken = 0; }
    else if (mode === "compass") { c.target = c.dirs[randInt(4)]; c.timer = c.maxTime; }
    else if (mode === "boulder") { c.timer = c.maxTime; }
    else if (mode === "math") { setupMathRound(c); }
    render(game);
  }

  function action(game, type, val) {
    if (game.state !== "minigame") return;
    var mg = game.minigame;
    var mode = mg.mode;
    var c = mg.c || {};

    if (mode === "forge" && type === "strike") {
      if (Math.abs(c.pos - c.target) <= c.half) {
        c.target = 0.22 + Math.random() * 0.56;
        c.speed = Math.min(2.3, c.speed + 0.25);
        game.advanceMinigameStep(txt("TAM İSABET!", "CLEAN FORGE!"));
        if (game.state === "minigame") render(game);
      } else {
        game.failMinigameStep(txt("ISKALADIN!", "MISSED!"));
      }
    } else if (mode === "archery" && type === "cell") {
      if (val === c.target) {
        c.target = (c.target + 1 + randInt(8)) % 9;
        c.timer = Math.max(1.05, c.maxTime - 0.12);
        game.advanceMinigameStep(txt("TAM ON İKİDEN!", "BULLSEYE!"));
        if (game.state === "minigame") render(game);
      } else {
        game.failMinigameStep(txt("BOŞA GİTTİ!", "MISSED TARGET!"));
      }
    } else if (mode === "cipher" && type === "cell") {
      if (val === c.targetIdx) {
        setupCipherRound(c);
        game.advanceMinigameStep(txt("ŞİFRE ÇÖZÜLDÜ!", "CIPHER MATCHED!"));
        if (game.state === "minigame") render(game);
      } else {
        onFailReset(game, mode, c);
        game.failMinigameStep(txt("YANLIŞ SEMBOL!", "WRONG SYMBOL!"));
      }
    } else if (mode === "hold") {
      if (type === "holdStart") { c.holding = true; }
      else if (type === "holdEnd" && c.holding) {
        c.holding = false;
        if (c.val >= c.min && c.val <= c.max) {
          c.val = 0;
          c.min = +(0.35 + Math.random() * 0.32).toFixed(2);
          c.max = +(c.min + 0.24).toFixed(2);
          game.advanceMinigameStep(txt("MÜKEMMEL ISI!", "PERFECT HEAT!"));
          if (game.state === "minigame") render(game);
        } else {
          c.val = 0;
          game.failMinigameStep(txt("YANLIŞ ISI!", "WRONG HEAT!"));
        }
      }
    } else if (mode === "parry4" && type === "dir") {
      if (val === c.target) {
        c.target = c.dirs[randInt(4)];
        c.timer = Math.max(0.95, c.maxTime - 0.1);
        game.advanceMinigameStep(txt("BLOKLANDI!", "PARRIED!"));
        if (game.state === "minigame") render(game);
      } else {
        onFailReset(game, mode, c);
        game.failMinigameStep(txt("YANLIŞ YÖN!", "WRONG DIRECTION!"));
      }
    } else if (mode === "oddone" && type === "cell") {
      if (val === c.oddIdx) {
        setupOddOneRound(c);
        game.advanceMinigameStep(txt("BULDUN!", "SPOTTED!"));
        if (game.state === "minigame") render(game);
      } else {
        onFailReset(game, mode, c);
        game.failMinigameStep(txt("YANLIŞ KÜRE!", "WRONG ORB!"));
      }
    } else if (mode === "lightning" && type === "cell") {
      if (val === c.rod && c.isBolt) {
        c.rod = (c.rod + 1 + randInt(3)) % 4;
        c.isBolt = true;
        c.swapTimer = 0.85;
        game.advanceMinigameStep(txt("YILDIRIM YAKALANDI!", "BOLT CAUGHT!"));
        if (game.state === "minigame") render(game);
      } else {
        game.failMinigameStep(txt("SAHTE DUMAN!", "DECOY!"));
      }
    } else if (mode === "alchemy" && type === "cell") {
      if (val === c.recipe[c.step]) {
        c.step += 1;
        if (c.step >= 2) {
          setupAlchemyRound(c);
          game.advanceMinigameStep(txt("İKSİR HAZIR!", "POTION BREWED!"));
          if (game.state === "minigame") render(game);
        } else {
          window.VoidRun.Audio.playBuy();
          render(game);
        }
      } else {
        onFailReset(game, mode, c);
        game.failMinigameStep(txt("İKSİR PATLADI!", "WRONG MIX!"));
      }
    } else if (mode === "iceshatter" && type === "cell") {
      if (c.cracked[val]) {
        delete c.cracked[val];
        game.advanceMinigameStep(txt("BUZ KIRILDI!", "ICE SHATTERED!"));
        if (game.state === "minigame") render(game);
      } else {
        game.failMinigameStep(txt("SAĞLAM BUZ!", "SOLID ICE!"));
      }
    } else if (mode === "safegrid" && type === "cell") {
      if (c.phase !== "pick" || c.picked[val]) return;
      if (c.safe[val]) {
        c.picked[val] = true;
        game.advanceMinigameStep(txt("GÜVENLİ ADIM!", "SAFE STEP!"));
        if (game.state === "minigame") render(game);
      } else {
        onFailReset(game, mode, c);
        game.failMinigameStep(txt("LAVA BASTIN!", "HIT LAVA!"));
      }
    } else if (mode === "dial" && type === "strike") {
      if (c.cur === c.target) {
        c.target = 1 + randInt(9);
        c.stepTime = Math.max(0.18, c.stepTime - 0.03);
        game.advanceMinigameStep(txt("PİM AÇILDI!", "PIN LOCKED!"));
        if (game.state === "minigame") render(game);
      } else {
        game.failMinigameStep(txt("YANLIŞ RAKAM!", "WRONG DIGIT!"));
      }
    } else if (mode === "compass" && type === "dir") {
      if (val === c.target) {
        c.target = c.dirs[randInt(4)];
        c.timer = Math.max(0.95, c.maxTime - 0.1);
        game.advanceMinigameStep(txt("DOĞRU YÖN!", "TRUE NORTH!"));
        if (game.state === "minigame") render(game);
      } else {
        onFailReset(game, mode, c);
        game.failMinigameStep(txt("ROTA ŞAŞTI!", "OFF COURSE!"));
      }
    } else if (mode === "rhythm" && type === "cell") {
      if (val === c.lane && c.y >= 0.52 && c.y <= 0.98) {
        c.lane = randInt(3); c.y = 0; c.speed = Math.min(1.15, c.speed + 0.08);
        game.advanceMinigameStep(txt("HARİKA RİTİM!", "PERFECT NOTE!"));
        if (game.state === "minigame") render(game);
      } else {
        game.failMinigameStep(txt("RİTİM KAÇTI!", "OFF BEAT!"));
      }
    } else if (mode === "pairs" && type === "cell") {
      if (c.hideTimer > 0 || c.matched[val] || val === c.first) return;
      if (c.first === -1) {
        c.first = val; render(game);
      } else {
        c.second = val;
        if (c.cards[c.first] === c.cards[c.second]) {
          c.matched[c.first] = true; c.matched[c.second] = true;
          c.first = -1; c.second = -1;
          game.advanceMinigameStep(txt("ÇİFT EŞLENDİ!", "PAIR MATCHED!"));
          if (game.state === "minigame") render(game);
        } else {
          c.hideTimer = 0.55;
          render(game);
          game.failMinigameStep(txt("EŞLEŞMEDİ!", "MISMATCH!"));
        }
      }
    } else if (mode === "boulder" && type === "dir") {
      if (val === c.expect) {
        c.expect = c.expect === "L" ? "R" : "L";
        game.advanceMinigameStep(txt("KAYA ÇATLADI!", "CRACKED!"));
        if (game.state === "minigame") render(game);
      } else {
        game.failMinigameStep(txt("TERS KOL!", "WRONG SIDE!"));
      }
    } else if (mode === "whack" && type === "cell") {
      if (val === c.slot && !c.isFairy) {
        c.slot = (c.slot + 1 + randInt(8)) % 9;
        c.isFairy = false;
        c.popTimer = 1.15;
        game.advanceMinigameStep(txt("HAYALET KOVULDU!", "BANISHED!"));
        if (game.state === "minigame") render(game);
      } else {
        game.failMinigameStep(c.isFairy && val === c.slot ? txt("PERİYE VURDUN!", "HIT FAIRY!") : txt("BOŞ MEZAR!", "MISSED!"));
      }
    } else if (mode === "stopwatch" && type === "strike") {
      if (c.time >= c.winMin && c.time <= c.winMax) {
        setupStopwatchRound(c);
        game.advanceMinigameStep(txt("TAM ZAMANINDA!", "SPOT ON!"));
        if (game.state === "minigame") render(game);
      } else {
        c.time = 0;
        game.failMinigameStep(txt("ZAMANI KAÇIRDIN!", "OUT OF WINDOW!"));
      }
    } else if (mode === "math" && type === "cell") {
      if (c.options[val] === c.answer) {
        setupMathRound(c);
        game.advanceMinigameStep(txt("DOĞRU CEVAP!", "CORRECT!"));
        if (game.state === "minigame") render(game);
      } else {
        onFailReset(game, mode, c);
        game.failMinigameStep(txt("YANLIŞ CEVAP!", "WRONG ANSWER!"));
      }
    } else if (mode === "finale") {
      if (c.phase === 0 && type === "strike") {
        if (Math.abs(c.pos - c.target) <= c.half) {
          c.phase = 1; c.parryDir = ["up", "down", "left", "right"][randInt(4)]; c.parryTimer = c.parryMax;
          game.advanceMinigameStep(txt("1. AŞAMA GEÇİLDİ!", "PHASE 1 CLEAR!"));
          if (game.state === "minigame") render(game);
        } else {
          game.failMinigameStep(txt("ISKALADIN!", "MISSED!"));
        }
      } else if (c.phase === 1 && type === "dir") {
        if (val === c.parryDir) {
          c.phase = 2; c.surge = 0; c.surgeTimer = c.surgeMax;
          game.advanceMinigameStep(txt("2. AŞAMA GEÇİLDİ!", "PHASE 2 CLEAR!"));
          if (game.state === "minigame") render(game);
        } else {
          game.failMinigameStep(txt("YANLIŞ YÖN!", "WRONG DIRECTION!"));
        }
      } else if (c.phase === 2 && type === "surge") {
        c.surge = Math.min(100, c.surge + 18);
        updateVisuals(game);
        if (c.surge >= 100) {
          game.advanceMinigameStep(txt("EVREN MÜHRÜ AÇILDI!", "COSMIC SEAL BROKEN!"));
        }
      }
    }
  }

  return {
    MODES: MODES,
    isCustom: isCustom,
    getModeForTier: getModeForTier,
    getMeta: getMeta,
    init: init,
    update: update,
    action: action,
    render: render,
  };
})();
