/** Gemeinsame Bewegung und Lebenspunkte für Spielfiguren. */
class MovableObject extends CollidableObject {
  speed = 0;
  speedY = 0;
  acceleration = 0.6;
  energy = 100;
  lastHit = -Infinity;

  /** Bewegt das Objekt um seine Geschwindigkeit nach rechts. */
  moveRight() {
    this.x += this.speed;
  }

  /** Bewegt das Objekt um seine Geschwindigkeit nach links. */
  moveLeft() {
    this.x -= this.speed;
  }

  /** Wendet für einen Spielschritt die Schwerkraft an. */
  applyGravity() {
    this.y -= this.speedY;
    this.speedY -= this.acceleration;
  }

  /** @param {number} damage - Abzuziehende Lebenspunkte.
   * @param {number} time - Spielzeit in Millisekunden.
   */
  hit(damage, time) {
    this.energy = Math.max(0, this.energy - damage);
    this.lastHit = time;
  }

  /** @param {number} time - Spielzeit in Millisekunden.
   * @param {number} duration - Dauer der Trefferreaktion.
   */
  isHurt(time, duration) {
    return time - this.lastHit < duration;
  }

  /** @returns {boolean} Ob alle Lebenspunkte verbraucht sind. */
  isDead() {
    return this.energy === 0;
  }
}
