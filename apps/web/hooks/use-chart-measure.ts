"use client";

import type { Period, PricePoint } from "@tickr/shared";
import { useState } from "react";
import type { MouseHandlerDataParam } from "recharts";

type MeasureRange = {
  period: Period;
  start: number;
  end: number;
};

export type MeasureSelection = {
  from: PricePoint;
  to: PricePoint;
};

function activeTime(
  state: MouseHandlerDataParam,
  points: readonly PricePoint[],
): number | null {
  const index = Number(state.activeTooltipIndex);
  return Number.isInteger(index) ? (points[index]?.time ?? null) : null;
}

function closestPoint(points: readonly PricePoint[], time: number) {
  return points.reduce((closest, point) =>
    Math.abs(point.time - time) < Math.abs(closest.time - time)
      ? point
      : closest,
  );
}

export function useChartMeasure(points: readonly PricePoint[], period: Period) {
  const [range, setRange] = useState<MeasureRange | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const current = range?.period === period ? range : null;

  const selection: MeasureSelection | null =
    current && current.start !== current.end && points.length > 0
      ? {
          from: closestPoint(points, Math.min(current.start, current.end)),
          to: closestPoint(points, Math.max(current.start, current.end)),
        }
      : null;

  const anchor =
    current && points.length > 0 ? closestPoint(points, current.start) : null;

  return {
    selection,
    anchor: isDragging ? anchor : null,
    clear: () => setRange(null),
    handlers: {
      onMouseDown: (state: MouseHandlerDataParam) => {
        const time = activeTime(state, points);
        if (time === null) return;
        setRange({ period, start: time, end: time });
        setIsDragging(true);
      },
      onMouseMove: (state: MouseHandlerDataParam) => {
        if (!isDragging) return;
        const time = activeTime(state, points);
        if (time === null) return;
        setRange((previous) => previous && { ...previous, end: time });
      },
      onMouseUp: () => {
        setIsDragging(false);
        setRange((previous) =>
          previous && previous.start === previous.end ? null : previous,
        );
      },
      onMouseLeave: () => setIsDragging(false),
    },
  };
}
