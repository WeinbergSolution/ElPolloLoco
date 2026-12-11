/** Münze oder Flasche, die Pepe einsammeln kann. */
class Collectible extends CollidableObject {
  /** @param {"coin"|"bottle"} kind - Art des Gegenstands.
   * @param {number} x - Position im Level.
   * @param {number} y - Höhe im Level.
   */
  constructor(kind, x, y) {
    super();
    this.kind = kind;
    this.x = x;
    this.y = y;
    if (kind === "coin") this.setUpCoin();
    else this.setUpBottle();
  }

  /** Lädt die beiden Bilder der Münze. */
  setUpCoin() {
    this.width = this.height = 100;
    this.offset = { top: 33, right: 33, bottom: 33, left: 33 };
    this.frames = this.loadImages(makeImagePaths("./assets/img/8_coin/coin_", 1, 2));
    this.img = this.frames[0];
  }

  /** Richtet die Trefferbox an der sichtbaren Flasche aus. */
  setUpBottle() {
    this.width = this.height = 72;
    this.offset = { top: 15, right: 14, bottom: 8, left: 32 };
    this.img = this.loadImage("./assets/img/6_salsa_bottle/1_salsa_bottle_on_ground.png");
  }

  /** @param {number} time - Spielzeit in Millisekunden. */
  update(time) {
    if (this.frames) this.playAnimation(this.frames, time, 230);
  }
}
