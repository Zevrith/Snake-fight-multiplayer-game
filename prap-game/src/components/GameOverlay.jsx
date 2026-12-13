import { DIFFICULTIES, MATCH_DURATIONS } from "../game/constants.js";

/**
 * Modal overlay shown over the arena when idle, paused, or after a match ends.
 */
export function GameOverlay({
  status,
  outcome,
  player,
  cpu,
  difficultyId,
  durationId,
  onSelectDifficulty,
  onSelectDuration,
  onStart,
  onResume,
  onRestart,
}) {
  if (status === "playing") {
    return null;
  }

  if (status === "idle") {
    return (
      <div className="board-overlay">
        <div className="overlay-card">
          <span className="overlay-badge">Timed 2-Snake Battle</span>
          <h2>Snake Fight: You vs CPU</h2>
          <ul className="rules-list">
            <li>
              <strong>Head Clash:</strong> The <strong>shorter snake wins</strong>{" "}
              a head-to-head collision! Equal lengths draw.
            </li>
            <li>
              <strong>Body &amp; Wall Hit:</strong> Any head hitting a body or wall
              loses immediately regardless of length.
            </li>
            <li>
              <strong>Match Timer:</strong> Eat apples to grow — at{" "}
              <strong>0:00</strong>, the <strong>longer snake wins</strong>!
            </li>
          </ul>

          <div className="picker-group">
            <span className="picker-label">Match Duration</span>
            <div className="difficulty-picker" role="group" aria-label="Match duration">
              {Object.values(MATCH_DURATIONS).map((dur) => (
                <button
                  key={dur.id}
                  type="button"
                  className={`diff-btn duration-btn ${
                    durationId === dur.id ? "active" : ""
                  }`}
                  onClick={() => onSelectDuration(dur.id)}
                >
                  <span className="dur-time">{dur.label}</span>
                  <span className="dur-sub">{dur.subtitle}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="picker-group">
            <span className="picker-label">CPU Intelligence</span>
            <div className="difficulty-picker" role="group" aria-label="CPU difficulty">
              {Object.values(DIFFICULTIES).map((diff) => (
                <button
                  key={diff.id}
                  type="button"
                  className={`diff-btn ${difficultyId === diff.id ? "active" : ""}`}
                  onClick={() => onSelectDifficulty(diff.id)}
                >
                  {diff.label}
                </button>
              ))}
            </div>
          </div>

          <button type="button" className="primary-btn" onClick={onStart}>
            Start Fight
          </button>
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

        <div className="picker-group">
          <span className="picker-label">Next Match Duration</span>
          <div className="difficulty-picker" role="group" aria-label="Next match duration">
            {Object.values(MATCH_DURATIONS).map((dur) => (
              <button
                key={dur.id}
                type="button"
                className={`diff-btn duration-btn ${
                  durationId === dur.id ? "active" : ""
                }`}
                onClick={() => onSelectDuration(dur.id)}
              >
                <span className="dur-time">{dur.label}</span>
                <span className="dur-sub">{dur.subtitle}</span>
              </button>
            ))}
          </div>
        </div>

        <button type="button" className="primary-btn" onClick={onRestart}>
          Play Again
        </button>
      </div>
    </div>
  );
}
