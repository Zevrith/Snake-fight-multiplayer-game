import { DIFFICULTIES, MATCH_DURATIONS, SPEED_OPTIONS } from "../game/constants.js";

/**
 * Bottom toolbar with match controls, timer duration, speed options, CPU AI switcher,
 * sound toggle, keyboard hints, and touch-friendly directional pad.
 */
export function ControlsBar({
  status,
  difficultyId,
  speedId,
  durationId,
  soundEnabled,
  onSelectDifficulty,
  onSelectSpeed,
  onSelectDuration,
  onTogglePause,
  onRestart,
  onToggleSound,
  onDirection,
}) {
  const canChangeDuration = status === "idle" || status === "gameover";

  return (
    <section className="controls-bar" aria-label="Game controls">
      <div className="controls-row">
        <div className="button-group">
          <button
            type="button"
            className="ctrl-btn"
            onClick={onTogglePause}
          >
            {status === "playing"
              ? "Pause"
              : status === "paused"
              ? "Resume"
              : status === "idle"
              ? "Start"
              : "Play Again"}
          </button>
          <button type="button" className="ctrl-btn" onClick={onRestart}>
            Restart
          </button>
          <button
            type="button"
            className="ctrl-btn"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
          >
            Sound: {soundEnabled ? "On" : "Off"}
          </button>
        </div>

        <div className="difficulty-inline" role="group" aria-label="Match timer duration">
          <span className="ctrl-label">Timer:</span>
          {Object.values(MATCH_DURATIONS).map((dur) => (
            <button
              key={dur.id}
              type="button"
              disabled={!canChangeDuration}
              title={
                canChangeDuration
                  ? `${dur.label} ${dur.subtitle}`
                  : "Finish or restart match to change timer"
              }
              className={`pill-btn ${durationId === dur.id ? "active" : ""}`}
              onClick={() => onSelectDuration(dur.id)}
            >
              {dur.label}
            </button>
          ))}
        </div>

        <div className="difficulty-inline" role="group" aria-label="Snake speed">
          <span className="ctrl-label">Speed:</span>
          {Object.values(SPEED_OPTIONS).map((spd) => (
            <button
              key={spd.id}
              type="button"
              className={`pill-btn ${speedId === spd.id ? "active" : ""}`}
              onClick={() => onSelectSpeed(spd.id)}
            >
              {spd.label}
            </button>
          ))}
        </div>

        <div className="difficulty-inline" role="group" aria-label="CPU Intelligence">
          <span className="ctrl-label">CPU AI:</span>
          {Object.values(DIFFICULTIES).map((diff) => (
            <button
              key={diff.id}
              type="button"
              className={`pill-btn ${difficultyId === diff.id ? "active" : ""}`}
              onClick={() => onSelectDifficulty(diff.id)}
            >
              {diff.label}
            </button>
          ))}
        </div>
      </div>

      <div className="controls-bottom">
        <div className="hints">
          <span>Move: <kbd>WASD</kbd> / <kbd>Arrows</kbd></span>
          <span>Pause: <kbd>Space</kbd></span>
          <span>Restart: <kbd>R</kbd></span>
        </div>

        <div className="dpad" aria-label="Directional pad">
          <button
            type="button"
            className="dpad-btn up"
            onClick={() => onDirection("UP")}
            aria-label="Move up"
          >
            ▲
          </button>
          <button
            type="button"
            className="dpad-btn left"
            onClick={() => onDirection("LEFT")}
            aria-label="Move left"
          >
            ◀
          </button>
          <button
            type="button"
            className="dpad-btn down"
            onClick={() => onDirection("DOWN")}
            aria-label="Move down"
          >
            ▼
          </button>
          <button
            type="button"
            className="dpad-btn right"
            onClick={() => onDirection("RIGHT")}
            aria-label="Move right"
          >
            ▶
          </button>
        </div>
      </div>
    </section>
  );
}
