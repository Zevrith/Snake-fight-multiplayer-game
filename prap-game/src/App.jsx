import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { ControlsBar } from "./components/ControlsBar.jsx";
import { GameBoard } from "./components/GameBoard.jsx";
import { GameOverlay } from "./components/GameOverlay.jsx";
import { ScoreBoard } from "./components/ScoreBoard.jsx";
import { DIFFICULTIES, MATCH_DURATIONS } from "./game/constants.js";
import { createInitialGameState, updateGame } from "./game/gameEngine.js";
import { isOppositeDirection } from "./game/movement.js";
import { playSoundEffect } from "./game/sound.js";
import { useGameLoop } from "./hooks/useGameLoop.js";
import { useKeyboard } from "./hooks/useKeyboard.js";
import "./App.css";

function updateScoreboard(scoreboard, nextGameState, prevStatus) {
  if (prevStatus !== "gameover" && nextGameState.status === "gameover" && nextGameState.outcome) {
    const { winner } = nextGameState.outcome;
    if (winner === "player") {
      return { ...scoreboard, playerWins: scoreboard.playerWins + 1 };
    }
    if (winner === "cpu") {
      return { ...scoreboard, cpuWins: scoreboard.cpuWins + 1 };
    }
    return { ...scoreboard, draws: scoreboard.draws + 1 };
  }
  return scoreboard;
}

function appReducer(state, action) {
  const { game, scoreboard } = state;

  switch (action.type) {
    case "TICK": {
      const nextGame = updateGame(game);
      return {
        game: nextGame,
        scoreboard: updateScoreboard(scoreboard, nextGame, game.status),
      };
    }

    case "QUEUE_DIRECTION": {
      if (game.status !== "playing") {
        return state;
      }
      const queue = game.player.directionQueue;
      const lastPlannedDir =
        queue.length > 0 ? queue[queue.length - 1] : game.player.direction;

      if (
        action.direction === lastPlannedDir ||
        isOppositeDirection(lastPlannedDir, action.direction) ||
        queue.length >= 2
      ) {
        return state;
      }

      return {
        ...state,
        game: {
          ...game,
          player: {
            ...game.player,
            directionQueue: [...queue, action.direction],
          },
        },
      };
    }

    case "START":
      if (game.status === "gameover") {
        return {
          ...state,
          game: createInitialGameState({
            difficultyId: game.difficultyId,
            durationId: game.durationId,
            status: "playing",
          }),
        };
      }
      return { ...state, game: { ...game, status: "playing" } };

    case "TOGGLE_PAUSE":
      if (game.status === "playing") {
        return { ...state, game: { ...game, status: "paused" } };
      }
      if (game.status === "paused" || game.status === "idle") {
        return { ...state, game: { ...game, status: "playing" } };
      }
      return {
        ...state,
        game: createInitialGameState({
          difficultyId: game.difficultyId,
          durationId: game.durationId,
          status: "playing",
        }),
      };

    case "RESTART":
      return {
        ...state,
        game: createInitialGameState({
          difficultyId: game.difficultyId,
          durationId: game.durationId,
          status: "playing",
        }),
      };

    case "SET_DIFFICULTY":
      return {
        ...state,
        game: {
          ...game,
          difficultyId: action.difficultyId,
        },
      };

    case "SET_DURATION": {
      const durationConfig =
        MATCH_DURATIONS[action.durationId] || MATCH_DURATIONS.quick;
      if (game.status === "idle") {
        return {
          ...state,
          game: {
            ...game,
            durationId: durationConfig.id,
            durationMs: durationConfig.durationMs,
            remainingMs: durationConfig.durationMs,
          },
        };
      }
      return {
        ...state,
        game: {
          ...game,
          durationId: durationConfig.id,
        },
      };
    }

    default:
      return state;
  }
}

function App() {
  const [appState, dispatch] = useReducer(appReducer, undefined, () => ({
    game: createInitialGameState({
      difficultyId: "normal",
      durationId: "quick",
      status: "idle",
    }),
    scoreboard: { playerWins: 0, cpuWins: 0, draws: 0 },
  }));
  const [soundEnabled, setSoundEnabled] = useState(true);
  const { game: gameState, scoreboard } = appState;

  const lastHandledTickRef = useRef(-1);

  const difficulty =
    DIFFICULTIES[gameState.difficultyId] || DIFFICULTIES.normal;

  const handleTick = useCallback(() => {
    dispatch({ type: "TICK" });
  }, []);

  const handleDirection = useCallback((direction) => {
    dispatch({ type: "QUEUE_DIRECTION", direction });
  }, []);

  const handleTogglePause = useCallback(() => {
    dispatch({ type: "TOGGLE_PAUSE" });
  }, []);

  const handleStart = useCallback(() => {
    dispatch({ type: "START" });
  }, []);

  const handleRestart = useCallback(() => {
    dispatch({ type: "RESTART" });
  }, []);

  const handleSelectDifficulty = useCallback((difficultyId) => {
    dispatch({ type: "SET_DIFFICULTY", difficultyId });
  }, []);

  const handleSelectDuration = useCallback((durationId) => {
    dispatch({ type: "SET_DURATION", durationId });
  }, []);

  useGameLoop(handleTick, difficulty.tickMs, gameState.status === "playing");

  useKeyboard({
    onDirection: handleDirection,
    onTogglePause: handleTogglePause,
    onRestart: handleRestart,
    status: gameState.status,
  });

  useEffect(() => {
    if (gameState.tick === 0 || gameState.tick === lastHandledTickRef.current) {
      return;
    }
    lastHandledTickRef.current = gameState.tick;

    if (gameState.lastEvent === "player_ate") {
      playSoundEffect("player_ate", soundEnabled);
    } else if (gameState.lastEvent === "cpu_ate") {
      playSoundEffect("cpu_ate", soundEnabled);
    } else if (gameState.status === "gameover" && gameState.outcome) {
      const winner = gameState.outcome.winner;
      if (winner === "player") {
        playSoundEffect("win", soundEnabled);
      } else if (winner === "cpu") {
        playSoundEffect("lose", soundEnabled);
      } else {
        playSoundEffect("draw", soundEnabled);
      }
    }
  }, [gameState.tick, gameState.lastEvent, gameState.status, gameState.outcome, soundEnabled]);

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <h1>Snake Fight</h1>
          <p className="subtitle">
            Shorter snake wins a head clash — longer snake wins when the timer hits 0:00.
          </p>
        </div>
      </header>

      <ScoreBoard
        player={gameState.player}
        cpu={gameState.cpu}
        remainingMs={gameState.remainingMs}
        scoreboard={scoreboard}
      />

      <GameBoard gameState={gameState}>
        <GameOverlay
          status={gameState.status}
          outcome={gameState.outcome}
          player={gameState.player}
          cpu={gameState.cpu}
          difficultyId={gameState.difficultyId}
          durationId={gameState.durationId}
          onSelectDifficulty={handleSelectDifficulty}
          onSelectDuration={handleSelectDuration}
          onStart={handleStart}
          onResume={handleTogglePause}
          onRestart={handleRestart}
        />
      </GameBoard>

      <ControlsBar
        status={gameState.status}
        difficultyId={gameState.difficultyId}
        durationId={gameState.durationId}
        soundEnabled={soundEnabled}
        onSelectDifficulty={handleSelectDifficulty}
        onSelectDuration={handleSelectDuration}
        onTogglePause={handleTogglePause}
        onRestart={handleRestart}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onDirection={handleDirection}
      />
    </main>
  );
}

export default App;
