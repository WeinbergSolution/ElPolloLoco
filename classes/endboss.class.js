/** Boss with a warning phase, attacks, and hit animations. */
class Endboss extends MovableObject {
  width = 225;
  height = 260;
  damage = 25;
  offset = { top: 48, right: 17, bottom: 8, left: 24 };
  y = MovableObject.groundLine - this.height + this.offset.bottom;
  alertTime = 0;
  active = false;
  attackFrameDuration = 85;

  /** @param {number} x - Starting position before the supply area. */
  constructor(x) {
    super();
    this.x = x;
    this.arenaLeft = x - 360;
    this.arenaRight = x + 250;
    this.walk = this.loadFrames("1_walk", 1, 4);
    this.alert = this.loadFrames("2_alert", 5, 8);
    this.attack = this.loadFrames("3_attack", 13, 8);
    this.hurt = this.loadFrames("4_hurt", 21, 3);
    this.dead = this.loadFrames("5_dead", 24, 3);
    this.img = this.alert[0];
  }

  /** @param {string} folder - Animation folder.
   * @param {number} start - Number of the first frame.
   * @param {number} count - Number of frames.
   */
  loadFrames(folder, start, count) {
    const path = "./assets/img/4_enemie_boss_chicken/" + folder + "/G";
    return this.loadImages(makeImagePaths(path, start, count));
  }

  /** @param {World} world - Current game round. */
  update(world) {
    const time = world.time;
    if (this.isDead()) return this.playAnimation(this.dead, time, 200, false);
    if (this.isHurt(time, 390)) return this.playAnimation(this.hurt, time, 125);
    if (!this.active) this.checkApproach(world);
    if (!this.active || time - this.alertTime < 950) {
      return this.playAnimation(this.alert, time, 125);
    }
    this.chase(world.character, time);
  }

  /** @param {World} world - Round with Pepe's position and the warning sound. */
  checkApproach(world) {
    if (Math.abs(this.x - world.character.x) > 470) return;
    this.active = true;
    this.alertTime = world.time;
    world.sounds.play("boss");
  }

  /** @param {Character} character - Target of the boss.
   * @param {number} time - Game time in milliseconds.
   */
  chase(character, time) {
    const distance = this.distanceTo(character);
    if (this.currentAnimation === this.attack && this.getAttackFrame(time) < 14) {
      return this.continueAttack(time);
    }
    this.otherDirection = distance > 0;
    if (Math.abs(distance) < 235) {
      this.currentAnimation = undefined;
      this.playAnimation(this.attack, time, this.attackFrameDuration, false);
    } else {
      this.advance(1.55);
      this.playAnimation(this.walk, time, 130);
    }
  }

  /** Finishes the attack and leaves a short recovery window.
   * @param {number} time - Game time in milliseconds.
   */
  continueAttack(time) {
    if (this.getAttackFrame(time) < 7) this.advance(2.65);
    this.playAnimation(this.attack, time, this.attackFrameDuration, false);
  }

  /** @param {number} speed - Distance moved in one game step. */
  advance(speed) {
    const nextX = this.x + (this.otherDirection ? speed : -speed);
    this.x = Math.min(this.arenaRight, Math.max(this.arenaLeft, nextX));
  }

  /** Checks whether the boss's low attack can hit Pepe.
   * @param {Character} character - Character within attack range.
   * @param {number} time - Game time in milliseconds.
   */
  canDamage(character, time) {
    if (this.currentAnimation !== this.attack || this.isHurt(time, 390)) return false;
    const frame = this.getAttackFrame(time);
    const inFront = (this.distanceTo(character) > 0) === this.otherDirection;
    return inFront && frame >= 3 && frame <= 6 && character.getBounds().bottom > MovableObject.groundLine - 34;
  }

  /** @param {Character} character - Character whose position is compared with the boss. */
  distanceTo(character) {
    return character.x + character.width / 2 - (this.x + this.width / 2);
  }

  /** @param {number} time - Game time in milliseconds. */
  getAttackFrame(time) {
    return Math.floor((time - this.animationStart) / this.attackFrameDuration);
  }
}
