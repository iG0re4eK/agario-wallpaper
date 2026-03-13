class Grid {
  constructor(context) {
    this.context = context;
  }

  draw(step = 50) {
    this.context.strokeStyle = "rgba(255, 255, 255, 0.2)";
    this.context.lineWidth = 1;

    for (let x = 0; x < this.context.canvas.width; x += step) {
      this.context.beginPath();
      this.context.moveTo(x, 0);
      this.context.lineTo(x, this.context.canvas.height);
      this.context.stroke();
    }

    for (let y = 0; y < this.context.canvas.height; y += step) {
      this.context.beginPath();
      this.context.moveTo(0, y);
      this.context.lineTo(this.context.canvas.width, y);
      this.context.stroke();
    }
  }
}

export default Grid;
