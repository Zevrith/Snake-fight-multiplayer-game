import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { GameBoard } from "./components/GameBoard.jsx";
import { GameOverlay } from "./components/GameOverlay.jsx";
import { HomePage } from "./components/HomePage.jsx";
import { LobbyPage } from "./components/LobbyPage.jsx";
import { ScoreBoard } from "./components/ScoreBoard.jsx";
import { SettingsModal } from "./components/SettingsModal.jsx";
import {
  MATCH_DURATIONS,
  SPEED_OPTIONS,
} from "./game/constants.js";
import { createInitialGameState, updateGame } from "./game/gameEngine.js";
import { isOppositeDirection } from "./game/movement.js";
import { playSoundEffect } from "./game/sound.js";
import { useGameLoop } from "./hooks/useGameLoop.js";
import { useKeyboard } from "./hooks/useKeyboard.js";
import "./App.css";

function updateScoreboard(scoreboard, nextGameState, prevStatus) {
  if (
    prevStatus !== "gameover" &&
    nextGameState.status === "gameover" &&
    nextGameState.outcome
  ) {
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
            speedId: game.speedId,
            durationId: game.durationId,
            status: "playing",
          }),
        };
      }
      return { ...state, game: { ...game, status: "playing" } };

    case "PAUSE":
      if (game.status === "playing") {
        return { ...state, game: { ...game, status: "paused" } };
      }
      return state;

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
          speedId: game.speedId,
          durationId: game.durationId,
          status: "playing",
        }),
      };

    case "RESTART":
      return {
        ...state,
        game: createInitialGameState({
          difficultyId: game.difficultyId,
          speedId: game.speedId,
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

    case "SET_SPEED": {
      const speedConfig =
        SPEED_OPTIONS[action.speedId] || SPEED_OPTIONS.normal;
      return {
        ...state,
        game: {
          ...game,
          speedId: speedConfig.id,
        },
      };
    }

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
  const [page, setPage] = useState("home"); // "home" | "lobby" | "play"
  const [appState, dispatch] = useReducer(appReducer, undefined, () => ({
    game: createInitialGameState({
      difficultyId: "intense",
      speedId: "normal",
      durationId: "quick",
      status: "idle",
    }),
    scoreboard: { playerWins: 0, cpuWins: 0, draws: 0 },
  }));
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showDpad, setShowDpad] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { game: gameState, scoreboard } = appState;

  const lastHandledTickRef = useRef(-1);

  const speed = SPEED_OPTIONS[gameState.speedId] || SPEED_OPTIONS.normal;

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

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

  const handleSelectSpeed = useCallback((speedId) => {
    dispatch({ type: "SET_SPEED", speedId });
  }, []);

  const handleSelectDuration = useCallback((durationId) => {
    dispatch({ type: "SET_DURATION", durationId });
  }, []);

  const handleOpenSettings = useCallback(() => {
    dispatch({ type: "PAUSE" });
    setSettingsOpen(true);
  }, []);

  const handleCloseSettings = useCallback(() => {
    setSettingsOpen(false);
  }, []);

  const handleToggleSettings = useCallback(() => {
    setSettingsOpen((prev) => {
      if (!prev) {
        dispatch({ type: "PAUSE" });
      }
      return !prev;
    });
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // Ignore fullscreen denial in restricted environments
    }
  }, []);

  const handleOpenLobby = useCallback(() => {
    dispatch({ type: "PAUSE" });
    setSettingsOpen(false);
    setPage("lobby");
  }, []);

  const handleBackHome = useCallback(() => {
    dispatch({ type: "PAUSE" });
    setSettingsOpen(false);
    setPage("home");
  }, []);

  const handleMatchFix = useCallback(() => {
    dispatch({ type: "RESTART" });
    setSettingsOpen(false);
    setPage("play");
  }, []);

  useGameLoop(
    handleTick,
    speed.tickMs,
    page === "play" && gameState.status === "playing" && !settingsOpen
  );

  useKeyboard({
    onDirection: handleDirection,
    onTogglePause: handleTogglePause,
    onRestart: handleRestart,
    onToggleSettings: handleToggleSettings,
    status: gameState.status,
    settingsOpen,
    enabled: page === "play",
  });

  useEffect(() => {
    if (
      gameState.tick === 0 ||
      gameState.tick === lastHandledTickRef.current
    ) {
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
  }, [
    gameState.tick,
    gameState.lastEvent,
    gameState.status,
    gameState.outcome,
    soundEnabled,
  ]);

  if (page === "home") {
    return (
      <HomePage
        scoreboard={scoreboard}
        onStartClick={() => setPage("lobby")}
      />
    );
  }

  if (page === "lobby") {
    return (
      <LobbyPage
        difficultyId={gameState.difficultyId}
        speedId={gameState.speedId}
        durationId={gameState.durationId}
        soundEnabled={soundEnabled}
        onSelectDifficulty={handleSelectDifficulty}
        onSelectSpeed={handleSelectSpeed}
        onSelectDuration={handleSelectDuration}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onMatchFix={handleMatchFix}
        onBackHome={handleBackHome}
      />
    );
  }

  return (
    <main className="app-shell play-page">
      <div className="play-topbar">
        <ScoreBoard
          player={gameState.player}
          cpu={gameState.cpu}
          remainingMs={gameState.remainingMs}
          scoreboard={scoreboard}
          status={gameState.status}
          outcome={gameState.outcome}
        />

        <div className="hud-icon-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={handleTogglePause}
            aria-label={gameState.status === "playing" ? "Pause match" : "Play or resume match"}
            title={gameState.status === "playing" ? "Pause (Space)" : "Play / Resume (Space)"}
          >
            {gameState.status === "playing" ? (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                <path d="M8 5.14v14l11-7-11-7z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className="icon-btn settings-gear-btn"
            onClick={handleOpenSettings}
            aria-label="Settings"
            title="Match Settings (Esc)"
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
        </div>
      </div>

      <GameBoard gameState={gameState} onDirection={handleDirection}>
        <GameOverlay
          status={gameState.status}
          outcome={gameState.outcome}
          player={gameState.player}
          cpu={gameState.cpu}
          onStart={handleStart}
          onResume={handleTogglePause}
          onRestart={handleRestart}
          onOpenSettings={handleOpenSettings}
        />

        {showDpad && gameState.status === "playing" && (
          <div className="floating-dpad" aria-label="Directional pad">
            <button
              type="button"
              className="dpad-btn up"
              onClick={() => handleDirection("UP")}
              aria-label="Move up"
            >
              ▲
            </button>
            <button
              type="button"
              className="dpad-btn left"
              onClick={() => handleDirection("LEFT")}
              aria-label="Move left"
            >
              ◀
            </button>
            <button
              type="button"
              className="dpad-btn down"
              onClick={() => handleDirection("DOWN")}
              aria-label="Move down"
            >
              ▼
            </button>
            <button
              type="button"
              className="dpad-btn right"
              onClick={() => handleDirection("RIGHT")}
              aria-label="Move right"
            >
              ▶
            </button>
          </div>
        )}
      </GameBoard>

      <SettingsModal
        isOpen={settingsOpen}
        status={gameState.status}
        difficultyId={gameState.difficultyId}
        speedId={gameState.speedId}
        durationId={gameState.durationId}
        soundEnabled={soundEnabled}
        showDpad={showDpad}
        isFullscreen={isFullscreen}
        onSelectDifficulty={handleSelectDifficulty}
        onSelectSpeed={handleSelectSpeed}
        onSelectDuration={handleSelectDuration}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onToggleDpad={() => setShowDpad((prev) => !prev)}
        onToggleFullscreen={handleToggleFullscreen}
        onRestart={handleRestart}
        onOpenLobby={handleOpenLobby}
        onBackHome={handleBackHome}
        onClose={handleCloseSettings}
      />
    </main>
  );
}

export default App;
