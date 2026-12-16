import {
  appendPrice,
  PERIOD_RANGES,
  type Period,
  type PricePoint,
  type Quote,
  type StockSymbol,
} from "@tickr/shared";
import type { StockProfile } from "./profiles";
import { createRandom, gaussian, type Random } from "./random";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const YEAR = 365 * DAY;

const FINEST_STEP = 5 * MINUTE;
const MAX_AGE = 5 * YEAR + 7 * DAY;
const RESOLUTIONS = [
  { maxAge: 8 * DAY, step: FINEST_STEP },
  { maxAge: 92 * DAY, step: HOUR },
  { maxAge: MAX_AGE, step: DAY },
];

const TICK_VOLATILITY = 0.0004;
const TICK_REVERSION = 0.0001;
const TREND_POINTS = 32;

const roundPrice = (price: number) =>
  Math.max(0.01, Math.round(price * 100) / 100);

function createPastPrices(
  profile: StockProfile,
  random: Random,
  now: number,
): PricePoint[] {
  const points: PricePoint[] = [];
  let time = Math.floor(now / FINEST_STEP) * FINEST_STEP;
  let price = profile.price;

  for (const { maxAge, step } of RESOLUTIONS) {
    const years = step / YEAR;
    const growth = Math.log(1 + profile.yearlyGrowth) * years;
    const volatility = profile.yearlyVolatility * Math.sqrt(years);

    while (now - time < maxAge) {
      points.push({ time, price: roundPrice(price) });
      price /= Math.exp(growth + volatility * gaussian(random));
      time -= step;
    }
  }

  return points.reverse();
}

export class PriceSeries {
  private readonly random: Random;
  private past: PricePoint[];
  private live: PricePoint;
  private exactPrice: number;

  constructor(
    private readonly symbol: StockSymbol,
    private readonly profile: StockProfile,
    now: number,
  ) {
    this.random = createRandom(symbol);
    this.past = createPastPrices(profile, this.random, now);
    this.exactPrice = profile.price;
    this.live = { time: now, price: roundPrice(profile.price) };
  }

  tick(now: number): Quote {
    const isNewStep =
      Math.floor(now / FINEST_STEP) !==
      Math.floor(this.live.time / FINEST_STEP);
    if (isNewStep) {
      this.past = this.past.filter((point) => point.time >= now - MAX_AGE);
      this.past.push(this.live);
    }

    const pull =
      TICK_REVERSION * Math.log(this.profile.price / this.exactPrice);
    this.exactPrice *= Math.exp(pull + TICK_VOLATILITY * gaussian(this.random));
    this.live = { time: now, price: roundPrice(this.exactPrice) };
    return this.quote();
  }

  quote(): Quote {
    const start = this.live.time - PERIOD_RANGES["1D"].duration;
    const first = this.past.find((point) => point.time >= start) ?? this.live;
    return { symbol: this.symbol, ...this.live, open: first.price };
  }

  history(period: Period): PricePoint[] {
    const { duration, step } = PERIOD_RANGES[period];
    const start = this.live.time - duration;
    const points: PricePoint[] = [];
    let previousStep: number | undefined;

    for (const point of this.past) {
      if (point.time < start) continue;
      const currentStep = Math.floor(point.time / step);
      if (points.length > 1 && currentStep === previousStep) points.pop();
      points.push(point);
      previousStep = currentStep;
    }

    return appendPrice(points, this.live, period);
  }

  trend(): number[] {
    const points = this.history("1D");
    const stride = (points.length - 1) / (TREND_POINTS - 1);
    return Array.from(
      { length: TREND_POINTS },
      (_, index) =>
        points[Math.round(index * stride)]?.price ?? this.live.price,
    );
  }
}
