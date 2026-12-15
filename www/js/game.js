// VOIDRUN - Core Game Engine (Power-Ups, Missions, Close-Call Combos, Pause, Music & Biomes)

window.VoidRun = window.VoidRun || {};

window.VoidRun.Game = (function () {
  var STATE = {
    ONBOARDING: "onboarding",
    MENU: "menu",
    GUIDE: "guide",
    MARKET: "market",
    CHESTS: "chests",
    DAILY: "daily",
    WHEEL: "wheel",
    CHALLENGE: "challenge",
    FRIENDS: "friends",
    SETTINGS: "settings",
    BADGES: "badges",
    PLAYING: "playing",
    PAUSED: "paused",
    TOWER_APPROACH: "tower_approach",
    MINIGAME: "minigame",
    RESCUED: "rescued",
    DYING: "dying",
    GAMEOVER: "gameover",
  };

  function t(key) {
    return window.VoidRun.I18N ? window.VoidRun.I18N.t(key) : key;
  }

  function iEntry(group, id) {
    return window.VoidRun.I18N ? window.VoidRun.I18N.entry(group, id) : null;
  }

  function biomeNameForStage(stage) {
    var b = window.VoidRun.CONFIG.getBiomeForStage(stage);
    var isEn = window.VoidRun.I18N && window.VoidRun.I18N.getLang() === "en";
    return isEn ? (b.nameEn || b.name) : b.name;
  }

  function bossTypeForStage(stage) {
    var b = window.VoidRun.CONFIG.getBiomeForStage(stage);
    return (b && b.boss) || "dragon";
  }

  function bossTitleForType(type) {
    if (type === "shadowking") return t("boss_shadowking");
    if (type === "frostgiant") return t("boss_frostgiant");
    if (type === "voideye") return t("boss_voideye");
    if (type === "golem") return t("boss_golem");
    return t("boss_dragon");
  }

  var CHEST_PALETTES = {
    wood:   { body: "#8d5524", dark: "#5c3310", hi: "#b87333", band: "#3d465c", lock: "#ffd166", glow: "#ffba08" },
    iron:   { body: "#7b86a6", dark: "#464f69", hi: "#b8c4e0", band: "#2b3145", lock: "#72efdd", glow: "#90e0ef" },
    gold:   { body: "#e6b830", dark: "#9e7210", hi: "#fff3b0", band: "#ff8c2b", lock: "#ff3b3b", glow: "#ffd166" },
    void:   { body: "#5a189a", dark: "#240046", hi: "#c77dff", band: "#9d4edd", lock: "#72efdd", glow: "#e0aaff" },
    mythic: { body: "#b5173a", dark: "#590d22", hi: "#ff758f", band: "#ffd166", lock: "#4cc9f0", glow: "#ffd166" },
  };

  function makeChestSvg(chestId, isOpen, size) {
    var c = CHEST_PALETTES[chestId] || CHEST_PALETTES.wood;
    var s = size || 32;
    if (!isOpen) {
      return (
        "<svg viewBox='0 0 16 14' width='" + s + "' height='" + Math.round(s * 0.88) + "' shape-rendering='crispEdges' aria-hidden='true'>" +
          "<rect x='1' y='2' width='14' height='11' fill='#090b16'/>" +
          "<rect x='2' y='3' width='12' height='4' fill='" + c.body + "'/>" +
          "<rect x='2' y='3' width='12' height='1' fill='" + c.hi + "'/>" +
          "<rect x='2' y='7' width='12' height='5' fill='" + c.dark + "'/>" +
          "<rect x='3' y='8' width='10' height='3' fill='" + c.body + "'/>" +
          "<rect x='2' y='6' width='12' height='2' fill='" + c.band + "'/>" +
          "<rect x='4' y='3' width='2' height='9' fill='" + c.band + "'/>" +
          "<rect x='10' y='3' width='2' height='9' fill='" + c.band + "'/>" +
          "<rect x='6' y='5' width='4' height='4' fill='#090b16'/>" +
          "<rect x='7' y='6' width='2' height='2' fill='" + c.lock + "'/>" +
        "</svg>"
      );
    }
    // Open chest with raised lid & blazing light beam shooting out!
    return (
      "<svg viewBox='0 0 16 16' width='" + s + "' height='" + s + "' shape-rendering='crispEdges' aria-hidden='true'>" +
        "<rect x='4' y='0' width='8' height='7' fill='" + c.glow + "' opacity='0.55'/>" +
        "<rect x='6' y='1' width='4' height='6' fill='#fff5cc' opacity='0.85'/>" +
        "<rect x='1' y='2' width='14' height='4' fill='#090b16'/>" +
        "<rect x='2' y='3' width='12' height='2' fill='" + c.hi + "'/>" +
        "<rect x='4' y='3' width='2' height='2' fill='" + c.band + "'/>" +
        "<rect x='10' y='3' width='2' height='2' fill='" + c.band + "'/>" +
        "<rect x='1' y='7' width='14' height='8' fill='#090b16'/>" +
        "<rect x='2' y='8' width='12' height='2' fill='" + c.glow + "'/>" +
        "<rect x='2' y='10' width='12' height='4' fill='" + c.dark + "'/>" +
        "<rect x='3' y='10' width='10' height='3' fill='" + c.body + "'/>" +
        "<rect x='4' y='9' width='2' height='5' fill='" + c.band + "'/>" +
        "<rect x='10' y='9' width='2' height='5' fill='" + c.band + "'/>" +
        "<rect x='7' y='9' width='2' height='2' fill='" + c.lock + "'/>" +
      "</svg>"
    );
  }

  function Game(elements) {
    this.el = elements;
    this.renderer = new window.VoidRun.Renderer(elements.canvas);
    this.player = new window.VoidRun.Player(this.renderer.groundY);
    this.obstacles = new window.VoidRun.Obstacles();

    this.state = STATE.MENU;
    this.marketTab = "skins";
    this.highScore = window.VoidRun.Storage.getHighScore();
    this.profile = window.VoidRun.Storage.getProfile();
    window.VoidRun.Audio.applySettings(this.profile);
    this.resetConfirmArmed = false;
    this.deleteAcctConfirmArmed = false;

    this.animTime = 0;
    this.distance = 0;
    this.scoreFloat = 0;
    this.score = 0;
    this.stage = 1;
    this.runCoins = 0;
    this.speed = window.VoidRun.CONFIG.START_SPEED;
    this.cameraX = 0;
    this.currentSurfaceY = this.renderer.groundY;

    // Power-ups & Combo
    this.shieldActive = false;
    this.invulnTimer = 0;
    this.magnetTimer = 0;
    this.doubleTimer = 0;
    this.slowTimer = 0;
    this.darkTimer = 0;
    this.fury = 0;
    this.furyTimer = 0;
    this.furyMaxDuration = window.VoidRun.CONFIG.FURY_DURATION;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.guardTimer = 0;
    this.guardCooldown = 0;
    this.petOwlTimer = 0;
    this.petFairyTimer = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.runMaxCombo = 0;

    // Per-run mission tracking & Boss Wave / Revive state
    this.runStats = { coins: 0, stage: 1, duckBats: 0, closeCalls: 0, powerups: 0 };
    this.runBoons = { coinMult: 1, scoreMult: 1, dashCdMult: 1, guardCdMult: 1, picked: [] };
    this.socialTab = "friends";
    this.authMode = "register";
    this.nextBossScore = window.VoidRun.CONFIG.BOSS_FIRST_SCORE || 600;
    this.nextTowerScore = window.VoidRun.CONFIG.TOWER_QUEST_SCORE;
    this.nextEventScore = 220;
    this.towerTier = 0;
    this.reviveUsed = false;
    this.event = { type: null, timer: 0, spawnTimer: 0 };
    this.meteors = [];
    this.bonusTimer = 0;
    this.bonusCoinTimer = 0;
    this.shieldWaveTimer = 0;
    this.boss = { active: false, type: "dragon", timer: 0, fireTimer: 0, warningLane: null, warningTimer: 0, shotCount: 0, hitFlash: 0, fireballs: [], reflectedOrbs: [], chest: null, tower: null };
    this.minigame = { mode: "locks", pos: 0.1, dir: 1, locksBroken: 0, locksTotal: 3, lives: 3, zoneHalf: 0.17, speed: 1.15, duelTarget: "up", duelTimer: 1.6, duelMaxTime: 1.6, runeTarget: 0, runeTimer: 1.7, runeMaxTime: 1.7 };
    this.rescueCountdown = 0;
    this.rescueLastDigit = 3;
    this.tutorialTimer = 0;
    this.tutorialJumped = false;
    this.tutorialDucked = false;

    // UI timers & effects
    this.stageBannerTimer = 0;
    this.missionToastTimer = 0;
    this.particles = [];
    this.popups = [];
    this.shakeTime = 0;
    this.flashAlpha = 0;
    this.deathDelayTimer = 0;
    this.hasTappedOnce = false;

    this.lastFrameTime = 0;
    this.rafId = null;

    this.syncMuteIcons();
    this.applyLanguage();
    this.syncMenuStats();
    this.renderMarket();
    this.pendingInviteFriend = this.readInviteParam();
    // ALWAYS launch directly into Main Menu — zero forced login wall!
    this.state = STATE.MENU;
    this.showScreen(STATE.MENU);
    if (!this.profile.username) {
      var selfBoot = this;
      if (window.VoidRun.Storage.cloudRestoreByDevice) {
        window.VoidRun.Storage.cloudRestoreByDevice().then(function (r) {
          if (r && r.restored) {
            selfBoot.profile = window.VoidRun.Storage.getProfile();
            selfBoot.highScore = window.VoidRun.Storage.getHighScore();
            selfBoot.syncMenuStats();
            selfBoot.processPendingInvite();
          }
        });
      }
    } else {
      this.processPendingInvite();
    }
    if (window.VoidRun.Native && typeof window.VoidRun.Native.initAds === "function") {
      window.VoidRun.Native.initAds();
    }
  }

  Game.prototype.readInviteParam = function () {
    try {
      if (typeof window !== "undefined" && window.location && window.location.search) {
        var m = window.location.search.match(/[?&]add=([a-zA-Z0-9_]{3,14})/);
        if (m && m[1]) return m[1];
      }
    } catch (e) {}
    return null;
  };

  Game.prototype.processPendingInvite = function () {
    var self = this;
    if (!this.pendingInviteFriend) return;
    var target = this.pendingInviteFriend;
    this.pendingInviteFriend = null;
    var done = function (res) {
      if (res && res.ok) {
        if (self.el.missionToast) {
          self.el.missionToast.textContent = t("invite_auto_added") + target;
          self.el.missionToast.classList.remove("hidden");
          self.missionToastTimer = 3.2;
        }
        if (self.state === STATE.FRIENDS) self.renderFriends();
      }
    };
    if (window.VoidRun.Storage.hasCloud && window.VoidRun.Storage.hasCloud()) {
      window.VoidRun.Storage.cloudAddFriend(target).then(done);
    } else {
      done(window.VoidRun.Storage.addFriend(target));
    }
  };

  Game.prototype.getInviteLink = function () {
    var p = window.VoidRun.Storage.getProfile();
    var uname = p.username || "sovalye";
    try {
      if (typeof window !== "undefined" && window.location && (window.location.protocol === "http:" || window.location.protocol === "https:")) {
        return window.location.origin + window.location.pathname + "?add=" + encodeURIComponent(uname);
      }
    } catch (e) {}
    return "https://voidrun.app/?add=" + encodeURIComponent(uname);
  };

  Game.prototype.handleShareInvite = function () {
    var self = this;
    var p = window.VoidRun.Storage.getProfile();
    var link = this.getInviteLink();
    var shareText = t("invite_share_text") + (p.username || "");
    var showOk = function () {
      window.VoidRun.Audio.playBuy();
      if (self.el.inviteMsg) {
        self.el.inviteMsg.className = "social-msg ok";
        self.el.inviteMsg.textContent = t("invite_copied");
      }
    };
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      navigator.share({ title: "VOIDRUN", text: shareText, url: link }).then(showOk).catch(function () {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(link).then(showOk).catch(showOk);
        } else {
          showOk();
        }
      });
    } else if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(link).then(showOk).catch(showOk);
    } else {
      showOk();
    }
  };

  Game.prototype.toggleLanguage = function () {
    var cur = (this.profile && this.profile.lang) || "tr";
    var next = cur === "tr" ? "en" : "tr";
    this.profile = window.VoidRun.Storage.updateSetting("lang", next);
    this.applyLanguage();
    this.syncMenuStats();
    this.renderMarket();
    if (this.state === STATE.SETTINGS) this.renderSettings();
    if (this.state === STATE.BADGES) this.renderBadges();
    this.updateHud();
  };

  Game.prototype.applyLanguage = function () {
    var lang = (this.profile && this.profile.lang) || "tr";
    if (typeof document !== "undefined" && document.querySelectorAll) {
      var nodes = document.querySelectorAll("[data-i18n]");
      for (var i = 0; i < nodes.length; i++) {
        var key = nodes[i].getAttribute("data-i18n");
        if (key) nodes[i].textContent = t(key);
      }
    }
    if (this.el.btnLangMenu) {
      this.el.btnLangMenu.textContent = lang === "en" ? "EN" : "TR";
    }
    if (this.el.setLang) {
      this.el.setLang.textContent = lang === "en" ? "ENGLISH" : "TÜRKÇE";
    }
    if (this.el.usernameInput) this.el.usernameInput.placeholder = t("ph_username");
    if (this.el.passwordInput) this.el.passwordInput.placeholder = t("ph_password");
    if (this.el.friendInput) this.el.friendInput.placeholder = t("ph_friend");
    if (this.el.princessNameInput) this.el.princessNameInput.placeholder = t("ph_princess");
    if (this.el.promoInput) this.el.promoInput.placeholder = t("ph_promo");
  };

  Game.prototype.start = function () {
    var self = this;
    this.lastFrameTime = performance.now();

    function loop(now) {
      var rawDt = (now - self.lastFrameTime) / 1000;
      self.lastFrameTime = now;
      var dt = Math.min(0.05, Math.max(0, rawDt));

      self.update(dt);
      self.render();
      self.rafId = window.requestAnimationFrame(loop);
    }

    this.rafId = window.requestAnimationFrame(loop);
  };

  Game.prototype.handleResize = function () {
    this.renderer.resize();
    this.player.syncGround(this.renderer.groundY);
  };

  Game.prototype.toggleMute = function () {
    var isMuted = window.VoidRun.Storage.toggleMuted();
    window.VoidRun.Audio.setMuted(isMuted);
    if (!isMuted && this.state === STATE.PLAYING) {
      window.VoidRun.Audio.startMusic(this.stage);
    }
    this.syncMuteIcons();
  };

  Game.prototype.syncMuteIcons = function () {
    var icon = window.VoidRun.Audio.isMuted() ? "🔇" : "🔊";
    if (this.el.btnMuteHud) this.el.btnMuteHud.textContent = icon;
    if (this.el.btnMuteMenu) this.el.btnMuteMenu.textContent = icon;
  };

  Game.prototype.pauseGame = function () {
    if (this.state !== STATE.PLAYING) return;
    this.state = STATE.PAUSED;
    window.VoidRun.Audio.stopMusic();
    this.showScreen(STATE.PAUSED);
  };

  Game.prototype.resumeGame = function () {
    if (this.state !== STATE.PAUSED) return;
    this.state = STATE.PLAYING;
    this.lastFrameTime = performance.now();
    window.VoidRun.Audio.startMusic(this.stage);
    this.showScreen(STATE.PLAYING);
  };

  Game.prototype.getEquippedPerk = function () {
    var cfg = window.VoidRun.CONFIG;
    var id = this.profile.equippedSkin || "iron";
    for (var i = 0; i < cfg.SKINS.length; i++) {
      if (cfg.SKINS[i].id === id) return cfg.SKINS[i].perk || {};
    }
    return {};
  };

  Game.prototype.getUpgradeLevel = function (id) {
    var p = window.VoidRun.Storage.getProfile();
    return (p.upgrades && p.upgrades[id]) || 1;
  };

  Game.prototype.setMarketTab = function (tab) {
    this.marketTab = tab;
    if (this.el.tabSkins) this.el.tabSkins.classList.toggle("active", tab === "skins");
    if (this.el.tabUpgrades) this.el.tabUpgrades.classList.toggle("active", tab === "upgrades");
    if (this.el.tabItems) this.el.tabItems.classList.toggle("active", tab === "items");
    if (this.el.tabPets) this.el.tabPets.classList.toggle("active", tab === "pets");
    if (this.el.tabTrails) this.el.tabTrails.classList.toggle("active", tab === "trails");
    if (this.el.tabChests) this.el.tabChests.classList.toggle("active", tab === "chests");
    if (this.el.marketSkinsList) this.el.marketSkinsList.classList.toggle("hidden", tab !== "skins");
    if (this.el.marketUpgradesList) this.el.marketUpgradesList.classList.toggle("hidden", tab !== "upgrades");
    if (this.el.marketItemsList) this.el.marketItemsList.classList.toggle("hidden", tab !== "items");
    if (this.el.marketPetsList) this.el.marketPetsList.classList.toggle("hidden", tab !== "pets");
    if (this.el.marketTrailsList) this.el.marketTrailsList.classList.toggle("hidden", tab !== "trails");
  };

  Game.prototype.openMarket = function () {
    this.state = STATE.MARKET;
    this.setMarketTab(this.marketTab || "skins");
    this.renderMarket();
    this.showScreen(STATE.MARKET);
  };

  Game.prototype.openChests = function () {
    this.state = STATE.CHESTS;
    if (this.el.marketChestsList) this.el.marketChestsList.classList.remove("hidden");
    this.renderMarket();
    this.showScreen(STATE.CHESTS);
  };

  Game.prototype.openGuide = function () {
    this.state = STATE.GUIDE;
    this.showScreen(STATE.GUIDE);
  };

  Game.prototype.handlePlayClick = function () {
    this.startGame();
  };

  Game.prototype.startFromGuide = function () {
    window.VoidRun.Storage.markGuideSeen();
    this.startGame(true);
  };

  Game.prototype.openWheel = function () {
    this.state = STATE.WHEEL;
    this.renderWheel();
    this.showScreen(STATE.WHEEL);
  };

  Game.prototype.openChallenge = function () {
    this.state = STATE.CHALLENGE;
    this.renderChallenge();
    this.showScreen(STATE.CHALLENGE);
  };

  Game.prototype.renderChallenge = function () {
    var st = window.VoidRun.Storage.getTodayChallenge ? window.VoidRun.Storage.getTodayChallenge() : null;
    if (!st || !st.challenge) return;
    var ch = st.challenge;
    var isEn = window.VoidRun.I18N && window.VoidRun.I18N.getLang() === "en";
    if (this.el.challengeIcon) this.el.challengeIcon.textContent = ch.icon;
    if (this.el.challengeName) this.el.challengeName.textContent = (isEn ? ch.nameEn : ch.nameTr).toUpperCase();
    if (this.el.challengeDesc) this.el.challengeDesc.textContent = isEn ? ch.descEn : ch.descTr;
    if (this.el.challengeReward) {
      var extra = ch.chestId ? (" + 🎁") : "";
      this.el.challengeReward.textContent = "🏆 +" + ch.rewardGold + " " + t("lbl_gold_unit") + extra;
    }
    if (this.el.challengeStatus) {
      this.el.challengeStatus.textContent = st.completed ? t("ch_status_done") : "";
    }
    if (this.el.btnChallengeStart) {
      this.el.btnChallengeStart.disabled = !!st.completed;
      this.el.btnChallengeStart.textContent = st.completed ? t("ch_done_btn") : t("ch_start_btn");
    }
  };

  Game.prototype.startDailyChallenge = function () {
    var st = window.VoidRun.Storage.getTodayChallenge ? window.VoidRun.Storage.getTodayChallenge() : null;
    if (!st || !st.challenge || st.completed) return;
    this.startGame(false, st.challenge);
  };

  Game.prototype.checkDailyChallengeGoal = function () {
    if (!this.activeChallenge || this.challengeCompletedThisRun) return;
    var ch = this.activeChallenge;
    var val = ch.goalType === "coins" ? this.runCoins : this.score;
    if (val >= ch.target) {
      this.challengeCompletedThisRun = true;
      var res = window.VoidRun.Storage.completeTodayChallenge();
      if (res && res.ok) {
        window.VoidRun.Audio.playRescueFanfare();
        if (this.el.missionToast) {
          this.el.missionToast.textContent = t("ch_toast_done") + ch.rewardGold + " " + t("lbl_gold_unit");
          this.el.missionToast.classList.remove("hidden");
          this.missionToastTimer = 3.5;
        }
        this.syncMenuStats();
      }
    }
  };

  Game.prototype.renderWheel = function () {
    var cfg = window.VoidRun.CONFIG;
    var rewards = cfg.WHEEL_REWARDS || [];
    if (this.el.wheelDisc && !this.wheelBuilt) {
      this.wheelBuilt = true;
      var n = rewards.length;
      var step = 360 / n;
      var svg = "<svg viewBox='0 0 200 200' width='196' height='196'>";
      for (var i = 0; i < n; i++) {
        var a0 = (i * step - 90) * Math.PI / 180;
        var a1 = ((i + 1) * step - 90) * Math.PI / 180;
        var x0 = 100 + 98 * Math.cos(a0), y0 = 100 + 98 * Math.sin(a0);
        var x1 = 100 + 98 * Math.cos(a1), y1 = 100 + 98 * Math.sin(a1);
        var mid = ((i + 0.5) * step - 90) * Math.PI / 180;
        var tx = 100 + 62 * Math.cos(mid), ty = 100 + 62 * Math.sin(mid);
        svg += "<path d='M100,100 L" + x0.toFixed(1) + "," + y0.toFixed(1) + " A98,98 0 0,1 " + x1.toFixed(1) + "," + y1.toFixed(1) + " Z' fill='" + rewards[i].color + "' stroke='#14182b' stroke-width='2'/>";
        svg += "<text x='" + tx.toFixed(1) + "' y='" + ty.toFixed(1) + "' fill='#fff5cc' font-size='9' font-weight='900' text-anchor='middle' dominant-baseline='middle'>" + rewards[i].short + "</text>";
      }
      svg += "<circle cx='100' cy='100' r='16' fill='#14182b' stroke='#ffd166' stroke-width='3'/>";
      svg += "</svg>";
      this.el.wheelDisc.innerHTML = svg;
    }
    var canSpin = window.VoidRun.Storage.canSpinWheel();
    var canAdSpin = window.VoidRun.Storage.canAdSpinWheel && window.VoidRun.Storage.canAdSpinWheel();
    if (this.el.btnWheelSpin) {
      this.el.btnWheelSpin.disabled = !canSpin;
      this.el.btnWheelSpin.textContent = canSpin ? t("wheel_spin_btn") : t("wheel_done_btn");
    }
    if (this.el.btnWheelAd) {
      this.el.btnWheelAd.classList.toggle("hidden", !canAdSpin);
    }
    if (this.el.wheelResult && canSpin) {
      this.el.wheelResult.textContent = t("wheel_ready_msg");
    }
  };

  Game.prototype.spinWheel = function (isAdBonus) {
    var self = this;
    var res = window.VoidRun.Storage.spinDailyWheel(!!isAdBonus);
    if (!res.ok) return;
    var n = (window.VoidRun.CONFIG.WHEEL_REWARDS || []).length || 8;
    var sliceDeg = 360 / n;
    var targetAngle = 360 * 5 + (360 - (res.index + 0.5) * sliceDeg);
    this.wheelAngle = (this.wheelAngle || 0) + targetAngle;
    if (this.el.wheelDisc) {
      this.el.wheelDisc.style.transform = "rotate(" + this.wheelAngle.toFixed(1) + "deg)";
    }
    window.VoidRun.Audio.playRescueFanfare();
    var isEn = window.VoidRun.I18N && window.VoidRun.I18N.getLang() === "en";
    var rwLabel = isEn ? res.reward.labelEn : res.reward.labelTr;
    if (this.el.wheelResult) {
      this.el.wheelResult.textContent = t("wheel_won_prefix") + rwLabel + "!";
    }
    this.renderWheel();
    this.syncMenuStats();
    // If the wheel landed on a Chest (Free Spin OR AdMob Bonus Spin), launch the animated Chest Opening modal!
    if (res.chestResult && res.chestResult.ok && res.chestResult.chest && res.chestResult.reward) {
      if (this.wheelChestTimeout) clearTimeout(this.wheelChestTimeout);
      this.wheelChestTimeout = setTimeout(function () {
        if (self.state === STATE.WHEEL) {
          self.playChestOpenScreen(res.chestResult.chest, res.chestResult.reward, STATE.WHEEL);
        }
      }, 1800);
    }
  };

  Game.prototype.handleAdSpinWheel = function () {
    var self = this;
    if (!window.VoidRun.Storage.canAdSpinWheel || !window.VoidRun.Storage.canAdSpinWheel()) return;
    if (!window.VoidRun.Native || typeof window.VoidRun.Native.showRewardedAd !== "function") {
      this.spinWheel(true);
      return;
    }
    window.VoidRun.Native.showRewardedAd({ rewardLabel: t("ad_reward_spin") }).then(function (res) {
      if (res && res.rewarded) {
        self.spinWheel(true);
      }
    });
  };

  Game.prototype.openFriends = function () {
    var self = this;
    this.profile = window.VoidRun.Storage.getProfile();
    if (!this.profile.username && this.el.onboardingScreen) {
      this.setAuthMode("register");
      this.state = STATE.ONBOARDING;
      this.showScreen(STATE.ONBOARDING);
      return;
    }
    this.state = STATE.FRIENDS;
    this.setSocialTab(this.socialTab || "friends");
    this.renderFriends();
    this.showScreen(STATE.FRIENDS);
    if (window.VoidRun.Storage.hasCloud && window.VoidRun.Storage.hasCloud()) {
      window.VoidRun.Storage.cloudRefreshFriends().then(function () {
        if (self.state === STATE.FRIENDS) self.renderFriends();
      });
    }
  };

  Game.prototype.setSocialTab = function (tab) {
    this.socialTab = tab === "global" ? "global" : "friends";
    if (this.el.tabSocialFriends) this.el.tabSocialFriends.classList.toggle("active", this.socialTab === "friends");
    if (this.el.tabSocialGlobal) this.el.tabSocialGlobal.classList.toggle("active", this.socialTab === "global");
    if (this.el.socialFriendsWrap) this.el.socialFriendsWrap.classList.toggle("hidden", this.socialTab !== "friends");
    if (this.el.socialGlobalWrap) this.el.socialGlobalWrap.classList.toggle("hidden", this.socialTab !== "global");
    if (this.socialTab === "global") this.renderGlobalLeaderboard();
  };

  Game.prototype.renderGlobalLeaderboard = function () {
    var self = this;
    var cfg = window.VoidRun.CONFIG;
    var listEl = this.el.globalBoardList;
    if (!listEl) return;
    listEl.innerHTML = "";
    var loading = document.createElement("div");
    loading.className = "item-desc";
    loading.style.textAlign = "center";
    loading.style.padding = "14px 6px";
    loading.textContent = t("global_loading");
    listEl.appendChild(loading);

    var drawRows = function (board) {
      if (!listEl) return;
      listEl.innerHTML = "";
      var p = window.VoidRun.Storage.getProfile();
      var myFriends = Array.isArray(p.friends) ? p.friends : [];
      for (var i = 0; i < board.length; i++) {
        (function (entry, rankNum) {
          var row = document.createElement("div");
          row.className = "market-item" + (entry.isMe ? " equipped" : (rankNum <= 3 ? " affordable" : ""));
          var skinObj = cfg.SKINS.find(function (s) { return s.id === entry.skin; }) || cfg.SKINS[0];
          var info = document.createElement("div");
          info.className = "item-info";
          var sw = document.createElement("div");
          sw.className = "item-swatch";
          sw.style.background = "linear-gradient(135deg, " + skinObj.swatch + " 55%, " + skinObj.accent + " 55%)";
          var tw = document.createElement("div");
          var nm = document.createElement("div");
          nm.className = "item-name";
          var medal = rankNum === 1 ? "🥇 " : (rankNum === 2 ? "🥈 " : (rankNum === 3 ? "🥉 " : "#" + rankNum + " "));
          nm.textContent = medal + "@" + entry.username + (entry.isMe ? " (SEN)" : "");
          var ds = document.createElement("div");
          ds.className = "item-desc";
          ds.textContent = t("stat_best") + ": " + entry.highScore + "  •  🏰 " + (entry.rescues || 0);
          tw.appendChild(nm);
          tw.appendChild(ds);
          info.appendChild(sw);
          info.appendChild(tw);
          row.appendChild(info);
          if (!entry.isMe && myFriends.indexOf(entry.key) === -1) {
            var addB = document.createElement("button");
            addB.type = "button";
            addB.className = "mini-btn active";
            addB.textContent = "+";
            addB.addEventListener("click", function (e) {
              e.stopPropagation();
              if (window.VoidRun.Storage.cloudAddFriend) {
                window.VoidRun.Storage.cloudAddFriend(entry.username).then(function () {
                  window.VoidRun.Audio.playBuy();
                  self.renderFriends();
                  self.renderGlobalLeaderboard();
                });
              }
            });
            row.appendChild(addB);
          }
          listEl.appendChild(row);
        })(board[i], i + 1);
      }
    };

    if (window.VoidRun.Storage.cloudGetGlobalLeaderboard) {
      window.VoidRun.Storage.cloudGetGlobalLeaderboard().then(drawRows);
    }
  };

  Game.prototype.renderFriends = function () {
    var p = window.VoidRun.Storage.getProfile();
    this.profile = p;
    if (this.el.usernameLockedDisplay) {
      if (p.username) {
        this.el.usernameLockedDisplay.textContent = "@" + p.username;
        this.el.usernameLockedDisplay.classList.remove("hidden");
      } else {
        this.el.usernameLockedDisplay.classList.add("hidden");
      }
    }
    if (this.el.inviteLinkPreview) {
      this.el.inviteLinkPreview.textContent = this.getInviteLink();
    }
    if (this.el.friendsList) {
      var listEl = this.el.friendsList;
      listEl.innerHTML = "";
      var board = window.VoidRun.Storage.getFriendsLeaderboard();
      if (board.length === 0) {
        var empty = document.createElement("div");
        empty.className = "item-desc";
        empty.style.padding = "10px 4px";
        empty.textContent = t("friends_empty_hint");
        listEl.appendChild(empty);
      } else {
        var self = this;
        var cfg = window.VoidRun.CONFIG;
        for (var i = 0; i < board.length; i++) {
          (function (entry, rankNum) {
            var row = document.createElement("div");
            row.className = "market-item" + (entry.isMe ? " equipped" : "");
            var skinObj = cfg.SKINS.find(function (s) { return s.id === entry.skin; }) || cfg.SKINS[0];
            var info = document.createElement("div");
            info.className = "item-info";
            var sw = document.createElement("div");
            sw.className = "item-swatch";
            sw.style.background = "linear-gradient(135deg, " + skinObj.swatch + " 55%, " + skinObj.accent + " 55%)";
            var tw = document.createElement("div");
            var nm = document.createElement("div");
            nm.className = "item-name";
            nm.textContent = "#" + rankNum + " @" + entry.username + (entry.isMe ? " (SEN)" : "");
            var ds = document.createElement("div");
            ds.className = "item-desc";
            ds.textContent = t("stat_best") + ": " + entry.highScore + "  •  🏰 " + (entry.rescues || 0);
            tw.appendChild(nm);
            tw.appendChild(ds);
            info.appendChild(sw);
            info.appendChild(tw);
            row.appendChild(info);
            if (!entry.isMe) {
              var rm = document.createElement("button");
              rm.type = "button";
              rm.className = "mini-btn danger-btn";
              rm.textContent = "×";
              rm.addEventListener("click", function (e) {
                e.stopPropagation();
                window.VoidRun.Storage.removeFriend(entry.key);
                self.renderFriends();
              });
              row.appendChild(rm);
            }
            listEl.appendChild(row);
          })(board[i], i + 1);
        }
      }
    }
  };

  Game.prototype.setAuthMode = function (mode) {
    this.authMode = mode === "login" ? "login" : "register";
    var isLogin = this.authMode === "login";
    if (this.el.tabAuthRegister) this.el.tabAuthRegister.classList.toggle("active", !isLogin);
    if (this.el.tabAuthLogin) this.el.tabAuthLogin.classList.toggle("active", isLogin);
    if (this.el.authTitle) this.el.authTitle.textContent = t(isLogin ? "auth_login_title" : "auth_register_title");
    if (this.el.authWarn) this.el.authWarn.textContent = t(isLogin ? "auth_login_hint" : "onboard_warn");
    if (this.el.btnClaimUsername) this.el.btnClaimUsername.textContent = t(isLogin ? "btn_login_go" : "btn_register_go");
    if (this.el.usernameMsg) this.el.usernameMsg.textContent = "";
  };

  Game.prototype.handleClaimUsername = function () {
    var self = this;
    if (!this.el.usernameInput) return;
    var val = this.el.usernameInput.value;
    var pass = this.el.passwordInput ? this.el.passwordInput.value : "1234";
    var isLogin = this.authMode === "login";
    var applyResult = function (res) {
      if (self.el.btnClaimUsername) self.el.btnClaimUsername.disabled = false;
      if (self.el.usernameMsg) {
        self.el.usernameMsg.className = "social-msg " + (res.ok ? "ok" : "err");
        if (res.ok) self.el.usernameMsg.textContent = t(isLogin ? "auth_ok_login" : "user_ok_claimed");
        else if (res.reason === "pass_short") self.el.usernameMsg.textContent = t("auth_err_pass_short");
        else if (res.reason === "wrong_pass") self.el.usernameMsg.textContent = t("auth_err_wrong_pass");
        else if (res.reason === "not_found") self.el.usernameMsg.textContent = t("auth_err_not_found");
        else if (res.reason === "taken") self.el.usernameMsg.textContent = t("user_err_taken");
        else self.el.usernameMsg.textContent = t("user_err_invalid");
      }
      if (res.ok) {
        window.VoidRun.Audio.playBuy();
        self.profile = window.VoidRun.Storage.getProfile();
        self.highScore = window.VoidRun.Storage.getHighScore();
        self.syncMenuStats();
        self.renderMarket();
        self.openFriends();
        self.processPendingInvite();
      }
    };
    if (window.VoidRun.Storage.hasCloud && window.VoidRun.Storage.hasCloud()) {
      if (this.el.btnClaimUsername) this.el.btnClaimUsername.disabled = true;
      if (this.el.usernameMsg) {
        this.el.usernameMsg.className = "social-msg";
        this.el.usernameMsg.textContent = "...";
      }
      if (isLogin) window.VoidRun.Storage.cloudLoginAccount(val, pass).then(applyResult);
      else window.VoidRun.Storage.cloudClaimUsername(val, pass).then(applyResult);
    } else {
      if (isLogin) applyResult(window.VoidRun.Storage.loginUsernameLocal(val, pass));
      else applyResult(window.VoidRun.Storage.claimUsername(val, pass));
    }
  };

  Game.prototype.handleAddFriend = function () {
    var self = this;
    if (!this.el.friendInput) return;
    var val = this.el.friendInput.value;
    var applyResult = function (res) {
      if (self.el.btnAddFriend) self.el.btnAddFriend.disabled = false;
      if (self.el.friendMsg) {
        self.el.friendMsg.className = "social-msg " + (res.ok ? "ok" : "err");
        if (res.ok) self.el.friendMsg.textContent = t("friend_ok_added");
        else if (res.reason === "self") self.el.friendMsg.textContent = t("friend_err_self");
        else if (res.reason === "already") self.el.friendMsg.textContent = t("friend_err_already");
        else self.el.friendMsg.textContent = t("friend_err_not_found");
      }
      if (res.ok) {
        self.el.friendInput.value = "";
        window.VoidRun.Audio.playBuy();
        self.renderFriends();
      }
    };
    if (window.VoidRun.Storage.hasCloud && window.VoidRun.Storage.hasCloud()) {
      if (this.el.btnAddFriend) this.el.btnAddFriend.disabled = true;
      if (this.el.friendMsg) {
        this.el.friendMsg.className = "social-msg";
        this.el.friendMsg.textContent = "...";
      }
      window.VoidRun.Storage.cloudAddFriend(val).then(applyResult);
    } else {
      applyResult(window.VoidRun.Storage.addFriend(val));
    }
  };

  Game.prototype.setBadgesTab = function (tab) {
    this.badgesTab = tab || "main";
    if (this.el.tabBadgesMain) this.el.tabBadgesMain.classList.toggle("active", this.badgesTab === "main");
    if (this.el.tabBadgesAtlas) this.el.tabBadgesAtlas.classList.toggle("active", this.badgesTab === "atlas");
    if (this.el.tabBadgesStats) this.el.tabBadgesStats.classList.toggle("active", this.badgesTab === "stats");
    if (this.el.badgesMainWrap) this.el.badgesMainWrap.classList.toggle("hidden", this.badgesTab !== "main");
    if (this.el.badgesAtlasWrap) this.el.badgesAtlasWrap.classList.toggle("hidden", this.badgesTab !== "atlas");
    if (this.el.badgesStatsWrap) this.el.badgesStatsWrap.classList.toggle("hidden", this.badgesTab !== "stats");
    if (this.badgesTab === "atlas") this.renderAtlas();
    if (this.badgesTab === "stats") this.renderStatsCard();
  };

  Game.prototype.renderStatsCard = function () {
    if (!this.el.statsCardGrid) return;
    var p = window.VoidRun.Storage.getProfile();
    var st = p.stats || {};
    var discCount = Array.isArray(p.discoveredBiomes) ? p.discoveredBiomes.length : 1;
    var totalBiomes = (window.VoidRun.CONFIG.BIOME_LIST && window.VoidRun.CONFIG.BIOME_LIST.length) || 25;
    var tiles = [
      { icon: "🏆", val: String(this.highScore || 0), lbl: t("st_best"), accent: true },
      { icon: "🏃", val: String(st.runs || 0), lbl: t("st_runs") },
      { icon: "📏", val: Math.floor((st.distance || 0) / 10) + "m", lbl: t("st_dist") },
      { icon: "💥", val: String(st.smashed || 0), lbl: t("st_smashed") },
      { icon: "🐉", val: String(st.bossesDefeated || 0), lbl: t("st_bosses") },
      { icon: "✨", val: String(st.reflected || 0), lbl: t("st_parries") },
      { icon: "🛡️", val: String(st.guardBlocks || 0), lbl: t("st_guards") },
      { icon: "🔥", val: "x" + (st.bestCombo || 0), lbl: t("st_combo") },
      { icon: "🏰", val: String(p.rescues || 0), lbl: t("st_rescues"), accent: true },
      { icon: "🗺️", val: discCount + " / " + totalBiomes, lbl: t("st_biomes"), accent: true },
    ];
    var grid = this.el.statsCardGrid;
    grid.innerHTML = "";
    for (var i = 0; i < tiles.length; i++) {
      var tile = document.createElement("div");
      tile.className = "stat-tile" + (tiles[i].accent ? " accent" : "");
      var ic = document.createElement("div");
      ic.className = "stat-tile-icon";
      ic.textContent = tiles[i].icon;
      var vl = document.createElement("div");
      vl.className = "stat-tile-val";
      vl.textContent = tiles[i].val;
      var lb = document.createElement("div");
      lb.className = "stat-tile-lbl";
      lb.textContent = tiles[i].lbl;
      tile.appendChild(ic);
      tile.appendChild(vl);
      tile.appendChild(lb);
      grid.appendChild(tile);
    }
  };

  Game.prototype.renderAtlas = function () {
    var cfg = window.VoidRun.CONFIG;
    var p = window.VoidRun.Storage.getProfile();
    var disc = Array.isArray(p.discoveredBiomes) ? p.discoveredBiomes : ["dungeon"];
    var list = cfg.BIOME_LIST || [];
    var isEn = window.VoidRun.I18N && window.VoidRun.I18N.getLang() === "en";
    if (this.el.atlasCount) {
      this.el.atlasCount.textContent = t("atlas_count_lbl") + disc.length + " / " + list.length;
    }
    if (this.el.atlasList) {
      var el = this.el.atlasList;
      el.innerHTML = "";
      for (var i = 0; i < list.length; i++) {
        var b = list[i];
        var found = disc.indexOf(b.id) !== -1;
        var row = document.createElement("div");
        row.className = "market-item" + (found ? " equipped" : " cant-afford");
        var info = document.createElement("div");
        info.className = "item-info";
        var sw = document.createElement("div");
        sw.className = "item-swatch";
        sw.style.background = found ? ("linear-gradient(135deg, " + b.skyBottom + " 50%, " + b.floorHighlight + " 50%)") : "#161a2e";
        var tw = document.createElement("div");
        var nm = document.createElement("div");
        nm.className = "item-name";
        nm.textContent = (i + 1) + ". " + (found ? (isEn ? b.nameEn : b.name) : "???");
        var ds = document.createElement("div");
        ds.className = "item-desc";
        ds.textContent = found ? ("Boss: " + bossTitleForType(b.boss)) : t("atlas_locked");
        tw.appendChild(nm);
        tw.appendChild(ds);
        info.appendChild(sw);
        info.appendChild(tw);
        row.appendChild(info);
        el.appendChild(row);
      }
    }
  };

  Game.prototype.openDaily = function () {
    this.state = STATE.DAILY;
    this.renderDaily();
    this.showScreen(STATE.DAILY);
  };

  Game.prototype.renderDaily = function () {
    var cfg = window.VoidRun.CONFIG;
    var st = window.VoidRun.Storage.getDailyStatus();
    var labels = t("daily_labels");
    var isEn = window.VoidRun.I18N && window.VoidRun.I18N.getLang() === "en";

    if (this.el.dailyGrid && cfg.DAILY_REWARDS) {
      this.el.dailyGrid.innerHTML = "";
      for (var i = 0; i < cfg.DAILY_REWARDS.length; i++) {
        var r = cfg.DAILY_REWARDS[i];
        var isPast = r.day < st.currentDay || (r.day === st.currentDay && st.claimedToday);
        var isToday = r.day === st.currentDay && st.canClaim;
        var card = document.createElement("div");
        card.className = "daily-card" + (r.day === 7 ? " day-7" : "") + (isPast ? " done" : "") + (isToday ? " today" : "");
        var dayText = isEn ? (t("daily_day") + r.day) : (r.day + t("daily_day"));
        var rewText = Array.isArray(labels) && labels[i] ? labels[i] : ("+" + (r.amount || 0));
        var iconHtml = r.chestId ? makeChestSvg(r.chestId, false, 24) : r.icon;
        card.innerHTML =
          "<div class='daily-day-lbl'>" + dayText + (isPast ? " ✓" : "") + "</div>" +
          "<div class='daily-icon'>" + iconHtml + "</div>" +
          "<div class='daily-rew'>" + rewText + "</div>";
        this.el.dailyGrid.appendChild(card);
      }
    }

    if (this.el.btnDailyClaim) {
      this.el.btnDailyClaim.disabled = !st.canClaim;
      this.el.btnDailyClaim.textContent = st.canClaim ? t("btn_claim") : t("btn_claimed_today");
    }
  };

  Game.prototype.claimDaily = function () {
    var res = window.VoidRun.Storage.claimDailyReward();
    if (!res.ok) return;
    window.VoidRun.Audio.playRescueFanfare();
    this.syncMenuStats();
    this.renderDaily();
    if (res.chestResult && res.chestResult.res && res.chestResult.res.ok) {
      if (this.el.dailyScreen) this.el.dailyScreen.classList.add("hidden");
      this.playChestOpenScreen(res.chestResult.chest, res.chestResult.res.reward, STATE.DAILY);
    }
  };

  Game.prototype.playChestOpenScreen = function (chest, rw, returnState) {
    if (!this.el.chestOpenScreen) return;
    var self = this;
    this.chestReturnState = returnState || this.state;
    var trCh = iEntry("chests", chest.id);
    var chName = trCh ? trCh[0] : chest.name;

    if (this.el.marketScreen) this.el.marketScreen.classList.add("hidden");
    if (this.el.chestsScreen) this.el.chestsScreen.classList.add("hidden");
    if (this.el.wheelScreen) this.el.wheelScreen.classList.add("hidden");
    if (this.el.dailyScreen) this.el.dailyScreen.classList.add("hidden");
    this.el.chestOpenScreen.classList.remove("hidden");
    if (this.el.chestOpenTier) this.el.chestOpenTier.textContent = chName.toUpperCase();
    if (this.el.chestAnimIcon) {
      this.el.chestAnimIcon.innerHTML = makeChestSvg(chest.id, false, 88);
      this.el.chestAnimIcon.className = "chest-anim-icon shaking";
    }
    if (this.el.chestRewardTitle) this.el.chestRewardTitle.textContent = t("chest_opening");
    if (this.el.chestRewardDesc) this.el.chestRewardDesc.textContent = t("chest_opening_sub");
    if (this.el.btnChestClose) this.el.btnChestClose.classList.add("hidden");

    window.VoidRun.Audio.playPowerUp();
    if (this.chestRevealTimeout) clearTimeout(this.chestRevealTimeout);
    this.chestRevealTimeout = setTimeout(function () {
      var title = "";
      var desc = "";
      if (rw.kind === "gold") {
        title = "+" + rw.amount + " " + t("lbl_gold_unit") + "!";
        desc = t("chest_got_gold") + rw.amount + " " + t("lbl_gold_unit") + "!";
      } else if (rw.kind === "skin") {
        var skTr = iEntry("skins", rw.id);
        title = (skTr ? skTr[0] : rw.name).toUpperCase();
        desc = t("chest_got_skin") + (skTr ? skTr[0] : rw.name) + "!";
      } else if (rw.kind === "pet") {
        var ptTr = iEntry("pets", rw.id);
        title = (ptTr ? ptTr[0] : rw.name).toUpperCase();
        desc = t("chest_got_pet") + (ptTr ? ptTr[0] : rw.name) + "!";
      } else if (rw.kind === "upgrade") {
        var upTr = iEntry("upgrades", rw.id);
        title = (upTr ? upTr[0] : rw.name) + " +" + rw.levels + " Lv!";
        desc = t("chest_got_up") + title;
      } else {
        title = t("chest_got_items");
        desc = t("lbl_ready") + "!";
      }
      window.VoidRun.Audio.playRescueFanfare();
      if (self.el.chestAnimIcon) {
        self.el.chestAnimIcon.innerHTML = makeChestSvg(chest.id, true, 92);
        self.el.chestAnimIcon.className = "chest-anim-icon revealed";
      }
      if (self.el.chestRewardTitle) self.el.chestRewardTitle.textContent = title;
      if (self.el.chestRewardDesc) self.el.chestRewardDesc.textContent = desc;
      if (self.el.btnChestClose) self.el.btnChestClose.classList.remove("hidden");
    }, 850);
  };

  Game.prototype.closeChestModal = function () {
    if (this.chestRevealTimeout) {
      clearTimeout(this.chestRevealTimeout);
      this.chestRevealTimeout = null;
    }
    if (this.el.chestOpenScreen) this.el.chestOpenScreen.classList.add("hidden");
    this.syncMenuStats();
    if (this.chestReturnState === STATE.WHEEL) {
      this.openWheel();
    } else if (this.chestReturnState === STATE.DAILY) {
      this.openDaily();
    } else if (this.chestReturnState === STATE.SETTINGS) {
      this.openSettings();
    } else {
      this.openChests();
    }
  };

  Game.prototype.openSettings = function () {
    this.state = STATE.SETTINGS;
    this.resetConfirmArmed = false;
    this.deleteAcctConfirmArmed = false;
    this.renderSettings();
    this.showScreen(STATE.SETTINGS);
  };

  Game.prototype.openBadges = function () {
    this.state = STATE.BADGES;
    this.setBadgesTab("main");
    this.renderBadges();
    this.showScreen(STATE.BADGES);
  };

  Game.prototype.savePrincessName = function () {
    if (!this.el.princessNameInput) return;
    var val = this.el.princessNameInput.value;
    window.VoidRun.Storage.setPrincessName(val);
    window.VoidRun.Audio.playBuy();
    this.renderBadges();
    if (this.el.btnSavePrincessName) {
      this.el.btnSavePrincessName.textContent = t("lbl_saved");
    }
  };

  Game.prototype.renderBadges = function () {
    var cfg = window.VoidRun.CONFIG;
    var p = window.VoidRun.Storage.getProfile();
    this.profile = p;
    var st = p.stats || { runs: 0, distance: 0, smashed: 0, bestCombo: 0, bossesDefeated: 0, reflected: 0 };

    if (this.el.badgesStats) {
      this.el.badgesStats.innerHTML =
        "<div class='stat-chip'><span>" + t("stat_runs") + "</span><strong>" + st.runs + "</strong></div>" +
        "<div class='stat-chip'><span>" + t("stat_smashed") + "</span><strong>" + st.smashed + "</strong></div>" +
        "<div class='stat-chip'><span>" + t("stat_boss") + "</span><strong>" + st.bossesDefeated + "</strong></div>" +
        "<div class='stat-chip'><span>" + t("stat_best_combo") + "</span><strong>x" + Math.max(1, st.bestCombo) + "</strong></div>";
    }

    if (this.el.badgesCollection && cfg.TOWER_RELICS) {
      var colEl = this.el.badgesCollection;
      colEl.innerHTML = "";
      var col = p.collection || [];
      for (var r = 0; r < cfg.TOWER_RELICS.length; r++) {
        var rel = cfg.TOWER_RELICS[r];
        var got = col.indexOf(rel.id) !== -1;
        var relName = rel.id === "princess" && p.princessName ? p.princessName : (iEntry("relics", rel.id) || rel.name);
        var slot = document.createElement("div");
        slot.className = "relic-slot" + (got ? " collected" : "");
        slot.innerHTML = "<div class='relic-icon'>" + rel.icon + "</div><div class='relic-name'>" + (got ? relName : "???") + "</div>";
        colEl.appendChild(slot);
      }
    }

    // Show Princess Rename box ONLY after rescuing the Princess!
    if (this.el.princessRenameBox) {
      var hasPrincess = (p.collection && p.collection.indexOf("princess") !== -1) || (p.rescues > 0);
      this.el.princessRenameBox.classList.toggle("hidden", !hasPrincess);
      if (hasPrincess && this.el.princessNameInput) {
        this.el.princessNameInput.value = p.princessName || iEntry("relics", "princess") || "Prenses Aria";
        this.el.princessNameInput.placeholder = t("princess_rename_ph");
      }
      if (this.el.btnSavePrincessName) {
        this.el.btnSavePrincessName.textContent = t("btn_save");
      }
    }

    if (this.el.badgesList) {
      var listEl = this.el.badgesList;
      listEl.innerHTML = "";
      var unlocked = p.achievements || [];
      for (var i = 0; i < cfg.ACHIEVEMENTS.length; i++) {
        var ach = cfg.ACHIEVEMENTS[i];
        var trAch = iEntry("achievements", ach.id);
        var achName = trAch ? trAch[0] : ach.name;
        var achDesc = trAch ? trAch[1] : ach.desc;
        var done = unlocked.indexOf(ach.id) !== -1;
        var row = document.createElement("div");
        row.className = "market-item" + (done ? " equipped" : "");
        row.innerHTML =
          "<div class='item-info'>" +
            "<div class='badge-icon" + (done ? " unlocked" : "") + "'>" + ach.icon + "</div>" +
            "<div><div class='item-name'>" + achName + "</div><div class='item-desc'>" + achDesc + "</div></div>" +
          "</div>" +
          "<span class='mini-btn " + (done ? "active" : "owned") + "'>" + (done ? t("badge_unlocked") : "+" + ach.reward + " " + t("lbl_gold_unit")) + "</span>";
        listEl.appendChild(row);
      }
    }
  };

  Game.prototype.checkAchievements = function () {
    var p = window.VoidRun.Storage.getProfile();
    var st = p.stats || {};
    var colLen = Array.isArray(p.collection) ? p.collection.length : 0;
    var skinsLen = Array.isArray(p.ownedSkins) ? p.ownedSkins.length : 1;
    var petsLen = Array.isArray(p.ownedPets) ? p.ownedPets.length : 0;
    var hasMaxUp = false;
    if (p.upgrades) {
      for (var uk in p.upgrades) {
        if (p.upgrades[uk] >= 10) { hasMaxUp = true; break; }
      }
    }
    var toUnlock = [];
    // Biome milestones
    if (this.stage >= 2) toUnlock.push("stage_2_arcane");
    if (this.stage >= 3) toUnlock.push("lava_walker");
    if (this.stage >= 4) toUnlock.push("temple_walker");
    if (this.stage >= 6) toUnlock.push("void_walker");
    if (this.stage >= 10) toUnlock.push("stage_10_cathedral");
    if (this.stage >= 15) toUnlock.push("frost_walker");
    if (this.stage >= 18) toUnlock.push("stage_18_sunken");
    if (this.stage >= 21) toUnlock.push("stage_21_crag");
    if (this.stage >= 24) toUnlock.push("stage_24_citadel");
    if (this.stage >= 25) toUnlock.push("stage_25_astral");
    // Combat, Guard, Bosses & Combos
    if ((st.smashed || 0) >= 10) toUnlock.push("first_dash");
    if ((st.smashed || 0) >= 50) toUnlock.push("smash_50");
    if ((st.smashed || 0) >= 200) toUnlock.push("smash_200");
    if ((st.guardBlocks || 0) >= 10) toUnlock.push("guard_master");
    if ((st.guardBlocks || 0) >= 40) toUnlock.push("guard_legend");
    if ((st.bossesDefeated || 0) >= 3) toUnlock.push("boss_slayer");
    if ((st.bossesDefeated || 0) >= 10) toUnlock.push("boss_hunter_10");
    if ((st.bossesDefeated || 0) >= 25) toUnlock.push("boss_hunter_25");
    if ((st.reflected || 0) >= 3) toUnlock.push("parry_king");
    if ((st.reflected || 0) >= 15) toUnlock.push("parry_god");
    if (this.combo >= 4 || (st.bestCombo || 0) >= 4) toUnlock.push("combo_master");
    if (this.combo >= 8 || (st.bestCombo || 0) >= 8) toUnlock.push("combo_god");
    // Towers & Collection
    if ((p.rescues || 0) >= 1) toUnlock.push("princess_hero");
    if ((p.rescues || 0) >= 6) toUnlock.push("minigame_master");
    if ((p.rescues || 0) >= 15) toUnlock.push("tower_15");
    if (colLen >= 5) toUnlock.push("tower_collector_5");
    if (colLen >= 10) toUnlock.push("tower_collector_10");
    if (colLen >= 25) toUnlock.push("tower_collector_25");
    // Market & Wealth
    if (skinsLen >= 4) toUnlock.push("skin_collector_4");
    if (skinsLen >= 10) toUnlock.push("skin_collector_10");
    if (skinsLen >= 16) toUnlock.push("skin_collector_all");
    if (petsLen >= 3) toUnlock.push("pet_lover_3");
    if (petsLen >= 10) toUnlock.push("pet_master_all");
    if (hasMaxUp) toUnlock.push("upgrade_max_1");
    if ((p.coins || 0) >= 10000) toUnlock.push("rich_knight");
    if ((p.coins || 0) >= 50000) toUnlock.push("rich_king");
    // Runs & High Score
    if ((st.runs || 0) >= 10) toUnlock.push("runner_10");
    if ((st.runs || 0) >= 50) toUnlock.push("runner_50");
    if (this.score >= 5000 || (this.highScore || 0) >= 5000) toUnlock.push("survivor_5k");
    if (this.score >= 15000 || (this.highScore || 0) >= 15000) toUnlock.push("survivor_15k");

    for (var i = 0; i < toUnlock.length; i++) {
      var unlocked = window.VoidRun.Storage.unlockAchievement(toUnlock[i]);
      if (unlocked) {
        window.VoidRun.Audio.playMissionComplete();
        this.el.missionToast.textContent = "🏆 " + unlocked.name.toUpperCase() + "! +" + unlocked.reward + " ALTIN";
        this.el.missionToast.classList.remove("hidden");
        this.missionToastTimer = 2.6;
        this.syncMenuStats();
      }
    }
  };

  Game.prototype.getSwipeThreshold = function () {
    var s = this.profile.swipeSensitivity;
    if (s === "high") return 12;
    if (s === "low") return 28;
    return 18;
  };

  Game.prototype.renderSettings = function () {
    var p = window.VoidRun.Storage.getProfile();
    this.profile = p;

    if (this.el.setLang) {
      this.el.setLang.textContent = p.lang === "en" ? "ENGLISH" : "TÜRKÇE";
    }

    this.el.setMusic.textContent = p.musicEnabled ? t("opt_on") : t("opt_off");
    this.el.setMusic.className = "mini-btn" + (p.musicEnabled ? " active" : " owned");

    if (this.el.setMusicTheme) {
      var thLabels = { classic: t("theme_classic"), arcade: t("theme_arcade"), cosmic: t("theme_cosmic") };
      this.el.setMusicTheme.textContent = thLabels[p.musicTheme] || t("theme_classic");
    }

    this.el.setSfx.textContent = p.sfxEnabled ? t("opt_on") : t("opt_off");
    this.el.setSfx.className = "mini-btn" + (p.sfxEnabled ? " active" : " owned");

    this.el.setVibrate.textContent = p.vibrationEnabled ? t("opt_on") : t("opt_off");
    this.el.setVibrate.className = "mini-btn" + (p.vibrationEnabled ? " active" : " owned");

    if (this.el.setEffects) {
      var fxOn = p.highEffects !== false;
      this.el.setEffects.textContent = fxOn ? t("fx_high") : t("fx_low");
      this.el.setEffects.className = "mini-btn" + (fxOn ? " active" : " owned");
    }

    var sensLabels = { high: t("sens_high"), normal: t("sens_normal"), low: t("sens_low") };
    this.el.setSensitivity.textContent = sensLabels[p.swipeSensitivity] || t("sens_normal");

    this.el.setReset.textContent = this.resetConfirmArmed ? t("btn_reset_confirm") : t("btn_reset");
    if (this.el.setDeleteAccount) {
      this.el.setDeleteAccount.textContent = this.deleteAcctConfirmArmed ? t("btn_delete_confirm") : t("btn_delete_acct");
      this.el.setDeleteAccount.disabled = false;
    }
  };

  Game.prototype.toggleSetting = function (key) {
    var p = window.VoidRun.Storage.getProfile();
    if (key === "swipeSensitivity") {
      var order = ["high", "normal", "low"];
      var next = order[(order.indexOf(p.swipeSensitivity) + 1) % order.length];
      this.profile = window.VoidRun.Storage.updateSetting(key, next);
    } else if (key === "musicTheme") {
      var thOrder = ["classic", "arcade", "cosmic"];
      var nextTh = thOrder[(thOrder.indexOf(p.musicTheme || "classic") + 1) % thOrder.length];
      this.profile = window.VoidRun.Storage.updateSetting(key, nextTh);
    } else {
      this.profile = window.VoidRun.Storage.updateSetting(key, !p[key]);
    }
    window.VoidRun.Audio.applySettings(this.profile);
    this.syncMuteIcons();
    this.renderSettings();
  };

  Game.prototype.handleRedeemPromo = function () {
    if (!this.el.promoInput) return;
    var res = window.VoidRun.Storage.redeemPromoCode(this.el.promoInput.value);
    if (this.el.promoMsg) {
      this.el.promoMsg.className = "social-msg " + (res.ok ? "ok" : "err");
      if (res.ok) {
        var isEnP = window.VoidRun.I18N && window.VoidRun.I18N.getLang() === "en";
        this.el.promoMsg.textContent = t("promo_ok_prefix") + (isEnP ? res.reward.labelEn : res.reward.labelTr);
      } else {
        this.el.promoMsg.textContent = res.reason === "already_used" ? t("promo_err_used") : t("promo_err_invalid");
      }
    }
    if (res.ok) {
      this.el.promoInput.value = "";
      window.VoidRun.Audio.playRescueFanfare();
      this.syncMenuStats();
      this.renderMarket();
      if (res.chestResult && res.chestResult.ok && res.chestResult.chest && res.chestResult.reward) {
        if (this.el.settingsScreen) this.el.settingsScreen.classList.add("hidden");
        this.playChestOpenScreen(res.chestResult.chest, res.chestResult.reward, STATE.SETTINGS);
      }
    }
  };

  Game.prototype.handleResetData = function () {
    if (!this.resetConfirmArmed) {
      this.resetConfirmArmed = true;
      this.renderSettings();
      return;
    }
    this.resetConfirmArmed = false;
    this.profile = window.VoidRun.Storage.resetAllData();
    this.highScore = 0;
    window.VoidRun.Audio.applySettings(this.profile);
    this.syncMuteIcons();
    this.syncMenuStats();
    this.renderMarket();
    this.renderSettings();
  };

  Game.prototype.handleLogout = function () {
    var self = this;
    var finishLogout = function () {
      self.profile = window.VoidRun.Storage.resetAllData();
      self.highScore = 0;
      window.VoidRun.Audio.applySettings(self.profile);
      self.syncMuteIcons();
      self.syncMenuStats();
      self.renderMarket();
      self.renderSettings();
      if (self.el.usernameInput) self.el.usernameInput.value = "";
      if (self.el.passwordInput) self.el.passwordInput.value = "";
      if (self.el.usernameMsg) self.el.usernameMsg.textContent = "";
      self.setAuthMode("login");
      self.state = STATE.ONBOARDING;
      self.showScreen(STATE.ONBOARDING);
    };
    if (window.VoidRun.Storage.cloudSyncStats) {
      window.VoidRun.Storage.cloudSyncStats().then(finishLogout).catch(finishLogout);
    } else {
      finishLogout();
    }
  };

  Game.prototype.handleDeleteAccount = function () {
    if (!this.deleteAcctConfirmArmed) {
      this.deleteAcctConfirmArmed = true;
      this.renderSettings();
      return;
    }
    this.deleteAcctConfirmArmed = false;
    if (this.el.setDeleteAccount) {
      this.el.setDeleteAccount.disabled = true;
      this.el.setDeleteAccount.textContent = t("btn_deleting");
    }
    var self = this;
    var finishDelete = function () {
      self.profile = window.VoidRun.Storage.getProfile();
      self.highScore = 0;
      window.VoidRun.Audio.applySettings(self.profile);
      self.syncMuteIcons();
      self.syncMenuStats();
      self.renderMarket();
      self.renderSettings();
      if (self.el.usernameInput) self.el.usernameInput.value = "";
      if (self.el.passwordInput) self.el.passwordInput.value = "";
      if (self.el.usernameMsg) self.el.usernameMsg.textContent = "";
      self.goToMenu();
    };
    if (window.VoidRun.Storage.cloudDeleteAccount) {
      window.VoidRun.Storage.cloudDeleteAccount().then(finishDelete).catch(finishDelete);
    } else {
      window.VoidRun.Storage.resetAllData();
      finishDelete();
    }
  };

  Game.prototype.renderMarket = function () {
    var cfg = window.VoidRun.CONFIG;
    var p = window.VoidRun.Storage.getProfile();
    this.profile = p;

    this.el.marketCoins.textContent = String(p.coins);
    if (this.el.chestsCoins) this.el.chestsCoins.textContent = String(p.coins);
    this.el.menuCoins.textContent = String(p.coins);

    var listEl = this.el.marketSkinsList;
    listEl.innerHTML = "";

    var self = this;
    var sortedSkins = cfg.SKINS.slice().sort(function (a, b) { return a.price - b.price; });
    for (var i = 0; i < sortedSkins.length; i++) {
      (function (skin) {
        var owned = p.ownedSkins.indexOf(skin.id) !== -1;
        var equipped = p.equippedSkin === skin.id;

        var row = document.createElement("div");
        row.className = "market-item" + (equipped ? " equipped" : "");

        var info = document.createElement("div");
        info.className = "item-info";

        var swatch = document.createElement("div");
        swatch.className = "item-swatch";
        swatch.style.background = "linear-gradient(135deg, " + skin.swatch + " 55%, " + skin.accent + " 55%)";

        var textWrap = document.createElement("div");
        var trSkin = iEntry("skins", skin.id);
        var nameEl = document.createElement("div");
        nameEl.className = "item-name";
        nameEl.textContent = trSkin ? trSkin[0] : skin.name;
        var descEl = document.createElement("div");
        descEl.className = "item-desc";
        descEl.textContent = trSkin ? trSkin[1] : skin.desc;

        textWrap.appendChild(nameEl);
        textWrap.appendChild(descEl);
        info.appendChild(swatch);
        info.appendChild(textWrap);

        var btn = document.createElement("button");
        btn.type = "button";
        var canBuySkin = !equipped && !owned && p.coins >= skin.price;
        btn.className = "mini-btn" + (equipped ? " active" : owned ? " owned" : canBuySkin ? " can-buy" : "");

        if (equipped) {
          btn.textContent = t("lbl_equipped");
          btn.disabled = true;
        } else if (owned) {
          btn.textContent = t("lbl_equip");
        } else {
          btn.textContent = skin.price + " " + t("lbl_gold_unit");
          if (canBuySkin) {
            row.classList.add("affordable");
          } else {
            row.classList.add("cant-afford");
            btn.disabled = true;
          }
        }

        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          var res = window.VoidRun.Storage.buyOrEquipSkin(skin.id);
          if (res.ok) {
            window.VoidRun.Audio.playBuy();
            self.checkAchievements();
            self.renderMarket();
            self.syncMenuStats();
          }
        });

        row.appendChild(info);
        row.appendChild(btn);
        listEl.appendChild(row);
      })(sortedSkins[i]);
    }

    // Rebuild upgrades list (Lv.1 -> Lv.10, fixed order sorted by basePrice so items never jump while upgrading!)
    if (this.el.marketUpgradesList) {
      var upList = this.el.marketUpgradesList;
      upList.innerHTML = "";
      var sortedUpgrades = cfg.UPGRADES.slice().sort(function (a, b) {
        return a.basePrice - b.basePrice;
      });
      for (var u = 0; u < sortedUpgrades.length; u++) {
        (function (up) {
          var lv = (p.upgrades && p.upgrades[up.id]) || 1;
          var isMax = lv >= up.maxLevel;
          var price = isMax ? 0 : cfg.getUpgradePrice(up, lv);

          var row = document.createElement("div");
          row.className = "market-item" + (isMax ? " equipped" : "");

          var info = document.createElement("div");
          info.className = "item-info";
          var sw = document.createElement("div");
          sw.className = "item-swatch";
          sw.style.background = up.color;

          var trUp = iEntry("upgrades", up.id);
          var tw = document.createElement("div");
          var nm = document.createElement("div");
          nm.className = "item-name";
          nm.innerHTML = (trUp ? trUp[0] : up.name) + "<span class='lv-badge'>Lv." + lv + "/" + up.maxLevel + "</span>";
          var ds = document.createElement("div");
          ds.className = "item-desc";
          ds.textContent = trUp ? trUp[1] : up.desc;
          tw.appendChild(nm);
          tw.appendChild(ds);
          info.appendChild(sw);
          info.appendChild(tw);

          var btn = document.createElement("button");
          btn.type = "button";
          var canBuyUp = !isMax && p.coins >= price;
          btn.className = "mini-btn" + (isMax ? " active" : canBuyUp ? " can-buy" : "");
          if (isMax) {
            btn.textContent = t("lbl_max");
            btn.disabled = true;
          } else {
            btn.textContent = price + " " + t("lbl_gold_unit");
            if (canBuyUp) {
              row.classList.add("affordable");
            } else {
              row.classList.add("cant-afford");
              btn.disabled = true;
            }
          }
          btn.addEventListener("click", function (e) {
            e.stopPropagation();
            if (window.VoidRun.Storage.buyUpgrade(up.id).ok) {
              window.VoidRun.Audio.playBuy();
              self.checkAchievements();
              self.renderMarket();
              self.syncMenuStats();
            }
          });
          row.appendChild(info);
          row.appendChild(btn);
          upList.appendChild(row);
        })(sortedUpgrades[u]);
      }
    }

    // Rebuild consumables list (Shield, Start Magnet, Start Fury)
    if (this.el.marketItemsList) {
      var itList = this.el.marketItemsList;
      itList.innerHTML = "";
      var sortedItems = cfg.CONSUMABLES.slice().sort(function (a, b) { return a.price - b.price; });
      for (var c = 0; c < sortedItems.length; c++) {
        (function (item) {
          var owned = Boolean(p[item.id]);
          var row = document.createElement("div");
          row.className = "market-item" + (owned ? " equipped" : "");

          var info = document.createElement("div");
          info.className = "item-info";
          var sw = document.createElement("div");
          sw.className = "item-swatch";
          sw.style.background = item.color;

          var trIt = iEntry("consumables", item.id);
          var tw = document.createElement("div");
          var nm = document.createElement("div");
          nm.className = "item-name";
          nm.textContent = trIt ? trIt[0] : item.name;
          var ds = document.createElement("div");
          ds.className = "item-desc";
          ds.textContent = trIt ? trIt[1] : item.desc;
          tw.appendChild(nm);
          tw.appendChild(ds);
          info.appendChild(sw);
          info.appendChild(tw);

          var btn = document.createElement("button");
          btn.type = "button";
          var canBuyIt = !owned && p.coins >= item.price;
          btn.className = "mini-btn" + (owned ? " active" : canBuyIt ? " can-buy" : "");
          if (owned) {
            btn.textContent = t("lbl_ready");
            btn.disabled = true;
          } else {
            btn.textContent = item.price + " " + t("lbl_gold_unit");
            if (canBuyIt) {
              row.classList.add("affordable");
            } else {
              row.classList.add("cant-afford");
              btn.disabled = true;
            }
          }
          btn.addEventListener("click", function (e) {
            e.stopPropagation();
            if (window.VoidRun.Storage.buyConsumable(item.id).ok) {
              window.VoidRun.Audio.playBuy();
              self.renderMarket();
              self.syncMenuStats();
            }
          });
          row.appendChild(info);
          row.appendChild(btn);
          itList.appendChild(row);
        })(sortedItems[c]);
      }
    }

    // Rebuild companion pets list (Ember Wisp, Frost Owl, Gold Drake)
    if (this.el.marketPetsList && cfg.PETS) {
      var petList = this.el.marketPetsList;
      petList.innerHTML = "";
      var ownedPets = p.ownedPets || [];
      for (var pt = 0; pt < cfg.PETS.length; pt++) {
        (function (pet) {
          var owned = ownedPets.indexOf(pet.id) !== -1;
          var equipped = p.equippedPet === pet.id;
          var trPet = iEntry("pets", pet.id);

          var row = document.createElement("div");
          row.className = "market-item" + (equipped ? " equipped" : "");

          var info = document.createElement("div");
          info.className = "item-info";
          var sw = document.createElement("div");
          sw.className = "item-swatch";
          sw.style.background = pet.color;

          var tw = document.createElement("div");
          var nm = document.createElement("div");
          nm.className = "item-name";
          nm.textContent = trPet ? trPet[0] : pet.name;
          var ds = document.createElement("div");
          ds.className = "item-desc";
          ds.textContent = trPet ? trPet[1] : pet.desc;
          tw.appendChild(nm);
          tw.appendChild(ds);
          info.appendChild(sw);
          info.appendChild(tw);

          var btn = document.createElement("button");
          btn.type = "button";
          var canBuyPet = !equipped && !owned && p.coins >= pet.price;
          btn.className = "mini-btn" + (equipped ? " active" : owned ? " owned" : canBuyPet ? " can-buy" : "");
          if (equipped) {
            btn.textContent = t("lbl_equipped");
          } else if (owned) {
            btn.textContent = t("lbl_equip");
          } else {
            btn.textContent = pet.price + " " + t("lbl_gold_unit");
            if (canBuyPet) {
              row.classList.add("affordable");
            } else {
              row.classList.add("cant-afford");
              btn.disabled = true;
            }
          }
          btn.addEventListener("click", function (e) {
            e.stopPropagation();
            if (window.VoidRun.Storage.buyOrEquipPet(pet.id).ok) {
              window.VoidRun.Audio.playBuy();
              self.checkAchievements();
              self.renderMarket();
              self.syncMenuStats();
            }
          });
          row.appendChild(info);
          row.appendChild(btn);
          petList.appendChild(row);
        })(cfg.PETS[pt]);
      }
    }

    // Rebuild 6 Knight Running Trails list
    if (this.el.marketTrailsList && cfg.TRAILS) {
      var trList = this.el.marketTrailsList;
      trList.innerHTML = "";
      var ownedTrails = Array.isArray(p.ownedTrails) ? p.ownedTrails : ["none"];
      var eqTrail = p.equippedTrail || "none";
      var isEnTr = window.VoidRun.I18N && window.VoidRun.I18N.getLang() === "en";
      for (var ti = 0; ti < cfg.TRAILS.length; ti++) {
        (function (tr) {
          var owned = ownedTrails.indexOf(tr.id) !== -1;
          var equipped = eqTrail === tr.id;
          var row = document.createElement("div");
          row.className = "market-item" + (equipped ? " equipped" : "");

          var info = document.createElement("div");
          info.className = "item-info";
          var sw = document.createElement("div");
          sw.className = "item-swatch";
          sw.style.background = "linear-gradient(135deg, " + tr.colors.join(", ") + ")";
          var tw = document.createElement("div");
          var nm = document.createElement("div");
          nm.className = "item-name";
          nm.textContent = isEnTr ? tr.nameEn : tr.nameTr;
          var ds = document.createElement("div");
          ds.className = "item-desc";
          ds.textContent = isEnTr ? tr.descEn : tr.descTr;
          tw.appendChild(nm);
          tw.appendChild(ds);
          info.appendChild(sw);
          info.appendChild(tw);

          var btn = document.createElement("button");
          btn.type = "button";
          var canBuyTr = !equipped && !owned && p.coins >= tr.price;
          btn.className = "mini-btn" + (equipped ? " active" : owned ? " owned" : canBuyTr ? " can-buy" : "");
          if (equipped) {
            btn.textContent = t("lbl_equipped");
          } else if (owned) {
            btn.textContent = t("lbl_equip");
          } else {
            btn.textContent = tr.price + " " + t("lbl_gold_unit");
            if (canBuyTr) {
              row.classList.add("affordable");
            } else {
              row.classList.add("cant-afford");
              btn.disabled = true;
            }
          }
          btn.addEventListener("click", function (e) {
            e.stopPropagation();
            if (window.VoidRun.Storage.buyOrEquipTrail(tr.id).ok) {
              window.VoidRun.Audio.playBuy();
              self.renderMarket();
              self.syncMenuStats();
            }
          });
          row.appendChild(info);
          row.appendChild(btn);
          trList.appendChild(row);
        })(cfg.TRAILS[ti]);
      }
    }

    // Rebuild 5-Tier Mystery Chests list (600 -> 5000 Gold)
    if (this.el.marketChestsList && cfg.CHESTS) {
      var chList = this.el.marketChestsList;
      chList.innerHTML = "";
      for (var ch = 0; ch < cfg.CHESTS.length; ch++) {
        (function (chest) {
          var trCh = iEntry("chests", chest.id);
          var row = document.createElement("div");
          row.className = "market-item";

          var info = document.createElement("div");
          info.className = "item-info";
          var sw = document.createElement("div");
          sw.className = "badge-icon unlocked";
          sw.style.borderColor = chest.color;
          sw.innerHTML = makeChestSvg(chest.id, false, 24);

          var tw = document.createElement("div");
          var nm = document.createElement("div");
          nm.className = "item-name";
          nm.textContent = trCh ? trCh[0] : chest.name;
          var ds = document.createElement("div");
          ds.className = "item-desc";
          ds.textContent = trCh ? trCh[1] : chest.desc;
          tw.appendChild(nm);
          tw.appendChild(ds);
          info.appendChild(sw);
          info.appendChild(tw);

          var btn = document.createElement("button");
          btn.type = "button";
          var canBuyCh = p.coins >= chest.price;
          btn.className = "mini-btn" + (canBuyCh ? " can-buy" : "");
          btn.textContent = chest.price + " " + t("lbl_gold_unit");
          if (canBuyCh) {
            row.classList.add("affordable");
          } else {
            row.classList.add("cant-afford");
            btn.disabled = true;
          }

          btn.addEventListener("click", function (e) {
            e.stopPropagation();
            var res = window.VoidRun.Storage.openChest(chest.id);
            if (res.ok && res.reward) {
              self.playChestOpenScreen(chest, res.reward);
              self.renderMarket();
              self.syncMenuStats();
            }
          });
          row.appendChild(info);
          row.appendChild(btn);
          chList.appendChild(row);
        })(cfg.CHESTS[ch]);
      }
    }
  };

  Game.prototype.renderMissions = function () {
    var listEl = this.el.menuMissionsList;
    if (!listEl) return;
    listEl.innerHTML = "";
    var missions = window.VoidRun.Storage.getActiveMissions();
    for (var i = 0; i < missions.length; i++) {
      var m = missions[i];
      var row = document.createElement("div");
      row.className = "mission-row";
      var label = document.createElement("span");
      var trM = iEntry("missions", m.id);
      label.textContent = "• " + (trM || m.label);
      var rew = document.createElement("span");
      rew.className = "mission-reward";
      rew.textContent = "+" + m.reward + " " + t("lbl_gold_unit");
      row.appendChild(label);
      row.appendChild(rew);
      listEl.appendChild(row);
    }
  };

  Game.prototype.buyShield = function () {
    var res = window.VoidRun.Storage.buyShield();
    if (res.ok) {
      window.VoidRun.Audio.playBuy();
      this.renderMarket();
      this.syncMenuStats();
    }
  };

  Game.prototype.startGame = function (interactiveTutorial, challengeObj) {
    var cfg = window.VoidRun.CONFIG;

    this.state = STATE.PLAYING;
    this.activeChallenge = challengeObj || null;
    this.challengeCompletedThisRun = false;
    this.freezeTutStep = interactiveTutorial ? 1 : 0;
    this.freezeTutActive = false;
    this.freezeTutDelay = interactiveTutorial ? 0.35 : 0;
    if (this.el.freezeTutorial) this.el.freezeTutorial.classList.add("hidden");
    this.distance = 0;
    this.scoreFloat = 0;
    this.score = 0;
    this.stage = 1;
    this.runCoins = 0;
    this.speed = cfg.START_SPEED;
    this.cameraX = 0;
    this.currentSurfaceY = this.renderer.groundY;

    this.shieldActive = window.VoidRun.Storage.consumeItem("hasShield");
    var startMag = window.VoidRun.Storage.consumeItem("hasStartMagnet");
    var startFury = window.VoidRun.Storage.consumeItem("hasStartFury");
    var startDouble = window.VoidRun.Storage.consumeItem("hasStartDouble");
    var startSlow = window.VoidRun.Storage.consumeItem("hasStartSlow");
    var startDark = window.VoidRun.Storage.consumeItem("hasStartDark");
    var headstart = window.VoidRun.Storage.consumeItem("hasHeadstart");
    this.invulnTimer = headstart ? 1.6 : 0;
    if (headstart) {
      this.scoreFloat = 250;
      this.score = 250;
      this.stage = Math.floor(this.score / cfg.STAGE_SCORE_STEP) + 1;
      this.shieldActive = true;
    }
    this.magnetTimer = startMag ? cfg.POWERUP_DURATIONS.magnet + (this.getUpgradeLevel("magnet") - 1) * 0.15 : 0;
    this.doubleTimer = startDouble ? cfg.POWERUP_DURATIONS.double + (this.getUpgradeLevel("double") - 1) * 0.12 : 0;
    this.slowTimer = startSlow ? cfg.POWERUP_DURATIONS.slow + (this.getUpgradeLevel("slow") - 1) * 0.12 : 0;
    this.darkTimer = startDark ? cfg.POWERUP_DURATIONS.dark + (this.getUpgradeLevel("dark") - 1) * 0.10 : 0;
    this.fury = startFury ? 65 : 0;
    this.furyTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.guardTimer = 0;
    this.guardCooldown = 0;
    this.petOwlTimer = 0;
    this.petFairyTimer = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.runMaxCombo = 0;
    this.runStats = { coins: 0, stage: 1, duckBats: 0, closeCalls: 0, powerups: 0 };
    this.runBoons = { coinMult: 1, scoreMult: 1, dashCdMult: 1, guardCdMult: 1, picked: [] };
    this.nextBossScore = cfg.BOSS_FIRST_SCORE || 600;
    this.nextTowerScore = cfg.TOWER_QUEST_SCORE;
    this.nextEventScore = 220;
    this.towerTier = 0;
    this.reviveUsed = false;
    this.event = { type: null, timer: 0, spawnTimer: 0 };
    this.meteors = [];
    this.bonusTimer = 0;
    this.bonusCoinTimer = 0;
    this.shieldWaveTimer = 0;
    this.boss = { active: false, type: "dragon", timer: 0, fireTimer: 0, warningLane: null, warningTimer: 0, shotCount: 0, hitFlash: 0, fireballs: [], reflectedOrbs: [], chest: null, tower: null };
    this.minigame = { mode: "locks", pos: 0.1, dir: 1, locksBroken: 0, locksTotal: 3, lives: 3, zoneHalf: 0.17, speed: 1.15, duelTarget: "up", duelTimer: 1.6, duelMaxTime: 1.6, runeTarget: 0, runeTimer: 1.7, runeMaxTime: 1.7 };
    this.rescueCountdown = 0;
    this.rescueLastDigit = 3;

    this.stageBannerTimer = 0;
    this.missionToastTimer = 0;
    this.particles = [];
    this.popups = [];
    this.shakeTime = 0;
    this.flashAlpha = 0;
    this.deathDelayTimer = 0;
    this.hasTappedOnce = false;

    // Show animated first-time swipe tutorial if not yet seen
    this.profile = window.VoidRun.Storage.getProfile();
    this.tutorialJumped = false;
    this.tutorialDucked = false;
    if (!this.profile.tutorialSeen && this.el.tutorialOverlay) {
      this.tutorialTimer = 8.0;
      this.el.tutorialOverlay.classList.remove("hidden");
      this.el.tapHint.classList.add("hidden");
    } else {
      this.tutorialTimer = 0;
      if (this.el.tutorialOverlay) this.el.tutorialOverlay.classList.add("hidden");
      this.el.tapHint.classList.remove("hidden");
    }

    this.player.reset(this.renderer.groundY);
    this.obstacles.reset();

    this.el.stageBanner.classList.add("hidden");
    this.el.missionToast.classList.add("hidden");
    if (this.activeChallenge) {
      var mod = this.activeChallenge.mod;
      if (mod === "dark" || mod === "royal") this.darkTimer = 999;
      if (mod === "fast" || mod === "royal") this.speed = cfg.START_SPEED * 1.35;
      if (mod === "meteor" || mod === "meteor_shield") {
        this.event = { type: "meteor", timer: 999, spawnTimer: 1.2 };
        if (mod === "meteor_shield") this.shieldActive = true;
      }
      if (mod === "goldstorm") this.event = { type: "goldstorm", timer: 999, spawnTimer: 0.2 };
      if (mod === "fury") this.fury = 55;
    }
    this.updateHud();
    this.showScreen(STATE.PLAYING);
    window.VoidRun.Audio.setBossMusic(false);
    window.VoidRun.Audio.startMusic(1);
  };

  Game.prototype.continueAfterRescue = function () {
    if (this.state !== STATE.RESCUED && this.state !== STATE.MINIGAME) return;
    this.state = STATE.PLAYING;
    this.boss.tower = null;
    this.invulnTimer = 2.2;
    this.obstacles.clearNear(this.cameraX, 170);
    this.boss.fireballs = [];
    this.lastFrameTime = performance.now();
    window.VoidRun.Audio.startMusic(this.stage);
    this.updateHud();
    this.showScreen(STATE.PLAYING);
  };

  Game.prototype.startTowerApproach = function () {
    this.towerTier += 1;
    this.nextTowerScore += window.VoidRun.CONFIG.TOWER_QUEST_SCORE;
    this.state = STATE.TOWER_APPROACH;
    this.boss.active = false;
    this.boss.fireballs = [];
    this.obstacles.items = [];
    this.obstacles.coins = [];
    this.obstacles.powerups = [];
    var relics = window.VoidRun.CONFIG.TOWER_RELICS || [{ id: "princess", icon: "👸", name: "Prenses Aria" }];
    var towerRelic = relics[(Math.max(1, this.towerTier) - 1) % relics.length];
    this.boss.tower = {
      x: Math.round(this.cameraX + this.renderer.virtualWidth + 10),
      gateOpen: 0,
      arrived: false,
      relic: towerRelic,
    };
    this.player.setCrouch(false, 0);
    this.invulnTimer = 5.0;
    window.VoidRun.Audio.playStageUp();
    this.el.stageBanner.textContent = this.towerTier + t("tower_approaching");
    this.el.stageBanner.classList.remove("hidden");
    this.stageBannerTimer = 2.4;
  };

  Game.prototype.openTowerMinigame = function () {
    var tier = Math.max(1, this.towerTier);
    var mgMod = window.VoidRun.Minigames;
    var mode = mgMod ? mgMod.getModeForTier(tier) : "locks";
    var isCustom = mgMod && mgMod.isCustom(mode);
    var locksTotal = Math.min(5, 2 + Math.min(3, tier)); // Builtin defaults: 3..5
    if (mode === "mash") locksTotal = tier >= 10 ? 3 : 2;
    else if (mode === "memory") locksTotal = 3;
    else if (mode === "mimic") locksTotal = 2;

    var baseSpeed = Math.min(2.15, 1.15 + Math.min(5, tier - 1) * 0.16);
    var baseZone = Math.max(0.11, 0.17 - Math.min(4, tier - 1) * 0.012);
    var duelMax = Math.max(0.95, 1.85 - Math.floor((tier - 1) / 8) * 0.2);
    var runeMax = Math.max(1.05, 1.95 - Math.floor((tier - 1) / 8) * 0.2);
    var mashMax = Math.max(2.9, 4.3 - Math.floor((tier - 1) / 8) * 0.3);

    var memSeq = [];
    for (var ms = 0; ms < locksTotal; ms++) memSeq.push(Math.floor(Math.random() * 4));

    this.state = STATE.MINIGAME;
    this.minigame = {
      mode: mode,
      pos: 0.12,
      dir: 1,
      locksBroken: 0,
      locksTotal: locksTotal,
      lives: 3,
      zoneHalf: baseZone,
      speed: baseSpeed,
      duelTarget: Math.random() < 0.5 ? "up" : "down",
      duelTimer: duelMax,
      duelMaxTime: duelMax,
      runeTarget: Math.floor(Math.random() * 4),
      runeTimer: runeMax,
      runeMaxTime: runeMax,
      mashProgress: 0,
      mashTimer: mashMax,
      mashMaxTime: mashMax,
      memSeq: memSeq,
      memPhase: "show",
      memShowIdx: 0,
      memShowTimer: 0.52,
      memShowLit: true,
      memInputIdx: 0,
      mimicKey: Math.floor(Math.random() * 3),
      mimicPhase: "reveal",
      mimicTimer: 0.85,
      c: null,
    };

    var meta = isCustom ? mgMod.getMeta(mode) : null;
    if (this.el.mgBadge) {
      this.el.mgBadge.textContent = tier + t("mg_tower_open");
    }
    if (this.el.mgTitle) {
      this.el.mgTitle.textContent = meta ? meta.title : t("mg_title_" + mode);
    }
    if (this.el.mgLocksWrap) this.el.mgLocksWrap.classList.toggle("hidden", mode !== "locks");
    if (this.el.mgDuelWrap) this.el.mgDuelWrap.classList.toggle("hidden", mode !== "duel");
    if (this.el.mgRunesWrap) this.el.mgRunesWrap.classList.toggle("hidden", mode !== "runes");
    if (this.el.mgMashWrap) this.el.mgMashWrap.classList.toggle("hidden", mode !== "mash");
    if (this.el.mgMemoryWrap) this.el.mgMemoryWrap.classList.toggle("hidden", mode !== "memory");
    if (this.el.mgMimicWrap) this.el.mgMimicWrap.classList.toggle("hidden", mode !== "mimic");
    if (this.el.mgCustomWrap) this.el.mgCustomWrap.classList.toggle("hidden", !isCustom);

    if (isCustom) {
      mgMod.init(this, mode, tier);
    }
    this.updateMinigameUI(meta ? meta.intro : t("mg_intro_" + mode));
    this.showScreen(STATE.MINIGAME);
  };

  Game.prototype.updateMinigameUI = function (statusText) {
    var mg = this.minigame;
    if (this.el.mgLocks) {
      var mgMod = window.VoidRun.Minigames;
      var meta = mgMod && mgMod.isCustom(mg.mode) ? mgMod.getMeta(mg.mode) : null;
      var lbl = meta ? meta.label : t("mg_lbl_" + mg.mode);
      this.el.mgLocks.textContent = lbl + ": " + mg.locksBroken + " / " + mg.locksTotal;
    }
    if (this.el.mgLives) {
      var hearts = "";
      for (var i = 0; i < mg.lives; i++) hearts += "❤️";
      this.el.mgLives.textContent = hearts || "💔";
    }
    if (this.el.mgStatus && statusText) this.el.mgStatus.textContent = statusText;
    if (mg.mode === "locks") {
      if (this.el.mgZone) {
        this.el.mgZone.style.left = ((0.5 - mg.zoneHalf) * 100).toFixed(1) + "%";
        this.el.mgZone.style.width = (mg.zoneHalf * 200).toFixed(1) + "%";
      }
      if (this.el.mgCursor) {
        this.el.mgCursor.style.left = (mg.pos * 100).toFixed(1) + "%";
      }
    } else if (mg.mode === "duel") {
      if (this.el.mgDuelPrompt) {
        this.el.mgDuelPrompt.textContent = mg.duelTarget === "up" ? t("mg_duel_up_prompt") : t("mg_duel_down_prompt");
      }
      if (this.el.mgDuelBar) {
        this.el.mgDuelBar.style.width = Math.max(0, (mg.duelTimer / mg.duelMaxTime) * 100).toFixed(1) + "%";
      }
    } else if (mg.mode === "runes") {
      if (this.el.mgRuneBar) {
        this.el.mgRuneBar.style.width = Math.max(0, (mg.runeTimer / mg.runeMaxTime) * 100).toFixed(1) + "%";
      }
      if (this.el.mgRuneBtns) {
        for (var r = 0; r < this.el.mgRuneBtns.length; r++) {
          if (this.el.mgRuneBtns[r]) {
            this.el.mgRuneBtns[r].classList.toggle("active-rune", r === mg.runeTarget);
          }
        }
      }
    } else if (mg.mode === "mash") {
      if (this.el.mgMashTimer) {
        this.el.mgMashTimer.style.width = Math.max(0, (mg.mashTimer / mg.mashMaxTime) * 100).toFixed(1) + "%";
      }
      if (this.el.mgMashFill) {
        this.el.mgMashFill.style.width = Math.min(100, Math.max(0, mg.mashProgress)).toFixed(1) + "%";
      }
    } else if (mg.mode === "memory") {
      if (this.el.mgMemoryPhase) {
        this.el.mgMemoryPhase.textContent = mg.memPhase === "show" ? t("mg_mem_watch") : t("mg_mem_repeat");
      }
      if (this.el.mgMemBtns) {
        var litIdx = (mg.memPhase === "show" && mg.memShowLit) ? mg.memSeq[mg.memShowIdx] : -1;
        for (var m = 0; m < this.el.mgMemBtns.length; m++) {
          if (this.el.mgMemBtns[m]) {
            this.el.mgMemBtns[m].classList.toggle("active-rune", m === litIdx);
          }
        }
      }
    } else if (mg.mode === "mimic") {
      if (this.el.mgMimicPrompt) {
        this.el.mgMimicPrompt.textContent = mg.mimicPhase === "reveal" ? t("mg_mimic_watch") : t("mg_mimic_pick");
      }
      if (this.el.mgMimicBtns) {
        for (var c = 0; c < this.el.mgMimicBtns.length; c++) {
          var btn = this.el.mgMimicBtns[c];
          if (!btn) continue;
          if (mg.mimicPhase === "reveal") {
            var isKey = c === mg.mimicKey;
            btn.textContent = isKey ? "🗝️" : "👹";
            btn.classList.toggle("mimic-reveal-key", isKey);
            btn.classList.toggle("mimic-reveal-trap", !isKey);
          } else {
            btn.textContent = "📦";
            btn.classList.remove("mimic-reveal-key", "mimic-reveal-trap");
          }
        }
      }
    }
  };

  Game.prototype.advanceMinigameStep = function (successMsg) {
    var mg = this.minigame;
    mg.locksBroken += 1;
    window.VoidRun.Audio.playBuy();
    this.flashAlpha = 0.22;
    if (mg.locksBroken >= mg.locksTotal) {
      this.triggerPrincessRescue();
      return;
    }
    if (mg.mode === "locks") {
      mg.speed = Math.min(2.65, mg.speed + 0.28);
      mg.zoneHalf = Math.max(0.085, mg.zoneHalf - 0.022);
    } else if (mg.mode === "duel") {
      mg.duelTarget = Math.random() < 0.5 ? "up" : "down";
      mg.duelMaxTime = Math.max(0.75, mg.duelMaxTime - 0.12);
      mg.duelTimer = mg.duelMaxTime;
    } else if (mg.mode === "runes") {
      var prev = mg.runeTarget;
      mg.runeTarget = (prev + 1 + Math.floor(Math.random() * 3)) % 4;
      mg.runeMaxTime = Math.max(0.85, mg.runeMaxTime - 0.12);
      mg.runeTimer = mg.runeMaxTime;
    } else if (mg.mode === "mash") {
      mg.mashProgress = 0;
      mg.mashMaxTime = Math.max(2.6, mg.mashMaxTime - 0.35);
      mg.mashTimer = mg.mashMaxTime;
    } else if (mg.mode === "mimic") {
      mg.mimicKey = Math.floor(Math.random() * 3);
      mg.mimicPhase = "reveal";
      mg.mimicTimer = Math.max(0.52, 0.8 - mg.locksBroken * 0.12);
    }
    this.updateMinigameUI(successMsg + " (" + mg.locksBroken + "/" + mg.locksTotal + ")");
  };

  Game.prototype.failMinigameStep = function (failMsg) {
    var mg = this.minigame;
    mg.lives -= 1;
    window.VoidRun.Audio.playDeath();
    this.shakeTime = 0.18;
    if (mg.lives <= 0) {
      this.addPopup(this.player.screenX + 16, this.player.y - 10, t("mg_failed"), "#e64848");
      this.continueAfterRescue();
      return;
    }
    if (mg.mode === "duel") {
      mg.duelTarget = Math.random() < 0.5 ? "up" : "down";
      mg.duelTimer = mg.duelMaxTime;
    } else if (mg.mode === "runes") {
      mg.runeTarget = Math.floor(Math.random() * 4);
      mg.runeTimer = mg.runeMaxTime;
    } else if (mg.mode === "mash") {
      mg.mashProgress = Math.max(25, mg.mashProgress * 0.5);
      mg.mashTimer = mg.mashMaxTime;
    } else if (mg.mode === "memory") {
      mg.locksBroken = 0;
      mg.memInputIdx = 0;
      mg.memPhase = "show";
      mg.memShowIdx = 0;
      mg.memShowTimer = 0.52;
      mg.memShowLit = true;
    } else if (mg.mode === "mimic") {
      mg.mimicKey = Math.floor(Math.random() * 3);
      mg.mimicPhase = "reveal";
      mg.mimicTimer = 0.8;
    }
    this.updateMinigameUI(failMsg + " " + t("mg_left") + mg.lives);
  };

  Game.prototype.triggerMinigameStrike = function () {
    if (this.state !== STATE.MINIGAME || this.minigame.mode !== "locks") return;
    var mg = this.minigame;
    if (Math.abs(mg.pos - 0.5) <= mg.zoneHalf) {
      this.advanceMinigameStep(t("mg_hit_lock"));
    } else {
      this.failMinigameStep(t("mg_miss_lock"));
    }
  };

  Game.prototype.triggerDuelChoice = function (dir) {
    if (this.state !== STATE.MINIGAME || this.minigame.mode !== "duel") return;
    if (dir === this.minigame.duelTarget) {
      this.advanceMinigameStep(t("mg_hit_duel"));
    } else {
      this.failMinigameStep(t("mg_miss_duel"));
    }
  };

  Game.prototype.triggerRuneChoice = function (idx) {
    if (this.state !== STATE.MINIGAME || this.minigame.mode !== "runes") return;
    if (idx === this.minigame.runeTarget) {
      this.advanceMinigameStep(t("mg_hit_rune"));
    } else {
      this.failMinigameStep(t("mg_miss_rune"));
    }
  };

  Game.prototype.triggerMashTap = function () {
    if (this.state !== STATE.MINIGAME || this.minigame.mode !== "mash") return;
    var mg = this.minigame;
    mg.mashProgress = Math.min(100, mg.mashProgress + 16);
    this.shakeTime = 0.04;
    if (mg.mashProgress >= 100) {
      this.advanceMinigameStep(t("mg_hit_mash"));
    } else {
      this.updateMinigameUI();
    }
  };

  Game.prototype.triggerMemoryChoice = function (idx) {
    if (this.state !== STATE.MINIGAME || this.minigame.mode !== "memory") return;
    var mg = this.minigame;
    if (mg.memPhase !== "input") return;
    if (idx === mg.memSeq[mg.memInputIdx]) {
      mg.memInputIdx += 1;
      this.advanceMinigameStep(t("mg_hit_memory"));
    } else {
      this.failMinigameStep(t("mg_miss_memory"));
    }
  };

  Game.prototype.triggerMimicChoice = function (idx) {
    if (this.state !== STATE.MINIGAME || this.minigame.mode !== "mimic") return;
    var mg = this.minigame;
    if (mg.mimicPhase !== "pick") return;
    if (idx === mg.mimicKey) {
      this.advanceMinigameStep(t("mg_hit_mimic"));
    } else {
      this.failMinigameStep(t("mg_miss_mimic"));
    }
  };

  Game.prototype.reviveGame = function (freeFromAd) {
    var cfg = window.VoidRun.CONFIG;
    if (this.state !== STATE.GAMEOVER || this.reviveUsed) return;
    if (!freeFromAd && !window.VoidRun.Storage.spendCoins(cfg.REVIVE_PRICE)) return;

    this.reviveUsed = true;
    this.state = STATE.PLAYING;
    this.player.reset(this.renderer.groundY);
    this.invulnTimer = 2.2;
    this.shakeTime = 0;
    this.flashAlpha = 0;

    // Clear immediate hazards ahead so revival is 100% safe
    this.obstacles.clearNear(this.cameraX, 170);
    this.boss.fireballs = [];

    window.VoidRun.Audio.playRevive();
    window.VoidRun.Audio.startMusic(this.stage);
    this.spawnShieldBurst(this.player.screenX + 8, this.player.y + 8);
    this.addPopup(this.player.screenX + 14, this.player.y - 10, t("pop_revive"), "#ffd166");
    this.syncMenuStats();
    this.updateHud();
    this.showScreen(STATE.PLAYING);
  };

  Game.prototype.handleAdRevive = function () {
    var self = this;
    if (this.state !== STATE.GAMEOVER || this.reviveUsed) return;
    if (!window.VoidRun.Native || typeof window.VoidRun.Native.showRewardedAd !== "function") {
      this.reviveGame(true);
      return;
    }
    window.VoidRun.Native.showRewardedAd({ rewardLabel: t("ad_reward_revive") }).then(function (res) {
      if (res && res.rewarded) {
        self.reviveGame(true);
      }
    });
  };

  Game.prototype.goToMenu = function () {
    var cfg = window.VoidRun.CONFIG;
    this.state = STATE.MENU;
    this.stage = 1;
    this.speed = cfg.START_SPEED * 0.65;
    this.particles = [];
    this.popups = [];
    this.obstacles.reset();
    this.obstacles.items = [];
    this.obstacles.coins = [];
    this.obstacles.powerups = [];
    this.player.reset(this.renderer.groundY);
    this.currentSurfaceY = this.renderer.groundY;
    this.shieldActive = false;
    this.invulnTimer = 0;
    this.magnetTimer = 0;
    this.doubleTimer = 0;
    this.slowTimer = 0;
    this.shakeTime = 0;
    this.flashAlpha = 0;

    window.VoidRun.Audio.stopMusic();
    this.syncMenuStats();
    this.showScreen(STATE.MENU);
  };

  Game.prototype.handleJumpInput = function () {
    if (this.state !== STATE.PLAYING) return;
    if (this.freezeTutActive) {
      if (this.freezeTutStep === 1) this.advanceFreezeTutorial(false);
      else return;
    }
    if (!this.hasTappedOnce) {
      this.hasTappedOnce = true;
      this.el.tapHint.classList.add("hidden");
    }
    this.tutorialJumped = true;
    this.checkTutorialDone();
    this.player.requestJump();
  };

  Game.prototype.handleCrouchInput = function (active, timedDuration) {
    if (this.state !== STATE.PLAYING) {
      this.player.setCrouch(false, 0);
      return;
    }
    if (this.freezeTutActive) {
      if (active && this.freezeTutStep === 2) this.advanceFreezeTutorial(false);
      else return;
    }
    if (active && !this.hasTappedOnce) {
      this.hasTappedOnce = true;
      this.el.tapHint.classList.add("hidden");
    }
    if (active) {
      this.tutorialDucked = true;
      this.checkTutorialDone();
    }
    this.player.setCrouch(active, timedDuration);
  };

  Game.prototype.getDashMaxCooldown = function () {
    var cfg = window.VoidRun.CONFIG;
    var cd = cfg.DASH_COOLDOWN * (this.getEquippedPerk().dashCdMult || 1) * ((this.runBoons && this.runBoons.dashCdMult) || 1);
    cd -= (this.getUpgradeLevel("dash") - 1) * 0.04;
    if (this.profile && this.profile.equippedPet === "batpet") cd -= 0.35;
    return Math.max(1.8, cd);
  };

  Game.prototype.handleDashInput = function () {
    if (this.state !== STATE.PLAYING) return;
    if (this.freezeTutActive) {
      if (this.freezeTutStep === 4) this.advanceFreezeTutorial(false);
      else return;
    }
    if (this.dashCooldown > 0 || this.dashTimer > 0) return;
    var cfg = window.VoidRun.CONFIG;
    this.dashTimer = cfg.DASH_DURATION;
    this.dashCooldown = this.getDashMaxCooldown();
    this.shakeTime = 0.08;
    window.VoidRun.Audio.playDash();
    this.spawnShieldBurst(this.player.screenX + 12, this.player.y + 8);
    this.addPopup(this.player.screenX + 16, this.player.y - 10, t("pop_dash"), "#4cc9f0");
    this.updateHud();
  };

  Game.prototype.getGuardMaxCooldown = function () {
    var cfg = window.VoidRun.CONFIG;
    var base = cfg.GUARD_COOLDOWN - (this.getUpgradeLevel("guard") - 1) * 0.08;
    return Math.max(3.5, base * ((this.runBoons && this.runBoons.guardCdMult) || 1));
  };

  Game.prototype.getGuardDuration = function () {
    var cfg = window.VoidRun.CONFIG;
    return cfg.GUARD_DURATION + (this.getUpgradeLevel("guard") - 1) * 0.03;
  };

  Game.prototype.handleGuardInput = function () {
    if (this.state !== STATE.PLAYING) return;
    if (this.freezeTutActive) {
      if (this.freezeTutStep === 3) this.advanceFreezeTutorial(false);
      else return;
    }
    if (this.guardCooldown > 0 || this.guardTimer > 0) return;
    this.guardTimer = this.getGuardDuration();
    this.guardCooldown = this.getGuardMaxCooldown();
    window.VoidRun.Audio.playGuardUp();
    this.spawnShieldBurst(this.player.screenX + 8, this.player.y + 8);
    this.addPopup(this.player.screenX + 14, this.player.y - 12, t("pop_guard_on"), "#ffd166");
    this.updateHud();
  };

  Game.prototype.checkTutorialDone = function () {
    if (this.tutorialTimer > 0 && this.tutorialJumped && this.tutorialDucked) {
      this.tutorialTimer = 0;
      if (this.el.tutorialOverlay) this.el.tutorialOverlay.classList.add("hidden");
      window.VoidRun.Storage.markTutorialSeen();
    }
  };

  Game.prototype.showFreezeTutorialStep = function (step) {
    var steps = [
      null,
      { icon: "▲", title: t("ft_1_title"), desc: t("ft_1_desc") },
      { icon: "▼", title: t("ft_2_title"), desc: t("ft_2_desc") },
      { icon: "◀ 🛡️", title: t("ft_3_title"), desc: t("ft_3_desc") },
      { icon: "▶ ⚔️", title: t("ft_4_title"), desc: t("ft_4_desc") },
    ];
    var info = steps[step];
    if (!info) return;
    this.freezeTutActive = true;
    this.obstacles.clearNear(this.cameraX, 150);
    if (this.el.freezeTutStep) this.el.freezeTutStep.textContent = step + " / 4";
    if (this.el.freezeTutIcon) this.el.freezeTutIcon.textContent = info.icon;
    if (this.el.freezeTutTitle) this.el.freezeTutTitle.textContent = info.title;
    if (this.el.freezeTutDesc) this.el.freezeTutDesc.textContent = info.desc;
    if (this.el.freezeTutorial) this.el.freezeTutorial.classList.remove("hidden");
  };

  Game.prototype.advanceFreezeTutorial = function (triggerMove) {
    if (!this.freezeTutActive) return;
    var step = this.freezeTutStep;
    this.freezeTutActive = false;
    if (this.el.freezeTutorial) this.el.freezeTutorial.classList.add("hidden");
    this.obstacles.clearNear(this.cameraX, 140);
    if (step >= 4) {
      this.freezeTutStep = 0;
      window.VoidRun.Storage.markTutorialSeen();
    } else {
      this.freezeTutStep = step + 1;
      this.freezeTutDelay = 1.35;
    }
    if (triggerMove) {
      if (step === 1) this.handleJumpInput();
      else if (step === 2) this.handleCrouchInput(true, 0.75);
      else if (step === 3) { this.guardCooldown = 0; this.handleGuardInput(); }
      else if (step === 4) { this.dashCooldown = 0; this.handleDashInput(); }
    }
  };

  Game.prototype.checkMissions = function () {
    var active = window.VoidRun.Storage.getActiveMissions();
    for (var i = 0; i < active.length; i++) {
      var m = active[i];
      var currentVal = this.runStats[m.type] || 0;
      if (currentVal >= m.target) {
        var done = window.VoidRun.Storage.completeMission(m.id);
        if (done) {
          window.VoidRun.Audio.playMissionComplete();
          this.el.missionToast.textContent = t("toast_mission") + done.reward + " " + t("lbl_gold_unit") + "!";
          this.el.missionToast.classList.remove("hidden");
          this.missionToastTimer = 2.2;
          this.syncMenuStats();
        }
      }
    }
  };

  Game.prototype.addFury = function (amount) {
    if (this.furyTimer > 0) return;
    var perk = this.getEquippedPerk();
    var rate = (perk.furyRate || 1) * (1 + (this.getUpgradeLevel("furygain") - 1) * 0.02);
    this.fury = Math.min(100, this.fury + amount * rate);
    if (this.fury >= 100) {
      this.fury = 100;
      this.furyTimer = window.VoidRun.CONFIG.FURY_DURATION + (this.getUpgradeLevel("fury") - 1) * 0.10;
      this.furyMaxDuration = this.furyTimer;
      this.shakeTime = 0.22;
      this.flashAlpha = 0.28;
      window.VoidRun.Audio.playStageUp();
      this.addPopup(this.player.screenX + 16, this.player.y - 12, "VOID FURY!", "#ffd166");
    }
  };

  Game.prototype.addPopup = function (x, y, text, color) {
    this.popups.push({
      x: x,
      y: y,
      vy: -24,
      life: 0.85,
      text: text,
      color: color || "#ffd166",
    });
  };

  Game.prototype.update = function (dt) {
    var cfg = window.VoidRun.CONFIG;
    if (this.state === STATE.PAUSED) return;
    if (this.state === STATE.PLAYING && this.freezeTutActive) return;
    if (this.state === STATE.PLAYING && this.freezeTutStep >= 1 && this.freezeTutStep <= 4) {
      this.freezeTutDelay -= dt;
      if (this.freezeTutDelay <= 0) {
        this.showFreezeTutorialStep(this.freezeTutStep);
        return;
      }
    }

    this.animTime += dt;

    if (this.state === STATE.RESCUED) {
      this.rescueCountdown -= dt;
      var digit = Math.max(1, Math.ceil(this.rescueCountdown));
      if (digit !== this.rescueLastDigit && this.rescueCountdown > 0) {
        this.rescueLastDigit = digit;
        window.VoidRun.Audio.playCoin();
      }
      if (this.el.rescueCountdown) {
        this.el.rescueCountdown.textContent = String(digit);
      }
      if (this.rescueCountdown <= 0) {
        this.continueAfterRescue();
      }
      return;
    }

    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.9);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);

    if (this.stageBannerTimer > 0) {
      this.stageBannerTimer = Math.max(0, this.stageBannerTimer - dt);
      if (this.stageBannerTimer === 0) this.el.stageBanner.classList.add("hidden");
    }
    if (this.missionToastTimer > 0) {
      this.missionToastTimer = Math.max(0, this.missionToastTimer - dt);
      if (this.missionToastTimer === 0) this.el.missionToast.classList.add("hidden");
    }
    if (this.tutorialTimer > 0 && this.state === STATE.PLAYING) {
      this.tutorialTimer = Math.max(0, this.tutorialTimer - dt);
      if (this.tutorialTimer === 0) {
        if (this.el.tutorialOverlay) this.el.tutorialOverlay.classList.add("hidden");
        window.VoidRun.Storage.markTutorialSeen();
      }
    }

    this.updateParticles(dt);
    this.updatePopups(dt);

    if (this.state === STATE.ONBOARDING || this.state === STATE.MENU || this.state === STATE.GUIDE || this.state === STATE.MARKET || this.state === STATE.CHESTS || this.state === STATE.DAILY || this.state === STATE.WHEEL || this.state === STATE.CHALLENGE || this.state === STATE.FRIENDS || this.state === STATE.SETTINGS || this.state === STATE.BADGES) {
      var prevShow = this.menuShowTime || 0;
      this.menuShowTime = prevShow + dt;
      var prevMod = prevShow % 8.4;
      var curMod = this.menuShowTime % 8.4;

      // Living Main Menu Knight Choreography: Leap (2.0s) -> Void Dash Slash (4.4s) -> Aegis Shield Guard vs Ember (6.5s)!
      if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
      if (this.guardTimer > 0) this.guardTimer = Math.max(0, this.guardTimer - dt);
      if (prevMod < 2.0 && curMod >= 2.0 && this.player.onGround) {
        this.player.requestJump();
        this.spawnDust(this.player.screenX + 8, this.renderer.groundY, 8);
      } else if (prevMod < 4.4 && curMod >= 4.4) {
        this.dashTimer = 0.36;
        this.spawnShieldBurst(this.player.screenX + 12, this.player.y + 8);
      } else if (prevMod < 6.5 && curMod >= 6.5) {
        this.guardTimer = 1.45;
        this.spawnShieldBurst(this.player.screenX + 8, this.player.y + 4);
      }

      var demoSpd = this.dashTimer > 0 ? cfg.START_SPEED * 1.15 : cfg.START_SPEED * 0.58;
      this.cameraX += demoSpd * dt;
      this.currentSurfaceY = this.renderer.groundY;
      this.player.update(dt, demoSpd, this.renderer.groundY, this.renderer.groundY, null, null);
      this.spawnTrailParticles(dt);
      return;
    }

    if (this.state === STATE.DYING) {
      this.deathDelayTimer -= dt;
      if (this.deathDelayTimer <= 0) {
        this.finishRun();
      }
      return;
    }

    if (this.state === STATE.TOWER_APPROACH) {
      var tw = this.boss.tower;
      var stopCamX = tw.x - (this.player.screenX + 28);
      if (this.cameraX < stopCamX) {
        var runSpd = 120;
        this.cameraX = Math.min(stopCamX, this.cameraX + runSpd * dt);
        this.player.update(dt, runSpd, this.renderer.groundY, this.renderer.groundY, null, null);
      } else {
        // Knight arrived at the Tower! Smoothly swing/slide the giant Tower Gates OPEN!
        this.player.syncGround(this.renderer.groundY);
        tw.gateOpen = Math.min(1, tw.gateOpen + dt * 0.95);
        if (tw.gateOpen >= 1) {
          this.openTowerMinigame();
        }
      }
      return;
    }

    if (this.state === STATE.MINIGAME) {
      var mg = this.minigame;
      if (mg.mode === "locks") {
        mg.pos += mg.dir * mg.speed * dt;
        if (mg.pos >= 0.96) { mg.pos = 0.96; mg.dir = -1; }
        else if (mg.pos <= 0.04) { mg.pos = 0.04; mg.dir = 1; }
        if (this.el.mgCursor) {
          this.el.mgCursor.style.left = (mg.pos * 100).toFixed(1) + "%";
        }
      } else if (mg.mode === "duel") {
        mg.duelTimer -= dt;
        if (this.el.mgDuelBar) {
          this.el.mgDuelBar.style.width = Math.max(0, (mg.duelTimer / mg.duelMaxTime) * 100).toFixed(1) + "%";
        }
        if (mg.duelTimer <= 0) {
          this.failMinigameStep(t("mg_late"));
        }
      } else if (mg.mode === "runes") {
        mg.runeTimer -= dt;
        if (this.el.mgRuneBar) {
          this.el.mgRuneBar.style.width = Math.max(0, (mg.runeTimer / mg.runeMaxTime) * 100).toFixed(1) + "%";
        }
        if (mg.runeTimer <= 0) {
          this.failMinigameStep(t("mg_timeout"));
        }
      } else if (mg.mode === "mash") {
        mg.mashTimer -= dt;
        mg.mashProgress = Math.max(0, mg.mashProgress - 14 * dt);
        if (this.el.mgMashTimer) {
          this.el.mgMashTimer.style.width = Math.max(0, (mg.mashTimer / mg.mashMaxTime) * 100).toFixed(1) + "%";
        }
        if (this.el.mgMashFill) {
          this.el.mgMashFill.style.width = Math.min(100, Math.max(0, mg.mashProgress)).toFixed(1) + "%";
        }
        if (mg.mashTimer <= 0) {
          this.failMinigameStep(t("mg_timeout"));
        }
      } else if (mg.mode === "memory") {
        if (mg.memPhase === "show") {
          mg.memShowTimer -= dt;
          if (mg.memShowTimer <= 0) {
            if (mg.memShowLit) {
              mg.memShowLit = false;
              mg.memShowTimer = 0.16;
            } else {
              mg.memShowIdx += 1;
              if (mg.memShowIdx >= mg.memSeq.length) {
                mg.memPhase = "input";
                mg.memInputIdx = 0;
              } else {
                mg.memShowLit = true;
                mg.memShowTimer = 0.48;
              }
            }
            this.updateMinigameUI();
          }
        }
      } else if (mg.mode === "mimic") {
        if (mg.mimicPhase === "reveal") {
          mg.mimicTimer -= dt;
          if (mg.mimicTimer <= 0) {
            mg.mimicPhase = "pick";
            this.updateMinigameUI();
          }
        }
      } else if (window.VoidRun.Minigames && window.VoidRun.Minigames.isCustom(mg.mode)) {
        window.VoidRun.Minigames.update(this, dt);
      }
      return;
    }

    if (this.state !== STATE.PLAYING) return;

    // Power-up, Dark 3x, Void Fury, Void Dash & combo timers
    if (this.magnetTimer > 0) this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    if (this.doubleTimer > 0) this.doubleTimer = Math.max(0, this.doubleTimer - dt);
    if (this.slowTimer > 0) this.slowTimer = Math.max(0, this.slowTimer - dt);
    if (this.darkTimer > 0) this.darkTimer = Math.max(0, this.darkTimer - dt);
    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - dt);
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.guardTimer > 0) this.guardTimer = Math.max(0, this.guardTimer - dt);
    if (this.guardCooldown > 0) this.guardCooldown = Math.max(0, this.guardCooldown - dt);
    if (this.furyTimer > 0) {
      this.furyTimer = Math.max(0, this.furyTimer - dt);
      this.fury = (this.furyTimer / (this.furyMaxDuration || cfg.FURY_DURATION)) * 100;
      if (this.furyTimer === 0) this.fury = 0;
    }
    if (this.comboTimer > 0) {
      this.comboTimer = Math.max(0, this.comboTimer - dt);
      if (this.comboTimer === 0) this.combo = 0;
    }

    // Step speed up every 100 points, modified by Slow-Time, Void Fury, or Void Dash
    var baseTarget = Math.min(cfg.MAX_SPEED, cfg.START_SPEED + (this.score / 150) * 6 + (this.stage - 1) * cfg.SPEED_PER_STAGE);
    var targetSpeed = this.dashTimer > 0
      ? Math.min(cfg.MAX_SPEED + 45, baseTarget * 1.32)
      : (this.slowTimer > 0 ? baseTarget * 0.65 : (this.furyTimer > 0 ? Math.min(cfg.MAX_SPEED + 20, baseTarget * 1.18) : baseTarget));
    this.speed += (targetSpeed - this.speed) * Math.min(1, dt * 5);

    var step = this.speed * dt;
    this.distance += step;
    this.cameraX += step;
    this.spawnTrailParticles(dt);

    var scoreUpMult = 1 + (this.getUpgradeLevel("scoreboost") - 1) * 0.01;
    var boonScoreMult = (this.runBoons && this.runBoons.scoreMult) || 1;
    var scoreMult = (this.doubleTimer > 0 ? 2 : 1) * (this.darkTimer > 0 ? 3 : 1) * (this.combo >= 5 ? 1.5 : 1) * scoreUpMult * boonScoreMult;
    this.scoreFloat += step * cfg.SCORE_PER_PIXEL * scoreMult;
    this.score = Math.floor(this.scoreFloat);
    if (this.activeChallenge && !this.challengeCompletedThisRun) {
      this.checkDailyChallengeGoal();
    }

    // Check 100-point stage threshold
    var newStage = Math.floor(this.score / cfg.STAGE_SCORE_STEP) + 1;
    if (newStage > this.stage) {
      this.stage = newStage;
      this.runStats.stage = this.stage;
      var newBiome = cfg.getBiomeForStage ? cfg.getBiomeForStage(this.stage) : null;
      if (newBiome) window.VoidRun.Storage.recordBiomeDiscovery(newBiome.id);
      this.triggerStageUp(this.stage);
      this.checkMissions();
      this.checkAchievements();
    }

    // Check every 1000-Point Tall Dark Tower Approach & Escalating Minigame!
    if (this.score >= this.nextTowerScore) {
      this.nextBossScore = Math.max(this.nextBossScore, this.score + cfg.BOSS_SCORE_STEP);
      this.event.type = null;
      this.event.timer = 0;
      this.bonusTimer = 0;
      this.meteors = [];
      this.startTowerApproach();
      return;
    } else if (this.score >= this.nextBossScore && !this.boss.active && this.bonusTimer <= 0) {
      // 700-point Giant Biome Boss!
      this.nextBossScore += cfg.BOSS_SCORE_STEP;
      this.event.type = null;
      this.event.timer = 0;
      this.meteors = [];
      this.startBossWave();
    } else if (this.score >= this.nextEventScore && !this.boss.active && this.bonusTimer <= 0 && !this.event.type) {
      // Surprise In-Run Dungeon Mini-Event: Meteor Shower OR Gold Storm!
      this.nextEventScore += 240;
      var evType = Math.random() < 0.5 ? "meteor" : "goldstorm";
      this.event = { type: evType, timer: 5.2, spawnTimer: 0.25 };
      if (evType === "goldstorm") this.obstacles.clearNear(this.cameraX, 180);
      window.VoidRun.Audio.playStageUp();
      this.el.stageBanner.textContent = evType === "meteor" ? t("banner_meteor") : t("banner_goldstorm");
      this.el.stageBanner.classList.remove("hidden");
      this.stageBannerTimer = 1.9;
    }

    if (this.shieldWaveTimer > 0) this.shieldWaveTimer = Math.max(0, this.shieldWaveTimer - dt);

    // Update Bonus Treasure Realm (from rare Void Portal)
    if (this.bonusTimer > 0) {
      this.bonusTimer = Math.max(0, this.bonusTimer - dt);
      this.bonusCoinTimer -= dt;
      if (this.bonusCoinTimer <= 0) {
        this.bonusCoinTimer = 0.16;
        var waveAlt = 14 + Math.round((Math.sin(this.animTime * 4.5) * 0.5 + 0.5) * 34);
        this.obstacles.coins.push({ x: this.cameraX + this.renderer.virtualWidth + 10, altitude: waveAlt, collected: false, phase: this.animTime });
      }
      if (this.bonusTimer === 0) {
        this.invulnTimer = 1.5;
        this.shieldWaveTimer = 0.4;
        this.obstacles.clearNear(this.cameraX, 180, true);
        window.VoidRun.Audio.playPowerUp();
      }
    }

    // Update Surprise Mini-Events (Meteor Shower / Gold Storm)
    if (this.event.type) {
      this.event.timer -= dt;
      this.event.spawnTimer -= dt;
      if (this.event.type === "goldstorm" && this.event.spawnTimer <= 0) {
        this.event.spawnTimer = 0.17;
        var gsAlt = 12 + Math.floor(Math.random() * 38);
        this.obstacles.coins.push({ x: this.cameraX + this.renderer.virtualWidth + 12, altitude: gsAlt, collected: false, phase: Math.random() * 6 });
      } else if (this.event.type === "meteor" && this.event.spawnTimer <= 0) {
        this.event.spawnTimer = 1.15;
        this.meteors.push({
          x: this.player.screenX + 105 + Math.floor(Math.random() * 68),
          y: -14,
          vy: 165,
          warn: 0.72,
        });
      }
      if (this.event.timer <= 0) {
        this.event.type = null;
      }
    }

    // Update falling meteors (fair diagonal sweep so player can ALWAYS jump, crouch, guard, or dash!)
    for (var mi = this.meteors.length - 1; mi >= 0; mi--) {
      var mt = this.meteors[mi];
      if (mt.warn > 0) {
        mt.warn -= dt;
      } else {
        mt.y += mt.vy * dt;
        mt.x -= this.speed * 0.68 * dt;
        if (mt.y >= this.renderer.groundY - 8 || mt.x < -20) {
          if (mt.y >= this.renderer.groundY - 8) {
            this.spawnDeathBurst(mt.x + 6, this.renderer.groundY - 4);
            this.shakeTime = Math.max(this.shakeTime, 0.08);
          }
          this.meteors.splice(mi, 1);
        }
      }
    }

    var self = this;
    var pauseObs = this.boss.active || this.bonusTimer > 0 || this.event.type === "goldstorm";
    this.obstacles.update(
      dt,
      this.cameraX,
      this.renderer.virtualWidth,
      this.speed,
      this.stage,
      function onCrumbleFall(worldX) {
        self.spawnCrumbleDebris(worldX, self.renderer.groundY + 4);
      },
      pauseObs
    );

    this.updateBossWave(dt);

    // Magnet, Ember Wisp, Baby Phoenix, or Cosmic Star pulls coins toward knight
    var petId = this.profile.equippedPet;
    if (this.magnetTimer > 0 || petId === "wisp" || petId === "phoenix" || petId === "star") {
      this.obstacles.pullCoinsToward(
        dt,
        this.cameraX + this.player.screenX + 8,
        this.player.y + 8,
        this.renderer.groundY,
        this.magnetTimer > 0 ? 105 : 66
      );
    }

    // Frost Owl (+8 Fury / 16s), Baby Phoenix (+10 Fury / 18s) & Cosmic Star (+10 Fury / 18s)
    if (petId === "owl" || petId === "phoenix" || petId === "star") {
      this.petOwlTimer += dt;
      var interval = petId === "owl" ? 16.0 : 18.0;
      if (this.petOwlTimer >= interval) {
        this.petOwlTimer = 0;
        this.addFury(petId === "owl" ? 8 : 10);
        this.spawnShieldBurst(this.player.screenX - 8, this.player.y);
        this.addPopup(this.player.screenX + 10, this.player.y - 12, t(petId === "owl" ? "pop_owl" : "pop_phoenix"), petId === "star" ? "#fff3b0" : (petId === "phoenix" ? "#ff8c2b" : "#90e0ef"));
      }
    }

    // Emerald Fairy grants a free Shield every 38 seconds if unshielded!
    if (petId === "fairy" && !this.shieldActive) {
      this.petFairyTimer += dt;
      if (this.petFairyTimer >= 38.0) {
        this.petFairyTimer = 0;
        this.shieldActive = true;
        window.VoidRun.Audio.playPowerUp();
        this.spawnShieldBurst(this.player.screenX + 8, this.player.y + 8);
        this.addPopup(this.player.screenX + 12, this.player.y - 12, t("pop_fairy"), "#52d681");
      }
    }

    var surfaceY = this.obstacles.resolveSurfaceY(
      this.cameraX,
      this.player,
      this.renderer.groundY,
      function onTileTrigger(worldX) {
        window.VoidRun.Audio.playCrumble();
        self.spawnCrumbleDebris(worldX, self.renderer.groundY + 2);
      }
    );
    this.currentSurfaceY = surfaceY;

    this.player.update(
      dt,
      this.speed,
      this.renderer.groundY,
      surfaceY,
      function onJump() {
        window.VoidRun.Audio.playJump();
        var dustY = surfaceY !== null ? surfaceY - 1 : self.renderer.groundY - 1;
        self.spawnDust(self.player.screenX + 6, dustY, 5);
      },
      function onLand(landY) {
        self.spawnDust(self.player.screenX + 7, landY - 1, 4);
      }
    );

    var hitbox = this.player.getHitbox(this.cameraX);

    // Interactive Spring Rune Pad -> launches knight into high golden coin arc!
    var springPad = this.obstacles.checkSpringPad(hitbox, this.player, this.renderer.groundY);
    if (springPad) {
      this.player.vy = -385;
      this.player.onGround = false;
      this.player.setCrouch(false, 0);
      this.player.scaleX = 0.78;
      this.player.scaleY = 1.28;
      var sprBonus = (this.getUpgradeLevel("springboost") - 1) * 2;
      if (sprBonus > 0) {
        this.scoreFloat += sprBonus;
        this.score = Math.floor(this.scoreFloat);
        this.addFury(Math.ceil((this.getUpgradeLevel("springboost") - 1) * 0.4));
      }
      window.VoidRun.Audio.playPowerUp();
      this.spawnShieldBurst(this.player.screenX + 8, this.renderer.groundY - 4);
      this.addPopup(this.player.screenX + 14, this.player.y - 10, t("pop_spring"), "#e0aaff");
    }

    // Rare Void Portal -> Enter 6-second Bonus Treasure Realm!
    if (this.bonusTimer <= 0 && this.obstacles.checkPortal(hitbox, this.renderer.groundY)) {
      this.bonusTimer = 6.0;
      this.bonusCoinTimer = 0.1;
      this.obstacles.items = [];
      this.meteors = [];
      this.invulnTimer = 1.0;
      this.flashAlpha = 0.3;
      window.VoidRun.Audio.playStageUp();
      this.el.stageBanner.textContent = t("banner_portal");
      this.el.stageBanner.classList.remove("hidden");
      this.stageBannerTimer = 2.0;
    }

    // Mario-style Skeleton Stomp & Breakable Treasure Barrels!
    var stompHits = this.obstacles.checkStompAndBarrel(hitbox, this.player, this.renderer.groundY);
    if (stompHits.length > 0) {
      for (var sh = 0; sh < stompHits.length; sh++) {
        var hit = stompHits[sh];
        this.runCoins += 5;
        this.runStats.coins += 5;
        window.VoidRun.Storage.addCoins(5);
        window.VoidRun.Storage.addStats({ smashed: 1 });
        var stompUpMult = (1 + (this.getUpgradeLevel("stomp") - 1) * 0.02) * (this.profile.equippedPet === "slime" ? 1.15 : 1);
        this.scoreFloat += (hit.kind === "stomp" ? 25 : 20) * scoreMult * stompUpMult;
        this.score = Math.floor(this.scoreFloat);
        this.addFury(hit.kind === "stomp" ? 18 : 15);
        this.combo += 1;
        if (this.combo > this.runMaxCombo) this.runMaxCombo = this.combo;
        this.comboTimer = 4.5 + (this.getUpgradeLevel("combo") - 1) * 0.10;
        if (hit.kind === "stomp") {
          this.player.vy = -215;
          this.player.onGround = false;
        }
        window.VoidRun.Audio.playCrumble();
        this.spawnCoinSparkle(hit.x, hit.y);
        this.addPopup(this.player.screenX + 14, this.player.y - 10, t(hit.kind === "stomp" ? "pop_stomp" : "pop_barrel"), "#ffd166");
      }
      this.checkMissions();
      this.checkAchievements();
    }

    // Collect coins (save immediately so gold is never lost!)
    var coinHits = this.obstacles.collectCoins(hitbox, this.renderer.groundY);
    if (coinHits.length > 0) {
      var boonCoinMult = (this.runBoons && this.runBoons.coinMult) || 1;
      var gainedCoins = Math.max(coinHits.length, Math.round(coinHits.length * boonCoinMult));
      this.runCoins += gainedCoins;
      this.runStats.coins += gainedCoins;
      window.VoidRun.Storage.addCoins(gainedCoins);
      this.scoreFloat += coinHits.length * cfg.COIN_SCORE_BONUS * scoreMult;
      this.score = Math.floor(this.scoreFloat);
      window.VoidRun.Audio.playCoin();
      for (var h = 0; h < coinHits.length; h++) {
        this.spawnCoinSparkle(coinHits[h].x, coinHits[h].y);
      }
      this.addFury(coinHits.length * 14);
      this.checkMissions();
    }

    // Collect power-ups
    var puHits = this.obstacles.collectPowerUps(hitbox, this.renderer.groundY);
    if (puHits.length > 0) {
      for (var p = 0; p < puHits.length; p++) {
        var pu = puHits[p];
        this.runStats.powerups += 1;
        window.VoidRun.Audio.playPowerUp();
        if (pu.type === "magnet") {
          this.magnetTimer = cfg.POWERUP_DURATIONS.magnet + (this.getUpgradeLevel("magnet") - 1) * 0.15;
          this.addPopup(this.player.screenX + 12, this.player.y - 6, t("pop_magnet"), "#ffadad");
        } else if (pu.type === "double") {
          this.doubleTimer = cfg.POWERUP_DURATIONS.double + (this.getUpgradeLevel("double") - 1) * 0.12;
          this.addPopup(this.player.screenX + 12, this.player.y - 6, t("pop_double"), "#a8f5c2");
        } else if (pu.type === "slow") {
          var slowPerk = this.getEquippedPerk().slowMult || 1;
          this.slowTimer = (cfg.POWERUP_DURATIONS.slow + (this.getUpgradeLevel("slow") - 1) * 0.12) * slowPerk;
          this.addPopup(this.player.screenX + 12, this.player.y - 6, t("pop_slow"), "#72efdd");
        } else if (pu.type === "dark") {
          this.darkTimer = cfg.POWERUP_DURATIONS.dark + (this.getUpgradeLevel("dark") - 1) * 0.10;
          this.addPopup(this.player.screenX + 12, this.player.y - 6, t("pop_dark"), "#e0aaff");
        }
        this.spawnCoinSparkle(pu.x, pu.y);
      }
      this.addFury(18);
      this.checkMissions();
    }

    // Close-call & Duck-under-bat combo bonuses
    var styleEvents = this.obstacles.checkStyleEvents(this.cameraX, this.player, this.renderer.groundY);
    if (styleEvents.length > 0) {
      var stylePerk = (this.getEquippedPerk().styleMult || 1) * (this.profile.equippedPet === "ghost" ? 1.2 : 1);
      for (var s = 0; s < styleEvents.length; s++) {
        var ev = styleEvents[s];
        this.combo += 1;
        if (this.combo > this.runMaxCombo) this.runMaxCombo = this.combo;
        this.comboTimer = 4.5 + (this.getUpgradeLevel("combo") - 1) * 0.10;
        var pts = ev.bonus * Math.min(4, this.combo) * scoreMult * stylePerk;
        this.scoreFloat += pts;
        this.score = Math.floor(this.scoreFloat);
        if (ev.kind === "duckBat") this.runStats.duckBats += 1;
        this.runStats.closeCalls += 1;
        this.addPopup(this.player.screenX + 14, this.player.y - 8, ev.label + " +" + pts, "#ffd166");
        this.addFury(24);
      }
      this.checkMissions();
      this.checkAchievements();
    }

    // Pit fall is fatal unless GOD_MODE is enabled
    if (this.player.y > this.renderer.groundY + 18) {
      if (cfg.GOD_MODE) {
        this.player.y = this.renderer.groundY - this.player.height - 6;
        this.player.vy = -260;
        this.player.onGround = false;
      } else {
        this.triggerDeath();
        return;
      }
    }

    // Check Princess Rescue at the Dark Tower Gate!
    if (this.boss.princess && !this.boss.princess.rescued) {
      var prX = this.boss.princess.x;
      var prY = this.renderer.groundY - 16;
      if (hitbox.x < prX + 16 && hitbox.x + hitbox.width > prX - 4 && hitbox.y < prY + 16 && hitbox.y + hitbox.height > prY - 8) {
        this.boss.princess.rescued = true;
        this.triggerPrincessRescue();
        return;
      }
    }

    // Check Treasure Chest pickup (Boss Wave reward - saved immediately!)
    if (this.boss.chest && !this.boss.chest.collected) {
      var chX = this.boss.chest.x;
      var chY = this.renderer.groundY - 12;
      if (hitbox.x < chX + 14 && hitbox.x + hitbox.width > chX && hitbox.y < chY + 12 && hitbox.y + hitbox.height > chY) {
        this.boss.chest.collected = true;
        var bossLootMult = 1 + (this.getUpgradeLevel("boss") - 1) * 0.02;
        var chestGold = Math.round(cfg.BOSS_REWARD_COINS * bossLootMult);
        this.runCoins += chestGold;
        this.runStats.coins += chestGold;
        window.VoidRun.Storage.addCoins(chestGold);
        window.VoidRun.Audio.playMissionComplete();
        this.spawnCoinSparkle(chX + 7, chY + 4);
        this.addPopup(this.player.screenX + 16, this.player.y - 10, t("pop_treasure") + chestGold + " " + t("lbl_gold_unit") + "!", "#ffd166");
        this.checkMissions();
      }
    }

    // Check Reflectable Golden Counter Orb (touching it parries it back into the Boss!)
    if (this.boss.fireballs && this.boss.fireballs.length > 0) {
      for (var rf = this.boss.fireballs.length - 1; rf >= 0; rf--) {
        var rfb = this.boss.fireballs[rf];
        if (!rfb.isReflectable) continue;
        var rfx = this.cameraX + rfb.x;
        var rfy = this.renderer.groundY - rfb.altitude;
        if (hitbox.x < rfx + 14 && hitbox.x + hitbox.width > rfx - 2 && hitbox.y < rfy + 14 && hitbox.y + hitbox.height > rfy - 2) {
          this.boss.fireballs.splice(rf, 1);
          this.boss.reflectedOrbs.push({ x: this.player.screenX + 12, y: rfy + 4 });
          this.scoreFloat += 40 * scoreMult;
          this.score = Math.floor(this.scoreFloat);
          this.runCoins += 10;
          window.VoidRun.Storage.addCoins(10);
          window.VoidRun.Storage.addStats({ reflected: 1 });
          window.VoidRun.Audio.playReflect();
          this.addFury(28);
          this.flashAlpha = 0.2;
          this.addPopup(this.player.screenX + 16, this.player.y - 12, t("pop_reflect"), "#ffd166");
          this.checkAchievements();
        }
      }
    }

    // During VOID FURY or VOID DASH, smash straight through spikes, bats, stone blocks & fireballs for +20 pts!
    if (this.furyTimer > 0 || this.dashTimer > 0) {
      var smashed = this.obstacles.smashColliding(hitbox, this.renderer.groundY, this.animTime);
      if (smashed.length > 0) {
        var smashPerk = (this.getEquippedPerk().smashMult || 1) * (this.profile.equippedPet === "golempet" ? 1.2 : 1);
        window.VoidRun.Storage.addStats({ smashed: smashed.length });
        for (var sm = 0; sm < smashed.length; sm++) {
          var smPts = Math.round(20 * scoreMult * smashPerk);
          this.scoreFloat += smPts;
          this.score = Math.floor(this.scoreFloat);
          this.shakeTime = 0.1;
          window.VoidRun.Audio.playCrumble();
          this.spawnDeathBurst(smashed[sm].x - this.cameraX, smashed[sm].y);
          this.addPopup(this.player.screenX + 16, this.player.y - 10, t("pop_smash") + smPts, "#ff8c2b");
        }
        if (this.dashTimer > 0) this.addFury(18 * smashed.length);
        this.checkAchievements();
      }
      if (this.boss.fireballs && this.boss.fireballs.length > 0 && this.checkFireballCollision(hitbox)) {
        this.boss.fireballs = [];
        this.scoreFloat += 25 * scoreMult;
        this.score = Math.floor(this.scoreFloat);
        window.VoidRun.Storage.addStats({ smashed: 1 });
        this.spawnDeathBurst(this.player.screenX + 12, this.player.y + 6);
        this.checkAchievements();
      }
      for (var smM = this.meteors.length - 1; smM >= 0; smM--) {
        var mt2 = this.meteors[smM];
        if (mt2.warn <= 0 && this.player.screenX < mt2.x + 12 && this.player.screenX + 16 > mt2.x && this.player.y < mt2.y + 12 && this.player.y + 16 > mt2.y) {
          this.meteors.splice(smM, 1);
          this.scoreFloat += 25 * scoreMult;
          this.score = Math.floor(this.scoreFloat);
          this.spawnDeathBurst(mt2.x + 6, mt2.y + 6);
        }
      }
    } else {
      // Active Aegis Guard (Left Swipe): blocks falling meteors & boss projectiles for the full guard duration!
      if (this.guardTimer > 0) {
        for (var gm = this.meteors.length - 1; gm >= 0; gm--) {
          var gmt = this.meteors[gm];
          if (gmt.warn <= 0 && this.player.screenX - 4 < gmt.x + 12 && this.player.screenX + 20 > gmt.x && this.player.y - 6 < gmt.y + 12 && this.player.y + 16 > gmt.y) {
            this.meteors.splice(gm, 1);
            var gPts = Math.round(25 * scoreMult);
            this.scoreFloat += gPts;
            this.score = Math.floor(this.scoreFloat);
            this.shakeTime = 0.08;
            window.VoidRun.Audio.playShieldBlock();
            window.VoidRun.Storage.addStats({ guardBlocks: 1 });
            this.spawnShieldBurst(gmt.x + 6, gmt.y + 6);
            this.addPopup(this.player.screenX + 14, this.player.y - 12, t("pop_guard_block") + gPts, "#ffd166");
            this.checkAchievements();
          }
        }
        if (this.boss.fireballs && this.boss.fireballs.length > 0 && this.checkFireballCollision(hitbox)) {
          this.boss.fireballs = [];
          var bPts = Math.round(30 * scoreMult);
          this.scoreFloat += bPts;
          this.score = Math.floor(this.scoreFloat);
          this.shakeTime = 0.08;
          window.VoidRun.Audio.playShieldBlock();
          window.VoidRun.Storage.addStats({ guardBlocks: 1 });
          this.spawnShieldBurst(this.player.screenX + 10, this.player.y + 8);
          this.addPopup(this.player.screenX + 14, this.player.y - 12, t("pop_guard_block") + bPts, "#ffd166");
          this.checkAchievements();
        }
      }

      // Fatal obstacle, boss fireball, or falling meteor collision (absorbed with Guard or SHIELD BLAST!)
      var hitObstacle = this.obstacles.checkFatalCollision(hitbox, this.player, this.renderer.groundY, this.animTime);
      var hitFireball = this.checkFireballCollision(hitbox);
      var hitMeteor = false;
      var pTopM = this.player.crouching ? this.player.y + 8 : this.player.y + 3;
      for (var hm = 0; hm < this.meteors.length; hm++) {
        var mt3 = this.meteors[hm];
        if (mt3.warn <= 0 && this.player.screenX + 4 < mt3.x + 9 && this.player.screenX + 12 > mt3.x + 3 && pTopM < mt3.y + 9 && this.player.y + 14 > mt3.y + 3) {
          hitMeteor = true;
          this.meteors.splice(hm, 1);
          break;
        }
      }
      if (this.invulnTimer <= 0 && (hitObstacle || hitFireball || hitMeteor)) {
        if (this.guardTimer > 0) {
          this.guardTimer = 0;
          this.invulnTimer = 0.45;
          this.shakeTime = 0.14;
          window.VoidRun.Audio.playShieldBlock();
          window.VoidRun.Storage.addStats({ guardBlocks: 1 });
          this.spawnShieldBurst(this.player.screenX + 8, this.player.y + 8);
          this.addPopup(this.player.screenX + 14, this.player.y - 12, t("pop_guard_block") + Math.round(15 * scoreMult), "#ffd166");
          this.checkAchievements();
        } else if (this.shieldActive) {
          this.shieldActive = false;
          this.invulnTimer = 1.15;
          this.shieldWaveTimer = 0.45;
          this.shakeTime = 0.22;
          window.VoidRun.Audio.playShieldBreak();
          var blasted = this.obstacles.smashNear(this.cameraX, 175, this.renderer.groundY);
          this.boss.fireballs = [];
          this.meteors = [];
          if (blasted.length > 0) {
            this.scoreFloat += blasted.length * 15 * scoreMult;
            this.score = Math.floor(this.scoreFloat);
            for (var bl = 0; bl < blasted.length; bl++) {
              this.spawnDeathBurst(blasted[bl].x - this.cameraX, blasted[bl].y);
            }
          }
          this.spawnShieldBurst(this.player.screenX + 8, this.player.y + 8);
          this.addPopup(this.player.screenX + 14, this.player.y - 10, t("pop_shield_blast"), "#4cc9f0");
        } else if (cfg.GOD_MODE) {
          this.invulnTimer = 0.25;
        } else {
          this.triggerDeath();
          return;
        }
      }
    }

    this.updateHud();
  };

  Game.prototype.startBossWave = function (isTowerQuest) {
    var cfg = window.VoidRun.CONFIG;
    this.boss.active = true;
    var bDef = cfg.getBossForStage ? cfg.getBossForStage(this.stage) : null;
    this.boss.def = bDef;
    this.boss.type = bDef ? bDef.base : bossTypeForStage(this.stage);
    this.boss.isTower = Boolean(isTowerQuest);
    this.boss.timer = isTowerQuest ? cfg.TOWER_QUEST_DURATION : cfg.BOSS_DURATION;
    this.boss.maxTimer = this.boss.timer;
    this.boss.fireTimer = 1.0;
    this.boss.warningLane = null;
    this.boss.warningTimer = 0;
    this.boss.shotCount = 0;
    this.boss.shotsSinceGold = 0;
    this.boss.lastWasGold = false;
    this.boss.hitFlash = 0;
    this.boss.fireballs = [];
    this.boss.reflectedOrbs = [];
    this.obstacles.clearNear(this.cameraX, 180, true);

    this.flashAlpha = 0.28;
    this.shakeTime = 0.22;
    window.VoidRun.Audio.playBossWarning();
    window.VoidRun.Audio.setBossMusic(true);
    var isEnB = window.VoidRun.I18N && window.VoidRun.I18N.getLang() === "en";
    var bTitle = this.boss.def ? (isEnB ? this.boss.def.nameEn : this.boss.def.nameTr) : bossTitleForType(this.boss.type);
    this.el.stageBanner.textContent = isTowerQuest
      ? t("banner_tower_quest")
      : "BOSS: " + bTitle + "!";
    this.el.stageBanner.classList.remove("hidden");
    this.stageBannerTimer = 2.2;
  };

  Game.prototype.triggerPrincessRescue = function () {
    var cfg = window.VoidRun.CONFIG;
    var bossLootMult = 1 + (this.getUpgradeLevel("boss") - 1) * 0.02;
    var reward = Math.round((cfg.TOWER_RESCUE_REWARD + Math.max(0, this.towerTier - 1) * 100) * bossLootMult);
    var relics = cfg.TOWER_RELICS || [{ id: "princess", icon: "👸", name: "Prenses Aria" }];
    var relic = relics[(Math.max(1, this.towerTier) - 1) % relics.length];
    var curProf = window.VoidRun.Storage.getProfile();
    var relicName = relic.id === "princess" && curProf.princessName ? curProf.princessName : (iEntry("relics", relic.id) || relic.name);

    this.state = STATE.RESCUED;
    this.rescueCountdown = 3.0;
    this.rescueLastDigit = 3;
    window.VoidRun.Audio.stopMusic();
    window.VoidRun.Audio.playRescueFanfare();

    var p = window.VoidRun.Storage.recordPrincessRescue(reward, relic.id);
    var hsRes = window.VoidRun.Storage.saveHighScore(this.score);
    this.highScore = hsRes.highScore;

    this.spawnCoinSparkle(this.cameraX + this.player.screenX + 10, this.player.y);
    this.spawnShieldBurst(this.player.screenX + 10, this.player.y + 4);

    if (this.el.rescueTitle) this.el.rescueTitle.textContent = relic.icon + " " + relicName.toUpperCase() + t("rescue_suffix");
    if (this.el.rescueSub) this.el.rescueSub.textContent = relic.id === "princess" ? t("rescue_sub") : t("rescue_sub_relic");
    if (this.el.rescueReward) this.el.rescueReward.textContent = "+" + reward + " " + t("lbl_gold_unit");
    if (this.el.rescueScore) this.el.rescueScore.textContent = String(this.score);
    if (this.el.rescueTotal) this.el.rescueTotal.textContent = String(p.rescues);
    if (this.el.rescueCountdown) this.el.rescueCountdown.textContent = "3";

    this.syncMenuStats();
    this.checkAchievements();
    this.renderRescueBoons();
    this.showScreen(STATE.RESCUED);
  };

  Game.prototype.renderRescueBoons = function () {
    var self = this;
    var cfg = window.VoidRun.CONFIG;
    var grid = this.el.rescueBoonsGrid;
    if (!grid) return;
    var pool = (cfg.RUN_BOONS || []).slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    var choices = pool.slice(0, 3);
    this.currentBoonChoices = choices;
    this.boonPickedThisTower = false;
    var isEn = window.VoidRun.I18N && window.VoidRun.I18N.getLang() === "en";
    if (this.el.rescueBoonsTitle) {
      this.el.rescueBoonsTitle.textContent = t("boon_pick_title");
    }
    grid.innerHTML = "";
    for (var c = 0; c < choices.length; c++) {
      (function (boon, idx) {
        var card = document.createElement("button");
        card.type = "button";
        card.className = "boon-card";
        var ic = document.createElement("span");
        ic.className = "boon-icon";
        ic.textContent = boon.icon;
        var nm = document.createElement("span");
        nm.className = "boon-name";
        nm.textContent = isEn ? boon.nameEn : boon.nameTr;
        var ds = document.createElement("span");
        ds.className = "boon-desc";
        ds.textContent = isEn ? boon.descEn : boon.descTr;
        card.appendChild(ic);
        card.appendChild(nm);
        card.appendChild(ds);
        card.addEventListener("click", function (e) {
          e.stopPropagation();
          self.pickRunBoon(idx);
        });
        grid.appendChild(card);
      })(choices[c], c);
    }
  };

  Game.prototype.pickRunBoon = function (idx) {
    if (this.boonPickedThisTower || !this.currentBoonChoices || !this.currentBoonChoices[idx]) return;
    this.boonPickedThisTower = true;
    var boon = this.currentBoonChoices[idx];
    var ef = boon.effect || {};
    if (!this.runBoons) this.runBoons = { coinMult: 1, scoreMult: 1, dashCdMult: 1, guardCdMult: 1, picked: [] };
    if (ef.coinMult) this.runBoons.coinMult += ef.coinMult;
    if (ef.scoreMult) this.runBoons.scoreMult += ef.scoreMult;
    if (ef.dashCdMult) this.runBoons.dashCdMult *= ef.dashCdMult;
    if (ef.guardCdMult) this.runBoons.guardCdMult *= ef.guardCdMult;
    if (ef.shield) this.shieldActive = true;
    if (ef.furyAdd) this.addFury(ef.furyAdd);
    if (ef.magnetAdd) this.magnetTimer = Math.max(this.magnetTimer, ef.magnetAdd);
    if (ef.doubleAdd) this.doubleTimer = Math.max(this.doubleTimer, ef.doubleAdd);
    if (ef.invulnAdd) this.invulnTimer = Math.max(this.invulnTimer, ef.invulnAdd);
    if (ef.instantGold) {
      this.runCoins += ef.instantGold;
      window.VoidRun.Storage.addCoins(ef.instantGold);
    }
    this.runBoons.picked.push(boon.id);
    window.VoidRun.Audio.playBuy();
    var isEn = window.VoidRun.I18N && window.VoidRun.I18N.getLang() === "en";
    if (this.el.rescueBoonsTitle) {
      this.el.rescueBoonsTitle.textContent = t("boon_picked_msg") + (isEn ? boon.nameEn : boon.nameTr);
    }
    if (this.el.rescueBoonsGrid && this.el.rescueBoonsGrid.children) {
      var kids = this.el.rescueBoonsGrid.children;
      for (var i = 0; i < kids.length; i++) {
        kids[i].disabled = true;
        kids[i].classList.add(i === idx ? "picked" : "dimmed");
      }
    }
    this.syncMenuStats();
  };

  Game.prototype.updateBossWave = function (dt) {
    var fbSpeed = this.speed * 1.18 + 38;
    if (this.boss.hitFlash > 0) this.boss.hitFlash = Math.max(0, this.boss.hitFlash - dt);

    for (var i = this.boss.fireballs.length - 1; i >= 0; i--) {
      var fb = this.boss.fireballs[i];
      fb.x -= fbSpeed * (fb.speedMult || 1) * dt;
      // Void Eye's wavy shadow orbs oscillate smoothly vertically!
      if (fb.waveAmp) {
        fb.wavePhase = (fb.wavePhase || 0) + dt * 6.5;
        fb.altitude = fb.baseAlt + Math.sin(fb.wavePhase) * fb.waveAmp;
      }
      if (fb.x < -24) {
        this.boss.fireballs.splice(i, 1);
      }
    }

    // Fly reflected Golden Counter Orbs straight back into the Giant Boss!
    if (this.boss.reflectedOrbs && this.boss.reflectedOrbs.length > 0) {
      for (var ro = this.boss.reflectedOrbs.length - 1; ro >= 0; ro--) {
        var orb = this.boss.reflectedOrbs[ro];
        orb.x += 260 * dt;
        orb.y += ((this.renderer.groundY - 64) - orb.y) * Math.min(1, dt * 8);
        if (orb.x >= this.renderer.virtualWidth - 62) {
          this.boss.reflectedOrbs.splice(ro, 1);
          if (this.boss.active) {
            this.boss.timer = Math.max(0.05, this.boss.timer - 2.4);
            this.boss.hitFlash = 0.35;
            this.shakeTime = 0.22;
            window.VoidRun.Audio.playCrumble();
            this.spawnDeathBurst(this.renderer.virtualWidth - 46, this.renderer.groundY - 64);
          }
        }
      }
    }

    if (!this.boss.active) return;

    this.boss.timer -= dt;
    if (this.boss.timer <= 0) {
      var wasTower = this.boss.isTower;
      this.boss.active = false;
      this.boss.isTower = false;
      this.boss.warningLane = null;
      this.boss.warningTimer = 0;
      window.VoidRun.Audio.setBossMusic(false);
      window.VoidRun.Storage.addStats({ bossesDefeated: 1 });
      this.checkAchievements();
      this.spawnDeathBurst(this.renderer.virtualWidth - 42, this.renderer.groundY - 65);

      if (wasTower) {
        // Spawn Dark Tower Gate & Waving Princess ahead!
        this.boss.princess = {
          x: Math.round(this.cameraX + this.renderer.virtualWidth + 24),
          rescued: false,
        };
        this.el.stageBanner.textContent = t("banner_tower_open");
        this.el.stageBanner.classList.remove("hidden");
        this.stageBannerTimer = 2.0;
      } else {
        this.boss.chest = {
          x: Math.round(this.cameraX + this.renderer.virtualWidth + 18),
          collected: false,
        };
        this.el.stageBanner.textContent = bossTitleForType(this.boss.type) + t("banner_boss_fled");
        this.el.stageBanner.classList.remove("hidden");
        this.stageBannerTimer = 1.8;
      }
      return;
    }

    // Telegraph & fire UNIQUE Boss Attacks per Biome Boss (Golden Counter Orb spawns randomly!)
    if (this.boss.warningTimer > 0) {
      this.boss.warningTimer -= dt;
      if (this.boss.warningTimer <= 0) {
        var isHigh = this.boss.warningLane === "high";
        this.boss.shotCount += 1;
        var isReflect = this.boss.shotCount > 1 && !this.boss.lastWasGold && ((this.boss.shotsSinceGold || 0) >= 4 || Math.random() < 0.36);
        if (isReflect) {
          this.boss.lastWasGold = true;
          this.boss.shotsSinceGold = 0;
        } else {
          this.boss.lastWasGold = false;
          this.boss.shotsSinceGold = (this.boss.shotsSinceGold || 0) + 1;
        }
        var bType = this.boss.type || "dragon";

        if (isReflect) {
          this.boss.fireballs.push({
            x: this.renderer.virtualWidth - 54,
            altitude: isHigh ? 19 : 10,
            isHigh: isHigh,
            isReflectable: true,
            kind: "gold",
          });
        } else if (bType === "golem") {
          // LAVA GOLEM: Ground magma shockwave + falling volcanic meteor from sky!
          this.boss.fireballs.push({
            x: this.renderer.virtualWidth - 54,
            altitude: 10,
            isHigh: false,
            kind: "shockwave",
            speedMult: 0.96,
          });
          this.meteors.push({
            x: this.player.screenX + 110 + Math.floor(Math.random() * 55),
            y: -14,
            vy: 165,
            warn: 0.72,
          });
        } else if (bType === "voideye") {
          // VOID EYE: Oscillating wavy shadow orbs!
          var baseA = isHigh ? 20 : 12;
          this.boss.fireballs.push({
            x: this.renderer.virtualWidth - 54,
            altitude: baseA,
            baseAlt: baseA,
            waveAmp: 4.5,
            wavePhase: 0,
            isHigh: isHigh,
            kind: "void",
            speedMult: 1.04,
          });
        } else if (bType === "frostgiant") {
          // FROST GIANT: Twin staggered Ice Spear barrage (high + low)!
          this.boss.fireballs.push({
            x: this.renderer.virtualWidth - 54,
            altitude: isHigh ? 19 : 10,
            isHigh: isHigh,
            kind: "ice",
            speedMult: 1.12,
          });
          this.boss.fireballs.push({
            x: this.renderer.virtualWidth - 18,
            altitude: isHigh ? 10 : 19,
            isHigh: !isHigh,
            kind: "ice",
            speedMult: 1.12,
          });
        } else if (bType === "shadowking") {
          // SHADOW KING: Fast royal crescent slash wave + shadow meteor!
          this.boss.fireballs.push({
            x: this.renderer.virtualWidth - 54,
            altitude: isHigh ? 19 : 10,
            isHigh: isHigh,
            kind: "slash",
            speedMult: 1.18,
          });
          this.meteors.push({
            x: this.player.screenX + 105 + Math.floor(Math.random() * 60),
            y: -14,
            vy: 175,
            warn: 0.68,
          });
        } else {
          // CRIMSON DRAGON: Classic blazing fireballs!
          this.boss.fireballs.push({
            x: this.renderer.virtualWidth - 54,
            altitude: isHigh ? 19 : 10,
            isHigh: isHigh,
            kind: "fire",
          });
        }

        window.VoidRun.Audio.playFireball();
        this.boss.warningLane = null;
      }
    } else {
      this.boss.fireTimer -= dt;
      if (this.boss.fireTimer <= 0 && this.boss.timer > 1.2) {
        var highChance = this.boss.type === "golem" ? 0.15 : 0.52;
        this.boss.warningLane = Math.random() < highChance ? "high" : "low";
        this.boss.warningTimer = 0.48;
        this.boss.fireTimer = Math.max(0.88, 1.35 - (this.stage - 1) * 0.03);
      }
    }
  };

  Game.prototype.checkFireballCollision = function (hitbox) {
    if (!this.boss.fireballs || this.boss.fireballs.length === 0) return false;
    for (var i = 0; i < this.boss.fireballs.length; i++) {
      var fb = this.boss.fireballs[i];
      if (fb.isReflectable) continue;
      var fx = this.cameraX + fb.x + 2;
      var fy = this.renderer.groundY - fb.altitude + 2;
      var fw = 8;
      var fh = 5;
      if (hitbox.x < fx + fw && hitbox.x + hitbox.width > fx && hitbox.y < fy + fh && hitbox.y + hitbox.height > fy) {
        return true;
      }
    }
    return false;
  };

  Game.prototype.triggerStageUp = function (stageNum) {
    window.VoidRun.Audio.playStageUp();
    window.VoidRun.Audio.setMusicStage(stageNum);
    var biomeName = biomeNameForStage(stageNum);
    this.el.stageBanner.textContent = t("banner_stage") + stageNum + " • " + biomeName;
    this.el.stageBanner.classList.remove("hidden");
    this.stageBannerTimer = 1.9;
  };

  Game.prototype.triggerDeath = function () {
    if (window.VoidRun.CONFIG.GOD_MODE) return;
    if (this.state !== STATE.PLAYING) return;
    this.state = STATE.DYING;
    this.player.dead = true;
    this.shakeTime = 0.28;
    this.flashAlpha = 0.45;
    this.deathDelayTimer = 0.46;

    window.VoidRun.Audio.stopMusic();
    window.VoidRun.Audio.playDeath();
    this.spawnDeathBurst(
      this.player.screenX + this.player.width / 2,
      Math.min(this.player.y + this.player.height / 2, this.renderer.groundY + 4)
    );
  };

  Game.prototype.finishRun = function () {
    this.state = STATE.GAMEOVER;

    // Apply Skin Gold Passive, Gold Drake (+25%) / Cosmic Star (+30%) & Greed Upgrade to end-of-run bonus gold
    var drakeMult = this.profile.equippedPet === "star" ? 1.15 : (this.profile.equippedPet === "drake" ? 1.1 : 1);
    var coinMult = (this.getEquippedPerk().coinMult || 1) * drakeMult * (1 + (this.getUpgradeLevel("greed") - 1) * 0.015);
    var scoreBonusCoins = Math.floor((this.score / 25) * coinMult);
    if (scoreBonusCoins > 0) {
      window.VoidRun.Storage.addCoins(scoreBonusCoins);
    }
    var totalEarned = this.runCoins + scoreBonusCoins;

    var result = window.VoidRun.Storage.saveHighScore(this.score);
    this.highScore = result.highScore;
    window.VoidRun.Storage.addStats({ runs: 1, distance: Math.floor(this.distance), bestCombo: this.runMaxCombo });
    if (window.VoidRun.Storage.cloudSyncStats) window.VoidRun.Storage.cloudSyncStats();
    this.checkAchievements();

    this.el.newRecordBadge.classList.toggle("hidden", !(result.isNewRecord && this.score > 0));
    this.el.goScore.textContent = String(this.score);
    this.el.goStage.textContent = this.stage + " (" + biomeNameForStage(this.stage) + ")";
    this.el.goCoins.textContent = "+" + totalEarned;
    this.el.goHighScore.textContent = String(this.highScore);

    this.syncMenuStats();
    this.updateHud();

    // Show once-per-run Second Chance Revive buttons (Gold + Free AdMob Rewarded Video)
    if (this.el.btnRevive) {
      var p = window.VoidRun.Storage.getProfile();
      var canShow = !this.reviveUsed;
      this.el.btnRevive.classList.toggle("hidden", !canShow);
      this.el.btnRevive.disabled = p.coins < window.VoidRun.CONFIG.REVIVE_PRICE;
    }
    if (this.el.btnReviveAd) {
      this.el.btnReviveAd.classList.toggle("hidden", !!this.reviveUsed);
    }

    this.showScreen(STATE.GAMEOVER);
  };

  Game.prototype.spawnTrailParticles = function (dt) {
    if (!this.profile || !this.profile.equippedTrail || this.profile.equippedTrail === "none") return;
    if (this.profile.highEffects === false) return;
    this.trailSpawnTimer = (this.trailSpawnTimer || 0) - dt;
    if (this.trailSpawnTimer > 0) return;
    this.trailSpawnTimer = 0.045;
    var cfg = window.VoidRun.CONFIG;
    var trails = cfg.TRAILS || [];
    var tr = null;
    for (var i = 0; i < trails.length; i++) {
      if (trails[i].id === this.profile.equippedTrail) { tr = trails[i]; break; }
    }
    if (!tr || !tr.colors || tr.colors.length === 0) return;
    var col = tr.colors[Math.floor(Math.random() * tr.colors.length)];
    this.particles.push({
      x: this.cameraX + this.player.screenX + 2 + (Math.random() - 0.5) * 4,
      y: this.player.y + 8 + (Math.random() - 0.5) * 7,
      vx: -28 - Math.random() * 24,
      vy: (Math.random() - 0.5) * 18 - 6,
      gravity: 14,
      life: 0.28 + Math.random() * 0.18,
      size: Math.random() < 0.45 ? 2 : 1,
      color: col,
      worldSpace: true,
    });
  };

  Game.prototype.spawnDust = function (screenX, y, count) {
    var colors = ["#9aa6c4", "#7b86a6", "#5a637d"];
    for (var i = 0; i < count; i++) {
      this.particles.push({
        x: this.cameraX + screenX + (Math.random() - 0.5) * 6,
        y: y - Math.random() * 2,
        vx: -25 - Math.random() * 35,
        vy: -15 - Math.random() * 30,
        gravity: 160,
        life: 0.22 + Math.random() * 0.16,
        size: Math.random() < 0.5 ? 1 : 2,
        color: colors[i % colors.length],
        worldSpace: true,
      });
    }
  };

  Game.prototype.spawnCoinSparkle = function (worldX, y) {
    var colors = ["#ffd166", "#fff5cc", "#ff8c2b"];
    for (var i = 0; i < 8; i++) {
      var a = (Math.PI * 2 * i) / 8;
      this.particles.push({
        x: worldX,
        y: y,
        vx: Math.cos(a) * 35,
        vy: Math.sin(a) * 35 - 15,
        gravity: 90,
        life: 0.25 + Math.random() * 0.14,
        size: 2,
        color: colors[i % colors.length],
        worldSpace: true,
      });
    }
  };

  Game.prototype.spawnShieldBurst = function (screenX, y) {
    var colors = ["#4cc9f0", "#bde8ff", "#72efdd"];
    for (var i = 0; i < 16; i++) {
      var a = (Math.PI * 2 * i) / 16;
      var spd = 45 + Math.random() * 75;
      this.particles.push({
        x: screenX,
        y: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        gravity: 140,
        life: 0.3 + Math.random() * 0.2,
        size: 2,
        color: colors[i % colors.length],
        worldSpace: false,
      });
    }
  };

  Game.prototype.spawnCrumbleDebris = function (worldX, y) {
    var colors = ["#8a6d56", "#5c4738", "#3b2c22"];
    for (var i = 0; i < 6; i++) {
      this.particles.push({
        x: worldX + (Math.random() - 0.5) * 14,
        y: y + Math.random() * 4,
        vx: (Math.random() - 0.5) * 40,
        vy: -12 - Math.random() * 25,
        gravity: 280,
        life: 0.3 + Math.random() * 0.2,
        size: 2,
        color: colors[i % colors.length],
        worldSpace: true,
      });
    }
  };

  Game.prototype.spawnDeathBurst = function (screenX, y) {
    var colors = ["#e04838", "#ff8c2b", "#ffd166", "#dce5f7", "#9aa6c4"];
    for (var i = 0; i < 22; i++) {
      var angle = (Math.PI * 2 * i) / 22 + (Math.random() - 0.5) * 0.35;
      var spd = 45 + Math.random() * 115;
      this.particles.push({
        x: screenX,
        y: y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 45,
        gravity: 340,
        life: 0.38 + Math.random() * 0.28,
        size: Math.random() < 0.45 ? 3 : 2,
        color: colors[i % colors.length],
        worldSpace: false,
      });
    }
  };

  Game.prototype.updateParticles = function (dt) {
    for (var i = this.particles.length - 1; i >= 0; i--) {
      var pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }
  };

  Game.prototype.updatePopups = function (dt) {
    for (var i = this.popups.length - 1; i >= 0; i--) {
      var p = this.popups[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.popups.splice(i, 1);
        continue;
      }
      p.y += p.vy * dt;
    }
  };

  Game.prototype.updateHud = function () {
    var cfg = window.VoidRun.CONFIG;
    this.el.hudScore.textContent = String(this.score);
    this.el.hudStage.textContent = String(this.stage);
    this.el.hudCoins.textContent = String(window.VoidRun.Storage.getProfile().coins);

    // Top 3px Tower progress bar (0 -> 1000pt)
    if (this.el.hudTowerProgress) {
      var towerPct = ((this.score % cfg.TOWER_QUEST_SCORE) / cfg.TOWER_QUEST_SCORE) * 100;
      this.el.hudTowerProgress.style.width = towerPct.toFixed(1) + "%";
    }

    // VOID FURY meter
    if (this.el.hudFuryFill) {
      this.el.hudFuryFill.style.width = Math.min(100, Math.max(0, this.fury)).toFixed(1) + "%";
      this.el.hudFuryFill.classList.toggle("active", this.furyTimer > 0);
    }

    // VOID DASH Cooldown Progress Bar + live seconds countdown
    if (this.el.hudDashFill) {
      var maxCd = this.getDashMaxCooldown();
      var dashPct = this.dashCooldown > 0
        ? Math.max(0, Math.min(100, (1 - this.dashCooldown / maxCd) * 100))
        : 100;
      var dashReady = this.dashCooldown <= 0;
      this.el.hudDashFill.style.width = dashPct.toFixed(1) + "%";
      this.el.hudDashFill.classList.toggle("ready", dashReady);
      if (this.el.hudDashTime) {
        this.el.hudDashTime.textContent = dashReady ? t("dash_ready") : this.dashCooldown.toFixed(1) + "s";
        this.el.hudDashTime.classList.toggle("ready", dashReady);
      }
    }

    // AEGIS GUARD (Left Swipe Shield) Cooldown Progress Bar
    if (this.el.hudGuardFill) {
      var guardMax = this.getGuardMaxCooldown();
      var guardActive = this.guardTimer > 0;
      var guardReady = !guardActive && this.guardCooldown <= 0;
      var guardPct = guardActive
        ? Math.max(0, Math.min(100, (this.guardTimer / this.getGuardDuration()) * 100))
        : (this.guardCooldown > 0 ? Math.max(0, Math.min(100, (1 - this.guardCooldown / guardMax) * 100)) : 100);
      this.el.hudGuardFill.style.width = guardPct.toFixed(1) + "%";
      this.el.hudGuardFill.classList.toggle("ready", guardReady);
      this.el.hudGuardFill.classList.toggle("active", guardActive);
      if (this.el.hudGuardTime) {
        this.el.hudGuardTime.textContent = guardActive ? t("guard_active") : (guardReady ? t("dash_ready") : this.guardCooldown.toFixed(1) + "s");
        this.el.hudGuardTime.classList.toggle("ready", guardReady || guardActive);
      }
    }

    if (this.el.pillFury) {
      if (this.furyTimer > 0) {
        this.el.pillFury.textContent = "VOID FURY " + Math.ceil(this.furyTimer) + "s";
        this.el.pillFury.classList.remove("hidden");
      } else {
        this.el.pillFury.classList.add("hidden");
      }
    }

    if (this.el.pillDark) {
      if (this.darkTimer > 0) {
        this.el.pillDark.textContent = t("pill_dark") + Math.ceil(this.darkTimer) + "s";
        this.el.pillDark.classList.remove("hidden");
      } else {
        this.el.pillDark.classList.add("hidden");
      }
    }

    this.el.pillShield.textContent = t("pill_shield");
    this.el.pillShield.classList.toggle("hidden", !this.shieldActive);

    if (this.magnetTimer > 0) {
      this.el.pillMagnet.textContent = t("pill_magnet") + Math.ceil(this.magnetTimer) + "s";
      this.el.pillMagnet.classList.remove("hidden");
    } else {
      this.el.pillMagnet.classList.add("hidden");
    }

    if (this.doubleTimer > 0) {
      this.el.pillDouble.textContent = t("pill_double") + Math.ceil(this.doubleTimer) + "s";
      this.el.pillDouble.classList.remove("hidden");
    } else {
      this.el.pillDouble.classList.add("hidden");
    }

    if (this.slowTimer > 0) {
      this.el.pillSlow.textContent = t("pill_slow") + Math.ceil(this.slowTimer) + "s";
      this.el.pillSlow.classList.remove("hidden");
    } else {
      this.el.pillSlow.classList.add("hidden");
    }

    // Sleek Boss HP Bar (visible during active Giant Biome Boss Waves)
    if (this.el.bossHud) {
      var showBoss = this.boss && this.boss.active;
      this.el.bossHud.classList.toggle("hidden", !showBoss);
      if (showBoss) {
        var bMax = this.boss.maxTimer || window.VoidRun.CONFIG.BOSS_DURATION || 8.5;
        var bPct = Math.max(0, Math.min(100, (this.boss.timer / bMax) * 100));
        var isEnHud = window.VoidRun.I18N && window.VoidRun.I18N.getLang() === "en";
        var hudBName = this.boss.def ? (isEnHud ? this.boss.def.nameEn : this.boss.def.nameTr) : bossTitleForType(this.boss.type);
        if (this.el.bossHudName) this.el.bossHudName.textContent = hudBName;
        if (this.el.bossHudHpTxt) this.el.bossHudHpTxt.textContent = Math.ceil(bPct) + "%";
        if (this.el.bossHpFill) this.el.bossHpFill.style.width = bPct.toFixed(1) + "%";
      }
    }

    if (this.el.pillBonus) {
      if (this.bonusTimer > 0) {
        this.el.pillBonus.textContent = t("pill_bonus") + Math.ceil(this.bonusTimer) + "s";
        this.el.pillBonus.classList.remove("hidden");
      } else {
        this.el.pillBonus.classList.add("hidden");
      }
    }

    if (this.el.pillOnFire) {
      this.el.pillOnFire.textContent = t("pill_onfire");
      this.el.pillOnFire.classList.toggle("hidden", this.combo < 5);
    }

    if (this.combo >= 2) {
      this.el.pillCombo.textContent = t("pill_combo") + Math.min(4, this.combo);
      this.el.pillCombo.classList.remove("hidden");
    } else {
      this.el.pillCombo.classList.add("hidden");
    }
  };

  Game.prototype.syncMenuStats = function () {
    var cfg = window.VoidRun.CONFIG;
    this.profile = window.VoidRun.Storage.getProfile();
    this.el.menuHighScore.textContent = String(this.highScore);
    this.el.menuCoins.textContent = String(this.profile.coins);
    if (this.el.menuRankBadge && cfg.RANKS) {
      var rank = cfg.RANKS[0];
      for (var rk = 0; rk < cfg.RANKS.length; rk++) {
        if (this.highScore >= cfg.RANKS[rk].minScore) rank = cfg.RANKS[rk];
      }
      var rName = iEntry("ranks", rank.id) || rank.id.toUpperCase();
      this.el.menuRankBadge.textContent = rank.icon + " " + rName;
    }
    if (this.el.menuTowerBadge) {
      var colCount = (this.profile.collection && this.profile.collection.length) || 0;
      var colTotal = (cfg.TOWER_RELICS && cfg.TOWER_RELICS.length) || 6;
      this.el.menuTowerBadge.textContent =
        this.profile.rescues > 0
          ? t("tower_rescued_count") + this.profile.rescues + " (" + colCount + "/" + colTotal + ")"
          : t("tower_teaser");
    }
    if (this.el.btnDailyMenu) {
      var dSt = window.VoidRun.Storage.getDailyStatus();
      this.el.btnDailyMenu.classList.toggle("has-reward", dSt.canClaim);
    }
    if (this.el.btnWheelMenu) {
      this.el.btnWheelMenu.classList.toggle("has-reward", window.VoidRun.Storage.canSpinWheel());
    }
    if (this.el.btnChallengeMenu && window.VoidRun.Storage.getTodayChallenge) {
      this.el.btnChallengeMenu.classList.toggle("has-reward", !window.VoidRun.Storage.getTodayChallenge().completed);
    }
    this.renderMissions();
  };

  Game.prototype.showScreen = function (screenState) {
    if (this.el.onboardingScreen) {
      this.el.onboardingScreen.classList.toggle("hidden", screenState !== STATE.ONBOARDING);
    }
    this.el.menuScreen.classList.toggle("hidden", screenState !== STATE.MENU);
    if (this.el.guideScreen) {
      this.el.guideScreen.classList.toggle("hidden", screenState !== STATE.GUIDE);
    }
    this.el.marketScreen.classList.toggle("hidden", screenState !== STATE.MARKET);
    if (this.el.chestsScreen) {
      this.el.chestsScreen.classList.toggle("hidden", screenState !== STATE.CHESTS);
    }
    if (this.el.dailyScreen) {
      this.el.dailyScreen.classList.toggle("hidden", screenState !== STATE.DAILY);
    }
    if (this.el.wheelScreen) {
      this.el.wheelScreen.classList.toggle("hidden", screenState !== STATE.WHEEL);
    }
    if (this.el.challengeScreen) {
      this.el.challengeScreen.classList.toggle("hidden", screenState !== STATE.CHALLENGE);
    }
    if (this.el.friendsScreen) {
      this.el.friendsScreen.classList.toggle("hidden", screenState !== STATE.FRIENDS);
    }
    this.el.settingsScreen.classList.toggle("hidden", screenState !== STATE.SETTINGS);
    if (this.el.badgesScreen) {
      this.el.badgesScreen.classList.toggle("hidden", screenState !== STATE.BADGES);
    }
    this.el.pauseScreen.classList.toggle("hidden", screenState !== STATE.PAUSED);
    if (this.el.minigameScreen) {
      this.el.minigameScreen.classList.toggle("hidden", screenState !== STATE.MINIGAME);
    }
    if (this.el.rescueScreen) {
      this.el.rescueScreen.classList.toggle("hidden", screenState !== STATE.RESCUED);
    }
    this.el.hud.classList.toggle(
      "hidden",
      screenState !== STATE.PLAYING &&
      screenState !== STATE.DYING &&
      screenState !== STATE.PAUSED &&
      screenState !== STATE.TOWER_APPROACH &&
      screenState !== STATE.MINIGAME &&
      screenState !== STATE.RESCUED
    );
    this.el.gameoverScreen.classList.toggle("hidden", screenState !== STATE.GAMEOVER);
  };

  Game.prototype.render = function () {
    this.renderer.render({
      cameraX: this.cameraX,
      animTime: this.animTime,
      stage: this.stage,
      player: this.player,
      surfaceY: this.currentSurfaceY,
      skinId: this.profile.equippedSkin,
      petId: this.profile.equippedPet,
      shieldActive: this.shieldActive,
      invulnTimer: this.invulnTimer,
      slowActive: this.slowTimer > 0,
      furyActive: this.furyTimer > 0,
      dashActive: this.dashTimer > 0,
      guardActive: this.guardTimer > 0,
      highEffects: this.profile.highEffects !== false,
      darkActive: this.darkTimer > 0,
      onFire: this.combo >= 5,
      bonusActive: this.bonusTimer > 0,
      shieldWaveTimer: this.shieldWaveTimer,
      meteors: this.meteors,
      obstacles: this.obstacles.items,
      coins: this.obstacles.coins,
      powerups: this.obstacles.powerups,
      boss: this.boss,
      particles: this.particles,
      popups: this.popups,
      shakeTime: this.shakeTime,
      flashAlpha: this.flashAlpha,
    });
  };

  return Game;
})();
