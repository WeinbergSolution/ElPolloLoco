/** Displays a status bar frame for the current percentage. */
class StatusBar extends DrawableObject {
  width = 152;
  height = 40;

  /** @param {string} folder - Folder containing the six status bar frames.
   * @param {number} x - Horizontal position in the HUD.
   * @param {number} y - Vertical position in the HUD.
   * @param {number} percent - Initial percentage.
   */
  constructor(folder, x, y, percent) {
    super();
    this.x = x;
    this.y = y;
    this.images = this.loadStatusImages(folder);
    this.setPercentage(percent);
  }

  /** @param {string} folder - Folder containing the status bar images. */
  loadStatusImages(folder) {
    const path = "./assets/img/7_statusbars/" + folder;
    const imagePaths = [];
    for (let percent = 0; percent <= 100; percent += 20) {
      imagePaths.push(path + "/" + percent + ".png");
    }
    return this.loadImages(imagePaths);
  }

  /** @param {number} percent - Percentage between 0 and 100. */
  setPercentage(percent) {
    const index = Math.max(0, Math.min(5, Math.ceil(percent / 20)));
    this.img = this.images[index];
  }
}
