import Agario from "./Agario.js";
import Food from "./Food.js";
import SplitBomb from "./SplitBomb.js";
import Grid from "./Grid.js";
import CollisionManager from "./CollisionManager.js";
import MovementManager from "./MovementManager.js";
import LeaderBoard from "./LeaderBoard.js";
import funnyNames from "./funnyNames.js";
import imageNames from "./imageNames.js";

class Game {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.context = this.canvas.getContext("2d");

    this.config = {
      count: 20,
      agarios: [],
      food: [],
      splitBombs: [],
      maxAgarios: 30,
      splitRadius: 40,
      chaseRadius: 200,
      chaseRadiusMultiplier: 1.5,
      maxFood: 100,
      maxAgarioRadius: 200,
      minAgarioRadius: 5,
    };

    this.lastSpawnTime = 0;
    this.lastBombSpawnTime = 0;
    this.SPAWN_INTERVAL = 20000;
    this.BOMB_SPAWN_INTERVAL = 45000;

    this.grid = new Grid(this.context);
    this.collisionManager = new CollisionManager(this.config);
    this.movementManager = new MovementManager(this.config, this.canvas);

    this.leaderBoard = new LeaderBoard("leaderBoard");

    this.availableFunnyNames = [...funnyNames];
    this.availableImageNames = [...imageNames];

