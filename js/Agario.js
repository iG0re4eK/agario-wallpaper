class Agario {
  constructor(
    context,
    x,
    y,
    radius,
    name = null,
    useImage = false,
    imagePath = null,
  ) {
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
    this.name = name;

    this.useImage = useImage;
    this.image = null;
    this.imageLoaded = false;

    if (this.useImage && imagePath) {
      this.loadImage(imagePath);
    }
  }

  getRandomColor() {
    const hue = Math.floor(Math.random() * 360);
    return `hsl(${hue}, 70%, 50%)`;
  }

  loadImage(imagePath) {
    this.image = new Image();
    this.image.onload = () => {
      this.imageLoaded = true;
    };
    this.image.src = imagePath;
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

    if (this.useImage && this.imageLoaded && this.image) {
      this.context.save();
      this.context.beginPath();
      this.context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      this.context.closePath();
      this.context.clip();

      this.context.drawImage(
        this.image,
        this.x - this.radius,
        this.y - this.radius,
        this.radius * 2,
        this.radius * 2,
      );
      this.context.restore();

      this.context.beginPath();
      this.context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      this.context.strokeStyle = "#ffffff";
      this.context.lineWidth = 2;
      this.context.stroke();
    } else {
      this.context.beginPath();
      this.context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      this.context.fillStyle = this.color;
      this.context.fill();
      this.context.strokeStyle = "#ffffff";
      this.context.lineWidth = 2;
      this.context.stroke();
    }

    this.drawName();
  }

  drawName() {
    if (!this.name) return;
    if (this.radius < 12) return;

    let fontSize = Math.max(12, Math.min(45, this.radius * 0.35));

    this.context.save();
    this.context.font = `${fontSize}px "Segoe UI", "Arial", sans-serif`;
    this.context.textAlign = "center";
    this.context.textBaseline = "middle";

    const textWidth = this.context.measureText(this.name).width;
    if (textWidth > this.radius * 1.6) {
      fontSize = fontSize * ((this.radius * 1.4) / textWidth);
      this.context.font = `${fontSize}px "Segoe UI", "Arial", sans-serif`;
    }

    this.context.strokeStyle = "#000000";
    this.context.lineWidth = 3;
    this.context.strokeText(this.name, this.x, this.y);

    this.context.fillStyle = "#ffffff";
    this.context.fillText(this.name, this.x, this.y);

    this.context.restore();
  }
}

export default Agario;
