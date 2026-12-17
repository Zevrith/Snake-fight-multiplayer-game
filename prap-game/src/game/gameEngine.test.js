import test from "node:test";
import assert from "node:assert/strict";
import { createInitialGameState, updateGame } from "./gameEngine.js";
import { evaluateTickCollisions, evaluateTimeExpiration } from "./collision.js";
import { chooseCpuDirection } from "./cpuAI.js";
import { resolveQueuedDirection } from "./movement.js";

test("initial state spawns two snakes, one apple, and configured match duration", () => {
  const state = createInitialGameState({ durationId: "standard", status: "playing" });
  assert.equal(state.player.body.length, 3);
  assert.equal(state.cpu.body.length, 3);
  assert.equal(state.durationMs, 240_000);
  assert.equal(state.remainingMs, 240_000);
  assert.ok(state.apple);

  const occupied = [...state.player.body, ...state.cpu.body];
  assert.equal(
    occupied.some((seg) => seg.x === state.apple.x && seg.y === state.apple.y),
    false
  );
});

test("direction queue blocks immediate 180-degree reversal", () => {
  const res = resolveQueuedDirection("RIGHT", ["LEFT", "UP"]);
  assert.equal(res.nextDirection, "UP");
  assert.deepEqual(res.remainingQueue, []);
});

test("eating the apple grows snake by 1, respawns apple, and timer keeps ticking", () => {
  const state = createInitialGameState({ durationId: "quick", status: "playing" });
  state.apple = { x: 7, y: 10 };

  const next = updateGame(state, { deltaMs: 200, rng: () => 0 });
  assert.equal(next.status, "playing");
  assert.equal(next.player.body.length, 4);
  assert.equal(next.player.apples, 1);
  assert.equal(next.lastEvent, "player_ate");
  assert.equal(next.remainingMs, 119_800);
  assert.ok(next.apple);
  assert.notDeepEqual(next.apple, { x: 7, y: 10 });
});

test("head clash: shorter snake wins and equal lengths draw", () => {
  const base = {
    cols: 30,
    rows: 20,
    playerWillEat: false,
    cpuWillEat: false,
  };

  const makeBody = (startX, dx, len) =>
    Array.from({ length: len }, (_, i) => ({ x: startX + i * dx, y: 10 }));

  const playerShorter = evaluateTickCollisions({
    ...base,
    player: { body: makeBody(10, -1, 5) },
    cpu: { body: makeBody(12, 1, 8) },
    nextPlayerHead: { x: 11, y: 10 },
    nextCpuHead: { x: 11, y: 10 },
  });
  assert.equal(playerShorter.gameOver, true);
  assert.equal(playerShorter.winner, "player");
  assert.equal(
    playerShorter.reason,
    "Victory! Your shorter snake won the front head-to-head collision."
  );

  const cpuShorter = evaluateTickCollisions({
    ...base,
    player: { body: makeBody(10, -1, 10) },
    cpu: { body: makeBody(12, 1, 4) },
    nextPlayerHead: { x: 11, y: 10 },
    nextCpuHead: { x: 11, y: 10 },
  });
  assert.equal(cpuShorter.gameOver, true);
  assert.equal(cpuShorter.winner, "cpu");
  assert.equal(
    cpuShorter.reason,
    "Defeat! CPU's shorter snake won the front head-to-head collision."
  );

  const equalDraw = evaluateTickCollisions({
    ...base,
    player: { body: makeBody(10, -1, 7) },
    cpu: { body: makeBody(12, 1, 7) },
    nextPlayerHead: { x: 11, y: 10 },
    nextCpuHead: { x: 11, y: 10 },
  });
  assert.equal(equalDraw.gameOver, true);
  assert.equal(equalDraw.winner, "draw");
  assert.equal(equalDraw.reason, "Draw! Both snakes collided head-to-head.");
});

