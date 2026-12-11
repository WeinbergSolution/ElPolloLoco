/** Pepe reagiert auf die Steuerung und wechselt zwischen seinen Animationen. */
class Character extends MovableObject {
  x = 96;
  y = 180;
  width = 127;
  height = 250;
  groundY = 180;
  speed = 4;
  lastActivity = 0;
  jumpHeld = false;
  offset = { top: 101, right: 20, bottom: 3, left: 20 };
  spriteFolder = "./assets/img/2_character_pepe/";

  /** Lädt die Animationsserien und zeigt den ersten Idle-Frame. */
  constructor() {
    super();
    this.idle = this.loadFrames("1_idle/idle/I-", 1, 10);
    this.sleep = this.loadFrames("1_idle/long_idle/I-", 11, 10);
    this.walk = this.loadFrames("2_walk/W-", 21, 6);
    this.jumpFrames = this.loadFrames("3_jump/J-", 31, 9);
    this.hurt = this.loadFrames("4_hurt/H-", 41, 3);
    this.dead = this.loadFrames("5_dead/D-", 51, 7);
    this.img = this.idle[0];
  }

  /** @param {string} prefix - Gemeinsamer Pfad und Dateipräfix.
   * @param {number} start - Nummer des ersten Bildes.
   * @param {number} count - Anzahl der Bilder.
   */
  loadFrames(prefix, start, count) {
    return this.loadImages(makeImagePaths(this.spriteFolder + prefix, start, count));
  }

  /** @param {World} world - Aktuelle Spielrunde. */
  update(world) {
    if (this.isDead()) return this.animate(world.time, false);
    const direction = Number(world.keyboard.isPressed("right")) - Number(world.keyboard.isPressed("left"));
    this.move(direction, world.level.endX);
    this.checkJump(world);
    this.updateHeight();
    if (direction || this.y < this.groundY || this.isHurt(world.time, 500)) {
      this.lastActivity = world.time;
    }
    this.animate(world.time, direction !== 0);
  }

  /** @param {number} direction - Laufrichtung.
   * @param {number} endX - Rechter Rand des Levels.
   */
  move(direction, endX) {
    if (direction === 0) return;
    this.otherDirection = direction < 0;
    this.x = Math.min(endX, Math.max(35, this.x + direction * this.speed));
  }

  /** @param {World} world - Liefert die Eingabe und den Sprungsound. */
  checkJump(world) {
    const pressed = world.keyboard.isPressed("jump");
    if (pressed && !this.jumpHeld && this.y === this.groundY) {
      this.speedY = 13;
      world.sounds.play("jump");
    }
    this.jumpHeld = pressed;
  }

  /** Hält Pepe nach der Landung exakt auf Bodenhöhe. */
  updateHeight() {
    if (this.y === this.groundY && this.speedY <= 0) return;
    this.applyGravity();
    if (this.y >= this.groundY) {
      this.y = this.groundY;
      this.speedY = 0;
    }
  }

  /** @param {number} time - Spielzeit in Millisekunden.
   * @param {boolean} walking - Pepe bewegt sich seitlich.
   */
  animate(time, walking) {
    if (this.isDead()) return this.playAnimation(this.dead, time, 105, false);
    if (this.isHurt(time, 480)) return this.playAnimation(this.hurt, time, 140);
    if (this.y < this.groundY) return this.playAnimation(this.jumpFrames, time, 75, false);
    if (walking) return this.playAnimation(this.walk, time, 90);
    if (this.isSleeping(time)) return this.playAnimation(this.sleep, time, 150);
    this.playAnimation(this.idle, time, 125);
  }

  /** @param {number} time - Spielzeit in Millisekunden. */
  isSleeping(time) {
    return time - this.lastActivity >= 12000;
  }
}
