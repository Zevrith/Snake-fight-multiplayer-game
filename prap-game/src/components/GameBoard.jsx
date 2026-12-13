import { isOutOfBounds } from "../game/collision.js";

function renderSnakeSegments(snake, variant) {
  const total = snake.body.length;
  return snake.body.map((segment, index) => {
    const isHead = index === 0;
    const fade = total > 1 ? 1 - (index / total) * 0.45 : 1;

    return (
      <div
        key={`${variant}-${index}`}
        className={`cell snake-segment ${variant}-segment ${
          isHead ? `snake-head dir-${snake.direction.toLowerCase()}` : ""
        }`}
        style={{
          gridColumnStart: segment.x + 1,
          gridRowStart: segment.y + 1,
          opacity: isHead ? 1 : fade,
        }}
      >
        {isHead && (
          <div className="snake-eyes" aria-hidden="true">
            <span className="eye" />
            <span className="eye" />
          </div>
        )}
      </div>
    );
  });
}

/**
 * Renders the 30x20 CSS Grid arena, both snakes, the single respawning apple,
 * and optional overlay children.
 */
export function GameBoard({ gameState, children }) {
  const { cols, rows, player, cpu, apple, outcome } = gameState;
  const clashPoint =
    outcome?.clashPoint && !isOutOfBounds(outcome.clashPoint, cols, rows)
      ? outcome.clashPoint
      : null;

  return (
    <div className="board-frame">
      <div
        className="game-board"
        style={{
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
        }}
        role="grid"
        aria-label="Snake fight arena"
      >
        {apple && (
          <div
            className="cell apple-cell"
            style={{
              gridColumnStart: apple.x + 1,
              gridRowStart: apple.y + 1,
            }}
            aria-label="Apple"
          >
            <span className="apple-orb" />
          </div>
        )}

        {renderSnakeSegments(cpu, "cpu")}
        {renderSnakeSegments(player, "player")}

        {clashPoint && (
          <div
            className="cell clash-marker"
            style={{
              gridColumnStart: clashPoint.x + 1,
              gridRowStart: clashPoint.y + 1,
            }}
            aria-hidden="true"
          />
        )}
      </div>

      {children}
    </div>
  );
}
