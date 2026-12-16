import type { Period } from "@tickr/shared";

type TickUnit = "hour" | "day" | "month" | "year";

type AxisSettings = {
  unit: TickUnit;
  every: number;
  label: Intl.DateTimeFormatOptions;
  detail: Intl.DateTimeFormatOptions;
};

const DATE_AND_TIME: Intl.DateTimeFormatOptions = {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
};
const FULL_DATE: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "short",
  year: "numeric",
};

export const AXIS_SETTINGS: Record<Period, AxisSettings> = {
  "1D": {
    unit: "hour",
    every: 4,
    label: { hour: "2-digit", minute: "2-digit" },
    detail: DATE_AND_TIME,
  },
  "1W": {
    unit: "day",
    every: 1,
    label: { weekday: "short", day: "numeric" },
    detail: DATE_AND_TIME,
  },
  "1M": {
    unit: "day",
    every: 5,
    label: { day: "numeric", month: "short" },
    detail: DATE_AND_TIME,
  },
  "3M": {
    unit: "day",
    every: 14,
    label: { day: "numeric", month: "short" },
    detail: FULL_DATE,
  },
  "6M": {
    unit: "month",
    every: 1,
    label: { month: "short" },
    detail: FULL_DATE,
  },
  "1Y": {
    unit: "month",
    every: 2,
    label: { month: "short", year: "2-digit" },
    detail: FULL_DATE,
  },
  "5Y": {
    unit: "year",
    every: 1,
    label: { year: "numeric" },
    detail: FULL_DATE,
  },
};

function startOfUnit(date: Date, unit: TickUnit, every: number) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  if (unit === "hour") {
    const hour = Math.floor(date.getHours() / every) * every;
    return new Date(year, month, day, hour);
  }
  if (unit === "day") return new Date(year, month, day);
  if (unit === "month") return new Date(year, month, 1);
  return new Date(year, 0, 1);
}

function addUnits(date: Date, unit: TickUnit, amount: number) {
  const next = new Date(date);
  if (unit === "hour") next.setHours(next.getHours() + amount);
  if (unit === "day") next.setDate(next.getDate() + amount);
  if (unit === "month") next.setMonth(next.getMonth() + amount);
  if (unit === "year") next.setFullYear(next.getFullYear() + amount);
  return next;
}

export function getTimeTicks(start: number, end: number, period: Period) {
  const { unit, every } = AXIS_SETTINGS[period];
  const ticks: number[] = [];
  let tick = startOfUnit(new Date(start), unit, every);

  while (tick.getTime() <= end) {
    if (tick.getTime() >= start) ticks.push(tick.getTime());
    tick = addUnits(tick, unit, every);
  }
  return ticks;
}
