// VOIDRUN - Stage-Scaled Procedural Obstacle, Coin, Power-Up & Close-Call Manager

window.VoidRun = window.VoidRun || {};

window.VoidRun.Obstacles = (function () {
  var POWERUP_TYPES = ["magnet", "double", "slow", "dark"];

  function ObstacleManager() {
    this.items = [];
    this.coins = [];
    this.powerups = [];
    this.nextSpawnX = 0;
    this.lastType = null;
    this.sameTypeStreak = 0;
    this.obstaclesSincePowerup = 0;
  }

  ObstacleManager.prototype.reset = function () {
    this.items = [];
    this.coins = [];
    this.powerups = [];
    this.nextSpawnX = window.VoidRun.CONFIG.INITIAL_GRACE_DISTANCE;
    this.lastType = null;
    this.sameTypeStreak = 0;
    this.obstaclesSincePowerup = 0;
  };

  ObstacleManager.prototype.update = function (dt, cameraX, virtualWidth, speed, stage, onCrumbleFall, pauseSpawning) {
    var cfg = window.VoidRun.CONFIG;
    var batSpeed = cfg.BAT_BASE_SPEED + Math.min(34, (stage - 1) * 5);

    for (var i = 0; i < this.items.length; i++) {
      var obs = this.items[i];

      if (obs.type === "bat") {
        if (obs.x < cameraX + virtualWidth + 60) {
          obs.x -= batSpeed * dt;
        }
      } else if (obs.type === "skeleton") {
        if (obs.x < cameraX + virtualWidth + 40) {
          obs.x -= 22 * dt;
        }
      } else if (obs.type === "icicle") {
        var playerWorldX = cameraX + cfg.PLAYER_SCREEN_X + 8;
        if (!obs.falling && obs.x - playerWorldX < 88) {
          obs.falling = true;
        }
        if (obs.falling && !obs.landed) {
          obs.fallVy = (obs.fallVy || 0) + 520 * dt;
          obs.dropY = (obs.dropY || 0) + obs.fallVy * dt;
          if (obs.dropY >= obs.maxDrop) {
            obs.dropY = obs.maxDrop;
            obs.landed = true;
          }
        }
      } else if (obs.type === "arrowtrap") {
        if (obs.x < cameraX + virtualWidth + 40) {
          obs.x -= 82 * dt;
        }
      } else if (obs.type === "crumble") {
        for (var t = 0; t < obs.tiles.length; t++) {
          var tile = obs.tiles[t];
          if (tile.triggered && !tile.fallen) {
            tile.timer -= dt;
            if (tile.timer <= 0) {
              tile.fallen = true;
              if (onCrumbleFall) onCrumbleFall(tile.x + tile.width / 2);
            }
          }
          if (tile.fallen && tile.fallOffset < cfg.GROUND_HEIGHT + 24) {
            tile.fallVy += 520 * dt;
            tile.fallOffset += tile.fallVy * dt;
          }
        }
      }
    }

    while (this.items.length > 0 && this.items[0].x + this.items[0].width < cameraX - 80) {
      this.items.shift();
    }
    while (this.coins.length > 0 && this.coins[0].x < cameraX - 40) {
      this.coins.shift();
    }
    while (this.powerups.length > 0 && this.powerups[0].x < cameraX - 40) {
      this.powerups.shift();
    }

    if (pauseSpawning) {
      // Keep nextSpawnX comfortably ahead so obstacles resume cleanly after boss wave
      this.nextSpawnX = Math.max(this.nextSpawnX, cameraX + virtualWidth + 130);
      return;
    }

    var spawnHorizon = cameraX + virtualWidth + 150;
    while (this.nextSpawnX < spawnHorizon) {
      this.spawnNext(speed, stage);
    }
  };

  ObstacleManager.prototype.clearNear = function (cameraX, rangeAhead, keepVisiblePits) {
    var safeEnd = cameraX + rangeAhead;
    this.items = this.items.filter(function (obs) {
      if (keepVisiblePits && (obs.type === "pit" || obs.type === "crumble") && obs.x + obs.width > cameraX - 20) {
        return true;
      }
      return obs.x > safeEnd;
    });
    this.nextSpawnX = Math.max(this.nextSpawnX, safeEnd + 60);
  };

  ObstacleManager.prototype.spawnNext = function (speed, stage) {
    var cfg = window.VoidRun.CONFIG;
    var airTime = (2 * Math.abs(cfg.JUMP_VELOCITY)) / cfg.GRAVITY;
    var jumpDistance = speed * airTime;
    var stageFactor = Math.min(1, (stage - 1) / 6);

    var pool = ["spike", "pit", "block", "bat", "spring", "barrel", "skeleton"];
    if (stage >= 2) {
      pool.push("pendulum");
      pool.push("flamejet");
      pool.push("sawblade");
    }
    if (stage >= 3) pool.push("crumble");
    // Biome-specific signature hazard from the 25-biome catalog!
    var curBiome = cfg.getBiomeForStage ? cfg.getBiomeForStage(stage) : null;
    if (curBiome && curBiome.hazard) {
      pool.push(curBiome.hazard);
      pool.push(curBiome.hazard);
    }

    // Rare glowing Void Portal (Bonus Treasure Realm!) from Stage 2+
    var spawnPortal = stage >= 2 && Math.random() < 0.055;

    var type = pool[Math.floor(Math.random() * pool.length)];
    if (this.sameTypeStreak >= 2 && type === this.lastType) {
      var alternatives = pool.filter(function (p) {
        return p !== type;
      });
      type = alternatives[Math.floor(Math.random() * alternatives.length)];
    }

    if (type === this.lastType) {
      this.sameTypeStreak += 1;
    } else {
      this.lastType = type;
      this.sameTypeStreak = 1;
    }

    var obstacle;
    var spawnX = Math.round(this.nextSpawnX);

    if (type === "spike") {
      var allowDouble = stage >= 2 && jumpDistance > 88;
      var count = allowDouble && Math.random() < 0.25 + stageFactor * 0.4 ? 2 : 1;
      obstacle = {
        type: "spike",
        x: spawnX,
        width: count * cfg.SPIKE_WIDTH,
        height: cfg.SPIKE_HEIGHT,
        count: count,
        cleared: false,
      };
      if (Math.random() < 0.65) {
        this.coins.push({
          x: spawnX + Math.floor(obstacle.width / 2) - 4,
          altitude: 34,
          collected: false,
          phase: Math.random() * Math.PI * 2,
        });
      }
    } else if (type === "pit") {
      var maxFairPit = Math.min(cfg.MAX_PIT_WIDTH, Math.floor(jumpDistance * (0.4 + stageFactor * 0.06)));
      var pitWidth =
        cfg.MIN_PIT_WIDTH +
        Math.floor(Math.random() * Math.max(1, maxFairPit - cfg.MIN_PIT_WIDTH + 1));
      obstacle = {
        type: "pit",
        x: spawnX,
        width: pitWidth,
        height: cfg.GROUND_HEIGHT,
        cleared: false,
      };
      if (Math.random() < 0.6) {
        this.coins.push({
          x: spawnX + Math.floor(pitWidth / 2) - 4,
          altitude: 32,
          collected: false,
          phase: Math.random() * Math.PI * 2,
        });
      }
    } else if (type === "block") {
      var blockWidth = 34 + Math.floor(Math.random() * 26);
      obstacle = {
        type: "block",
        x: spawnX,
        width: blockWidth,
        height: cfg.BLOCK_HEIGHT,
        cleared: false,
      };
      if (Math.random() < 0.72) {
        this.coins.push({
          x: spawnX + Math.floor(blockWidth / 2) - 4,
          altitude: cfg.BLOCK_HEIGHT + 12,
          collected: false,
          phase: Math.random() * Math.PI * 2,
        });
      }
    } else if (type === "bat") {
      var isHigh = Math.random() < 0.6;
      obstacle = {
        type: "bat",
        x: spawnX,
        width: cfg.BAT_WIDTH,
        height: cfg.BAT_HEIGHT,
        altitude: isHigh ? 19 : 13,
        isHigh: isHigh,
        phase: Math.random() * Math.PI * 2,
        cleared: false,
        duckedUnder: false,
      };
      if (isHigh && Math.random() < 0.55) {
        this.coins.push({
          x: spawnX + 3,
          altitude: 8,
          collected: false,
          phase: Math.random() * Math.PI * 2,
        });
      }
    } else if (type === "spring") {
      obstacle = {
        type: "spring",
        x: spawnX,
        width: 16,
        height: 6,
        triggered: false,
        cleared: false,
      };
      // High bonus arc of 5 golden coins rewarding the Spring Rune super-jump!
      for (var sc = 0; sc < 5; sc++) {
        var arcH = 44 + Math.round(Math.sin((sc / 4) * Math.PI) * 32);
        this.coins.push({
          x: spawnX + 18 + sc * 14,
          altitude: arcH,
          collected: false,
          phase: sc * 0.5,
        });
      }
    } else if (type === "pendulum") {
      obstacle = {
        type: "pendulum",
        x: spawnX + 12,
        width: 24,
        height: 10,
        armLen: 49,
        pivotOffset: 62,
        phase: Math.random() * Math.PI * 2,
        cleared: false,
      };
      if (Math.random() < 0.6) {
        this.coins.push({
          x: spawnX + 8,
          altitude: 10,
          collected: false,
          phase: Math.random() * Math.PI * 2,
        });
      }
    } else if (type === "skeleton") {
      obstacle = {
        type: "skeleton",
        x: spawnX,
        width: 12,
        height: 16,
        cleared: false,
      };
    } else if (type === "barrel") {
      obstacle = {
        type: "barrel",
        x: spawnX,
        width: 12,
        height: 12,
        cleared: false,
      };
    } else if (type === "flamejet") {
      obstacle = {
        type: "flamejet",
        x: spawnX,
        width: 14,
        height: 22,
        phase: Math.random() * Math.PI * 2,
        cleared: false,
      };
    } else if (type === "sawblade") {
      obstacle = {
        type: "sawblade",
        x: spawnX,
        baseX: spawnX,
        width: 14,
        height: 14,
        phase: Math.random() * Math.PI * 2,
        cleared: false,
      };
    } else if (type === "lavageyser") {
      obstacle = {
        type: "lavageyser",
        x: spawnX,
        width: 16,
        height: 30,
        phase: Math.random() * Math.PI * 2,
        cleared: false,
      };
    } else if (type === "voidbeam") {
      obstacle = {
        type: "voidbeam",
        x: spawnX,
        width: 12,
        height: 54,
        phase: Math.random() * Math.PI * 2,
        cleared: false,
      };
    } else if (type === "icicle") {
      obstacle = {
        type: "icicle",
        x: spawnX,
        width: 10,
        height: 16,
        startAlt: 78,
        dropY: 0,
        maxDrop: 62,
        fallVy: 0,
        falling: false,
        landed: false,
        cleared: false,
      };
    } else if (type === "arrowtrap") {
      var highArrow = Math.random() < 0.5;
      obstacle = {
        type: "arrowtrap",
        x: spawnX + 26,
        width: 14,
        height: 6,
        altitude: highArrow ? 18 : 9,
        isHigh: highArrow,
        cleared: false,
      };
    } else {
      var tileCount = stage >= 4 && Math.random() < 0.55 ? 3 : 2;
      var tileW = cfg.CRUMBLE_TILE_WIDTH;
      var crumbleDelay = Math.max(0.15, cfg.CRUMBLE_DELAY - (stage - 3) * 0.015);
      var tiles = [];
      for (var t = 0; t < tileCount; t++) {
        tiles.push({
          x: spawnX + t * tileW,
          width: tileW,
          triggered: false,
          fallen: false,
          timer: crumbleDelay,
          fallOffset: 0,
          fallVy: 0,
        });
      }
      obstacle = {
        type: "crumble",
        x: spawnX,
        width: tileCount * tileW,
        height: cfg.GROUND_HEIGHT,
        tiles: tiles,
        cleared: false,
      };
      if (Math.random() < 0.65) {
        this.coins.push({
          x: spawnX + Math.floor(obstacle.width / 2) - 4,
          altitude: 16,
          collected: false,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    this.items.push(obstacle);

    if (spawnPortal) {
      this.items.push({
        type: "portal",
        x: Math.round(obstacle.x + obstacle.width + 42),
        width: 16,
        height: 24,
        entered: false,
        cleared: true,
      });
    }

    var minGap = Math.round(jumpDistance * (0.96 - stageFactor * 0.14) + Math.max(22, 36 - (stage - 1) * 3));
    if (type === "bat") minGap += 14;
    var extraVariance = Math.round(Math.max(16, 46 - (stage - 1) * 5));
    var gap = minGap + Math.floor(Math.random() * extraVariance);

    // Spawn a Power-Up every 5-7 obstacles in the safe middle of the runway gap
    this.obstaclesSincePowerup += 1;
    if (this.obstaclesSincePowerup >= 5 && Math.random() < 0.45) {
      this.obstaclesSincePowerup = 0;
      var pType = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
      this.powerups.push({
        type: pType,
        x: Math.round(obstacle.x + obstacle.width + gap * 0.5) - 5,
        altitude: 24,
        collected: false,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.nextSpawnX = obstacle.x + obstacle.width + gap;
  };

  // Pull nearby coins toward knight when Magnet power-up or Ember Wisp pet is active
  ObstacleManager.prototype.pullCoinsToward = function (dt, targetWorldX, targetY, groundY, radius) {
    var maxDist = radius || 105;
    for (var i = 0; i < this.coins.length; i++) {
      var coin = this.coins[i];
      if (coin.collected) continue;
      var cy = groundY - coin.altitude;
      var dx = targetWorldX - coin.x;
      var dy = targetY - cy;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < maxDist && dist > 1) {
        var pull = (maxDist >= 90 ? 240 : 175) * dt;
        coin.x += (dx / dist) * pull;
        var nextY = cy + (dy / dist) * pull;
        coin.altitude = groundY - nextY;
      }
    }
  };

  ObstacleManager.prototype.checkSpringPad = function (hitbox, player, groundY) {
    for (var i = 0; i < this.items.length; i++) {
      var obs = this.items[i];
      if (obs.type !== "spring" || obs.triggered) continue;
      var sy = groundY - obs.height;
      if (
        player.vy >= -20 &&
        hitbox.x < obs.x + obs.width + 2 &&
        hitbox.x + hitbox.width > obs.x - 2 &&
        hitbox.y + hitbox.height >= sy - 2 &&
        hitbox.y < groundY
      ) {
        obs.triggered = true;
        return obs;
      }
    }
    return null;
  };

  function getPendulumBlade(obs, groundY, animTime) {
    var pivotY = groundY - (obs.pivotOffset || 62);
    var armLen = obs.armLen || 49;
    var angle = Math.sin(animTime * 2.8 + (obs.phase || 0)) * 0.36;
    var bx = obs.x + Math.sin(angle) * armLen;
    var by = pivotY + Math.cos(angle) * armLen;
    return { x: bx - 8, y: by - 5, width: 16, height: 10, cx: bx, cy: by, pivotY: pivotY };
  }

  // Mario-style stomp on Skeletons & smashable Treasure Barrels!
  ObstacleManager.prototype.checkStompAndBarrel = function (hitbox, player, groundY) {
    var hits = [];
    for (var i = this.items.length - 1; i >= 0; i--) {
      var obs = this.items[i];
      if (obs.type === "barrel") {
        var by = groundY - obs.height;
        if (hitbox.x < obs.x + obs.width + 2 && hitbox.x + hitbox.width > obs.x - 2 && hitbox.y < by + obs.height && hitbox.y + hitbox.height > by - 2) {
          hits.push({ kind: "barrel", x: obs.x + 6, y: by + 6 });
          this.items.splice(i, 1);
        }
      } else if (obs.type === "skeleton") {
        var sy = groundY - obs.height;
        var prevBottom = player.prevY + player.height;
        if (
          player.vy > 0 &&
          prevBottom <= sy + 8 &&
          hitbox.x < obs.x + obs.width + 2 &&
          hitbox.x + hitbox.width > obs.x - 2 &&
          hitbox.y + hitbox.height >= sy &&
          hitbox.y < sy + obs.height
        ) {
          hits.push({ kind: "stomp", x: obs.x + 6, y: sy + 6 });
          this.items.splice(i, 1);
        }
      }
    }
    return hits;
  };

  ObstacleManager.prototype.checkPortal = function (hitbox, groundY) {
    for (var i = this.items.length - 1; i >= 0; i--) {
      var obs = this.items[i];
      if (obs.type !== "portal" || obs.entered) continue;
      var py = groundY - obs.height;
      if (hitbox.x < obs.x + obs.width && hitbox.x + hitbox.width > obs.x && hitbox.y < py + obs.height && hitbox.y + hitbox.height > py) {
        obs.entered = true;
        this.items.splice(i, 1);
        return true;
      }
    }
    return false;
  };

  // Shield Blast: destroys all hazardous obstacles within range when Shield absorbs a hit!
  ObstacleManager.prototype.smashNear = function (cameraX, rangeAhead, groundY) {
    var destroyed = [];
    var safeEnd = cameraX + rangeAhead;
    for (var i = this.items.length - 1; i >= 0; i--) {
      var obs = this.items[i];
      if (obs.x > cameraX - 20 && obs.x < safeEnd && obs.type !== "pit" && obs.type !== "crumble" && obs.type !== "spring" && obs.type !== "portal") {
        destroyed.push({ x: obs.x + obs.width / 2, y: groundY - 12, type: obs.type });
        this.items.splice(i, 1);
      }
    }
    return destroyed;
  };

  ObstacleManager.prototype.collectCoins = function (hitbox, groundY) {
    var size = window.VoidRun.CONFIG.COIN_SIZE;
    var collected = [];
    for (var i = 0; i < this.coins.length; i++) {
      var coin = this.coins[i];
      if (coin.collected) continue;
      var cy = groundY - coin.altitude;
      if (
        hitbox.x < coin.x + size &&
        hitbox.x + hitbox.width > coin.x &&
        hitbox.y < cy + size &&
        hitbox.y + hitbox.height > cy
      ) {
        coin.collected = true;
        collected.push({ x: coin.x + 4, y: cy + 4 });
      }
    }
    return collected;
  };

  ObstacleManager.prototype.collectPowerUps = function (hitbox, groundY) {
    var size = window.VoidRun.CONFIG.POWERUP_SIZE;
    var collected = [];
    for (var i = 0; i < this.powerups.length; i++) {
      var pu = this.powerups[i];
      if (pu.collected) continue;
      var py = groundY - pu.altitude;
      if (
        hitbox.x < pu.x + size &&
        hitbox.x + hitbox.width > pu.x &&
        hitbox.y < py + size &&
        hitbox.y + hitbox.height > py
      ) {
        pu.collected = true;
        collected.push({ type: pu.type, x: pu.x + 5, y: py + 5 });
      }
    }
    return collected;
  };

  // Detects clutch dodges (close-call jump over spikes/low bats, or ducking cleanly under high bats)
  ObstacleManager.prototype.checkStyleEvents = function (cameraX, player, groundY) {
    var playerWorldX = cameraX + player.screenX;
    var events = [];

    for (var i = 0; i < this.items.length; i++) {
      var obs = this.items[i];
      if (obs.cleared) continue;

      // Mark if player was crouched while passing under a high bat or pendulum axe
      if (((obs.type === "bat" && obs.isHigh) || obs.type === "pendulum") && player.crouching && player.onGround) {
        if (playerWorldX + player.width > obs.x - 10 && playerWorldX < obs.x + obs.width + 10) {
          obs.duckedUnder = true;
        }
      }

      // Once obstacle passes cleanly behind the knight
      if (obs.x + obs.width < playerWorldX + 2) {
        obs.cleared = true;
        var tFn = window.VoidRun.I18N ? window.VoidRun.I18N.t : function (k) { return k; };
        if (((obs.type === "bat" && obs.isHigh) || obs.type === "pendulum") && obs.duckedUnder) {
          events.push({ kind: "duckBat", bonus: 15, label: tFn("pop_duck") });
        } else if (obs.type === "spike" || (obs.type === "bat" && !obs.isHigh)) {
          var clearance = groundY - (player.y + player.height);
          if (clearance >= 1 && clearance <= 26) {
            events.push({ kind: "closeCall", bonus: 10, label: tFn("pop_close") });
          }
        }
      }
    }
    return events;
  };

  ObstacleManager.prototype.resolveSurfaceY = function (cameraX, player, groundY, onTileTrigger) {
    var footLeft = cameraX + player.screenX + 4;
    var footRight = cameraX + player.screenX + player.width - 4;
    var prevBottom = player.prevY + player.height;

    for (var i = 0; i < this.items.length; i++) {
      var obs = this.items[i];
      if (obs.type !== "block") continue;
      if (footRight > obs.x + 2 && footLeft < obs.x + obs.width - 2) {
        var blockTop = groundY - obs.height;
        if (prevBottom <= blockTop + 6) {
          return blockTop;
        }
      }
    }

    for (var p = 0; p < this.items.length; p++) {
      var pit = this.items[p];
      if (pit.type !== "pit") continue;
      if (footLeft >= pit.x + 2 && footRight <= pit.x + pit.width - 2) {
        return null;
      }
    }

    for (var c = 0; c < this.items.length; c++) {
      var crumble = this.items[c];
      if (crumble.type !== "crumble") continue;
      if (footRight > crumble.x && footLeft < crumble.x + crumble.width) {
        var anySolid = false;
        for (var t = 0; t < crumble.tiles.length; t++) {
          var tile = crumble.tiles[t];
          var overlapsTile = footRight > tile.x + 1 && footLeft < tile.x + tile.width - 1;
          if (overlapsTile && !tile.fallen) {
            anySolid = true;
            if (!tile.triggered && player.y + player.height >= groundY - 2 && player.vy >= 0) {
              tile.triggered = true;
              if (onTileTrigger) onTileTrigger(tile.x + tile.width / 2);
            }
          }
        }
        if (!anySolid && footLeft >= crumble.x + 2 && footRight <= crumble.x + crumble.width - 2) {
          return null;
        }
      }
    }

    return groundY;
  };

  // During VOID FURY, smashing into spikes, bats, or blocks destroys them for bonus score!
  ObstacleManager.prototype.smashColliding = function (hitbox, groundY, animTime) {
    var cfg = window.VoidRun.CONFIG;
    var smashed = [];
    for (var i = this.items.length - 1; i >= 0; i--) {
      var obs = this.items[i];
      if (obs.type !== "spike" && obs.type !== "block" && obs.type !== "bat" && obs.type !== "pendulum" && obs.type !== "skeleton" && obs.type !== "barrel" && obs.type !== "sawblade" && obs.type !== "flamejet" && obs.type !== "lavageyser" && obs.type !== "voidbeam" && obs.type !== "icicle" && obs.type !== "arrowtrap") continue;
      var ox = obs.x, oy, ow = obs.width, oh;
      if (obs.type === "spike") {
        oy = groundY - cfg.SPIKE_HEIGHT; oh = cfg.SPIKE_HEIGHT;
      } else if (obs.type === "block" || obs.type === "skeleton" || obs.type === "barrel" || obs.type === "flamejet" || obs.type === "lavageyser") {
        oy = groundY - obs.height; oh = obs.height;
      } else if (obs.type === "voidbeam") {
        oy = groundY - 64; oh = 54;
      } else if (obs.type === "icicle") {
        oy = groundY - (obs.startAlt || 78) + (obs.dropY || 0); oh = obs.height;
      } else if (obs.type === "arrowtrap") {
        oy = groundY - (obs.altitude || 10); oh = obs.height;
      } else if (obs.type === "sawblade") {
        ox = (obs.baseX !== undefined ? obs.baseX : obs.x) + Math.sin(animTime * 3.4 + (obs.phase || 0)) * 14;
        oy = groundY - obs.height; oh = obs.height;
      } else if (obs.type === "pendulum") {
        var pb = getPendulumBlade(obs, groundY, animTime);
        ox = pb.x; oy = pb.y; ow = pb.width; oh = pb.height;
      } else {
        oy = groundY - obs.altitude + Math.sin(animTime * 7 + obs.phase) * 1.4; oh = obs.height;
      }
      if (hitbox.x < ox + ow && hitbox.x + hitbox.width > ox && hitbox.y < oy + oh && hitbox.y + hitbox.height > oy) {
        smashed.push({ x: ox + ow / 2, y: oy + oh / 2, type: obs.type });
        this.items.splice(i, 1);
      }
    }
    return smashed;
  };

  ObstacleManager.prototype.checkFatalCollision = function (hitbox, player, groundY, animTime) {
    var cfg = window.VoidRun.CONFIG;
    var prevBottom = player.prevY + player.height;

    for (var i = 0; i < this.items.length; i++) {
      var obs = this.items[i];

      if (obs.type === "spike") {
        var sx = obs.x + 3;
        var sy = groundY - cfg.SPIKE_HEIGHT + 3;
        var sw = obs.width - 6;
        var sh = cfg.SPIKE_HEIGHT - 3;
        if (
          hitbox.x < sx + sw &&
          hitbox.x + hitbox.width > sx &&
          hitbox.y < sy + sh &&
          hitbox.y + hitbox.height > sy
        ) {
          return true;
        }
      } else if (obs.type === "block") {
        var blockTop = groundY - obs.height;
        var bx = obs.x + 2;
        var by = blockTop + 5;
        var bw = obs.width - 4;
        var bh = obs.height - 5;
        if (
          prevBottom > blockTop + 6 &&
          hitbox.x < bx + bw &&
          hitbox.x + hitbox.width > bx &&
          hitbox.y < by + bh &&
          hitbox.y + hitbox.height > by
        ) {
          return true;
        }
      } else if (obs.type === "bat") {
        var bob = Math.sin(animTime * 7 + obs.phase) * 1.4;
        var batX = obs.x + 2;
        var batY = groundY - obs.altitude + bob + 2;
        var batW = obs.width - 4;
        var batH = obs.height - 4;
        if (
          hitbox.x < batX + batW &&
          hitbox.x + hitbox.width > batX &&
          hitbox.y < batY + batH &&
          hitbox.y + hitbox.height > batY
        ) {
          return true;
        }
      } else if (obs.type === "pendulum") {
        var blade = getPendulumBlade(obs, groundY, animTime);
        // 1. Axe blade collision
        if (
          hitbox.x < blade.x + blade.width - 1 &&
          hitbox.x + hitbox.width > blade.x + 1 &&
          hitbox.y < blade.y + blade.height - 1 &&
          hitbox.y + hitbox.height > blade.y + 1
        ) {
          return true;
        }
        // 2. Solid ceiling anchor shaft (prevents jumping through the top mount!)
        if (
          hitbox.x < obs.x + 3 &&
          hitbox.x + hitbox.width > obs.x - 3 &&
          hitbox.y < blade.pivotY + 2
        ) {
          return true;
        }
        // 3. Swinging iron chain / rope (prevents phasing through the chain above the blade!)
        for (var seg = 1; seg <= 6; seg++) {
          var frac = seg / 7;
          var rx = obs.x + (blade.cx - obs.x) * frac;
          var ry = blade.pivotY + (blade.cy - blade.pivotY) * frac;
          if (
            hitbox.x < rx + 2.5 &&
            hitbox.x + hitbox.width > rx - 2.5 &&
            hitbox.y < ry + 2.5 &&
            hitbox.y + hitbox.height > ry - 2.5
          ) {
            return true;
          }
        }
      } else if (obs.type === "skeleton") {
        var sky = groundY - obs.height + 2;
        if (hitbox.x < obs.x + obs.width - 2 && hitbox.x + hitbox.width > obs.x + 2 && hitbox.y < sky + obs.height - 2 && hitbox.y + hitbox.height > sky) {
          return true;
        }
      } else if (obs.type === "flamejet") {
        // Active jet fires rhythmically; safe to run over while dormant!
        if (Math.sin(animTime * 2.8 + (obs.phase || 0)) > 0.15) {
          var fjy = groundY - obs.height + 2;
          if (hitbox.x < obs.x + obs.width - 3 && hitbox.x + hitbox.width > obs.x + 3 && hitbox.y < groundY && hitbox.y + hitbox.height > fjy) {
            return true;
          }
        }
      } else if (obs.type === "sawblade") {
        var sawX = (obs.baseX !== undefined ? obs.baseX : obs.x) + Math.sin(animTime * 3.4 + (obs.phase || 0)) * 14;
        var sawY = groundY - obs.height + 2;
        if (hitbox.x < sawX + obs.width - 2 && hitbox.x + hitbox.width > sawX + 2 && hitbox.y < groundY && hitbox.y + hitbox.height > sawY) {
          return true;
        }
      } else if (obs.type === "lavageyser") {
        if (Math.sin(animTime * 2.5 + (obs.phase || 0)) > 0.05) {
          var lgy = groundY - obs.height + 2;
          if (hitbox.x < obs.x + obs.width - 3 && hitbox.x + hitbox.width > obs.x + 3 && hitbox.y < groundY && hitbox.y + hitbox.height > lgy) {
            return true;
          }
        }
      } else if (obs.type === "voidbeam") {
        // Pulsing overhead void beam — duck under cleanly (ends at groundY - 10)!
        if (Math.sin(animTime * 2.6 + (obs.phase || 0)) > -0.05) {
          var vbBottom = groundY - 10;
          var vbTop = groundY - 64;
          if (hitbox.x < obs.x + obs.width - 2 && hitbox.x + hitbox.width > obs.x + 2 && hitbox.y < vbBottom && hitbox.y + hitbox.height > vbTop) {
            return true;
          }
        }
      } else if (obs.type === "icicle") {
        var icy = groundY - (obs.startAlt || 78) + (obs.dropY || 0);
        if (hitbox.x < obs.x + obs.width - 2 && hitbox.x + hitbox.width > obs.x + 2 && hitbox.y < icy + obs.height - 2 && hitbox.y + hitbox.height > icy + 2) {
          return true;
        }
      } else if (obs.type === "arrowtrap") {
        var ary = groundY - (obs.altitude || 10);
        if (hitbox.x < obs.x + obs.width - 1 && hitbox.x + hitbox.width > obs.x + 1 && hitbox.y < ary + obs.height - 1 && hitbox.y + hitbox.height > ary + 1) {
          return true;
        }
      }
    }
    return false;
  };

  return ObstacleManager;
})();
