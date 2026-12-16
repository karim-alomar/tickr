"use client";

import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import {
  AXIS_SETTINGS,
  CHART_TICK_COUNT,
  CHART_TICK_STYLE,
  PRICE_CHART_CONFIG,
} from "@/config/constants/chart";
import { useMarketFormat } from "@/hooks/use-market-format";
import type { Period, PricePoint } from "@tickr/shared";
import { scaleTime } from "d3-scale";
import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  XAxis,
  YAxis,
} from "recharts";

type PriceChartProps = {
  points: PricePoint[];
  period: Period;
  label: string;
};

export function PriceChart({ points, period, label }: PriceChartProps) {
  const id = useId();
  const format = useMarketFormat();
  const first = points[0];
  const last = points.at(-1);

  if (!first || !last) return null;

  const axis = AXIS_SETTINGS[period];
  const timeTicks = scaleTime()
    .domain([first.time, last.time])
    .ticks(CHART_TICK_COUNT)
    .map(Number);
  const fadeId = `${id}-fade`;
  const dotsId = `${id}-dots`;

  return (
    <div dir="ltr" role="group" aria-label={label}>
      <ChartContainer
        config={PRICE_CHART_CONFIG}
        className="aspect-auto h-72 w-full md:h-96"
      >
        <AreaChart
          data={points}
          margin={{ top: 12, right: 0, bottom: 0, left: 0 }}
        >
          <defs>
            <linearGradient id={fadeId} x1="0" x2="0" y1="0" y2="1">
              <stop
                offset="0"
                stopColor="var(--color-price)"
                stopOpacity={0.22}
              />
              <stop offset="1" stopColor="var(--color-price)" stopOpacity={0} />
            </linearGradient>
            <pattern
              id={dotsId}
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx="2"
                cy="2"
                r="0.9"
                fill="var(--color-price)"
                fillOpacity={0.4}
              />
            </pattern>
          </defs>
          <CartesianGrid stroke="var(--line)" />
          <XAxis
            dataKey="time"
            type="number"
            scale="time"
            domain={[first.time, last.time]}
            ticks={timeTicks}
            tickFormatter={(time: number) => format.date(time, axis.label)}
            tickLine={false}
            axisLine={false}
            tick={CHART_TICK_STYLE}
            tickMargin={12}
            minTickGap={28}
            height={36}
          />
          <YAxis
            domain={["auto", "auto"]}
            tickCount={CHART_TICK_COUNT}
            orientation="right"
            interval={0}
            tick={CHART_TICK_STYLE}
            tickFormatter={(price: number) => format.price(price)}
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            width={78}
          />
          <ChartTooltip
            isAnimationActive={false}
            cursor={{ stroke: "var(--ink-2)", strokeDasharray: "4 4" }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload as PricePoint | undefined;
              if (!active || !point) return null;
              return (
                <div className="num flex items-baseline gap-2 rounded-full bg-ink px-3.5 py-1.5 text-background shadow-float">
                  <span className="text-sm font-semibold">
                    {format.price(point.price)}
                  </span>
                  <span className="text-xs opacity-80">
                    {format.date(point.time, axis.detail)}
                  </span>
                </div>
              );
            }}
          />
          <Area
            dataKey="price"
            type="linear"
            stroke="none"
            fill={`url(#${dotsId})`}
            fillOpacity={1}
            activeDot={false}
            isAnimationActive={false}
          />
          <Area
            dataKey="price"
            type="linear"
            stroke="var(--color-price)"
            strokeWidth={2}
            strokeLinejoin="round"
            fill={`url(#${fadeId})`}
            fillOpacity={1}
            activeDot={{
              r: 5,
              fill: "var(--color-price)",
              stroke: "var(--card)",
              strokeWidth: 3,
            }}
            isAnimationActive={false}
          />
          <ReferenceDot
            x={last.time}
            y={last.price}
            r={4.5}
            fill="var(--color-price)"
            stroke="var(--card)"
            strokeWidth={2}
            ifOverflow="visible"
          />
        </AreaChart>
      </ChartContainer>
    </div>
  );
}
