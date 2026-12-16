import { LogoMark } from "@/components/layout/logo-mark";
import { cn } from "cn";
import { useTranslations } from "next-intl";

export function Logo({ className }: { className?: string }) {
  const t = useTranslations("app");

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="text-primary" />
      <span className="text-lg font-bold tracking-tight group-data-[collapsible=icon]:hidden">
        {t("name")}
      </span>
    </span>
  );
}
