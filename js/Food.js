class Food {
  constructor(x, y, radius) {
    this.x = x;
    this.y = y;
    this.targetRadius = radius;
    this.radius = 0;
    this.color = `hsl(${Math.random() * 360}, 80%, 60%)`;
    this.type = "food";

    this.appearDuration = 300;
    this.appearStartTime = performance.now();
    this.isAppearing = true;
  }

  update() {
    if (this.isAppearing) {
      const currentTime = performance.now();
      const elapsed = currentTime - this.appearStartTime;

      let progress = Math.min(1, elapsed / this.appearDuration);

      this.radius = this.targetRadius * progress;

      if (elapsed >= this.appearDuration) {
        this.radius = this.targetRadius;
        this.isAppearing = false;
      }
    }
  }

  draw(context) {
    this.update();

    context.beginPath();
    context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    context.fillStyle = this.color;
    context.fill();
  }
}

export default Food;
