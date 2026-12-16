/** Shared movement and health for game objects. */
class MovableObject extends CollidableObject {
  static groundLine = 418;
  speed = 0;
  speedY = 0;
  acceleration = 0.6;
  energy = 100;
  lastHit = -Infinity;

  /** Moves the object right by its speed. */
  moveRight() {
    this.x += this.speed;
  }

  /** Moves the object left by its speed. */
  moveLeft() {
    this.x -= this.speed;
  }

  /** Applies gravity for one game step. */
  applyGravity() {
    this.y -= this.speedY;
    this.speedY -= this.acceleration;
  }

  /** @param {number} damage - Health points to subtract.
   * @param {number} time - Game time in milliseconds.
   */
  hit(damage, time) {
    this.energy = Math.max(0, this.energy - damage);
    this.lastHit = time;
  }

  /** @param {number} time - Game time in milliseconds.
   * @param {number} duration - Duration of the hit reaction.
   */
  isHurt(time, duration) {
    return time - this.lastHit < duration;
  }

  /** @returns {boolean} Whether the object has run out of health. */
  isDead() {
    return this.energy === 0;
  }
}
