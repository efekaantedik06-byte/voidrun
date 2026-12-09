// VOIDRUN - Native iOS/Android Bridge (Capacitor Haptics + AdMob Rewarded Video + Web Preview Fallback)

window.VoidRun = window.VoidRun || {};

window.VoidRun.Native = (function () {
  var adsInitialized = false;
  var adBusy = false;

  function getCapPlugins() {
    if (typeof window !== "undefined" && window.Capacitor && window.Capacitor.Plugins) {
      return window.Capacitor.Plugins;
    }
    return null;
  }

  function isNativePlatform() {
    if (typeof window !== "undefined" && window.Capacitor && typeof window.Capacitor.isNativePlatform === "function") {
      try { return !!window.Capacitor.isNativePlatform(); } catch (e) {}
    }
    return false;
  }

  function getPlatform() {
    if (typeof window !== "undefined" && window.Capacitor && typeof window.Capacitor.getPlatform === "function") {
      try { return window.Capacitor.getPlatform(); } catch (e) {}
    }
    if (typeof navigator !== "undefined" && /iPhone|iPad|iPod/i.test(navigator.userAgent || "")) {
      return "ios";
    }
    return "web";
  }

  // --- Native iPhone/Android Haptics (Taptic Engine on iOS + Vibrator on Android) ---
  function vibrate(style) {
    try {
      var st = window.VoidRun.Storage;
      if (st && typeof st.getProfile === "function") {
        var p = st.getProfile();
        if (p && p.vibrationEnabled === false) return;
      }
    } catch (e) {}

    var kind = style || "light";
    var plugins = getCapPlugins();
    var haptics = plugins && plugins.Haptics;

    if (haptics) {
      try {
        if (kind === "success" || kind === "warning" || kind === "error") {
          if (typeof haptics.notification === "function") {
            haptics.notification({ type: kind.toUpperCase() });
            return;
          }
        }
        var impactMap = { light: "LIGHT", medium: "MEDIUM", heavy: "HEAVY" };
        var impactStyle = impactMap[kind] || "LIGHT";
        if (typeof haptics.impact === "function") {
          haptics.impact({ style: impactStyle });
          return;
        }
        if (typeof haptics.vibrate === "function") {
          haptics.vibrate({ duration: kind === "heavy" ? 55 : (kind === "medium" ? 28 : 14) });
          return;
        }
      } catch (e) {}
    }

    // Web / Android browser fallback
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        if (kind === "heavy" || kind === "error") navigator.vibrate([45, 30, 55]);
        else if (kind === "success") navigator.vibrate([18, 24, 32]);
        else if (kind === "medium") navigator.vibrate(24);
        else navigator.vibrate(12);
      } catch (e) {}
    }
  }

  // --- AdMob Rewarded Video (Native @capacitor-community/admob + Sleek Web Preview Modal) ---
  function initAds() {
    if (adsInitialized) return Promise.resolve(true);
    var plugins = getCapPlugins();
    var admob = plugins && plugins.AdMob;
    if (!admob || typeof admob.initialize !== "function") {
      return Promise.resolve(false);
    }
    adsInitialized = true;
    var cfg = (window.VoidRun.CONFIG && window.VoidRun.CONFIG.ADMOB) || {};
    return admob.initialize({
      initializeForTesting: cfg.IS_TESTING !== false,
    }).then(function () {
      return true;
    }).catch(function () {
      adsInitialized = false;
      return false;
    });
  }

  function showRewardedAd(options) {
    if (adBusy) return Promise.resolve({ rewarded: false, reason: "busy" });
    var opts = options || {};
    var cfg = (window.VoidRun.CONFIG && window.VoidRun.CONFIG.ADMOB) || {};
    var plugins = getCapPlugins();
    var admob = plugins && plugins.AdMob;

    // 1. Native Capacitor AdMob Path (Real iOS & Android AdMob SDK)
    if (admob && typeof admob.prepareRewardVideoAd === "function" && typeof admob.showRewardVideoAd === "function") {
      adBusy = true;
      var adId = getPlatform() === "ios"
        ? (cfg.REWARDED_IOS || "ca-app-pub-3940256099942544/1712485313")
        : (cfg.REWARDED_ANDROID || "ca-app-pub-3940256099942544/5224354917");

      return initAds()
        .then(function () {
          return admob.prepareRewardVideoAd({
            adId: adId,
            isTesting: cfg.IS_TESTING !== false,
          });
        })
        .then(function () {
          return admob.showRewardVideoAd();
        })
        .then(function (rewardItem) {
          adBusy = false;
          vibrate("success");
          return { rewarded: true, native: true, reward: rewardItem || null };
        })
        .catch(function (err) {
          adBusy = false;
          return { rewarded: false, native: true, error: err ? String(err) : "ad_failed" };
        });
    }

    // 2. Web / Live Preview Path (Interactive 3-second Rewarded Ad Simulation Modal)
    var modal = typeof document !== "undefined" ? document.getElementById("ad-modal") : null;
    if (!modal || opts.instant) {
      vibrate("success");
      return Promise.resolve({ rewarded: true, native: false });
    }

    adBusy = true;
    return new Promise(function (resolve) {
      var titleEl = document.getElementById("ad-modal-reward");
      var cdEl = document.getElementById("ad-modal-countdown");
      var fillEl = document.getElementById("ad-modal-fill");
      var cancelBtn = document.getElementById("btn-ad-cancel");

      if (titleEl) titleEl.textContent = opts.rewardLabel || "+1 ÖDÜL";
      if (fillEl) fillEl.style.width = "0%";
      modal.classList.remove("hidden");

      var secs = 3;
      if (cdEl) cdEl.textContent = String(secs);

      var settled = false;
      var timer = null;

      function finish(ok) {
        if (settled) return;
        settled = true;
        if (timer) clearInterval(timer);
        if (cancelBtn) cancelBtn.removeEventListener("click", onCancel);
        modal.classList.add("hidden");
        adBusy = false;
        if (ok) vibrate("success");
        resolve({ rewarded: ok, native: false });
      }

      function onCancel() {
        finish(false);
      }

      if (cancelBtn) cancelBtn.addEventListener("click", onCancel);

      var elapsed = 0;
      timer = setInterval(function () {
        elapsed += 100;
        var pct = Math.min(100, (elapsed / 3000) * 100);
        if (fillEl) fillEl.style.width = pct.toFixed(1) + "%";
        var rem = Math.max(0, Math.ceil((3000 - elapsed) / 1000));
        if (cdEl) cdEl.textContent = String(rem);
        if (elapsed >= 3000) finish(true);
      }, 100);
    });
  }

  return {
    vibrate: vibrate,
    initAds: initAds,
    showRewardedAd: showRewardedAd,
    isNativePlatform: isNativePlatform,
    getPlatform: getPlatform,
  };
})();
