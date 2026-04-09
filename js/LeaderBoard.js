class LeaderBoard {
  constructor(elementId) {
    this.container = document.getElementById(elementId);
    this.entriesContainer = document.getElementById("leaderboardEntries");
    this.totalPlayersSpan = document.getElementById("totalPlayers");
    this.previousEntries = new Map();
  }

  update(agarios) {
    if (!agarios || agarios.length === 0) return;

    const sorted = [...agarios].sort((a, b) => b.radius - a.radius);

    const topPlayers = sorted.slice(0, 10);

    if (this.totalPlayersSpan) {
      this.totalPlayersSpan.textContent = agarios.length;
    }

    this.render(topPlayers);
  }

  render(players) {
    if (!this.entriesContainer) return;

    this.entriesContainer.innerHTML = "";

    players.forEach((player, index) => {
      const rank = index + 1;
      const entry = this.createLeaderboardEntry(player, rank);
      this.entriesContainer.appendChild(entry);
    });

    if (players.length === 0) {
      const emptyMessage = document.createElement("div");
      emptyMessage.className = "leaderboard-item";
      emptyMessage.innerHTML =
        '<span style="text-align: center; width: 100%;">Нет игроков</span>';
      this.entriesContainer.appendChild(emptyMessage);
    }
  }

  createLeaderboardEntry(player, rank) {
    const div = document.createElement("div");
    div.className = "leaderboard-item";

    if (!this.previousEntries.has(player.id)) {
      div.classList.add("new");
      setTimeout(() => div.classList.remove("new"), 300);
    }

    this.previousEntries.set(player.id, {
      name: player.name,
      radius: player.radius,
    });

    const rankSpan = document.createElement("span");
    rankSpan.className = "rank";
    if (rank === 1) rankSpan.classList.add("rank-1");
    else if (rank === 2) rankSpan.classList.add("rank-2");
    else if (rank === 3) rankSpan.classList.add("rank-3");

    let rankText = `${rank}`;
    if (rank === 1) rankText = "🥇 1";
    else if (rank === 2) rankText = "🥈 2";
    else if (rank === 3) rankText = "🥉 3";
    else rankText = `${rank}`;

    rankSpan.textContent = rankText;

    const nameSpan = document.createElement("span");
    nameSpan.className = "name";
    let displayName = player.name || "Безымянный";
    if (displayName.length > 15) {
      displayName = displayName.slice(0, 12) + "...";
    }
    nameSpan.textContent = displayName;

    const sizeSpan = document.createElement("span");
    sizeSpan.className = "size";
    sizeSpan.textContent = Math.floor(player.radius);

    div.appendChild(rankSpan);
    div.appendChild(nameSpan);
    div.appendChild(sizeSpan);

    return div;
  }
}

export default LeaderBoard;
