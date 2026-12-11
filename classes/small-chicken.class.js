/** Kleines Huhn, das schneller läuft und weniger Schaden verursacht. */
class SmallChicken extends Chicken {
  y = 395;
  width = 42;
  height = 39;
  speed = 1.15;
  damage = 10;
  deathSound = "smallChicken";
  offset = { top: 4, right: 5, bottom: 4, left: 5 };

  /** @param {number} x - Startposition. */
  constructor(x) {
    super(x, "chicken_small");
  }
}
