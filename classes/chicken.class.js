/** Regular chicken with a walk cycle and one hit point. */
class Chicken extends MovableObject {
  width = 58;
  height = 54;
  speed = 0.65;
  energy = 1;
  damage = 15;
  deathSound = "chicken";
  offset = { top: 4, right: 3, bottom: 5, left: 3 };
  y = MovableObject.groundLine - this.height + this.offset.bottom;

  /** @param {number} x - Starting position.
   * @param {string} kind - Sprite folder for the enemy type.
   */
  constructor(x, kind = "chicken_normal") {
    super();
    this.x = x;
    this.startX = x;
    const folder = "./assets/img/3_enemies_chicken/" + kind + "/";
    this.walk = this.loadImages(makeImagePaths(folder + "1_walk/", 1, 3, "_w.png"));
    this.dead = this.loadImage(folder + "2_dead/dead.png");
    this.img = this.walk[0];
  }

  /** @param {World} world - Current game round. */
  update(world) {
    if (this.isDead()) {
      this.img = this.dead;
      return;
    }
    this.patrol();
    this.playAnimation(this.walk, world.time, 145);
  }

  /** Patrols between two points near the chicken's starting position. */
  patrol() {
    if (this.x <= this.startX - 85) this.otherDirection = true;
    if (this.x >= this.startX + 85) this.otherDirection = false;
    if (this.otherDirection) this.moveRight();
    else this.moveLeft();
  }
}
