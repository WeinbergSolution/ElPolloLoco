/** Cloud that drifts slowly through the level. */
class Cloud extends MovableObject {
  y = 20;
  width = 500;
  height = 250;
  speed = 0.3;

  /** @param {number} x - Starting position. */
  constructor(x) {
    super();
    this.x = x;
    this.img = this.loadImage("./assets/img/5_background/layers/4_clouds/1.png");
  }

  /** Moves the cloud to the right edge after it passes through the level.
   * @param {number} levelWidth - Level width in pixels.
   */
  update(levelWidth) {
    this.moveLeft();
    if (this.x < -650) this.x += levelWidth + 650;
  }
}
