/** Thrown bottle with a flight path and splash animation. */
class ThrowableObject extends MovableObject {
  width = 60;
  height = 60;
  speedY = 8;
  acceleration = 0.39;
  splashTime = null;
  offset = { top: 12, right: 12, bottom: 6, left: 12 };

  /** @param {Character} character - Character throwing the bottle.
   * @param {number} time - Release time in milliseconds.
   */
  constructor(character, time) {
    super();
    const hand = character.startThrow(time);
    this.x = hand.x - this.width / 2;
    this.y = hand.y - this.height / 2;
    this.speed = character.otherDirection ? -8.5 : 8.5;
    const folder = "./assets/img/6_salsa_bottle/bottle_rotation/";
    this.rotation = this.loadImages(makeImagePaths(folder, 1, 4, "_bottle_rotation.png"));
    this.splashFrames = this.loadImages(makeImagePaths(folder + "bottle_splash/", 1, 6, "_bottle_splash.png"));
    this.img = this.rotation[0];
  }

  /** @param {number} time - Game time in milliseconds. */
  update(time) {
    if (this.splashTime !== null) {
      this.playAnimation(this.splashFrames, time, 55, false);
      return;
    }
    this.moveRight();
    this.applyGravity();
    this.playAnimation(this.rotation, time, 65);
  }

  /** @param {number} time - Time of the collision.
   * @param {GameSounds} sounds - Audio controller for the bottle break effect.
   */
  splash(time, sounds) {
    this.splashTime = time;
    this.playAnimation(this.splashFrames, time, 55, false);
    sounds.play("breakBottle");
  }

  /** @param {number} time - Game time in milliseconds. */
  isFinished(time) {
    return this.splashTime !== null && time - this.splashTime >= 330;
  }
}
