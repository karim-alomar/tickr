import { STOCK_TILE_TONES } from "@/config/constants/stock";
import { STOCK_SYMBOLS, type StockSymbol } from "@tickr/shared";
import { cva } from "class-variance-authority";
import { cn } from "cn";

const tile = cva(
  "grid size-11 shrink-0 place-items-center rounded-control text-base font-bold",
  {
    variants: {
      tone: {
        primary: "bg-primary-soft text-primary",
        warm: "bg-warm-soft text-warm-strong",
        info: "bg-info-soft text-info-strong",
      },
    },
  },
);

export function StockTile({
  symbol,
  className,
}: {
  symbol: StockSymbol;
  className?: string;
}) {
  const tone =
    STOCK_TILE_TONES[STOCK_SYMBOLS.indexOf(symbol) % STOCK_TILE_TONES.length];

  return (
    <span aria-hidden="true" className={cn(tile({ tone }), className)}>
      {symbol.charAt(0)}
    </span>
  );
}
