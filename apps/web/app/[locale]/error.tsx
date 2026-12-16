"use client";

import { StateMessage } from "@/components/state-message";
import { Button } from "@/components/ui/button";
import { TriangleAlertIcon } from "lucide-react";
import { useTranslations } from "next-intl";

export default function ErrorPage({ retry }: { retry: () => void }) {
  const t = useTranslations("common");

  return (
    <div className="flex flex-1 items-center justify-center">
      <StateMessage
        icon={TriangleAlertIcon}
        title={t("errorTitle")}
        description={t("genericError")}
      >
        <Button onClick={retry}>{t("retry")}</Button>
      </StateMessage>
    </div>
  );
}
