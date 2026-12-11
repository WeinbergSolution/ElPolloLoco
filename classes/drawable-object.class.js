/** Zeichnet ein Bild oder eine Folge von Animationsbildern auf den Canvas. */
class DrawableObject {
  static imageCache = {};
  x = 0;
  y = 0;
  width = 100;
  height = 100;
  otherDirection = false;

  /** @param {string} path - Pfad zum Bild. */
  loadImage(path) {
    if (!DrawableObject.imageCache[path]) {
      const image = new Image();
      image.src = path;
      DrawableObject.imageCache[path] = image;
    }
    return DrawableObject.imageCache[path];
  }

  /** @param {string[]} paths - Bildpfade in Abspielreihenfolge. */
  loadImages(paths) {
    return paths.map((path) => this.loadImage(path));
  }

  /** @param {CanvasRenderingContext2D} context - Zeichenfläche des Spiels. */
  draw(context) {
    if (!this.img?.complete || !this.img.naturalWidth) return;
    if (this.otherDirection) {
      context.save();
      context.translate(2 * this.x + this.width, 0);
      context.scale(-1, 1);
    }
    context.drawImage(this.img, this.x, this.y, this.width, this.height);
    if (this.otherDirection) context.restore();
  }

  /** Spielt einen Clip ab und beginnt beim Wechsel wieder beim ersten Bild.
   * @param {HTMLImageElement[]} images - Bilder des Clips.
   * @param {number} time - Spielzeit in Millisekunden.
   * @param {number} delay - Anzeigedauer pro Bild.
   * @param {boolean} loop - Wiederholt den Clip.
   */
  playAnimation(images, time, delay, loop = true) {
    if (this.currentAnimation !== images) {
      this.currentAnimation = images;
      this.animationStart = time;
    }
    const frame = Math.floor((time - this.animationStart) / delay);
    this.img = images[loop ? frame % images.length : Math.min(frame, images.length - 1)];
  }
}
