/** Draws sprites and animation frames on the canvas. */
class DrawableObject {
  static imageCache = {};
  x = 0;
  y = 0;
  width = 100;
  height = 100;
  otherDirection = false;

  /** @param {string} path - Path to the image. */
  loadImage(path) {
    if (!DrawableObject.imageCache[path]) {
      const image = new Image();
      image.src = path;
      DrawableObject.imageCache[path] = image;
    }
    return DrawableObject.imageCache[path];
  }

  /** @param {string[]} paths - Image paths in playback order. */
  loadImages(paths) {
    return paths.map((path) => this.loadImage(path));
  }

  /** @param {CanvasRenderingContext2D} context - Canvas drawing context. */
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

  /** Plays an animation from its first frame when the sequence changes.
   * @param {HTMLImageElement[]} images - Animation frames.
   * @param {number} time - Game time in milliseconds.
   * @param {number} delay - Time to display each frame.
   * @param {boolean} loop - Whether the animation loops.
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
