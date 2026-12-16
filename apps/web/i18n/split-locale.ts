import { hasLocale } from "next-intl";
import { ROUTES } from "@/routes";
import { routing } from "./routing";

export function splitLocale(pathname: string) {
  const [, first, ...rest] = pathname.split("/");
  return hasLocale(routing.locales, first)
    ? { home: `/${first}`, path: `/${rest.join("/")}` }
    : { home: ROUTES.home, path: pathname };
}
