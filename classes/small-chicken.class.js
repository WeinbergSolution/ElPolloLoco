/** A faster chicken that deals less damage. */
class SmallChicken extends Chicken {
  width = 42;
  height = 39;
  speed = 1.15;
  damage = 10;
  deathSound = "smallChicken";
  offset = { top: 4, right: 5, bottom: 3, left: 5 };
  y = MovableObject.groundLine - this.height + this.offset.bottom;

  /** @param {number} x - Starting position. */
  constructor(x) {
    super(x, "chicken_small");
  }
}
