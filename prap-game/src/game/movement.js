import { DIRECTIONS, OPPOSITE_DIRECTION } from "./constants.js";

/**
 * Checks whether two grid coordinates represent the same cell.
 */
export function isSamePoint(a, b) {
  return Boolean(a && b && a.x === b.x && a.y === b.y);
}

/**
 * Serializes a grid point into a stable lookup key.
 */
export function pointKey(point) {
  return `${point.x},${point.y}`;
}

/**
 * Returns true if dirA and dirB are 180-degree opposites.
 */
export function isOppositeDirection(dirA, dirB) {
  return OPPOSITE_DIRECTION[dirA] === dirB;
}

/**
 * Computes the next head cell given a starting cell and direction name.
 */
export function getNextHead(head, directionName) {
  const vector = DIRECTIONS[directionName];
  return {
    x: head.x + vector.dx,
    y: head.y + vector.dy,
  };
}

/**
 * Consumes queued directional inputs and returns the next valid direction
 * along with the remaining queue, preventing accidental 180-degree reversals.
 */
export function resolveQueuedDirection(currentDirection, directionQueue) {
  if (!directionQueue || directionQueue.length === 0) {
    return { nextDirection: currentDirection, remainingQueue: [] };
  }

  const [candidate, ...rest] = directionQueue;
  if (!DIRECTIONS[candidate] || isOppositeDirection(currentDirection, candidate)) {
    return resolveQueuedDirection(currentDirection, rest);
  }

  return { nextDirection: candidate, remainingQueue: rest };
}

/**
 * Advances a snake's body by prepending nextHead and popping the tail unless it grew.
 */
export function advanceBody(body, nextHead, grew) {
  if (grew) {
    return [nextHead, ...body];
  }
  return [nextHead, ...body.slice(0, -1)];
}
