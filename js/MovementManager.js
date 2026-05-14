class MovementManager {
  constructor(config, canvas) {
    this.config = config;
    this.canvas = canvas;
    this.stuckCounter = new Map();
    this.BOUNDARY_OVERFLOW = 0.3;
    this.ESCAPE_FORCE = 1.5;
    this.PREDATOR_AVOID_RADIUS = 200;
    this.MAX_ESCAPE_ANGLE = Math.PI / 3;
  }

  moveAgarios() {
    for (let i = 0; i < this.config.agarios.length; i++) {
      const agario = this.config.agarios[i];

      const prevX = agario.x;
      const prevY = agario.y;

      this.findTarget(agario, i);

      if (agario.target) {
        this.moveTowardsTarget(agario);
      } else {
        this.randomMovement(agario);
      }

      this.constrainPositionSoft(agario);
      this.checkIfStuck(agario, prevX, prevY);
    }
  }

  constrainPositionSoft(agario) {
    const overflow = agario.radius * this.BOUNDARY_OVERFLOW;

    const wasNearLeft = agario.x <= agario.radius + 5;
    const wasNearRight = agario.x >= this.canvas.width - agario.radius - 5;
    const wasNearTop = agario.y <= agario.radius + 5;
    const wasNearBottom = agario.y >= this.canvas.height - agario.radius - 5;

    agario.x = Math.min(
      this.canvas.width - agario.radius + overflow,
      Math.max(agario.radius - overflow, agario.x),
    );

    agario.y = Math.min(
      this.canvas.height - agario.radius + overflow,
      Math.max(agario.radius - overflow, agario.y),
    );

    if (wasNearLeft || wasNearRight) {
      agario.velocity.x = (Math.random() - 0.5) * 1.5;
      agario.velocity.y += (Math.random() - 0.5) * 0.8;
    }
    if (wasNearTop || wasNearBottom) {
      agario.velocity.y = (Math.random() - 0.5) * 1.5;
      agario.velocity.x += (Math.random() - 0.5) * 0.8;
    }
  }

  checkIfStuck(agario, prevX, prevY) {
    const moved = Math.abs(agario.x - prevX) + Math.abs(agario.y - prevY);

    const id = agario.id || Math.random();
    if (!this.stuckCounter.has(id)) {
      this.stuckCounter.set(id, 0);
    }

    if (moved < 0.1) {
      this.stuckCounter.set(id, this.stuckCounter.get(id) + 1);
    } else {
      this.stuckCounter.set(id, 0);
    }

    if (this.stuckCounter.get(id) > 30) {
      agario.velocity.x += (Math.random() - 0.5) * 3;
      agario.velocity.y += (Math.random() - 0.5) * 3;
      this.stuckCounter.set(id, 0);
    }
  }

  randomMovement(agario) {
    if (Math.random() < 0.05) {
      agario.velocity.x += (Math.random() - 0.5) * 0.8;
      agario.velocity.y += (Math.random() - 0.5) * 0.8;
    }

    const maxSpeed = this.getSpeed(agario);

    if (Math.abs(agario.velocity.x) > maxSpeed) {
      agario.velocity.x = Math.sign(agario.velocity.x) * maxSpeed;
    }
    if (Math.abs(agario.velocity.y) > maxSpeed) {
      agario.velocity.y = Math.sign(agario.velocity.y) * maxSpeed;
    }

    agario.x += agario.velocity.x;
    agario.y += agario.velocity.y;
  }

  getSpeed(agario) {
    const baseSpeed = 3;
    const sizeFactor = 1 - (agario.radius / 200) * 0.7;
    return Math.max(1.2, baseSpeed * sizeFactor);
  }

  getChaseRadius(agario) {
    const baseRadius = 150;
    const radiusMultiplier = 2.5;
    return Math.min(800, baseRadius + agario.radius * radiusMultiplier);
  }

  findTarget(agario, currentIndex) {
    let nearestPrey = null;
    let nearestPreyScore = 0;
    let predators = [];
    let nearestFood = null;
    let nearestFoodDistance = Infinity;

    const chaseRadius = this.getChaseRadius(agario);
    const predatorAvoidRadius = chaseRadius * 0.8;

    for (let j = 0; j < this.config.agarios.length; j++) {
      if (currentIndex === j) continue;

      const other = this.config.agarios[j];

      const canEat = agario.radius > other.radius * 1.25;

      const canBeEaten = other.radius > agario.radius * 1.25;

      const dx = other.x - agario.x;
      const dy = other.y - agario.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (canEat && distance < chaseRadius) {
        const score = (1 / distance) * (1 / other.radius);
        if (score > nearestPreyScore) {
          nearestPreyScore = score;
          nearestPrey = other;
        }
      }

      if (canBeEaten && distance < predatorAvoidRadius) {
        predators.push({
          x: other.x,
          y: other.y,
          distance: distance,
          dx: dx,
          dy: dy,
          radius: other.radius,
        });
      }
    }

    if (predators.length > 0) {
      this.smartEscape(agario, predators);
      return;
    }

    if (nearestPrey) {
      agario.target = nearestPrey;
      agario.targetType = "agario";
      return;
    }

    for (const food of this.config.food) {
      const dx = food.x - agario.x;
      const dy = food.y - agario.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (
        distance < this.config.chaseRadius &&
        distance < nearestFoodDistance
      ) {
        nearestFoodDistance = distance;
        nearestFood = food;
      }
    }

    agario.target = nearestFood || null;
    agario.targetType = nearestFood ? "food" : null;
  }

  smartEscape(agario, predators) {
    if (predators.length === 0) {
      agario.target = null;
      return;
    }

    let dangerX = 0;
    let dangerY = 0;
    let totalThreat = 0;

    for (const predator of predators) {
      const threat = (1 / predator.distance) * predator.radius;

      const awayX = agario.x - predator.x;
      const awayY = agario.y - predator.y;

      const length = Math.sqrt(awayX * awayX + awayY * awayY);
      if (length > 0) {
        dangerX += (awayX / length) * threat;
        dangerY += (awayY / length) * threat;
        totalThreat += threat;
      }
    }

    if (totalThreat > 0) {
      dangerX /= totalThreat;
      dangerY /= totalThreat;

      const dangerLength = Math.sqrt(dangerX * dangerX + dangerY * dangerY);
      if (dangerLength > 0) {
        dangerX /= dangerLength;
        dangerY /= dangerLength;
      }
    }

    const randomAngle = (Math.random() - 0.5) * this.MAX_ESCAPE_ANGLE;
    const cos = Math.cos(randomAngle);
    const sin = Math.sin(randomAngle);

    const escapedX = dangerX * cos - dangerY * sin;
    const escapedY = dangerX * sin + dangerY * cos;

    const escapeDistance = 300;
    agario.target = {
      x: agario.x + escapedX * escapeDistance,
      y: agario.y + escapedY * escapeDistance,
    };
    agario.targetType = "escape";

    agario.velocity.x += (Math.random() - 0.5) * 0.5;
    agario.velocity.y += (Math.random() - 0.5) * 0.5;
  }

  moveTowardsTarget(agario) {
    if (!agario.target) return;

    const dx = agario.target.x - agario.x;
    const dy = agario.target.y - agario.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 5) {
      const speed = this.getSpeed(agario);

      let targetSpeed = speed;

      if (agario.targetType === "escape") {
        targetSpeed *= this.ESCAPE_FORCE;
      }

      const moveX = (dx / distance) * targetSpeed;
      const moveY = (dy / distance) * targetSpeed;

      agario.velocity.x = agario.velocity.x * 0.4 + moveX * 0.6;
      agario.velocity.y = agario.velocity.y * 0.4 + moveY * 0.6;

      const maxSpeed =
        this.getSpeed(agario) *
        (agario.targetType === "escape" ? this.ESCAPE_FORCE : 1);
      if (Math.abs(agario.velocity.x) > maxSpeed) {
        agario.velocity.x = Math.sign(agario.velocity.x) * maxSpeed;
      }
      if (Math.abs(agario.velocity.y) > maxSpeed) {
        agario.velocity.y = Math.sign(agario.velocity.y) * maxSpeed;
      }

      agario.x += agario.velocity.x;
      agario.y += agario.velocity.y;
    } else {
      agario.velocity.x *= 0.95;
      agario.velocity.y *= 0.95;
    }
  }

  constrainPosition(agario) {
    this.constrainPositionSoft(agario);
  }
}

export default MovementManager;
