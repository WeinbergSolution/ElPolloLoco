/** Statusbalken mit dem passenden Bild für den aktuellen Füllstand. */
class StatusBar extends DrawableObject {
  width = 152;
  height = 40;

  /** @param {string} folder - Ordner mit den sechs Füllständen.
   * @param {number} x - Horizontale HUD-Position.
   * @param {number} y - Vertikale HUD-Position.
   * @param {number} percent - Anfänglicher Füllstand.
   */
  constructor(folder, x, y, percent) {
    super();
    this.x = x;
    this.y = y;
    const path = "./assets/img/7_statusbars/" + folder;
    this.images = this.loadImages([0, 20, 40, 60, 80, 100].map((value) => path + "/" + value + ".png"));
    this.setPercentage(percent);
  }

  /** @param {number} percent - Füllstand zwischen 0 und 100. */
  setPercentage(percent) {
    const index = Math.max(0, Math.min(5, Math.ceil(percent / 20)));
    this.img = this.images[index];
  }
}
