import { useEffect, useRef } from "react";

/**
 * Runs a fixed-interval game loop while active.
 */
export function useGameLoop(callback, delayMs, active) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!active || delayMs == null) {
      return undefined;
    }

    const id = window.setInterval(() => {
      savedCallback.current();
    }, delayMs);

    return () => window.clearInterval(id);
  }, [delayMs, active]);
}
