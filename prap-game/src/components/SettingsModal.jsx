import { DIFFICULTIES, MATCH_DURATIONS, SPEED_OPTIONS } from "../game/constants.js";

/**
 * Settings modal opened from the playboard Settings gear icon.
 * Houses match configuration, audio/fullscreen toggles, and navigation
 * so the main playboard stays full-screen and clutter-free.
 */
export function SettingsModal({
  isOpen,
  status,
  difficultyId,
  speedId,
  durationId,
  soundEnabled,
  showDpad,
  isFullscreen,
  onSelectDifficulty,
  onSelectSpeed,
  onSelectDuration,
  onToggleSound,
  onToggleDpad,
  onToggleFullscreen,
  onRestart,
  onOpenLobby,
  onBackHome,
  onClose,
}) {
  if (!isOpen) {
    return null;
  }

  const canChangeDuration = status === "idle" || status === "gameover";

  return (
    <div
      className="settings-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Match settings"
      onClick={onClose}
    >
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="settings-header">
          <div>
            <span className="overlay-badge">Settings</span>
            <h2>Match Options</h2>
          </div>
          <button
            type="button"
            className="icon-btn close-btn"
            onClick={onClose}
            aria-label="Close settings"
            title="Close (Esc)"
          >
            ✕
          </button>
        </div>

        <div className="settings-actions-row">
          <button
            type="button"
            className="primary-btn"
            onClick={onClose}
          >
            {status === "paused" ? "Resume Match" : "Done"}
          </button>
          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              onRestart();
              onClose();
            }}
          >
            Restart Match
          </button>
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
            className="ctrl-btn"
            onClick={onToggleDpad}
            aria-pressed={showDpad}
          >
            D-Pad: {showDpad ? "On" : "Off"}
          </button>
          <button
            type="button"
            className="ctrl-btn"
            onClick={onToggleFullscreen}
            aria-pressed={isFullscreen}
          >
            {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          </button>
        </div>

        <div className="settings-sections">
          <div className="settings-group">
            <div className="settings-group-head">
              <span className="picker-label">Match Timer</span>
              {!canChangeDuration && (
                <span className="settings-note">Finish or restart to change</span>
              )}
            </div>
            <div className="settings-pills" role="group" aria-label="Match timer duration">
              {Object.values(MATCH_DURATIONS).map((dur) => (
                <button
                  key={dur.id}
                  type="button"
                  disabled={!canChangeDuration}
                  className={`pill-btn ${durationId === dur.id ? "active" : ""}`}
                  onClick={() => onSelectDuration(dur.id)}
                >
                  {dur.label} ({dur.subtitle})
                </button>
              ))}
            </div>
          </div>

          <div className="settings-group">
            <span className="picker-label">Snake Speed</span>
            <div className="settings-pills" role="group" aria-label="Snake speed">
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
          </div>

          <div className="settings-group">
            <span className="picker-label">CPU Intelligence</span>
            <div className="settings-pills" role="group" aria-label="CPU Intelligence">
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
        </div>

        <div className="settings-hints">
          <span>Move: <kbd>WASD</kbd> / <kbd>Arrows</kbd> or Swipe</span>
          <span>Pause: <kbd>Space</kbd></span>
          <span>Restart: <kbd>R</kbd></span>
          <span>Settings: <kbd>Esc</kbd></span>
        </div>

        <div className="settings-footer">
          <button
            type="button"
            className="secondary-btn"
            onClick={onOpenLobby}
          >
            Lobby Config
          </button>
          <button
            type="button"
            className="secondary-btn"
            onClick={onBackHome}
          >
            Home
          </button>
        </div>
      </div>
    </div>
  );
}
