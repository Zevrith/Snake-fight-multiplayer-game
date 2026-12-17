import {
  DIFFICULTIES,
  MATCH_DURATIONS,
  SPEED_OPTIONS,
} from "../game/constants.js";
import { SnakeBackdrop } from "./SnakeBackdrop.jsx";

/**
 * Game Lobby / Match Configuration screen shown after clicking Start on the Home Page.
 * Lets the player configure Timer, Speed, CPU Intelligence, and Sound before clicking Match Fix.
 */
export function LobbyPage({
  difficultyId,
  speedId,
  durationId,
  soundEnabled,
  onSelectDifficulty,
  onSelectSpeed,
  onSelectDuration,
  onToggleSound,
  onMatchFix,
  onBackHome,
}) {
  const selectedAi = DIFFICULTIES[difficultyId] || DIFFICULTIES.intense;
  const selectedSpeed = SPEED_OPTIONS[speedId] || SPEED_OPTIONS.normal;
  const selectedDuration = MATCH_DURATIONS[durationId] || MATCH_DURATIONS.quick;

  return (
    <section className="lobby-page" aria-label="Game Lobby and Match Configuration">
      <SnakeBackdrop dimmed />

      <div className="lobby-card">
        <div className="lobby-header">
          <div>
            <span className="overlay-badge">Game Lobby</span>
            <h2>Match Configuration</h2>
          </div>
          <button
            type="button"
            className="secondary-btn"
            onClick={onBackHome}
          >
            ← Home
          </button>
        </div>

        <div className="lobby-rules" aria-label="Match Rules">
          <div className="rule-chip">
            <strong>Head-to-Head Clash:</strong> Only the shorter snake wins a front head-to-head collision (equal length draws).
          </div>
          <div className="rule-chip">
            <strong>Wall &amp; Body Hit:</strong> Hitting any wall, your own body, or opponent&apos;s body loses.
          </div>
          <div className="rule-chip">
            <strong>0:00 Clock:</strong> Longer snake wins when the match timer ends.
          </div>
        </div>

        <div className="lobby-grid">
          <div className="config-block">
            <div className="config-label-row">
              <span className="picker-label">Match Timer</span>
              <span className="config-value">{selectedDuration.label} ({selectedDuration.subtitle})</span>
            </div>
            <div className="config-options" role="group" aria-label="Match timer duration">
              {Object.values(MATCH_DURATIONS).map((dur) => (
                <button
                  key={dur.id}
                  type="button"
                  className={`config-btn ${durationId === dur.id ? "active" : ""}`}
                  onClick={() => onSelectDuration(dur.id)}
                >
                  <span className="cfg-main">{dur.label}</span>
                  <span className="cfg-sub">{dur.subtitle}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="config-block">
            <div className="config-label-row">
              <span className="picker-label">Snake Speed</span>
              <span className="config-value">{selectedSpeed.label} ({selectedSpeed.subtitle})</span>
            </div>
            <div className="config-options" role="group" aria-label="Snake speed options">
              {Object.values(SPEED_OPTIONS).map((spd) => (
                <button
                  key={spd.id}
                  type="button"
                  className={`config-btn ${speedId === spd.id ? "active" : ""}`}
                  onClick={() => onSelectSpeed(spd.id)}
                >
                  <span className="cfg-main">{spd.label}</span>
                  <span className="cfg-sub">{spd.tickMs}ms</span>
                </button>
              ))}
            </div>
          </div>

          <div className="config-block config-block-wide">
            <div className="config-label-row">
              <span className="picker-label">CPU Intelligence Level</span>
              <span className="config-value">{selectedAi.label} — {selectedAi.subtitle}</span>
            </div>
            <div className="config-options config-options-4" role="group" aria-label="CPU Intelligence">
              {Object.values(DIFFICULTIES).map((diff, index) => (
                <button
                  key={diff.id}
                  type="button"
                  className={`config-btn ai-tier-${diff.id} ${
                    difficultyId === diff.id ? "active" : ""
                  }`}
                  onClick={() => onSelectDifficulty(diff.id)}
                >
                  <span className="cfg-main">{index + 1}. {diff.label}</span>
                  <span className="cfg-sub">{diff.subtitle}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lobby-footer">
          <button
            type="button"
            className="ctrl-btn"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
          >
            Sound: {soundEnabled ? "On" : "Off"}
          </button>

          <button
            type="button"
            className="primary-btn match-fix-btn"
            onClick={onMatchFix}
          >
            Match Fix &amp; Start Play
          </button>
        </div>
      </div>
    </section>
  );
}
