// VOIDRUN - Entry Point & Swipe/Keyboard/Pause/Mute Input Wiring

(function () {
  function init() {
    var elements = {
      canvas: document.getElementById("game-canvas"),
      hud: document.getElementById("hud"),
      hudScore: document.getElementById("hud-score"),
      hudStage: document.getElementById("hud-stage"),
      hudCoins: document.getElementById("hud-coins"),
      hudTowerProgress: document.getElementById("hud-tower-progress"),
      hudFuryFill: document.getElementById("hud-fury-fill"),
      hudDashFill: document.getElementById("hud-dash-fill"),
      hudDashTime: document.getElementById("hud-dash-time"),
      hudGuardFill: document.getElementById("hud-guard-fill"),
      hudGuardTime: document.getElementById("hud-guard-time"),
      bossHud: document.getElementById("boss-hud"),
      bossHudName: document.getElementById("boss-hud-name"),
      bossHudHpTxt: document.getElementById("boss-hud-hp-txt"),
      bossHpFill: document.getElementById("boss-hp-fill"),
      pillFury: document.getElementById("pill-fury"),
      pillDark: document.getElementById("pill-dark"),
      pillShield: document.getElementById("pill-shield"),
      pillMagnet: document.getElementById("pill-magnet"),
      pillDouble: document.getElementById("pill-double"),
      pillSlow: document.getElementById("pill-slow"),
      pillBonus: document.getElementById("pill-bonus"),
      pillOnFire: document.getElementById("pill-onfire"),
      pillCombo: document.getElementById("pill-combo"),
      missionToast: document.getElementById("mission-toast"),
      stageBanner: document.getElementById("stage-banner"),
      tutorialOverlay: document.getElementById("tutorial-overlay"),
      tapHint: document.getElementById("tap-hint"),
      freezeTutorial: document.getElementById("freeze-tutorial"),
      freezeTutStep: document.getElementById("freeze-tut-step"),
      freezeTutIcon: document.getElementById("freeze-tut-icon"),
      freezeTutTitle: document.getElementById("freeze-tut-title"),
      freezeTutDesc: document.getElementById("freeze-tut-desc"),
      btnFreezeTutNext: document.getElementById("btn-freeze-tut-next"),
      btnPause: document.getElementById("btn-pause"),
      btnMuteHud: document.getElementById("btn-mute-hud"),
      btnMuteMenu: document.getElementById("btn-mute-menu"),
      btnDailyMenu: document.getElementById("btn-daily-menu"),
      btnWheelMenu: document.getElementById("btn-wheel-menu"),
      wheelScreen: document.getElementById("wheel-screen"),
      wheelDisc: document.getElementById("wheel-disc"),
      wheelResult: document.getElementById("wheel-result"),
      btnWheelSpin: document.getElementById("btn-wheel-spin"),
      btnWheelAd: document.getElementById("btn-wheel-ad"),
      btnWheelBack: document.getElementById("btn-wheel-back"),
      btnChallengeMenu: document.getElementById("btn-challenge-menu"),
      challengeScreen: document.getElementById("challenge-screen"),
      challengeIcon: document.getElementById("challenge-icon"),
      challengeName: document.getElementById("challenge-name"),
      challengeDesc: document.getElementById("challenge-desc"),
      challengeReward: document.getElementById("challenge-reward"),
      challengeStatus: document.getElementById("challenge-status"),
      btnChallengeStart: document.getElementById("btn-challenge-start"),
      btnChallengeBack: document.getElementById("btn-challenge-back"),
      btnFriendsMenu: document.getElementById("btn-friends-menu"),
      friendsScreen: document.getElementById("friends-screen"),
      onboardingScreen: document.getElementById("onboarding-screen"),
      authTitle: document.getElementById("auth-title"),
      authWarn: document.getElementById("auth-warn"),
      tabAuthRegister: document.getElementById("tab-auth-register"),
      tabAuthLogin: document.getElementById("tab-auth-login"),
      passwordInput: document.getElementById("password-input"),
      btnOnboardBack: document.getElementById("btn-onboard-back"),
      inviteLinkPreview: document.getElementById("invite-link-preview"),
      btnShareInvite: document.getElementById("btn-share-invite"),
      inviteMsg: document.getElementById("invite-msg"),
      tabSocialFriends: document.getElementById("tab-social-friends"),
      tabSocialGlobal: document.getElementById("tab-social-global"),
      socialFriendsWrap: document.getElementById("social-friends-wrap"),
      socialGlobalWrap: document.getElementById("social-global-wrap"),
      globalBoardList: document.getElementById("global-board-list"),
      rescueBoonsTitle: document.getElementById("rescue-boons-title"),
      rescueBoonsGrid: document.getElementById("rescue-boons-grid"),
      usernameLockedDisplay: document.getElementById("username-locked-display"),
      usernameInputRow: document.getElementById("username-input-row"),
      usernameInput: document.getElementById("username-input"),
      btnClaimUsername: document.getElementById("btn-claim-username"),
      usernameMsg: document.getElementById("username-msg"),
      friendInput: document.getElementById("friend-input"),
      btnAddFriend: document.getElementById("btn-add-friend"),
      friendMsg: document.getElementById("friend-msg"),
      friendsList: document.getElementById("friends-list"),
      btnFriendsBack: document.getElementById("btn-friends-back"),
      tabBadgesMain: document.getElementById("tab-badges-main"),
      tabBadgesAtlas: document.getElementById("tab-badges-atlas"),
      tabBadgesStats: document.getElementById("tab-badges-stats"),
      badgesMainWrap: document.getElementById("badges-main-wrap"),
      badgesAtlasWrap: document.getElementById("badges-atlas-wrap"),
      badgesStatsWrap: document.getElementById("badges-stats-wrap"),
      statsCardGrid: document.getElementById("stats-card-grid"),
      atlasCount: document.getElementById("atlas-count"),
      atlasList: document.getElementById("atlas-list"),
      setEffects: document.getElementById("set-effects"),
      btnGuideMenu: document.getElementById("btn-guide-menu"),
      guideScreen: document.getElementById("guide-screen"),
      btnGuideStart: document.getElementById("btn-guide-start"),
      btnLangMenu: document.getElementById("btn-lang-menu"),
      dailyScreen: document.getElementById("daily-screen"),
      dailyGrid: document.getElementById("daily-grid"),
      btnDailyClaim: document.getElementById("btn-daily-claim"),
      btnDailyBack: document.getElementById("btn-daily-back"),
      pauseScreen: document.getElementById("pause-screen"),
      btnResume: document.getElementById("btn-resume"),
      btnPauseRestart: document.getElementById("btn-pause-restart"),
      btnPauseMenu: document.getElementById("btn-pause-menu"),
      menuScreen: document.getElementById("menu-screen"),
      menuHighScore: document.getElementById("menu-highscore"),
      menuCoins: document.getElementById("menu-coins"),
      menuRankBadge: document.getElementById("menu-rank-badge"),
      menuTowerBadge: document.getElementById("menu-tower-badge"),
      menuMissionsList: document.getElementById("menu-missions-list"),
      rescueScreen: document.getElementById("rescue-screen"),
      rescueTitle: document.getElementById("rescue-title"),
      rescueSub: document.getElementById("rescue-sub"),
      rescueReward: document.getElementById("rescue-reward"),
      rescueScore: document.getElementById("rescue-score"),
      rescueTotal: document.getElementById("rescue-total"),
      rescueCountdown: document.getElementById("rescue-countdown"),
      minigameScreen: document.getElementById("minigame-screen"),
      mgBadge: document.getElementById("mg-badge"),
      mgTitle: document.getElementById("mg-title"),
      mgStatus: document.getElementById("mg-status"),
      mgLocks: document.getElementById("mg-locks"),
      mgLives: document.getElementById("mg-lives"),
      mgLocksWrap: document.getElementById("mg-locks-wrap"),
      mgZone: document.getElementById("mg-zone"),
      mgCursor: document.getElementById("mg-cursor"),
      btnMgStrike: document.getElementById("btn-mg-strike"),
      mgDuelWrap: document.getElementById("mg-duel-wrap"),
      mgDuelPrompt: document.getElementById("mg-duel-prompt"),
      mgDuelBar: document.getElementById("mg-duel-bar"),
      btnMgDuelUp: document.getElementById("btn-mg-duel-up"),
      btnMgDuelDown: document.getElementById("btn-mg-duel-down"),
      mgRunesWrap: document.getElementById("mg-runes-wrap"),
      mgRuneBar: document.getElementById("mg-rune-bar"),
      mgRuneBtns: [
        document.getElementById("btn-mg-rune-0"),
        document.getElementById("btn-mg-rune-1"),
        document.getElementById("btn-mg-rune-2"),
        document.getElementById("btn-mg-rune-3"),
      ],
      mgMashWrap: document.getElementById("mg-mash-wrap"),
      mgMashTimer: document.getElementById("mg-mash-timer"),
      mgMashFill: document.getElementById("mg-mash-fill"),
      btnMgMash: document.getElementById("btn-mg-mash"),
      mgMemoryWrap: document.getElementById("mg-memory-wrap"),
      mgMemoryPhase: document.getElementById("mg-memory-phase"),
      mgMemBtns: [
        document.getElementById("btn-mg-mem-0"),
        document.getElementById("btn-mg-mem-1"),
        document.getElementById("btn-mg-mem-2"),
        document.getElementById("btn-mg-mem-3"),
      ],
      mgMimicWrap: document.getElementById("mg-mimic-wrap"),
      mgMimicPrompt: document.getElementById("mg-mimic-prompt"),
      mgMimicBtns: [
        document.getElementById("btn-mg-mimic-0"),
        document.getElementById("btn-mg-mimic-1"),
        document.getElementById("btn-mg-mimic-2"),
      ],
      mgCustomWrap: document.getElementById("mg-custom-wrap"),
      badgesScreen: document.getElementById("badges-screen"),
      badgesStats: document.getElementById("badges-stats"),
      badgesCollection: document.getElementById("badges-collection"),
      princessRenameBox: document.getElementById("princess-rename-box"),
      princessNameInput: document.getElementById("princess-name-input"),
      btnSavePrincessName: document.getElementById("btn-save-princess-name"),
      badgesList: document.getElementById("badges-list"),
      btnBadges: document.getElementById("btn-badges"),
      btnBadgesBack: document.getElementById("btn-badges-back"),
      marketScreen: document.getElementById("market-screen"),
      marketCoins: document.getElementById("market-coins"),
      tabSkins: document.getElementById("tab-skins"),
      tabUpgrades: document.getElementById("tab-upgrades"),
      tabItems: document.getElementById("tab-items"),
      tabPets: document.getElementById("tab-pets"),
      tabTrails: document.getElementById("tab-trails"),
      chestsScreen: document.getElementById("chests-screen"),
      chestsCoins: document.getElementById("chests-coins"),
      btnChestsBack: document.getElementById("btn-chests-back"),
      chestOpenScreen: document.getElementById("chest-open-screen"),
      chestOpenTier: document.getElementById("chest-open-tier"),
      chestAnimIcon: document.getElementById("chest-anim-icon"),
      chestRewardTitle: document.getElementById("chest-reward-title"),
      chestRewardDesc: document.getElementById("chest-reward-desc"),
      btnChestClose: document.getElementById("btn-chest-close"),
      marketSkinsList: document.getElementById("market-skins-list"),
      marketUpgradesList: document.getElementById("market-upgrades-list"),
      marketItemsList: document.getElementById("market-items-list"),
      marketPetsList: document.getElementById("market-pets-list"),
      marketTrailsList: document.getElementById("market-trails-list"),
      marketChestsList: document.getElementById("market-chests-list"),
      btnMarketBack: document.getElementById("btn-market-back"),
      gameoverScreen: document.getElementById("gameover-screen"),
      newRecordBadge: document.getElementById("new-record-badge"),
      goScore: document.getElementById("go-score"),
      goStage: document.getElementById("go-stage"),
      goCoins: document.getElementById("go-coins"),
      goHighScore: document.getElementById("go-highscore"),
      btnPlay: document.getElementById("btn-play"),
      btnMarket: document.getElementById("btn-market"),
      btnChests: document.getElementById("btn-chests"),
      btnSettings: document.getElementById("btn-settings"),
      settingsScreen: document.getElementById("settings-screen"),
      setLang: document.getElementById("set-lang"),
      setMusic: document.getElementById("set-music"),
      setMusicTheme: document.getElementById("set-music-theme"),
      setSfx: document.getElementById("set-sfx"),
      setVibrate: document.getElementById("set-vibrate"),
      setSensitivity: document.getElementById("set-sensitivity"),
      setLogout: document.getElementById("set-logout"),
      setDeleteAccount: document.getElementById("set-delete-account"),
      promoInput: document.getElementById("promo-input"),
      btnRedeemPromo: document.getElementById("btn-redeem-promo"),
      promoMsg: document.getElementById("promo-msg"),
      setReset: document.getElementById("set-reset"),
      btnSettingsBack: document.getElementById("btn-settings-back"),
      btnRevive: document.getElementById("btn-revive"),
      btnReviveAd: document.getElementById("btn-revive-ad"),
      btnRestart: document.getElementById("btn-restart"),
      btnMenu: document.getElementById("btn-menu"),
    };

    var game = new window.VoidRun.Game(elements);
    window.VoidRun.instance = game;

    // Menu, Market, Settings & Revive buttons
    elements.btnPlay.addEventListener("click", function (e) { e.stopPropagation(); game.handlePlayClick(); });
    if (elements.btnGuideMenu) elements.btnGuideMenu.addEventListener("click", function (e) { e.stopPropagation(); game.openGuide(); });
    if (elements.btnGuideStart) elements.btnGuideStart.addEventListener("click", function (e) { e.stopPropagation(); game.startFromGuide(); });
    if (elements.btnFreezeTutNext) elements.btnFreezeTutNext.addEventListener("click", function (e) { e.stopPropagation(); game.advanceFreezeTutorial(true); });
    elements.btnMarket.addEventListener("click", function (e) { e.stopPropagation(); game.marketTab = "skins"; game.openMarket(); });
    if (elements.btnChests) {
      elements.btnChests.addEventListener("click", function (e) { e.stopPropagation(); game.openChests(); });
    }
    if (elements.btnChestsBack) {
      elements.btnChestsBack.addEventListener("click", function (e) { e.stopPropagation(); game.goToMenu(); });
    }
    elements.btnBadges.addEventListener("click", function (e) { e.stopPropagation(); game.openBadges(); });
    elements.btnSettings.addEventListener("click", function (e) { e.stopPropagation(); game.openSettings(); });
    elements.btnMarketBack.addEventListener("click", function (e) { e.stopPropagation(); game.goToMenu(); });
    elements.btnBadgesBack.addEventListener("click", function (e) { e.stopPropagation(); game.goToMenu(); });
    elements.btnSettingsBack.addEventListener("click", function (e) { e.stopPropagation(); game.goToMenu(); });
    elements.tabSkins.addEventListener("click", function (e) { e.stopPropagation(); game.setMarketTab("skins"); });
    elements.tabUpgrades.addEventListener("click", function (e) { e.stopPropagation(); game.setMarketTab("upgrades"); });
    elements.tabItems.addEventListener("click", function (e) { e.stopPropagation(); game.setMarketTab("items"); });
    elements.tabPets.addEventListener("click", function (e) { e.stopPropagation(); game.setMarketTab("pets"); });
    if (elements.tabTrails) elements.tabTrails.addEventListener("click", function (e) { e.stopPropagation(); game.setMarketTab("trails"); });
    if (elements.btnChestClose) {
      elements.btnChestClose.addEventListener("click", function (e) { e.stopPropagation(); game.closeChestModal(); });
    }
    if (elements.btnSavePrincessName) {
      elements.btnSavePrincessName.addEventListener("click", function (e) { e.stopPropagation(); game.savePrincessName(); });
    }
    elements.setLang.addEventListener("click", function (e) { e.stopPropagation(); game.toggleLanguage(); });
    elements.btnLangMenu.addEventListener("click", function (e) { e.stopPropagation(); game.toggleLanguage(); });
    if (elements.btnDailyMenu) elements.btnDailyMenu.addEventListener("click", function (e) { e.stopPropagation(); game.openDaily(); });
    if (elements.btnDailyClaim) elements.btnDailyClaim.addEventListener("click", function (e) { e.stopPropagation(); game.claimDaily(); });
    if (elements.btnDailyBack) elements.btnDailyBack.addEventListener("click", function (e) { e.stopPropagation(); game.goToMenu(); });
    if (elements.btnWheelMenu) elements.btnWheelMenu.addEventListener("click", function (e) { e.stopPropagation(); game.openWheel(); });
    if (elements.btnWheelSpin) elements.btnWheelSpin.addEventListener("click", function (e) { e.stopPropagation(); game.spinWheel(false); });
    if (elements.btnWheelAd) elements.btnWheelAd.addEventListener("click", function (e) { e.stopPropagation(); game.handleAdSpinWheel(); });
    if (elements.btnWheelBack) elements.btnWheelBack.addEventListener("click", function (e) { e.stopPropagation(); game.goToMenu(); });
    if (elements.btnChallengeMenu) elements.btnChallengeMenu.addEventListener("click", function (e) { e.stopPropagation(); game.openChallenge(); });
    if (elements.btnChallengeStart) elements.btnChallengeStart.addEventListener("click", function (e) { e.stopPropagation(); game.startDailyChallenge(); });
    if (elements.btnChallengeBack) elements.btnChallengeBack.addEventListener("click", function (e) { e.stopPropagation(); game.goToMenu(); });
    if (elements.btnFriendsMenu) elements.btnFriendsMenu.addEventListener("click", function (e) { e.stopPropagation(); game.openFriends(); });
    if (elements.tabSocialFriends) elements.tabSocialFriends.addEventListener("click", function (e) { e.stopPropagation(); game.setSocialTab("friends"); });
    if (elements.tabSocialGlobal) elements.tabSocialGlobal.addEventListener("click", function (e) { e.stopPropagation(); game.setSocialTab("global"); });
    if (elements.btnClaimUsername) elements.btnClaimUsername.addEventListener("click", function (e) { e.stopPropagation(); game.handleClaimUsername(); });
    if (elements.tabAuthRegister) elements.tabAuthRegister.addEventListener("click", function (e) { e.stopPropagation(); game.setAuthMode("register"); });
    if (elements.tabAuthLogin) elements.tabAuthLogin.addEventListener("click", function (e) { e.stopPropagation(); game.setAuthMode("login"); });
    if (elements.btnOnboardBack) elements.btnOnboardBack.addEventListener("click", function (e) { e.stopPropagation(); game.goToMenu(); });
    if (elements.btnAddFriend) elements.btnAddFriend.addEventListener("click", function (e) { e.stopPropagation(); game.handleAddFriend(); });
    if (elements.btnShareInvite) elements.btnShareInvite.addEventListener("click", function (e) { e.stopPropagation(); game.handleShareInvite(); });
    if (elements.btnFriendsBack) elements.btnFriendsBack.addEventListener("click", function (e) { e.stopPropagation(); game.goToMenu(); });
    if (elements.tabBadgesMain) elements.tabBadgesMain.addEventListener("click", function (e) { e.stopPropagation(); game.setBadgesTab("main"); });
    if (elements.tabBadgesAtlas) elements.tabBadgesAtlas.addEventListener("click", function (e) { e.stopPropagation(); game.setBadgesTab("atlas"); });
    if (elements.tabBadgesStats) elements.tabBadgesStats.addEventListener("click", function (e) { e.stopPropagation(); game.setBadgesTab("stats"); });
    if (elements.setEffects) elements.setEffects.addEventListener("click", function (e) { e.stopPropagation(); game.toggleSetting("highEffects"); });
    elements.setMusic.addEventListener("click", function (e) { e.stopPropagation(); game.toggleSetting("musicEnabled"); });
    if (elements.setMusicTheme) elements.setMusicTheme.addEventListener("click", function (e) { e.stopPropagation(); game.toggleSetting("musicTheme"); });
    elements.setSfx.addEventListener("click", function (e) { e.stopPropagation(); game.toggleSetting("sfxEnabled"); });
    elements.setVibrate.addEventListener("click", function (e) { e.stopPropagation(); game.toggleSetting("vibrationEnabled"); });
    elements.setSensitivity.addEventListener("click", function (e) { e.stopPropagation(); game.toggleSetting("swipeSensitivity"); });
    if (elements.setLogout) elements.setLogout.addEventListener("click", function (e) { e.stopPropagation(); game.handleLogout(); });
    if (elements.setDeleteAccount) elements.setDeleteAccount.addEventListener("click", function (e) { e.stopPropagation(); game.handleDeleteAccount(); });
    if (elements.btnRedeemPromo) elements.btnRedeemPromo.addEventListener("click", function (e) { e.stopPropagation(); game.handleRedeemPromo(); });
    elements.setReset.addEventListener("click", function (e) { e.stopPropagation(); game.handleResetData(); });
    elements.btnRevive.addEventListener("click", function (e) { e.stopPropagation(); game.reviveGame(false); });
    if (elements.btnReviveAd) elements.btnReviveAd.addEventListener("click", function (e) { e.stopPropagation(); game.handleAdRevive(); });
    elements.btnMgStrike.addEventListener("pointerdown", function (e) { if (e.cancelable) e.preventDefault(); e.stopPropagation(); game.triggerMinigameStrike(); }, { passive: false });
    elements.btnMgDuelUp.addEventListener("pointerdown", function (e) { if (e.cancelable) e.preventDefault(); e.stopPropagation(); game.triggerDuelChoice("up"); }, { passive: false });
    elements.btnMgDuelDown.addEventListener("pointerdown", function (e) { if (e.cancelable) e.preventDefault(); e.stopPropagation(); game.triggerDuelChoice("down"); }, { passive: false });
    for (var rb = 0; rb < elements.mgRuneBtns.length; rb++) {
      (function (idx) {
        if (elements.mgRuneBtns[idx]) {
          elements.mgRuneBtns[idx].addEventListener("pointerdown", function (e) {
            if (e.cancelable) e.preventDefault();
            e.stopPropagation();
            game.triggerRuneChoice(idx);
          }, { passive: false });
        }
      })(rb);
    }
    if (elements.btnMgMash) {
      elements.btnMgMash.addEventListener("pointerdown", function (e) {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
        game.triggerMashTap();
      }, { passive: false });
    }
    for (var mb = 0; mb < elements.mgMemBtns.length; mb++) {
      (function (idx) {
        if (elements.mgMemBtns[idx]) {
          elements.mgMemBtns[idx].addEventListener("pointerdown", function (e) {
            if (e.cancelable) e.preventDefault();
            e.stopPropagation();
            game.triggerMemoryChoice(idx);
          }, { passive: false });
        }
      })(mb);
    }
    for (var mm = 0; mm < elements.mgMimicBtns.length; mm++) {
      (function (idx) {
        if (elements.mgMimicBtns[idx]) {
          elements.mgMimicBtns[idx].addEventListener("pointerdown", function (e) {
            if (e.cancelable) e.preventDefault();
            e.stopPropagation();
            game.triggerMimicChoice(idx);
          }, { passive: false });
        }
      })(mm);
    }
    elements.btnRestart.addEventListener("click", function (e) { e.stopPropagation(); game.startGame(); });
    elements.btnMenu.addEventListener("click", function (e) { e.stopPropagation(); game.goToMenu(); });

    // Pause & Mute buttons
    elements.btnPause.addEventListener("click", function (e) { e.stopPropagation(); game.pauseGame(); });
    elements.btnResume.addEventListener("click", function (e) { e.stopPropagation(); game.resumeGame(); });
    elements.btnPauseRestart.addEventListener("click", function (e) { e.stopPropagation(); game.startGame(); });
    elements.btnPauseMenu.addEventListener("click", function (e) { e.stopPropagation(); game.goToMenu(); });
    elements.btnMuteHud.addEventListener("click", function (e) { e.stopPropagation(); game.toggleMute(); });
    elements.btnMuteMenu.addEventListener("click", function (e) { e.stopPropagation(); game.toggleMute(); });

    // Auto-pause when mobile browser tab is backgrounded
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && game.state === "playing") {
        game.pauseGame();
      }
    });

    // Swipe Controls: UP = Jump | DOWN = Duck/Slide | RIGHT = Void Dash
    var swipeStartX = null;
    var swipeStartY = null;
    var swipeTriggered = null;

    elements.canvas.addEventListener(
      "pointerdown",
      function (e) {
        if (e.cancelable) e.preventDefault();
        swipeStartX = e.clientX;
        swipeStartY = e.clientY;
        swipeTriggered = null;
        if (elements.canvas.setPointerCapture) {
          try { elements.canvas.setPointerCapture(e.pointerId); } catch (err) { }
        }
      },
      { passive: false }
    );

    elements.canvas.addEventListener(
      "pointermove",
      function (e) {
        if (swipeStartY === null) return;
        var threshold = game.getSwipeThreshold();
        var dx = e.clientX - swipeStartX;
        var dy = e.clientY - swipeStartY;
        if (dx >= threshold + 4 && Math.abs(dx) > Math.abs(dy) * 1.2 && swipeTriggered !== "right") {
          swipeTriggered = "right";
          game.handleDashInput();
        } else if (dx <= -(threshold + 4) && Math.abs(dx) > Math.abs(dy) * 1.2 && swipeTriggered !== "left") {
          swipeTriggered = "left";
          game.handleGuardInput();
        } else if (dy <= -threshold && swipeTriggered !== "up") {
          swipeTriggered = "up";
          game.handleJumpInput();
        } else if (dy >= threshold && swipeTriggered !== "down") {
          swipeTriggered = "down";
          game.handleCrouchInput(true, 0);
        }
      },
      { passive: false }
    );

    var endSwipe = function () {
      if (swipeTriggered === "down") {
        game.handleCrouchInput(true, 0.52);
      }
      swipeStartX = null;
      swipeStartY = null;
      swipeTriggered = null;
    };

    elements.canvas.addEventListener("pointerup", endSwipe);
    elements.canvas.addEventListener("pointercancel", endSwipe);

    document.addEventListener(
      "touchmove",
      function (e) {
        if (e.target && e.target.closest && e.target.closest(".market-list, .collection-grid, .panel-card")) {
          return;
        }
        if (e.cancelable) e.preventDefault();
      },
      { passive: false }
    );

    window.addEventListener("keydown", function (e) {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        if (e.repeat) return;
        if (game.state === "playing") game.handleJumpInput();
        else if (game.state === "minigame") {
          var mMode = game.minigame.mode;
          if (mMode === "duel") game.triggerDuelChoice("up");
          else if (mMode === "mash") game.triggerMashTap();
          else if (mMode === "locks") game.triggerMinigameStrike();
          else if (window.VoidRun.Minigames && window.VoidRun.Minigames.isCustom(mMode)) {
            if (mMode === "parry4") window.VoidRun.Minigames.action(game, "dir", "up");
            else if (mMode === "compass") window.VoidRun.Minigames.action(game, "dir", "N");
            else if (mMode === "finale" && game.minigame.c && game.minigame.c.phase === 2) window.VoidRun.Minigames.action(game, "surge");
            else if (mMode === "finale" && game.minigame.c && game.minigame.c.phase === 1) window.VoidRun.Minigames.action(game, "dir", "up");
            else window.VoidRun.Minigames.action(game, "strike");
          }
        }
        else if (game.state === "menu" || game.state === "gameover") game.startGame();
      } else if (e.code === "ArrowDown" || e.code === "KeyS" || e.code === "ShiftLeft" || e.code === "ShiftRight") {
        e.preventDefault();
        if (game.state === "playing") game.handleCrouchInput(true, 0);
        else if (game.state === "minigame" && game.minigame.mode === "duel") game.triggerDuelChoice("down");
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        e.preventDefault();
        if (e.repeat) return;
        if (game.state === "playing") game.handleDashInput();
      } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        if (e.repeat) return;
        if (game.state === "playing") game.handleGuardInput();
      } else if (e.code === "KeyP" || e.code === "Escape") {
        if (game.state === "playing") game.pauseGame();
        else if (game.state === "paused") game.resumeGame();
        else if (game.state === "market" || game.state === "chests" || game.state === "daily" || game.state === "guide" || game.state === "settings" || game.state === "badges") game.goToMenu();
      } else if (e.code === "KeyM") {
        game.toggleMute();
      }
    });

    window.addEventListener("keyup", function (e) {
      if (e.code === "ArrowDown" || e.code === "KeyS" || e.code === "ShiftLeft" || e.code === "ShiftRight") {
        game.handleCrouchInput(false, 0);
      }
    });

    window.addEventListener("resize", function () {
      game.handleResize();
    });

    window.addEventListener("orientationchange", function () {
      setTimeout(function () {
        game.handleResize();
      }, 100);
    });

    game.start();

    // Android Hardware Back Button & Mobile History Back Guard
    if (window.VoidRun.Native && typeof window.VoidRun.Native.initBackButton === "function") {
      window.VoidRun.Native.initBackButton(function () {
        var adModal = document.getElementById("ad-modal");
        if (adModal && !adModal.classList.contains("hidden")) {
          var cancelBtn = document.getElementById("btn-ad-cancel");
          if (cancelBtn) cancelBtn.click();
          return true;
        }
        var st = game.state;
        if (st === "playing") {
          game.pauseGame();
          return true;
        }
        if (st === "paused") {
          game.resumeGame();
          return true;
        }
        if (
          st === "market" || st === "chests" || st === "daily" || st === "guide" ||
          st === "settings" || st === "badges" || st === "wheel" || st === "friends" ||
          st === "challenge" || st === "onboarding" || st === "gameover"
        ) {
          game.goToMenu();
          return true;
        }
        if (st === "chest_open") {
          if (typeof game.finishChestOpen === "function") game.finishChestOpen();
          return true;
        }
        return false; // On main menu -> allow normal app exit
      });
    }

    // Animated Splash / Loading Intro Screen (1.8s smooth boot + tap-to-skip)
    var splashEl = document.getElementById("splash-screen");
    var splashFill = document.getElementById("splash-bar-fill");
    var splashTip = document.getElementById("splash-tip");
    if (splashEl) {
      var spPct = 0;
      var spDone = false;
      var finishSplash = function () {
        if (spDone) return;
        spDone = true;
        if (splashFill) splashFill.style.width = "100%";
        splashEl.classList.add("fade-out");
        setTimeout(function () { splashEl.classList.add("hidden"); }, 460);
      };
      splashEl.addEventListener("click", function () { if (spPct >= 30) finishSplash(); });
      var spTimer = setInterval(function () {
        spPct = Math.min(100, spPct + 8);
        if (splashFill) splashFill.style.width = spPct + "%";
        if (spPct >= 100) {
          clearInterval(spTimer);
          if (splashTip && window.VoidRun.I18N) {
            splashTip.textContent = window.VoidRun.I18N.t("splash_ready");
          }
          setTimeout(finishSplash, 260);
        }
      }, 120);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
