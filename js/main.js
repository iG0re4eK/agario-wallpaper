import Game from "./Game.js";

const game = new Game("canvas");

window.addEventListener("resize", () => {
  game.onResize();
});
