class Agario {
  constructor(context, x, y, radius) {
    this.context = context;
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.targetRadius = radius;
    this.color = this.getRandomColor();
    this.velocity = { x: 0, y: 0 };
    this.target = null;
    this.targetType = null;
    this.id = Math.random();
  }

  getRandomColor() {
    const hue = Math.floor(Math.random() * 360);
    return `hsl(${hue}, 70%, 50%)`;
  }

  updatePosition(newX, newY) {
    this.x = newX;
    this.y = newY;
  }

  updateSize() {
    if (this.targetRadius && Math.abs(this.radius - this.targetRadius) > 0.1) {
      this.radius += (this.targetRadius - this.radius) * 0.05;
    }
  }

  draw() {
    this.updateSize();

    this.context.beginPath();
    this.context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    this.context.fillStyle = this.color;
    this.context.fill();
    this.context.strokeStyle = "#ffffff";
    this.context.lineWidth = 2;
    this.context.stroke();
  }
}

export default Agario;
