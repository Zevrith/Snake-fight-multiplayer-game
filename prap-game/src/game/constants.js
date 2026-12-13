export const GRID_COLS = 30;
export const GRID_ROWS = 20;

export const DIRECTIONS = {
  UP: { dx: 0, dy: -1, name: "UP" },
  DOWN: { dx: 0, dy: 1, name: "DOWN" },
  LEFT: { dx: -1, dy: 0, name: "LEFT" },
  RIGHT: { dx: 1, dy: 0, name: "RIGHT" },
};

export const OPPOSITE_DIRECTION = {
  UP: "DOWN",
  DOWN: "UP",
  LEFT: "RIGHT",
  RIGHT: "LEFT",
};

export const MATCH_DURATIONS = {
  quick: {
    id: "quick",
    label: "2:00",
    subtitle: "Quick Match",
    durationMs: 2 * 60 * 1000,
  },
  standard: {
    id: "standard",
    label: "4:00",
    subtitle: "Standard",
    durationMs: 4 * 60 * 1000,
  },
  long: {
    id: "long",
    label: "6:00",
    subtitle: "Long Match",
    durationMs: 6 * 60 * 1000,
  },
};

export const DIFFICULTIES = {
  easy: {
    id: "easy",
    label: "Casual",
    tickMs: 165,
    cpuMistakeRate: 0.24,
    protectWhenLonger: false,
    huntWhenShorter: false,
  },
  normal: {
    id: "normal",
    label: "Smart",
    tickMs: 135,
    cpuMistakeRate: 0.05,
    protectWhenLonger: true,
    huntWhenShorter: true,
  },
  hard: {
    id: "hard",
    label: "Ruthless",
    tickMs: 108,
    cpuMistakeRate: 0,
    protectWhenLonger: true,
    huntWhenShorter: true,
  },
};

export const INITIAL_PLAYER_BODY = [
  { x: 6, y: 10 },
  { x: 5, y: 10 },
  { x: 4, y: 10 },
];

export const INITIAL_CPU_BODY = [
  { x: 23, y: 10 },
  { x: 24, y: 10 },
  { x: 25, y: 10 },
];
