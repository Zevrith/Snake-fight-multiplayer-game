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

export const SPEED_OPTIONS = {
  slow: {
    id: "slow",
    label: "Slow",
    subtitle: "Relaxed pace",
    tickMs: 175,
  },
  normal: {
    id: "normal",
    label: "Normal",
    subtitle: "Balanced pace",
    tickMs: 135,
  },
  fast: {
    id: "fast",
    label: "Fast",
    subtitle: "Arcade speed",
    tickMs: 105,
  },
  turbo: {
    id: "turbo",
    label: "Turbo",
    subtitle: "Lightning reflexes",
    tickMs: 80,
  },
};

export const DIFFICULTIES = {
  light: {
    id: "light",
    label: "Light",
    subtitle: "Forgiving CPU, focuses on apples",
    cpuMistakeRate: 0.28,
    protectWhenLonger: false,
    huntWhenShorter: false,
    huntRange: 0,
    lookaheadDepth: 0,
  },
  intense: {
    id: "intense",
    label: "Intense",
    subtitle: "Smart dodging & head-clash counterplay",
    cpuMistakeRate: 0.06,
    protectWhenLonger: true,
    huntWhenShorter: true,
    huntRange: 4,
    lookaheadDepth: 1,
  },
  hard: {
    id: "hard",
    label: "Hard",
    subtitle: "Aggressive hunter with space awareness",
    cpuMistakeRate: 0,
    protectWhenLonger: true,
    huntWhenShorter: true,
    huntRange: 9,
    lookaheadDepth: 1,
  },
  impossible: {
    id: "impossible",
    label: "Impossible",
    subtitle: "Relentless grandmaster interception & defense",
    cpuMistakeRate: 0,
    protectWhenLonger: true,
    huntWhenShorter: true,
    huntRange: Infinity,
    lookaheadDepth: 2,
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
