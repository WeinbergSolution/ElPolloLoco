/** Coin or bottle that Pepe can pick up. */
class Collectible extends CollidableObject {
  /** @param {"coin"|"bottle"} kind - Type of collectible.
   * @param {number} x - Horizontal position in the level.
   * @param {number} y - Vertical position in the level.
   */
  constructor(kind, x, y) {
    super();
    this.kind = kind;
    this.x = x;
    this.y = y;
    if (kind === "coin") this.setUpCoin();
    else this.setUpBottle();
  }

  /** Loads the two coin frames. */
  setUpCoin() {
    this.width = this.height = 100;
    this.offset = { top: 33, right: 33, bottom: 33, left: 33 };
    this.frames = this.loadImages(makeImagePaths("./assets/img/8_coin/coin_", 1, 2));
    this.img = this.frames[0];
  }

  /** Fits the collision bounds to the visible bottle. */
  setUpBottle() {
    this.width = this.height = 72;
    this.offset = { top: 15, right: 14, bottom: 8, left: 32 };
    this.img = this.loadImage("./assets/img/6_salsa_bottle/1_salsa_bottle_on_ground.png");
  }

  /** @param {number} time - Game time in milliseconds. */
  update(time) {
    if (this.frames) this.playAnimation(this.frames, time, 230);
  }
}
