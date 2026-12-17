function formatMatchTime(remainingMs) {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Displays live Player vs CPU lengths, apples eaten, session wins,
 * countdown match timer, and prominent match outcome ("YOU WON!") on the scoreboard.
 */
export function ScoreBoard({ player, cpu, remainingMs, scoreboard, status, outcome }) {
  const playerLen = player.body.length;
  const cpuLen = cpu.body.length;
  const diff = playerLen - cpuLen;
  const isLowTime = remainingMs > 0 && remainingMs <= 15_000;
  const isGameOver = status === "gameover" && outcome;

  let clashText = "HEAD CLASH = DRAW";
  let timerLeadText = "Timer: Tied";
  let badgeClass = "clash-tie";

  if (isGameOver) {
    if (outcome.winner === "player") {
      clashText = "YOU WON!";
      timerLeadText = outcome.reason || "Victory!";
      badgeClass = "clash-player is-winner";
    } else if (outcome.winner === "cpu") {
      clashText = "CPU WON!";
      timerLeadText = outcome.reason || "Defeat!";
      badgeClass = "clash-cpu is-winner";
    } else {
      clashText = "MATCH DRAW!";
      timerLeadText = outcome.reason || "Draw!";
      badgeClass = "clash-tie is-winner";
    }
  } else if (diff < 0) {
    clashText = "HEAD CLASH: YOU WIN (SHORTER)";
    timerLeadText = `Timer Lead: CPU (+${Math.abs(diff)})`;
    badgeClass = "clash-player";
  } else if (diff > 0) {
    clashText = "HEAD CLASH: CPU WINS (SHORTER)";
    timerLeadText = `Timer Lead: YOU (+${diff})`;
    badgeClass = "clash-cpu";
  }

  const playerWonMatch = isGameOver && outcome.winner === "player";
  const cpuWonMatch = isGameOver && outcome.winner === "cpu";

  return (
    <section className="scoreboard" aria-label="Match scoreboard">
      <div className={`score-card player-card ${playerWonMatch ? "card-won" : ""}`}>
        <div className="score-header">
          <span className="snake-dot player-dot" />
          <span className="fighter-name">YOU</span>
          {playerWonMatch && <span className="won-badge">YOU WON!</span>}
          <span className="wins-pill">{scoreboard.playerWins}W</span>
        </div>
        <div className="score-metrics">
          <div className="metric">
            <span className="metric-label">Length</span>
            <span className="metric-value">{playerLen}</span>
          </div>
          <div className="metric">
            <span className="metric-label">Apples</span>
            <span className="metric-value">{player.apples}</span>
          </div>
        </div>
      </div>

      <div className={`clash-indicator ${badgeClass}`}>
        <div className={`match-timer ${isLowTime ? "low-time" : ""}`} aria-label="Match timer">
          {formatMatchTime(remainingMs)}
        </div>
        <strong className="clash-status">{clashText}</strong>
        <span className="draws-sub">
          {isGameOver ? timerLeadText : `${timerLeadText} • Draws: ${scoreboard.draws}`}
        </span>
      </div>

      <div className={`score-card cpu-card ${cpuWonMatch ? "card-cpu-won" : ""}`}>
        <div className="score-header">
          <span className="wins-pill">{scoreboard.cpuWins}W</span>
          {cpuWonMatch && <span className="won-badge cpu-won-badge">CPU WON!</span>}
          <span className="fighter-name">CPU</span>
          <span className="snake-dot cpu-dot" />
        </div>
        <div className="score-metrics">
          <div className="metric">
            <span className="metric-label">Length</span>
            <span className="metric-value">{cpuLen}</span>
          </div>
          <div className="metric">
            <span className="metric-label">Apples</span>
            <span className="metric-value">{cpu.apples}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
