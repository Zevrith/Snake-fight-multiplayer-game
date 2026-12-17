import { useEffect } from "react";

const KEY_TO_DIRECTION = {
  ArrowUp: "UP",
  w: "UP",
  W: "UP",
  ArrowDown: "DOWN",
  s: "DOWN",
  S: "DOWN",
  ArrowLeft: "LEFT",
  a: "LEFT",
  A: "LEFT",
  ArrowRight: "RIGHT",
  d: "RIGHT",
  D: "RIGHT",
};

/**
 * Listens for keyboard controls (Arrows / WASD for steering, Space/P for pause/start,
 * R for quick restart, Escape for settings).
 */
export function useKeyboard({
  onDirection,
  onTogglePause,
  onRestart,
  onToggleSettings,
  status,
  settingsOpen = false,
  enabled = true,
}) {
  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        if (onToggleSettings) {
          event.preventDefault();
          onToggleSettings();
        }
        return;
      }

      if (settingsOpen) {
        return;
      }

      const direction = KEY_TO_DIRECTION[event.key];
      if (direction) {
        event.preventDefault();
        if (status === "playing") {
          onDirection(direction);
        }
        return;
      }

      if (event.key === " " || event.key === "p" || event.key === "P") {
        event.preventDefault();
        onTogglePause();
        return;
      }

      if (event.key === "r" || event.key === "R") {
        event.preventDefault();
        onRestart();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    onDirection,
    onTogglePause,
    onRestart,
    onToggleSettings,
    status,
    settingsOpen,
    enabled,
  ]);
}
