const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const PERIODS = ["1D", "1W", "1M", "3M", "6M", "1Y", "5Y"] as const;

export type Period = (typeof PERIODS)[number];

export type PeriodRange = {
  duration: number;
  step: number;
};

export const PERIOD_RANGES: Record<Period, PeriodRange> = {
  "1D": { duration: DAY, step: 5 * MINUTE },
  "1W": { duration: 7 * DAY, step: HOUR },
  "1M": { duration: 30 * DAY, step: 4 * HOUR },
  "3M": { duration: 91 * DAY, step: 12 * HOUR },
  "6M": { duration: 182 * DAY, step: DAY },
  "1Y": { duration: 365 * DAY, step: 2 * DAY },
  "5Y": { duration: 5 * 365 * DAY, step: 7 * DAY },
};

export function isPeriod(value: unknown): value is Period {
  return PERIODS.some((period) => period === value);
}
