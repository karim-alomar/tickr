import { PageHeading } from "@/components/layout/page-heading";
import { MarketsView } from "@/components/stocks/markets-view";
import { getTranslations } from "next-intl/server";

export default async function MarketsPage() {
  const t = await getTranslations("markets");

  return (
    <>
      <PageHeading title={t("title")} description={t("description")} />
      <MarketsView />
    </>
  );
}
