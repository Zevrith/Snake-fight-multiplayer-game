import {
  DIFFICULTIES,
  GRID_COLS,
  GRID_ROWS,
  INITIAL_CPU_BODY,
  INITIAL_PLAYER_BODY,
  MATCH_DURATIONS,
  SPEED_OPTIONS,
} from "./constants.js";
import { spawnApple } from "./apple.js";
import { evaluateTickCollisions, evaluateTimeExpiration } from "./collision.js";
import { chooseCpuDirection } from "./cpuAI.js";
import {
  advanceBody,
  getNextHead,
  isSamePoint,
  resolveQueuedDirection,
} from "./movement.js";

/**
 * Creates a fresh initial game state for a Player vs CPU Snake Fight match.
 */
export function createInitialGameState({
  difficultyId = "intense",
  speedId = "normal",
  durationId = "quick",
  status = "idle",
  rng = Math.random,
} = {}) {
  const playerBody = INITIAL_PLAYER_BODY.map((p) => ({ ...p }));
  const cpuBody = INITIAL_CPU_BODY.map((p) => ({ ...p }));
  const durationConfig = MATCH_DURATIONS[durationId] || MATCH_DURATIONS.quick;
  const speedConfig = SPEED_OPTIONS[speedId] || SPEED_OPTIONS.normal;
  const difficultyConfig = DIFFICULTIES[difficultyId] || DIFFICULTIES.intense;

  return {
    cols: GRID_COLS,
    rows: GRID_ROWS,
    status, // "idle" | "playing" | "paused" | "gameover"
    difficultyId: difficultyConfig.id,
    speedId: speedConfig.id,
    durationId: durationConfig.id,
    durationMs: durationConfig.durationMs,
    remainingMs: durationConfig.durationMs,
    tick: 0,
    player: {
      body: playerBody,
      direction: "RIGHT",
      directionQueue: [],
      apples: 0,
    },
    cpu: {
      body: cpuBody,
      direction: "LEFT",
      apples: 0,
    },
    apple: spawnApple(GRID_COLS, GRID_ROWS, [playerBody, cpuBody], rng),
    outcome: null,
    lastEvent: null, // "player_ate" | "cpu_ate" | "gameover" | null
  };
}

/**
 * Central game engine update executed every tick in strict order:
 * 1. Calculate next positions
 * 2. Detect head-to-head collisions (shorter wins; equal draws)
 * 3. Detect wall, self-body, and opponent-body collisions (attacker loses)
 * 4. Check apple collection & respawn
 * 5. Update arena state, lengths, scores, and remaining match time
 */
export function updateGame(state, options = {}) {
  const { deltaMs, rng = Math.random } =
    typeof options === "function" ? { rng: options } : options;

  if (state.status !== "playing") {
    return state;
  }

  const speed = SPEED_OPTIONS[state.speedId] || SPEED_OPTIONS.normal;
  const elapsedMs = deltaMs ?? speed.tickMs;

  // 1. Calculate next positions
  const { nextDirection: playerDir, remainingQueue } = resolveQueuedDirection(
    state.player.direction,
    state.player.directionQueue
  );

  const cpuDir = chooseCpuDirection({
    cpu: state.cpu,
    player: state.player,
    apple: state.apple,
    cols: state.cols,
    rows: state.rows,
    difficultyId: state.difficultyId,
    rng,
  });

  const nextPlayerHead = getNextHead(state.player.body[0], playerDir);
  const nextCpuHead = getNextHead(state.cpu.body[0], cpuDir);

  const playerWillEat = Boolean(state.apple && isSamePoint(nextPlayerHead, state.apple));
  const cpuWillEat = Boolean(state.apple && isSamePoint(nextCpuHead, state.apple));

  // 2 & 3. Detect head-to-head and body/wall collisions
  const collision = evaluateTickCollisions({
    player: state.player,
    cpu: state.cpu,
    nextPlayerHead,
    nextCpuHead,
    playerWillEat,
    cpuWillEat,
    cols: state.cols,
    rows: state.rows,
  });

  if (collision.gameOver) {
    return {
      ...state,
      status: "gameover",
      tick: state.tick + 1,
      remainingMs: Math.max(0, state.remainingMs - elapsedMs),
      player: {
        ...state.player,
        direction: playerDir,
        directionQueue: remainingQueue,
      },
      cpu: {
        ...state.cpu,
        direction: cpuDir,
      },
      outcome: collision,
      lastEvent: "gameover",
    };
  }

  // 4. Apply movement & apple growth / respawn
  const nextPlayerBody = advanceBody(state.player.body, nextPlayerHead, playerWillEat);
  const nextCpuBody = advanceBody(state.cpu.body, nextCpuHead, cpuWillEat);

  let nextApple = state.apple;
  let lastEvent = null;

  if (playerWillEat || cpuWillEat) {
    nextApple = spawnApple(state.cols, state.rows, [nextPlayerBody, nextCpuBody], rng);
    lastEvent = playerWillEat ? "player_ate" : "cpu_ate";
  }

  // 5. Update remaining match time and check timer/board-full end conditions
  const nextRemainingMs = Math.max(0, state.remainingMs - elapsedMs);

  const nextPlayer = {
    body: nextPlayerBody,
    direction: playerDir,
    directionQueue: remainingQueue,
    apples: state.player.apples + (playerWillEat ? 1 : 0),
  };
  const nextCpu = {
    body: nextCpuBody,
    direction: cpuDir,
    apples: state.cpu.apples + (cpuWillEat ? 1 : 0),
  };

  if (nextRemainingMs === 0) {
    return {
      ...state,
      status: "gameover",
      tick: state.tick + 1,
      remainingMs: 0,
      player: nextPlayer,
      cpu: nextCpu,
      apple: nextApple,
      outcome: evaluateTimeExpiration(nextPlayerBody, nextCpuBody),
      lastEvent: "gameover",
    };
  }

  if (!nextApple) {
    return {
      ...state,
      status: "gameover",
      tick: state.tick + 1,
      remainingMs: nextRemainingMs,
      player: nextPlayer,
      cpu: nextCpu,
      apple: null,
      outcome: evaluateTimeExpiration(nextPlayerBody, nextCpuBody),
      lastEvent: "gameover",
    };
  }

  return {
    ...state,
    tick: state.tick + 1,
    remainingMs: nextRemainingMs,
    player: nextPlayer,
    cpu: nextCpu,
    apple: nextApple,
    lastEvent,
  };
}

export const stepGameState = updateGame;
