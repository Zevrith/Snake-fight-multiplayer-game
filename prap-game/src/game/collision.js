import { isSamePoint } from "./movement.js";

/**
 * Returns true if the point lies outside the arena boundaries.
 */
export function isOutOfBounds(point, cols, rows) {
  return point.x < 0 || point.x >= cols || point.y < 0 || point.y >= rows;
}

function hitsBody(point, body) {
  return body.some((segment) => isSamePoint(point, segment));
}

function formatPlayerDefeat(cause) {
  switch (cause) {
    case "opponent":
      return "Defeat! You collided with the CPU's body.";
    case "self":
      return "Defeat! You collided with your own body.";
    case "wall":
      return "Defeat! You hit the arena wall.";
    default:
      return "Defeat! You crashed.";
  }
}

function formatPlayerVictoryFromCpuCrash(cause) {
  switch (cause) {
    case "opponent":
      return "Victory! CPU collided with your body.";
    case "self":
      return "Victory! CPU collided with its own body.";
    case "wall":
      return "Victory! CPU hit the arena wall.";
    default:
      return "Victory! CPU crashed.";
  }
}

/**
 * Evaluates simultaneous movement collisions for both snakes in strict order:
 * 1. Head-to-head collisions (same target cell or head-position swap), where the
 *    strictly SHORTER snake wins and equal lengths produce a draw.
 * 2. Wall, self-body, and opponent-body collisions (attacker loses regardless of length).
 */
export function evaluateTickCollisions({
  player,
  cpu,
  nextPlayerHead,
  nextCpuHead,
  playerWillEat,
  cpuWillEat,
  cols,
  rows,
}) {
  const playerLen = player.body.length;
  const cpuLen = cpu.body.length;
  const playerWall = isOutOfBounds(nextPlayerHead, cols, rows);
  const cpuWall = isOutOfBounds(nextCpuHead, cols, rows);

  const sameHeadCell = !playerWall && !cpuWall && isSamePoint(nextPlayerHead, nextCpuHead);
  const headSwap =
    isSamePoint(nextPlayerHead, cpu.body[0]) && isSamePoint(nextCpuHead, player.body[0]);

  if (sameHeadCell || headSwap) {
    const clashPoint = nextPlayerHead;

    if (playerLen < cpuLen) {
      return {
        gameOver: true,
        winner: "player",
        reason: "Victory! Your shorter snake won the front head-to-head collision.",
        clashType: "head-clash",
        clashPoint,
        playerDead: false,
        cpuDead: true,
      };
    }

    if (cpuLen < playerLen) {
      return {
        gameOver: true,
        winner: "cpu",
        reason: "Defeat! CPU's shorter snake won the front head-to-head collision.",
        clashType: "head-clash",
        clashPoint,
        playerDead: true,
        cpuDead: false,
      };
    }

    return {
      gameOver: true,
      winner: "draw",
      reason: "Draw! Both snakes collided head-to-head.",
      clashType: "head-clash",
      clashPoint,
      playerDead: true,
      cpuDead: true,
    };
  }

  const playerSelfBody = playerWillEat ? player.body : player.body.slice(0, -1);
  const cpuSelfBody = cpuWillEat ? cpu.body : cpu.body.slice(0, -1);
  const cpuBodyForPlayerCheck = cpuWillEat ? cpu.body : cpu.body.slice(0, -1);
  const playerBodyForCpuCheck = playerWillEat ? player.body : player.body.slice(0, -1);

  let playerCause = null;
  if (playerWall) {
    playerCause = "wall";
  } else if (hitsBody(nextPlayerHead, playerSelfBody)) {
    playerCause = "self";
  } else if (hitsBody(nextPlayerHead, cpuBodyForPlayerCheck)) {
    playerCause = "opponent";
  }

  let cpuCause = null;
  if (cpuWall) {
    cpuCause = "wall";
  } else if (hitsBody(nextCpuHead, cpuSelfBody)) {
    cpuCause = "self";
  } else if (hitsBody(nextCpuHead, playerBodyForCpuCheck)) {
    cpuCause = "opponent";
  }

  if (playerCause && cpuCause) {
    return {
      gameOver: true,
      winner: "draw",
      reason: "Draw! Both snakes crashed simultaneously.",
      clashType: "double-crash",
      clashPoint: nextPlayerHead,
      playerDead: true,
      cpuDead: true,
    };
  }

  if (playerCause) {
    return {
      gameOver: true,
      winner: "cpu",
      reason: formatPlayerDefeat(playerCause),
      clashType: playerCause,
      clashPoint: nextPlayerHead,
      playerDead: true,
      cpuDead: false,
    };
  }

  if (cpuCause) {
    return {
      gameOver: true,
      winner: "player",
      reason: formatPlayerVictoryFromCpuCrash(cpuCause),
      clashType: cpuCause,
      clashPoint: nextCpuHead,
      playerDead: false,
      cpuDead: true,
    };
  }

  return {
    gameOver: false,
    winner: null,
    reason: null,
    clashType: null,
    clashPoint: null,
    playerDead: false,
    cpuDead: false,
  };
}

/**
 * Resolves match outcome when the countdown timer reaches zero:
 * the longer snake wins, or equal lengths result in a draw.
 */
export function evaluateTimeExpiration(playerBody, cpuBody) {
  if (playerBody.length > cpuBody.length) {
    return {
      gameOver: true,
      winner: "player",
      reason: "Victory! You survived and have the greater length.",
      clashType: "timer",
      clashPoint: null,
      playerDead: false,
      cpuDead: false,
    };
  }

  if (cpuBody.length > playerBody.length) {
    return {
      gameOver: true,
      winner: "cpu",
      reason: "Defeat! CPU has the greater length.",
      clashType: "timer",
      clashPoint: null,
      playerDead: false,
      cpuDead: false,
    };
  }

  return {
    gameOver: true,
    winner: "draw",
    reason: "Match Draw! Both snakes have equal length.",
    clashType: "timer",
    clashPoint: null,
    playerDead: false,
    cpuDead: false,
  };
}
