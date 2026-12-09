// VOIDRUN - Knight Player Controller, Crouch Physics, Squash & Stretch & Speed Trail

window.VoidRun = window.VoidRun || {};

window.VoidRun.Player = (function () {
  function Player(groundY) {
    this.reset(groundY);
  }

  Player.prototype.reset = function (groundY) {
    var cfg = window.VoidRun.CONFIG;
    this.screenX = cfg.PLAYER_SCREEN_X;
    this.width = cfg.PLAYER_WIDTH;
    this.height = cfg.PLAYER_HEIGHT;
    this.y = groundY - this.height;
    this.prevY = this.y;
    this.vy = 0;

    this.onGround = true;
    this.hasJumped = false;
    this.crouching = false;
    this.crouchTimer = 0;
    this.dead = false;
    this.fallingInPit = false;

    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;

    this.runAnimTimer = 0;
    this.runFrame = 0;

    // Squash & stretch + afterimage trail
    this.scaleX = 1;
    this.scaleY = 1;
    this.trail = [];
    this.trailTimer = 0;
  };

  Player.prototype.syncGround = function (groundY) {
    if (this.onGround && !this.fallingInPit) {
      this.y = groundY - this.height;
      this.prevY = this.y;
    }
  };

  Player.prototype.setCrouch = function (active, timedDuration) {
    if (this.dead) {
      this.crouching = false;
      this.crouchTimer = 0;
      return;
    }
    this.crouching = Boolean(active);
    if (active) {
      this.crouchTimer = timedDuration || 0;
      if (!this.onGround && !this.fallingInPit && this.vy < 250) {
        this.vy = 250;
      }
    } else {
      this.crouchTimer = 0;
    }
  };

  Player.prototype.requestJump = function () {
    if (this.dead) return;
    this.crouching = false;
    this.crouchTimer = 0;
    this.jumpBufferTimer = window.VoidRun.CONFIG.JUMP_BUFFER_TIME;
  };

  Player.prototype.executeJump = function (onJumpCallback) {
    var cfg = window.VoidRun.CONFIG;
    this.vy = cfg.JUMP_VELOCITY;
    this.onGround = false;
    this.hasJumped = true;
    this.crouching = false;
    this.crouchTimer = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.scaleX = 0.84;
    this.scaleY = 1.2;
    if (onJumpCallback) onJumpCallback();
  };

  Player.prototype.update = function (dt, speed, groundY, surfaceY, onJumpCallback, onLandCallback) {
    if (this.dead) return;

    var cfg = window.VoidRun.CONFIG;
    this.prevY = this.y;

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.crouchTimer > 0 && this.onGround) {
      this.crouchTimer = Math.max(0, this.crouchTimer - dt);
      if (this.crouchTimer === 0) {
        this.crouching = false;
      }
    }

    if (this.onGround) {
      this.coyoteTimer = cfg.COYOTE_TIME;
    } else if (this.coyoteTimer > 0) {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (
      this.jumpBufferTimer > 0 &&
      !this.fallingInPit &&
      (this.onGround || (!this.hasJumped && this.coyoteTimer > 0))
    ) {
      this.executeJump(onJumpCallback);
    }

    if (this.onGround) {
      if (surfaceY === null || this.y + this.height < surfaceY - 1) {
        this.onGround = false;
      } else {
        this.y = surfaceY - this.height;
      }
    }

    if (!this.onGround) {
      var gravity = this.crouching ? cfg.GRAVITY * 1.45 : cfg.GRAVITY;
      this.vy = Math.min(cfg.MAX_FALL_SPEED, this.vy + gravity * dt);
      this.y += this.vy * dt;

      var floorTopY = groundY - this.height;

      if (surfaceY === null && this.y > floorTopY + 3) {
        this.fallingInPit = true;
      }

      if (surfaceY !== null && !this.fallingInPit && this.vy >= 0) {
        var targetY = surfaceY - this.height;
        if (this.y >= targetY && this.prevY <= targetY + 8) {
          this.y = targetY;
          this.vy = 0;
          this.onGround = true;
          this.hasJumped = false;
          this.scaleX = 1.22;
          this.scaleY = 0.8;
          if (onLandCallback) onLandCallback(surfaceY);

          if (this.jumpBufferTimer > 0) {
            this.executeJump(onJumpCallback);
          }
        }
      }
    }

    // Smooth spring recovery for squash & stretch
    this.scaleX += (1 - this.scaleX) * Math.min(1, dt * 14);
    this.scaleY += (1 - this.scaleY) * Math.min(1, dt * 14);

    // Record fading afterimage trail samples
    this.trailTimer += dt;
    if (this.trailTimer >= 0.045) {
      this.trailTimer = 0;
      this.trail.push({
        y: this.y,
        crouch: this.crouching && this.onGround,
        onGround: this.onGround,
        vy: this.vy,
        frame: this.runFrame,
      });
      if (this.trail.length > 4) this.trail.shift();
    }

    if (this.onGround) {
      var fps = 8 + (speed - cfg.START_SPEED) * 0.045;
      this.runAnimTimer += dt * fps;
      if (this.runAnimTimer >= 1) {
        this.runAnimTimer -= 1;
        this.runFrame = (this.runFrame + 1) % 4;
      }
    }
  };

  Player.prototype.getHitbox = function (cameraX) {
    if (this.crouching && this.onGround) {
      return {
        x: cameraX + this.screenX + 3,
        y: this.y + 9,
        width: this.width - 6,
        height: 6,
      };
    }
    return {
      x: cameraX + this.screenX + 4,
      y: this.y + 3,
      width: this.width - 8,
      height: this.height - 4,
    };
  };

  return Player;
})();
