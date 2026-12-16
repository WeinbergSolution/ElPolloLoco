/** A single tile of a background layer. */
class BackgroundObject extends DrawableObject {
  width = 720;
  height = 480;

  /** @param {string} path - Image path.
   * @param {number} x - Position of the tile.
   */
  constructor(path, x) {
    super();
    this.img = this.loadImage(path);
    this.x = x;
  }
}
