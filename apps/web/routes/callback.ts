import { CALLBACK_PARAM, INTERNAL_ORIGIN } from "@/config/constants/callback";
import { AUTH_ROUTES, ROUTES } from "@/routes";

export function getCallbackPath(value: string | null): string {
  if (!value?.startsWith("/") || !URL.canParse(value, INTERNAL_ORIGIN)) {
    return ROUTES.home;
  }

  const { origin, pathname, search } = new URL(value, INTERNAL_ORIGIN);
  const isInternal = origin === INTERNAL_ORIGIN && !pathname.startsWith("//");
  if (!isInternal || AUTH_ROUTES.includes(pathname)) return ROUTES.home;
  return `${pathname}${search}`;
}

export function getCallbackQuery(path: string): Record<string, string> {
  return path === ROUTES.home ? {} : { [CALLBACK_PARAM]: path };
}