test("head-swap clash in same tick resolves with shorter snake winning", () => {
  const swapResult = evaluateTickCollisions({
    cols: 30,
    rows: 20,
    playerWillEat: false,
    cpuWillEat: false,
    player: {
      body: [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
        { x: 7, y: 10 },
      ],
    },
    cpu: {
      body: [
        { x: 11, y: 10 },
        { x: 12, y: 10 },
        { x: 13, y: 10 },
      ],
    },
    nextPlayerHead: { x: 11, y: 10 },
    nextCpuHead: { x: 10, y: 10 },
  });

  assert.equal(swapResult.gameOver, true);
  assert.equal(swapResult.winner, "cpu");
  assert.equal(swapResult.clashType, "head-clash");
});

test("body collisions lose immediately regardless of length (only head-to-head lets shorter win)", () => {
  // Shorter player hitting CPU body still loses
  const shorterPlayerHitsCpuBody = evaluateTickCollisions({
    cols: 30,
    rows: 20,
    playerWillEat: false,
    cpuWillEat: false,
    player: { body: [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }] },
    cpu: {
      body: [
        { x: 11, y: 8 },
        { x: 11, y: 9 },
        { x: 11, y: 10 },
        { x: 11, y: 11 },
        { x: 11, y: 12 },
      ],
    },
    nextPlayerHead: { x: 11, y: 10 },
    nextCpuHead: { x: 11, y: 7 },
  });
  assert.equal(shorterPlayerHitsCpuBody.gameOver, true);
  assert.equal(shorterPlayerHitsCpuBody.winner, "cpu");
  assert.equal(
    shorterPlayerHitsCpuBody.reason,
    "Defeat! You collided with the CPU's body."
  );

  // Shorter CPU hitting player body still loses
  const shorterCpuHitsPlayerBody = evaluateTickCollisions({
    cols: 30,
    rows: 20,
    playerWillEat: false,
    cpuWillEat: false,
    player: {
      body: [
        { x: 10, y: 8 },
        { x: 10, y: 9 },
        { x: 10, y: 10 },
        { x: 10, y: 11 },
        { x: 10, y: 12 },
      ],
    },
    cpu: { body: [{ x: 11, y: 10 }, { x: 12, y: 10 }, { x: 13, y: 10 }] },
    nextPlayerHead: { x: 10, y: 7 },
    nextCpuHead: { x: 10, y: 10 },
  });
  assert.equal(shorterCpuHitsPlayerBody.gameOver, true);
  assert.equal(shorterCpuHitsPlayerBody.winner, "player");
  assert.equal(
    shorterCpuHitsPlayerBody.reason,
    "Victory! CPU collided with your body."
  );
});

test("longer or equal snake hitting opponent body loses immediately", () => {
  const cpuHitsPlayerBody = evaluateTickCollisions({
    cols: 30,
    rows: 20,
    playerWillEat: false,
    cpuWillEat: false,
    player: { body: [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }] },
    cpu: {
      body: [
        { x: 11, y: 11 },
        { x: 12, y: 11 },
        { x: 13, y: 11 },
        { x: 14, y: 11 },
      ],
    },
    nextPlayerHead: { x: 10, y: 9 },
    nextCpuHead: { x: 10, y: 11 },
  });
  assert.equal(cpuHitsPlayerBody.gameOver, true);
  assert.equal(cpuHitsPlayerBody.winner, "player");
  assert.equal(cpuHitsPlayerBody.reason, "Victory! CPU collided with your body.");

  const playerHitsCpuBody = evaluateTickCollisions({
    cols: 30,
    rows: 20,
    playerWillEat: false,
    cpuWillEat: false,
    player: {
      body: [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
        { x: 7, y: 10 },
      ],
    },
    cpu: { body: [{ x: 11, y: 9 }, { x: 11, y: 10 }, { x: 11, y: 11 }] },
    nextPlayerHead: { x: 11, y: 10 },
    nextCpuHead: { x: 11, y: 8 },
  });
  assert.equal(playerHitsCpuBody.gameOver, true);
  assert.equal(playerHitsCpuBody.winner, "cpu");
  assert.equal(playerHitsCpuBody.reason, "Defeat! You collided with the CPU's body.");
});

test("speed options control tick elapsedMs independently of CPU AI difficulty", () => {
  const turboState = createInitialGameState({
    difficultyId: "light",
    speedId: "turbo",
    durationId: "quick",
    status: "playing",
  });
  const afterTick = updateGame(turboState, { rng: () => 0.99 });
  assert.equal(afterTick.remainingMs, 120_000 - 80);
});

