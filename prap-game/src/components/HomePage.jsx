import { SnakeBackdrop } from "./SnakeBackdrop.jsx";

/**
 * Page 1: Animated Figma-styled Home Page with a centered Start button.
 */
export function HomePage({ onStartClick, scoreboard }) {
  const totalPlayed =
    scoreboard.playerWins + scoreboard.cpuWins + scoreboard.draws;

  return (
    <section className="home-page" aria-label="Snake Fight Home">
      <SnakeBackdrop />

      <div className="home-topbar">
        <span className="figma-chip">
          <span className="chip-dot" />
          FIGMA ARENA DESIGN
        </span>
        {totalPlayed > 0 && (
          <span className="figma-chip">
            Session: {scoreboard.playerWins}W - {scoreboard.cpuWins}L - {scoreboard.draws}D
          </span>
        )}
      </div>

      <div className="home-center-stage">
        <div className="hero-card">
          <span className="hero-eyebrow">2-Snake Tactical Combat</span>
          <h1 className="hero-title">SNAKE FIGHT</h1>
          <p className="hero-subtitle">
            Eat apples to dominate the clock, or win instantly as the{" "}
            <strong>shorter snake</strong> in a front head-to-head collision.
          </p>

          <button
            type="button"
            className="hero-start-btn"
            onClick={onStartClick}
          >
            <span className="start-icon" aria-hidden="true">▶</span>
            <span>Start</span>
          </button>

          <div className="hero-pills" aria-label="Highlights">
            <span className="hero-pill">Shorter Wins Head-to-Head</span>
            <span className="hero-pill">4 CPU Intelligence Modes</span>
            <span className="hero-pill">4 Speed Tiers</span>
          </div>
        </div>
      </div>

      <footer className="home-footer">
        <span>Use Arrow Keys / WASD in Arena</span>
        <span>•</span>
        <span>You (Emerald) vs CPU (Amber)</span>
      </footer>
    </section>
  );
}
