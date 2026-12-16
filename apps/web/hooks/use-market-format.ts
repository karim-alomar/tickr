"use client";

import { useLocale } from "next-intl";
import { useMemo } from "react";

export function useMarketFormat() {
  const locale = useLocale();

  return useMemo(() => {
    const price = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    });
    const change = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      signDisplay: "exceptZero",
    });
    const percent = new Intl.NumberFormat("en-US", {
      style: "percent",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      signDisplay: "exceptZero",
    });

    return {
      price: (value: number) => price.format(value),
      change: (value: number) => change.format(value),
      percent: (value: number) => percent.format(value),
      date: (time: number, options: Intl.DateTimeFormatOptions) =>
        new Intl.DateTimeFormat(`${locale}-u-nu-latn`, options).format(time),
    };
  }, [locale]);
}
