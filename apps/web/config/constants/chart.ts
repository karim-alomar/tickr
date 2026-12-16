import type { ChartConfig } from "@/components/ui/chart";
import type { Period } from "@tickr/shared";

type AxisSettings = {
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
    label: { hour: "2-digit", minute: "2-digit" },
    detail: DATE_AND_TIME,
  },
  "1W": {
    label: { weekday: "short", day: "numeric" },
    detail: DATE_AND_TIME,
  },
  "1M": {
    label: { day: "numeric", month: "short" },
    detail: DATE_AND_TIME,
  },
  "3M": {
    label: { day: "numeric", month: "short" },
    detail: FULL_DATE,
  },
  "6M": {
    label: { month: "short" },
    detail: FULL_DATE,
  },
  "1Y": {
    label: { month: "short", year: "2-digit" },
    detail: FULL_DATE,
  },
  "5Y": {
    label: { year: "numeric" },
    detail: FULL_DATE,
  },
};

export const CHART_TICK_COUNT = 6;

export const RISING_CHART_CONFIG = {
  price: { color: "var(--success)" },
} satisfies ChartConfig;

export const FALLING_CHART_CONFIG = {
  price: { color: "var(--danger)" },
} satisfies ChartConfig;

export const CHART_TICK_STYLE = { fill: "var(--ink-2)" };

export const SPARKLINE = { width: 100, height: 32, padding: 2 };
