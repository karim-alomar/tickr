export const TICK_INTERVAL = 1_000;
export const TICK_CHANCE = 0.45;

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
export const YEAR = 365 * DAY;

export const FINEST_STEP = 5 * MINUTE;
export const MAX_AGE = 5 * YEAR + 7 * DAY;
export const RESOLUTIONS = [
  { maxAge: 8 * DAY, step: FINEST_STEP },
  { maxAge: 92 * DAY, step: HOUR },
  { maxAge: MAX_AGE, step: DAY },
];

export const TICK_VOLATILITY = 0.0004;
export const TICK_REVERSION = 0.0001;
export const TREND_POINTS = 32;
