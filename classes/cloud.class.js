/** Wolke, die langsam durch das Level zieht. */
class Cloud extends MovableObject {
  y = 20;
  width = 500;
  height = 250;
  speed = 0.3;

  /** @param {number} x - Startposition. */
  constructor(x) {
    super();
    this.x = x;
    this.img = this.loadImage("./assets/img/5_background/layers/4_clouds/1.png");
  }

  /** Versetzt die Wolke nach einem Durchlauf an den rechten Kartenrand.
   * @param {number} levelWidth - Breite der Karte in Pixeln.
   */
  update(levelWidth) {
    this.moveLeft();
    if (this.x < -650) this.x += levelWidth + 650;
  }
}
