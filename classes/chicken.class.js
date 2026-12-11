/** Normales Huhn mit Laufanimation und einem Trefferpunkt. */
class Chicken extends MovableObject {
  y = 382;
  width = 58;
  height = 54;
  speed = 0.65;
  energy = 1;
  damage = 15;
  deathSound = "chicken";
  offset = { top: 4, right: 3, bottom: 6, left: 3 };

  /** @param {number} x - Startposition.
   * @param {string} kind - Bildordner des Gegnertyps.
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

  /** @param {World} world - Aktuelle Spielrunde. */
  update(world) {
    if (this.isDead()) {
      this.img = this.dead;
      return;
    }
    this.patrol();
    this.playAnimation(this.walk, world.time, 145);
  }

  /** Läuft zwischen zwei Punkten um den Startplatz des Huhns. */
  patrol() {
    if (this.x <= this.startX - 85) this.otherDirection = true;
    if (this.x >= this.startX + 85) this.otherDirection = false;
    if (this.otherDirection) this.moveRight();
    else this.moveLeft();
  }
}
