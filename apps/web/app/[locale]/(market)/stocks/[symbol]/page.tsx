import { StockDetail } from "@/components/stocks/stock-detail";
import { Skeleton } from "@/components/ui/skeleton";
import { findStock, STOCKS } from "@tickr/shared";
import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type StockPageProps = PageProps<"/[locale]/stocks/[symbol]">;

export function generateStaticParams() {
  return STOCKS.map(({ symbol }) => ({ symbol }));
}

export async function generateMetadata({
  params,
}: StockPageProps): Promise<Metadata> {
  const { symbol } = await params;
  const stock = findStock(symbol);
  if (!stock) return {};
  return { title: `${stock.name[await getLocale()]} (${symbol})` };
}

async function StockContent({ params }: Pick<StockPageProps, "params">) {
  const stock = findStock((await params).symbol);
  if (!stock) notFound();
  return <StockDetail stock={stock} />;
}

export default function StockPage({ params }: StockPageProps) {
  return (
    <Suspense fallback={<Skeleton className="h-[640px] rounded-surface" />}>
      <StockContent params={params} />
    </Suspense>
  );
}
