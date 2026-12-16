import { STOCK_SYMBOLS, type StockSymbol } from "@tickr/shared";
import { cn } from "cn";

const TONES = [
  "bg-primary-soft text-primary",
  "bg-warm-soft text-warm-strong",
  "bg-info-soft text-info-strong",
];

export function StockTile({
  symbol,
  className,
}: {
  symbol: StockSymbol;
  className?: string;
}) {
  const tone = TONES[STOCK_SYMBOLS.indexOf(symbol) % TONES.length];

  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-control text-base font-bold",
        tone,
        className,
      )}
    >
      {symbol.charAt(0)}
    </span>
  );
}
