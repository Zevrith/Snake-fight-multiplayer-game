function formatOutcomeRuleLabel(clashType) {
  switch (clashType) {
    case "head-clash":
      return "Rule: Front Head-to-Head Collision";
    case "opponent":
      return "Rule: Opponent Body Collision";
    case "self":
      return "Rule: Self Body Collision";
    case "wall":
      return "Rule: Arena Wall Collision";
    case "double-crash":
      return "Rule: Simultaneous Crash";
    case "timer":
      return "Rule: 0:00 Timer Length";
    default:
      return "Match Result";
  }
}

/**
 * Modal overlay shown over the play board when idle, paused, or after a match ends.
 */
export function GameOverlay({
  status,
  outcome,
  player,
  cpu,
  onStart,
  onResume,
  onRestart,
  onOpenSettings,
}) {
  if (status === "playing") {
    return null;
  }

  if (status === "idle") {
    return (
      <div className="board-overlay">
        <div className="overlay-card">
          <span className="overlay-badge">Ready to Play</span>
          <h2>Arena Ready</h2>
          <p className="overlay-sub">
            Only the shorter snake wins a front head-to-head collision. Wall, self, or opponent body hits lose. Longer snake wins at 0:00.
          </p>
          <div className="overlay-actions">
            <button type="button" className="primary-btn" onClick={onStart}>
              Start Fight
            </button>
            <button type="button" className="secondary-btn" onClick={onOpenSettings}>
              Settings
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (status === "paused") {
    return (
      <div className="board-overlay">
        <div className="overlay-card">
          <span className="overlay-badge">Paused</span>
          <h2>Match Paused</h2>
          <p className="overlay-sub">
            Length — You: <strong>{player.body.length}</strong> | CPU:{" "}
            <strong>{cpu.body.length}</strong>
          </p>
          <div className="overlay-actions">
            <button type="button" className="primary-btn" onClick={onResume}>
              Resume
            </button>
            <button type="button" className="secondary-btn" onClick={onRestart}>
              Restart
            </button>
            <button type="button" className="secondary-btn" onClick={onOpenSettings}>
              Settings
            </button>
          </div>
        </div>
      </div>
    );
  }

  const winner = outcome?.winner;
  const heading =
    winner === "player"
      ? "You Won!"
      : winner === "cpu"
      ? "CPU Won!"
      : "It's a Draw!";
  const badgeClass =
    winner === "player" ? "win" : winner === "cpu" ? "lose" : "draw";

  return (
    <div className="board-overlay">
      <div className="overlay-card">
        <span className={`overlay-badge ${badgeClass}`}>
          {winner === "player"
            ? "Victory"
            : winner === "cpu"
            ? "Defeat"
            : "Draw"}
        </span>
        <h2>{heading}</h2>
        <span className="outcome-rule-tag">
          {formatOutcomeRuleLabel(outcome?.clashType)}
        </span>
        <p className="overlay-reason">{outcome?.reason}</p>

        <div className="final-stats">
          <div>
            <span>Your Length</span>
            <strong>{player.body.length}</strong>
          </div>
          <div>
            <span>CPU Length</span>
            <strong>{cpu.body.length}</strong>
          </div>
          <div>
            <span>Apples (You / CPU)</span>
            <strong>
              {player.apples} / {cpu.apples}
            </strong>
          </div>
        </div>

        <div className="overlay-actions">
          <button type="button" className="primary-btn" onClick={onRestart}>
            Play Again
          </button>
          <button type="button" className="secondary-btn" onClick={onOpenSettings}>
            Settings
          </button>
        </div>
      </div>
    </div>
  );
}
