/** Handles Pepe's movement, controls, and animation. */
class Character extends MovableObject {
  x = 96;
  width = 127;
  height = 250;
  offset = { top: 101, right: 20, bottom: 12, left: 20 };
  groundY = MovableObject.groundLine - this.height + this.offset.bottom;
  y = this.groundY;
  speed = 4;
  lastActivity = 0;
  jumpHeld = false;
  throwUntil = 0;
  spriteFolder = "./assets/img/2_character_pepe/";

  /** Loads the sprite sequences and shows the first idle frame. */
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

  /** @param {string} prefix - Path and filename prefix shared by the frames.
   * @param {number} start - Number of the first frame.
   * @param {number} count - Number of frames.
   */
  loadFrames(prefix, start, count) {
    return this.loadImages(makeImagePaths(this.spriteFolder + prefix, start, count));
  }

  /** @param {World} world - Current game round. */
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

  /** @param {number} direction - Direction of movement.
   * @param {number} endX - Right boundary of the level.
   */
  move(direction, endX) {
    if (direction === 0) return;
    this.otherDirection = direction < 0;
    this.x = Math.min(endX, Math.max(35, this.x + direction * this.speed));
  }

  /** @param {World} world - Round with the input state and jump sound. */
  checkJump(world) {
    const pressed = world.keyboard.isPressed("jump");
    if (pressed && !this.jumpHeld && this.y === this.groundY) {
      this.speedY = 13;
      world.sounds.play("jump");
    }
    this.jumpHeld = pressed;
  }

  /** Snaps Pepe back to ground level when he lands. */
  updateHeight() {
    if (this.y === this.groundY && this.speedY <= 0) return;
    this.applyGravity();
    if (this.y >= this.groundY) {
      this.y = this.groundY;
      this.speedY = 0;
    }
  }

  /** @param {number} time - Game time in milliseconds.
   * @param {boolean} walking - Whether Pepe is moving sideways.
   */
  animate(time, walking) {
    if (this.isDead()) return this.playAnimation(this.dead, time, 105, false);
    if (time < this.throwUntil) {
      this.img = this.throwPose;
      return;
    }
    if (this.isHurt(time, 480)) return this.playAnimation(this.hurt, time, 140);
    if (this.y < this.groundY) return this.playAnimation(this.jumpFrames, time, 75, false);
    if (walking) return this.playAnimation(this.walk, time, 90);
    if (this.isSleeping(time)) return this.playAnimation(this.sleep, time, 150);
    this.playAnimation(this.idle, time, 125);
  }

  /** Shows the release pose and returns the position of Pepe's throwing hand.
   * @param {number} time - Game time in milliseconds.
   * @returns {{x: number, y: number}} Hand position in level coordinates.
   */
  startThrow(time) {
    const inAir = this.y < this.groundY;
    const handX = inAir ? 111 : 103;
    const handY = inAir ? 147 : 166;
    this.throwPose = inAir ? this.jumpFrames[4] : this.walk[0];
    this.throwUntil = time + 120;
    this.img = this.throwPose;
    return {
      x: this.x + (this.otherDirection ? this.width - handX : handX),
      y: this.y + handY,
    };
  }

  /** @param {number} time - Game time in milliseconds. */
  isSleeping(time) {
    return time - this.lastActivity >= 12000;
  }
}
