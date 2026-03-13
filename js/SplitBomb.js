class SplitBomb {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 25;
    this.color = "rgba(255, 0, 0, 0.8)";
    this.borderColor = "darkred";
    this.type = "splitBomb";
    this.isSplitBomb = true;
    this.pulsePhase = 0;
  }

  draw(context) {
    this.pulsePhase = (this.pulsePhase + 0.05) % (Math.PI * 2);
    const pulseRadius = this.radius + Math.sin(this.pulsePhase) * 3;

    context.beginPath();
    context.arc(this.x, this.y, pulseRadius, 0, Math.PI * 2);
    context.fillStyle = this.color;
    context.fill();
    context.strokeStyle = this.borderColor;
    context.lineWidth = 3;
    context.stroke();
  }
}

export default SplitBomb;
