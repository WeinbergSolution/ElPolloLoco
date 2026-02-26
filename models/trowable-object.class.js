class Trowableobject extends MovabaleObject {
  constructor(x, y) {
    super().loadImage("./assets/img/6_salsa_bottle/salsa_bottle.png");
    this.x = x;
    this.y = y;
    this.throw();
    this.height = 70;
    this.width = 68;
  }

  throw(x, y) {
    this.speedY = 30;
    this.applyGravity();
    setInterval(() => {
      this.x += 10;
    }, 25);
  }
}