test("timer expiration awards victory to longer snake or draw when equal", () => {
  const state = createInitialGameState({ durationId: "quick", status: "playing" });
  state.player.body.push({ x: 3, y: 10 }); // length 4 vs CPU length 3
  state.remainingMs = 100;

  const ended = updateGame(state, { deltaMs: 150 });
  assert.equal(ended.status, "gameover");
  assert.equal(ended.remainingMs, 0);
  assert.equal(ended.outcome.winner, "player");
  assert.equal(
    ended.outcome.reason,
    "Victory! You survived and have the greater length."
  );

  const cpuWonTimer = evaluateTimeExpiration(
    [{ x: 1, y: 1 }, { x: 0, y: 1 }],
    [{ x: 5, y: 5 }, { x: 6, y: 5 }, { x: 7, y: 5 }]
  );
  assert.equal(cpuWonTimer.winner, "cpu");
  assert.equal(cpuWonTimer.reason, "Defeat! CPU has the greater length.");

  const drawTimer = evaluateTimeExpiration(
    [{ x: 1, y: 1 }, { x: 0, y: 1 }],
    [{ x: 5, y: 5 }, { x: 6, y: 5 }]
  );
  assert.equal(drawTimer.winner, "draw");
  assert.equal(drawTimer.reason, "Match Draw! Both snakes have equal length.");
});

test("CPU AI protects head when longer and attacks player head when shorter", () => {
  // Longer CPU at (12,10) moving LEFT avoids (11,10) threatened by shorter player at (10,10)
  const defensiveDir = chooseCpuDirection({
    cpu: {
      body: [
        { x: 12, y: 10 },
        { x: 13, y: 10 },
        { x: 14, y: 10 },
        { x: 15, y: 10 },
      ],
      direction: "LEFT",
    },
    player: {
      body: [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
      ],
      direction: "RIGHT",
    },
    apple: { x: 5, y: 10 },
    cols: 30,
    rows: 20,
    difficultyId: "hard",
  });
  assert.notEqual(defensiveDir, "LEFT");

  // Shorter CPU at (12,10) moving LEFT intercepts longer player moving RIGHT into (11,10)
  for (const level of ["intense", "hard", "impossible"]) {
    const attackDir = chooseCpuDirection({
      cpu: {
        body: [
          { x: 12, y: 10 },
          { x: 13, y: 10 },
          { x: 14, y: 10 },
        ],
        direction: "LEFT",
      },
      player: {
        body: [
          { x: 10, y: 10 },
          { x: 9, y: 10 },
          { x: 8, y: 10 },
          { x: 7, y: 10 },
        ],
        direction: "RIGHT",
      },
      apple: { x: 25, y: 2 },
      cols: 30,
      rows: 20,
      difficultyId: level,
    });
    assert.equal(attackDir, "LEFT");
  }

  // Light AI still returns a valid safe move
  const lightDir = chooseCpuDirection({
    cpu: {
      body: [
        { x: 12, y: 10 },
        { x: 13, y: 10 },
        { x: 14, y: 10 },
      ],
      direction: "LEFT",
    },
    player: {
      body: [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
      ],
      direction: "RIGHT",
    },
    apple: { x: 12, y: 5 },
    cols: 30,
    rows: 20,
    difficultyId: "light",
    rng: () => 0.99,
  });
  assert.equal(lightDir, "UP");

  // Impossible shorter CPU avoids crashing into adjacent longer player body segment
  const impossibleAvoidsBody = chooseCpuDirection({
    cpu: {
      body: [
        { x: 11, y: 10 },
        { x: 12, y: 10 },
        { x: 13, y: 10 },
      ],
      direction: "LEFT",
    },
    player: {
      body: [
        { x: 10, y: 7 },
        { x: 10, y: 8 },
        { x: 10, y: 9 },
        { x: 10, y: 10 },
        { x: 10, y: 11 },
      ],
      direction: "UP",
    },
    apple: { x: 28, y: 18 },
    cols: 30,
    rows: 20,
    difficultyId: "impossible",
  });
  assert.notEqual(impossibleAvoidsBody, "LEFT");
});
