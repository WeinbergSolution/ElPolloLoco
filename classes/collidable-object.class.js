/** Accounts for transparent sprite margins in collisions. */
class CollidableObject extends DrawableObject {
  offset = { top: 0, right: 0, bottom: 0, left: 0 };

  /** @returns {{left: number, right: number, top: number, bottom: number}} Collision bounds. */
  getBounds() {
    const { top, right, bottom, left } = this.offset;
    return {
      left: this.x + (this.otherDirection ? right : left),
      right: this.x + this.width - (this.otherDirection ? left : right),
      top: this.y + top,
      bottom: this.y + this.height - bottom,
    };
  }

  /** @param {CollidableObject} object - Other object in the level. */
  isColliding(object) {
    const a = this.getBounds();
    const b = object.getBounds();
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }
}
