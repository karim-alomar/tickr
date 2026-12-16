import createMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { CALLBACK_PARAM } from "@/config/constants/callback";
import { routing } from "@/i18n/routing";
import { splitLocale } from "@/i18n/split-locale";
import { auth } from "@/lib/auth";
import { AUTH_ROUTES, ROUTES } from "@/routes";
import { getCallbackPath } from "@/routes/callback";

const handleI18nRouting = createMiddleware(routing);

export async function proxy(request: NextRequest) {
  const { home, path } = splitLocale(request.nextUrl.pathname);
  const isAuthRoute = AUTH_ROUTES.includes(path);

  if (isAuthRoute) {
    const session = await auth.api.getSession({ headers: request.headers });

    if (session && !session.user.isAnonymous) {
      const callback = getCallbackPath(
        request.nextUrl.searchParams.get(CALLBACK_PARAM),
      );
      const prefix = home === ROUTES.home ? "" : home;
      const destination =
        callback === ROUTES.home ? home : `${prefix}${callback}`;
      return NextResponse.redirect(new URL(destination, request.url));
    }
  }

  return handleI18nRouting(request);
}

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
