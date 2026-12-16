import { StockDetail } from "@/components/stocks/stock-detail";
import { findStock } from "@tickr/shared";
import { notFound } from "next/navigation";

export async function StockContent({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const stock = findStock((await params).symbol);
  if (!stock) notFound();
  return <StockDetail stock={stock} />;
}
