/** Endgegner mit Warnphase, Angriff und eigenen Trefferanimationen. */
class Endboss extends MovableObject {
  y = 188;
  width = 225;
  height = 260;
  damage = 25;
  offset = { top: 48, right: 17, bottom: 19, left: 24 };
  alertTime = 0;
  active = false;
  attackFrameDuration = 85;

  /** @param {number} x - Startposition vor dem Nachschubbereich. */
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

  /** @param {string} folder - Ordner der Animation.
   * @param {number} start - Nummer des ersten Bildes.
   * @param {number} count - Anzahl der Bilder.
   */
  loadFrames(folder, start, count) {
    const path = "./assets/img/4_enemie_boss_chicken/" + folder + "/G";
    return this.loadImages(makeImagePaths(path, start, count));
  }

  /** @param {World} world - Aktuelle Spielrunde. */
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

  /** @param {World} world - Liefert Pepes Position und den Warnsound. */
  checkApproach(world) {
    if (Math.abs(this.x - world.character.x) > 470) return;
    this.active = true;
    this.alertTime = world.time;
    world.sounds.play("boss");
  }

  /** @param {Character} character - Ziel des Gegners.
   * @param {number} time - Spielzeit in Millisekunden.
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

  /** Beendet einen begonnenen Angriff mit einer kurzen Erholungspause.
   * @param {number} time - Spielzeit in Millisekunden.
   */
  continueAttack(time) {
    if (this.getAttackFrame(time) < 7) this.advance(2.65);
    this.playAnimation(this.attack, time, this.attackFrameDuration, false);
  }

  /** @param {number} speed - Strecke pro Spielschritt. */
  advance(speed) {
    const nextX = this.x + (this.otherDirection ? speed : -speed);
    this.x = Math.min(this.arenaRight, Math.max(this.arenaLeft, nextX));
  }

  /** Prüft, ob Pepe vom tiefen Angriff erwischt wird.
   * @param {Character} character - Spielfigur in Reichweite.
   * @param {number} time - Spielzeit in Millisekunden.
   */
  canDamage(character, time) {
    if (this.currentAnimation !== this.attack || this.isHurt(time, 390)) return false;
    const frame = this.getAttackFrame(time);
    const inFront = (this.distanceTo(character) > 0) === this.otherDirection;
    return inFront && frame >= 3 && frame <= 6 && character.getBounds().bottom > this.y + 205;
  }

  /** @param {Character} character - Spielfigur für den Positionsvergleich. */
  distanceTo(character) {
    return character.x + character.width / 2 - (this.x + this.width / 2);
  }

  /** @param {number} time - Spielzeit in Millisekunden. */
  getAttackFrame(time) {
    return Math.floor((time - this.animationStart) / this.attackFrameDuration);
  }
}
