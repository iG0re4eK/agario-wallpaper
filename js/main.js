import Game from "./Game.js";

document.addEventListener("DOMContentLoaded", () => {
  const game = new Game("canvas");

  setupLeaderboard();

  window.addEventListener("resize", () => {
    game.onResize();
  });
});

function setupLeaderboard() {
  const panel = document.getElementById("leaderBoard");
  const trigger = document.getElementById("leaderboardTrigger");

  if (!panel) return;

  let hideTimeout;

  const openPanel = () => {
    if (hideTimeout) clearTimeout(hideTimeout);
    panel.classList.add("open");
  };

  const closePanel = () => {
    panel.classList.remove("open");
  };

  const delayedClose = () => {
    hideTimeout = setTimeout(() => {
      const isHoveringPanel = panel.matches(":hover");
      const isHoveringTrigger = trigger && trigger.matches(":hover");

      if (!isHoveringPanel && !isHoveringTrigger) {
        closePanel();
      }
    }, 300);
  };

  if (trigger) {
    trigger.addEventListener("mouseenter", openPanel);
    trigger.addEventListener("mouseleave", delayedClose);
  }

  panel.addEventListener("mouseenter", () => {
    if (hideTimeout) clearTimeout(hideTimeout);
  });

  panel.addEventListener("mouseleave", delayedClose);
}
