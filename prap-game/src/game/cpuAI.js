import { DIFFICULTIES, DIRECTIONS } from "./constants.js";
import { isOutOfBounds } from "./collision.js";
import { getNextHead, isOppositeDirection, isSamePoint, pointKey } from "./movement.js";

const DIRECTION_NAMES = Object.keys(DIRECTIONS);

function manhattanDistance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/**
 * Builds the set of cells that will be occupied by snake bodies on this tick.
 */
function buildBodyObstacles(cpuBody, playerBody) {
  const obstacles = new Set();
  for (let i = 0; i < cpuBody.length - 1; i += 1) {
    obstacles.add(pointKey(cpuBody[i]));
  }
  for (let i = 0; i < playerBody.length - 1; i += 1) {
    obstacles.add(pointKey(playerBody[i]));
  }
  return obstacles;
}

/**
 * Computes cells the player's head could step into on the current tick.
 */
function buildPlayerHeadThreatCells(player, cols, rows) {
  const threats = new Set();
  const playerHead = player.body[0];

  for (const dirName of DIRECTION_NAMES) {
    if (isOppositeDirection(player.direction, dirName)) {
      continue;
    }
    const next = getNextHead(playerHead, dirName);
    if (!isOutOfBounds(next, cols, rows)) {
      threats.add(pointKey(next));
    }
  }

  return threats;
}

/**
 * Runs BFS from start to target avoiding blocked keys, returning the first
 * direction name along a shortest path, or null if unreachable.
 */
function findBfsFirstDirection(start, target, blocked, cols, rows, preferredDir) {
  if (!target || isSamePoint(start, target)) {
    return null;
  }

  const queue = [];
  const visited = new Set([pointKey(start)]);

  const orderedDirs = [...DIRECTION_NAMES].sort((a, b) => {
    if (a === preferredDir) return -1;
    if (b === preferredDir) return 1;
    return 0;
  });

  for (const dirName of orderedDirs) {
    const next = getNextHead(start, dirName);
    const key = pointKey(next);
    if (isOutOfBounds(next, cols, rows) || blocked.has(key) || visited.has(key)) {
      continue;
    }
    if (isSamePoint(next, target)) {
      return dirName;
    }
    visited.add(key);
    queue.push({ point: next, firstDir: dirName });
  }

  let headIdx = 0;
  while (headIdx < queue.length) {
    const current = queue[headIdx];
    headIdx += 1;

    for (const dirName of DIRECTION_NAMES) {
      const next = getNextHead(current.point, dirName);
      const key = pointKey(next);
      if (isOutOfBounds(next, cols, rows) || blocked.has(key) || visited.has(key)) {
        continue;
      }
      if (isSamePoint(next, target)) {
        return current.firstDir;
      }
      visited.add(key);
      queue.push({ point: next, firstDir: current.firstDir });
    }
  }

  return null;
}

/**
 * Estimates open reachable space from a starting cell using bounded flood fill
 * so the CPU avoids sealing itself into small dead ends.
 */
function countReachableCells(start, blocked, cols, rows, maxCount) {
  const startKey = pointKey(start);
  if (isOutOfBounds(start, cols, rows) || blocked.has(startKey)) {
    return 0;
  }

  const queue = [start];
  const visited = new Set([startKey]);
  let idx = 0;

  while (idx < queue.length && visited.size < maxCount) {
    const current = queue[idx];
    idx += 1;

    for (const dirName of DIRECTION_NAMES) {
      const next = getNextHead(current, dirName);
      const key = pointKey(next);
      if (isOutOfBounds(next, cols, rows) || blocked.has(key) || visited.has(key)) {
        continue;
      }
      visited.add(key);
      queue.push(next);
    }
  }

  return visited.size;
}

/**
 * Chooses the CPU snake's next movement direction under the shorter-wins clash rules:
 * - When CPU is longer or equal: protects its head from player head-threat cells
 *   and seeks apples via BFS to preserve its timer length lead.
 * - When CPU is strictly shorter: can opportunistically strike the longer player's
 *   predicted head cell for an instant clash win, or race for apples.
 */
