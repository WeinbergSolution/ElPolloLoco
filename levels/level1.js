/** @returns {Level} A new round with fixed enemy positions and varied collectible positions. */
function createLevel1() {
  const enemies = [
    new Chicken(560), new SmallChicken(870), new Chicken(1210),
    new SmallChicken(1600), new Chicken(1950), new SmallChicken(2210),
  ];
  const clouds = [new Cloud(180), new Cloud(1380), new Cloud(2550), new Cloud(3730)];
  const width = 6 * 720;
  return new Level(enemies, new Endboss(2810), clouds, createBackground(width), createCollectibles(), width);
}

/** @param {number} width - Level width in pixels.
 * @returns {BackgroundObject[]} Alternating background tiles without gaps.
 */
function createBackground(width) {
  const background = [];
  for (let tile = 0; tile < width / 720; tile++) {
    background.push(...createBackgroundTile(tile * 720, tile % 2 + 1));
  }
  return background;
}

/** @param {number} x - Starting position of the tile.
 * @param {number} variant - Number of the background variant.
 */
function createBackgroundTile(x, variant) {
  const folder = "./assets/img/5_background/layers/";
  const layers = ["air.png", "3_third_layer/" + variant + ".png",
    "2_second_layer/" + variant + ".png", "1_first_layer/" + variant + ".png"];
  return layers.map((path) => new BackgroundObject(folder + path, x));
}

/** @returns {Collectible[]} Bottles on the ground and coins at varied heights along the route. */
function createCollectibles() {
  const bottlePositions = [275, 435, 720, 990, 1320, 1680, 2030, 2320, 2510,
    3400, 3500, 3600, 3700, 3800, 3900];
  const coinPositions = [[330, 295], [570, 252], [890, 232], [1150, 250], [1450, 265],
    [1740, 244], [2080, 246], [2330, 238], [2550, 251], [2720, 270]];
  const groundBottleY = MovableObject.groundLine - 64;
  const bottles = bottlePositions.map((x) => new Collectible("bottle", x + randomOffset(32), groundBottleY));
  const coins = coinPositions.map(([x, y]) => new Collectible("coin", x + randomOffset(48), y + randomOffset(18)));
  return [...bottles, ...coins];
}

/** @param {number} spread - Maximum distance from the original position, in pixels. */
function randomOffset(spread) {
  return Math.floor(Math.random() * (2 * spread + 1)) - spread;
}
