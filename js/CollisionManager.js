class CollisionManager {
  constructor(config) {
    this.config = config;
  }

  checkCollisions(onSplitBonus) {
    this.checkAgarioCollisions();
    this.checkFoodCollisions(onSplitBonus);
  }

  checkAgarioCollisions() {
    for (let i = 0; i < this.config.agarios.length; i++) {
      for (let j = i + 1; j < this.config.agarios.length; j++) {
        const a = this.config.agarios[i];
        const b = this.config.agarios[j];

        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < a.radius + b.radius) {
          if (a.radius > b.radius * 1.15 && a.radius > b.radius + 5) {
            const growthAmount = Math.min(b.radius * 0.15, a.radius * 0.1);
            a.targetRadius = (a.targetRadius || a.radius) + growthAmount;
            a.radius += growthAmount * 0.1;
            this.config.agarios.splice(j, 1);
            j--;
          } else if (b.radius > a.radius * 1.15 && b.radius > a.radius + 5) {
            const growthAmount = Math.min(a.radius * 0.15, b.radius * 0.1);
            b.targetRadius = (b.targetRadius || b.radius) + growthAmount;
            b.radius += growthAmount * 0.1;
            this.config.agarios.splice(i, 1);
            i--;
            break;
          } else {
            this.repelAgarios(a, b, distance);
          }
        }
      }
    }
  }

  checkFoodCollisions(onSplitBonus) {
    for (let i = this.config.agarios.length - 1; i >= 0; i--) {
      const agario = this.config.agarios[i];

      for (let j = this.config.food.length - 1; j >= 0; j--) {
        const food = this.config.food[j];

        const dx = agario.x - food.x;
        const dy = agario.y - food.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < agario.radius + food.radius) {
          if (food.type === "splitBonus") {
            onSplitBonus(agario, food);
          } else {
            const growthAmount = food.radius * 0.15;
            agario.targetRadius =
              (agario.targetRadius || agario.radius) + growthAmount;
            agario.radius += growthAmount * 0.2;
          }
          this.config.food.splice(j, 1);
        }
      }
    }
  }

  repelAgarios(a, b, distance) {
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const overlap = a.radius + b.radius - distance;
    const pushX = Math.cos(angle) * overlap * 0.5;
    const pushY = Math.sin(angle) * overlap * 0.5;

    a.x -= pushX;
    a.y -= pushY;
    b.x += pushX;
    b.y += pushY;
  }
}

export default CollisionManager;
