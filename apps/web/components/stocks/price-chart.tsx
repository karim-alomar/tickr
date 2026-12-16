"use client";

import { ChartMeasureSummary } from "@/components/stocks/chart-measure-summary";
import { ChartTooltipCard } from "@/components/stocks/chart-tooltip-card";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import {
  AXIS_SETTINGS,
  CHART_TICK_COUNT,
  CHART_TICK_STYLE,
  FALLING_CHART_CONFIG,
  RISING_CHART_CONFIG,
} from "@/config/constants/chart";
import { useChartMeasure } from "@/hooks/use-chart-measure";
import { useMarketFormat } from "@/hooks/use-market-format";
import type { Period, PricePoint } from "@tickr/shared";
import { scaleTime } from "d3-scale";
import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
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
  const { selection, anchor, clear, handlers } = useChartMeasure(
    points,
    period,
  );
  const first = points[0];
  const last = points.at(-1);

  if (!first || !last) return null;

  const axis = AXIS_SETTINGS[period];
  const config =
    last.price >= first.price ? RISING_CHART_CONFIG : FALLING_CHART_CONFIG;
  const timeTicks = scaleTime()
    .domain([first.time, last.time])
    .ticks(CHART_TICK_COUNT)
    .map(Number);
  const fadeId = `${id}-fade`;

  return (
    <div className="grid gap-3">
      <div className="flex min-h-8 items-center">
        <ChartMeasureSummary
          selection={selection}
          dateFormat={axis.detail}
          onClear={clear}
        />
      </div>
      <div
        dir="ltr"
        role="group"
        aria-label={label}
        className="cursor-crosshair select-none"
      >
        <ChartContainer config={config} className="aspect-auto h-72 w-full md:h-96">
          <AreaChart
            data={points}
            margin={{ top: 12, right: 0, bottom: 0, left: 0 }}
            {...handlers}
          >
            <defs>
              <linearGradient id={fadeId} x1="0" x2="0" y1="0" y2="1">
                <stop
                  offset="0"
                  stopColor="var(--color-price)"
                  stopOpacity={0.2}
                />
                <stop
                  offset="1"
                  stopColor="var(--color-price)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--line)" vertical={false} />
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
            {selection && (
              <ReferenceArea
                x1={selection.from.time}
                x2={selection.to.time}
                fill="var(--color-price)"
                fillOpacity={0.1}
                stroke="var(--color-price)"
                strokeOpacity={0.5}
                strokeDasharray="4 4"
                ifOverflow="visible"
              />
            )}
            <ChartTooltip
              isAnimationActive={false}
              cursor={{ stroke: "var(--ink-3)", strokeDasharray: "4 4" }}
              content={({ active, payload }) => {
                const point = payload?.[0]?.payload as PricePoint | undefined;
                if (!active || !point) return null;
                return (
                  <ChartTooltipCard
                    point={point}
                    base={anchor ?? first}
                    dateFormat={axis.detail}
                  />
                );
              }}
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
    </div>
  );
}