export function chooseCpuDirection({
  cpu,
  player,
  apple,
  cols,
  rows,
  difficultyId = "normal",
  rng = Math.random,
}) {
  const difficulty = DIFFICULTIES[difficultyId] || DIFFICULTIES.normal;
  const cpuHead = cpu.body[0];
  const playerHead = player.body[0];
  const playerNextPredicted = getNextHead(playerHead, player.direction);

  const validDirs = DIRECTION_NAMES.filter(
    (dirName) => !isOppositeDirection(cpu.direction, dirName)
  );

  const hardObstacles = buildBodyObstacles(cpu.body, player.body);
  const safeMoves = validDirs.filter((dirName) => {
    const next = getNextHead(cpuHead, dirName);
    return !isOutOfBounds(next, cols, rows) && !hardObstacles.has(pointKey(next));
  });

  if (safeMoves.length === 0) {
    return cpu.direction;
  }

  const cpuIsShorter = cpu.body.length < player.body.length;
  const shouldProtectHead = difficulty.protectWhenLonger && !cpuIsShorter;
  const threatCells = shouldProtectHead
    ? buildPlayerHeadThreatCells(player, cols, rows)
    : new Set();

  const clashSafeMoves = safeMoves.filter((dirName) => {
    const next = getNextHead(cpuHead, dirName);
    return !threatCells.has(pointKey(next));
  });

  const candidateMoves = clashSafeMoves.length > 0 ? clashSafeMoves : safeMoves;

  // When CPU is strictly shorter, it wins any head-to-head collision.
  if (difficulty.huntWhenShorter && cpuIsShorter) {
    // Immediate 1-step intercept onto player's predicted next head cell.
    if (!isOutOfBounds(playerNextPredicted, cols, rows)) {
      for (const dirName of candidateMoves) {
        const next = getNextHead(cpuHead, dirName);
        if (isSamePoint(next, playerNextPredicted)) {
          return dirName;
        }
      }
    }

    // On Ruthless, actively hunt the longer player's head if closer than the apple.
    if (difficulty.id === "hard" && !isOutOfBounds(playerNextPredicted, cols, rows)) {
      const distToHead = manhattanDistance(cpuHead, playerNextPredicted);
      const distToApple = apple ? manhattanDistance(cpuHead, apple) : Infinity;
      if (distToHead <= 6 && distToHead <= distToApple) {
        const huntDir = findBfsFirstDirection(
          cpuHead,
          playerNextPredicted,
          hardObstacles,
          cols,
          rows,
          cpu.direction
        );
        if (huntDir && candidateMoves.includes(huntDir)) {
          return huntDir;
        }
      }
    }
  }

  // Occasional intentional imperfection on lower difficulties.
  if (difficulty.cpuMistakeRate > 0 && rng() < difficulty.cpuMistakeRate) {
    const idx = Math.floor(rng() * candidateMoves.length);
    return candidateMoves[idx];
  }

  // 1. When protecting head (longer/equal), try clash-safe BFS path to the apple.
  if (shouldProtectHead && apple) {
    const blockedWithThreats = new Set([...hardObstacles, ...threatCells]);
    const safeBfsDir = findBfsFirstDirection(
      cpuHead,
      apple,
      blockedWithThreats,
      cols,
      rows,
      cpu.direction
    );
    if (safeBfsDir && candidateMoves.includes(safeBfsDir)) {
      const next = getNextHead(cpuHead, safeBfsDir);
      const space = countReachableCells(
        next,
        blockedWithThreats,
        cols,
        rows,
        cpu.body.length + 6
      );
      if (space >= Math.min(cpu.body.length, 10) || candidateMoves.length === 1) {
        return safeBfsDir;
      }
    }
  }

  // 2. Standard BFS path to the apple avoiding bodies and walls.
  if (apple) {
    const bfsDir = findBfsFirstDirection(
      cpuHead,
      apple,
      hardObstacles,
      cols,
      rows,
      cpu.direction
    );
    if (bfsDir && candidateMoves.includes(bfsDir)) {
      const next = getNextHead(cpuHead, bfsDir);
      const space = countReachableCells(
        next,
        hardObstacles,
        cols,
        rows,
        cpu.body.length + 6
      );
      if (space >= Math.min(cpu.body.length, 10) || candidateMoves.length === 1) {
        return bfsDir;
      }
    }
  }

  // 3. Survival fallback: maximize reachable space, avoid threats when longer/equal.
  const spaceLimit = cols * rows;
  let bestDir = candidateMoves[0];
  let bestScore = -Infinity;

  for (const dirName of candidateMoves) {
    const next = getNextHead(cpuHead, dirName);
    const space = countReachableCells(next, hardObstacles, cols, rows, spaceLimit);
    const appleDist = apple ? manhattanDistance(next, apple) : 0;
    const isThreat = threatCells.has(pointKey(next)) ? 1 : 0;
    const score = space * 100 - appleDist - isThreat * 500;

    if (score > bestScore) {
      bestScore = score;
      bestDir = dirName;
    }
  }

  return bestDir;
}
