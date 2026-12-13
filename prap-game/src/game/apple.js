import { pointKey } from "./movement.js";

/**
 * Spawns a single apple on a random empty cell not occupied by any snake body.
 * Returns null if no unoccupied cell exists.
 */
export function spawnApple(cols, rows, bodies, rng = Math.random) {
  const occupied = new Set();
  for (const body of bodies) {
    for (const segment of body) {
      occupied.add(pointKey(segment));
    }
  }

  const freeCells = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      if (!occupied.has(`${x},${y}`)) {
        freeCells.push({ x, y });
      }
    }
  }

  if (freeCells.length === 0) {
    return null;
  }

  const index = Math.floor(rng() * freeCells.length);
  return freeCells[index];
}
