// VOIDRUN - Crisp Pixel Art Renderer (3 Biomes, Power-Ups, Floating Popups & Skins)

window.VoidRun = window.VoidRun || {};

window.VoidRun.Renderer = (function () {
  function getBiomeForStage(stage) {
    return window.VoidRun.CONFIG.getBiomeForStage(stage);
  }

  function drawSprite(ctx, img, x, y, w, h) {
    if (!img) return;
    var dw = w !== undefined ? w : (img.logicalW || img.width);
    var dh = h !== undefined ? h : (img.logicalH || img.height);
    ctx.drawImage(img, x, y, dw, dh);
  }

  function Renderer(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.pixelScale = 2; // 2x HD Pixel Art Canvas (432x768!)
    this.virtualWidth = window.VoidRun.CONFIG.VIRTUAL_WIDTH;
    this.virtualHeight = window.VoidRun.CONFIG.VIRTUAL_HEIGHT;
    this.groundY = this.virtualHeight - window.VoidRun.CONFIG.GROUND_HEIGHT;
    this.sprites = window.VoidRun.Sprites.getAll();
    this.resize();
  }

  Renderer.prototype.resize = function () {
    var cfg = window.VoidRun.CONFIG;
    this.virtualWidth = cfg.VIRTUAL_WIDTH;
    this.virtualHeight = cfg.VIRTUAL_HEIGHT;
    this.groundY = this.virtualHeight - cfg.GROUND_HEIGHT;

    var sc = this.pixelScale || 2;
    this.canvas.width = this.virtualWidth * sc;
    this.canvas.height = this.virtualHeight * sc;
    this.ctx.imageSmoothingEnabled = false;
  };

  Renderer.prototype.render = function (state) {
    var ctx = this.ctx;
    var w = this.virtualWidth;
    var h = this.virtualHeight;
    var groundY = this.groundY;
    var cameraX = state.cameraX;
    var time = state.animTime;
    var biome = getBiomeForStage(state.stage || 1);

    ctx.save();
    ctx.scale(this.pixelScale || 2, this.pixelScale || 2);
    ctx.imageSmoothingEnabled = false;

    if (state.shakeTime > 0) {
      var mag = Math.ceil(state.shakeTime * 14);
      ctx.translate(
        Math.round((Math.random() - 0.5) * 2 * mag),
        Math.round((Math.random() - 0.5) * 2 * mag)
      );
    }

    this.drawBackground(ctx, w, h, groundY, cameraX, time, biome);
    if (state.bonusActive) {
      ctx.fillStyle = "rgba(157, 78, 221, 0.24)";
      ctx.fillRect(0, 0, w, groundY);
      ctx.fillStyle = "rgba(255, 209, 102, 0.14)";
      ctx.fillRect(0, Math.floor(groundY * 0.4), w, Math.floor(groundY * 0.6));
    }
    this.drawTorches(ctx, w, groundY, cameraX, time, biome);
    if (state.highEffects !== false) {
      this.drawBiomeAtmosphere(ctx, w, groundY, time, state.stage || 1);
    }
    this.drawFloorAndGaps(ctx, w, h, groundY, cameraX, state.obstacles, time, biome);
    this.drawBlocksAndSpikes(ctx, groundY, cameraX, state.obstacles, biome, time);
    this.drawCoins(ctx, groundY, cameraX, state.coins || [], time);
    this.drawPowerUps(ctx, groundY, cameraX, state.powerups || [], time);
    this.drawBats(ctx, groundY, cameraX, state.obstacles, time);
    this.drawBossAndChest(ctx, w, groundY, cameraX, state.boss, time);
    this.drawMeteors(ctx, groundY, state.meteors || [], time);
    if (state.highEffects !== false) {
      this.drawParticles(ctx, cameraX, state.particles);
    }

    if (state.player && !state.player.dead) {
      if (state.petId) {
        this.drawPet(ctx, state.player, state.petId, time);
      }
      this.drawPlayer(ctx, state.player, state.surfaceY, state.skinId, state.shieldActive, state.invulnTimer, time, state.furyActive, state.stage || 1, state.dashActive, state.onFire, state.guardActive);
    }

    // Expanding blue Shield Blast Shockwave ring!
    if (state.shieldWaveTimer > 0 && state.player) {
      var waveProg = 1 - state.shieldWaveTimer / 0.45;
      var waveR = 12 + waveProg * 145;
      ctx.save();
      ctx.strokeStyle = "rgba(76, 201, 240, " + Math.max(0, 1 - waveProg).toFixed(2) + ")";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(Math.round(state.player.screenX + 8), Math.round(state.player.y + 8), waveR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Subtle high-speed streaks at Stage 3+, during VOID FURY, or during VOID DASH
    if (state.highEffects !== false && (state.stage >= 3 || state.furyActive || state.dashActive) && !state.player.dead) {
      ctx.fillStyle = state.dashActive ? "rgba(76, 201, 240, 0.42)" : (state.furyActive ? "rgba(255, 186, 73, 0.35)" : "rgba(220, 230, 255, 0.16)");
      for (var sl = 0; sl < 4; sl++) {
        var slx = w - (((Math.floor(time * 260) + sl * 67) % (w + 40)));
        var sly = 36 + ((sl * 51) % Math.max(40, groundY - 50));
        ctx.fillRect(slx, sly, 18, 1);
      }
    }

    // Dark 3x Mode Spotlight: dims dungeon except a glowing torch halo around the knight!
    if (state.darkActive && state.player) {
      var lx = Math.round(state.player.screenX + state.player.width / 2 + 18);
      var ly = Math.round(state.player.y + state.player.height / 2);
      var grad = ctx.createRadialGradient(lx, ly, 26, lx, ly, 92);
      grad.addColorStop(0, "rgba(6, 4, 14, 0)");
      grad.addColorStop(0.6, "rgba(6, 4, 14, 0.72)");
      grad.addColorStop(1, "rgba(4, 2, 10, 0.94)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    this.drawPopups(ctx, state.popups || []);

    // Subtle cyan tint while Slow-Time is active
    if (state.slowActive) {
      ctx.fillStyle = "rgba(76, 201, 240, 0.08)";
      ctx.fillRect(0, 0, w, h);
    }

    if (state.flashAlpha > 0) {
      ctx.fillStyle = "rgba(255, 92, 42, " + state.flashAlpha.toFixed(3) + ")";
      ctx.fillRect(0, 0, w, h);
    }

    ctx.fillStyle = "rgba(5, 6, 12, 0.25)";
    ctx.fillRect(0, 0, w, 6);

    ctx.restore();
  };

  Renderer.prototype.drawBackground = function (ctx, w, h, groundY, cameraX, time, c) {
    ctx.fillStyle = c.skyTop;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = c.skyBottom;
    ctx.fillRect(0, Math.floor(groundY * 0.22), w, groundY);

    var brickW = 24;
    var brickH = 12;
    var startY = 16;
    for (var row = 0; startY + row * brickH < groundY; row++) {
      var y = startY + row * brickH;
      var stagger = (row % 2) * (brickW / 2);
      var rowOffset = (Math.floor(cameraX * 0.22) + stagger) % brickW;
      ctx.fillStyle = c.farBrick;
      for (var x = -rowOffset; x < w; x += brickW) {
        ctx.fillRect(Math.floor(x) + 1, y + 1, brickW - 2, brickH - 2);
      }
    }

    var pillarSpacing = 76;
    var midOffset = Math.floor(cameraX * 0.48) % pillarSpacing;
    for (var px = -midOffset - pillarSpacing; px < w + pillarSpacing; px += pillarSpacing) {
      var ix = Math.floor(px);
      ctx.fillStyle = c.archShadow;
      ctx.fillRect(ix + 16, 46, 44, groundY - 46);
      ctx.fillRect(ix + 20, 40, 36, 8);
      ctx.fillRect(ix + 26, 36, 24, 6);

      ctx.fillStyle = c.midWall;
      ctx.fillRect(ix, 0, 16, groundY);
      ctx.fillStyle = c.midWallLight;
      ctx.fillRect(ix + 1, 0, 2, groundY);
      ctx.fillStyle = c.midWallDark;
      ctx.fillRect(ix + 13, 0, 3, groundY);

      for (var sy = 14; sy < groundY; sy += 16) {
        ctx.fillStyle = c.midWallDark;
        ctx.fillRect(ix, sy, 16, 1);
      }

      ctx.fillStyle = c.midWallLight;
      ctx.fillRect(ix - 2, groundY - 6, 20, 6);
      ctx.fillStyle = c.midWallDark;
      ctx.fillRect(ix - 2, groundY - 2, 20, 2);
    }

    ctx.fillStyle = c.moteColor;
    for (var i = 0; i < 10; i++) {
      var mx = (((i * 53 - Math.floor(cameraX * 0.35)) % (w + 20)) + (w + 20)) % (w + 20) - 10;
      var my = 32 + ((i * 37 + Math.floor(Math.sin(time * 1.4 + i) * 8)) % Math.max(20, groundY - 40));
      ctx.fillRect(Math.floor(mx), Math.floor(my), 1, 1);
    }
  };

  Renderer.prototype.drawTorches = function (ctx, w, groundY, cameraX, time, c) {
    var spacing = 76;
    var offset = Math.floor(cameraX * 0.48) % spacing;
    var torchFrames = this.sprites.torch;
    var torchY = groundY - 48;

    for (var px = -offset - spacing; px < w + spacing; px += spacing) {
      var tx = Math.floor(px) + 4;
      var worldIndex = Math.floor((px + cameraX * 0.48) / spacing);
      var frameIdx = Math.abs(Math.floor(time * 9 + worldIndex)) % torchFrames.length;
      var flicker = 1 + Math.sin(time * 17 + worldIndex * 2.1) * 0.08;

      var cx = tx + 4;
      var cy = torchY + 3;
      ctx.fillStyle = c.torchGlowOuter;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.round(28 * flicker), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = c.torchGlowInner;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.round(14 * flicker), 0, Math.PI * 2);
      ctx.fill();

      drawSprite(ctx, torchFrames[frameIdx], tx, torchY);
    }
  };

  Renderer.prototype.drawFloorAndGaps = function (ctx, w, h, groundY, cameraX, obstacles, time, c) {
    var floorH = h - groundY;

    ctx.fillStyle = c.floorDeep;
    ctx.fillRect(0, groundY, w, floorH);

    ctx.fillStyle = c.floorHighlight;
    ctx.fillRect(0, groundY, w, 2);
    ctx.fillStyle = c.floorTop;
    ctx.fillRect(0, groundY + 2, w, 5);
    ctx.fillStyle = c.floorDark;
    ctx.fillRect(0, groundY + 7, w, 2);

    var tileW = 16;
    var floorOffset = Math.floor(cameraX) % tileW;
    for (var tx = -floorOffset; tx < w; tx += tileW) {
      var ix = Math.floor(tx);
      ctx.fillStyle = c.floorDark;
      ctx.fillRect(ix, groundY, 1, 8);

      for (var course = 0; groundY + 10 + course * 12 < h; course++) {
        var cy = groundY + 10 + course * 12;
        var ox = (course % 2) * -8;
        ctx.fillStyle = course < 2 ? c.floorMid : c.floorSub;
        ctx.fillRect(ix + ox + 1, cy, tileW - 2, 10);
        ctx.fillStyle = c.floorDark;
        ctx.fillRect(ix + ox + 1, cy + 8, tileW - 2, 2);
      }
    }

    for (var i = 0; i < obstacles.length; i++) {
      var obs = obstacles[i];
      if (obs.type !== "pit" && obs.type !== "crumble") continue;

      var sx = Math.floor(obs.x - cameraX);
      var ex = Math.floor(obs.x + obs.width - cameraX);
      if (ex < -8 || sx > w + 8) continue;

      var pw = ex - sx;
      ctx.fillStyle = c.pitAbyssTop;
      ctx.fillRect(sx, groundY, pw, floorH);
      ctx.fillStyle = c.pitAbyssBottom;
      ctx.fillRect(sx, groundY + 14, pw, Math.max(0, floorH - 14));

      // Biome hazard glow at bottom of pits (lava in Lava Vault, void rift in Void)
      if (c.pitHazard) {
        var wave = Math.round(Math.sin(time * 5 + i) * 2);
        ctx.fillStyle = c.pitHazard;
        ctx.fillRect(sx, h - 18 + wave, pw, 18 - wave);
        ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
        ctx.fillRect(sx + 2, h - 18 + wave, Math.max(2, pw - 4), 2);
      }

      ctx.fillStyle = c.floorHighlight;
      ctx.fillRect(sx - 2, groundY, 2, 7);
      ctx.fillRect(ex, groundY, 2, 7);

      if (obs.type === "crumble") {
        for (var t = 0; t < obs.tiles.length; t++) {
          var tile = obs.tiles[t];
          var tsx = Math.floor(tile.x - cameraX);
          var shakeX = tile.triggered && !tile.fallen ? Math.round(Math.sin(time * 55 + t) * 1.4) : 0;
          var ty = Math.round(groundY + tile.fallOffset);
          if (ty > h) continue;

          ctx.fillStyle = c.crumbleMid;
          ctx.fillRect(tsx + shakeX + 1, ty, tile.width - 2, 10);
          ctx.fillStyle = c.crumbleTop;
          ctx.fillRect(tsx + shakeX + 1, ty, tile.width - 2, 2);

          ctx.fillStyle = c.crumbleCrack;
          ctx.fillRect(tsx + shakeX + 5, ty + 2, 1, 5);
          ctx.fillRect(tsx + shakeX + 6, ty + 5, 2, 1);
          ctx.fillRect(tsx + shakeX + 13, ty + 1, 1, 6);
          ctx.fillRect(tsx + shakeX + 12, ty + 4, 2, 1);
        }
      }
    }
  };

  Renderer.prototype.drawBlocksAndSpikes = function (ctx, groundY, cameraX, obstacles, c, time) {
    var spikeSprite = this.sprites.spike;
    var cfg = window.VoidRun.CONFIG;
    var t = time || 0;

    for (var i = 0; i < obstacles.length; i++) {
      var obs = obstacles[i];
      var screenX = Math.floor(obs.x - cameraX);
      if (screenX + obs.width < -52 || screenX > this.virtualWidth + 52) continue;

      if (obs.type === "spike") {
        var count = obs.count || 1;
        var sy = groundY - cfg.SPIKE_HEIGHT;
        for (var s = 0; s < count; s++) {
          drawSprite(ctx, spikeSprite, screenX + s * cfg.SPIKE_WIDTH, sy);
        }
      } else if (obs.type === "block") {
        var by = groundY - obs.height;
        ctx.fillStyle = c.blockDark;
        ctx.fillRect(screenX, by, obs.width, obs.height);
        ctx.fillStyle = c.blockMid;
        ctx.fillRect(screenX + 1, by + 2, obs.width - 2, obs.height - 3);
        ctx.fillStyle = c.blockTop;
        ctx.fillRect(screenX, by, obs.width, 3);
        ctx.fillStyle = "#aebbd9";
        ctx.fillRect(screenX + 1, by, obs.width - 2, 1);

        ctx.fillStyle = c.blockDark;
        ctx.fillRect(screenX + 1, by + 9, obs.width - 2, 1);
        for (var bx = 10; bx < obs.width - 4; bx += 12) {
          ctx.fillRect(screenX + bx, by + 3, 1, 6);
          ctx.fillRect(screenX + bx - 4, by + 10, 1, obs.height - 10);
        }
      } else if (obs.type === "spring") {
        var ry = groundY - obs.height;
        var glowR = 9 + Math.sin(t * 7) * 2;
        ctx.fillStyle = "rgba(199, 125, 255, 0.28)";
        ctx.beginPath();
        ctx.arc(screenX + 8, ry + 2, glowR, 0, Math.PI * 2);
        ctx.fill();
        drawSprite(ctx, this.sprites.springRune, screenX, ry);
      } else if (obs.type === "pendulum") {
        var pivotY = groundY - (obs.pivotOffset || 62);
        var armLen = obs.armLen || 49;
        var angle = Math.sin(t * 2.8 + (obs.phase || 0)) * 0.36;
        var bladeX = Math.round(screenX + Math.sin(angle) * armLen);
        var bladeY = Math.round(pivotY + Math.cos(angle) * armLen);

        // Ceiling chain anchor & iron chain
        ctx.fillStyle = "#3c4666";
        ctx.fillRect(screenX - 3, 0, 6, pivotY + 2);
        ctx.strokeStyle = "#7b86a6";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(screenX, pivotY);
        ctx.lineTo(bladeX, bladeY);
        ctx.stroke();

        // Double-edged crescent dungeon axe head
        ctx.fillStyle = "#090b16";
        ctx.fillRect(bladeX - 8, bladeY - 6, 16, 12);
        ctx.fillStyle = "#9aa6c4";
        ctx.fillRect(bladeX - 7, bladeY - 5, 14, 9);
        ctx.fillStyle = "#dce5f7";
        ctx.fillRect(bladeX - 7, bladeY + 2, 14, 2);
        ctx.fillStyle = "#e63946";
        ctx.fillRect(bladeX - 6, bladeY + 4, 12, 1);
      } else if (obs.type === "skeleton") {
        var skFrame = Math.floor(t * 7) % 2;
        drawSprite(ctx, this.sprites.skeleton[skFrame], screenX, groundY - obs.height);
      } else if (obs.type === "barrel") {
        ctx.fillStyle = "rgba(255, 209, 102, 0.2)";
        ctx.beginPath();
        ctx.arc(screenX + 6, groundY - 6, 8, 0, Math.PI * 2);
        ctx.fill();
        drawSprite(ctx, this.sprites.barrel, screenX, groundY - obs.height);
      } else if (obs.type === "flamejet") {
        // Iron floor vent grate
        ctx.fillStyle = "#262b40";
        ctx.fillRect(screenX, groundY - 3, obs.width, 3);
        ctx.fillStyle = "#ff5500";
        ctx.fillRect(screenX + 2, groundY - 2, obs.width - 4, 2);
        if (Math.sin(t * 2.8 + (obs.phase || 0)) > 0.15) {
          var fjH = obs.height + Math.round(Math.sin(t * 24) * 2);
          ctx.fillStyle = "rgba(255, 85, 0, 0.85)";
          ctx.fillRect(screenX + 1, groundY - fjH, obs.width - 2, fjH - 2);
          ctx.fillStyle = "#ffd166";
          ctx.fillRect(screenX + 3, groundY - fjH + 3, obs.width - 6, fjH - 5);
          ctx.fillStyle = "#fff5cc";
          ctx.fillRect(screenX + 5, groundY - fjH + 6, obs.width - 10, fjH - 8);
        }
      } else if (obs.type === "sawblade") {
        var baseScreenX = Math.floor((obs.baseX !== undefined ? obs.baseX : obs.x) - cameraX);
        var sawX = Math.round(baseScreenX + Math.sin(t * 3.4 + (obs.phase || 0)) * 14);
        ctx.fillStyle = "#1a1f36";
        ctx.fillRect(baseScreenX - 14, groundY - 2, 42, 2);
        var sawFrame = Math.floor(t * 18) % 2;
        drawSprite(ctx, this.sprites.saw[sawFrame], sawX, groundY - obs.height);
      } else if (obs.type === "lavageyser") {
        // Lava Vault signature hazard: volcanic magma vent + tall erupting column
        ctx.fillStyle = "#3b1212";
        ctx.fillRect(screenX, groundY - 4, obs.width, 4);
        ctx.fillStyle = "#ff4500";
        ctx.fillRect(screenX + 2, groundY - 3, obs.width - 4, 3);
        if (Math.sin(t * 2.5 + (obs.phase || 0)) > 0.05) {
          var lgH = obs.height + Math.round(Math.sin(t * 22) * 3);
          ctx.fillStyle = "rgba(255, 59, 0, 0.88)";
          ctx.fillRect(screenX + 1, groundY - lgH, obs.width - 2, lgH - 3);
          ctx.fillStyle = "#ff9e2c";
          ctx.fillRect(screenX + 4, groundY - lgH + 3, obs.width - 8, lgH - 6);
          ctx.fillStyle = "#fff3b0";
          ctx.fillRect(screenX + 6, groundY - lgH + 6, obs.width - 12, lgH - 10);
        }
      } else if (obs.type === "voidbeam") {
        // Void Realm signature hazard: ceiling void crystal emitter + pulsing purple laser (duck under!)
        var vbTop = groundY - 64;
        ctx.fillStyle = "#3b2373";
        ctx.fillRect(screenX, vbTop - 6, obs.width, 6);
        ctx.fillStyle = "#c77dff";
        ctx.fillRect(screenX + 3, vbTop - 3, obs.width - 6, 3);
        if (Math.sin(t * 2.6 + (obs.phase || 0)) > -0.05) {
          ctx.fillStyle = "rgba(157, 78, 221, 0.72)";
          ctx.fillRect(screenX + 1, vbTop, obs.width - 2, 54);
          ctx.fillStyle = "#e0aaff";
          ctx.fillRect(screenX + 4, vbTop, obs.width - 8, 54);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(screenX + 5, vbTop, 2, 54);
        }
      } else if (obs.type === "icicle") {
        // Frost Dungeon signature hazard: glowing cyan hanging stalactite that drops!
        var icy = Math.round(groundY - (obs.startAlt || 78) + (obs.dropY || 0));
        var icShake = obs.falling && !obs.landed ? 0 : Math.round(Math.sin(t * 20) * (obs.x - cameraX < 130 ? 1 : 0));
        ctx.fillStyle = "#48cae4";
        ctx.fillRect(screenX + 1 + icShake, icy, 8, 5);
        ctx.fillRect(screenX + 2 + icShake, icy + 5, 6, 5);
        ctx.fillRect(screenX + 3 + icShake, icy + 10, 4, 4);
        ctx.fillStyle = "#caf0f8";
        ctx.fillRect(screenX + 3 + icShake, icy + 1, 2, 11);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(screenX + 4 + icShake, icy + 14, 2, 2);
      } else if (obs.type === "arrowtrap") {
        // Ancient Temple signature hazard: fast golden temple dart with glowing trail!
        var ary = Math.round(groundY - (obs.altitude || 10));
        ctx.fillStyle = "rgba(255, 209, 102, 0.35)";
        ctx.fillRect(screenX + 12, ary + 1, 10, 4);
        ctx.fillStyle = "#b5651d";
        ctx.fillRect(screenX + 3, ary + 2, 10, 2);
        ctx.fillStyle = "#ffd166";
        ctx.fillRect(screenX, ary + 1, 4, 4);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(screenX, ary + 2, 2, 2);
        ctx.fillStyle = "#e63946";
        ctx.fillRect(screenX + 11, ary, 3, 2);
        ctx.fillRect(screenX + 11, ary + 4, 3, 2);
      } else if (obs.type === "portal") {
        var py = groundY - obs.height;
        var pPulse = Math.sin(t * 9) * 2;
        ctx.fillStyle = "rgba(157, 78, 221, 0.35)";
        ctx.beginPath();
        ctx.arc(screenX + 8, py + 12, 13 + pPulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#9d4edd";
        ctx.fillRect(screenX + 2, py + 2, 12, 20);
        ctx.fillStyle = "#e0aaff";
        ctx.fillRect(screenX + 4, py + 4, 8, 16);
        ctx.fillStyle = "#ffd166";
        ctx.fillRect(screenX + 6, py + 6 + Math.round(Math.sin(t * 10) * 2), 4, 10);
      }
    }
  };

  Renderer.prototype.drawMeteors = function (ctx, groundY, meteors, time) {
    for (var i = 0; i < meteors.length; i++) {
      var mt = meteors[i];
      if (mt.warn > 0) {
        ctx.fillStyle = "rgba(255, 59, 59, 0.22)";
        ctx.fillRect(Math.round(mt.x) + 3, 0, 6, groundY);
        if (Math.floor(time * 16) % 2 === 0) {
          ctx.fillStyle = "#ff3b3b";
          ctx.fillRect(Math.round(mt.x) + 1, 18, 10, 10);
          ctx.fillStyle = "#fff5cc";
          ctx.fillRect(Math.round(mt.x) + 5, 19, 2, 4);
          ctx.fillRect(Math.round(mt.x) + 5, 25, 2, 2);
        }
      } else {
        ctx.fillStyle = "rgba(255, 110, 20, 0.42)";
        ctx.beginPath();
        ctx.arc(Math.round(mt.x) + 6, Math.round(mt.y) + 4, 9, 0, Math.PI * 2);
        ctx.fill();
        drawSprite(ctx, this.sprites.meteor, Math.round(mt.x), Math.round(mt.y));
      }
    }
  };

  Renderer.prototype.drawPet = function (ctx, player, petId, time) {
    var petFrames = this.sprites.pets && this.sprites.pets[petId];
    if (!petFrames) return;
    var px = Math.round(player.screenX - 14 + Math.sin(time * 3.2) * 2);
    var py = Math.round(player.y - 6 + Math.sin(time * 5.8) * 3);
    var frame = Math.floor(time * 7) % petFrames.length;
    var auraMap = {
      wisp: "rgba(255, 140, 43, 0.28)",
      slime: "rgba(82, 214, 129, 0.3)",
      owl: "rgba(76, 201, 240, 0.28)",
      batpet: "rgba(157, 78, 221, 0.3)",
      ghost: "rgba(114, 239, 221, 0.3)",
      drake: "rgba(255, 209, 102, 0.3)",
      golempet: "rgba(255, 85, 0, 0.3)",
      fairy: "rgba(82, 214, 129, 0.3)",
      phoenix: "rgba(255, 85, 0, 0.34)",
      star: "rgba(255, 243, 176, 0.38)",
    };
    ctx.fillStyle = auraMap[petId] || "rgba(255, 209, 102, 0.25)";
    ctx.beginPath();
    ctx.arc(px + 5, py + 4, 7, 0, Math.PI * 2);
    ctx.fill();
    drawSprite(ctx, petFrames[frame], px, py);
  };

  Renderer.prototype.drawCoins = function (ctx, groundY, cameraX, coins, time) {
    var frames = this.sprites.coin;
    for (var i = 0; i < coins.length; i++) {
      var coin = coins[i];
      if (coin.collected) continue;
      var sx = Math.floor(coin.x - cameraX);
      if (sx < -12 || sx > this.virtualWidth + 12) continue;
      var bob = Math.round(Math.sin(time * 6 + coin.phase) * 1.5);
      var sy = Math.round(groundY - coin.altitude + bob);
      var fi = Math.floor(time * 7 + coin.phase) % frames.length;
      drawSprite(ctx, frames[fi], sx, sy);
    }
  };

  Renderer.prototype.drawPowerUps = function (ctx, groundY, cameraX, powerups, time) {
    var sprites = this.sprites.powerups;
    var glowColors = {
      magnet: "rgba(255, 89, 94, 0.28)",
      double: "rgba(82, 214, 129, 0.28)",
      slow: "rgba(76, 201, 240, 0.3)",
      dark: "rgba(199, 125, 255, 0.34)",
    };

    for (var i = 0; i < powerups.length; i++) {
      var pu = powerups[i];
      if (pu.collected) continue;
      var sx = Math.floor(pu.x - cameraX);
      if (sx < -14 || sx > this.virtualWidth + 14) continue;
      var bob = Math.round(Math.sin(time * 5 + pu.phase) * 2);
      var sy = Math.round(groundY - pu.altitude + bob);

      ctx.fillStyle = glowColors[pu.type] || "rgba(255,255,255,0.2)";
      ctx.beginPath();
      ctx.arc(sx + 5, sy + 5, 8, 0, Math.PI * 2);
      ctx.fill();

      var sp = sprites[pu.type];
      if (sp) drawSprite(ctx, sp, sx, sy);
    }
  };

  Renderer.prototype.drawBats = function (ctx, groundY, cameraX, obstacles, time) {
    var frames = this.sprites.bat;
    for (var i = 0; i < obstacles.length; i++) {
      var obs = obstacles[i];
      if (obs.type !== "bat") continue;
      var sx = Math.floor(obs.x - cameraX);
      if (sx + obs.width < -16 || sx > this.virtualWidth + 16) continue;

      var bob = Math.sin(time * 7 + obs.phase) * 1.4;
      var sy = Math.round(groundY - obs.altitude + bob);
      var frameIdx = Math.floor(time * 10 + obs.phase) % frames.length;
      drawSprite(ctx, frames[frameIdx], sx, sy);
    }
  };

  Renderer.prototype.drawBiomeAtmosphere = function (ctx, w, groundY, time, stage) {
    var biome = getBiomeForStage(stage);
    var atmo = (biome && biome.atmo) || "dust";
    var c1 = (biome && biome.moteColor) || "rgba(180, 195, 225, 0.24)";
    if (atmo === "snow" || atmo === "rain" || atmo === "petals" || atmo === "leaves" || atmo === "ash") {
      var fallSpd = atmo === "rain" ? 75 : (atmo === "snow" ? 30 : 22);
      var windSpd = atmo === "rain" ? 34 : (atmo === "leaves" || atmo === "petals" ? 26 : 18);
      for (var f = 0; f < 18; f++) {
        var fx = ((w - ((Math.floor(time * (windSpd + (f % 3) * 7) + f * 29)) % (w + 16))) + w) % w;
        var fy = (Math.floor(time * (fallSpd + (f % 4) * 9) + f * 23) % Math.max(40, groundY - 6));
        ctx.fillStyle = f % 2 === 0 ? c1 : (biome.floorHighlight || "#ffffff");
        ctx.globalAlpha = f % 2 === 0 ? 0.72 : 0.48;
        if (atmo === "rain") ctx.fillRect(fx, fy, 1, 5);
        else if (atmo === "leaves" || atmo === "petals") ctx.fillRect(fx, fy, 3, 2);
        else ctx.fillRect(fx, fy, f % 3 === 0 ? 2 : 1, f % 3 === 0 ? 2 : 1);
      }
      ctx.globalAlpha = 1;
    } else if (atmo === "embers" || atmo === "sparks" || atmo === "bubbles" || atmo === "ghosts") {
      for (var l = 0; l < 16; l++) {
        var lx = ((l * 23 + Math.round(Math.sin(time * 3 + l) * 6)) % w + w) % w;
        var ly = groundY - 4 - (Math.floor(time * (24 + (l % 4) * 8) + l * 19) % Math.max(60, groundY - 24));
        ctx.fillStyle = l % 2 === 0 ? (biome.pitHazard || c1) : (biome.floorHighlight || c1);
        ctx.globalAlpha = 0.65;
        ctx.fillRect(lx, ly, atmo === "ghosts" ? 3 : 2, atmo === "ghosts" ? 3 : 2);
      }
      ctx.globalAlpha = 1;
    } else if (atmo === "sand") {
      for (var s = 0; s < 16; s++) {
        var sx = (w - ((Math.floor(time * (55 + (s % 3) * 14) + s * 31)) % (w + 20)));
        var sy = 24 + ((s * 23) % Math.max(40, groundY - 28));
        ctx.fillStyle = c1;
        ctx.fillRect(sx, sy, 6, 1);
      }
    } else if (atmo === "stars" || atmo === "runes" || atmo === "void" || atmo === "gold") {
      for (var v = 0; v < 16; v++) {
        var vx = (w - ((Math.floor(time * (16 + (v % 3) * 6) + v * 37)) % (w + 16)));
        var vy = 18 + ((v * 27 + Math.round(Math.sin(time * 2.3 + v) * 5)) % Math.max(40, groundY - 34));
        ctx.fillStyle = v % 2 === 0 ? c1 : (biome.floorHighlight || "#ffd166");
        ctx.globalAlpha = 0.45 + Math.abs(Math.sin(time * 3 + v)) * 0.45;
        var sz = (atmo === "stars" && v % 4 === 0) ? 2 : (v % 3 === 0 ? 2 : 1);
        ctx.fillRect(vx, vy, sz, sz);
      }
      ctx.globalAlpha = 1;
    } else {
      for (var d = 0; d < 10; d++) {
        var dx = (w - ((Math.floor(time * 12 + d * 41)) % (w + 12)));
        var dy = 28 + ((d * 31 + Math.round(Math.sin(time * 1.6 + d) * 4)) % Math.max(40, groundY - 40));
        ctx.fillStyle = c1;
        ctx.fillRect(dx, dy, 1, 1);
      }
    }
  };

  Renderer.prototype.drawPlayer = function (ctx, player, surfaceY, skinId, shieldActive, invulnTimer, time, furyActive, stage, dashActive, onFire, guardActive) {
    if (invulnTimer > 0 && Math.floor(time * 24) % 2 === 0) {
      return;
    }

    var knightSet = window.VoidRun.Sprites.getKnightSprites(skinId);
    var sprite;
    if (!player.onGround) {
      sprite = player.vy < 0 ? knightSet.jump : knightSet.fall;
    } else if (player.crouching) {
      sprite = knightSet.duck[player.runFrame % knightSet.duck.length];
    } else {
      sprite = knightSet.run[player.runFrame % knightSet.run.length];
    }

    var drawX = Math.round(player.screenX);
    var drawY = Math.round(player.y);

    // Fading afterimage speed trail at Stage 3+ or during VOID FURY
    if ((stage >= 3 || furyActive) && player.trail && player.trail.length > 0) {
      ctx.save();
      for (var ti = 0; ti < player.trail.length; ti++) {
        var tr = player.trail[ti];
        var ghostX = drawX - (player.trail.length - ti) * 4;
        var ghostSp = !tr.onGround ? (tr.vy < 0 ? knightSet.jump : knightSet.fall) : (tr.crouch ? knightSet.duck[tr.frame % 2] : knightSet.run[tr.frame % 4]);
        ctx.globalAlpha = furyActive ? 0.14 * (ti + 1) : 0.08 * (ti + 1);
        drawSprite(ctx, ghostSp, ghostX, Math.round(tr.y));
      }
      ctx.restore();
    }

    if (player.onGround && surfaceY !== null) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
      ctx.fillRect(drawX + 2, surfaceY - 1, player.width - 4, 2);
    }

    // VOID FURY or x5 ON-FIRE blue flame aura behind knight
    if (furyActive) {
      ctx.fillStyle = Math.floor(time * 18) % 2 === 0 ? "rgba(255, 85, 0, 0.38)" : "rgba(199, 125, 255, 0.38)";
      ctx.beginPath();
      ctx.arc(drawX + 8, drawY + 8, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (onFire) {
      ctx.fillStyle = Math.floor(time * 16) % 2 === 0 ? "rgba(0, 180, 216, 0.36)" : "rgba(144, 224, 239, 0.32)";
      ctx.beginPath();
      ctx.arc(drawX + 8, drawY + 8, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // VOID DASH blazing cyan-gold sword slash arc in front of knight!
    if (dashActive) {
      ctx.save();
      ctx.strokeStyle = "#4cc9f0";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(drawX + 12, drawY + 8, 13, -1.1, 1.1);
      ctx.stroke();
      ctx.strokeStyle = "#fff5cc";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(drawX + 14, drawY + 8, 11, -0.9, 0.9);
      ctx.stroke();
      ctx.restore();
    }

    // Apply subtle Squash & Stretch anchored at the knight's feet!
    var sw = Math.round(player.width * (player.scaleX || 1));
    var sh = Math.round(player.height * (player.scaleY || 1));
    var sx = Math.round(drawX + (player.width - sw) / 2);
    var sy = Math.round(drawY + (player.height - sh));
    ctx.drawImage(sprite, sx, sy, sw, sh);

    if (shieldActive) {
      ctx.strokeStyle = "rgba(76, 201, 240, 0.8)";
      ctx.lineWidth = 1;
      if (player.crouching && player.onGround) {
        ctx.strokeRect(drawX - 1.5, drawY + 5.5, player.width + 3, 11);
      } else {
        ctx.strokeRect(drawX - 1.5, drawY - 1.5, player.width + 3, player.height + 3);
      }
    }

    // AEGIS GUARD (Left Swipe): glowing golden-cyan protective dome overhead & in front!
    if (guardActive) {
      var gPulse = 0.72 + Math.sin(time * 18) * 0.22;
      ctx.save();
      ctx.fillStyle = "rgba(76, 201, 240, " + (0.24 * gPulse).toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(drawX + 8, drawY + 8, 13, 0, Math.PI * 2);
      ctx.fill();
      // Overhead & front royal gold-cyan energy rim
      ctx.strokeStyle = "rgba(255, 209, 102, " + gPulse.toFixed(2) + ")";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(drawX + 8, drawY + 8, 13, -Math.PI * 0.95, Math.PI * 0.35);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(drawX + 8, drawY + 8, 11.5, -Math.PI * 0.85, Math.PI * 0.25);
      ctx.stroke();
      ctx.restore();
    }
  };

  Renderer.prototype.drawParticles = function (ctx, cameraX, particles) {
    for (var i = 0; i < particles.length; i++) {
      var pt = particles[i];
      var sx = pt.worldSpace ? Math.round(pt.x - cameraX) : Math.round(pt.x);
      var sy = Math.round(pt.y);
      ctx.fillStyle = pt.color;
      ctx.fillRect(sx, sy, pt.size, pt.size);
    }
  };

  Renderer.prototype.drawPopups = function (ctx, popups) {
    if (popups.length === 0) return;
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center";
    for (var i = 0; i < popups.length; i++) {
      var p = popups[i];
      ctx.fillStyle = "#090b16";
      ctx.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
    }
  };

  Renderer.prototype.drawBossAndChest = function (ctx, w, groundY, cameraX, boss, time) {
    if (!boss) return;

    // Draw TALL Dark Tower with Animated Opening Gates & Balcony Princess (1000-Point Climax!)
    if (boss.tower) {
      var tw = boss.tower;
      var tx = Math.floor(tw.x - cameraX);
      if (tx < w + 24 && tx + 76 > -24) {
        var towerW = 74;
        var towerH = 196; // Towering tall gothic keep filling the vertical screen!
        var ty = groundY - towerH;

        // Main towering stone keep body
        ctx.fillStyle = "#160e29";
        ctx.fillRect(tx, ty, towerW, towerH);
        ctx.fillStyle = "#2b1c4f";
        ctx.fillRect(tx + 2, ty + 2, towerW - 4, towerH - 2);
        // Left highlight & right shadow for 3D depth
        ctx.fillStyle = "#48327a";
        ctx.fillRect(tx + 2, ty + 2, 4, towerH - 2);
        ctx.fillStyle = "#120a21";
        ctx.fillRect(tx + towerW - 6, ty + 2, 4, towerH - 2);

        // Stone brick courses all the way up the tall tower
        ctx.fillStyle = "#1b1033";
        for (var sy = ty + 14; sy < groundY - 36; sy += 12) {
          ctx.fillRect(tx + 2, sy, towerW - 4, 1);
        }

        // Tall turret battlements (crenellations) at top
        ctx.fillStyle = "#5f4c8c";
        for (var cx = 0; cx < towerW; cx += 14) {
          ctx.fillRect(tx + cx - 1, ty - 7, 9, 9);
          ctx.fillStyle = "#866ec2";
          ctx.fillRect(tx + cx - 1, ty - 7, 9, 2);
          ctx.fillStyle = "#5f4c8c";
        }

        // Royal crimson banners hanging on tower walls
        ctx.fillStyle = "#c92a54";
        ctx.fillRect(tx + 9, ty + 24, 7, 26);
        ctx.fillRect(tx + towerW - 16, ty + 24, 7, 26);
        ctx.fillStyle = "#ffd166";
        ctx.fillRect(tx + 11, ty + 28, 3, 14);
        ctx.fillRect(tx + towerW - 14, ty + 28, 3, 14);

        // High Tower Balcony Window with Current Tower's Captive / Relic!
        var balY = ty + 62;
        ctx.fillStyle = "#0e071c";
        ctx.fillRect(tx + 23, balY, 28, 28);
        ctx.fillStyle = "rgba(255, 209, 102, 0.22)";
        ctx.fillRect(tx + 25, balY + 2, 24, 24);
        var isPrincessTower = !tw.relic || tw.relic.id === "princess";
        if (isPrincessTower) {
          var pFrame = Math.floor(time * 5) % 2;
          drawSprite(ctx, this.sprites.princess[pFrame], tx + 30, balY + 12);
        } else {
          // Glowing arcane aura + current tower's unique relic/captive icon!
          var rBob = Math.round(Math.sin(time * 5.5) * 2);
          ctx.save();
          ctx.fillStyle = "rgba(157, 78, 221, 0.35)";
          ctx.beginPath();
          ctx.arc(tx + 37, balY + 14 + rBob, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = "14px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "#ffffff";
          ctx.fillText(tw.relic.icon, tx + 37, balY + 15 + rBob);
          ctx.restore();
        }
        // Balcony stone railing
        ctx.fillStyle = "#7b66ad";
        ctx.fillRect(tx + 20, balY + 26, 34, 4);
        ctx.fillStyle = "#3b2373";
        ctx.fillRect(tx + 22, balY + 30, 30, 3);
        // Floating indicator above balcony (Pink heart for Princess, golden starlight for other relics!)
        var hy = balY - 9 + Math.round(Math.sin(time * 6) * 2);
        if (isPrincessTower) {
          ctx.fillStyle = "#ff5992";
          ctx.fillRect(tx + 34, hy, 2, 2);
          ctx.fillRect(tx + 38, hy, 2, 2);
          ctx.fillRect(tx + 33, hy + 1, 8, 2);
          ctx.fillRect(tx + 34, hy + 3, 6, 1);
          ctx.fillRect(tx + 36, hy + 4, 2, 1);
        } else {
          ctx.fillStyle = "#ffd166";
          ctx.fillRect(tx + 36, hy - 1, 2, 6);
          ctx.fillRect(tx + 34, hy + 1, 6, 2);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(tx + 36, hy + 1, 2, 2);
        }

        // Mid-tower glowing gothic windows
        ctx.fillStyle = "#ff9e2c";
        ctx.fillRect(tx + 12, ty + 106, 6, 12);
        ctx.fillRect(tx + towerW - 18, ty + 106, 6, 12);
        ctx.fillStyle = "#ffd166";
        ctx.fillRect(tx + 13, ty + 108, 4, 8);
        ctx.fillRect(tx + towerW - 17, ty + 108, 4, 8);

        // GIANT TOWER GATES at ground level (smoothly slide/swing open via tw.gateOpen 0..1!)
        var gateX = tx + 17;
        var gateY = groundY - 38;
        var gateW = 40;
        var gateH = 38;
        var openPx = Math.round((tw.gateOpen || 0) * (gateW / 2 - 2));

        // Stone archway frame
        ctx.fillStyle = "#5f4c8c";
        ctx.fillRect(gateX - 4, gateY - 4, gateW + 8, gateH + 4);
        // Glowing golden interior revealed as gates open!
        ctx.fillStyle = "#140a24";
        ctx.fillRect(gateX, gateY, gateW, gateH);
        if (openPx > 1) {
          ctx.fillStyle = "rgba(255, 209, 102, " + (0.28 + tw.gateOpen * 0.45).toFixed(2) + ")";
          ctx.fillRect(gateX + gateW / 2 - openPx, gateY + 2, openPx * 2, gateH - 2);
          ctx.fillStyle = "#fff3b0";
          ctx.fillRect(gateX + gateW / 2 - Math.max(1, Math.floor(openPx * 0.45)), gateY + 6, Math.max(2, Math.floor(openPx * 0.9)), gateH - 6);
        }

        // Left & Right heavy wooden iron-bound gate doors
        var doorW = Math.max(2, gateW / 2 - openPx);
        ctx.fillStyle = "#4d2c1b";
        ctx.fillRect(gateX, gateY, doorW, gateH);
        ctx.fillRect(gateX + gateW - doorW, gateY, doorW, gateH);
        // Iron bands on doors
        ctx.fillStyle = "#262b3d";
        ctx.fillRect(gateX, gateY + 8, doorW, 3);
        ctx.fillRect(gateX, gateY + 24, doorW, 3);
        ctx.fillRect(gateX + gateW - doorW, gateY + 8, doorW, 3);
        ctx.fillRect(gateX + gateW - doorW, gateY + 24, doorW, 3);
      }
    }

    // Draw Treasure Chest reward if present
    if (boss.chest && !boss.chest.collected) {
      var cx = Math.floor(boss.chest.x - cameraX);
      if (cx > -20 && cx < w + 20) {
        var cy = groundY - 12;
        ctx.fillStyle = "rgba(255, 209, 102, 0.25)";
        ctx.beginPath();
        ctx.arc(cx + 7, cy + 6, 11, 0, Math.PI * 2);
        ctx.fill();
        drawSprite(ctx, this.sprites.chest, cx, cy);
      }
    }

    // Draw MASSIVE 3.5x Biome Boss (Crimson Dragon / Lava Golem / Void Eye) towering on the right side
    if (boss.active) {
      var bType = boss.type || "dragon";
      var hover = Math.round(Math.sin(time * (bType === "golem" ? 3.2 : 4.5)) * (bType === "golem" ? 3 : 6));
      var dw = 84;
      var dh = 56;
      var dx = w - 76;
      var dy = groundY - (bType === "golem" ? 84 : 96) + hover;
      var dFrame = Math.floor(time * 5.5) % 2;

      var tFn = window.VoidRun.I18N ? window.VoidRun.I18N.t : function (k) { return k; };
      var isEnB = window.VoidRun.I18N && window.VoidRun.I18N.getLang() === "en";
      var bDef = boss.def || null;
      var bossSprites = (bDef && window.VoidRun.Sprites.getBossSprites)
        ? window.VoidRun.Sprites.getBossSprites(bDef)
        : (this.sprites[bType] || this.sprites.dragon);
      var bossLabel = bDef
        ? (isEnB ? bDef.nameEn : bDef.nameTr)
        : (tFn("boss_" + bType) || tFn("boss_dragon"));
      var auraOuter = (bDef && bDef.auraOuter) || "rgba(230, 57, 70, 0.18)";
      var auraInner = (bDef && bDef.auraInner) || "rgba(255, 130, 30, 0.24)";
      var barCol = (bDef && bDef.barColor) || (bType === "voideye" ? "#c77dff" : "#ff5514");

      // Multi-layered pulsing boss aura
      var pulse = Math.sin(time * 8) * 3;
      ctx.fillStyle = boss.hitFlash > 0 ? "rgba(255, 255, 255, 0.55)" : auraOuter;
      ctx.beginPath();
      ctx.arc(dx + dw * 0.46, dy + dh * 0.52, 44 + pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = boss.hitFlash > 0 ? "rgba(255, 220, 100, 0.65)" : auraInner;
      ctx.beginPath();
      ctx.arc(dx + dw * 0.44, dy + dh * 0.5, 28 + pulse * 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Blazing jaw/eye charge glow when telegraphing an attack
      if (boss.warningTimer > 0) {
        ctx.fillStyle = Math.floor(time * 20) % 2 === 0 ? "rgba(255, 225, 100, 0.72)" : "rgba(255, 90, 20, 0.62)";
        ctx.beginPath();
        ctx.arc(dx + 10, dy + 31, 10, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bossSprites[dFrame], dx, dy, dw, dh);

      // Wide Boss Health / Survival Bar + Biome Boss Name right above the giant boss
      var pct = Math.max(0, Math.min(1, boss.timer / window.VoidRun.CONFIG.BOSS_DURATION));
      var barX = w - 74;
      var barY = dy - 10;
      var barW = 68;
      ctx.font = "bold 6px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#090b16";
      ctx.fillText(bossLabel, barX + barW / 2 + 1, barY - 2);
      ctx.fillStyle = bType === "voideye" ? "#e0aaff" : "#ffd166";
      ctx.fillText(bossLabel, barX + barW / 2, barY - 3);

      ctx.fillStyle = "#14070a";
      ctx.fillRect(barX - 1, barY - 1, barW + 2, 6);
      ctx.fillStyle = "#4d191f";
      ctx.fillRect(barX, barY, barW, 4);
      ctx.fillStyle = barCol;
      ctx.fillRect(barX, barY, Math.round(barW * pct), 4);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(barX, barY, Math.round(barW * pct), 1);

      // Telegraphed lane danger sightline + "!" before projectile launches
      if (boss.warningTimer > 0 && boss.warningLane) {
        var wy = boss.warningLane === "high" ? groundY - 18 : groundY - 10;
        ctx.fillStyle = bType === "voideye" ? "rgba(199, 125, 255, 0.25)" : "rgba(255, 59, 59, 0.22)";
        ctx.fillRect(0, wy - 2, w - 16, 4);
        if (Math.floor(time * 16) % 2 === 0) {
          ctx.fillStyle = bType === "voideye" ? "#c77dff" : "#ff3b3b";
          ctx.fillRect(w - 16, wy - 5, 12, 11);
          ctx.fillStyle = "#fff5cc";
          ctx.fillRect(w - 11, wy - 3, 2, 4);
          ctx.fillRect(w - 11, wy + 2, 2, 2);
        }
      }
    }

    // Draw flying Boss Projectiles (Unique visuals per Boss: Fireball, Magma Shockwave, Wavy Void Orb, Ice Spear, Shadow Slash & Golden Counter Orb!)
    if (boss.fireballs && boss.fireballs.length > 0) {
      var fFrames = this.sprites.fireball;
      for (var i = 0; i < boss.fireballs.length; i++) {
        var fb = boss.fireballs[i];
        var fx = Math.round(fb.x);
        var fy = Math.round(groundY - fb.altitude);
        if (fb.isReflectable) {
          ctx.fillStyle = "rgba(255, 209, 102, 0.45)";
          ctx.beginPath();
          ctx.arc(fx + 6, fy + 5, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.drawImage(this.sprites.orbGold, fx, fy - 1, 12, 12);
        } else if (fb.kind === "shockwave") {
          // Lava Golem: blazing magma ground wave
          ctx.fillStyle = "rgba(255, 85, 0, 0.45)";
          ctx.fillRect(fx - 2, groundY - 13, 18, 13);
          ctx.fillStyle = "#ff5500";
          ctx.fillRect(fx, groundY - 11, 14, 11);
          ctx.fillStyle = "#ffd166";
          ctx.fillRect(fx + 2, groundY - 9, 10, 6);
          ctx.fillStyle = "#fff5cc";
          ctx.fillRect(fx + 4, groundY - 7, 6, 3);
        } else if (fb.kind === "ice") {
          // Frost Giant: razor-sharp glowing ice spear
          ctx.fillStyle = "rgba(76, 201, 240, 0.4)";
          ctx.fillRect(fx - 2, fy + 1, 18, 8);
          ctx.fillStyle = "#4cc9f0";
          ctx.fillRect(fx, fy + 2, 14, 6);
          ctx.fillStyle = "#caf0f8";
          ctx.fillRect(fx - 2, fy + 4, 14, 2);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(fx - 3, fy + 4, 4, 2);
        } else if (fb.kind === "slash") {
          // Shadow King: royal purple-gold crescent wave
          ctx.save();
          ctx.strokeStyle = "#ffd166";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(fx + 8, fy + 5, 8, Math.PI * 0.65, Math.PI * 1.35);
          ctx.stroke();
          ctx.strokeStyle = "#c77dff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(fx + 10, fy + 5, 7, Math.PI * 0.7, Math.PI * 1.3);
          ctx.stroke();
          ctx.restore();
        } else if (fb.kind === "void") {
          ctx.fillStyle = "rgba(199, 125, 255, 0.38)";
          ctx.beginPath();
          ctx.arc(fx + 7, fy + 5, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.drawImage(this.sprites.orbVoid, fx - 2, fy - 2, 16, 12);
        } else {
          var fi = Math.floor(time * 14 + i) % 2;
          ctx.fillStyle = "rgba(255, 110, 20, 0.35)";
          ctx.beginPath();
          ctx.arc(fx + 7, fy + 5, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.drawImage(fFrames[fi], fx - 2, fy - 2, 16, 12);
        }
      }
    }

    // Draw reflected Golden Counter Orbs flying back into the Boss!
    if (boss.reflectedOrbs && boss.reflectedOrbs.length > 0) {
      for (var ro = 0; ro < boss.reflectedOrbs.length; ro++) {
        var orb = boss.reflectedOrbs[ro];
        ctx.fillStyle = "rgba(255, 235, 120, 0.6)";
        ctx.beginPath();
        ctx.arc(Math.round(orb.x), Math.round(orb.y), 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(this.sprites.orbGold, Math.round(orb.x) - 6, Math.round(orb.y) - 6, 12, 12);
      }
    }
  };

  return Renderer;
})();
