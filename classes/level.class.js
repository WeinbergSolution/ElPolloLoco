/** Holds the objects for one round. */
class Level {
  /** @param {MovableObject[]} enemies - Small and regular enemies.
   * @param {Endboss} boss - Level boss.
   * @param {Cloud[]} clouds - Clouds in the level.
   * @param {BackgroundObject[]} backgroundObjects - Background tiles.
   * @param {Collectible[]} collectibles - Items the player can collect.
   * @param {number} width - Level width in pixels.
   */
  constructor(enemies, boss, clouds, backgroundObjects, collectibles, width) {
    this.enemies = enemies;
    this.boss = boss;
    this.clouds = clouds;
    this.backgroundObjects = backgroundObjects;
    this.collectibles = collectibles;
    this.bottleCount = collectibles.filter((item) => item.kind === "bottle").length;
    this.width = width;
    this.endX = width - 160;
  }
}
