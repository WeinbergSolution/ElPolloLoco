/** Hält alle Objekte einer frischen Spielrunde zusammen. */
class Level {
  /** @param {MovableObject[]} enemies - Kleine und normale Gegner.
   * @param {Endboss} boss - Endgegner.
   * @param {Cloud[]} clouds - Wolken.
   * @param {BackgroundObject[]} backgroundObjects - Hintergrundabschnitte.
   * @param {Collectible[]} collectibles - Einsammelbare Gegenstände.
   * @param {number} width - Breite der Karte in Pixeln.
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
