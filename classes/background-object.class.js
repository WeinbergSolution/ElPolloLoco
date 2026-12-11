/** Ein einzelner Abschnitt einer Hintergrundebene. */
class BackgroundObject extends DrawableObject {
  width = 720;
  height = 480;

  /** @param {string} path - Bildpfad.
   * @param {number} x - Position des Abschnitts.
   */
  constructor(path, x) {
    super();
    this.img = this.loadImage(path);
    this.x = x;
  }
}
