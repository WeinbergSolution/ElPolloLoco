/** Runs the round, checks collisions, and draws the scene. */
class World {
  character = new Character();
  level = createLevel1();
  time = 0;
  step = 1000 / 60;
  cameraX = 0;
  bottles = 0;
  coins = 0;
  projectiles = [];
  lastThrow = -Infinity;
  throwHeld = false;
  statusBar = new StatusBar("1_statusbar/2_statusbar_health/green", 12, 12, 100);
  bottleBar = new StatusBar("1_statusbar/3_statusbar_bottle/orange", 12, 49, 0);
  coinBar = new StatusBar("1_statusbar/1_statusbar_coin/blue", 12, 86, 0);

  /** @param {HTMLCanvasElement} canvas - Game canvas.
   * @param {Keyboard} keyboard - Keyboard and touch input state.
   * @param {GameSounds} sounds - Game audio controller.
   * @param {function(string): void} onFinish - Callback that shows the end screen.
   */
  constructor(canvas, keyboard, sounds, onFinish) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    this.keyboard = keyboard;
    this.sounds = sounds;
    this.onFinish = onFinish;
    this.targets = [...this.level.enemies, this.level.boss];
    this.frame = requestAnimationFrame((time) => this.run(time));
  }

  /** @param {number} now - Browser timestamp in milliseconds. */
  run(now) {
    this.remainder = (this.remainder || 0) + Math.min(now - (this.lastFrame ?? now), 50);
    this.lastFrame = now;
    while (this.remainder >= this.step && !this.finished) {
      this.remainder -= this.step;
      if (!this.paused) this.update();
    }
    this.draw();
    if (!this.finished) this.frame = requestAnimationFrame((time) => this.run(time));
  }

  /** Stops the round and cancels its next animation frame. */
  stop() {
    this.finished = true;
    cancelAnimationFrame(this.frame);
    this.sounds.stopAll();
  }

  /** @param {boolean} paused - Whether the round is paused. */
  setPaused(paused) {
    if (paused === this.paused) return;
    this.paused = paused;
    if (paused) this.sounds.stopAll();
    else if (!this.result) this.sounds.play("music");
  }

  /** Advances the round by one fixed time step. */
  update() {
    this.time += this.step;
    if (this.result) return this.updateEnding();
    const previousFeet = this.character.getBounds().bottom;
    const wasFalling = this.character.speedY < 0;
    this.character.update(this);
    this.updateObjects();
    this.checkEnemyContact(previousFeet, wasFalling);
    this.checkCollectibles();
    this.checkThrow();
    this.updateAudio();
    this.updateCamera();
    this.checkResult();
  }

  /** Keeps the camera within the background tiles. */
  updateCamera() {
    const maxX = this.level.width - this.canvas.width;
    this.cameraX = Math.max(0, Math.min(maxX, this.character.x - 110));
  }

  /** Updates enemies, clouds, collectibles, and thrown bottles. */
  updateObjects() {
    this.level.clouds.forEach((cloud) => cloud.update(this.level.width));
    this.targets.forEach((enemy) => enemy.update(this));
    this.level.collectibles.forEach((item) => item.update(this.time));
    this.projectiles.forEach((bottle) => this.updateBottle(bottle));
    this.projectiles = this.projectiles.filter((bottle) => !bottle.isFinished(this.time));
  }

  /** @param {ThrowableObject} bottle - Thrown bottle. */
  updateBottle(bottle) {
    bottle.update(this.time);
    if (bottle.splashTime !== null) return;
    const enemy = this.targets.find((target) => !target.isDead() && bottle.isColliding(target));
    if (enemy) this.hitEnemy(enemy);
    const groundHit = bottle.getBounds().bottom >= MovableObject.groundLine;
    if (groundHit) bottle.y = MovableObject.groundLine - bottle.height + bottle.offset.bottom;
    if (enemy || groundHit || bottle.x + bottle.width < 0 || bottle.x >= this.level.width) {
      bottle.splash(this.time, this.sounds);
    }
  }

  /** @param {MovableObject} enemy - Enemy that was hit. */
  hitEnemy(enemy) {
    const boss = enemy === this.level.boss;
    enemy.hit(boss ? 25 : 1, this.time);
    this.sounds.play(boss ? "boss" : enemy.deathSound);
  }

  /** @param {number} previousFeet - Bottom of Pepe's collision bounds before the step.
   * @param {boolean} wasFalling - Whether Pepe is moving downward.
   */
  checkEnemyContact(previousFeet, wasFalling) {
    for (const enemy of this.targets) {
      if (enemy.isDead() || !this.character.isColliding(enemy)) continue;
      if (this.isStomp(enemy, previousFeet, wasFalling)) {
        this.hitEnemy(enemy);
        this.character.speedY = 7;
        this.character.y = enemy.getBounds().top - this.character.height + this.character.offset.bottom;
        break;
      }
      if (enemy !== this.level.boss || enemy.canDamage(this.character, this.time)) {
        this.hurtCharacter(enemy.damage);
      }
    }
  }

  /** @param {MovableObject} enemy - Enemy overlapping the character.
   * @param {number} previousFeet - Bottom of Pepe's collision bounds before moving.
   * @param {boolean} wasFalling - Whether Pepe was falling.
   */
  isStomp(enemy, previousFeet, wasFalling) {
    return enemy !== this.level.boss && wasFalling && previousFeet <= enemy.getBounds().top;
  }

  /** @param {number} damage - Damage dealt by the enemy. */
  hurtCharacter(damage) {
    if (this.character.isHurt(this.time, 950)) return;
    this.character.hit(damage, this.time);
    this.character.lastActivity = this.time;
    this.statusBar.setPercentage(this.character.energy);
    this.sounds.play(this.character.isDead() ? "dead" : "hurt");
  }

  /** Picks up items on contact and removes them from the level. */
  checkCollectibles() {
    this.level.collectibles = this.level.collectibles.filter((item) => {
      if (!this.character.isColliding(item)) return true;
      this.collect(item);
      return false;
    });
  }

  /** @param {Collectible} item - Collected item. */
  collect(item) {
    if (item.kind === "coin") {
      this.coins++;
      this.coinBar.setPercentage(this.coins * 10);
    } else {
      this.bottles++;
      this.bottleBar.setPercentage(this.bottles / this.level.bottleCount * 100);
    }
    this.sounds.play(item.kind);
  }

  /** Throws at most one bottle from the inventory per press. */
  checkThrow() {
    const pressed = this.keyboard.isPressed("throw");
    const ready = this.bottles > 0 && !this.character.isDead() && this.time - this.lastThrow >= 260;
    if (pressed && !this.throwHeld && ready) {
      this.projectiles.push(new ThrowableObject(this.character, this.time));
      this.bottles--;
      this.bottleBar.setPercentage(this.bottles / this.level.bottleCount * 100);
      this.lastThrow = this.character.lastActivity = this.time;
    }
    this.throwHeld = pressed;
  }

  /** Updates the footsteps and snoring to match Pepe's state. */
  updateAudio() {
    const running = this.character.currentAnimation === this.character.walk && !this.character.isDead();
    this.sounds.setLoop("run", running);
    this.sounds.setLoop("sleep", this.character.isSleeping(this.time) && !this.character.isDead());
  }

  /** Starts the win or loss sequence. */
  checkResult() {
    if (this.character.isDead()) this.result = "lost";
    else if (this.level.boss.isDead()) this.result = "won";
    if (!this.result) return;
    this.endingStart = this.time;
    this.keyboard.clear();
    this.sounds.stop("run");
    this.sounds.stop("sleep");
  }

  /** Plays the final animation and ends the round. */
  updateEnding() {
    if (this.result === "lost") this.character.animate(this.time, false);
    else this.level.boss.update(this);
    if (this.time - this.endingStart < (this.result === "lost" ? 1700 : 850)) return;
    this.stop();
    this.onFinish(this.result);
  }

  /** Draws the level and HUD in separate coordinate systems. */
  draw() {
    const context = this.context;
    context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    context.save();
    context.translate(-this.cameraX, 0);
    this.drawMap();
    context.restore();
    this.drawHud();
  }

  /** Draws visible objects in the right order. */
  drawMap() {
    const { backgroundObjects, clouds, collectibles, enemies, boss } = this.level;
    this.drawObjects(backgroundObjects);
    this.drawObjects(clouds);
    this.drawObjects(collectibles);
    this.drawObjects(enemies.filter((enemy) => !enemy.isDead() || this.time - enemy.lastHit < 450));
    this.drawObjects([boss, this.character, ...this.projectiles]);
  }

  /** @param {DrawableObject[]} objects - Objects in drawing order. */
  drawObjects(objects) {
    for (const object of objects) {
      if (object.x + object.width >= this.cameraX && object.x <= this.cameraX + this.canvas.width) {
        object.draw(this.context);
      }
    }
  }

  /** Shows both the bars and exact values for health, bottles, and coins. */
  drawHud() {
    const context = this.context;
    [this.statusBar, this.bottleBar, this.coinBar].forEach((bar) => bar.draw(context));
    context.font = "bold 17px Arial";
    this.drawValue(this.character.energy + " %", 166, 42);
    this.drawValue(String(this.bottles), 166, 79);
    this.drawValue(this.coins + " / 10", 166, 116);
    if (this.level.boss.active || this.level.boss.energy < 100) {
      this.drawValue("Endboss  " + this.level.boss.energy + " %", 495, 63);
    }
  }

  /** @param {string} value - Value displayed in the HUD.
   * @param {number} x - Horizontal position.
   * @param {number} y - Vertical position.
   */
  drawValue(value, x, y) {
    this.context.lineWidth = 4;
    this.context.strokeStyle = "#301708";
    this.context.fillStyle = "#fff2c4";
    this.context.strokeText(value, x, y);
    this.context.fillText(value, x, y);
  }
}