    this.init();
  }

  getChaseRadius(agario) {
    return (
      this.config.chaseRadius +
      agario.radius * this.config.chaseRadiusMultiplier
    );
  }

  getRandomName() {
    if (this.availableFunnyNames.length === 0) {
      this.availableFunnyNames = [...funnyNames];
    }

    const randomIndex = Math.floor(
      Math.random() * this.availableFunnyNames.length,
    );
    const name = this.availableFunnyNames[randomIndex];
    this.availableFunnyNames.splice(randomIndex, 1);

    return name;
  }

  getRandomImagePath() {
    if (this.availableImageNames.length === 0) {
      this.availableImageNames = [...imageNames];
    }

    const randomIndex = Math.floor(
      Math.random() * this.availableImageNames.length,
    );
    const imageName = this.availableImageNames[randomIndex];
    this.availableImageNames.splice(randomIndex, 1);

    return `images/${imageName}`;
  }

  shouldUseImage() {
    return Math.random() < 0.5;
  }

  setSizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  createFood() {
    if (Math.random() < 0.05) {
      const margin = 10;
      const x = margin + Math.random() * (this.canvas.width - margin * 2);
      const y = margin + Math.random() * (this.canvas.height - margin * 2);
      const radius = 2 + Math.random() * 4;

      this.config.food.push(new Food(x, y, radius));
    }

    if (this.config.food.length > this.config.maxFood) {
      this.config.food = this.config.food.slice(-this.config.maxFood);
    }
  }

  createSplitBomb() {
    const now = Date.now();
    if (now - this.lastBombSpawnTime > this.BOMB_SPAWN_INTERVAL) {
      const bombCount = 1 + Math.floor(Math.random() * 2);

      for (let i = 0; i < bombCount; i++) {
        const x = Math.random() * this.canvas.width;
        const y = Math.random() * this.canvas.height;

        let tooClose = false;
        for (const bomb of this.config.splitBombs) {
          const dx = bomb.x - x;
          const dy = bomb.y - y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 150) {
            tooClose = true;
            break;
          }
        }

        if (!tooClose) {
          this.config.splitBombs.push(new SplitBomb(x, y));
        }
      }

      this.lastBombSpawnTime = now;
    }
  }

  createAgarios() {
    this.config.agarios = [];

    for (let i = 0; i < this.config.count; i++) {
      const x = Math.random() * this.canvas.width;
      const y = Math.random() * this.canvas.height;
      const radius = 5 + Math.random() * 10;
      const name = this.getRandomName();

      const useImage = this.shouldUseImage();
      let imagePath = null;

      if (useImage) {
        imagePath = this.getRandomImagePath();
      }

      const agario = new Agario(
        this.context,
        x,
        y,
        radius,
        name,
        useImage,
        imagePath,
      );
      this.config.agarios.push(agario);
    }
  }

  spawnNewAgarios() {
    const now = Date.now();
    if (now - this.lastSpawnTime > this.SPAWN_INTERVAL) {
      if (this.config.agarios.length < this.config.maxAgarios) {
        const toSpawn = Math.min(
          3,
          this.config.maxAgarios - this.config.agarios.length,
        );
        for (let i = 0; i < toSpawn; i++) {
          const x = Math.random() * this.canvas.width;
          const y = Math.random() * this.canvas.height;
          const radius = 3 + Math.random() * 5;
          const name = this.getRandomName();

          const useImage = this.shouldUseImage();
          let imagePath = null;

          if (useImage) {
            imagePath = this.getRandomImagePath();
          }

          const agario = new Agario(
            this.context,
            x,
            y,
            radius,
            name,
            useImage,
            imagePath,
          );
          this.config.agarios.push(agario);
        }
      }
      this.lastSpawnTime = now;
    }
  }

  limitAgarioSize() {
    this.config.agarios.forEach((agario) => {
      if (agario.targetRadius > this.config.maxAgarioRadius) {
        agario.targetRadius = this.config.maxAgarioRadius;
      }
      if (agario.radius > this.config.maxAgarioRadius) {
        agario.radius = this.config.maxAgarioRadius;
      }
    });
  }

  checkBombCollisions() {
    for (let i = this.config.agarios.length - 1; i >= 0; i--) {
      const agario = this.config.agarios[i];

      for (let j = this.config.splitBombs.length - 1; j >= 0; j--) {
        const bomb = this.config.splitBombs[j];

        const dx = agario.x - bomb.x;
        const dy = agario.y - bomb.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < agario.radius + bomb.radius) {
          if (agario.radius <= bomb.radius * 1.15) {
            continue;
          }

          if (agario.radius > bomb.radius * 3) {
            this.splitAgarioByBomb(agario, "large");
          } else if (agario.radius > bomb.radius * 2) {
            this.splitAgarioByBomb(agario, "medium");
          } else if (agario.radius > bomb.radius * 1.15) {
            this.splitAgarioByBomb(agario, "small");
          }

          this.config.splitBombs.splice(j, 1);
          break;
        }
      }
    }
  }

  splitAgarioByBomb(agario, sizeType = "medium") {
    const index = this.config.agarios.indexOf(agario);
    if (index !== -1) {
      this.config.agarios.splice(index, 1);

      let pieces;
      switch (sizeType) {
        case "large":
          pieces = 6 + Math.floor(Math.random() * 3);
          break;
        case "medium":
          pieces = 4 + Math.floor(Math.random() * 2);
          break;
        case "small":
          pieces = 2 + Math.floor(Math.random() * 2);
          break;
        default:
          pieces = 4;
      }

      const newRadius = Math.max(
        this.config.minAgarioRadius,
        agario.radius / Math.sqrt(pieces),
      );

      for (let i = 0; i < pieces; i++) {
        const angle = (i / pieces) * Math.PI * 2;

        const randomOffset = 0.8 + Math.random() * 0.4;
        const offsetX =
          Math.cos(angle) * (agario.radius + newRadius) * randomOffset;
        const offsetY =
          Math.sin(angle) * (agario.radius + newRadius) * randomOffset;

        const newX = Math.min(
          this.canvas.width - newRadius,
          Math.max(newRadius, agario.x + offsetX),
        );
        const newY = Math.min(
          this.canvas.height - newRadius,
          Math.max(newRadius, agario.y + offsetY),
        );
        const name = this.getRandomName();

        const useImage = this.shouldUseImage();
        let imagePath = null;

        if (useImage) {
          imagePath = this.getRandomImagePath();
        }

        const newAgario = new Agario(
          this.context,
          newX,
          newY,
          newRadius,
          name,
          useImage,
          imagePath,
        );
        newAgario.color = this.getRandomColor();

        newAgario.velocity = {
          x: Math.cos(angle) * (1 + Math.random()),
          y: Math.sin(angle) * (1 + Math.random()),
        };
        newAgario.targetRadius = newRadius;
        this.config.agarios.push(newAgario);
      }
    }
  }

  getRandomColor() {
    const hue = Math.floor(Math.random() * 360);
    return `hsl(${hue}, 70%, 50%)`;
  }

  splitAgario(agario) {
    const index = this.config.agarios.indexOf(agario);
    if (index !== -1) {
      this.config.agarios.splice(index, 1);

      const pieces = 3;
      const newRadius = Math.max(
        this.config.minAgarioRadius,
        agario.radius / 2.5,
      );

      for (let i = 0; i < pieces; i++) {
        const angle = (i / pieces) * Math.PI * 2;
        const offsetX = Math.cos(angle) * agario.radius * 1.2;
        const offsetY = Math.sin(angle) * agario.radius * 1.2;

        const newX = Math.min(
          this.canvas.width - newRadius,
          Math.max(newRadius, agario.x + offsetX),
        );
        const newY = Math.min(
          this.canvas.height - newRadius,
          Math.max(newRadius, agario.y + offsetY),
        );

        const newAgario = new Agario(this.context, newX, newY, newRadius);
        newAgario.color = agario.color;
        newAgario.velocity = { x: 0, y: 0 };
        newAgario.targetRadius = newRadius;
        this.config.agarios.push(newAgario);
      }
    }
  }

  drawAll() {
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.grid.draw(50);

    this.config.food.forEach((food) => food.draw(this.context));
    this.config.splitBombs.forEach((bomb) => bomb.draw(this.context));
    this.config.agarios.forEach((agario) => agario.draw());
  }

  animate() {
    this.createFood();
    this.createSplitBomb();

    this.movementManager.moveAgarios();
    this.checkBombCollisions();

    this.collisionManager.checkCollisions(() => {});

    this.limitAgarioSize();
    this.spawnNewAgarios();

    this.leaderBoard.update(this.config.agarios);

    this.drawAll();

    requestAnimationFrame(() => this.animate());
  }

  init() {
    this.setSizeCanvas();
    this.createAgarios();

    for (let i = 0; i < 50; i++) {
      const x = Math.random() * this.canvas.width;
      const y = Math.random() * this.canvas.height;
      const radius = 2 + Math.random() * 4;
      this.config.food.push(new Food(x, y, radius));
    }

    this.lastSpawnTime = Date.now();
    this.lastBombSpawnTime = Date.now();
    this.animate();
  }

  onResize() {
    this.setSizeCanvas();

    this.config.agarios.forEach((agario) => {
      agario.x = Math.min(
        this.canvas.width - agario.radius,
        Math.max(agario.radius, agario.x),
      );
      agario.y = Math.min(
        this.canvas.height - agario.radius,
        Math.max(agario.radius, agario.y),
      );
    });

    this.config.food.forEach((food) => {
      food.x = Math.min(
        this.canvas.width - food.radius,
        Math.max(food.radius, food.x),
      );
      food.y = Math.min(
        this.canvas.height - food.radius,
        Math.max(food.radius, food.y),
      );
    });

    this.config.splitBombs.forEach((bomb) => {
      bomb.x = Math.min(
        this.canvas.width - bomb.radius,
        Math.max(bomb.radius, bomb.x),
      );
      bomb.y = Math.min(
        this.canvas.height - bomb.radius,
        Math.max(bomb.radius, bomb.y),
      );
    });
  }
}

export default Game;
