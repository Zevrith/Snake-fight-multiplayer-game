function formatMatchTime(remainingMs) {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Displays live Player vs CPU lengths, apples eaten, session wins,
 * countdown match timer, and tactical head-clash / timer-lead status.
 */
export function ScoreBoard({ player, cpu, remainingMs, scoreboard }) {
  const playerLen = player.body.length;
  const cpuLen = cpu.body.length;
  const diff = playerLen - cpuLen;
  const isLowTime = remainingMs > 0 && remainingMs <= 15_000;

  let clashText = "CLASH = DRAW";
  let timerLeadText = "Timer: Tied";
  let badgeClass = "clash-tie";

  if (diff < 0) {
    clashText = "CLASH: YOU WIN (SHORTER)";
    timerLeadText = `Timer Lead: CPU (+${Math.abs(diff)})`;
    badgeClass = "clash-player";
  } else if (diff > 0) {
    clashText = "CLASH: CPU WINS (SHORTER)";
    timerLeadText = `Timer Lead: YOU (+${diff})`;
    badgeClass = "clash-cpu";
  }

  return (
    <section className="scoreboard" aria-label="Match scoreboard">
      <div className="score-card player-card">
        <div className="score-header">
          <span className="snake-dot player-dot" />
          <span className="fighter-name">YOU</span>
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
          {timerLeadText} • Draws: {scoreboard.draws}
        </span>
      </div>

      <div className="score-card cpu-card">
        <div className="score-header">
          <span className="wins-pill">{scoreboard.cpuWins}W</span>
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
