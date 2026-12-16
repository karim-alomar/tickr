import { StateMessage } from "@/components/state-message";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/routes";
import { CompassIcon } from "lucide-react";
import { useTranslations } from "next-intl";

export default function NotFound() {
  const t = useTranslations("notFound");

  return (
    <div className="flex flex-1 items-center justify-center">
      <StateMessage
        icon={CompassIcon}
        title={t("title")}
        description={t("description")}
      >
        <Link href={ROUTES.home} className={buttonVariants()}>
          {t("home")}
        </Link>
      </StateMessage>
    </div>
  );
}
