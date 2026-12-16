import { LanguageSwitcher } from "@/components/language-switcher";
import { Logo } from "@/components/layout/logo";
import { LogoMark } from "@/components/layout/logo-mark";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/routes";
import { getTranslations } from "next-intl/server";
import { type ReactNode, Suspense } from "react";

export default async function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  const t = await getTranslations("app");

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col p-6 md:p-10">
        <header className="flex items-center justify-between">
          <Link href={ROUTES.home} className="rounded-tile">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <Suspense fallback={null}>
              <LanguageSwitcher />
            </Suspense>
            <ThemeSwitcher />
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center py-10">
          {children}
        </main>
      </div>
      <div className="relative hidden items-center justify-center overflow-hidden bg-primary-deep text-white lg:flex">
        <div className="weave absolute inset-0" aria-hidden="true" />
        <div className="relative grid justify-items-center gap-6 px-10 text-center">
          <LogoMark className="size-24" />
          <div className="grid gap-3">
            <p className="text-3xl font-bold">{t("name")}</p>
            <p className="max-w-sm text-white/85">{t("description")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
