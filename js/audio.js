// VOIDRUN - Retro WebAudio SFX, 8-Bit Dungeon Music & Mobile Haptics

window.VoidRun = window.VoidRun || {};

window.VoidRun.Audio = (function () {
  var ctx = null;
  var musicEnabled = true;
  var sfxEnabled = true;
  var vibrationEnabled = true;
  var musicTimer = null;
  var musicStep = 0;
  var musicStage = 1;

  // Dark medieval D-minor 8-bit dungeon loop (16 steps)
  var MELODY = [293.66, 0, 349.23, 329.63, 293.66, 0, 220.0, 261.63, 293.66, 349.23, 440.0, 392.0, 349.23, 329.63, 261.63, 220.0];
  var BASS = [146.83, 146.83, 110.0, 110.0, 116.54, 116.54, 130.81, 110.0];

  function ensureContext() {
    if (!ctx) {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function playTone(type, startFreq, endFreq, duration, volume, delay, isMusic) {
    if (isMusic && !musicEnabled) return;
    if (!isMusic && !sfxEnabled) return;
    var audio = ensureContext();
    if (!audio) return;

    var now = audio.currentTime + (delay || 0);
    var osc = audio.createOscillator();
    var gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  function vibrate(pattern) {
    if (!vibrationEnabled) return;
    try {
      if (window.VoidRun && window.VoidRun.Native && typeof window.VoidRun.Native.vibrate === "function") {
        var style = "light";
        if (Array.isArray(pattern)) {
          var maxMs = Math.max.apply(null, pattern);
          if (pattern.length >= 4) style = "success";
          else if (maxMs >= 45) style = "heavy";
          else style = "medium";
        } else if (typeof pattern === "number") {
          if (pattern >= 35) style = "heavy";
          else if (pattern >= 14) style = "medium";
          else style = "light";
        }
        window.VoidRun.Native.vibrate(style);
        return;
      }
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(pattern);
      }
    } catch (e) {}
  }

  var BOSS_MELODY = [220, 261.63, 246.94, 220, 196, 220, 293.66, 261.63, 220, 329.63, 311.13, 293.66, 261.63, 246.94, 220, 0];
  var BOSS_BASS = [110, 110, 103.83, 103.83, 98, 98, 130.81, 123.47];
  var ARCADE_MELODY = [329.63, 392, 440, 523.25, 493.88, 392, 440, 0, 349.23, 440, 493.88, 587.33, 523.25, 440, 392, 0];
  var ARCADE_BASS = [164.81, 164.81, 146.83, 146.83, 174.61, 174.61, 196, 146.83];
  var COSMIC_MELODY = [293.66, 349.23, 440, 523.25, 440, 349.23, 392, 493.88, 587.33, 493.88, 392, 329.63, 440, 523.25, 659.25, 523.25];
  var COSMIC_BASS = [146.83, 130.81, 116.54, 130.81, 146.83, 164.81, 130.81, 110];
  var bossMusicMode = false;
  var musicTheme = "classic";

  function scheduleMusicTick() {
    if (!musicTimer) return;
    if (musicEnabled) {
      if (bossMusicMode) {
        var bNote = BOSS_MELODY[musicStep % BOSS_MELODY.length];
        if (bNote > 0) playTone("sawtooth", bNote, bNote, 0.08, 0.024, 0, true);
        if (musicStep % 2 === 0) {
          var bBass = BOSS_BASS[Math.floor(musicStep / 2) % BOSS_BASS.length];
          playTone("square", bBass, bBass * 0.98, 0.12, 0.028, 0, true);
        }
      } else if (musicTheme === "arcade") {
        var aNote = ARCADE_MELODY[musicStep % ARCADE_MELODY.length];
        if (aNote > 0) playTone("square", aNote, aNote * 1.01, 0.09, 0.021, 0, true);
        if (musicStep % 2 === 0) {
          var aBass = ARCADE_BASS[Math.floor(musicStep / 2) % ARCADE_BASS.length];
          playTone("square", aBass, aBass, 0.12, 0.024, 0, true);
        }
      } else if (musicTheme === "cosmic") {
        var cNote = COSMIC_MELODY[musicStep % COSMIC_MELODY.length];
        if (cNote > 0) playTone("sine", cNote, cNote * 1.005, 0.16, 0.026, 0, true);
        if (musicStep % 2 === 0) {
          var cBass = COSMIC_BASS[Math.floor(musicStep / 2) % COSMIC_BASS.length];
          playTone("triangle", cBass, cBass, 0.22, 0.03, 0, true);
        }
      } else {
        var note = MELODY[musicStep % MELODY.length];
        if (note > 0) {
          playTone("square", note, note, 0.11, 0.022, 0, true);
        }
        if (musicStep % 2 === 0) {
          var bassNote = BASS[Math.floor(musicStep / 2) % BASS.length];
          playTone("triangle", bassNote, bassNote, 0.18, 0.032, 0, true);
        }
      }
    }
    musicStep = (musicStep + 1) % MELODY.length;

    var baseTempo = musicTheme === "arcade" ? 152 : (musicTheme === "cosmic" ? 175 : 190);
    var stepMs = bossMusicMode ? 105 : Math.max(110, baseTempo - (musicStage - 1) * 8);
    musicTimer = setTimeout(scheduleMusicTick, stepMs);
  }

  function setMusicTheme(theme) {
    if (theme === "classic" || theme === "arcade" || theme === "cosmic") {
      musicTheme = theme;
    }
  }

  function setBossMusic(active) {
    bossMusicMode = Boolean(active);
  }

  function startMusic(stage) {
    musicStage = stage || 1;
    if (!musicEnabled || musicTimer) return;
    musicStep = 0;
    musicTimer = setTimeout(scheduleMusicTick, 60);
  }

  function setMusicStage(stage) {
    musicStage = Math.max(1, stage || 1);
  }

  function stopMusic() {
    if (musicTimer) {
      clearTimeout(musicTimer);
      musicTimer = null;
    }
  }

  function applySettings(profile) {
    musicEnabled = profile.musicEnabled !== false;
    if (profile.musicTheme) setMusicTheme(profile.musicTheme);
    sfxEnabled = profile.sfxEnabled !== false;
    vibrationEnabled = profile.vibrationEnabled !== false;
    if (!musicEnabled) stopMusic();
  }

  function setMuted(isMuted) {
    musicEnabled = !isMuted;
    sfxEnabled = !isMuted;
    if (!musicEnabled) stopMusic();
  }

  function isMuted() {
    return !musicEnabled && !sfxEnabled;
  }

  return {
    applySettings: applySettings,
    setMuted: setMuted,
    isMuted: isMuted,
    startMusic: startMusic,
    setMusicStage: setMusicStage,
    setMusicTheme: setMusicTheme,
    setBossMusic: setBossMusic,
    stopMusic: stopMusic,
    vibrate: vibrate,
    playJump: function () {
      playTone("square", 240, 520, 0.09, 0.055, 0);
      vibrate(10);
    },
    playDeath: function () {
      playTone("sawtooth", 210, 65, 0.18, 0.075, 0);
      playTone("square", 130, 42, 0.22, 0.065, 0.07);
      vibrate([35, 25, 50]);
    },
    playCrumble: function () {
      playTone("triangle", 140, 72, 0.12, 0.045, 0);
    },
    playCoin: function () {
      playTone("square", 660, 880, 0.07, 0.045, 0);
      playTone("square", 990, 1180, 0.08, 0.038, 0.055);
      vibrate(8);
    },
    playPowerUp: function () {
      playTone("square", 440, 660, 0.08, 0.055, 0);
      playTone("square", 660, 880, 0.09, 0.055, 0.08);
      playTone("square", 880, 1175, 0.14, 0.05, 0.16);
      vibrate(18);
    },
    playStageUp: function () {
      playTone("square", 392, 392, 0.09, 0.055, 0);
      playTone("square", 523, 523, 0.09, 0.055, 0.09);
      playTone("square", 659, 784, 0.16, 0.055, 0.18);
      vibrate([15, 20, 25]);
    },
    playMissionComplete: function () {
      playTone("square", 523, 659, 0.08, 0.05, 0);
      playTone("square", 659, 784, 0.08, 0.05, 0.08);
      playTone("square", 784, 1046, 0.16, 0.055, 0.16);
      vibrate([12, 15, 18]);
    },
    playShieldBreak: function () {
      playTone("triangle", 520, 180, 0.18, 0.08, 0);
      playTone("square", 320, 140, 0.14, 0.05, 0.06);
      vibrate(35);
    },
    playBuy: function () {
      playTone("square", 523, 659, 0.08, 0.05, 0);
      playTone("square", 784, 1046, 0.12, 0.05, 0.08);
      vibrate(12);
    },
    playBossWarning: function () {
      playTone("sawtooth", 196, 146, 0.16, 0.07, 0);
      playTone("sawtooth", 196, 130, 0.22, 0.07, 0.2);
      vibrate([30, 30, 45]);
    },
    playFireball: function () {
      playTone("sawtooth", 340, 140, 0.12, 0.045, 0);
    },
    playRevive: function () {
      playTone("square", 330, 440, 0.09, 0.06, 0);
      playTone("square", 440, 659, 0.1, 0.06, 0.09);
      playTone("square", 659, 880, 0.16, 0.06, 0.18);
      vibrate([15, 20, 30]);
    },
    playRescueFanfare: function () {
      playTone("square", 392, 392, 0.1, 0.06, 0);
      playTone("square", 523, 523, 0.1, 0.06, 0.1);
      playTone("square", 659, 659, 0.1, 0.06, 0.2);
      playTone("square", 784, 784, 0.14, 0.06, 0.3);
      playTone("square", 1046, 1046, 0.28, 0.07, 0.44);
      vibrate([20, 20, 20, 20, 50]);
    },
    playDash: function () {
      playTone("sawtooth", 620, 180, 0.11, 0.06, 0);
      playTone("square", 920, 420, 0.08, 0.045, 0.03);
      vibrate(14);
    },
    playReflect: function () {
      playTone("square", 587, 880, 0.09, 0.06, 0);
      playTone("triangle", 880, 1320, 0.14, 0.065, 0.07);
      vibrate([12, 12, 24]);
    },
    playGuardUp: function () {
      playTone("triangle", 340, 680, 0.12, 0.06, 0);
      playTone("sine", 680, 960, 0.14, 0.045, 0.05);
      vibrate(14);
    },
    playShieldBlock: function () {
      // Crisp metallic shield clang + shimmering harmonic chime!
      playTone("square", 980, 420, 0.07, 0.07, 0);
      playTone("triangle", 1320, 880, 0.13, 0.065, 0.03);
      playTone("sine", 1760, 1540, 0.11, 0.04, 0.05);
      vibrate([15, 12, 20]);
    },
  };
})();
